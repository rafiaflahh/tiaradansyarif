<?php
declare(strict_types=1);

header('Content-Type: application/json');
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['wishes' => []]);
    exit;
}

try {
    $rows = $pdo->query(
        'SELECT id, name, message, created_at FROM guest_wishes ORDER BY created_at DESC LIMIT 24'
    )->fetchAll();

    $wishes = array_map(
        static fn (array $row): array => [
            'id' => (string) $row['id'],
            'name' => $row['name'],
            'message' => $row['message'],
            'createdAt' => date('c', strtotime($row['created_at'])),
        ],
        $rows
    );

    echo json_encode(['wishes' => $wishes]);
} catch (Throwable $exception) {
    http_response_code(500);
    echo json_encode(['wishes' => []]);
}
