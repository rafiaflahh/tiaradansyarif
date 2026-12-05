<?php
declare(strict_types=1);

header('Content-Type: application/json');
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Metode tidak diizinkan.']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
if (!is_array($input)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Data permintaan tidak valid.']);
    exit;
}

$clean = static fn (mixed $value, int $max): string => is_string($value)
    ? mb_substr(trim(preg_replace('/\s+/', ' ', $value) ?? ''), 0, $max)
    : '';

$name = $clean($input['name'] ?? '', 80);
$message = $clean($input['message'] ?? '', 500);
$dietary = $clean($input['dietaryRestrictions'] ?? '', 300);
$guestCount = (int) ($input['guestCount'] ?? 0);
$attendance = $input['attendance'] ?? '';
$attendance = $attendance === 'attending' || $attendance === 'declined' ? $attendance : '';

if (mb_strlen($name) < 2 || $guestCount < 1 || $guestCount > 10 || $attendance === '') {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'Mohon periksa kembali kolom yang ditandai.']);
    exit;
}

try {
    $pdo->beginTransaction();

    $rsvp = $pdo->prepare(
        'INSERT INTO rsvps (name, guest_count, attendance, message, dietary_restrictions) VALUES (:name, :guest_count, :attendance, :message, :dietary)'
    );
    $rsvp->execute([
        ':name' => $name,
        ':guest_count' => $guestCount,
        ':attendance' => $attendance,
        ':message' => $message !== '' ? $message : null,
        ':dietary' => $dietary !== '' ? $dietary : null,
    ]);

    if ($message !== '') {
        $wish = $pdo->prepare('INSERT INTO guest_wishes (name, message) VALUES (:name, :message)');
        $wish->execute([':name' => $name, ':message' => $message]);
    }

    $pdo->commit();
    echo json_encode(['success' => true]);
} catch (Throwable $exception) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Konfirmasi Anda belum dapat kami simpan. Silakan coba lagi.']);
}
