ALTER TABLE ulasan
  MODIFY COLUMN id_detail INT UNSIGNED NULL,
  MODIFY COLUMN isi TEXT NOT NULL,
  ADD COLUMN id_barang INT UNSIGNED NULL AFTER id_detail,
  ADD COLUMN reviewer_name VARCHAR(255) NULL AFTER rating;

UPDATE ulasan AS u
JOIN detail_pesanan AS d ON d.id_detail = u.id_detail
SET u.id_barang = d.id_barang
WHERE u.id_barang IS NULL;

UPDATE ulasan AS u
JOIN data_pelanggan AS p ON p.id_pelanggan = u.id_pelanggan
SET u.reviewer_name = COALESCE(NULLIF(p.name, ''), p.username)
WHERE u.reviewer_name IS NULL;

ALTER TABLE ulasan
  MODIFY COLUMN id_barang INT UNSIGNED NOT NULL,
  ADD KEY ulasan_id_barang_foreign (id_barang),
  ADD CONSTRAINT ulasan_id_barang_foreign
    FOREIGN KEY (id_barang) REFERENCES data_barang (id_barang);

ALTER TABLE keranjang
  MODIFY COLUMN id_pelanggan INT UNSIGNED NULL,
  ADD COLUMN owner_key VARCHAR(80) NULL AFTER id_pelanggan,
  ADD COLUMN is_selected TINYINT(1) NOT NULL DEFAULT 1 AFTER jumlah_barang,
  ADD COLUMN created_at TIMESTAMP NULL DEFAULT NULL AFTER is_selected,
  ADD COLUMN updated_at TIMESTAMP NULL DEFAULT NULL AFTER created_at,
  ADD UNIQUE KEY keranjang_owner_product_unique (owner_key, id_barang);

CREATE TABLE IF NOT EXISTS sessions (
  id VARCHAR(255) NOT NULL,
  user_id BIGINT UNSIGNED NULL,
  ip_address VARCHAR(45) NULL,
  user_agent TEXT NULL,
  payload LONGTEXT NOT NULL,
  last_activity INT NOT NULL,
  PRIMARY KEY (id),
  KEY sessions_user_id_index (user_id),
  KEY sessions_last_activity_index (last_activity)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
