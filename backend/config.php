<?php

$databaseUrl = getenv('DATABASE_URL') ?: getenv('MYSQL_URL') ?: '';
$urlParts = $databaseUrl !== '' ? parse_url($databaseUrl) : false;
$urlDatabase = is_array($urlParts) ? ltrim((string) ($urlParts['path'] ?? ''), '/') : '';

return [
    'database' => [
        'host' => getenv('KRIYA_DB_HOST') ?: getenv('MYSQLHOST') ?: (is_array($urlParts) ? ($urlParts['host'] ?? '127.0.0.1') : '127.0.0.1'),
        'port' => getenv('KRIYA_DB_PORT') ?: getenv('MYSQLPORT') ?: (is_array($urlParts) ? (string) ($urlParts['port'] ?? '3306') : '3306'),
        'name' => getenv('KRIYA_DB_NAME') ?: getenv('MYSQLDATABASE') ?: ($urlDatabase !== '' ? rawurldecode($urlDatabase) : 'kriya_sidoarjo'),
        'username' => getenv('KRIYA_DB_USERNAME') ?: getenv('MYSQLUSER') ?: (is_array($urlParts) ? rawurldecode((string) ($urlParts['user'] ?? 'root')) : 'root'),
        'password' => getenv('KRIYA_DB_PASSWORD') ?: getenv('MYSQLPASSWORD') ?: (is_array($urlParts) ? rawurldecode((string) ($urlParts['pass'] ?? '')) : ''),
    ],
];
