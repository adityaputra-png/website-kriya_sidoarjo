const STORAGE = {
  cart: "kriya-market-cart",
  orders: "kriya-market-orders",
  ratings: "kriya-market-ratings",
  cartSelection: "kriya-market-cart-selection"
};
const API_BASE = new URL("./backend/api/", window.location.href);

function makeSampleProduct([id, name, category, price, stock, seller, owner, image, description]) {
  const productImage = image.includes("://") ? image : `images/products/${image}`;
  return { id, name, category, price, stock, seller, owner, image: productImage, description };
}

const starterProducts = [
  { id: "batik-teratai", name: "Busana Batik Motif Teratai", category: "Batik", price: 450000, stock: 6, seller: "Sanggar Sekar Wangi", owner: "seller-demo", image: "images/products/batik-fashion-2.jpg", description: "Batik tulis bermotif teratai yang dibuat dengan canting secara teliti. Setiap lembar memiliki detail dan karakter yang unik." },
  { id: "tas-tanggulangin", name: "Tas Kulit Nabati Tanggulangin", category: "Kulit", price: 585000, stock: 4, seller: "Tanggulangin Leatherworks", owner: "seller-demo", image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80", description: "Tas kulit pilihan dengan jahitan tangan yang kuat, dibuat oleh pengrajin kulit dari sentra Tanggulangin." },
  { id: "anyaman-pisang", name: "Keranjang Anyaman Serat Pisang", category: "Anyaman", price: 165000, stock: 12, seller: "Griya Anyam Pucang", owner: "seller-two", image: "images/products/anyaman-sidetapa.jpg", description: "Keranjang serbaguna dari serat alam yang dianyam satu per satu dengan teknik tradisional." },
  { id: "vas-kayu", name: "Ukiran Kayu Motif Flora Bali", category: "Kayu", price: 235000, stock: 8, seller: "Bengkel Kayu Rukun", owner: "seller-two", image: "images/products/ukiran-kayu-bali.jpg", description: "Hiasan kayu dengan ukiran flora khas Bali yang dibuat dengan keterampilan tangan." },
  { id: "dompet-kulit", name: "Dompet Kulit Sapi Jahit Tangan", category: "Kulit", price: 295000, stock: 9, seller: "Lontar Leather Studio", owner: "seller-demo", image: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80", description: "Dompet kulit klasik dengan kompartemen praktis dan jahitan tangan yang tahan lama." },
  { id: "hiasan-keramik", name: "Piring Hias Keramik Bumi", category: "Keramik", price: 180000, stock: 5, seller: "Tanah Liat Studio", owner: "seller-two", image: "images/products/gerabah-kasongan.jpg", description: "Piring hias keramik dengan glasir hangat. Dibentuk dan diselesaikan secara manual." },
  ...[
    ["batik-kawung-lengan", "Kemeja Batik Kawung Lengan Panjang", "Batik", 325000, 8, "Sanggar Sekar Wangi", "seller-demo", "batik-shirt-solo.jpg", "Kemeja batik motif kawung bernuansa sogan, terinspirasi dari batik tulis Surakarta."],
    ["batik-parang-solo", "Kain Batik Parang Solo", "Batik", 520000, 5, "Batik Putra Laweyan", "seller-demo", "solo-batik-2011.jpg", "Kain batik motif parang dengan warna klasik yang cocok untuk busana formal."],
    ["batik-mega-mendung", "Selendang Batik Mega Mendung", "Batik", 215000, 10, "Rumah Batik Pesisir", "seller-demo", "solo-batik-2011-01.jpg", "Selendang batik bermotif awan dengan sentuhan warna cerah khas pesisir."],
    ["batik-truntum", "Kain Batik Truntum Sogan", "Batik", 480000, 4, "Batik Putra Laweyan", "seller-demo", "solo-batik-2011-02.jpg", "Kain batik bermotif truntum dengan warna sogan yang lembut dan elegan."],
    ["batik-sogan", "Kemeja Batik Sogan Pria", "Batik", 350000, 7, "Sanggar Sekar Wangi", "seller-demo", "solo-batik-2011-03.jpg", "Kemeja batik pria bernuansa cokelat sogan dengan potongan nyaman untuk sehari-hari."],
    ["batik-buket", "Busana Batik Motif Buket Bunga", "Batik", 395000, 6, "Batik Lestari", "seller-two", "solo-batik-2011-05.jpg", "Busana batik bermotif bunga yang dirancang dengan inspirasi alam Indonesia."],
    ["batik-embun", "Kain Batik Tulis Rintik Embun", "Batik", 465000, 3, "Batik Lestari", "seller-two", "batik-pattern-01.jpg", "Kain batik tulis dengan motif halus dan warna bumi yang mudah dipadukan."],
    ["batik-lasem", "Kain Batik Lasem Merah", "Batik", 550000, 4, "Rumah Batik Pesisir", "seller-demo", "batik-pattern-02.jpg", "Kain batik bernuansa merah yang terinspirasi dari kekayaan motif pesisir Lasem."],
    ["batik-bali", "Kemeja Batik Motif Daun Tropis", "Batik", 335000, 8, "Batik Lestari", "seller-two", "batik-pattern-03.jpg", "Kemeja batik bermotif flora tropis untuk tampilan santai dan berkarakter."],
    ["batik-anak", "Atasan Batik Anak Motif Bunga", "Batik", 185000, 9, "Sanggar Sekar Wangi", "seller-demo", "batik-pattern-04.jpg", "Atasan anak bermotif batik ceria, dibuat dari bahan yang ringan dan nyaman."],
    ["batik-scarf", "Syal Batik Tulis Motif Lereng", "Batik", 175000, 11, "Batik Putra Laweyan", "seller-demo", "batik-pattern-05.jpg", "Syal batik motif lereng dengan warna klasik yang mudah dipadukan."],
    ["batik-kemeja-pesisir", "Kemeja Batik Pesisir Biru", "Batik", 310000, 6, "Rumah Batik Pesisir", "seller-demo", "batik-pattern-06.jpg", "Kemeja batik dengan motif dinamis yang terinspirasi dari ragam batik pesisir."],
    ["batik-ecoprint", "Kain Batik Cap Motif Flora", "Batik", 285000, 7, "Batik Lestari", "seller-two", "batik-pattern-07.jpg", "Kain bermotif flora dengan warna alami yang hangat dan tampilan tradisional."],
    ["tas-anyam-kulit", "Tas Selempang Kulit Tanggulangin", "Kulit", 465000, 5, "Tanggulangin Leatherworks", "seller-demo", "leather-sling-bag-01.jpg", "Tas selempang kulit dengan desain praktis, dibuat oleh pengrajin dari Tanggulangin."],
    ["dompet-koin-kulit", "Dompet Koin Kulit Sapi", "Kulit", 145000, 12, "Lontar Leather Studio", "seller-demo", "leather-wallet-01.jpg", "Dompet koin ringkas dengan jahitan rapi dan bahan kulit pilihan."],
    ["tas-jinjing-kulit", "Tas Jinjing Kulit Kerajinan Lokal", "Kulit", 625000, 3, "Tanggulangin Leatherworks", "seller-demo", "leather-wallet-02.jpg", "Tas jinjing kulit dengan ruang luas untuk menemani kegiatan sehari-hari."],
    ["gantungan-kunci-kulit", "Gantungan Kunci Kulit Ukir", "Kulit", 65000, 20, "Lontar Leather Studio", "seller-demo", "leather-wallet-03.jpg", "Aksesori kulit kecil dengan detail ukiran dan jahitan tangan."],
    ["pouch-kulit", "Pouch Kulit Serbaguna", "Kulit", 215000, 7, "Tanggulangin Leatherworks", "seller-demo", "leather-wallet-04.jpg", "Pouch kulit serbaguna untuk menyimpan barang kecil dengan praktis."],
    ["cardholder-kulit", "Tempat Kartu Kulit Minimalis", "Kulit", 125000, 10, "Lontar Leather Studio", "seller-demo", "leather-wallet-05.jpg", "Tempat kartu kulit tipis dengan beberapa slot dan jahitan yang kuat."],
    ["tote-anyaman", "Tas Tote Anyaman Bambu", "Anyaman", 245000, 6, "Griya Anyam Pucang", "seller-two", "woven-basket-01.jpg", "Tas tote berbahan serat alam yang dianyam dengan teknik tradisional."],
    ["wadah-anyaman", "Wadah Serbaguna Anyaman Pandan", "Anyaman", 135000, 10, "Griya Anyam Pucang", "seller-two", "woven-basket-02.jpg", "Wadah serbaguna dari pandan untuk menata perlengkapan rumah."],
    ["kap-lampu-anyaman", "Kap Lampu Anyaman Bambu", "Anyaman", 285000, 5, "Anyam Bambu Sejahtera", "seller-demo", "woven-basket-03.jpg", "Kap lampu bambu dengan pola anyaman yang memberi kesan hangat."],
    ["nampan-anyaman", "Nampan Anyaman Bambu", "Anyaman", 95000, 14, "Anyam Bambu Sejahtera", "seller-demo", "woven-basket-04.jpg", "Nampan ringan berbahan bambu, dibuat dan dianyam secara manual."],
    ["keranjang-anyaman", "Keranjang Anyaman Serat Alam", "Anyaman", 185000, 8, "Griya Anyam Pucang", "seller-two", "woven-basket-05.jpg", "Keranjang serat alam untuk penyimpanan sekaligus dekorasi ruangan."],
    ["kotak-anyaman", "Kotak Penyimpanan Anyaman", "Anyaman", 155000, 9, "Anyam Bambu Sejahtera", "seller-demo", "woven-basket-06.jpg", "Kotak anyaman serbaguna dengan tutup untuk menyimpan benda kecil."],
    ["hiasan-dinding-anyaman", "Hiasan Dinding Anyaman Bambu", "Anyaman", 210000, 4, "Griya Anyam Pucang", "seller-two", "woven-basket-07.jpg", "Dekorasi dinding berbahan bambu yang dianyam dengan pola tradisional."],
    ["patung-sapundu", "Patung Ukir Sapundu Dayak", "Kayu", 475000, 3, "Bengkel Kayu Rukun", "seller-two", "ukiran-sapundu-dayak.jpg", "Patung kayu dengan inspirasi seni ukir Sapundu dari masyarakat Dayak Ngaju."],
    ["ukiran-flora-bali", "Panel Ukir Flora Bali", "Kayu", 325000, 5, "Bengkel Kayu Rukun", "seller-two", "carved-wood-01.jpg", "Panel dekoratif dengan ukiran kayu yang terinspirasi dari seni Bali."],
    ["topeng-kayu", "Topeng Kayu Ukir Nusantara", "Kayu", 285000, 4, "Ukir Kayu Laras", "seller-demo", "carved-wood-02.jpg", "Hiasan kayu ukir yang mengambil inspirasi dari ragam seni Nusantara."],
    ["hiasan-kayu-bali", "Hiasan Kayu Ukir Bali", "Kayu", 245000, 7, "Ukir Kayu Laras", "seller-demo", "carved-wood-03.jpg", "Hiasan kayu dengan detail ukiran tangan bernuansa tradisional."],
    ["relief-kayu", "Relief Kayu Motif Tradisional", "Kayu", 390000, 3, "Bengkel Kayu Rukun", "seller-two", "carved-wood-04.jpg", "Relief kayu dekoratif dengan motif terinspirasi ukiran tradisional Indonesia."],
    ["patung-dayak-mini", "Miniatur Ukir Kayu Dayak", "Kayu", 195000, 6, "Ukir Kayu Laras", "seller-demo", "carved-wood-05.jpg", "Miniatur ukiran kayu dengan inspirasi kesenian Dayak dari Kalimantan."],
    ["vas-gerabah", "Vas Gerabah Kasongan", "Keramik", 225000, 6, "Tanah Liat Studio", "seller-two", "kerajinan-gerabah.jpg", "Vas gerabah buatan perajin Kasongan dengan warna tanah yang alami."],
    ["pot-gerabah", "Pot Gerabah Tanah Liat", "Keramik", 85000, 15, "Tanah Liat Studio", "seller-two", "pottery-wheel-01.jpg", "Pot tanah liat buatan tangan untuk tanaman dan dekorasi rumah."],
    ["guci-gerabah", "Guci Gerabah Kasongan", "Keramik", 365000, 3, "Kasongan Keramik", "seller-demo", "ceramic-vases-01.jpg", "Guci gerabah dekoratif yang dibuat dengan teknik tradisional Kasongan."],
    ["mangkuk-keramik", "Mangkuk Keramik Glasir Bumi", "Keramik", 125000, 9, "Kasongan Keramik", "seller-demo", "ceramic-bowls-01.jpg", "Mangkuk keramik dengan glasir bernuansa bumi, dibentuk dan diselesaikan manual."],
    ["patung-gerabah", "Patung Dekorasi Gerabah", "Keramik", 155000, 7, "Tanah Liat Studio", "seller-two", "pottery-hand-01.jpg", "Dekorasi gerabah buatan perajin lokal dengan bentuk sederhana."],
    ["tenun-lombok-selendang", "Selendang Tenun Lombok", "Tenun", 285000, 6, "Tenun Sade Lombok", "seller-demo", "tenun-lombok.jpg", "Selendang tenun dengan perpaduan warna dan motif yang dibuat perajin Lombok."],
    ["tenun-lombok-kain", "Kain Tenun Motif Sade", "Tenun", 525000, 4, "Tenun Sade Lombok", "seller-demo", "woven-textile-01.jpg", "Kain tenun tradisional yang terinspirasi dari desa adat Sade di Lombok."],
    ["tenun-lombok-syal", "Syal Tenun Warna Bumi", "Tenun", 195000, 8, "Tenun Sade Lombok", "seller-demo", "woven-textile-02.jpg", "Syal tenun lembut dengan warna bumi yang mudah dipadukan."],
    ["tenun-lombok-sarung", "Kain Sarung Tenun Nusantara", "Tenun", 415000, 5, "Tenun Sade Lombok", "seller-demo", "woven-textile-03.jpg", "Kain sarung tenun dengan motif tradisional dan warna yang kaya."],
    ["tenun-lombok-taplak", "Taplak Meja Tenun Lombok", "Tenun", 235000, 7, "Tenun Sade Lombok", "seller-demo", "woven-textile-04.jpg", "Taplak tenun yang menampilkan detail motif dan warna khas Lombok."],
    ["tenun-lombok-selendang-pria", "Kain Tenun Ikat Lombok", "Tenun", 465000, 3, "Tenun Sade Lombok", "seller-demo", "woven-textile-05.jpg", "Kain tenun ikat dengan pola geometris yang dibuat dengan ketelitian tangan."],
    ["tenun-lombok-scarf", "Syal Tenun Ikat Motif Geometris", "Tenun", 215000, 9, "Tenun Sade Lombok", "seller-demo", "woven-textile-06.jpg", "Syal tenun ikat dengan pola geometris dan pilihan warna yang menonjol."]
  ].map(makeSampleProduct)
];

const state = {
  products: starterProducts,
  cart: [],
  buyerOrders: [],
  ratings: {},
  ratingErrors: {},
  account: null,
  myApplication: null,
  adminDashboard: null,
  sellerDashboard: null,
  category: "Semua",
  query: new URLSearchParams(window.location.search).get("q") || ""
};
let databaseConnected = false;
let activeDashboardTab = "ringkasan";

const categories = ["Semua", "Batik", "Kulit", "Anyaman", "Kayu", "Tanah Liat", "Tenun"];
state.category = new URLSearchParams(window.location.search).get("category") || state.category;
const selectedCartIds = new Set();
const modal = document.getElementById("modal-backdrop");
const modalContent = document.getElementById("modal-content");
const homePage = document.getElementById("main");
const productPage = document.getElementById("product-page");
const cartPage = document.getElementById("cart-page");
const dashboardPage = document.getElementById("dashboard-page");
const dashboardContent = document.getElementById("dashboard-content");
const currentPage = homePage || productPage || cartPage || dashboardPage;
let dashboardReturnAfterLogin = false;
let checkoutReturnAfterLogin = false;
let checkoutItems = null;
let lastOrderReceipt = null;

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function rupiah(value) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

function formatReceiptDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value || "-");
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeStyle: "short" }).format(date);
}

function receiptPdfText(value) {
  return String(value ?? "")
    .replace(/[×]/g, "x")
    .replace(/[–—]/g, "-")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7e]/g, " ");
}

function createReceiptPdf(receipt) {
  const pages = [];
  let page = [];
  let y = 790;
  const addLine = (value, size = 10) => {
    const text = receiptPdfText(value);
    const maxLength = Math.max(20, Math.floor(495 / (size * 0.52)));
    const words = text.split(/\s+/).filter(Boolean);
    let line = "";
    const wrapped = [];
    words.forEach(word => {
      while (word.length > maxLength) {
        if (line) {
          wrapped.push(line);
          line = "";
        }
        wrapped.push(word.slice(0, maxLength));
        word = word.slice(maxLength);
      }
      if (line && `${line} ${word}`.length > maxLength) {
        wrapped.push(line);
        line = word;
      } else {
        line = line ? `${line} ${word}` : word;
      }
    });
    if (line) wrapped.push(line);
    if (!wrapped.length) wrapped.push("");

    wrapped.forEach(part => {
      if (y < 48) {
        pages.push(page);
        page = [];
        y = 790;
      }
      const escaped = part.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
      page.push(`BT /F1 ${size} Tf 1 0 0 1 50 ${y} Tm (${escaped}) Tj ET`);
      y -= Math.ceil(size * 1.65) + 3;
    });
  };

  addLine("KRIYA SIDOARJO", 18);
  addLine("BUKTI PESANAN", 14);
  addLine("");
  addLine(`Nomor pesanan: ${receipt.number}`);
  addLine(`ID pesanan: ${receipt.id}`);
  addLine(`Tanggal: ${formatReceiptDate(receipt.date)}`);
  addLine(`Status pesanan: ${receipt.status}`);
  addLine(`Status pembayaran: ${receipt.paymentStatus}`);
  addLine(`Toko: ${receipt.seller}`);
  addLine("");
  addLine("RINCIAN BARANG", 12);
  receipt.items.forEach((item, index) => {
    addLine(`${index + 1}. ${item.name}`, 10);
    addLine(`   Jumlah: ${item.quantity} | Harga satuan: ${rupiah(item.unitPrice)}`);
    addLine(`   Subtotal barang: ${rupiah(item.lineTotal)}`);
  });
  addLine("");
  addLine(`TOTAL PESANAN: ${rupiah(receipt.total)}`, 12);
  addLine("");
  addLine("INFORMASI PENERIMA", 12);
  addLine(`Nama: ${receipt.customer.name}`);
  addLine(`Email: ${receipt.customer.email}`);
  addLine(`Nomor WhatsApp: ${receipt.customer.phone}`);
  addLine("Alamat pengiriman:");
  addLine(receipt.customer.address);
  if (receipt.customer.note) {
    addLine("Catatan pesanan:");
    addLine(receipt.customer.note);
  }
  addLine("");
  addLine("Pembayaran belum diproses. Simpan bukti ini sebagai referensi pesanan.");
  if (page.length) pages.push(page);

  const objects = [];
  const pageObjectIds = pages.map((_, index) => 4 + index * 2);
  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objects[2] = `<< /Type /Pages /Kids [${pageObjectIds.map(id => `${id} 0 R`).join(" ")}] /Count ${pages.length} >>`;
  objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
  pages.forEach((lines, index) => {
    const pageId = pageObjectIds[index];
    const contentId = pageId + 1;
    const content = `${lines.join("\n")}\n`;
    objects[pageId] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentId} 0 R >>`;
    objects[contentId] = `<< /Length ${content.length} >>\nstream\n${content}endstream`;
  });

  let document = "%PDF-1.4\n% Kriya Sidoarjo order receipt\n";
  const offsets = [0];
  for (let id = 1; id < objects.length; id += 1) {
    offsets[id] = document.length;
    document += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }
  const crossReferenceOffset = document.length;
  document += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let id = 1; id < objects.length; id += 1) {
    document += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
  }
  document += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${crossReferenceOffset}\n%%EOF`;
  return new Blob([document], { type: "application/pdf" });
}

function downloadOrderReceipt(receipt) {
  if (!receipt || !Array.isArray(receipt.items)) {
    showToast("Bukti pesanan tidak tersedia. Coba muat ulang halaman.");
    return;
  }
  const fileName = `Bukti-Pesanan-${receipt.number.replace(/[^a-z0-9-]/gi, "-")}.pdf`;
  const url = URL.createObjectURL(createReceiptPdf(receipt));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60000);
}

function orderReceiptMarkup(receipt) {
  const customer = receipt.customer;
  return `<section class="order-receipt" aria-labelledby="receipt-heading">
    <header class="order-receipt-header">
      <div><p class="eyebrow">Pesanan berhasil dibuat</p><h3 id="receipt-heading">Bukti pesanan</h3></div>
      <span class="order-receipt-status">${escapeHtml(receipt.status)}</span>
    </header>
    <dl class="order-receipt-details">
      <div><dt>Nomor pesanan</dt><dd>${escapeHtml(receipt.number)}</dd></div>
      <div><dt>ID pesanan</dt><dd>${escapeHtml(receipt.id)}</dd></div>
      <div><dt>Tanggal</dt><dd>${escapeHtml(formatReceiptDate(receipt.date))}</dd></div>
      <div><dt>Toko</dt><dd>${escapeHtml(receipt.seller)}</dd></div>
    </dl>
    <h4>Barang yang dipesan</h4>
    <ul class="order-receipt-items">${receipt.items.map(item => `<li>
      <div><strong>${escapeHtml(item.name)}</strong><span>${item.quantity} barang × ${rupiah(item.unitPrice)}</span></div>
      <strong>${rupiah(item.lineTotal)}</strong>
    </li>`).join("")}</ul>
    <div class="order-receipt-total"><span>Total pesanan</span><strong>${rupiah(receipt.total)}</strong></div>
    <h4>Informasi penerima</h4>
    <dl class="order-receipt-details">
      <div><dt>Nama</dt><dd>${escapeHtml(customer.name)}</dd></div>
      <div><dt>Email</dt><dd>${escapeHtml(customer.email)}</dd></div>
      <div><dt>Nomor WhatsApp</dt><dd>${escapeHtml(customer.phone)}</dd></div>
      <div class="order-receipt-address"><dt>Alamat pengiriman</dt><dd>${escapeHtml(customer.address)}</dd></div>
      ${customer.note ? `<div class="order-receipt-address"><dt>Catatan</dt><dd>${escapeHtml(customer.note)}</dd></div>` : ""}
      <div><dt>Pembayaran</dt><dd>${escapeHtml(receipt.paymentStatus)}</dd></div>
    </dl>
    <p class="demo-note">Pembayaran belum diproses. Bukti pesanan ini dapat disimpan untuk referensi.</p>
  </section>
  <div class="order-receipt-actions">
    <button class="button button-rust" type="button" data-action="download-receipt">Unduh bukti pesanan (PDF)</button>
    <button class="button button-dark" type="button" data-action="close">Selesai</button>
  </div>`;
}

function renderCategories() {
  const filters = document.getElementById("category-filters");
  if (!filters) return;
  filters.innerHTML = categories.map(category =>
    `<button class="filter-chip${state.category === category ? " active" : ""}" type="button" data-action="category" data-category="${escapeHtml(category)}" aria-pressed="${state.category === category}">${escapeHtml(category)}</button>`
  ).join("");
}

function renderProducts() {
  const products = state.products.filter(product => {
    const matchesCategory = state.category === "Semua" || product.category === state.category;
    const query = state.query.toLocaleLowerCase("id");
    const matchesQuery = !query || `${product.name} ${product.seller} ${product.category}`.toLocaleLowerCase("id").includes(query);
    return matchesCategory && matchesQuery && product.status !== "hidden";
  });
  const grid = document.getElementById("product-grid");
  if (!grid) return;
  grid.innerHTML = products.length ? products.map(product => `
    <article class="product-card">
      <button class="product-image" type="button" data-action="product" data-id="${escapeHtml(product.id)}" aria-label="Lihat ${escapeHtml(product.name)}">
        <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy">
        <span class="product-tag">${escapeHtml(product.category)}</span>
      </button>
      <div class="product-info">
        <div class="product-meta"><button class="seller-link" type="button" data-action="artisan" data-seller="${escapeHtml(product.seller)}">${escapeHtml(product.seller)}</button><span>${product.stock} tersedia</span></div>
        <a class="product-name" href="#karya" data-action="product" data-id="${escapeHtml(product.id)}">${escapeHtml(product.name)}</a>
        <div class="product-bottom"><span class="product-price">${rupiah(product.price)}</span><button class="add-button" type="button" data-action="add" data-id="${escapeHtml(product.id)}" aria-label="Tambah ${escapeHtml(product.name)} ke keranjang">+</button></div>
      </div>
    </article>
  `).join("") : `<p class="empty-state">Belum ada karya yang cocok. Coba kata kunci atau kategori lain.</p>`;
}

function renderHeader() {
  const cartCount = state.cart.reduce((total, item) => total + item.quantity, 0);
  const cartCountBadge = document.getElementById("cart-count");
  if (cartCountBadge) {
    cartCountBadge.textContent = cartCount > 99 ? "99+" : String(cartCount);
    cartCountBadge.hidden = cartCount === 0;
  }
  const cartButton = document.querySelector(".cart-button");
  if (cartButton) {
    cartButton.setAttribute(
      "aria-label",
      cartCount ? `Keranjang belanja, ${cartCount} item` : "Keranjang belanja, kosong"
    );
  }
  const accountButton = document.getElementById("account-button");
  if (accountButton) {
    accountButton.textContent = state.account ? "Keluar" : "Masuk";
    accountButton.dataset.action = state.account ? "logout" : "login";
  }
}

function render() {
  renderCategories();
  renderProducts();
  renderHeader();
}

function showPage(activePage) {
  if (!activePage || activePage !== currentPage) return;
  activePage.classList.remove("page-view-enter");
  void activePage.offsetWidth;
  activePage.classList.add("page-view-enter");
  window.scrollTo(0, 0);
}

function showHome() {
  dashboardReturnAfterLogin = false;
  if (!homePage) {
    window.location.href = "./index.html#karya";
    return;
  }
  showPage(homePage);
  document.title = "Kriya Sidoarjo — Karya Lokal, Cerita yang Bernilai";
}

function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.getElementById("toast-region").appendChild(toast);
  window.setTimeout(() => toast.remove(), 3200);
}

function openModal(html) {
  modalContent.innerHTML = html;
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  const firstInput = modalContent.querySelector("input, button, select, textarea");
  if (firstInput) firstInput.focus();
}

function closeModal() {
  if ((dashboardReturnAfterLogin || checkoutReturnAfterLogin) && modalContent.querySelector("#login-form")) {
    dashboardReturnAfterLogin = false;
    checkoutReturnAfterLogin = false;
    checkoutItems = null;
  }
  if (modalContent.querySelector("#checkout-form")) {
    checkoutItems = null;
  }
  modal.hidden = true;
  document.body.style.overflow = "";
}

function productById(id) {
  return state.products.find(product => product.id === id);
}

function getProductRatings(id) {
  const ratings = state.ratings[id];
  if (!Array.isArray(ratings)) return [];
  return ratings.filter(review =>
    review && Number.isInteger(Number(review.rating)) && Number(review.rating) >= 1 && Number(review.rating) <= 5
  );
}

function summarizeRatings(ratings) {
  const count = ratings.length;
  const average = count ? ratings.reduce((total, review) => total + Number(review.rating), 0) / count : 0;
  return { count, average };
}

function renderStars(rating, label) {
  const filled = Math.max(0, Math.min(5, Math.round(rating)));
  return `<span class="rating-stars" role="img" aria-label="${escapeHtml(label)}">${"★".repeat(filled)}<span class="rating-stars-empty">${"★".repeat(5 - filled)}</span></span>`;
}

function renderSpecifications(product) {
  const customRows = String(product.specifications || "").split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => {
      const separator = line.indexOf(":");
      return separator < 0
        ? ["Spesifikasi", line]
        : [line.slice(0, separator).trim() || "Spesifikasi", line.slice(separator + 1).trim()];
    })
    .filter(([, value]) => value);
  const rows = [
    ["Kategori", product.category],
    ["Pengrajin", product.seller],
    ["Ketersediaan", `${product.stock} karya`],
    ...customRows
  ];
  return rows.map(([label, value]) => `<div class="specification-row"><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join("");
}

function renderProductRatings(product) {
  const ratings = getProductRatings(product.id);
  const summary = summarizeRatings(ratings);
  const reviews = ratings.length ? ratings.slice().reverse().map(review => `
    <article class="product-review">
      <div class="review-heading"><strong>${escapeHtml(review.name || "Pembeli")}</strong><span>${renderStars(Number(review.rating), `Rating ${review.rating} dari 5`)}</span></div>
      ${review.comment ? `<p>${escapeHtml(review.comment)}</p>` : ""}
    </article>
  `).join("") : `<p class="empty-reviews">Belum ada penilaian. Jadilah yang pertama memberi ulasan.</p>`;
  const summaryLabel = summary.count
    ? `${summary.average.toFixed(1)} dari 5, ${summary.count} penilaian`
    : "Belum ada penilaian";

  return `
    <section class="product-rating-section" id="product-ratings" aria-labelledby="product-ratings-title">
      <h2 id="product-ratings-title">Penilaian produk</h2>
      <div class="rating-overview">
        <div class="rating-score">
          <strong>${summary.count ? summary.average.toFixed(1) : "0"}</strong>
          <span>dari 5</span>
          ${renderStars(summary.average, summaryLabel)}
          <small>${summary.count} penilaian</small>
        </div>
        <form class="rating-form" id="rating-form" data-product-id="${escapeHtml(product.id)}">
          <label class="field">Beri rating
            <select name="rating" required>
              <option value="">Pilih bintang</option>
              <option value="5">★★★★★ — Sangat baik</option>
              <option value="4">★★★★ — Baik</option>
              <option value="3">★★★ — Cukup</option>
              <option value="2">★★ — Kurang</option>
              <option value="1">★ — Buruk</option>
            </select>
          </label>
          <label class="field">Ulasan (opsional)<textarea name="comment" maxlength="500" placeholder="Bagikan pengalamanmu"></textarea></label>
          <button class="button button-dark" type="submit">Kirim penilaian</button>
        </form>
      </div>
      ${!state.account ? `<p class="rating-login-hint">Masuk ke akun terlebih dahulu agar penilaian tersimpan di database.</p>` : ""}
      ${state.ratingErrors[product.id] ? `<p class="empty-reviews">Penilaian gagal dimuat dari database. Coba muat ulang halaman.</p>` : ""}
      <div class="product-reviews" aria-live="polite">${reviews}</div>
    </section>`;
}

function refreshProductRatingSummary(product) {
  const productRatings = summarizeRatings(getProductRatings(product.id));
  const productRatingLink = productPage?.querySelector(".product-rating-link");
  if (productRatingLink) {
    const label = productRatings.count
      ? `${productRatings.average.toFixed(1)} dari 5`
      : "Belum ada penilaian";
    productRatingLink.innerHTML = `${renderStars(productRatings.average, label)}<span>${productRatings.count ? `${productRatings.average.toFixed(1)} · ${productRatings.count} penilaian` : "Belum ada penilaian"}</span>`;
  }

  const storeProducts = state.products.filter(item => item.seller === product.seller && item.status !== "hidden");
  const storeRatings = summarizeRatings(storeProducts.flatMap(item => getProductRatings(item.id)));
  const storeRatingText = storeRatings.count
    ? `${storeRatings.average.toFixed(1)} · ${storeRatings.count} penilaian`
    : "Belum ada penilaian";
  const storeRating = productPage?.querySelector(".store-stats > span:first-child");
  if (storeRating) {
    storeRating.innerHTML = `${storeRatings.count ? renderStars(storeRatings.average, storeRatingText) : ""}${escapeHtml(storeRatingText)}`;
  }

  const section = document.getElementById("product-ratings");
  if (section) section.outerHTML = renderProductRatings(product);
}

async function addToCart(id, quantity = 1) {
  const product = productById(id);
  if (!product || product.stock < 1) {
    showToast("Stok produk sedang kosong.");
    return false;
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    showToast("Masukkan jumlah produk yang valid.");
    return false;
  }
  if (state.cart.length && state.cart.some(item => productById(item.id)?.owner !== product.owner)) {
    showToast("Keranjang hanya dapat berisi karya dari satu pengrajin. Selesaikan pesanan terlebih dahulu.");
    return false;
  }
  const item = state.cart.find(entry => entry.id === id);
  if ((item?.quantity || 0) + quantity > product.stock) {
    showToast("Jumlahnya sudah mencapai batas stok.");
    return false;
  }
  const previousCart = state.cart.map(entry => ({ ...entry }));
  const wasSelected = selectedCartIds.has(id);
  if (item) item.quantity += quantity;
  else state.cart.push({ id, quantity });
  selectedCartIds.add(id);
  try {
    await saveDatabaseCart();
  } catch (error) {
    state.cart = previousCart;
    if (!wasSelected) selectedCartIds.delete(id);
    showToast(error.message || "Keranjang gagal disimpan ke database.");
    return false;
  }
  renderHeader();
  showToast(`${product.name} ditambahkan ke keranjang.`);
  return true;
}

function showProduct(id) {
  const product = productById(id);
  if (!productPage) {
    if (product) window.location.href = `./product.html?id=${encodeURIComponent(id)}`;
    return;
  }
  if (!product) {
    window.location.href = "./index.html#karya";
    return;
  }
  const storeProducts = state.products.filter(item => item.seller === product.seller && item.status !== "hidden");
  const storeRatings = storeProducts.flatMap(item => getProductRatings(item.id));
  const storeRating = summarizeRatings(storeRatings);
  const productRating = summarizeRatings(getProductRatings(product.id));
  const storeRatingText = storeRating.count ? `${storeRating.average.toFixed(1)} · ${storeRating.count} penilaian` : "Belum ada penilaian";
  const isOutOfStock = product.stock < 1;
  closeModal();
  productPage.innerHTML = `
    <button class="product-back" type="button" data-action="back-catalog"><span aria-hidden="true">←</span> Kembali ke katalog</button>
    <article class="product-detail" data-product-detail="${escapeHtml(product.id)}" aria-labelledby="product-detail-title">
      <img class="product-detail-image" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">
      <div class="product-detail-copy">
        <p class="eyebrow">${escapeHtml(product.category)} · Karya pengrajin lokal</p>
        <h1 id="product-detail-title">${escapeHtml(product.name)}</h1>
        <strong class="product-detail-price">${rupiah(product.price)}</strong>
        <a class="product-rating-link" href="#product-ratings">
          ${renderStars(productRating.average, productRating.count ? `${productRating.average.toFixed(1)} dari 5` : "Belum ada penilaian")}
          <span>${productRating.count ? `${productRating.average.toFixed(1)} · ${productRating.count} penilaian` : "Belum ada penilaian"}</span>
        </a>
        <p class="product-detail-stock">${product.stock} karya tersedia</p>
        <div class="quantity-control">
          <span>Jumlah</span>
          <div>
            <button type="button" data-action="quantity" data-delta="-1" aria-label="Kurangi jumlah" ${isOutOfStock ? "disabled" : ""}>−</button>
            <input id="product-quantity" type="number" min="1" max="${product.stock}" value="${isOutOfStock ? 0 : 1}" aria-label="Jumlah produk" ${isOutOfStock ? "disabled" : ""}>
            <button type="button" data-action="quantity" data-delta="1" aria-label="Tambah jumlah" ${isOutOfStock ? "disabled" : ""}>＋</button>
          </div>
        </div>
        <div class="product-purchase-actions">
          <button class="button button-outline" type="button" data-action="add" data-id="${escapeHtml(product.id)}" ${isOutOfStock ? "disabled" : ""}>Masukkan keranjang</button>
          <button class="button button-rust" type="button" data-action="buy-now" data-id="${escapeHtml(product.id)}" ${isOutOfStock ? "disabled" : ""}>Beli sekarang</button>
        </div>
        <section class="store-card" aria-label="Informasi toko">
          <span class="store-avatar" aria-hidden="true">${escapeHtml(product.seller.trim().charAt(0).toUpperCase())}</span>
          <div class="store-information">
            <strong>${escapeHtml(product.seller)}</strong>
            <span>Pengrajin lokal</span>
            <div class="store-stats">
              <span>${storeRating.count ? renderStars(storeRating.average, storeRatingText) : ""}${escapeHtml(storeRatingText)}</span>
              <span>${storeProducts.length} karya</span>
            </div>
          </div>
          <button class="secondary-button" type="button" data-action="artisan" data-seller="${escapeHtml(product.seller)}">Kunjungi toko</button>
        </section>
      </div>
    </article>
    <div class="product-information">
      <section class="product-info-panel" aria-labelledby="product-specifications-title">
        <h2 id="product-specifications-title">Spesifikasi produk</h2>
        <dl class="specification-list">${renderSpecifications(product)}</dl>
      </section>
      <section class="product-info-panel" aria-labelledby="product-description-title">
        <h2 id="product-description-title">Deskripsi produk</h2>
        <p>${escapeHtml(product.description)}</p>
      </section>
    </div>
    ${renderProductRatings(product)}`;
  showPage(productPage);
  document.title = `${product.name} · Kriya Sidoarjo`;
  if (databaseConnected && product.databaseId) {
    loadProductReviews(product.id).catch(error => {
      state.ratingErrors[product.id] = true;
      console.error("Penilaian produk gagal dimuat dari database.", error);
      if (productPage.querySelector("[data-product-detail]")?.dataset.productDetail === product.id) {
        refreshProductRatingSummary(product);
      }
    });
  }
}

function showArtisan(name) {
  const products = state.products.filter(product => product.seller === name && product.status !== "hidden");
  if (!products.length) return;
  openModal(`<p class="eyebrow">Profil pengrajin · Sidoarjo</p><h2 id="modal-title">${escapeHtml(name)}</h2>
    <p class="modal-intro">Pengrajin lokal yang menghadirkan karya ${escapeHtml(products.map(product => product.category.toLowerCase()).filter((category, index, all) => all.indexOf(category) === index).join(", "))} dengan proses dan karakter khas. Setiap karya dibuat dan dirawat langsung oleh sang pengrajin.</p>
    <h3 class="profile-subheading">Karya dari sanggar ini</h3>
    <div class="dashboard-list">${products.map(product => `<div class="dashboard-item"><div><strong>${escapeHtml(product.name)}</strong><small>${rupiah(product.price)} · Stok ${product.stock}</small></div><button class="secondary-button" type="button" data-action="product" data-id="${escapeHtml(product.id)}">Lihat karya</button></div>`).join("")}</div>`);
}

function openLogin(mode = "login") {
  const isRegistering = mode === "register";
  openModal(`
    <p class="eyebrow">${isRegistering ? "Bergabung bersama kami" : "Selamat datang"}</p><h2 id="modal-title">${isRegistering ? "Buat akun Kriya" : "Masuk ke Kriya"}</h2>
    <p class="modal-intro">${isRegistering ? "Daftar sebagai pembeli. Data akun disimpan dengan aman di database." : "Masuk menggunakan email dan kata sandi akun Kriya kamu."}</p>
    <form id="login-form" data-mode="${isRegistering ? "register" : "login"}">
      <div class="form-grid">
        ${isRegistering ? '<label class="field full">Nama lengkap<input name="name" required maxlength="255" autocomplete="name" placeholder="Nama kamu"></label>' : ""}
        <label class="field full">Email<input name="email" type="email" required maxlength="255" autocomplete="email" placeholder="nama@email.com"></label>
        <label class="field full">Kata sandi<span class="password-entry"><input name="password" type="password" required minlength="${isRegistering ? "8" : "1"}" maxlength="72" autocomplete="${isRegistering ? "new-password" : "current-password"}" placeholder="${isRegistering ? "Minimal 8 karakter" : "Kata sandi akun"}"><button class="password-toggle" type="button" data-action="toggle-password" aria-label="Tampilkan kata sandi" aria-pressed="false">Lihat</button></span></label>
      </div>
      <button class="button button-dark modal-submit" type="submit">${isRegistering ? "Buat akun" : "Masuk ke akun"} <span>→</span></button>
    </form>
    <p class="demo-note">${isRegistering ? 'Sudah punya akun? <button class="text-link auth-mode-toggle" type="button" data-action="auth-mode" data-mode="login">Masuk di sini</button>' : 'Belum punya akun? <button class="text-link auth-mode-toggle" type="button" data-action="auth-mode" data-mode="register">Buat akun baru</button>'}</p>
  `);
}

async function requestAuth(payload) {
  const response = await fetch(new URL("auth.php", API_BASE), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Autentikasi gagal.");
  return result;
}

async function restoreAccountSession() {
  if (!databaseConnected) {
    state.account = null;
    return;
  }
  const response = await fetch(new URL("auth.php", API_BASE), {
    headers: { Accept: "application/json" },
    cache: "no-store"
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Sesi akun tidak dapat diperiksa.");
  state.account = result.account || null;
}

async function loadDatabaseCart() {
  const response = await fetch(new URL("cart.php", API_BASE), {
    headers: { Accept: "application/json" },
    cache: "no-store"
  });
  const result = await response.json();
  if (!response.ok || !Array.isArray(result.items)) {
    throw new Error(result.error || "Keranjang tidak dapat dimuat dari database.");
  }
  state.cart = result.items.map(item => ({ id: item.id, quantity: item.quantity }));
  selectedCartIds.clear();
  result.items.forEach(item => {
    if (item.selected) selectedCartIds.add(item.id);
  });
  renderHeader();
  return result.items;
}

async function saveDatabaseCart() {
  if (!databaseConnected) throw new Error("Koneksi database belum siap untuk menyimpan keranjang.");
  const items = state.cart.map(item => {
    const product = productById(item.id);
    const productId = Number(product?.databaseId || String(item.id).replace(/^db-/, ""));
    if (!Number.isInteger(productId) || productId < 1) {
      throw new Error("Produk demo lama harus dihapus dari keranjang sebelum disimpan.");
    }
    return {
      id: productId,
      quantity: item.quantity,
      selected: selectedCartIds.has(item.id)
    };
  });
  const response = await fetch(new URL("cart.php", API_BASE), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ items })
  });
  const result = await response.json();
  if (!response.ok || !Array.isArray(result.items)) {
    throw new Error(result.error || "Keranjang gagal disimpan ke database.");
  }
}

async function recoverCartAfterSaveFailure(error) {
  console.error("Keranjang gagal disimpan ke database.", error);
  showToast(error.message || "Keranjang gagal disimpan ke database.");
  try {
    await loadDatabaseCart();
    if (cartPage) renderCartContents();
  } catch (loadError) {
    console.error("Keranjang database tidak dapat dipulihkan.", loadError);
  }
}

async function loadBuyerOrders() {
  const response = await fetch(new URL("orders.php", API_BASE), {
    headers: { Accept: "application/json" },
    cache: "no-store"
  });
  const result = await response.json();
  if (!response.ok || !Array.isArray(result.orders)) {
    throw new Error(result.error || "Riwayat pesanan tidak dapat dimuat dari database.");
  }
  state.buyerOrders = result.orders;
}

async function loadProductReviews(productId) {
  const product = productById(productId);
  if (!product?.databaseId) return;
  const response = await fetch(
    new URL(`reviews.php?product_id=${encodeURIComponent(product.databaseId)}`, API_BASE),
    { headers: { Accept: "application/json" }, cache: "no-store" }
  );
  const result = await response.json();
  if (!response.ok || !Array.isArray(result.reviews)) {
    throw new Error(result.error || "Penilaian produk tidak dapat dimuat dari database.");
  }
  state.ratings[productId] = result.reviews;
  state.ratingErrors[productId] = false;
  const currentProductId = productPage?.querySelector("[data-product-detail]")?.dataset.productDetail;
  if (currentProductId === productId) {
    refreshProductRatingSummary(product);
  }
}

async function sendProductReview(productId, rating, comment) {
  const product = productById(productId);
  if (!product?.databaseId) throw new Error("Produk ini tidak tersedia di database.");
  const response = await fetch(new URL("reviews.php", API_BASE), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ productId: product.databaseId, rating, comment })
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Penilaian tidak berhasil disimpan.");
  await loadProductReviews(productId);
  return result;
}

function readLegacyStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.error(`Data lama ${key} tidak dapat dibaca untuk dipindahkan.`, error);
    return fallback;
  }
}

function removeLegacyStorage(keys) {
  try {
    keys.forEach(key => localStorage.removeItem(key));
  } catch (error) {
    console.error("Data lama browser belum dapat dibersihkan.", error);
    showToast("Data lama masih tersimpan di browser. Muat ulang halaman untuk mencoba lagi.");
  }
}

async function migrateLegacyBrowserData() {
  const legacyCart = readLegacyStorage(STORAGE.cart, []);
  const legacySelection = readLegacyStorage(STORAGE.cartSelection, null);
  let cartChanged = false;
  if (Array.isArray(legacyCart)) {
    const merged = new Map(state.cart.map(item => [item.id, { ...item }]));
    let migratedCartCount = 0;
    const selectedLegacyIds = Array.isArray(legacySelection)
      ? new Set(legacySelection.map(String))
      : new Set(legacyCart.map(item => String(item?.id)));
    legacyCart.forEach(item => {
      if (!item || !Number.isInteger(Number(item.quantity)) || Number(item.quantity) < 1) return;
      const product = productById(String(item.id));
      const productId = Number(product?.databaseId || String(item.id).replace(/^db-/, ""));
      const databaseProduct = state.products.find(candidate => Number(candidate.databaseId) === productId);
      if (!databaseProduct || productId < 1) return;
      const id = databaseProduct.id;
      const existing = merged.get(id);
      merged.set(id, {
        id,
        quantity: Math.min(50, Math.max(existing?.quantity || 0, Number(item.quantity)))
      });
      if (selectedLegacyIds.has(String(item.id))) selectedCartIds.add(id);
      cartChanged = true;
      migratedCartCount++;
    });
    if (cartChanged) {
      state.cart = [...merged.values()];
      await saveDatabaseCart();
    }
    if (migratedCartCount < legacyCart.length) {
      showToast("Sebagian produk lama tidak tersedia di katalog database dan tidak dapat dipindahkan.");
    }
    removeLegacyStorage([STORAGE.cart, STORAGE.cartSelection]);
  }

  if (state.account && state.account.role !== "admin") {
    const legacyRatings = readLegacyStorage(STORAGE.ratings, {});
    const accountName = String(state.account.name || "").trim().toLocaleLowerCase("id");
    const reviews = [];
    let legacyReviewCount = 0;
    if (legacyRatings && typeof legacyRatings === "object" && !Array.isArray(legacyRatings)) {
      Object.entries(legacyRatings).forEach(([key, entries]) => {
        const product = productById(key);
        const productId = Number(product?.databaseId || String(key).replace(/^db-/, ""));
        if (!state.products.some(candidate => Number(candidate.databaseId) === productId)
          || !Array.isArray(entries)) return;
        legacyReviewCount += entries.length;
        entries.forEach(review => {
          if (review && String(review.name || "").trim().toLocaleLowerCase("id") === accountName) {
            reviews.push({
              productId,
              rating: Number(review.rating),
              comment: String(review.comment || ""),
              name: String(review.name),
              createdAt: review.createdAt
            });
          }
        });
      });
    }
    if (reviews.length) {
      const response = await fetch(new URL("reviews.php", API_BASE), {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ action: "legacy-import", reviews })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Penilaian lama gagal dipindahkan.");
      if (result.imported) showToast(`${result.imported} penilaian lama dipindahkan ke database.`);
    }
    if (legacyReviewCount > reviews.length) {
      showToast("Sebagian penilaian lama tidak dipindahkan karena nama penulisnya tidak cocok dengan akun.");
    }
    removeLegacyStorage([STORAGE.ratings]);
    await loadBuyerOrders();
    removeLegacyStorage([STORAGE.orders]);
  } else if (state.account?.role === "admin") {
    removeLegacyStorage([STORAGE.ratings, STORAGE.orders]);
  }

  removeLegacyStorage(["kriya-market-products"]);
}

async function loadAdminDashboard() {
  const response = await fetch(new URL("admin.php", API_BASE), {
    headers: { Accept: "application/json" },
    cache: "no-store"
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Data dashboard admin tidak dapat dimuat.");
  if (!result.summary || !Array.isArray(result.applications) || !Array.isArray(result.orders)) {
    throw new Error("Respons dashboard admin dari server tidak valid.");
  }
  state.adminDashboard = result;
}

async function loadSellerDashboard() {
  const response = await fetch(new URL("seller.php", API_BASE), {
    headers: { Accept: "application/json" },
    cache: "no-store"
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Data dashboard seller tidak dapat dimuat.");
  if (!result.summary || !Array.isArray(result.products) || !Array.isArray(result.orders)) {
    throw new Error("Respons dashboard seller dari server tidak valid.");
  }
  state.sellerDashboard = {
    ...result,
    products: result.products.map(product => ({
      ...product,
      id: `db-${product.id}`,
      databaseId: Number(product.databaseId || product.id)
    }))
  };
}

async function loadMyApplication() {
  const response = await fetch(new URL("applications.php", API_BASE), {
    headers: { Accept: "application/json" },
    cache: "no-store"
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Status pengajuan tidak dapat dimuat.");
  state.myApplication = result.application || null;
}

async function submitApplication(form) {
  const response = await fetch(new URL("applications.php", API_BASE), {
    method: "POST",
    headers: { Accept: "application/json" },
    body: new FormData(form)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Pengajuan tidak berhasil disimpan.");
  if (!result.application?.id) throw new Error("Respons pengajuan dari server tidak valid.");
  return result.application;
}

async function sendAdminAction(payload) {
  const response = await fetch(new URL("admin.php", API_BASE), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Aksi admin gagal diproses.");
  return result;
}

async function sendSellerAction(payload) {
  const response = await fetch(new URL("seller.php", API_BASE), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Aksi seller gagal diproses.");
  return result;
}

async function saveSellerProduct(form, productId) {
  const formData = new FormData(form);
  formData.set("action", "save-product");
  formData.set("id", productId ? String(productId) : "");
  const response = await fetch(new URL("seller.php", API_BASE), {
    method: "POST",
    headers: { Accept: "application/json" },
    body: formData
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Karya gagal disimpan.");
  if (!Number.isInteger(result.productId)) throw new Error("Respons penyimpanan produk tidak valid.");
  return result;
}

function renderCartContents() {
  const items = state.cart.map(item => ({ ...item, product: productById(item.id) })).filter(item => item.product);
  const unavailableCartCount = state.cart.length - items.length;
  if (!items.length) {
    cartPage.innerHTML = `
      <div class="cart-page-inner">
        <button class="cart-back" type="button" data-action="back-catalog">← Lanjut berbelanja</button>
        <div class="cart-empty-state">
          <span class="cart-empty-icon" aria-hidden="true">⌑</span>
          <h1>${unavailableCartCount ? "Produk keranjang demo tidak tersedia" : "Keranjangmu masih kosong"}</h1>
          <p>${unavailableCartCount ? "Katalog sekarang memakai produk database. Hapus pilihan demo lama lalu pilih produk yang tersedia di katalog." : "Temukan karya pilihan para pengrajin dan simpan di sini."}</p>
          ${unavailableCartCount ? `<button class="button button-outline" type="button" data-action="clear-cart">Hapus produk lama</button>` : ""}
          <button class="button button-rust" type="button" data-action="back-catalog">Jelajahi karya</button>
        </div>
      </div>`;
    return;
  }

  const groups = new Map();
  items.forEach(item => {
    const seller = item.product.seller;
    if (!groups.has(seller)) groups.set(seller, []);
    groups.get(seller).push(item);
  });
  const selectedItems = items.filter(item => selectedCartIds.has(item.id));
  const selectedTotal = selectedItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const selectedSellers = new Set(selectedItems.map(item => item.product.seller));
  const hasMultipleSellers = selectedSellers.size > 1;
  const hasInsufficientStock = selectedItems.some(item => item.quantity > item.product.stock);
  const allSelected = selectedItems.length === items.length;
  const storeGroups = [...groups.entries()].map(([seller, sellerItems]) => `
    <section class="cart-store-group" aria-label="Produk dari ${escapeHtml(seller)}">
      <header class="cart-store-heading">
        <span class="store-avatar" aria-hidden="true">${escapeHtml(seller.trim().charAt(0).toUpperCase())}</span>
        <strong>${escapeHtml(seller)}</strong>
        <span>Pengrajin lokal</span>
      </header>
      ${sellerItems.map(item => {
        const selected = selectedCartIds.has(item.id);
        const outOfStock = item.product.stock < 1;
        return `
          <article class="cart-product-row${selected ? " selected" : ""}">
            <div class="cart-product-main">
              <label class="cart-item-check">
                <input type="checkbox" data-cart-select="${escapeHtml(item.id)}" aria-label="Pilih ${escapeHtml(item.product.name)}"${selected ? " checked" : ""}>
              </label>
              <img src="${escapeHtml(item.product.image)}" alt="">
              <div class="cart-product-info">
                <button class="cart-product-name" type="button" data-action="product" data-id="${escapeHtml(item.id)}">${escapeHtml(item.product.name)}</button>
                <span>${escapeHtml(item.product.category)}</span>
              </div>
            </div>
            <div class="cart-unit-price"><span class="cart-mobile-label">Harga satuan</span><span>${rupiah(item.product.price)}</span></div>
            <div class="cart-quantity-cell">
              <span class="cart-mobile-label">Kuantitas</span>
              <div class="cart-quantity-control">
                <button type="button" data-action="cart-quantity" data-id="${escapeHtml(item.id)}" data-delta="-1" aria-label="Kurangi jumlah ${escapeHtml(item.product.name)}" ${item.quantity <= 1 ? "disabled" : ""}>−</button>
                <span>${item.quantity}</span>
                <button type="button" data-action="cart-quantity" data-id="${escapeHtml(item.id)}" data-delta="1" aria-label="Tambah jumlah ${escapeHtml(item.product.name)}" ${item.quantity >= item.product.stock || outOfStock ? "disabled" : ""}>＋</button>
              </div>
              ${item.quantity > item.product.stock ? `<span class="cart-stock-warning">${item.product.stock ? `Stok tersisa ${item.product.stock} · kurangi jumlah` : "Stok habis · hapus barang"} sebelum checkout</span>` : ""}
            </div>
            <strong class="cart-row-total"><span class="cart-mobile-label">Total harga</span>${rupiah(item.product.price * item.quantity)}</strong>
            <button class="cart-remove" type="button" data-action="remove-cart" data-id="${escapeHtml(item.id)}" aria-label="Hapus ${escapeHtml(item.product.name)} dari keranjang">Hapus</button>
          </article>`;
      }).join("")}
    </section>
  `).join("");

  cartPage.innerHTML = `
    <div class="cart-page-inner">
      <header class="cart-page-heading">
        <div>
          <p class="eyebrow">Pilihan karyamu</p>
          <h1>Keranjang belanja</h1>
          <p>Periksa kembali pilihanmu sebelum melanjutkan.</p>
        </div>
        <button class="cart-back" type="button" data-action="back-catalog">← Lanjut berbelanja</button>
      </header>
      ${unavailableCartCount ? `<p class="cart-selection-hint">${unavailableCartCount} produk lama berasal dari katalog demo dan tidak dapat di-checkout. Produk tersebut tetap tersimpan di browser sampai keranjang dikosongkan.</p><button class="secondary-button" type="button" data-action="clear-cart">Kosongkan keranjang lama</button>` : ""}
      <div class="cart-page-layout">
        <section class="cart-items-panel" aria-label="Daftar produk di keranjang">
          <div class="cart-table-header">
            <label class="cart-select-all">
              <input type="checkbox" data-cart-select-all aria-label="Pilih semua produk"${allSelected ? " checked" : ""}>
              <span>Produk (${items.length})</span>
            </label>
            <span>Harga satuan</span>
            <span>Kuantitas</span>
            <span>Total harga</span>
            <span>Aksi</span>
          </div>
          ${storeGroups}
        </section>
        <aside class="cart-summary" aria-label="Ringkasan belanja">
          <h2>Ringkasan belanja</h2>
          <div><span>Produk dipilih</span><strong>${selectedItems.length}</strong></div>
          <div class="cart-summary-total"><span>Total belanja</span><strong>${rupiah(selectedTotal)}</strong></div>
          ${!selectedItems.length ? `<p class="cart-selection-hint">Pilih produk yang ingin kamu checkout.</p>` : hasMultipleSellers ? `<p class="cart-selection-hint">Checkout hanya untuk satu toko. Hilangkan centang produk dari toko lain.</p>` : hasInsufficientStock ? `<p class="cart-selection-hint">Jumlah barang di keranjang melebihi stok yang tersedia. Kurangi jumlah atau hapus barang sebelum checkout.</p>` : ""}
          <button class="button button-rust" type="button" data-action="checkout" ${selectedItems.length && !hasMultipleSellers && !hasInsufficientStock ? "" : "disabled"}>Lanjut ke checkout <span aria-hidden="true">→</span></button>
          <p class="cart-summary-note">Pesanan disimpan ke database MySQL. Pembayaran belum diproses.</p>
        </aside>
      </div>
    </div>`;
}

function showCart() {
  if (!cartPage) {
    window.location.href = "./cart.html";
    return;
  }
  closeModal();
  renderCartContents();
  showPage(cartPage);
  document.title = "Keranjang belanja · Kriya Sidoarjo";
}

function showCheckout(items = null) {
  checkoutItems = items;
  const purchaseItems = (items || state.cart).map(item => ({ ...item, product: productById(item.id) })).filter(item => item.product);
  if (!purchaseItems.length) return showCart();
  if (!databaseConnected || purchaseItems.some(item => !item.product.databaseId)) {
    showToast("Checkout database belum siap. Pastikan server PHP dan MySQL Laragon berjalan, lalu pilih produk dari katalog database.");
    return;
  }
  const total = purchaseItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  openModal(`<p class="eyebrow">Satu langkah lagi</p><h2 id="modal-title">Informasi pengiriman</h2>
    <p class="modal-intro">Pesanan satu pengrajin · Total ${rupiah(total)}</p>
    <form id="checkout-form"><div class="form-grid">
      <label class="field full">Nama penerima<input name="name" required value="${escapeHtml(state.account?.name || "")}"></label>
      <label class="field">Nomor WhatsApp<input name="phone" type="tel" required placeholder="08xxxxxxxxxx"></label>
      <label class="field">Email<input name="email" type="email" required value="${escapeHtml(state.account?.email || "")}"></label>
      <label class="field full">Alamat pengiriman<textarea name="address" required placeholder="Alamat lengkap"></textarea></label>
      <label class="field full">Catatan pesanan<textarea name="note" placeholder="Opsional"></textarea></label>
    </div><button class="button button-rust modal-submit" type="submit">Buat pesanan <span>→</span></button></form>
    <p class="demo-note">Pesanan dan stok akan disimpan ke database MySQL. Pembayaran belum diproses.</p>`);
}

async function loadDatabaseProducts({ silent = false } = {}) {
  try {
    const response = await fetch(new URL("products.php", API_BASE), {
      headers: { Accept: "application/json" },
      cache: "no-store"
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || "Produk tidak dapat dimuat.");
    if (!Array.isArray(payload.products)) throw new Error("Respons katalog dari server tidak valid.");

    state.products = payload.products.map(product => ({
      ...product,
      id: `db-${product.id}`,
      databaseId: Number(product.id),
      status: "published"
    }));
    databaseConnected = true;
    render();
    if (!silent && state.cart.some(item => !productById(item.id))) {
      showToast("Katalog database siap. Produk demo lama di keranjang tidak dapat di-checkout.");
    }
    return true;
  } catch (error) {
    databaseConnected = false;
    console.error("Tidak dapat memuat katalog dari API PHP.", error);
    if (!silent) showToast("Database belum terhubung. Jalankan server PHP dan pastikan MySQL Laragon aktif.");
    return false;
  }
}

async function sendDatabaseOrder(data, cartProducts) {
  const response = await fetch(new URL("orders.php", API_BASE), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      name: data.name,
      email: data.email,
      phone: data.phone,
      address: data.address,
      note: data.note,
      items: cartProducts.map(item => ({
        id: item.product.databaseId,
        quantity: item.quantity
      }))
    })
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || "Pesanan tidak berhasil disimpan.");
  if (!Number.isInteger(payload.order?.id)
    || typeof payload.order.number !== "string"
    || !Array.isArray(payload.order.items)
    || !payload.order.items.length
    || payload.order.items.some(item =>
      typeof item.name !== "string"
      || !Number.isInteger(item.quantity)
      || !Number.isInteger(item.unitPrice)
      || !Number.isInteger(item.lineTotal)
    )
    || !payload.order.customer
    || !Number.isInteger(payload.order.total)) {
    throw new Error("Respons konfirmasi pesanan dari server tidak valid.");
  }
  return payload.order;
}

function showApplicationForm() {
  if (!state.account) return openLogin();
  if (state.account.role !== "user") {
    showToast("Pengajuan pengrajin dibuat melalui akun pembeli.");
    return;
  }
  if (state.myApplication?.status === "Menunggu") {
    showToast("Pengajuanmu masih menunggu pemeriksaan admin.");
    return;
  }
  openModal(`<p class="eyebrow">Mari berkarya bersama</p><h2 id="modal-title">Pengajuan pengrajin</h2>
    <p class="modal-intro">Ceritakan siapa kamu dan karya yang ingin dibagikan. Jangan unggah KTP atau dokumen identitas sensitif pada prototipe ini.</p>
    <form id="application-form"><div class="form-grid">
      <label class="field">Nama lengkap<input name="fullName" required value="${escapeHtml(state.account.name)}"></label>
      <label class="field">Email<input name="email" type="email" required value="${escapeHtml(state.account.email)}"></label>
      <label class="field">Nomor WhatsApp<input name="phone" type="tel" required></label>
      <label class="field">Domisili<input name="address" required></label>
      <label class="field">Nama usaha<input name="business" required></label>
      <label class="field">Jenis kerajinan<select name="category" required>${categories.slice(1).map(category => `<option>${category}</option>`).join("")}</select></label>
      <label class="field full">Deskripsi usaha<textarea name="description" required></textarea></label>
      <label class="field">Lokasi produksi<input name="location" required></label>
      <label class="field">Asal produk<select name="origin"><option>Dibuat sendiri</option><option>Diproduksi bersama</option><option>Dijual kembali</option></select></label>
      <label class="field full">Foto contoh produk (wajib · JPG, PNG, atau WebP · maksimal 1 MB)<input name="productPhoto" type="file" accept="image/jpeg,image/png,image/webp" required></label>
      <label class="field full">Portofolio / tautan (opsional)<input name="portfolio" type="url" placeholder="https://... (boleh dikosongkan)"></label>
      <label class="field full">Informasi legalitas (opsional)<input name="legality" placeholder="Tidak perlu mengunggah dokumen sensitif"></label>
    </div>
    <div class="check-list"><label><input type="checkbox" required> Saya menyatakan informasi yang diberikan benar.</label><div class="policy-acknowledgement"><a href="./seller-rules.html" target="_blank" rel="noopener noreferrer">Baca peraturan seller Kriya Sidoarjo ↗</a><label><input type="checkbox" required> Saya sudah membaca dan menyetujui peraturan tersebut.</label></div><label><input type="checkbox" required> Saya bersedia mengikuti proses verifikasi admin.</label></div>
    <button class="button button-rust modal-submit" type="submit">Kirim pengajuan <span>→</span></button></form>`);
}

function showDashboard(tab = "ringkasan") {
  if (!dashboardPage) {
    window.location.href = `./dashboard.html?tab=${encodeURIComponent(tab)}`;
    return;
  }
  activeDashboardTab = tab;
  if (!state.account) {
    dashboardReturnAfterLogin = true;
    return openLogin();
  }
  const { role, name } = state.account;
  const roleName = role === "admin" ? "Admin" : role === "seller" ? "Pengrajin" : "Pembeli";
  const pendingSellerOrders = Number(state.sellerDashboard?.summary?.pendingOrders || 0);
  let tabs;
  if (role === "admin") tabs = [["ringkasan", "Ringkasan"], ["applications", "Pengajuan pengrajin"], ["orders", "Pesanan"]];
  else if (role === "seller") tabs = [["ringkasan", "Karya saya"], ["orders", "Pesanan"]];
  else tabs = [["ringkasan", "Akun saya"], ["orders", "Pesanan saya"], ["application", "Daftar pengrajin"]];
  const tabBar = `<div class="dashboard-tabs">${tabs.map(([key, label]) => `<button class="dashboard-tab${tab === key ? " active" : ""}" type="button" data-action="dashboard-tab" data-tab="${key}"${role === "seller" && key === "orders" && pendingSellerOrders ? ` aria-label="Pesanan, ${pendingSellerOrders} belum diproses"` : ""}>${label}${role === "seller" && key === "orders" && pendingSellerOrders ? `<span class="dashboard-tab-badge">${pendingSellerOrders}</span>` : ""}</button>`).join("")}</div>`;
  const orderStatuses = [
    ["pending", "Menunggu"],
    ["confirmed", "Dikonfirmasi"],
    ["processing", "Diproses"],
    ["completed", "Selesai"],
    ["cancelled", "Dibatalkan"]
  ];
  let content = "";

  if (tab === "applications" && role === "admin") {
    const applications = state.adminDashboard?.applications || [];
    content = applications.length ? `<div class="dashboard-list">${applications.map(application => `<div class="dashboard-item">${application.productPhoto ? `<img class="application-product-photo" src="${escapeHtml(application.productPhoto)}" alt="Foto contoh produk ${escapeHtml(application.business)}">` : ""}<div><strong>${escapeHtml(application.business)}</strong><small>${escapeHtml(application.fullName)} · ${escapeHtml(application.category)} · ${escapeHtml(application.email)}<br>Status: ${escapeHtml(application.status)}${application.portfolio ? `<br><a href="${escapeHtml(application.portfolio)}" target="_blank" rel="noopener noreferrer">Lihat portofolio</a>` : ""}</small></div>${application.status === "Menunggu" ? `<div class="dashboard-item-actions"><button type="button" data-action="approve" data-id="${escapeHtml(application.id)}">Setujui</button><button type="button" data-action="reject" data-id="${escapeHtml(application.id)}">Tolak</button></div>` : ""}</div>`).join("")}</div>` : `<p class="modal-intro">Belum ada pengajuan pengrajin di database.</p>`;
  } else if (tab === "orders") {
    const visibleOrders = role === "admin"
      ? state.adminDashboard?.orders || []
      : role === "seller"
        ? state.sellerDashboard?.orders || []
        : state.buyerOrders;
    const pendingNotice = role === "seller" && pendingSellerOrders
      ? `<p class="order-notification" role="status">Ada ${pendingSellerOrders} pesanan yang menunggu konfirmasi.</p>`
      : "";
    content = `${pendingNotice}${visibleOrders.length ? `<div class="dashboard-list">${visibleOrders.map(order => `<div class="dashboard-item"><div><strong>${escapeHtml(order.number || order.id)} · ${escapeHtml(order.customer)} · ${rupiah(order.total)}</strong><small>${escapeHtml(order.items)} · ${escapeHtml(order.status)} · ${escapeHtml(order.date || "")}</small>${role === "seller" ? `<small>WhatsApp: ${escapeHtml(order.phone || "Tidak dicantumkan")}<br>Alamat: ${escapeHtml(order.address || "Tidak dicantumkan")}${order.note ? `<br>Catatan: ${escapeHtml(order.note)}` : ""}</small>` : ""}</div>${role === "seller" && !["Selesai", "Dibatalkan"].includes(order.status) ? `<button class="secondary-button" type="button" data-action="advance-order" data-id="${escapeHtml(order.id)}">Perbarui status</button>` : role === "admin" ? `<label class="field">Status<select data-order-status data-id="${escapeHtml(order.id)}">${orderStatuses.map(([value, label]) => `<option value="${value}"${value === order.statusCode ? " selected" : ""}>${label}</option>`).join("")}</select></label>` : ""}</div>`).join("")}</div>` : `<p class="modal-intro">Belum ada riwayat pesanan di database.</p>`}`;
  } else if (role === "seller" && tab === "ringkasan") {
    const ownProducts = state.sellerDashboard?.products || [];
    const summary = state.sellerDashboard?.summary || {};
    content = `<div class="dashboard-summary"><div class="summary-card"><strong>${summary.products ?? 0}</strong><span>Produk saya</span></div><div class="summary-card"><strong>${summary.stock ?? 0}</strong><span>Stok tersedia</span></div><div class="summary-card"><strong>${summary.orders ?? 0}</strong><span>Pesanan</span></div></div>
      <div class="dashboard-list">${ownProducts.map(product => `<div class="dashboard-item"><div><strong>${escapeHtml(product.name)}</strong><small>${rupiah(product.price)} · Stok ${product.stock}</small></div><div class="dashboard-item-actions"><button type="button" data-action="edit-product" data-id="${escapeHtml(product.id)}">Ubah</button><button type="button" data-action="delete-product" data-id="${escapeHtml(product.id)}">Hapus</button></div></div>`).join("")}</div>
      <button class="button button-rust modal-submit" type="button" data-action="new-product">Tambah karya <span>＋</span></button>`;
  } else if (role === "admin" && tab === "ringkasan") {
    const summary = state.adminDashboard?.summary;
    content = `<div class="dashboard-summary"><div class="summary-card"><strong>${summary?.products ?? 0}</strong><span>Produk</span></div><div class="summary-card"><strong>${summary?.pendingApplications ?? 0}</strong><span>Pengajuan menunggu</span></div><div class="summary-card"><strong>${summary?.orders ?? 0}</strong><span>Pesanan</span></div></div><p class="modal-intro">Ringkasan ini diambil dari database. Periksa foto contoh dan informasi usaha sebelum menyetujui pengajuan seller.</p>`;
  } else if (role === "user" && tab === "application") {
    const ownApplication = state.myApplication;
    content = ownApplication ? `<p class="modal-intro">Pengajuan ${escapeHtml(ownApplication.business)}: <strong>${escapeHtml(ownApplication.status)}</strong>.</p><button class="button button-rust" type="button" data-action="apply">Ajukan kembali</button>` : `<p class="modal-intro">Ingin menjual karya lokalmu? Kirim pengajuan dan tunggu pemeriksaan admin.</p><button class="button button-rust" type="button" data-action="apply">Mulai pengajuan <span>→</span></button>`;
  } else {
    content = `<p class="modal-intro">Halo, ${escapeHtml(name)}. Kamu masuk sebagai pembeli. Jelajahi karya, simpan pilihan di tas, dan buat pesanan.</p><button class="button button-rust" type="button" data-action="apply">Daftar menjadi pengrajin <span>→</span></button>`;
  }
  const sectionTitles = {
    ringkasan: role === "seller" ? "Karya saya" : role === "admin" ? "Ringkasan marketplace" : "Ringkasan akun",
    applications: "Pengajuan pengrajin",
    orders: "Pesanan",
    application: "Daftar menjadi pengrajin"
  };
  if (role === "admin" && !state.adminDashboard) {
    content = `<p class="modal-intro">Data admin belum dapat dimuat dari database.</p><button class="button button-rust modal-submit" type="button" data-action="dashboard-refresh" data-tab="${escapeHtml(tab)}">Coba muat ulang</button>`;
  } else if (role === "seller" && !state.sellerDashboard) {
    content = `<p class="modal-intro">Data produk dan pesanan seller belum dapat dimuat dari database.</p><button class="button button-rust modal-submit" type="button" data-action="seller-dashboard-refresh" data-tab="${escapeHtml(tab)}">Coba muat ulang</button>`;
  }
  dashboardContent.innerHTML = `
    <div class="dashboard-page-inner">
      <header class="dashboard-heading">
        <div>
          <p class="eyebrow">${roleName} · Dashboard</p>
          <h1 id="dashboard-title">Halo, ${escapeHtml(name)}</h1>
          <p class="dashboard-description">Kelola aktivitas ${role === "admin" ? "marketplace Kriya Sidoarjo" : role === "seller" ? "toko dan pesananmu" : "akun dan pengajuanmu"} di sini.</p>
        </div>
        <button class="button button-dark dashboard-logout" type="button" data-action="logout">Keluar</button>
      </header>
      <div class="dashboard-layout">
        <nav class="dashboard-side-nav" aria-label="Navigasi dashboard">
          <span class="dashboard-side-label">Menu dashboard</span>
          ${tabBar}
        </nav>
        <section class="dashboard-panel" aria-live="polite">
          <div class="dashboard-panel-heading">
            <h2>${sectionTitles[tab] || "Dashboard"}</h2>
            <span>${roleName}</span>
          </div>
          ${content}
        </section>
      </div>
      <p class="demo-note dashboard-disclaimer">${role === "admin" ? "Ringkasan, pengajuan seller, dan pesanan admin tersambung ke database." : role === "seller" ? "Produk, stok, dan pesanan tokomu tersambung ke database." : "Akun, keranjang, penilaian, dan riwayat pesanan tersambung ke database."}</p>
    </div>`;
  closeModal();
  showPage(dashboardPage);
  document.title = `${roleName} · Dashboard Kriya Sidoarjo`;
}

function showProductForm(product = null) {
  if (state.account?.role !== "seller") return;
  const isEditing = Boolean(product);
  openModal(`<p class="eyebrow">Dashboard pengrajin</p><h2 id="modal-title">${isEditing ? "Ubah karya" : "Tambah karya"}</h2>
    <form id="product-form" data-id="${escapeHtml(product?.id || "")}"><div class="form-grid">
      <label class="field full">Nama karya<input name="name" required value="${escapeHtml(product?.name || "")}"></label>
      <label class="field">Kategori<select name="category">${categories.slice(1).map(category => `<option${product?.category === category ? " selected" : ""}>${category}</option>`).join("")}</select></label>
      <label class="field">Harga (Rp)<input name="price" type="number" min="1" required value="${product?.price || ""}"></label>
      <label class="field">Stok<input name="stock" type="number" min="0" required value="${product?.stock ?? ""}"></label>
      <div class="field full"><label for="product-image">Foto produk (${isEditing ? "opsional saat mengubah karya" : "wajib"})</label><input id="product-image" name="image" type="file" accept="image/jpeg,image/png,image/webp"${isEditing ? "" : " required"}><span class="photo-upload-hint">Pilih file JPG, PNG, atau WebP. Ukuran maksimal 1 MB.${isEditing ? " Kosongkan jika ingin tetap memakai foto saat ini." : ""}</span>${product?.image ? `<img class="product-photo-preview" src="${escapeHtml(product.image)}" alt="Foto saat ini: ${escapeHtml(product.name)}">` : ""}</div>
      <label class="field full">Spesifikasi produk<textarea name="specifications" placeholder="Bahan: ...&#10;Ukuran: ...">${escapeHtml(product?.specifications || "")}</textarea></label>
      <label class="field full">Deskripsi<textarea name="description" required>${escapeHtml(product?.description || "")}</textarea></label>
    </div><button class="button button-rust modal-submit" type="submit">Simpan karya <span>→</span></button></form>`);
}

async function handleSubmit(event) {
  event.preventDefault();
  const form = event.target;
  const data = Object.fromEntries(new FormData(form).entries());

  if (form.id === "login-form") {
    const submitButton = form.querySelector('[type="submit"]');
    submitButton.disabled = true;
    try {
      const payload = {
        action: form.dataset.mode,
        email: data.email,
        password: data.password
      };
      if (form.dataset.mode === "register") payload.name = data.name;
      const result = await requestAuth(payload);
      state.account = result.account;
      state.adminDashboard = null;
      state.sellerDashboard = null;
      state.myApplication = null;
      try {
        await loadDatabaseCart();
        await migrateLegacyBrowserData();
        if (state.account.role === "admin") await loadAdminDashboard();
        else if (state.account.role === "seller") await loadSellerDashboard();
        else if (state.account.role === "user") {
          await Promise.all([loadMyApplication(), loadBuyerOrders()]);
        }
      } catch (error) {
        console.error("Tidak dapat memuat data akun dari database.", error);
        showToast(error.message || "Data akun tidak dapat dimuat dari database.");
      }
      const shouldOpenDashboard = dashboardReturnAfterLogin;
      const shouldOpenCheckout = checkoutReturnAfterLogin;
      dashboardReturnAfterLogin = false;
      checkoutReturnAfterLogin = false;
      closeModal();
      renderHeader();
      showToast(form.dataset.mode === "register" ? "Akun berhasil dibuat dan kamu sudah masuk." : "Berhasil masuk ke akun.");
      if (shouldOpenDashboard) showDashboard();
      else if (shouldOpenCheckout) showCheckout(checkoutItems);
      else if (currentPage === productPage) {
        const productId = productPage.querySelector("[data-product-detail]")?.dataset.productDetail;
        if (productId) showProduct(productId);
      }
    } catch (error) {
      showToast(error.message || "Autentikasi gagal. Periksa koneksi server lalu coba lagi.");
    } finally {
      submitButton.disabled = false;
    }
    return;
  }
  if (form.id === "rating-form") {
    const product = productById(form.dataset.productId);
    const rating = Number(data.rating);
    if (!product || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      showToast("Pilih rating dari 1 sampai 5 bintang.");
      return;
    }
    if (!state.account) {
      showToast("Masuk ke akun terlebih dahulu agar penilaian tersimpan ke database.");
      openLogin();
      return;
    }
    const submitButton = form.querySelector('[type="submit"]');
    if (submitButton) submitButton.disabled = true;
    try {
      const result = await sendProductReview(product.id, rating, String(data.comment || "").trim());
      showProduct(product.id);
      document.getElementById("product-ratings").scrollIntoView({ behavior: "smooth" });
      showToast(result.message);
    } catch (error) {
      console.error("Penilaian produk gagal disimpan.", error);
      showToast(error.message || "Penilaian gagal disimpan ke database.");
      if (submitButton) submitButton.disabled = false;
    }
    return;
  }
  if (form.id === "checkout-form") {
    const visibleProductId = productPage?.querySelector("[data-product-detail]")?.dataset.productDetail || null;
    const cartProducts = (checkoutItems || state.cart).map(item => ({ ...item, product: productById(item.id) })).filter(item => item.product);
    if (!databaseConnected || !cartProducts.length || cartProducts.some(item => !item.product.databaseId)) {
      showToast("Produk atau koneksi database tidak tersedia. Periksa server lalu muat ulang katalog.");
      return;
    }

    const submitButton = form.querySelector('button[type="submit"]');
    if (submitButton) submitButton.disabled = true;
    let savedOrder;
    try {
      savedOrder = await sendDatabaseOrder(data, cartProducts);
    } catch (error) {
      console.error("Checkout database gagal.", error);
      showToast(error instanceof Error ? error.message : "Pesanan tidak berhasil disimpan.");
      if (submitButton) submitButton.disabled = false;
      return;
    }

    const total = savedOrder.total;
    const receipt = {
      ...savedOrder,
      seller: savedOrder.seller || cartProducts[0]?.product.seller || "Pengrajin lokal",
      customer: savedOrder.customer || {
        name: data.name,
        email: data.email,
        phone: data.phone,
        address: data.address,
        note: data.note
      }
    };
    lastOrderReceipt = receipt;
    cartProducts.forEach(item => { item.product.stock = Math.max(0, item.product.stock - item.quantity); });
    checkoutItems = null;
    try {
      await loadBuyerOrders();
    } catch (error) {
      console.error("Riwayat checkout gagal dimuat dari database.", error);
      showToast(error.message || "Pesanan sudah dibuat, tetapi riwayat akun belum dapat dimuat.");
    }
    await loadDatabaseProducts({ silent: true });
    render();
    if (visibleProductId) showProduct(visibleProductId);
    else if (cartPage) renderCartContents();
    openModal(`<h2 id="modal-title">Pesanan berhasil dibuat</h2><p class="modal-intro">Terima kasih, ${escapeHtml(receipt.customer.name)}. Pesananmu sudah tersimpan.</p>${orderReceiptMarkup(receipt)}`);
    return;
  }
  if (form.id === "application-form") {
    const submitButton = form.querySelector('button[type="submit"]');
    if (submitButton) submitButton.disabled = true;
    try {
      state.myApplication = await submitApplication(form);
      closeModal();
      showToast("Pengajuan berhasil dikirim dan tersimpan di database.");
    } catch (error) {
      showToast(error.message || "Pengajuan tidak berhasil disimpan.");
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
    return;
  }
  if (form.id === "product-form") {
    const editingId = form.dataset.id;
    const existing = editingId && productById(editingId);
    const imageFile = form.elements.image.files?.[0];
    if (!existing && !imageFile) {
      showToast("Pilih foto produk sebelum menyimpan karya.");
      return;
    }
    if (imageFile) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(imageFile.type)) {
        showToast("Foto harus berformat JPG, PNG, atau WebP.");
        return;
      }
      if (imageFile.size < 1 || imageFile.size > 1024 * 1024) {
        showToast("Ukuran foto harus lebih dari 0 dan maksimal 1 MB.");
        return;
      }
    }
    const submitButton = form.querySelector('button[type="submit"]');
    if (submitButton) submitButton.disabled = true;
    try {
      const saved = await saveSellerProduct(form, existing?.databaseId);
      closeModal();
      const productsLoaded = await loadDatabaseProducts({ silent: true });
      try {
        await loadSellerDashboard();
      } catch (error) {
        state.sellerDashboard = null;
        console.error("Karya tersimpan, tetapi data dashboard seller belum dapat dimuat.", error);
      }
      showDashboard("ringkasan");
      showToast(productsLoaded ? saved.message : "Karya tersimpan, tetapi katalog belum dapat dimuat ulang.");
    } catch (error) {
      showToast(error.message || "Karya gagal disimpan ke database.");
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  }
}

async function act(action, target) {
  const id = target.dataset.id;
  const quantityInput = productPage?.querySelector("#product-quantity") || null;
  const quantity = quantityInput ? Number(quantityInput.value) : 1;
  if (action === "toggle-password") {
    const input = target.parentElement.querySelector('input[type="password"], input[type="text"]');
    if (!input) return;
    const isVisible = input.type === "password";
    input.type = isVisible ? "text" : "password";
    target.textContent = isVisible ? "Sembunyikan" : "Lihat";
    target.setAttribute("aria-label", isVisible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi");
    target.setAttribute("aria-pressed", String(isVisible));
  } else if (action === "close") closeModal();
  else if (action === "back-catalog") showHome();
  else if (action === "login") state.account ? showDashboard() : openLogin();
  else if (action === "auth-mode") openLogin(target.dataset.mode);
  else if (action === "cart") showCart();
  else if (action === "dashboard") showDashboard();
  else if (action === "product") showProduct(id);
  else if (action === "artisan") showArtisan(target.dataset.seller);
  else if (action === "add") await addToCart(id, quantity);
  else if (action === "buy-now") {
    const product = productById(id);
    if (!product || product.stock < quantity || !Number.isInteger(quantity) || quantity < 1) {
      showToast("Jumlahnya tidak tersedia. Periksa stok produk.");
      return;
    }
    checkoutItems = [{ id, quantity }];
    if (state.account) showCheckout(checkoutItems);
    else {
      checkoutReturnAfterLogin = true;
      openLogin();
    }
  } else if (action === "quantity") {
    if (!quantityInput) return;
    const min = Number(quantityInput.min) || 1;
    const max = Number(quantityInput.max) || min;
    const current = Number(quantityInput.value) || min;
    quantityInput.value = String(Math.max(min, Math.min(max, current + Number(target.dataset.delta))));
  }
  else if (action === "category") {
    state.category = target.dataset.category;
    renderCategories();
    renderProducts();
  } else if (action === "remove-cart") {
    const previousCart = state.cart.map(item => ({ ...item }));
    state.cart = state.cart.filter(item => item.id !== id);
    selectedCartIds.delete(id);
    try {
      await saveDatabaseCart();
    } catch (error) {
      state.cart = previousCart;
      await recoverCartAfterSaveFailure(error);
      return;
    }
    renderHeader();
    renderCartContents();
  } else if (action === "clear-cart") {
    const previousCart = state.cart.map(item => ({ ...item }));
    const previousSelection = new Set(selectedCartIds);
    state.cart = [];
    selectedCartIds.clear();
    try {
      await saveDatabaseCart();
    } catch (error) {
      state.cart = previousCart;
      previousSelection.forEach(itemId => selectedCartIds.add(itemId));
      await recoverCartAfterSaveFailure(error);
      return;
    }
    renderHeader();
    renderCartContents();
    showToast("Keranjang berhasil dikosongkan.");
  } else if (action === "cart-quantity") {
    const item = state.cart.find(entry => entry.id === id);
    const product = item && productById(id);
    if (!item || !product) return;
    const quantity = item.quantity + Number(target.dataset.delta);
    if (quantity < 1 || quantity > product.stock) return;
    const previousQuantity = item.quantity;
    item.quantity = quantity;
    try {
      await saveDatabaseCart();
    } catch (error) {
      item.quantity = previousQuantity;
      await recoverCartAfterSaveFailure(error);
      return;
    }
    renderHeader();
    renderCartContents();
  } else if (action === "checkout") {
    const items = state.cart.filter(item => selectedCartIds.has(item.id));
    if (!items.length) return showToast("Pilih setidaknya satu produk untuk checkout.");
    const sellers = new Set(items.map(item => productById(item.id)?.seller).filter(Boolean));
    if (sellers.size > 1) return showToast("Checkout hanya dapat berisi produk dari satu toko.");
    checkoutItems = items;
    if (state.account) showCheckout(checkoutItems);
    else {
      checkoutReturnAfterLogin = true;
      openLogin();
    }
  }
  else if (action === "apply") showApplicationForm();
  else if (action === "dashboard-tab") {
    if (state.account?.role === "admin") {
      try {
        await loadAdminDashboard();
        showDashboard(target.dataset.tab);
      } catch (error) {
        state.adminDashboard = null;
        showToast(error.message || "Data admin tidak dapat dimuat.");
        showDashboard(target.dataset.tab);
      }
    } else if (state.account?.role === "seller") {
      try {
        await loadSellerDashboard();
        showDashboard(target.dataset.tab);
      } catch (error) {
        state.sellerDashboard = null;
        showToast(error.message || "Data seller tidak dapat dimuat.");
        showDashboard(target.dataset.tab);
      }
    } else {
      showDashboard(target.dataset.tab);
    }
  } else if (action === "dashboard-refresh") {
    try {
      await loadAdminDashboard();
      showDashboard(target.dataset.tab || "ringkasan");
    } catch (error) {
      state.adminDashboard = null;
      showToast(error.message || "Data admin tidak dapat dimuat.");
      showDashboard(target.dataset.tab || "ringkasan");
    }
  } else if (action === "seller-dashboard-refresh") {
    try {
      await Promise.all([loadSellerDashboard(), loadDatabaseProducts({ silent: true })]);
      showDashboard(target.dataset.tab || activeDashboardTab);
    } catch (error) {
      state.sellerDashboard = null;
      showToast(error.message || "Data seller tidak dapat dimuat.");
      showDashboard(target.dataset.tab || activeDashboardTab);
    }
  }
  else if (action === "download-receipt") downloadOrderReceipt(lastOrderReceipt);
  else if (action === "new-product") showProductForm();
  else if (action === "edit-product") {
    const product = state.sellerDashboard?.products.find(item => item.id === id);
    if (product) showProductForm(product);
  } else if (action === "delete-product") {
    if (state.account?.role !== "seller") return showToast("Akses seller diperlukan.");
    const product = state.sellerDashboard?.products.find(item => item.id === id);
    if (!product) return showToast("Karya tidak ditemukan di tokomu.");
    target.disabled = true;
    try {
      const result = await sendSellerAction({ action: "delete-product", id: product.databaseId });
      await Promise.all([loadSellerDashboard(), loadDatabaseProducts({ silent: true })]);
      showDashboard("ringkasan");
      showToast(result.message);
    } catch (error) {
      target.disabled = false;
      showToast(error.message || "Karya gagal dihapus.");
    }
  } else if (action === "approve" || action === "reject") {
    if (state.account?.role !== "admin") return showToast("Akses admin diperlukan.");
    target.disabled = true;
    try {
      const result = await sendAdminAction({
        action: "review-application",
        id: Number(id),
        decision: action === "approve" ? "approve" : "reject"
      });
      await loadAdminDashboard();
      showDashboard("applications");
      showToast(result.message);
    } catch (error) {
      target.disabled = false;
      showToast(error.message || "Pengajuan tidak berhasil diperbarui.");
    }
  } else if (action === "advance-order") {
    if (state.account?.role !== "seller") return;
    const order = state.sellerDashboard?.orders.find(item => String(item.id) === String(id));
    if (!order) return showToast("Pesanan ini bukan milik tokomu.");
    const nextStatus = {
      pending: "confirmed",
      confirmed: "processing",
      processing: "completed"
    }[order.statusCode];
    if (!nextStatus) return showToast("Status pesanan ini tidak dapat diperbarui lagi.");
    target.disabled = true;
    try {
      const result = await sendSellerAction({
        action: "update-order-status",
        id: order.id,
        status: nextStatus
      });
      await loadSellerDashboard();
      showDashboard("orders");
      showToast(result.message);
    } catch (error) {
      target.disabled = false;
      showToast(error.message || "Status pesanan gagal diperbarui.");
    }
  } else if (action === "logout") {
    try {
      await requestAuth({ action: "logout" });
    } catch (error) {
      showToast(error.message || "Tidak dapat mengakhiri sesi. Coba lagi.");
      return;
    }
    const wasDashboard = Boolean(dashboardPage);
    state.account = null;
    state.sellerDashboard = null;
    state.buyerOrders = [];
    state.cart = [];
    selectedCartIds.clear();
    closeModal();
    renderHeader();
    try {
      await loadDatabaseCart();
    } catch (error) {
      console.error("Keranjang pengunjung gagal dimuat setelah keluar.", error);
    }
    if (wasDashboard) showHome();
    else if (currentPage === productPage) {
      const productId = productPage.querySelector("[data-product-detail]")?.dataset.productDetail;
      if (productId) showProduct(productId);
    }
    showToast("Kamu telah keluar.");
  }
}

document.addEventListener("click", event => {
  const target = event.target.closest("[data-action]");
  if (target) {
    event.preventDefault();
    act(target.dataset.action, target);
  }
});

document.addEventListener("submit", handleSubmit);

document.addEventListener("change", async event => {
  const selectAll = event.target.closest("[data-cart-select-all]");
  if (selectAll) {
    state.cart.forEach(item => {
      if (selectAll.checked) selectedCartIds.add(item.id);
      else selectedCartIds.delete(item.id);
    });
    try {
      await saveDatabaseCart();
    } catch (error) {
      await recoverCartAfterSaveFailure(error);
      return;
    }
    renderCartContents();
    return;
  }
  const cartSelection = event.target.closest("[data-cart-select]");
  if (cartSelection) {
    if (cartSelection.checked) selectedCartIds.add(cartSelection.dataset.cartSelect);
    else selectedCartIds.delete(cartSelection.dataset.cartSelect);
    try {
      await saveDatabaseCart();
    } catch (error) {
      await recoverCartAfterSaveFailure(error);
      return;
    }
    renderCartContents();
    return;
  }
  const select = event.target.closest("[data-order-status]");
  if (!select) return;
  if (state.account?.role !== "admin") return showToast("Akses admin diperlukan.");
  const order = state.adminDashboard?.orders.find(item => item.id === Number(select.dataset.id));
  if (!order) return showToast("Pesanan tidak ditemukan.");
  select.disabled = true;
  try {
    const result = await sendAdminAction({
      action: "update-order-status",
      id: order.id,
      status: select.value
    });
    await loadAdminDashboard();
    showDashboard("orders");
    showToast(result.message);
  } catch (error) {
    select.disabled = false;
    select.value = order.statusCode;
    showToast(error.message || "Status pesanan tidak berhasil diperbarui.");
  }
});

function updateSearch(value) {
  state.query = value.trim();
  const productSearch = document.getElementById("product-search");
  const headerSearch = document.getElementById("header-search");
  if (productSearch) productSearch.value = value;
  if (headerSearch) headerSearch.value = value;
  renderProducts();
}

const productSearch = document.getElementById("product-search");
if (productSearch) {
  productSearch.value = state.query;
  productSearch.addEventListener("input", event => updateSearch(event.target.value));
}

const headerSearch = document.getElementById("header-search");
if (headerSearch) {
  headerSearch.value = state.query;
  headerSearch.addEventListener("input", event => {
    if (homePage) updateSearch(event.target.value);
    else state.query = event.target.value.trim();
  });
  headerSearch.addEventListener("keydown", event => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    const query = encodeURIComponent(headerSearch.value.trim());
    if (!homePage) {
      window.location.href = `./index.html?q=${query}#karya`;
      return;
    }
    updateSearch(headerSearch.value);
    document.getElementById("karya").scrollIntoView({ behavior: "smooth" });
  });
}

const menuToggle = document.querySelector(".menu-toggle");
if (menuToggle) menuToggle.addEventListener("click", event => {
  const nav = document.querySelector(".main-nav");
  const isOpen = nav.classList.toggle("open");
  event.currentTarget.setAttribute("aria-expanded", String(isOpen));
});

const mainNav = document.querySelector(".main-nav");
if (mainNav) mainNav.addEventListener("click", event => {
  const link = event.target.closest("a");
  if (link) {
    mainNav.classList.remove("open");
    if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
  }
});

if (modal) modal.addEventListener("click", event => {
  if (event.target === modal) closeModal();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !modal.hidden) closeModal();
});

async function initializeApp() {
  await loadDatabaseProducts();
  try {
    await restoreAccountSession();
  } catch (error) {
    state.account = null;
    console.error("Tidak dapat memulihkan sesi akun.", error);
    showToast(error.message || "Sesi akun tidak dapat diperiksa.");
  }
  if (databaseConnected) {
    try {
      await loadDatabaseCart();
      await migrateLegacyBrowserData();
    } catch (error) {
      console.error("Keranjang atau data lama gagal dimuat dari database.", error);
      showToast(error.message || "Keranjang tidak dapat dimuat dari database.");
    }
  }
  try {
    if (state.account?.role === "admin") await loadAdminDashboard();
    else if (state.account?.role === "seller") await loadSellerDashboard();
    else if (state.account?.role === "user") {
      await Promise.all([loadMyApplication(), loadBuyerOrders()]);
      removeLegacyStorage([STORAGE.orders]);
    }
  } catch (error) {
    console.error("Tidak dapat memuat dashboard atau pengajuan dari database.", error);
    showToast(error.message || "Data akun tidak dapat dimuat dari database.");
  }
  if (homePage && state.category && !categories.includes(state.category)) state.category = "Semua";
  render();
  if (productPage) {
    showProduct(new URLSearchParams(window.location.search).get("id"));
  } else if (cartPage) {
    showCart();
  } else if (dashboardPage) {
    showDashboard(new URLSearchParams(window.location.search).get("tab") || "ringkasan");
  }
}

window.setInterval(async () => {
  if (state.account?.role !== "seller" || !dashboardPage || document.hidden || (modal && !modal.hidden)) return;
  try {
    await loadSellerDashboard();
    showDashboard(activeDashboardTab);
  } catch (error) {
    console.error("Pembaruan pesanan seller otomatis gagal.", error);
  }
}, 15000);

initializeApp();

const pageLoader = document.getElementById("page-loader");
if (pageLoader) {
  const loaderDelay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 250 : 1050;
  window.setTimeout(() => {
    pageLoader.querySelector(".loading-track").setAttribute("aria-valuenow", "100");
    pageLoader.classList.add("is-leaving");
    window.setTimeout(() => pageLoader.remove(), 420);
  }, loaderDelay);
}
