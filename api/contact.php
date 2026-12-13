<?php
declare(strict_types=1);
require __DIR__ . '/_bootstrap.php';

require_method('POST');
$data = read_json();

if (!empty($data['website'])) {
    json_out(['ok' => true], 201);
}

try {
    $name = str_field($data, 'name', 120, true, 2);
    $phone = phone_field($data, 'phone', false);
    $email = email_field($data, 'email');
    $message = str_field($data, 'message', 3000, true, 5);
    if ($phone === null && $email === null) {
        throw new InvalidArgumentException('Please provide a phone number or email so we can reply.');
    }
} catch (InvalidArgumentException $e) {
    json_error($e->getMessage(), 422);
}

enforce_rate_limit('contact_messages', 5);

$stmt = db()->prepare(
    'INSERT INTO contact_messages (name, phone, email, message, ip_hash) VALUES (?, ?, ?, ?, ?)'
);
$stmt->execute([$name, $phone, $email, $message, ip_hash()]);

json_out(['ok' => true], 201);
