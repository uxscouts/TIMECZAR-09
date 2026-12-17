<?php

function getDbConnection(): PDO {
    $host = getenv('DB_HOST') ?: 'tunnel';
    $port = getenv('DB_PORT') ?: '3307';
    $name = getenv('DB_NAME');
    $user = getenv('DB_USER');
    $pass = getenv('DB_PASS');

    if (!$name || !$user || $pass === false) {
        throw new RuntimeException('Missing database environment variables.');
    }

    $dsn = "mysql:host={$host};port={$port};dbname={$name};charset=utf8mb4";

    return new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
}
