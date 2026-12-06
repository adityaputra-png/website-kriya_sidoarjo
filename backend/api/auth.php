<?php

declare(strict_types=1);

require __DIR__.'/bootstrap.php';

start_api_session();

function auth_account(PDO $pdo, int $userId): ?array
{
    $query = $pdo->prepare(
        'SELECT id_pelanggan, username, name, email, role
         FROM data_pelanggan
         WHERE id_pelanggan = ?
         LIMIT 1'
    );
    $query->execute([$userId]);
    $user = $query->fetch();
    if (!$user) {
        return null;
    }

    $role = in_array($user['role'], ['admin', 'seller'], true) ? $user['role'] : 'user';
    return [
        'id' => (int) $user['id_pelanggan'],
        'name' => (string) ($user['name'] ?: $user['username']),
        'email' => (string) $user['email'],
        'role' => $role,
        'owner' => $role === 'seller' ? 'seller-'.$user['id_pelanggan'] : null,
    ];
}

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
    require_method('GET');
    $userId = filter_var($_SESSION['user_id'] ?? null, FILTER_VALIDATE_INT);
    if ($userId === false || $userId === null) {
        json_response(['account' => null]);
    }

    try {
        $account = auth_account(database_connection(), (int) $userId);
        if ($account === null) {
            $_SESSION = [];
            session_regenerate_id(true);
        }
        json_response(['account' => $account]);
    } catch (PDOException $exception) {
        error_log('Kriya auth API database error: '.$exception->getMessage());
        json_response(['error' => 'Data akun tidak dapat diperiksa. Periksa koneksi database.'], 500);
    }
}

require_method('POST');
$input = read_json_request();
$action = $input['action'] ?? null;

if ($action === 'logout') {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $cookie = session_get_cookie_params();
        setcookie(session_name(), '', [
            'expires' => time() - 42000,
            'path' => $cookie['path'],
            'domain' => $cookie['domain'],
            'secure' => $cookie['secure'],
            'httponly' => $cookie['httponly'],
            'samesite' => 'Lax',
        ]);
    }
    session_destroy();
    json_response(['message' => 'Kamu telah keluar.']);
}

if (!in_array($action, ['login', 'register'], true)) {
    json_response(['error' => 'Aksi autentikasi tidak dikenal.'], 422);
}

$emailInput = $input['email'] ?? null;
$passwordInput = $input['password'] ?? null;
if (!is_string($emailInput) || !is_string($passwordInput)) {
    json_response(['error' => 'Email dan kata sandi wajib diisi.'], 422);
}

$email = strtolower(trim($emailInput));
$password = $passwordInput;
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 255) {
    json_response(['error' => 'Alamat email tidak valid.'], 422);
}

try {
    $pdo = database_connection();

    if ($action === 'register') {
        $nameInput = $input['name'] ?? null;
        if (!is_string($nameInput)) {
            json_response(['error' => 'Nama wajib diisi untuk membuat akun.'], 422);
        }
        $name = trim($nameInput);
        if ($name === '' || mb_strlen($name) > 255) {
            json_response(['error' => 'Nama wajib diisi dan maksimal 255 karakter.'], 422);
        }
        if (strlen($password) < 8 || strlen($password) > 72) {
            json_response(['error' => 'Kata sandi harus terdiri dari 8 sampai 72 karakter.'], 422);
        }

        $passwordHash = password_hash($password, PASSWORD_DEFAULT);
        if ($passwordHash === false) {
            throw new RuntimeException('Unable to hash account password.');
        }
        $create = $pdo->prepare(
            'INSERT INTO data_pelanggan (username, password, name, email, role, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, NOW(), NOW())'
        );
        $create->execute([$email, $passwordHash, $name, $email, 'user']);
        $userId = (int) $pdo->lastInsertId();
    } else {
        if ($password === '' || strlen($password) > 4096) {
            json_response(['error' => 'Email atau kata sandi salah.'], 401);
        }
        $find = $pdo->prepare(
            'SELECT id_pelanggan, password FROM data_pelanggan WHERE email = ? LIMIT 1'
        );
        $find->execute([$email]);
        $user = $find->fetch();
        if (!$user || !password_verify($password, (string) $user['password'])) {
            json_response(['error' => 'Email atau kata sandi salah.'], 401);
        }

        $userId = (int) $user['id_pelanggan'];
        if (password_needs_rehash((string) $user['password'], PASSWORD_DEFAULT)) {
            $passwordHash = password_hash($password, PASSWORD_DEFAULT);
            if ($passwordHash === false) {
                throw new RuntimeException('Unable to rehash account password.');
            }
            $update = $pdo->prepare(
                'UPDATE data_pelanggan SET password = ?, updated_at = NOW() WHERE id_pelanggan = ?'
            );
            $update->execute([$passwordHash, $userId]);
        }
    }

    session_regenerate_id(true);
    $_SESSION['user_id'] = $userId;
    $account = auth_account($pdo, $userId);
    if ($account === null) {
        throw new RuntimeException('Authenticated account could not be loaded.');
    }
    json_response(['account' => $account], $action === 'register' ? 201 : 200);
} catch (PDOException $exception) {
    if ($exception->getCode() === '23000' && $action === 'register') {
        json_response(['error' => 'Email tersebut sudah terdaftar. Silakan masuk atau gunakan email lain.'], 409);
    }
    error_log('Kriya auth API database error: '.$exception->getMessage());
    json_response(['error' => 'Autentikasi gagal diproses. Periksa koneksi database lalu coba lagi.'], 500);
} catch (RuntimeException $exception) {
    error_log('Kriya auth API error: '.$exception->getMessage());
    json_response(['error' => 'Autentikasi gagal diproses. Silakan coba lagi.'], 500);
}
