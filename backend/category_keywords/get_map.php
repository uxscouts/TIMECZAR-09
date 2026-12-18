<?php
require_once __DIR__ . '/../db.php';
header('Content-Type: application/json');

$userId = (!empty($_GET['userid']) && is_numeric($_GET['userid']))
    ? (int)$_GET['userid']
    : 1001;

try {
    $pdo = getDbConnection();

    // 1. Fetch user's categories
    $catStmt = $pdo->prepare('
        SELECT id, category_name AS name
        FROM `pomodoro_app5`.`category`
        WHERE userid = :userid
        ORDER BY category_name ASC
    ');
    $catStmt->execute(['userid' => $userId]);
    $categories = $catStmt->fetchAll(PDO::FETCH_ASSOC);

    // 2. Fetch user's keywords
    $kwStmt = $pdo->prepare('
        SELECT id, keyword AS name
        FROM `pomodoro_app5`.`keywords`
        WHERE userid = :userid
        ORDER BY keyword ASC
    ');
    $kwStmt->execute(['userid' => $userId]);
    $keywords = $kwStmt->fetchAll(PDO::FETCH_ASSOC);

    // 3. Fetch existing category-to-keyword links for this user
    $linkStmt = $pdo->prepare('
        SELECT lck.category_id, lck.keyword_id
        FROM `pomodoro_app5`.`link_category_to_keywords` lck
        INNER JOIN `pomodoro_app5`.`category` c ON c.id = lck.category_id
        WHERE c.userid = :userid
    ');
    $linkStmt->execute(['userid' => $userId]);
    $links = $linkStmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'ok' => true,
        'categories' => $categories,
        'keywords' => $keywords,
        'links' => $links
    ]);

} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'error' => $e->getMessage()
    ]);
}
