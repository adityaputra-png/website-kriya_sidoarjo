<?php

declare(strict_types=1);

require __DIR__.'/bootstrap.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
    require_method('GET');

    try {
        $pdo = database_connection();
        $account = require_api_user($pdo);
        $ordersQuery = $pdo->prepare(
            "SELECT p.id_pesanan, p.order_number, p.nama_pesanan, p.customer_name,
                    p.harga_pesanan, p.jumlah_pesanan, p.status, p.tanggal_pesanan,
                    COALESCE(items.item_summary, p.nama_pesanan) AS item_summary
             FROM pesanan AS p
             LEFT JOIN (
                 SELECT d.id_pesanan,
                        GROUP_CONCAT(
                            CONCAT(COALESCE(d.product_name, b.nama_barang, 'Produk'),
                                   ' × ', d.jumlah_barang)
                            ORDER BY d.id_detail SEPARATOR ', '
                        ) AS item_summary
                 FROM detail_pesanan AS d
                 LEFT JOIN data_barang AS b ON b.id_barang = d.id_barang
                 GROUP BY d.id_pesanan
             ) AS items ON items.id_pesanan = p.id_pesanan
             WHERE p.id_pelanggan = ?
             ORDER BY p.id_pesanan DESC"
        );
        $ordersQuery->execute([(int) $account['id_pelanggan']]);
        $orders = array_map(static fn (array $row): array => [
            'id' => (int) $row['id_pesanan'],
            'number' => $row['order_number'] ?: 'KS-OLD-'.$row['id_pesanan'],
            'customer' => $row['customer_name'] ?: 'Pembeli',
            'items' => (string) $row['item_summary'],
            'total' => (int) $row['harga_pesanan'],
            'quantity' => (int) $row['jumlah_pesanan'],
            'status' => (string) $row['status'],
            'date' => $row['tanggal_pesanan'],
        ], $ordersQuery->fetchAll());
        json_response(['orders' => $orders]);
    } catch (PDOException $exception) {
        error_log('Kriya orders API database error: '.$exception->getMessage());
        json_response(['error' => 'Riwayat pesanan gagal dimuat dari database.'], 500);
    }
}

require_method('POST');
$input = read_json_request();

$nameInput = $input['name'] ?? null;
$emailInput = $input['email'] ?? null;
$phoneInput = $input['phone'] ?? null;
$addressInput = $input['address'] ?? null;
$noteInput = $input['note'] ?? '';
if (!is_string($nameInput) || !is_string($emailInput) || !is_string($phoneInput)
    || !is_string($addressInput) || !is_string($noteInput)) {
    json_response(['error' => 'Format informasi penerima tidak valid.'], 422);
}

$name = trim($nameInput);
$email = strtolower(trim($emailInput));
$phone = preg_replace('/\s+/', '', trim($phoneInput));
$address = trim($addressInput);
$note = trim($noteInput);
$items = $input['items'] ?? null;

if ($name === '' || mb_strlen($name) > 255) {
    json_response(['error' => 'Nama penerima wajib diisi dan maksimal 255 karakter.'], 422);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 255) {
    json_response(['error' => 'Alamat email tidak valid.'], 422);
}
if (!preg_match('/^[0-9+().-]{8,30}$/', $phone)
    || strlen((string) preg_replace('/\D+/', '', $phone)) < 8
    || strlen((string) preg_replace('/\D+/', '', $phone)) > 15) {
    json_response(['error' => 'Nomor WhatsApp tidak valid.'], 422);
}
if ($address === '' || mb_strlen($address) > 5000) {
    json_response(['error' => 'Alamat pengiriman wajib diisi dan maksimal 5000 karakter.'], 422);
}
if (mb_strlen($note) > 2000) {
    json_response(['error' => 'Catatan pesanan maksimal 2000 karakter.'], 422);
}
if (!is_array($items) || count($items) < 1 || count($items) > 20) {
    json_response(['error' => 'Pesanan harus berisi 1 sampai 20 produk.'], 422);
}

$quantities = [];
foreach ($items as $item) {
    if (!is_array($item)
        || !isset($item['id'], $item['quantity'])
        || filter_var($item['id'], FILTER_VALIDATE_INT) === false
        || (int) $item['id'] < 1
        || filter_var($item['quantity'], FILTER_VALIDATE_INT) === false
        || (int) $item['quantity'] < 1
        || (int) $item['quantity'] > 50) {
        json_response(['error' => 'Produk atau jumlah dalam pesanan tidak valid.'], 422);
    }

    $productId = (int) $item['id'];
    if (isset($quantities[$productId])) {
        json_response(['error' => 'Produk yang sama tidak boleh dikirim lebih dari sekali.'], 422);
    }
    $quantities[$productId] = (int) $item['quantity'];
}

$pdo = null;
try {
    $pdo = database_connection();
    $pdo->beginTransaction();

    $placeholders = implode(',', array_fill(0, count($quantities), '?'));
    $productQuery = $pdo->prepare(
        "SELECT id_barang, nama_barang, stock, harga_barang, seller_profile_id
         FROM data_barang
         WHERE status = 'published' AND id_barang IN ($placeholders)
         FOR UPDATE"
    );
    $productQuery->execute(array_keys($quantities));
    $products = $productQuery->fetchAll();

    if (count($products) !== count($quantities)) {
        $pdo->rollBack();
        json_response(['error' => 'Satu atau beberapa produk tidak tersedia lagi. Muat ulang katalog.'], 409);
    }

    $sellerIds = [];
    $receiptItems = [];
    $total = 0;
    $totalQuantity = 0;
    foreach ($products as $product) {
        $id = (int) $product['id_barang'];
        $quantity = $quantities[$id];
        if ((int) $product['stock'] < $quantity) {
            $pdo->rollBack();
            json_response(['error' => 'Stok '.$product['nama_barang'].' tidak mencukupi. Muat ulang katalog.'], 409);
        }

        $sellerIds[(string) ($product['seller_profile_id'] ?? 'null')] = true;
        $unitPrice = (int) $product['harga_barang'];
        $lineTotal = $unitPrice * $quantity;
        $receiptItems[] = [
            'name' => (string) $product['nama_barang'],
            'quantity' => $quantity,
            'unitPrice' => $unitPrice,
            'lineTotal' => $lineTotal,
        ];
        $total += $lineTotal;
        $totalQuantity += $quantity;
    }

    if ($total > 2147483647) {
        $pdo->rollBack();
        json_response(['error' => 'Total pesanan melebihi batas yang didukung database.'], 422);
    }

    if (count($sellerIds) > 1) {
        $pdo->rollBack();
        json_response(['error' => 'Satu pesanan hanya boleh berisi produk dari satu pengrajin.'], 422);
    }

    $customerQuery = $pdo->prepare(
        'SELECT id_pelanggan FROM data_pelanggan WHERE email = ? LIMIT 1 FOR UPDATE'
    );
    $customerQuery->execute([$email]);
    $customerId = $customerQuery->fetchColumn();

    if ($customerId === false) {
        $username = 'tamu_'.substr(hash('sha256', $email), 0, 20);
        $randomPassword = bin2hex(random_bytes(32));
        $passwordHash = password_hash($randomPassword, PASSWORD_DEFAULT);
        if ($passwordHash === false) {
            throw new RuntimeException('Unable to hash guest password.');
        }

        $customerInsert = $pdo->prepare(
            'INSERT INTO data_pelanggan (username, password, name, email, role, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, NOW(), NOW())'
        );
        $customerInsert->execute([$username, $passwordHash, $name, $email, 'user']);
        $customerId = (int) $pdo->lastInsertId();
    } else {
        $customerId = (int) $customerId;
    }

    $orderNumber = 'KS-'.date('Ymd').'-'.strtoupper(bin2hex(random_bytes(4)));
    $firstProduct = $products[0];
    $sellerName = 'Pengrajin lokal';
    if ($firstProduct['seller_profile_id'] !== null) {
        $sellerQuery = $pdo->prepare(
            'SELECT business_name FROM seller_profiles WHERE id = ? LIMIT 1'
        );
        $sellerQuery->execute([(int) $firstProduct['seller_profile_id']]);
        $sellerName = (string) ($sellerQuery->fetchColumn() ?: $sellerName);
    }
    $orderInsert = $pdo->prepare(
        'INSERT INTO pesanan
         (nama_pesanan, jumlah_pesanan, harga_pesanan, tanggal_pesanan, id_pelanggan,
          order_number, seller_profile_id, customer_name, customer_email, customer_phone,
          shipping_address, note, status, created_at, updated_at)
         VALUES (?, ?, ?, CURDATE(), ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())'
    );
    $orderInsert->execute([
        'Pesanan '.$orderNumber,
        $totalQuantity,
        $total,
        $customerId,
        $orderNumber,
        $firstProduct['seller_profile_id'],
        $name,
        $email,
        $phone,
        $address,
        $note !== '' ? $note : null,
        'pending',
    ]);
    $orderId = (int) $pdo->lastInsertId();

    $detailInsert = $pdo->prepare(
        'INSERT INTO detail_pesanan
         (id_pesanan, id_pelanggan, id_barang, jumlah_barang, status, harga_barang,
          product_name, unit_price, line_total, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())'
    );
    $stockUpdate = $pdo->prepare(
        'UPDATE data_barang
         SET stock = stock - ?, barang_terjual = barang_terjual + ?, updated_at = NOW()
         WHERE id_barang = ? AND stock >= ?'
    );

    foreach ($products as $product) {
        $id = (int) $product['id_barang'];
        $quantity = $quantities[$id];
        $price = (int) $product['harga_barang'];

        $detailInsert->execute([
            $orderId,
            $customerId,
            $id,
            $quantity,
            'Menunggu',
            $price,
            $product['nama_barang'],
            $price,
            $price * $quantity,
        ]);
        $stockUpdate->execute([$quantity, $quantity, $id, $quantity]);
        if ($stockUpdate->rowCount() !== 1) {
            throw new RuntimeException('Stock changed during checkout.');
        }
    }

    $paymentInsert = $pdo->prepare(
        'INSERT INTO pembayaran
         (id_pesanan, nama_pembayaran, tanggal_pembayaran, status, created_at, updated_at)
         VALUES (?, ?, CURDATE(), ?, NOW(), NOW())'
    );
    $paymentInsert->execute([$orderId, 'Belum dipilih', 'Menunggu']);

    $pdo->commit();
    json_response([
        'order' => [
            'id' => $orderId,
            'number' => $orderNumber,
            'date' => date(DATE_ATOM),
            'seller' => $sellerName,
            'customer' => [
                'name' => $name,
                'email' => $email,
                'phone' => $phone,
                'address' => $address,
                'note' => $note,
            ],
            'items' => $receiptItems,
            'total' => $total,
            'quantity' => $totalQuantity,
            'status' => 'Menunggu',
            'paymentStatus' => 'Belum dibayar',
        ],
    ], 201);
} catch (PDOException $exception) {
    if ($pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('Kriya order API database error: '.$exception->getMessage());
    json_response(['error' => 'Pesanan gagal disimpan. Periksa koneksi database lalu coba lagi.'], 500);
} catch (RuntimeException $exception) {
    if ($pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('Kriya order API error: '.$exception->getMessage());
    json_response(['error' => 'Pesanan gagal diproses. Silakan coba lagi.'], 500);
}
