<?php
declare(strict_types=1);
require dirname(__DIR__) . '/_bootstrap.php';

require_method('POST');
$data = read_json();

try {
    $email = email_field($data, 'email', true);
    $password = $data['password'] ?? '';
    if (!is_string($password) || $password === '' || strlen($password) > 200) {
        throw new InvalidArgumentException('Password is required.');
    }
} catch (InvalidArgumentException $e) {
    json_error($e->getMessage(), 422);
}

enforce_rate_limit('login_attempts', 10);

$stmt = db()->prepare('SELECT id, name, email, password_hash FROM admins WHERE email = ?');
$stmt->execute([$email]);
$admin = $stmt->fetch();

// Verify against a dummy hash when the user is missing to keep timing similar.
$hash = $admin['password_hash'] ?? '$2y$12$bRvUTX3QxsluU/pokmhdhOUDGRvdoRMdZKrQl84bTd3humambfHZy';
if (!password_verify($password, $hash) || !$admin) {
    db()->prepare('INSERT INTO login_attempts (ip_hash, email) VALUES (?, ?)')->execute([ip_hash(), $email]);
    json_error('Incorrect email or password.', 401);
}

if (password_needs_rehash($admin['password_hash'], PASSWORD_DEFAULT)) {
    db()->prepare('UPDATE admins SET password_hash = ? WHERE id = ?')
        ->execute([password_hash($password, PASSWORD_DEFAULT), $admin['id']]);
}

start_session();
session_regenerate_id(true);
$_SESSION['admin_id'] = (int) $admin['id'];

db()->prepare('UPDATE admins SET last_login_at = NOW() WHERE id = ?')->execute([$admin['id']]);
db()->prepare('DELETE FROM login_attempts WHERE ip_hash = ?')->execute([ip_hash()]);

json_out(['admin' => ['id' => (int) $admin['id'], 'name' => $admin['name'], 'email' => $admin['email']]]);
