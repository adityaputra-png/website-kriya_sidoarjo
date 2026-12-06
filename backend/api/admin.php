<?php

declare(strict_types=1);

require __DIR__.'/bootstrap.php';

start_api_session();
$pdo = null;

function application_status_label(string $status): string
{
    return [
        'pending' => 'Menunggu',
        'approved' => 'Disetujui',
        'rejected' => 'Ditolak',
    ][$status] ?? $status;
}

function order_status_label(string $status): string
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

function admin_dashboard_data(PDO $pdo): array
{
    $summary = [
        'products' => (int) $pdo->query("SELECT COUNT(*) FROM data_barang WHERE status = 'published'")->fetchColumn(),
        'pendingApplications' => (int) $pdo->query("SELECT COUNT(*) FROM seller_applications WHERE status = 'pending'")->fetchColumn(),
        'orders' => (int) $pdo->query('SELECT COUNT(*) FROM pesanan')->fetchColumn(),
    ];

    $applicationQuery = $pdo->query(
        'SELECT a.id, a.applicant_name, a.applicant_email, a.business_name, a.business_description,
                a.production_location, a.production_method, a.portfolio_url, a.legal_information,
                a.product_photo, a.product_photo_mime, a.status, a.review_note, a.created_at,
                c.name AS category_name
         FROM seller_applications AS a
         JOIN categories AS c ON c.id = a.category_id
         ORDER BY a.created_at DESC, a.id DESC'
    );
    $applications = array_map(static function (array $row): array {
        $photo = $row['product_photo'];
        $mime = $row['product_photo_mime'];
        unset($row['product_photo'], $row['product_photo_mime']);

        return [
            'id' => (int) $row['id'],
            'fullName' => $row['applicant_name'],
            'email' => $row['applicant_email'],
            'business' => $row['business_name'],
            'description' => $row['business_description'],
            'location' => $row['production_location'],
            'origin' => $row['production_method'],
            'portfolio' => $row['portfolio_url'],
            'legality' => $row['legal_information'],
            'category' => $row['category_name'],
            'productPhoto' => is_string($photo) && is_string($mime)
                ? 'data:'.$mime.';base64,'.base64_encode($photo)
                : null,
            'status' => application_status_label((string) $row['status']),
            'reviewNote' => $row['review_note'],
            'submittedAt' => $row['created_at'],
        ];
    }, $applicationQuery->fetchAll());

    $ordersQuery = $pdo->query(
        "SELECT p.id_pesanan, p.order_number, p.customer_name, p.customer_email,
                p.harga_pesanan, p.jumlah_pesanan, p.status, p.tanggal_pesanan,
                COALESCE(p.customer_name, u.name, u.username, 'Pembeli') AS display_customer,
                COALESCE(items.item_summary, p.nama_pesanan) AS item_summary
         FROM pesanan AS p
         LEFT JOIN data_pelanggan AS u ON u.id_pelanggan = p.id_pelanggan
         LEFT JOIN (
             SELECT d.id_pesanan,
                    GROUP_CONCAT(
                        CONCAT(COALESCE(d.product_name, b.nama_barang, 'Produk'), ' × ', d.jumlah_barang)
                        ORDER BY d.id_detail SEPARATOR ', '
                    ) AS item_summary
             FROM detail_pesanan AS d
             LEFT JOIN data_barang AS b ON b.id_barang = d.id_barang
             GROUP BY d.id_pesanan
         ) AS items ON items.id_pesanan = p.id_pesanan
         ORDER BY p.id_pesanan DESC"
    );
    $orders = array_map(static function (array $row): array {
        $statusCode = [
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
        ][$row['status']] ?? 'pending';

        return [
            'id' => (int) $row['id_pesanan'],
            'number' => $row['order_number'] ?: 'KS-OLD-'.$row['id_pesanan'],
            'customer' => $row['display_customer'],
            'email' => $row['customer_email'],
            'total' => (int) $row['harga_pesanan'],
            'quantity' => (int) $row['jumlah_pesanan'],
            'items' => $row['item_summary'],
            'date' => $row['tanggal_pesanan'],
            'status' => order_status_label((string) $row['status']),
            'statusCode' => $statusCode,
        ];
    }, $ordersQuery->fetchAll());

    return compact('summary', 'applications', 'orders');
}

try {
    $pdo = database_connection();
    $admin = require_api_role($pdo, 'admin');

    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
        require_method('GET');
        json_response(admin_dashboard_data($pdo));
    }

    require_method('POST');
    $input = read_json_request();
    $action = $input['action'] ?? null;

    if ($action === 'review-application') {
        $applicationId = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);
        $decision = $input['decision'] ?? null;
        if ($applicationId === false || $applicationId < 1 || !in_array($decision, ['approve', 'reject'], true)) {
            json_response(['error' => 'Pilihan atau ID pengajuan tidak valid.'], 422);
        }

        $pdo->beginTransaction();
        $applicationQuery = $pdo->prepare(
            'SELECT * FROM seller_applications WHERE id = ? FOR UPDATE'
        );
        $applicationQuery->execute([$applicationId]);
        $application = $applicationQuery->fetch();
        if (!$application) {
            $pdo->rollBack();
            json_response(['error' => 'Pengajuan tidak ditemukan.'], 404);
        }
        if ($application['status'] !== 'pending') {
            $pdo->rollBack();
            json_response(['error' => 'Pengajuan ini sudah ditinjau sebelumnya.'], 409);
        }

        if ($decision === 'approve') {
            $profileQuery = $pdo->prepare('SELECT id FROM seller_profiles WHERE user_id = ? LIMIT 1 FOR UPDATE');
            $profileQuery->execute([(int) $application['user_id']]);
            if ($profileQuery->fetchColumn() !== false) {
                $pdo->rollBack();
                json_response(['error' => 'Akun ini sudah memiliki profil seller.'], 409);
            }

            $profileInsert = $pdo->prepare(
                'INSERT INTO seller_profiles
                 (user_id, category_id, business_name, description, production_location,
                  production_method, portfolio_url, legal_information, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())'
            );
            $profileInsert->execute([
                (int) $application['user_id'],
                (int) $application['category_id'],
                $application['business_name'],
                $application['business_description'],
                $application['production_location'],
                $application['production_method'],
                $application['portfolio_url'],
                $application['legal_information'],
            ]);
            $userUpdate = $pdo->prepare(
                "UPDATE data_pelanggan SET role = 'seller', updated_at = NOW() WHERE id_pelanggan = ?"
            );
            $userUpdate->execute([(int) $application['user_id']]);
        }

        $status = $decision === 'approve' ? 'approved' : 'rejected';
        $review = $pdo->prepare(
            'UPDATE seller_applications
             SET status = ?, reviewed_by = ?, reviewed_at = NOW(), updated_at = NOW()
             WHERE id = ?'
        );
        $review->execute([$status, (int) $admin['id_pelanggan'], (int) $applicationId]);
        $pdo->commit();

        json_response([
            'message' => $decision === 'approve' ? 'Pengajuan disetujui.' : 'Pengajuan ditolak.',
            'status' => application_status_label($status),
        ]);
    }

    if ($action === 'update-order-status') {
        $orderId = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);
        $status = $input['status'] ?? null;
        $statuses = [
            'pending' => 'Menunggu',
            'confirmed' => 'Dikonfirmasi',
            'processing' => 'Diproses',
            'completed' => 'Selesai',
            'cancelled' => 'Dibatalkan',
        ];
        if ($orderId === false || $orderId < 1 || !is_string($status) || !isset($statuses[$status])) {
            json_response(['error' => 'ID pesanan atau status tidak valid.'], 422);
        }

        $pdo->beginTransaction();
        $orderQuery = $pdo->prepare('SELECT id_pesanan FROM pesanan WHERE id_pesanan = ? FOR UPDATE');
        $orderQuery->execute([$orderId]);
        if ($orderQuery->fetchColumn() === false) {
            $pdo->rollBack();
            json_response(['error' => 'Pesanan tidak ditemukan.'], 404);
        }
        $updateOrder = $pdo->prepare('UPDATE pesanan SET status = ?, updated_at = NOW() WHERE id_pesanan = ?');
        $updateOrder->execute([$status, $orderId]);
        $updateDetails = $pdo->prepare(
            'UPDATE detail_pesanan SET status = ?, updated_at = NOW() WHERE id_pesanan = ?'
        );
        $updateDetails->execute([$statuses[$status], $orderId]);
        $pdo->commit();

        json_response(['message' => 'Status pesanan berhasil diperbarui.', 'status' => $statuses[$status]]);
    }

    json_response(['error' => 'Aksi admin tidak dikenal.'], 422);
} catch (PDOException $exception) {
    if ($pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('Kriya admin API database error: '.$exception->getMessage());
    json_response(['error' => 'Data admin gagal diproses. Periksa koneksi database lalu coba lagi.'], 500);
}
