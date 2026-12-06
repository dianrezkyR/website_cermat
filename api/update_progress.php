<?php
require_once 'koneksi.php';

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['status' => 'unauthorized', 'message' => 'Sesi belum login']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'message' => 'Metode tidak diizinkan']);
    exit;
}

$userId = $_SESSION['user_id'];
$data = json_decode(file_get_contents('php://input'), true);

$nextStage = isset($data['next_stage']) ? (int)$data['next_stage'] : 1;
$achievementCode = trim($data['achievement_code'] ?? '');
$activityTitle = trim($data['activity_title'] ?? '');
$xpReward = isset($data['xp_reward']) ? (int)$data['xp_reward'] : 0;

try {
    // Cek stage sebelumnya agar XP & aktivitas tidak tercatat ganda saat user mengulang latihan
    $stmtOld = $pdo->prepare("SELECT learning_stage FROM users WHERE id = ?");
    $stmtOld->execute([$userId]);
    $oldStage = (int)$stmtOld->fetchColumn();

    // 1. Update learning_stage jika lebih tinggi
    if ($nextStage > $oldStage) {
        $stmtStage = $pdo->prepare("UPDATE users SET learning_stage = ? WHERE id = ?");
        $stmtStage->execute([$nextStage, $userId]);

        // 2. Jika menyelesaikan satu level (ada activity_title & xp_reward > 0)
        if (!empty($activityTitle) && $xpReward > 0) {
            $stmtXp = $pdo->prepare("UPDATE users SET xp = xp + ? WHERE id = ?");
            $stmtXp->execute([$xpReward, $userId]);

            $stmtAct = $pdo->prepare("INSERT INTO user_activities (user_id, title, xp) VALUES (?, ?, ?)");
            $stmtAct->execute([$userId, $activityTitle, $xpReward]);
        }
    }

    // 3. Simpan achievement baru jika ada
    $isNewAchievement = false;
    if (!empty($achievementCode)) {
        $stmtInsertAch = $pdo->prepare("INSERT IGNORE INTO user_achievements (user_id, achievement_code) VALUES (?, ?)");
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
?>