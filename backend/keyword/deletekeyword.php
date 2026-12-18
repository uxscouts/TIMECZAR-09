<?php
require_once __DIR__ . '/../db.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

$keywordId = isset($input['id']) && is_numeric($input['id']) ? (int)$input['id'] : null;
$userId = (!empty($input['userid']) && is_numeric($input['userid'])) ? (int)$input['userid'] : 1001;
$reassignTo = (!empty($input['reassign_to']) && is_numeric($input['reassign_to']))
    ? (int)$input['reassign_to']
    : null;

if (!$keywordId) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Keyword ID is required']);
    exit;
}

if ($reassignTo === $keywordId) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Cannot reassign to the keyword being deleted']);
    exit;
}

try {
    $pdo = getDbConnection();
    $pdo->beginTransaction();

    $targetUsage = null;

    // 1. If reassigning, copy links to the target keyword (ignoring duplicates if a tomato already has both)
    if ($reassignTo !== null) {
        $mergeTomStmt = $pdo->prepare('
            INSERT IGNORE INTO `pomodoro_app5`.`link_tom_to_keywords` (tom_id, keyword_id)
            SELECT ltk.tom_id, :new_kw
            FROM `pomodoro_app5`.`link_tom_to_keywords` ltk
            INNER JOIN `pomodoro_app5`.`keywords` k ON k.id = ltk.keyword_id
            WHERE ltk.keyword_id = :old_kw AND k.userid = :userid
        ');
        $mergeTomStmt->execute([
            'new_kw' => $reassignTo,
            'old_kw' => $keywordId,
            'userid' => $userId
        ]);

        // Also merge category links if any exist
        $mergeCatStmt = $pdo->prepare('
            INSERT IGNORE INTO `pomodoro_app5`.`link_category_to_keywords` (category_id, keyword_id)
            SELECT lck.category_id, :new_kw
            FROM `pomodoro_app5`.`link_category_to_keywords` lck
            INNER JOIN `pomodoro_app5`.`keywords` k ON k.id = lck.keyword_id
            WHERE lck.keyword_id = :old_kw AND k.userid = :userid
        ');
        $mergeCatStmt->execute([
            'new_kw' => $reassignTo,
            'old_kw' => $keywordId,
            'userid' => $userId
        ]);
    }

    // 2. Delete the keyword (ON DELETE CASCADE automatically cleans up old junction rows)
    $deleteStmt = $pdo->prepare('
        DELETE FROM `pomodoro_app5`.`keywords`
        WHERE id = :id AND userid = :userid
    ');
    $deleteStmt->execute([
        'id' => $keywordId,
        'userid' => $userId
    ]);

    // 3. Get exact updated count for the target keyword so React badge stays accurate
    if ($reassignTo !== null) {
        $countStmt = $pdo->prepare('
            SELECT COUNT(tom_id)
            FROM `pomodoro_app5`.`link_tom_to_keywords`
            WHERE keyword_id = :target_id
        ');
        $countStmt->execute(['target_id' => $reassignTo]);
        $targetUsage = (int)$countStmt->fetchColumn();
    }

    $pdo->commit();
    echo json_encode(['ok' => true, 'target_usage' => $targetUsage]);

} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
