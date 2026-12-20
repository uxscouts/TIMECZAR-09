<?php
require_once __DIR__ . '/../db.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$userId = (!empty($_GET['userid']) && is_numeric($_GET['userid'])) ? (int)$_GET['userid'] : 1001;
$limit  = (!empty($_GET['limit']) && is_numeric($_GET['limit'])) ? min(50, max(1, (int)$_GET['limit'])) : 5;

try {
    $pdo = getDbConnection();

    $stmt = $pdo->prepare("
        SELECT
            t.id,
            t.userid,
            t.categoryid,
            c.category_name,
            t.title,
            t.duration_mins,
            t.notes,
            t.created_at
        FROM `pomodoro_app5`.`tomato` t
        LEFT JOIN `pomodoro_app5`.`category` c ON t.categoryid = c.id
        WHERE t.userid = :userid
        ORDER BY t.created_at DESC, t.id DESC
        LIMIT {$limit}
    ");
    $stmt->execute(['userid' => $userId]);
    $tomatoes = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Attach keywords for each tomato
    $stmtKw = $pdo->prepare('
        SELECT k.id, k.keyword
        FROM `pomodoro_app5`.`keywords` k
        INNER JOIN `pomodoro_app5`.`link_tom_to_keywords` ltk ON k.id = ltk.keyword_id
        WHERE ltk.tom_id = :tom_id
        ORDER BY k.keyword ASC
    ');

    foreach ($tomatoes as &$tom) {
        $tom['id']            = (int)$tom['id'];
        $tom['categoryid']    = $tom['categoryid'] !== null ? (int)$tom['categoryid'] : null;
        $tom['duration_mins'] = (int)$tom['duration_mins'];
        if ($tom['category_name'] === 'NULL') {
            $tom['category_name'] = null;
        }

        $stmtKw->execute(['tom_id' => $tom['id']]);
        $kws = $stmtKw->fetchAll(PDO::FETCH_ASSOC);
        foreach ($kws as &$k) {
            $k['id'] = (int)$k['id'];
        }
        $tom['keywords'] = $kws;
    }

    echo json_encode(['ok' => true, 'tomatoes' => $tomatoes]);

} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
