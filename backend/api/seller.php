<?php

declare(strict_types=1);

require __DIR__.'/bootstrap.php';

start_api_session();
$pdo = null;
$uploadedImagePath = null;

function seller_input(array $input, string $key, string $default = ''): ?string
{
    $value = $input[$key] ?? $default;
    return is_string($value) ? trim($value) : null;
}

function seller_status_label(string $status): string
{
    return [
        'pending' => 'Menunggu',
        'Menunggu' => 'Menunggu',
        'confirmed' => 'Dikonfirmasi',
        'Dikonfirmasi' => 'Dikonfirmasi',
        'processing' => 'Diproses',
        'Diproses' => 'Diproses',
        'completed' => 'Selesai',
        'Selesai' => 'Selesai',
        'cancelled' => 'Dibatalkan',
        'Dibatalkan' => 'Dibatalkan',
    ][$status] ?? 'Menunggu';
}

function seller_status_code(string $status): string
{
    return [
        'pending' => 'pending',
        'Menunggu' => 'pending',
        'confirmed' => 'confirmed',
        'Dikonfirmasi' => 'confirmed',
        'processing' => 'processing',
        'Diproses' => 'processing',
        'completed' => 'completed',
        'Selesai' => 'completed',
        'cancelled' => 'cancelled',
        'Dibatalkan' => 'cancelled',
    ][$status] ?? 'pending';
}

function seller_public_product(array $row, int $profileId): array
{
    $image = $row['image_path'];
    if ($image && !preg_match('~^(https?://|/)~i', $image)) {
        $image = '/'.ltrim($image, '/');
    }

    return [
        'id' => (int) $row['id_barang'],
        'name' => $row['nama_barang'],
        'category' => $row['category_name'] ?: 'Lokal',
        'price' => (int) $row['harga_barang'],
        'stock' => (int) $row['stock'],
        'seller' => $row['business_name'],
        'owner' => 'db-seller-'.$profileId,
        'image' => $image ?: '/images/products/batik-fashion-2.jpg',
        'description' => $row['description'] ?: 'Karya lokal pilihan dari Kriya Sidoarjo.',
        'specifications' => $row['specifications'] ?: '',
        'databaseId' => (int) $row['id_barang'],
        'status' => 'published',
    ];
}

function seller_image_path(string $relativePath): ?string
{
    $prefix = 'uploads/products/';
    if (!str_starts_with($relativePath, $prefix)) {
        return null;
    }

    $filename = substr($relativePath, strlen($prefix));
    if ($filename === '' || basename($filename) !== $filename) {
        return null;
    }

    return dirname(__DIR__, 2).DIRECTORY_SEPARATOR.'uploads'.DIRECTORY_SEPARATOR.'products'
        .DIRECTORY_SEPARATOR.$filename;
}

function store_seller_product_image(array $upload): array
{
    if (($upload['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        json_response(['error' => 'Foto produk gagal diunggah. Pilih file lalu coba lagi.'], 422);
    }

    $temporaryFile = $upload['tmp_name'] ?? null;
    if (!is_string($temporaryFile) || !is_uploaded_file($temporaryFile)) {
        json_response(['error' => 'Unggahan foto tidak valid. Pilih file produk lalu coba lagi.'], 422);
    }

    $fileSize = filesize($temporaryFile);
    if (!is_int($fileSize) || $fileSize < 1 || $fileSize > 1024 * 1024) {
        json_response(['error' => 'Ukuran foto harus lebih dari 0 dan maksimal 1 MB.'], 422);
    }

    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($temporaryFile);
    $extensions = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
    ];
    if (!is_string($mime) || !isset($extensions[$mime]) || @getimagesize($temporaryFile) === false) {
        json_response(['error' => 'Foto harus berupa gambar JPG, PNG, atau WebP yang valid.'], 422);
    }

    $directory = dirname(__DIR__, 2).DIRECTORY_SEPARATOR.'uploads'.DIRECTORY_SEPARATOR.'products';
    if (!is_dir($directory) && !mkdir($directory, 0755, true) && !is_dir($directory)) {
        throw new RuntimeException('Unable to create product image directory.');
    }

    $filename = bin2hex(random_bytes(16)).'.'.$extensions[$mime];
    $absolutePath = $directory.DIRECTORY_SEPARATOR.$filename;
    if (!move_uploaded_file($temporaryFile, $absolutePath)) {
        throw new RuntimeException('Unable to store uploaded product image.');
    }

    return [
        'relativePath' => 'uploads/products/'.$filename,
        'absolutePath' => $absolutePath,
    ];
}

try {
    $pdo = database_connection();
    $seller = require_api_role($pdo, 'seller');
    $profileQuery = $pdo->prepare(
        'SELECT id, business_name FROM seller_profiles WHERE user_id = ? LIMIT 1'
    );
    $profileQuery->execute([(int) $seller['id_pelanggan']]);
    $profile = $profileQuery->fetch();
    if (!$profile) {
        json_response(['error' => 'Profil toko belum tersedia. Hubungi admin untuk memeriksa akun seller.'], 403);
    }
    $profileId = (int) $profile['id'];

    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
        require_method('GET');

        $productQuery = $pdo->prepare(
            "SELECT b.id_barang, b.nama_barang, b.stock, b.harga_barang, b.description,
                    b.specifications, b.image_path, c.name AS category_name,
                    s.business_name
             FROM data_barang AS b
             JOIN seller_profiles AS s ON s.id = b.seller_profile_id
             LEFT JOIN categories AS c ON c.id = b.category_id
             WHERE b.seller_profile_id = ? AND b.status = 'published'
             ORDER BY b.created_at DESC, b.id_barang DESC"
        );
        $productQuery->execute([$profileId]);
        $products = array_map(
            static fn (array $row): array => seller_public_product($row, $profileId),
            $productQuery->fetchAll(),
        );

        $orderCountQuery = $pdo->prepare(
            'SELECT COUNT(*) FROM pesanan WHERE seller_profile_id = ?'
        );
        $orderCountQuery->execute([$profileId]);
        $pendingCountQuery = $pdo->prepare(
            "SELECT COUNT(*) FROM pesanan
             WHERE seller_profile_id = ? AND status IN ('pending', 'Menunggu')"
        );
        $pendingCountQuery->execute([$profileId]);
        $stockQuery = $pdo->prepare(
            "SELECT COALESCE(SUM(stock), 0) FROM data_barang
             WHERE seller_profile_id = ? AND status = 'published'"
        );
        $stockQuery->execute([$profileId]);

        $orderQuery = $pdo->prepare(
            "SELECT p.id_pesanan, p.order_number, p.nama_pesanan, p.customer_name,
                    p.customer_email, p.customer_phone, p.shipping_address, p.note,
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
             WHERE p.seller_profile_id = ?
             ORDER BY p.id_pesanan DESC"
        );
        $orderQuery->execute([$profileId]);
        $orders = array_map(static function (array $row): array {
            $status = (string) $row['status'];
            return [
                'id' => (int) $row['id_pesanan'],
                'number' => $row['order_number'] ?: 'KS-OLD-'.$row['id_pesanan'],
                'customer' => $row['customer_name'] ?: 'Pembeli',
                'email' => $row['customer_email'],
                'phone' => $row['customer_phone'],
                'address' => $row['shipping_address'],
                'note' => $row['note'],
                'total' => (int) $row['harga_pesanan'],
                'quantity' => (int) $row['jumlah_pesanan'],
                'items' => $row['item_summary'],
                'date' => $row['tanggal_pesanan'],
                'status' => seller_status_label($status),
                'statusCode' => seller_status_code($status),
            ];
        }, $orderQuery->fetchAll());

        json_response([
            'seller' => ['id' => $profileId, 'business' => $profile['business_name']],
            'summary' => [
                'products' => count($products),
                'stock' => (int) $stockQuery->fetchColumn(),
                'orders' => (int) $orderCountQuery->fetchColumn(),
                'pendingOrders' => (int) $pendingCountQuery->fetchColumn(),
            ],
            'products' => $products,
            'orders' => $orders,
        ]);
    }

    require_method('POST');
    $contentType = strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? ''));
    if (str_contains($contentType, 'application/json')) {
        $input = read_json_request();
        $files = [];
    } else {
        $input = $_POST;
        $files = $_FILES;
    }
    $action = seller_input($input, 'action');

    if ($action === 'save-product') {
        $name = seller_input($input, 'name');
        $category = seller_input($input, 'category');
        $description = seller_input($input, 'description');
        $specifications = seller_input($input, 'specifications');
        $priceInput = seller_input($input, 'price');
        $stockInput = seller_input($input, 'stock');
        $idInput = seller_input($input, 'id');
        if ($name === null || $category === null || $description === null
            || $specifications === null || $priceInput === null || $stockInput === null
            || $idInput === null) {
            json_response(['error' => 'Format informasi produk tidak valid.'], 422);
        }

        $price = filter_var($priceInput, FILTER_VALIDATE_INT);
        $stock = filter_var($stockInput, FILTER_VALIDATE_INT);
        if ($name === '' || mb_strlen($name) > 225) {
            json_response(['error' => 'Nama karya wajib diisi dan maksimal 225 karakter.'], 422);
        }
        if ($price === false || $price < 1 || $price > 2147483647) {
            json_response(['error' => 'Harga harus berupa bilangan bulat lebih dari 0.'], 422);
        }
        if ($stock === false || $stock < 0 || $stock > 2147483647) {
            json_response(['error' => 'Stok harus berupa bilangan bulat 0 atau lebih.'], 422);
        }
        if ($description === '' || mb_strlen($description) > 5000
            || mb_strlen($specifications) > 5000) {
            json_response(['error' => 'Deskripsi wajib diisi dan maksimal 5000 karakter.'], 422);
        }

        $categoryQuery = $pdo->prepare(
            'SELECT id FROM categories WHERE name = ? AND is_active = 1 LIMIT 1'
        );
        $categoryQuery->execute([$category]);
        $categoryId = $categoryQuery->fetchColumn();
        if ($categoryId === false) {
            json_response(['error' => 'Kategori produk tidak valid.'], 422);
        }

        $productId = null;
        if ($idInput !== '') {
            $productId = filter_var($idInput, FILTER_VALIDATE_INT);
            if ($productId === false || $productId < 1) {
                json_response(['error' => 'ID produk tidak valid.'], 422);
            }
        }
        $wasUpdate = $productId !== null;

        $upload = $files['image'] ?? null;
        $hasUpload = is_array($upload)
            && (int) ($upload['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE;
        if (!$productId && !$hasUpload) {
            json_response(['error' => 'Foto produk wajib dipilih.'], 422);
        }

        $pdo->beginTransaction();
        $oldImagePath = null;
        if ($productId !== null) {
            $existingQuery = $pdo->prepare(
                'SELECT image_path FROM data_barang
                 WHERE id_barang = ? AND seller_profile_id = ? FOR UPDATE'
            );
            $existingQuery->execute([$productId, $profileId]);
            $oldImagePath = $existingQuery->fetchColumn();
            if ($oldImagePath === false) {
                $pdo->rollBack();
                json_response(['error' => 'Produk tidak ditemukan atau bukan milik tokomu.'], 404);
            }
        }

        $imagePath = is_string($oldImagePath) ? $oldImagePath : null;
        if ($hasUpload) {
            if (!is_array($upload)) {
                $pdo->rollBack();
                json_response(['error' => 'Format file foto tidak valid.'], 422);
            }
            $storedImage = store_seller_product_image($upload);
            $uploadedImagePath = $storedImage['absolutePath'];
            $imagePath = $storedImage['relativePath'];
        }

        if ($productId === null) {
            $create = $pdo->prepare(
                "INSERT INTO data_barang
                 (nama_barang, stock, harga_barang, barang_terjual, seller_profile_id,
                  category_id, description, specifications, image_path, status, created_at, updated_at)
                 VALUES (?, ?, ?, 0, ?, ?, ?, ?, ?, 'published', NOW(), NOW())"
            );
            $create->execute([
                $name,
                $stock,
                $price,
                $profileId,
                (int) $categoryId,
                $description,
                $specifications !== '' ? $specifications : null,
                $imagePath,
            ]);
            $productId = (int) $pdo->lastInsertId();
        } else {
            $update = $pdo->prepare(
                "UPDATE data_barang
                 SET nama_barang = ?, stock = ?, harga_barang = ?, category_id = ?,
                     description = ?, specifications = ?, image_path = ?, status = 'published',
                     updated_at = NOW()
                 WHERE id_barang = ? AND seller_profile_id = ?"
            );
            $update->execute([
                $name,
                $stock,
                $price,
                (int) $categoryId,
                $description,
                $specifications !== '' ? $specifications : null,
                $imagePath,
                $productId,
                $profileId,
            ]);
        }
        $pdo->commit();

        if ($uploadedImagePath !== null && is_string($oldImagePath) && $oldImagePath !== $imagePath) {
            $oldAbsolutePath = seller_image_path($oldImagePath);
            if ($oldAbsolutePath !== null && is_file($oldAbsolutePath) && !unlink($oldAbsolutePath)) {
                error_log('Kriya seller API could not remove replaced product image.');
            }
        }
        $uploadedImagePath = null;
        json_response([
            'message' => $wasUpdate ? 'Karya berhasil diperbarui.' : 'Karya berhasil ditambahkan.',
            'productId' => (int) $productId,
        ]);
    }

    if ($action === 'delete-product') {
        $productId = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);
        if ($productId === false || $productId < 1) {
            json_response(['error' => 'ID produk tidak valid.'], 422);
        }
        $delete = $pdo->prepare(
            "UPDATE data_barang SET status = 'hidden', updated_at = NOW()
             WHERE id_barang = ? AND seller_profile_id = ? AND status <> 'hidden'"
        );
        $delete->execute([$productId, $profileId]);
        if ($delete->rowCount() !== 1) {
            json_response(['error' => 'Produk tidak ditemukan atau bukan milik tokomu.'], 404);
        }
        json_response(['message' => 'Karya berhasil dihapus dari katalog.']);
    }

    if ($action === 'update-order-status') {
        $orderId = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);
        $status = $input['status'] ?? null;
        $labels = [
            'pending' => 'Menunggu',
            'confirmed' => 'Dikonfirmasi',
            'processing' => 'Diproses',
            'completed' => 'Selesai',
            'cancelled' => 'Dibatalkan',
        ];
        if ($orderId === false || $orderId < 1 || !is_string($status) || !isset($labels[$status])) {
            json_response(['error' => 'ID pesanan atau status tidak valid.'], 422);
        }

        $pdo->beginTransaction();
        $orderQuery = $pdo->prepare(
            'SELECT status FROM pesanan
             WHERE id_pesanan = ? AND seller_profile_id = ? FOR UPDATE'
        );
        $orderQuery->execute([$orderId, $profileId]);
        $currentStatus = $orderQuery->fetchColumn();
        if ($currentStatus === false) {
            $pdo->rollBack();
            json_response(['error' => 'Pesanan tidak ditemukan atau bukan milik tokomu.'], 404);
        }

        $nextStatuses = [
            'pending' => ['confirmed', 'cancelled'],
            'confirmed' => ['processing', 'cancelled'],
            'processing' => ['completed', 'cancelled'],
            'completed' => [],
            'cancelled' => [],
        ];
        $currentCode = seller_status_code((string) $currentStatus);
        if (!in_array($status, $nextStatuses[$currentCode], true)) {
            $pdo->rollBack();
            json_response(['error' => 'Status pesanan tidak dapat diubah ke pilihan tersebut. Muat ulang dashboard.'], 409);
        }

        $updateOrder = $pdo->prepare(
            'UPDATE pesanan SET status = ?, updated_at = NOW() WHERE id_pesanan = ?'
        );
        $updateOrder->execute([$status, $orderId]);
        $updateDetails = $pdo->prepare(
            'UPDATE detail_pesanan SET status = ?, updated_at = NOW() WHERE id_pesanan = ?'
        );
        $updateDetails->execute([$labels[$status], $orderId]);
        $pdo->commit();

        json_response(['message' => 'Status pesanan berhasil diperbarui.', 'status' => $labels[$status]]);
    }

    json_response(['error' => 'Aksi seller tidak dikenal.'], 422);
} catch (PDOException $exception) {
    if ($pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    if ($uploadedImagePath !== null && is_file($uploadedImagePath)) {
        unlink($uploadedImagePath);
    }
    error_log('Kriya seller API database error: '.$exception->getMessage());
    json_response(['error' => 'Data seller gagal diproses. Periksa koneksi database lalu coba lagi.'], 500);
} catch (RuntimeException $exception) {
    if ($pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    if ($uploadedImagePath !== null && is_file($uploadedImagePath)) {
        unlink($uploadedImagePath);
    }
    error_log('Kriya seller API error: '.$exception->getMessage());
    json_response(['error' => 'Karya gagal disimpan. Periksa izin folder uploads lalu coba lagi.'], 500);
}
