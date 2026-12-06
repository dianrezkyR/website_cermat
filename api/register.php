<?php
require_once 'koneksi.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'message' => 'Metode tidak diizinkan']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$nama = trim($data['nama'] ?? '');
$email = trim($data['email'] ?? '');
$password = $data['password'] ?? '';

if (empty($nama) || empty($email) || strlen($password) < 6) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Nama, email, dan password (min. 6 karakter) wajib diisi.']);
    exit;
}

try {
    // Cek apakah email sudah terdaftar
    $stmtCek = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $stmtCek->execute([$email]);
    if ($stmtCek->fetch()) {
        http_response_code(409);
        echo json_encode(['status' => 'error', 'message' => 'Email sudah terdaftar. Silakan masuk.']);
        exit;
    }

    // Enkripsi password & simpan user baru
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
    $stmtInsert = $pdo->prepare("INSERT INTO users (nama, email, password, learning_stage, xp) VALUES (?, ?, ?, 1, 0)");
    $stmtInsert->execute([$nama, $email, $hashedPassword]);

    $newUserId = $pdo->lastInsertId();
    $_SESSION['user_id'] = $newUserId;

    echo json_encode([
        'status' => 'success',
        'message' => 'Registrasi berhasil',
        'user' => [
            'id' => (int)$newUserId,
            'nama' => $nama,
            'email' => $email,
            'learning_stage' => 1,
            'xp' => 0
        ]
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Terjadi kesalahan server: ' . $e->getMessage()]);
}
?>