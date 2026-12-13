<?php
declare(strict_types=1);
require __DIR__ . '/_bootstrap.php';

require_method('POST');
$data = read_json();

// Honeypot field: real visitors never fill it.
if (!empty($data['website'])) {
    json_out(['ok' => true], 201);
}

try {
    $row = [
        str_field($data, 'name', 120, true, 2),
        phone_field($data, 'phone'),
        email_field($data, 'email'),
        enum_field($data, 'serviceType', SERVICE_TYPES),
        str_field($data, 'origin', 120),
        str_field($data, 'destination', 120),
        number_field($data, 'weightKg', 0.01, 50000),
        str_field($data, 'details', 2000, false),
    ];
} catch (InvalidArgumentException $e) {
    json_error($e->getMessage(), 422);
}

enforce_rate_limit('quote_requests', 5);

$stmt = db()->prepare(
    'INSERT INTO quote_requests (name, phone, email, service_type, origin, destination, weight_kg, details, ip_hash)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
);
$stmt->execute([...$row, ip_hash()]);

json_out(['ok' => true, 'id' => (int) db()->lastInsertId()], 201);
