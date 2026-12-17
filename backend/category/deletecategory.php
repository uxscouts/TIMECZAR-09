<?php
require_once __DIR__ . '/../db.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

$categoryId = isset($input['id']) && is_numeric($input['id']) ? (int)$input['id'] : null;
$userId = (!empty($input['userid']) && is_numeric($input['userid'])) ? (int)$input['userid'] : 1001;
// reassign_to will be an integer ID or null
$reassignTo = (!empty($input['reassign_to']) && is_numeric($input['reassign_to'])) 
    ? (int)$input['reassign_to'] 
    : null;

if (!$categoryId) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Category ID is required']);
    exit;
}

if ($reassignTo === $categoryId) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Cannot reassign to the category being deleted']);
    exit;
}

try {
    $pdo = getDbConnection();
    $pdo->beginTransaction();

    // 1. Update existing tomatoes: either move to new category or set to NULL
    if ($reassignTo !== null) {
        $updateStmt = $pdo->prepare('
            UPDATE `pomodoro_app5`.`tomato`
            SET categoryid = :new_cat
            WHERE categoryid = :old_cat AND userid = :userid
        ');
        $updateStmt->execute([
            'new_cat' => $reassignTo,
            'old_cat' => $categoryId,
            'userid' => $userId
        ]);
    } else {
        $updateStmt = $pdo->prepare('
            UPDATE `pomodoro_app5`.`tomato`
            SET categoryid = NULL
            WHERE categoryid = :old_cat AND userid = :userid
        ');
        $updateStmt->execute([
            'old_cat' => $categoryId,
            'userid' => $userId
        ]);
    }

    // 2. Delete the category
    $deleteStmt = $pdo->prepare('
        DELETE FROM `pomodoro_app5`.`category`
        WHERE id = :id AND userid = :userid
    ');
    $deleteStmt->execute([
        'id' => $categoryId,
        'userid' => $userId
    ]);

    $pdo->commit();
    echo json_encode(['ok' => true]);

} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
