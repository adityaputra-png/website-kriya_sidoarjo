<?php

declare(strict_types=1);

require __DIR__.'/bootstrap.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
    require_method('GET');

    $productId = filter_var($_GET['product_id'] ?? null, FILTER_VALIDATE_INT);
    if ($productId === false || $productId < 1) {
        json_response(['error' => 'ID produk tidak valid.'], 422);
    }

    try {
        $query = database_connection()->prepare(
            'SELECT r.id_ulasan, r.rating, r.isi, r.created_at,
                    COALESCE(NULLIF(r.reviewer_name, \'\'), NULLIF(p.name, \'\'), p.username, \'Pembeli\') AS reviewer
             FROM ulasan AS r
             JOIN data_pelanggan AS p ON p.id_pelanggan = r.id_pelanggan
             WHERE r.id_barang = ?
             ORDER BY r.created_at DESC, r.id_ulasan DESC'
        );
        $query->execute([$productId]);
        $reviews = array_map(static fn (array $row): array => [
            'id' => (int) $row['id_ulasan'],
            'rating' => (int) $row['rating'],
            'comment' => (string) $row['isi'],
            'name' => (string) $row['reviewer'],
            'createdAt' => $row['created_at'],
        ], $query->fetchAll());
        json_response(['reviews' => $reviews]);
    } catch (PDOException $exception) {
        error_log('Kriya reviews API database error: '.$exception->getMessage());
        json_response(['error' => 'Penilaian produk gagal dimuat dari database.'], 500);
    }
}

require_method('POST');
$input = read_json_request();
$action = $input['action'] ?? 'create';

try {
    $pdo = database_connection();
    $account = require_api_user($pdo);
    if ($account['role'] === 'admin') {
        json_response(['error' => 'Akun admin tidak dapat mengirim penilaian produk.'], 403);
    }

    $accountId = (int) $account['id_pelanggan'];
    $reviewerName = trim((string) ($account['name'] ?: $account['username']));
    if ($action === 'legacy-import') {
        $legacyReviews = $input['reviews'] ?? null;
        if (!is_array($legacyReviews) || count($legacyReviews) > 100) {
            json_response(['error' => 'Data penilaian lama tidak valid.'], 422);
        }

        $pdo->beginTransaction();
        $productCheck = $pdo->prepare(
            "SELECT id_barang FROM data_barang WHERE id_barang = ? AND status = 'published'"
        );
        $duplicateCheck = $pdo->prepare(
            'SELECT id_ulasan FROM ulasan
             WHERE id_barang = ? AND id_pelanggan = ? AND id_detail IS NULL
                   AND rating = ? AND isi = ?
             LIMIT 1'
        );
        $insert = $pdo->prepare(
            'INSERT INTO ulasan (id_detail, id_barang, id_pelanggan, isi, rating, reviewer_name, created_at, updated_at)
             VALUES (NULL, ?, ?, ?, ?, ?, ?, NOW(), NOW())'
        );
        $imported = 0;
        foreach ($legacyReviews as $review) {
            if (!is_array($review)
                || !isset($review['productId'], $review['rating'], $review['name'])
                || !is_string($review['name'])) {
                continue;
            }
            $productId = filter_var($review['productId'], FILTER_VALIDATE_INT);
            $rating = filter_var($review['rating'], FILTER_VALIDATE_INT);
            $comment = $review['comment'] ?? '';
            if ($productId === false || $productId < 1
                || $rating === false || $rating < 1 || $rating > 5
                || !is_string($comment) || mb_strlen($comment) > 500
                || mb_strtolower(trim($review['name'])) !== mb_strtolower($reviewerName)) {
                continue;
            }

            $productCheck->execute([$productId]);
            if ($productCheck->fetchColumn() === false) {
                continue;
            }
            $duplicateCheck->execute([$productId, $accountId, $rating, trim($comment)]);
            if ($duplicateCheck->fetchColumn() !== false) {
                continue;
            }
            $createdAt = $review['createdAt'] ?? null;
            $timestamp = is_string($createdAt) && strtotime($createdAt) !== false
                ? date('Y-m-d H:i:s', strtotime($createdAt))
                : date('Y-m-d H:i:s');
            $insert->execute([$productId, $accountId, trim($comment), $rating, $reviewerName, $timestamp]);
            $imported++;
        }
        $pdo->commit();
        json_response(['message' => 'Penilaian lama berhasil dipindahkan.', 'imported' => $imported]);
    }

    $productId = filter_var($input['productId'] ?? null, FILTER_VALIDATE_INT);
    $rating = filter_var($input['rating'] ?? null, FILTER_VALIDATE_INT);
    $comment = $input['comment'] ?? '';
    if ($productId === false || $productId < 1) {
        json_response(['error' => 'ID produk tidak valid.'], 422);
    }
    if ($rating === false || $rating < 1 || $rating > 5) {
        json_response(['error' => 'Pilih rating dari 1 sampai 5 bintang.'], 422);
    }
    if (!is_string($comment) || mb_strlen(trim($comment)) > 500) {
        json_response(['error' => 'Ulasan maksimal 500 karakter.'], 422);
    }

    $productCheck = $pdo->prepare(
        "SELECT id_barang FROM data_barang WHERE id_barang = ? AND status = 'published' LIMIT 1"
    );
    $productCheck->execute([$productId]);
    if ($productCheck->fetchColumn() === false) {
        json_response(['error' => 'Produk tidak ditemukan atau tidak tersedia.'], 404);
    }

    $insert = $pdo->prepare(
        'INSERT INTO ulasan (id_detail, id_barang, id_pelanggan, isi, rating, reviewer_name, created_at, updated_at)
         VALUES (NULL, ?, ?, ?, ?, ?, NOW(), NOW())'
    );
    $insert->execute([$productId, $accountId, trim($comment), $rating, $reviewerName]);
    json_response([
        'message' => 'Penilaian berhasil disimpan ke database.',
        'review' => [
            'id' => (int) $pdo->lastInsertId(),
            'rating' => $rating,
            'comment' => trim($comment),
            'name' => $reviewerName,
            'createdAt' => date(DATE_ATOM),
        ],
    ], 201);
} catch (PDOException $exception) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('Kriya reviews API database error: '.$exception->getMessage());
    json_response(['error' => 'Penilaian gagal disimpan ke database. Periksa koneksi MySQL lalu coba lagi.'], 500);
}
