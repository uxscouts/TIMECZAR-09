<?php
require_once __DIR__ . '/../db.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
if (!is_array($input) || empty($input['id'])) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Valid tomato id is required']);
    exit;
}

$tomatoId   = (int)$input['id'];
$userId     = (!empty($input['userid']) && is_numeric($input['userid'])) ? (int)$input['userid'] : 1001;
$categoryId = (!empty($input['categoryid']) && is_numeric($input['categoryid'])) ? (int)$input['categoryid'] : null;
$title      = isset($input['title']) && trim($input['title']) !== '' ? mb_substr(trim($input['title']), 0, 100) : null;
$notes      = isset($input['notes']) && trim($input['notes']) !== '' ? trim($input['notes']) : null;

if (!empty($input['tomato_count']) && is_numeric($input['tomato_count']) && (int)$input['tomato_count'] > 0) {
    $durationMins = (int)$input['tomato_count'] * 25;
} elseif (!empty($input['duration_mins']) && is_numeric($input['duration_mins']) && (int)$input['duration_mins'] > 0) {
    $durationMins = (int)$input['duration_mins'];
} else {
    $durationMins = 25;
}

$sessionDate = trim($input['session_date'] ?? '');
$keywordIds  = (isset($input['keyword_ids']) && is_array($input['keyword_ids'])) ? $input['keyword_ids'] : [];

try {
    $pdo = getDbConnection();
    $pdo->beginTransaction();

    // Preserve existing timestamp's time-of-day if date was updated
    $stmtCheck = $pdo->prepare('SELECT created_at FROM `pomodoro_app5`.`tomato` WHERE id = :id AND userid = :userid');
    $stmtCheck->execute(['id' => $tomatoId, 'userid' => $userId]);
    $existing = $stmtCheck->fetch(PDO::FETCH_ASSOC);

    if (!$existing) {
        $pdo->rollBack();
        http_response_code(404);
        echo json_encode(['ok' => false, 'error' => 'Tomato not found']);
        exit;
    }

    if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $sessionDate)) {
        $existingTime = explode(' ', $existing['created_at'])[1] ?? date('H:i:s');
        $createdAt = $sessionDate . ' ' . $existingTime;
    } else {
        $createdAt = $existing['created_at'];
    }

    // 1. Update `tomato`
    $stmtUpdate = $pdo->prepare('
        UPDATE `pomodoro_app5`.`tomato`
        SET categoryid    = :categoryid,
            title         = :title,
            duration_mins = :duration_mins,
            notes         = :notes,
            created_at    = :created_at
        WHERE id = :id AND userid = :userid
    ');

    $stmtUpdate->execute([
        'categoryid'    => $categoryId,
        'title'         => $title,
        'duration_mins' => $durationMins,
        'notes'         => $notes,
        'created_at'    => $createdAt,
        'id'            => $tomatoId,
        'userid'        => $userId,
    ]);

    // 2. Replace linked keywords in `link_tom_to_keywords`
    $stmtDelKw = $pdo->prepare('DELETE FROM `pomodoro_app5`.`link_tom_to_keywords` WHERE tom_id = :tom_id');
    $stmtDelKw->execute(['tom_id' => $tomatoId]);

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
                'tom_id'     => $tomatoId,
                'keyword_id' => $kwId,
                'userid'     => $userId,
            ]);
        }
    }

    $pdo->commit();
    echo json_encode(['ok' => true]);

} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
