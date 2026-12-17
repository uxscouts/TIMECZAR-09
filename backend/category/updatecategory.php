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
$categoryName = trim($input['name'] ?? '');
$userId = (!empty($input['userid']) && is_numeric($input['userid'])) ? (int)$input['userid'] : 1001;

if (!$categoryId || $categoryName === '') {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Category ID and name are required']);
    exit;
}

try {
    $pdo = getDbConnection();

    $stmt = $pdo->prepare('
        UPDATE `pomodoro_app5`.`category`
        SET category_name = :name
        WHERE id = :id AND userid = :userid
    ');

    $stmt->execute([
        'name' => $categoryName,
        'id' => $categoryId,
        'userid' => $userId
    ]);

    echo json_encode(['ok' => true]);

} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
