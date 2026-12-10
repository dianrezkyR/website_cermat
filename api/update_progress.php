<?php
require_once 'koneksi.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'message' => 'Metode tidak diizinkan']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$email = trim($data['email'] ?? '');

if (empty($email)) {
    http_response_code(401);
    echo json_encode(['status' => 'unauthorized', 'message' => 'Sesi belum login']);
    exit;
}

$nextStage = isset($data['next_stage']) ? (int)$data['next_stage'] : 1;
$achievementCode = trim($data['achievement_code'] ?? '');
$activityTitle = trim($data['activity_title'] ?? '');
$xpReward = isset($data['xp_reward']) ? (int)$data['xp_reward'] : 0;

try {
    $stmtUser = $pdo->prepare("SELECT id, learning_stage FROM users WHERE email = ?");
    $stmtUser->execute([$email]);
    $userRow = $stmtUser->fetch();

    if (!$userRow) {
        http_response_code(404);
        echo json_encode(['status' => 'error', 'message' => 'User tidak ditemukan']);
        exit;
    }

    $userId = (int)$userRow['id'];
    $oldStage = (int)$userRow['learning_stage'];

    if ($nextStage > $oldStage) {
        $stmtStage = $pdo->prepare("UPDATE users SET learning_stage = ? WHERE id = ?");
        $stmtStage->execute([$nextStage, $userId]);

        if (!empty($activityTitle) && $xpReward > 0) {
            $stmtXp = $pdo->prepare("UPDATE users SET xp = xp + ? WHERE id = ?");
            $stmtXp->execute([$xpReward, $userId]);

            $stmtAct = $pdo->prepare("INSERT INTO user_activities (user_id, title, xp) VALUES (?, ?, ?)");
            $stmtAct->execute([$userId, $activityTitle, $xpReward]);
        }
    }

    $isNewAchievement = false;
    if (!empty($achievementCode)) {
        $stmtInsertAch = $pdo->prepare("INSERT INTO user_achievements (user_id, achievement_code) VALUES (?, ?) ON CONFLICT (user_id, achievement_code) DO NOTHING");
        $stmtInsertAch->execute([$userId, $achievementCode]);
        if ($stmtInsertAch->rowCount() > 0) {
            $isNewAchievement = true;
        }
    }

    echo json_encode([
        'status' => 'success',
        'is_new_achievement' => $isNewAchievement,
        'message' => 'Progres berhasil disimpan'
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Gagal menyimpan progres: ' . $e->getMessage()]);
}