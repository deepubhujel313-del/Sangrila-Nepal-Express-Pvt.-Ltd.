<?php
declare(strict_types=1);
require dirname(__DIR__) . '/_bootstrap.php';

$method = require_method('GET', 'POST');
require_admin();

if ($method === 'POST') {
    $data = read_json();
    $id = $data['id'] ?? null;
    $kind = $data['kind'] ?? null;
    if (!is_int($id) || $id < 1) {
        json_error('id is invalid.', 422);
    }
    if ($kind === 'quote') {
        try {
            $status = enum_field($data, 'status', ['new', 'contacted', 'closed']);
        } catch (InvalidArgumentException $e) {
            json_error($e->getMessage(), 422);
        }
        db()->prepare('UPDATE quote_requests SET status = ? WHERE id = ?')->execute([$status, $id]);
    } elseif ($kind === 'message') {
        db()->prepare('UPDATE contact_messages SET is_read = 1 WHERE id = ?')->execute([$id]);
    } else {
        json_error('kind is invalid.', 422);
    }
    json_out(['ok' => true]);
}

$quotes = db()->query(
    'SELECT id, name, phone, email, service_type, origin, destination, weight_kg, details, status, created_at
       FROM quote_requests ORDER BY created_at DESC LIMIT 200'
)->fetchAll();
$messages = db()->query(
    'SELECT id, name, phone, email, message, is_read, created_at
       FROM contact_messages ORDER BY created_at DESC LIMIT 200'
)->fetchAll();

json_out([
    'quotes' => array_map(fn ($q) => [
        'id'          => (int) $q['id'],
        'name'        => $q['name'],
        'phone'       => $q['phone'],
        'email'       => $q['email'],
        'serviceType' => $q['service_type'],
        'origin'      => $q['origin'],
        'destination' => $q['destination'],
        'weightKg'    => (float) $q['weight_kg'],
        'details'     => $q['details'],
        'status'      => $q['status'],
        'createdAt'   => $q['created_at'],
    ], $quotes),
    'messages' => array_map(fn ($m) => [
        'id'        => (int) $m['id'],
        'name'      => $m['name'],
        'phone'     => $m['phone'],
        'email'     => $m['email'],
        'message'   => $m['message'],
        'isRead'    => (bool) $m['is_read'],
        'createdAt' => $m['created_at'],
    ], $messages),
]);
