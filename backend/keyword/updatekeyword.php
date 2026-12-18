<?php
require_once __DIR__ . '/../db.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

$keywordId = isset($input['id']) && is_numeric($input['id']) ? (int)$input['id'] : null;
$keywordName = trim($input['name'] ?? '');
$userId = (!empty($input['userid']) && is_numeric($input['userid'])) ? (int)$input['userid'] : 1001;

if (!$keywordId || $keywordName === '') {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Keyword ID and name are required']);
    exit;
}

try {
    $pdo = getDbConnection();

    $stmt = $pdo->prepare('
        UPDATE `pomodoro_app5`.`keywords`
        SET keyword = :keyword
        WHERE id = :id AND userid = :userid
    ');

    $stmt->execute([
        'keyword' => $keywordName,
        'id' => $keywordId,
        'userid' => $userId
    ]);

    echo json_encode(['ok' => true]);

} catch (PDOException $e) {
    if ($e->getCode() === '23000') {
        http_response_code(409);
        echo json_encode(['ok' => false, 'error' => 'This keyword already exists.']);
    } else {
        http_response_code(500);
        echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
    }
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
