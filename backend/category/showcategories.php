<?php 
require_once __DIR__ . '/../db.php'; 
// Now (inside backend/category/):
header('Content-Type: application/json'); 

$userId = (!empty($_GET['userid']) && is_numeric($_GET['userid'])) 
    ? (int)$_GET['userid'] 
    : 1001;

try {
    $pdo = getDbConnection(); 

    // Double-check if this should be pomodoro_app3 or pomodoro_app5
    $stmt = $pdo->prepare('
        SELECT c.id, c.category_name AS name, COUNT(t.id) AS total_usage 
        FROM `pomodoro_app5`.`category` c 
        LEFT JOIN `pomodoro_app5`.`tomato` t ON t.categoryid = c.id 
        WHERE c.userid = :userid 
        GROUP BY c.id, c.category_name 
        ORDER BY c.category_name ASC
    ');

    $stmt->execute(['userid' => $userId]);
    $showcategories = $stmt->fetchAll(PDO::FETCH_ASSOC); 

    echo json_encode(['ok' => true, 'mysql' => $showcategories]);

} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        'ok' => false, 
        'error' => $e->getMessage() // Reveals the exact SQL or PHP error
    ]);
}
