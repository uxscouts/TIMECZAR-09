<?php
require_once __DIR__ . '/../db.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

$keywordName = trim($input['name'] ?? '');
$userId = (!empty($input['userid']) && is_numeric($input['userid']))
    ? (int)$input['userid']
    : 1001;

if ($keywordName === '') {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Keyword is required']);
    exit;
}

try {
    $pdo = getDbConnection();

    $stmt = $pdo->prepare('
        INSERT INTO `pomodoro_app5`.`keywords` (userid, keyword)
        VALUES (:userid, :keyword)
    ');

    $stmt->execute([
        'userid' => $userId,
        'keyword' => $keywordName
    ]);

    $newKeyword = [
        'id' => (int)$pdo->lastInsertId(),
        'name' => $keywordName,
        'total_usage' => 0
    ];

    echo json_encode(['ok' => true, 'keyword' => $newKeyword]);

} catch (PDOException $e) {
    // Handle unique index violation (idx_user_keyword) gracefully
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
