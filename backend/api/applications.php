<?php

declare(strict_types=1);

require __DIR__.'/bootstrap.php';

start_api_session();
$pdo = null;

function application_input(string $key): ?string
{
    $value = $_POST[$key] ?? '';
    return is_string($value) ? trim($value) : null;
}

try {
    $pdo = database_connection();
    $user = require_api_role($pdo, 'user');

    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
        require_method('GET');
        $query = $pdo->prepare(
            'SELECT id, business_name, status, review_note, created_at
             FROM seller_applications
             WHERE user_id = ?
             ORDER BY id DESC
             LIMIT 1'
        );
        $query->execute([(int) $user['id_pelanggan']]);
        $application = $query->fetch();
        if ($application) {
            $application['id'] = (int) $application['id'];
            $application['status'] = [
                'pending' => 'Menunggu',
                'approved' => 'Disetujui',
                'rejected' => 'Ditolak',
            ][$application['status']] ?? $application['status'];
            $application['business'] = $application['business_name'];
            unset($application['business_name']);
        }
        json_response(['application' => $application ?: null]);
    }

    require_method('POST');
    $name = application_input('fullName');
    $phoneInput = application_input('phone');
    $address = application_input('address');
    $business = application_input('business');
    $category = application_input('category');
    $description = application_input('description');
    $location = application_input('location');
    $productionMethod = application_input('origin');
    $portfolio = application_input('portfolio');
    $legalInformation = application_input('legality');
    if ($name === null || $phoneInput === null || $address === null || $business === null
        || $category === null || $description === null || $location === null
        || $productionMethod === null || $portfolio === null || $legalInformation === null) {
        json_response(['error' => 'Format pengajuan tidak valid. Periksa kembali isian formulir.'], 422);
    }
    $phone = preg_replace('/\s+/', '', $phoneInput);

    if ($name === '' || mb_strlen($name) > 255) {
        json_response(['error' => 'Nama lengkap wajib diisi dan maksimal 255 karakter.'], 422);
    }
    if (!preg_match('/^[0-9+().-]{8,30}$/', $phone)
        || strlen((string) preg_replace('/\D+/', '', $phone)) < 8
        || strlen((string) preg_replace('/\D+/', '', $phone)) > 15) {
        json_response(['error' => 'Nomor WhatsApp tidak valid.'], 422);
    }
    if ($address === '' || mb_strlen($address) > 5000) {
        json_response(['error' => 'Domisili wajib diisi dan maksimal 5000 karakter.'], 422);
    }
    if ($business === '' || mb_strlen($business) > 255) {
        json_response(['error' => 'Nama usaha wajib diisi dan maksimal 255 karakter.'], 422);
    }
    if ($description === '' || mb_strlen($description) > 5000) {
        json_response(['error' => 'Deskripsi usaha wajib diisi dan maksimal 5000 karakter.'], 422);
    }
    if ($location === '' || mb_strlen($location) > 255) {
        json_response(['error' => 'Lokasi produksi wajib diisi dan maksimal 255 karakter.'], 422);
    }
    if ($productionMethod === '' || mb_strlen($productionMethod) > 255) {
        json_response(['error' => 'Asal produk wajib dipilih.'], 422);
    }
    if (mb_strlen($legalInformation) > 5000) {
        json_response(['error' => 'Informasi legalitas maksimal 5000 karakter.'], 422);
    }
    if ($portfolio !== ''
        && (!filter_var($portfolio, FILTER_VALIDATE_URL) || strlen($portfolio) > 255)) {
        json_response(['error' => 'Tautan portofolio harus berupa URL valid dan maksimal 255 karakter.'], 422);
    }

    $categoryQuery = $pdo->prepare(
        'SELECT id FROM categories WHERE name = ? AND is_active = 1 LIMIT 1'
    );
    $categoryQuery->execute([$category]);
    $categoryId = $categoryQuery->fetchColumn();
    if ($categoryId === false) {
        json_response(['error' => 'Kategori kerajinan tidak valid.'], 422);
    }

    $upload = $_FILES['productPhoto'] ?? null;
    if (!is_array($upload) || (int) ($upload['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        json_response(['error' => 'Foto contoh produk wajib dipilih sebelum mengirim pengajuan.'], 422);
    }
    if ((int) ($upload['size'] ?? 0) < 1 || (int) $upload['size'] > 1024 * 1024) {
        json_response(['error' => 'Ukuran foto harus lebih dari 0 dan maksimal 1 MB.'], 422);
    }

    $temporaryFile = $upload['tmp_name'] ?? '';
    if (!is_string($temporaryFile) || !is_uploaded_file($temporaryFile)) {
        json_response(['error' => 'Unggahan foto tidak valid. Pilih foto produk lalu coba lagi.'], 422);
    }
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($temporaryFile);
    $allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!is_string($mime) || !in_array($mime, $allowedMimes, true)) {
        json_response(['error' => 'Foto harus berformat JPG, PNG, atau WebP.'], 422);
    }

    $photoBytes = file_get_contents($temporaryFile);
    if ($photoBytes === false) {
        json_response(['error' => 'Foto produk gagal dibaca. Coba pilih file lain.'], 422);
    }

    $pdo->beginTransaction();
    $lockUser = $pdo->prepare('SELECT id_pelanggan FROM data_pelanggan WHERE id_pelanggan = ? FOR UPDATE');
    $lockUser->execute([(int) $user['id_pelanggan']]);
    $pendingQuery = $pdo->prepare(
        "SELECT id FROM seller_applications WHERE user_id = ? AND status = 'pending' LIMIT 1"
    );
    $pendingQuery->execute([(int) $user['id_pelanggan']]);
    if ($pendingQuery->fetchColumn() !== false) {
        $pdo->rollBack();
        json_response(['error' => 'Pengajuanmu masih menunggu pemeriksaan admin.'], 409);
    }

    $insert = $pdo->prepare(
        'INSERT INTO seller_applications
         (user_id, applicant_name, applicant_email, phone, address, business_name, category_id,
          business_description, production_location, production_method, portfolio_url,
          product_photo, product_photo_mime, legal_information, status, created_at, updated_at)
         VALUES
         (:user_id, :name, :email, :phone, :address, :business, :category_id, :description,
          :location, :production_method, :portfolio, :product_photo, :product_photo_mime,
          :legal_information, :status, NOW(), NOW())'
    );
    $insert->bindValue(':user_id', (int) $user['id_pelanggan'], PDO::PARAM_INT);
    $insert->bindValue(':name', $name);
    $insert->bindValue(':email', (string) $user['email']);
    $insert->bindValue(':phone', $phone);
    $insert->bindValue(':address', $address);
    $insert->bindValue(':business', $business);
    $insert->bindValue(':category_id', (int) $categoryId, PDO::PARAM_INT);
    $insert->bindValue(':description', $description);
    $insert->bindValue(':location', $location);
    $insert->bindValue(':production_method', $productionMethod);
    $insert->bindValue(':portfolio', $portfolio !== '' ? $portfolio : null);
    $insert->bindValue(':product_photo', $photoBytes, PDO::PARAM_LOB);
    $insert->bindValue(':product_photo_mime', $mime);
    $insert->bindValue(':legal_information', $legalInformation !== '' ? $legalInformation : null);
    $insert->bindValue(':status', 'pending');
    $insert->execute();
    $applicationId = (int) $pdo->lastInsertId();
    $pdo->commit();

    json_response([
        'application' => [
            'id' => $applicationId,
            'business' => $business,
            'status' => 'Menunggu',
            'review_note' => null,
            'created_at' => date(DATE_ATOM),
        ],
    ], 201);
} catch (PDOException $exception) {
    if ($pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('Kriya application API database error: '.$exception->getMessage());
    json_response(['error' => 'Pengajuan gagal disimpan. Periksa koneksi database lalu coba lagi.'], 500);
}
