<?php
require_once __DIR__ . '/../db.php';
header('Content-Type: application/json');

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

// Read JSON payload from React
$input = json_decode(file_get_contents('php://input'), true);

$categoryName = trim($input['name'] ?? '');
$userId = (!empty($input['userid']) && is_numeric($input['userid'])) 
    ? (int)$input['userid'] 
    : 1001;

if ($categoryName === '') {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Category name is required']);
    exit;
}

try {
    $pdo = getDbConnection();

    $stmt = $pdo->prepare('
        INSERT INTO `pomodoro_app5`.`category` (userid, category_name) 
        VALUES (:userid, :name)
    ');
    
    $stmt->execute([
        'userid' => $userId,
        'name' => $categoryName
    ]);

    // Return the new category object so React can append it immediately
    $newCategory = [
        'id' => (int)$pdo->lastInsertId(),
        'name' => $categoryName,
        'total_usage' => 0
    ];

    echo json_encode(['ok' => true, 'category' => $newCategory]);

} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
