<?php

declare(strict_types=1);

require __DIR__.'/bootstrap.php';

require_method('GET');

$categoryFallbacks = [
    'Batik' => 'Batik',
    'Tas Kulit Lokal' => 'Kulit',
    'Anyaman' => 'Anyaman',
    'Kayu' => 'Kayu',
    'Keramik' => 'Tanah Liat',
    'Tanah Liat' => 'Tanah Liat',
    'Tenun' => 'Tenun',
];

$imageFallbacks = [
    1 => 'images/products/batik-fashion-2.jpg',
    2 => 'images/products/leather-sling-bag-01.jpg',
    3 => 'images/products/anyaman-sidetapa.jpg',
    4 => 'images/products/ukiran-kayu-bali.jpg',
    5 => 'images/products/gerabah-kasongan.jpg',
];

try {
    $statement = database_connection()->query(
        "SELECT b.id_barang, b.nama_barang, b.stock, b.harga_barang, b.description,
                b.specifications, b.image_path, b.seller_profile_id,
                c.name AS category_name, s.business_name
         FROM data_barang AS b
         LEFT JOIN categories AS c ON c.id = b.category_id
         LEFT JOIN seller_profiles AS s ON s.id = b.seller_profile_id
         WHERE b.status = 'published'
         ORDER BY b.id_barang"
    );

    $products = array_map(
        static function (array $row) use ($categoryFallbacks, $imageFallbacks): array {
            $category = $row['category_name'];
            if (!$category) {
                foreach ($categoryFallbacks as $keyword => $fallback) {
                    if (stripos($row['nama_barang'], $keyword) !== false) {
                        $category = $fallback;
                        break;
                    }
                }
            }

            $image = $row['image_path'];
            if (!$image && isset($imageFallbacks[(int) $row['id_barang']])) {
                $image = $imageFallbacks[(int) $row['id_barang']];
            }
            if ($image && !preg_match('~^(https?://|/)~i', $image)) {
                $image = '/'.ltrim($image, '/');
            }

            return [
                'id' => (int) $row['id_barang'],
                'name' => $row['nama_barang'],
                'category' => $category ?: 'Lokal',
                'price' => (int) $row['harga_barang'],
                'stock' => (int) $row['stock'],
                'seller' => $row['business_name'] ?: 'Pengrajin Lokal',
                'owner' => $row['seller_profile_id'] === null
                    ? 'db-seller-default'
                    : 'db-seller-'.$row['seller_profile_id'],
                'image' => $image ?: '/images/products/batik-fashion-2.jpg',
                'description' => $row['description'] ?: 'Karya lokal pilihan dari Kriya Sidoarjo.',
                'specifications' => $row['specifications'] ?: '',
            ];
        },
        $statement->fetchAll(),
    );

    json_response(['products' => $products]);
} catch (PDOException $exception) {
    error_log('Kriya product API database error: '.$exception->getMessage());
    json_response(['error' => 'Produk gagal dimuat dari database. Periksa koneksi MySQL.'], 500);
}
