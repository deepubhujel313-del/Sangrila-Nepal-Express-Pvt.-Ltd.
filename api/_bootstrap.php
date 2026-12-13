<?php
declare(strict_types=1);

// Fallbacks for hosts where the PHP "mbstring" extension is disabled.
if (!function_exists('mb_strlen')) {
    function mb_strlen(string $s): int
    {
        return preg_match_all('/./us', $s);
    }
}
if (!function_exists('mb_substr')) {
    function mb_substr(string $s, int $start, ?int $length = null): string
    {
        preg_match_all('/./us', $s, $m);
        return implode('', array_slice($m[0], $start, $length));
    }
}

const SERVICE_TYPES = ['domestic', 'international', 'ecommerce', 'cargo'];
const SHIPMENT_STATUSES = ['booked', 'picked_up', 'in_transit', 'at_hub', 'out_for_delivery', 'delivered', 'on_hold', 'returned'];

$configFile = __DIR__ . '/config.php';
if (!is_file($configFile)) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => 'Server not configured. Copy api/config.sample.php to api/config.php.']);
    exit;
}

$CONFIG = require $configFile;
date_default_timezone_set($CONFIG['timezone'] ?? 'Asia/Kathmandu');

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function db(): PDO
{
    static $pdo = null;
    global $CONFIG;
    if ($pdo === null) {
        $c = $CONFIG['db'];
        $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4', $c['host'], (int) $c['port'], $c['name']);
        try {
            $pdo = new PDO($dsn, $c['user'], $c['password'], [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ]);
            $pdo->exec("SET time_zone = '+05:45'");
        } catch (PDOException $e) {
            error_log('[sangrila-api] DB connection failed: ' . $e->getMessage());
            json_error('Database connection failed.', 500);
        }
    }
    return $pdo;
}

function json_out(array $data, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function json_error(string $message, int $status = 400, array $fields = []): never
{
    $body = ['error' => $message];
    if ($fields) {
        $body['fields'] = $fields;
    }
    json_out($body, $status);
}

function require_method(string ...$methods): string
{
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (!in_array($method, $methods, true)) {
        header('Allow: ' . implode(', ', $methods));
        json_error('Method not allowed.', 405);
    }
    return $method;
}

/**
 * Mutations must send JSON. Browsers cannot send application/json cross-site
 * without a CORS preflight (which this API never approves), so this doubles as
 * CSRF protection together with the SameSite session cookie.
 */
function read_json(): array
{
    $type = $_SERVER['CONTENT_TYPE'] ?? '';
    if (stripos($type, 'application/json') !== 0) {
        json_error('Content-Type must be application/json.', 415);
    }
    $raw = file_get_contents('php://input', false, null, 0, 65536);
    $data = json_decode($raw ?: '', true);
    if (!is_array($data)) {
        json_error('Invalid JSON body.');
    }
    return $data;
}

function str_field(array $data, string $key, int $max, bool $required = true, int $min = 1): ?string
{
    $value = $data[$key] ?? null;
    if ($value === null || $value === '') {
        if ($required) {
            throw new InvalidArgumentException("$key is required.");
        }
        return null;
    }
    if (!is_string($value)) {
        throw new InvalidArgumentException("$key must be text.");
    }
    $value = trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $value) ?? '');
    $len = mb_strlen($value);
    if ($len < $min) {
        if ($required) {
            throw new InvalidArgumentException("$key is required.");
        }
        return null;
    }
    if ($len > $max) {
        throw new InvalidArgumentException("$key must be at most $max characters.");
    }
    return $value;
}

function phone_field(array $data, string $key, bool $required = true): ?string
{
    $value = str_field($data, $key, 30, $required);
    if ($value !== null && !preg_match('/^\+?[0-9][0-9\s\-]{6,19}$/', $value)) {
        throw new InvalidArgumentException("$key must be a valid phone number.");
    }
    return $value;
}

function email_field(array $data, string $key, bool $required = false): ?string
{
    $value = str_field($data, $key, 190, $required);
    if ($value !== null && !filter_var($value, FILTER_VALIDATE_EMAIL)) {
        throw new InvalidArgumentException("$key must be a valid email address.");
    }
    return $value === null ? null : strtolower($value);
}

function enum_field(array $data, string $key, array $allowed): string
{
    $value = $data[$key] ?? null;
    if (!is_string($value) || !in_array($value, $allowed, true)) {
        throw new InvalidArgumentException("$key is invalid.");
    }
    return $value;
}

function number_field(array $data, string $key, float $min, float $max): float
{
    $value = $data[$key] ?? null;
    if (is_string($value) && is_numeric($value)) {
        $value = (float) $value;
    }
    if (!is_int($value) && !is_float($value)) {
        throw new InvalidArgumentException("$key must be a number.");
    }
    if ($value < $min || $value > $max) {
        throw new InvalidArgumentException("$key must be between $min and $max.");
    }
    return round((float) $value, 2);
}

function ip_hash(): string
{
    global $CONFIG;
    return hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? 'unknown', (string) $CONFIG['app_secret']);
}

function enforce_rate_limit(string $table, int $maxPerHour): void
{
    $allowed = ['quote_requests', 'contact_messages', 'login_attempts'];
    if (!in_array($table, $allowed, true)) {
        throw new LogicException('Unknown rate-limit table.');
    }
    $stmt = db()->prepare("SELECT COUNT(*) FROM $table WHERE ip_hash = ? AND created_at > (NOW() - INTERVAL 1 HOUR)");
    $stmt->execute([ip_hash()]);
    if ((int) $stmt->fetchColumn() >= $maxPerHour) {
        json_error('Too many requests. Please try again later.', 429);
    }
}

function start_session(): void
{
    global $CONFIG;
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    session_name('sne_admin');
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'secure'   => (bool) ($CONFIG['secure_cookies'] ?? true),
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
    ini_set('session.use_strict_mode', '1');
    session_start();
}

/** Returns the signed-in admin row or ends the request with 401. */
function require_admin(): array
{
    start_session();
    $id = $_SESSION['admin_id'] ?? null;
    if (!is_int($id)) {
        json_error('Not signed in.', 401);
    }
    $stmt = db()->prepare('SELECT id, name, email FROM admins WHERE id = ?');
    $stmt->execute([$id]);
    $admin = $stmt->fetch();
    if (!$admin) {
        $_SESSION = [];
        session_destroy();
        json_error('Not signed in.', 401);
    }
    return $admin;
}

function generate_tracking_number(): string
{
    $stmt = db()->prepare('SELECT 1 FROM shipments WHERE tracking_number = ?');
    for ($i = 0; $i < 10; $i++) {
        $candidate = 'SNE' . date('y') . str_pad((string) random_int(0, 9999999), 7, '0', STR_PAD_LEFT);
        $stmt->execute([$candidate]);
        if (!$stmt->fetchColumn()) {
            return $candidate;
        }
    }
    throw new RuntimeException('Could not generate a unique tracking number.');
}
