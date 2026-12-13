<?php
declare(strict_types=1);
require dirname(__DIR__) . '/_bootstrap.php';

require_method('POST');
$admin = require_admin();
$data = read_json();

try {
    $shipmentId = $data['shipmentId'] ?? null;
    if (!is_int($shipmentId) || $shipmentId < 1) {
        throw new InvalidArgumentException('shipmentId is invalid.');
    }
    $status = enum_field($data, 'status', SHIPMENT_STATUSES);
    $location = str_field($data, 'location', 120);
    $note = str_field($data, 'note', 255, false);
} catch (InvalidArgumentException $e) {
    json_error($e->getMessage(), 422);
}

$pdo = db();
$pdo->beginTransaction();
try {
    $check = $pdo->prepare('SELECT id FROM shipments WHERE id = ? FOR UPDATE');
    $check->execute([$shipmentId]);
    if (!$check->fetchColumn()) {
        $pdo->rollBack();
        json_error('Shipment not found.', 404);
    }
    $pdo->prepare('INSERT INTO shipment_events (shipment_id, status, location, note, created_by) VALUES (?, ?, ?, ?, ?)')
        ->execute([$shipmentId, $status, $location, $note, $admin['id']]);
    $pdo->prepare('UPDATE shipments SET status = ? WHERE id = ?')->execute([$status, $shipmentId]);
    $pdo->commit();
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('[sangrila-api] add event failed: ' . $e->getMessage());
    json_error('Could not update shipment.', 500);
}

json_out(['ok' => true], 201);
