<?php
require 'data.php';

header('Content-Type: application/json');

$storageDir = __DIR__ . '/storage';
$storageFile = $storageDir . '/resource-requests.json';

if (!is_dir($storageDir)) {
    mkdir($storageDir, 0775, true);
}

function zivaDefaultResourceState($resourceRequests, $inventory)
{
    return [
        'requests' => $resourceRequests,
        'inventory' => array_map(function ($item) {
            return [
                'key' => $item['key'],
                'item' => $item['item'],
                'available' => (int) $item['available'],
                'deployed' => (int) $item['deployed'],
                'notes' => $item['notes'],
            ];
        }, $inventory),
    ];
}

function zivaReadResourceState($storageFile, $resourceRequests, $inventory)
{
    if (!file_exists($storageFile)) {
        return zivaDefaultResourceState($resourceRequests, $inventory);
    }

    $decoded = json_decode(file_get_contents($storageFile), true);
    if (!is_array($decoded) || !isset($decoded['requests'], $decoded['inventory'])) {
        return zivaDefaultResourceState($resourceRequests, $inventory);
    }

    return $decoded;
}

function zivaWriteResourceState($storageFile, $state)
{
    file_put_contents($storageFile, json_encode($state, JSON_PRETTY_PRINT));
}

$state = zivaReadResourceState($storageFile, $resourceRequests, $inventory);
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    echo json_encode($state);
    exit;
}

$payload = json_decode(file_get_contents('php://input'), true);
if (!is_array($payload)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid JSON body']);
    exit;
}

if ($method === 'POST') {
    $resourceKey = preg_replace('/[^a-z0-9_]/i', '', $payload['resourceKey'] ?? 'medical_kits');
    $request = [
        'id' => 'REQ-' . date('His'),
        'location' => trim($payload['location'] ?? 'Unknown location'),
        'lat' => (float) ($payload['lat'] ?? 10.3157),
        'lng' => (float) ($payload['lng'] ?? 123.8854),
        'resourceKey' => $resourceKey,
        'resourceLabel' => trim($payload['resourceLabel'] ?? 'Requested resource'),
        'quantity' => max((int) ($payload['quantity'] ?? 1), 1),
        'urgency' => trim($payload['urgency'] ?? 'High'),
        'requestedBy' => trim($payload['requestedBy'] ?? 'Field responder'),
        'reason' => trim($payload['reason'] ?? 'Resource running low in the field.'),
        'status' => 'Pending operator review',
        'requestedAt' => 'Today ' . date('H:i'),
    ];
    array_unshift($state['requests'], $request);
    zivaWriteResourceState($storageFile, $state);
    echo json_encode(['ok' => true, 'request' => $request, 'state' => $state]);
    exit;
}

if ($method === 'PATCH') {
    $requestId = $payload['id'] ?? '';
    $action = $payload['action'] ?? '';
    $partner = $payload['partner'] ?? '';
    $nextPartner = $payload['nextPartner'] ?? '';

    foreach ($state['requests'] as &$request) {
        if ($request['id'] !== $requestId) {
            continue;
        }

        if ($action === 'accept') {
            $request['status'] = 'Accepted by ' . $partner;
            $request['assignedPartner'] = $partner;
            foreach ($state['inventory'] as &$item) {
                if ($item['key'] === $request['resourceKey']) {
                    $quantity = min((int) $request['quantity'], (int) $item['available']);
                    $item['available'] = max((int) $item['available'] - $quantity, 0);
                    $item['deployed'] = (int) $item['deployed'] + $quantity;
                    $request['quantityAllocated'] = $quantity;
                }
            }
        } elseif ($action === 'reject') {
            $request['status'] = $nextPartner ? 'Rejected by ' . $partner . '; request sent to ' . $nextPartner : 'Rejected; no further partner available';
            $request['rejectedPartner'] = $partner;
            $request['assignedPartner'] = $nextPartner;
        } elseif ($action === 'send') {
            $request['status'] = 'Request sent to ' . $partner;
            $request['assignedPartner'] = $partner;
        }
    }
    unset($request, $item);

    zivaWriteResourceState($storageFile, $state);
    echo json_encode(['ok' => true, 'state' => $state]);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);
