<?php
require_once __DIR__ . '/../db.php';
header('Content-Type: application/json');

// Only allow GET requests
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$userId = (!empty($_GET['userid']) && is_numeric($_GET['userid']))
    ? (int)$_GET['userid']
    : 1001;

$categoryId = (!empty($_GET['category_id']) && is_numeric($_GET['category_id']))
    ? (int)$_GET['category_id']
    : 0;

if ($categoryId <= 0) {
    echo json_encode(['ok' => true, 'keywords' => []]);
    exit;
}

try {
    $pdo = getDbConnection();

    $stmt = $pdo->prepare('
        SELECT k.id, k.keyword
        FROM `pomodoro_app5`.`keywords` k
        INNER JOIN `pomodoro_app5`.`link_category_to_keywords` lck
            ON k.id = lck.keyword_id
        WHERE lck.category_id = :category_id
          AND k.userid = :userid
        ORDER BY k.keyword ASC
    ');

    $stmt->execute([
        'category_id' => $categoryId,
        'userid'      => $userId,
    ]);

    $keywords = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($keywords as &$kw) {
        $kw['id'] = (int)$kw['id'];
    }

    echo json_encode([
        'ok'       => true,
        'keywords' => $keywords,
    ]);

} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
