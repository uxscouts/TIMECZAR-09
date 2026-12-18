<?php
require_once __DIR__ . '/../db.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

$userId = (!empty($input['userid']) && is_numeric($input['userid'])) ? (int)$input['userid'] : 1001;
$categoryId = isset($input['category_id']) && is_numeric($input['category_id']) ? (int)$input['category_id'] : null;
$keywordId = isset($input['keyword_id']) && is_numeric($input['keyword_id']) ? (int)$input['keyword_id'] : null;
$linked = isset($input['linked']) ? (bool)$input['linked'] : null;

if (!$categoryId || !$keywordId || $linked === null) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Category ID, keyword ID, and linked state are required']);
    exit;
}

try {
    $pdo = getDbConnection();

    // Verify both category and keyword belong to this user
    $checkStmt = $pdo->prepare('
        SELECT COUNT(*)
        FROM `pomodoro_app5`.`category` c
        INNER JOIN `pomodoro_app5`.`keywords` k ON k.userid = c.userid
        WHERE c.id = :cat_id AND k.id = :kw_id AND c.userid = :userid
    ');
    $checkStmt->execute([
        'cat_id' => $categoryId,
        'kw_id' => $keywordId,
        'userid' => $userId
    ]);

    if ((int)$checkStmt->fetchColumn() === 0) {
        http_response_code(403);
        echo json_encode(['ok' => false, 'error' => 'Invalid category or keyword for this user']);
        exit;
    }

    if ($linked) {
        $stmt = $pdo->prepare('
            INSERT IGNORE INTO `pomodoro_app5`.`link_category_to_keywords` (category_id, keyword_id)
            VALUES (:cat_id, :kw_id)
        ');
    } else {
        $stmt = $pdo->prepare('
            DELETE FROM `pomodoro_app5`.`link_category_to_keywords`
            WHERE category_id = :cat_id AND keyword_id = :kw_id
        ');
    }

    $stmt->execute([
        'cat_id' => $categoryId,
        'kw_id' => $keywordId
    ]);

    echo json_encode(['ok' => true]);

} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'error' => $e->getMessage()
    ]);
}
