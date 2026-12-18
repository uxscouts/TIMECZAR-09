<?php
require_once __DIR__ . '/../db.php';
header('Content-Type: application/json');

$userId = (!empty($_GET['userid']) && is_numeric($_GET['userid']))
    ? (int)$_GET['userid']
    : 1001;

try {
    $pdo = getDbConnection();

    $stmt = $pdo->prepare('
        SELECT k.id, k.keyword AS name, COUNT(ltk.tom_id) AS total_usage
        FROM `pomodoro_app5`.`keywords` k
        LEFT JOIN `pomodoro_app5`.`link_tom_to_keywords` ltk ON ltk.keyword_id = k.id
        WHERE k.userid = :userid
        GROUP BY k.id, k.keyword
        ORDER BY k.keyword ASC
    ');

    $stmt->execute(['userid' => $userId]);
    $keywords = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(['ok' => true, 'mysql' => $keywords]);

} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'error' => $e->getMessage()
    ]);
}
