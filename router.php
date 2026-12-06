<?php

declare(strict_types=1);

$requestPath = rawurldecode((string) (parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/'));
$normalizedPath = strtolower(str_replace('\\', '/', $requestPath));

if ($normalizedPath === '/backend/config.php'
    || preg_match('~(?:^|/)\.(?:env|git)(?:/|$)~', $normalizedPath)
    || str_ends_with($normalizedPath, '.sql')) {
    http_response_code(404);
    exit;
}

if ($normalizedPath === '/') {
    $requestPath = '/index.html';
}

$documentRoot = realpath(__DIR__);
$requestedFile = realpath(__DIR__.DIRECTORY_SEPARATOR.ltrim(str_replace('/', DIRECTORY_SEPARATOR, $requestPath), DIRECTORY_SEPARATOR));

if ($documentRoot !== false
    && $requestedFile !== false
    && str_starts_with($requestedFile, $documentRoot.DIRECTORY_SEPARATOR)
    && is_file($requestedFile)) {
    return false;
}

http_response_code(404);
