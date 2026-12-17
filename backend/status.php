<?php
require_once __DIR__ . '/db.php';
header('Content-Type: application/json');

$pdo = getDbConnection();
$version = $pdo->query('SELECT VERSION()')->fetchColumn();

echo json_encode(['ok' => true, 'mysql' => $version]);