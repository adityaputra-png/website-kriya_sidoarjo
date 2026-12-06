<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function json_response(array $payload, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function require_method(string $method): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== $method) {
        header('Allow: '.$method);
        json_response(['error' => 'Metode permintaan tidak didukung.'], 405);
    }
}

function read_json_request(): array
{
    $contentType = $_SERVER['CONTENT_TYPE'] ?? '';
    if (!str_contains(strtolower($contentType), 'application/json')) {
        json_response(['error' => 'Kirim data dengan format application/json.'], 415);
    }

    $body = file_get_contents('php://input');
    try {
        $data = json_decode($body, true, 512, JSON_THROW_ON_ERROR);
    } catch (JsonException) {
        json_response(['error' => 'Format JSON tidak valid.'], 400);
    }

    if (!is_array($data)) {
        json_response(['error' => 'Isi permintaan harus berupa objek JSON.'], 400);
    }

    return $data;
}

final class DatabaseSessionHandler implements SessionHandlerInterface
{
    public function __construct(private PDO $pdo)
    {
    }

    public function open(string $path, string $name): bool
    {
        return true;
    }

    public function close(): bool
    {
        return true;
    }

    public function read(string $id): string|false
    {
        $query = $this->pdo->prepare(
            'SELECT payload FROM sessions
             WHERE id = ? AND last_activity >= ? LIMIT 1'
        );
        $query->execute([$id, time() - (int) ini_get('session.gc_maxlifetime')]);
        $payload = $query->fetchColumn();
        return $payload === false ? '' : (string) $payload;
    }

    public function write(string $id, string $data): bool
    {
        $query = $this->pdo->prepare(
            'INSERT INTO sessions (id, user_id, ip_address, user_agent, payload, last_activity)
             VALUES (?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE user_id = VALUES(user_id),
                 ip_address = VALUES(ip_address), user_agent = VALUES(user_agent),
                 payload = VALUES(payload), last_activity = VALUES(last_activity)'
        );
        $query->execute([
            $id,
            isset($_SESSION['user_id']) ? (int) $_SESSION['user_id'] : null,
            $_SERVER['REMOTE_ADDR'] ?? null,
            isset($_SERVER['HTTP_USER_AGENT']) ? mb_substr((string) $_SERVER['HTTP_USER_AGENT'], 0, 1000) : null,
            $data,
            time(),
        ]);
        return true;
    }

    public function destroy(string $id): bool
    {
        $query = $this->pdo->prepare('DELETE FROM sessions WHERE id = ?');
        $query->execute([$id]);
        return true;
    }

    public function gc(int $max_lifetime): int|false
    {
        $query = $this->pdo->prepare('DELETE FROM sessions WHERE last_activity < ?');
        $query->execute([time() - $max_lifetime]);
        return $query->rowCount();
    }
}

function api_request_is_https(): bool
{
    return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || strtolower((string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '')) === 'https';
}

function start_api_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    session_name('kriya_session');
    session_set_cookie_params([
        'httponly' => true,
        'secure' => api_request_is_https(),
        'samesite' => 'Lax',
        'path' => '/',
    ]);
    session_set_save_handler(new DatabaseSessionHandler(database_connection()), true);
    session_start();
}

function require_api_user(PDO $pdo): array
{
    start_api_session();
    $userId = filter_var($_SESSION['user_id'] ?? null, FILTER_VALIDATE_INT);
    if ($userId === false || $userId === null) {
        json_response(['error' => 'Silakan masuk terlebih dahulu.'], 401);
    }

    $query = $pdo->prepare(
        'SELECT id_pelanggan, username, name, email, role
         FROM data_pelanggan
         WHERE id_pelanggan = ?
         LIMIT 1'
    );
    $query->execute([(int) $userId]);
    $user = $query->fetch();
    if (!$user) {
        $_SESSION = [];
        session_regenerate_id(true);
        json_response(['error' => 'Sesi akun tidak valid. Silakan masuk kembali.'], 401);
    }

    return $user;
}

function require_api_role(PDO $pdo, string $role): array
{
    $user = require_api_user($pdo);
    if ($user['role'] !== $role) {
        json_response(['error' => 'Akses tidak diizinkan.'], 403);
    }

    return $user;
}

function database_connection(): PDO
{
    static $connection;
    if ($connection instanceof PDO) {
        return $connection;
    }

    $config = require dirname(__DIR__).'/config.php';
    $database = $config['database'];
    $dsn = sprintf(
        'mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
        $database['host'],
        $database['port'],
        $database['name'],
    );

    $connection = new PDO($dsn, $database['username'], $database['password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);

    return $connection;
}
