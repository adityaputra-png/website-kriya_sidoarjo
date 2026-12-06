<?php

declare(strict_types=1);

require __DIR__.'/bootstrap.php';

function cart_set_guest_cookie(string $token): void
{
    setcookie('kriya_cart', $token, [
        'expires' => time() + 31536000,
        'path' => '/',
        'secure' => api_request_is_https(),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
}

function cart_clear_guest_cookie(): void
{
    setcookie('kriya_cart', '', [
        'expires' => time() - 3600,
        'path' => '/',
        'secure' => api_request_is_https(),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
}

function cart_identity(PDO $pdo): string
{
    start_api_session();
    $accountId = filter_var($_SESSION['user_id'] ?? null, FILTER_VALIDATE_INT);
    if ($accountId !== false && $accountId !== null) {
        $accountCheck = $pdo->prepare(
            'SELECT id_pelanggan FROM data_pelanggan WHERE id_pelanggan = ? LIMIT 1'
        );
        $accountCheck->execute([(int) $accountId]);
        if ($accountCheck->fetchColumn() !== false) {
            $userOwner = 'user:'.(int) $accountId;
            $guestToken = $_COOKIE['kriya_cart'] ?? null;
            if (is_string($guestToken) && preg_match('/^[a-f0-9]{64}$/', $guestToken)) {
                $guestOwner = 'guest:'.hash('sha256', $guestToken);
                $pdo->beginTransaction();
                $guestItems = $pdo->prepare(
                    'SELECT id_barang, jumlah_barang, is_selected
                     FROM keranjang WHERE owner_key = ? FOR UPDATE'
                );
                $guestItems->execute([$guestOwner]);
                $existingItem = $pdo->prepare(
                    'SELECT jumlah_barang, is_selected FROM keranjang
                     WHERE owner_key = ? AND id_barang = ? FOR UPDATE'
                );
                $updateItem = $pdo->prepare(
                    'UPDATE keranjang
                     SET jumlah_barang = ?, is_selected = ?, updated_at = NOW()
                     WHERE owner_key = ? AND id_barang = ?'
                );
                $moveItem = $pdo->prepare(
                    'UPDATE keranjang SET owner_key = ?, id_pelanggan = ?, updated_at = NOW()
                     WHERE owner_key = ? AND id_barang = ?'
                );
                $deleteItem = $pdo->prepare(
                    'DELETE FROM keranjang WHERE owner_key = ? AND id_barang = ?'
                );
                foreach ($guestItems->fetchAll() as $item) {
                    $productId = (int) $item['id_barang'];
                    $existingItem->execute([$userOwner, $productId]);
                    $existing = $existingItem->fetch();
                    if ($existing) {
                        $quantity = min(50, (int) $existing['jumlah_barang'] + (int) $item['jumlah_barang']);
                        $selected = (int) ((bool) $existing['is_selected'] || (bool) $item['is_selected']);
                        $updateItem->execute([$quantity, $selected, $userOwner, $productId]);
                        $deleteItem->execute([$guestOwner, $productId]);
                    } else {
                        $moveItem->execute([$userOwner, (int) $accountId, $guestOwner, $productId]);
                    }
                }
                $pdo->commit();
                cart_clear_guest_cookie();
            }
            return $userOwner;
        }

        $_SESSION = [];
        session_regenerate_id(true);
    }

    $token = $_COOKIE['kriya_cart'] ?? null;
    if (!is_string($token) || !preg_match('/^[a-f0-9]{64}$/', $token)) {
        $token = bin2hex(random_bytes(32));
        cart_set_guest_cookie($token);
    }
    return 'guest:'.hash('sha256', $token);
}

function cart_response_rows(PDO $pdo, string $owner): array
{
    $query = $pdo->prepare(
        'SELECT id_barang, jumlah_barang, is_selected
         FROM keranjang WHERE owner_key = ? ORDER BY id_keranjang'
    );
    $query->execute([$owner]);
    return array_map(static fn (array $row): array => [
        'id' => 'db-'.(int) $row['id_barang'],
        'quantity' => (int) $row['jumlah_barang'],
        'selected' => (bool) $row['is_selected'],
    ], $query->fetchAll());
}

try {
    $pdo = database_connection();
    $owner = cart_identity($pdo);

    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
        require_method('GET');
        json_response(['items' => cart_response_rows($pdo, $owner)]);
    }

    require_method('POST');
    $input = read_json_request();
    $items = $input['items'] ?? null;
    if (!is_array($items) || count($items) > 50) {
        json_response(['error' => 'Isi keranjang tidak valid atau terlalu banyak.'], 422);
    }

    $normalizedItems = [];
    foreach ($items as $item) {
        if (!is_array($item)
            || !isset($item['id'], $item['quantity'])
            || filter_var($item['id'], FILTER_VALIDATE_INT) === false
            || (int) $item['id'] < 1
            || filter_var($item['quantity'], FILTER_VALIDATE_INT) === false
            || (int) $item['quantity'] < 1
            || (int) $item['quantity'] > 50
            || !is_bool($item['selected'] ?? null)) {
            json_response(['error' => 'Produk, jumlah, atau pilihan keranjang tidak valid.'], 422);
        }
        $productId = (int) $item['id'];
        if (isset($normalizedItems[$productId])) {
            json_response(['error' => 'Produk yang sama hanya boleh muncul sekali di keranjang.'], 422);
        }
        $normalizedItems[$productId] = [
            'quantity' => (int) $item['quantity'],
            'selected' => $item['selected'] ? 1 : 0,
        ];
    }

    $pdo->beginTransaction();
    $productCheck = $pdo->prepare(
        'SELECT id_barang FROM data_barang WHERE id_barang = ? LIMIT 1'
    );
    $replaceItem = $pdo->prepare(
        'INSERT INTO keranjang (id_pelanggan, id_barang, jumlah_barang, owner_key, is_selected)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           id_pelanggan = VALUES(id_pelanggan),
           jumlah_barang = VALUES(jumlah_barang),
           is_selected = VALUES(is_selected),
           updated_at = NOW()'
    );
    $userId = str_starts_with($owner, 'user:') ? (int) substr($owner, 5) : null;
    foreach ($normalizedItems as $productId => $item) {
        $productCheck->execute([$productId]);
        if ($productCheck->fetchColumn() === false) {
            $pdo->rollBack();
            json_response(['error' => 'Satu atau beberapa produk di keranjang tidak ditemukan.'], 409);
        }
        $replaceItem->execute([$userId, $productId, $item['quantity'], $owner, $item['selected']]);
    }

    $deleteMissing = $normalizedItems
        ? $pdo->prepare(
            'DELETE FROM keranjang WHERE owner_key = ? AND id_barang NOT IN ('
            .implode(',', array_fill(0, count($normalizedItems), '?')).')'
        )
        : $pdo->prepare('DELETE FROM keranjang WHERE owner_key = ?');
    $deleteMissing->execute($normalizedItems ? [$owner, ...array_keys($normalizedItems)] : [$owner]);
    $pdo->commit();

    json_response(['items' => cart_response_rows($pdo, $owner)]);
} catch (PDOException $exception) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('Kriya cart API database error: '.$exception->getMessage());
    json_response(['error' => 'Keranjang gagal diproses ke database. Periksa koneksi MySQL lalu coba lagi.'], 500);
} catch (Throwable $exception) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('Kriya cart API error: '.$exception->getMessage());
    json_response(['error' => 'Keranjang gagal diproses. Silakan coba lagi.'], 500);
}
