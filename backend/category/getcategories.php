<?php
require_once __DIR__ . '/../db.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$userId = (!empty($_GET['userid']) && is_numeric($_GET['userid'])) ? (int)$_GET['userid'] : 1001;

try {
    $pdo = getDbConnection();

    $stmt = $pdo->prepare("
        SELECT id, category_name, favorite, created_at
        FROM `pomodoro_app5`.`category`
        WHERE userid = :userid
          AND category_name != 'NULL'
        ORDER BY favorite DESC, category_name ASC
    ");

    $stmt->execute(['userid' => $userId]);
    $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($categories as &$cat) {
        $cat['id']       = (int)$cat['id'];
        $cat['favorite'] = (int)$cat['favorite'];
    }

    echo json_encode(['ok' => true, 'categories' => $categories]);

} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
