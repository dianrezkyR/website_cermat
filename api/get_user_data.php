<?php
require_once 'koneksi.php';

$email = trim($_GET['email'] ?? '');

if (empty($email)) {
    http_response_code(401);
    echo json_encode(['status' => 'unauthorized', 'message' => 'Email sesi tidak ditemukan']);
    exit;
}

try {
    $stmt = $pdo->prepare("SELECT id, nama, email, learning_stage, xp FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user) {
        http_response_code(401);
        echo json_encode(['status' => 'unauthorized', 'message' => 'Pengguna tidak ditemukan']);
        exit;
    }

    $userId = (int)$user['id'];

    // Ambil daftar achievement
    $stmtAch = $pdo->prepare("SELECT achievement_code FROM user_achievements WHERE user_id = ?");
    $stmtAch->execute([$userId]);
    $achievements = $stmtAch->fetchAll(PDO::FETCH_COLUMN);

    // Ambil riwayat aktivitas terakhir
    $stmtAct = $pdo->prepare("SELECT title, xp, UNIX_TIMESTAMP(created_at) * 1000 AS timestamp FROM user_activities WHERE user_id = ? ORDER BY id DESC LIMIT 20");
    $stmtAct->execute([$userId]);
    $activities = $stmtAct->fetchAll();

    echo json_encode([
        'status' => 'success',
        'user' => [
            'id' => $userId,
            'nama' => $user['nama'],
            'email' => $user['email'],
            'learning_stage' => (int)$user['learning_stage'],
            'xp' => (int)$user['xp'],
            'achievements' => $achievements,
            'activities' => $activities
        ]
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Gagal memuat data pengguna.']);
}