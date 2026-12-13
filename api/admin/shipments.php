<?php
declare(strict_types=1);
require dirname(__DIR__) . '/_bootstrap.php';

$method = require_method('GET', 'POST');
$admin = require_admin();

if ($method === 'GET') {
    $search = trim((string) ($_GET['q'] ?? ''));
    $sql = 'SELECT id, tracking_number, service_type, sender_name, sender_phone, receiver_name, receiver_phone,
                   origin, destination, weight_kg, pieces, status, expected_delivery, created_at, updated_at
              FROM shipments';
    $params = [];
    if ($search !== '') {
        $sql .= ' WHERE tracking_number LIKE ? OR receiver_name LIKE ? OR sender_name LIKE ?';
        $like = '%' . addcslashes(mb_substr($search, 0, 60), '%_\\') . '%';
        $params = [$like, $like, $like];
    }
    $sql .= ' ORDER BY created_at DESC LIMIT 200';
    $stmt = db()->prepare($sql);
    $stmt->execute($params);

    json_out(['shipments' => array_map(fn ($s) => [
        'id'               => (int) $s['id'],
        'trackingNumber'   => $s['tracking_number'],
        'serviceType'      => $s['service_type'],
        'senderName'       => $s['sender_name'],
        'senderPhone'      => $s['sender_phone'],
        'receiverName'     => $s['receiver_name'],
        'receiverPhone'    => $s['receiver_phone'],
        'origin'           => $s['origin'],
        'destination'      => $s['destination'],
        'weightKg'         => (float) $s['weight_kg'],
        'pieces'           => (int) $s['pieces'],
        'status'           => $s['status'],
        'expectedDelivery' => $s['expected_delivery'],
        'createdAt'        => $s['created_at'],
        'updatedAt'        => $s['updated_at'],
    ], $stmt->fetchAll())]);
}

$data = read_json();
try {
    $serviceType = enum_field($data, 'serviceType', SERVICE_TYPES);
    $senderName = str_field($data, 'senderName', 120, true, 2);
    $senderPhone = phone_field($data, 'senderPhone');
    $receiverName = str_field($data, 'receiverName', 120, true, 2);
    $receiverPhone = phone_field($data, 'receiverPhone');
    $origin = str_field($data, 'origin', 120);
    $destination = str_field($data, 'destination', 120);
    $weight = number_field($data, 'weightKg', 0.01, 50000);
    $pieces = (int) number_field($data, 'pieces', 1, 9999);
    $expected = str_field($data, 'expectedDelivery', 10, false);
    if ($expected !== null) {
        $date = DateTimeImmutable::createFromFormat('!Y-m-d', $expected);
        if (!$date || $date->format('Y-m-d') !== $expected) {
            throw new InvalidArgumentException('expectedDelivery must be a valid date.');
        }
    }
} catch (InvalidArgumentException $e) {
    json_error($e->getMessage(), 422);
}

$pdo = db();
$pdo->beginTransaction();
try {
    $tracking = generate_tracking_number();
    $pdo->prepare(
        'INSERT INTO shipments (tracking_number, service_type, sender_name, sender_phone, receiver_name, receiver_phone,
                                origin, destination, weight_kg, pieces, status, expected_delivery, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, \'booked\', ?, ?)'
    )->execute([$tracking, $serviceType, $senderName, $senderPhone, $receiverName, $receiverPhone,
        $origin, $destination, $weight, $pieces, $expected, $admin['id']]);
    $shipmentId = (int) $pdo->lastInsertId();

    $pdo->prepare(
        'INSERT INTO shipment_events (shipment_id, status, location, note, created_by) VALUES (?, \'booked\', ?, ?, ?)'
    )->execute([$shipmentId, $origin, 'Shipment booked', $admin['id']]);

    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    error_log('[sangrila-api] create shipment failed: ' . $e->getMessage());
    json_error('Could not create shipment.', 500);
}

json_out(['ok' => true, 'id' => $shipmentId, 'trackingNumber' => $tracking], 201);
