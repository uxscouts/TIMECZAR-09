<?php
require_once __DIR__ . '/../db.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
if (!is_array($input) || empty($input['id'])) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Valid tomato id is required']);
    exit;
}

$tomatoId = (int)$input['id'];
$userId   = (!empty($input['userid']) && is_numeric($input['userid'])) ? (int)$input['userid'] : 1001;

try {
    $pdo = getDbConnection();
    $pdo->beginTransaction();

    // Verify ownership first
    $stmtCheck = $pdo->prepare('SELECT id FROM `pomodoro_app5`.`tomato` WHERE id = :id AND userid = :userid');
    $stmtCheck->execute(['id' => $tomatoId, 'userid' => $userId]);

    if (!$stmtCheck->fetch()) {
        $pdo->rollBack();
        http_response_code(404);
        echo json_encode(['ok' => false, 'error' => 'Tomato not found']);
        exit;
    }

    // 1. Delete keyword links first
    $stmtDelLinks = $pdo->prepare('DELETE FROM `pomodoro_app5`.`link_tom_to_keywords` WHERE tom_id = :tom_id');
    $stmtDelLinks->execute(['tom_id' => $tomatoId]);

    // 2. Delete tomato row
    $stmtDelTom = $pdo->prepare('DELETE FROM `pomodoro_app5`.`tomato` WHERE id = :id AND userid = :userid');
    $stmtDelTom->execute(['id' => $tomatoId, 'userid' => $userId]);

    $pdo->commit();
    echo json_encode(['ok' => true]);

} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
