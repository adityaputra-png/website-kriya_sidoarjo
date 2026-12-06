# Kriya Sidoarjo

Prototipe marketplace responsif untuk membantu pengrajin lokal Sidoarjo menemukan pembeli.

## Menjalankan

Jalankan situs melalui API PHP lokal di bawah; membuka `index.html` langsung tidak cukup untuk menyimpan data. Navigasi utama, detail produk, keranjang, dan dashboard masing-masing berada di dokumen HTML tersendiri (`index.html`, `product.html`, `cart.html`, dan `dashboard.html`). Gaya utama berada di `css/style.css`, sedangkan breakpoint responsif dipisahkan ke `css/responsive.css`.

## Database

Database MySQL `kriya_sidoarjo` disimpan di Laragon dan memiliki tujuh tabel wajib juknis: `data_pelanggan`, `data_barang`, `keranjang`, `pesanan`, `detail_pesanan`, `pembayaran`, dan `ulasan`. Salinan skema dan data tersedia di [backend/kriya_sidoarjo.sql](./backend/kriya_sidoarjo.sql).

### Menjalankan API PHP lokal

Frontend membaca dan menyimpan data melalui API PHP. Browser tidak terhubung langsung ke MySQL.

1. Nyalakan MySQL Laragon dan pastikan database `kriya_sidoarjo` tersedia.
2. Pastikan detail koneksi MySQL di `backend/config.php` sesuai konfigurasi Laragon.
3. Buka Terminal Laragon, lalu jalankan:

   ```text
   cd /d "D:\belajar coding\web marketplace"
   php -S 127.0.0.1:8000 -t . router.php
   ```

4. Biarkan terminal itu tetap berjalan, lalu buka `http://127.0.0.1:8000/index.html`.

API `GET /backend/api/products.php` membaca produk berstatus `published`. API `POST /backend/api/orders.php` memvalidasi produk dan stok dari MySQL, lalu menyimpan pesanan, detail, dan status pembayaran awal secara transaksional. Stok dan jumlah terjual diperbarui hanya jika transaksi berhasil. API juga mengembalikan rincian untuk bukti pesanan PDF. API `backend/api/reviews.php` membaca dan menyimpan rating/ulasan; mengirim ulasan mewajibkan masuk ke akun. API `backend/api/cart.php` menyimpan keranjang dan pilihan barang di MySQL, baik untuk akun maupun pengunjung melalui cookie acak HttpOnly. API GET `orders.php` menyediakan riwayat pembeli. Sesi login disimpan di tabel MySQL `sessions`, agar tetap tersedia setelah proses PHP di-restart. `backend/api/auth.php` mendukung pendaftaran pembeli, login, pemulihan sesi, dan logout menggunakan password hash. `backend/api/applications.php` menyimpan pengajuan seller dan foto contoh ke MySQL. API terlindungi `backend/api/seller.php` mengelola produk milik toko dan status pesanan. Foto produk seller disimpan di `uploads/products/`, sementara jalurnya dicatat di MySQL; pada Railway, pasang Volume di `/app/uploads` agar file foto tidak hilang saat aplikasi dimulai ulang. Dashboard seller memuat ulang pesanan otomatis setiap 15 detik. `backend/api/admin.php` menyediakan ringkasan, peninjauan pengajuan, dan perubahan status pesanan untuk admin.

Database yang sudah ada perlu menjalankan migrasi berikut satu kali sebelum menggunakan rating dan keranjang database:

```text
backend/migrations/2026_12_06_add_database_reviews_and_carts.sql
```

Migrasi ini mempertahankan ulasan lama yang sudah ada di tabel dan menambah dukungan keranjang tamu serta penyimpanan sesi. Untuk database baru, gunakan dump [backend/kriya_sidoarjo.sql](./backend/kriya_sidoarjo.sql). Migrasi foto pengajuan seller sebelumnya tetap tersedia di `backend/migrations/2026_12_05_add_seller_application_photo.sql`.

### Deploy ke Railway

Proyek menyediakan [Dockerfile](./Dockerfile) untuk menjalankan API PHP dengan ekstensi MySQL. Tambahkan layanan MySQL di Railway, lalu hubungkan variabel layanan itu ke aplikasi menggunakan `MYSQLHOST`, `MYSQLPORT`, `MYSQLDATABASE`, `MYSQLUSER`, dan `MYSQLPASSWORD` (atau variabel `DATABASE_URL` berformat MySQL). `backend/config.php` membaca variabel tersebut; jangan menaruh kata sandi database ke kode. Impor dump database atau jalankan kedua migrasi yang diperlukan sebelum menerima pengguna. Tambahkan Railway Volume dengan mount path `/app/uploads` untuk menyimpan foto seller secara persisten.

Ketika API aktif, katalog membaca produk MySQL yang berstatus `published`, bukan produk demo. Keranjang, ulasan, checkout, dan riwayat pesanan tersimpan di database; pemilihan produk di keranjang ikut tersimpan. Data lama di `localStorage` dicoba pindahkan satu kali: keranjang yang cocok dengan ID produk database dipindah; ulasan lama hanya dipindah jika nama penulisnya cocok dengan akun yang sedang masuk. Produk demo lama, pesanan demo, dan ulasan yang tidak dapat dipastikan pemiliknya tidak dapat diimpor sebagai data tepercaya. Produk seller lama perlu ditambahkan kembali melalui formulir. Pembayaran belum diproses; sebelum deployment publik, lengkapi kebijakan privasi, pembatasan percobaan, dan mekanisme pemulihan akun.

## Fitur prototipe

- Beranda responsif dengan aksara Jawa, katalog, pencarian navbar, filter kategori, dan halaman detail karya.
- Dokumen HTML dipisah untuk beranda, detail produk, keranjang, dan dashboard; logika interaksi masih dipakai bersama dari `js/app.js`.
- Halaman detail produk dengan spesifikasi, informasi toko, rating, pilihan jumlah, dan aksi keranjang/beli sekarang.
- Pengrajin dapat mengisi spesifikasi pada formulir produk; pengguna yang masuk dapat memberi rating dan ulasan yang dibaca/disimpan di MySQL.
- Halaman keranjang responsif dengan pilihan produk, pengaturan jumlah, ringkasan total, dan checkout satu pengrajin yang menyimpan pesanan ke MySQL tanpa menghapus barang dari keranjang.
- Konfirmasi checkout menampilkan ID pesanan, rincian barang, penerima, total, dan status; bukti pesanan dapat diunduh sebagai PDF.
- Transisi halaman dan loading bar saat aplikasi pertama kali dibuka.
- Pengajuan pengrajin dengan foto contoh produk wajib (JPG/PNG/WebP, maksimal 1 MB) dan portofolio opsional; data dan foto disimpan di MySQL.
- Formulir login dan pendaftaran menyediakan tombol tampilkan/sembunyikan kata sandi.
- Form tambah/ubah karya seller menerima foto file JPG/PNG/WebP (maksimal 1 MB), bukan tautan; saat mengubah karya, foto saat ini tetap dipakai jika file baru tidak dipilih.
- Formulir pengajuan seller menautkan ke [peraturan seller](./seller-rules.html), termasuk penjelasan bahwa pembayaran dan pengiriman belum diproses otomatis.
- Dashboard admin membaca ringkasan dan pesanan dari MySQL, serta menyetujui/menolak pengajuan seller dan memperbarui status pesanan melalui API terproteksi.
- Dashboard pembeli menampilkan riwayat pesanan dari MySQL.
- Seller yang disetujui admin mengelola produk milik tokonya dan memperbarui pesanan melalui database; foto produk disimpan di `uploads/products/`.
- Pesanan baru muncul di dashboard seller dengan penanda jumlah pesanan yang menunggu konfirmasi; ringkasan menghitung jumlah checkout, bukan jumlah unit produk.
- Admin dapat memantau dan mengubah status pesanan melalui database.
- Katalog demo memiliki 50 produk lokal; saat API PHP terhubung, halaman menampilkan produk MySQL yang berstatus `published`.
- Keranjang pengunjung tersimpan di MySQL dengan token acak pada cookie HttpOnly; saat masuk, isinya digabungkan dengan keranjang akun.

## Batasan

Ini adalah MVP untuk pembelajaran, bukan aplikasi produksi. Jangan buka dengan `file://`; API dan database harus aktif agar data tersimpan. Password akun tamu checkout dibuat acak dan tidak bisa dipakai untuk login. Pembayaran dan pengiriman otomatis belum disiapkan. Foto katalog bawaan ada di `images/products/`; foto unggahan seller ada di `uploads/products/` dan perlu Volume pada Railway. Beberapa foto Unsplash digunakan sesuai [Unsplash License](https://unsplash.com/license), sementara foto Wikimedia Commons dicantumkan atribusinya di bawah.

## Atribusi foto lokal

Foto berikut diunduh dari Wikimedia Commons dan diskalakan ulang sebagai gambar katalog. Setiap foto digunakan sesuai lisensi yang tercantum di halaman sumber:

- [Batik Fashion 2](https://commons.wikimedia.org/wiki/File:Batik_Fashion_2.jpg) — Gunawan Kartapranata, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- [Indonesian Batik Shirt for Men](https://commons.wikimedia.org/wiki/File:Indonesian_Batik_Shirt_for_Men.jpg) — Gunawan Kartapranata, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- [Solo Batik Fashion 2011](https://commons.wikimedia.org/wiki/File:Solo_Batik_Fashion_2011_Bennylin.jpg), [01](https://commons.wikimedia.org/wiki/File:Solo_Batik_Fashion_2011_Bennylin_01.jpg), [02](https://commons.wikimedia.org/wiki/File:Solo_Batik_Fashion_2011_Bennylin_02.jpg), [03](https://commons.wikimedia.org/wiki/File:Solo_Batik_Fashion_2011_Bennylin_03.jpg), dan [05](https://commons.wikimedia.org/wiki/File:Solo_Batik_Fashion_2011_Bennylin_05.jpg) — Bennylin, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- [Kain Tenun Lombok](https://commons.wikimedia.org/wiki/File:Kain_Tenun_Lombok_(Woven_Fabric_of_Lombok).jpg) — Meithyra Melviana Simatupang, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [Anyaman bambu Sidetapa](https://commons.wikimedia.org/wiki/File:20180707_Sidetapa_anyam_bambu.jpg) — Dinata Juan, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [Gerabah dari Kasongan](https://commons.wikimedia.org/wiki/File:Gerabah_dari_Kasongan.jpg) — Awtux, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- [Kerajinan Gerabah](https://commons.wikimedia.org/wiki/File:Kerajinan_Gerabah.jpg) — Asri Nurhayati, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [Patung Sapundu Suku Dayak Ngaju](https://commons.wikimedia.org/wiki/File:Patung_Sapundu_Suku_Dayak_Ngaju.jpg) — Ministry of Education, Culture, Research, and Technology (Indonesia), public domain.
- [Balinese wood carving, KITLV 9609](https://commons.wikimedia.org/wiki/File:Balinees_houtsnijwerk,_KITLV_9609.tiff) — anonymous, Leiden University Libraries/KITLV, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

