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
$keywordName = trim($input['name'] ?? '');

if (!$categoryId || $keywordName === '') {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Category ID and keyword name are required']);
    exit;
}

try {
    $pdo = getDbConnection();
    $pdo->beginTransaction();

    // 1. Verify category belongs to user
    $catCheck = $pdo->prepare('
        SELECT id FROM `pomodoro_app5`.`category`
        WHERE id = :cat_id AND userid = :userid
    ');
    $catCheck->execute([
        'cat_id' => $categoryId,
        'userid' => $userId
    ]);

    if (!$catCheck->fetchColumn()) {
        $pdo->rollBack();
        http_response_code(403);
        echo json_encode(['ok' => false, 'error' => 'Category not found for this user']);
        exit;
    }

    // 2. Check if keyword already exists for this user (case-insensitive)
    $findStmt = $pdo->prepare('
        SELECT id, keyword AS name
        FROM `pomodoro_app5`.`keywords`
        WHERE userid = :userid AND LOWER(keyword) = LOWER(:keyword)
        LIMIT 1
    ');
    $findStmt->execute([
        'userid' => $userId,
        'keyword' => $keywordName
    ]);
    $existing = $findStmt->fetch(PDO::FETCH_ASSOC);

    if ($existing) {
        $keywordId = (int)$existing['id'];
        $finalName = $existing['name'];
        $isNew = false;
    } else {
        $insertKw = $pdo->prepare('
            INSERT INTO `pomodoro_app5`.`keywords` (userid, keyword)
            VALUES (:userid, :keyword)
        ');
        $insertKw->execute([
            'userid' => $userId,
            'keyword' => $keywordName
        ]);
        $keywordId = (int)$pdo->lastInsertId();
        $finalName = $keywordName;
        $isNew = true;
    }

    // 3. Link keyword to the category
    $linkStmt = $pdo->prepare('
        INSERT IGNORE INTO `pomodoro_app5`.`link_category_to_keywords` (category_id, keyword_id)
        VALUES (:cat_id, :kw_id)
    ');
    $linkStmt->execute([
        'cat_id' => $categoryId,
        'kw_id' => $keywordId
    ]);

    $pdo->commit();

    echo json_encode([
        'ok' => true,
        'keyword' => [
            'id' => $keywordId,
            'name' => $finalName
        ],
        'is_new' => $isNew
    ]);

} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'error' => $e->getMessage()
    ]);
}
