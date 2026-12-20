<?php
require_once __DIR__ . '/../db.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
if (!is_array($input)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Invalid JSON payload']);
    exit;
}

$userId = (!empty($input['userid']) && is_numeric($input['userid'])) ? (int)$input['userid'] : 1001;
$categoryId = (!empty($input['categoryid']) && is_numeric($input['categoryid'])) ? (int)$input['categoryid'] : null;
$title = isset($input['title']) && trim($input['title']) !== '' ? mb_substr(trim($input['title']), 0, 100) : null;
$notes = isset($input['notes']) && trim($input['notes']) !== '' ? trim($input['notes']) : null;

// Calculate duration_mins from tomato_count (1 tomato = 25 mins)
if (!empty($input['tomato_count']) && is_numeric($input['tomato_count']) && (int)$input['tomato_count'] > 0) {
    $durationMins = (int)$input['tomato_count'] * 25;
} elseif (!empty($input['duration_mins']) && is_numeric($input['duration_mins']) && (int)$input['duration_mins'] > 0) {
    $durationMins = (int)$input['duration_mins'];
} else {
    $durationMins = 25;
}

// Datepicker handling (YYYY-MM-DD + current HH:MM:SS)
$sessionDate = trim($input['session_date'] ?? '');
if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $sessionDate)) {
    $createdAt = $sessionDate . ' ' . date('H:i:s');
} else {
    $createdAt = date('Y-m-d H:i:s');
}

$keywordIds = (isset($input['keyword_ids']) && is_array($input['keyword_ids'])) ? $input['keyword_ids'] : [];

try {
    $pdo = getDbConnection();
    $pdo->beginTransaction();

    $stmtTomato = $pdo->prepare('
        INSERT INTO `pomodoro_app5`.`tomato` (userid, categoryid, title, duration_mins, notes, created_at)
        VALUES (:userid, :categoryid, :title, :duration_mins, :notes, :created_at)
    ');

    $stmtTomato->execute([
        'userid'        => $userId,
        'categoryid'    => $categoryId,
        'title'         => $title,
        'duration_mins' => $durationMins,
        'notes'         => $notes,
        'created_at'    => $createdAt,
    ]);

    $newTomatoId = (int)$pdo->lastInsertId();

    if (!empty($keywordIds)) {
        $cleanKeywordIds = array_unique(array_filter(array_map('intval', $keywordIds), fn($id) => $id > 0));

        $stmtLink = $pdo->prepare('
            INSERT INTO `pomodoro_app5`.`link_tom_to_keywords` (tom_id, keyword_id)
            SELECT :tom_id, k.id
            FROM `pomodoro_app5`.`keywords` k
            WHERE k.id = :keyword_id AND k.userid = :userid
        ');

        foreach ($cleanKeywordIds as $kwId) {
            $stmtLink->execute([
                'tom_id'     => $newTomatoId,
                'keyword_id' => $kwId,
                'userid'     => $userId,
            ]);
        }
    }

    $pdo->commit();
    echo json_encode(['ok' => true, 'tomato_id' => $newTomatoId]);

} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
