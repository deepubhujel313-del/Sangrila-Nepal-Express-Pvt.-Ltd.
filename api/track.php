<?php
declare(strict_types=1);
require __DIR__ . '/_bootstrap.php';

require_method('GET');

$number = strtoupper(trim((string) ($_GET['no'] ?? '')));
if (!preg_match('/^[A-Z0-9]{6,20}$/', $number)) {
    json_error('Enter a valid tracking number.', 422);
}

$stmt = db()->prepare(
    'SELECT id, tracking_number, service_type, receiver_name, origin, destination,
            weight_kg, pieces, status, expected_delivery, created_at, updated_at
       FROM shipments WHERE tracking_number = ?'
);
$stmt->execute([$number]);
$shipment = $stmt->fetch();

if (!$shipment) {
    json_error('No shipment found with that tracking number.', 404);
}

$events = db()->prepare(
    'SELECT status, location, note, created_at FROM shipment_events
      WHERE shipment_id = ? ORDER BY created_at DESC, id DESC'
);
$events->execute([$shipment['id']]);

// Public endpoint: only expose the receiver's first name, never phone numbers.
$firstName = explode(' ', (string) $shipment['receiver_name'])[0];

json_out([
    'shipment' => [
        'trackingNumber'   => $shipment['tracking_number'],
        'serviceType'      => $shipment['service_type'],
        'receiver'         => $firstName,
        'origin'           => $shipment['origin'],
        'destination'      => $shipment['destination'],
        'weightKg'         => (float) $shipment['weight_kg'],
        'pieces'           => (int) $shipment['pieces'],
        'status'           => $shipment['status'],
        'expectedDelivery' => $shipment['expected_delivery'],
        'bookedAt'         => $shipment['created_at'],
        'updatedAt'        => $shipment['updated_at'],
    ],
    'events' => array_map(fn ($e) => [
        'status'   => $e['status'],
        'location' => $e['location'],
        'note'     => $e['note'],
        'at'       => $e['created_at'],
    ], $events->fetchAll()),
]);
