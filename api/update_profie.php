<?php
require_once 'koneksi.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'message' => 'Metode tidak diizinkan']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$email = trim($data['email'] ?? '');
$namaBaru = trim($data['nama'] ?? '');

if (empty($email)) {
    http_response_code(401);
    echo json_encode(['status' => 'unauthorized', 'message' => 'Sesi belum login']);
    exit;
}

if (empty($namaBaru)) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Nama tidak boleh kosong.']);
    exit;
}

try {
    $stmt = $pdo->prepare("UPDATE users SET nama = ? WHERE email = ?");
    $stmt->execute([$namaBaru, $email]);

    echo json_encode([
        'status' => 'success',
        'nama' => $namaBaru,
        'message' => 'Nama berhasil diperbarui'
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Gagal memperbarui nama.']);
}