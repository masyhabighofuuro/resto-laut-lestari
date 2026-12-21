# Resto Laut Lestari

Website restoran seafood dengan katalog menu, paket bundling, keranjang belanja, dan pembayaran online melalui Midtrans Snap. Proyek ini dibuat sebagai portofolio integrasi payment gateway yang aman antara frontend dan backend.

## Ringkasan

- **Latar belakang:** restoran membutuhkan media pemesanan online sederhana.
- **Masalah:** checkout gagal dengan pesan `"undefined" is not valid JSON`, backend PHP terkendala ekstensi CURL, dan pembuatan token tersebar di dua teknologi.
- **Solusi:** token Midtrans dibuat di backend Node.js/Express, kredensial disimpan di `.env` melalui `dotenv`, dan `gross_amount` dihitung ulang di server.
- **Hasil:** proses checkout berjalan, kunci rahasia tetap di sisi server, dan kode lebih terstruktur.

## Teknologi

- **Frontend:** HTML5, CSS3, Bootstrap 5.3 (CDN: Modal, Offcanvas, Collapse), JavaScript (vanilla, tanpa framework), Feather Icons, Google Fonts, Midtrans Snap.js.
- **Backend:** Node.js, Express 4, dotenv, midtrans-client.
- **Validasi pesanan:** modul `lib/order-items.js` (CommonJS), dipakai di server.
- **Katalog:** modul UMD `lib/catalog.js` — satu sumber data untuk server (CommonJS) dan browser (`window.RestoCatalog`).
- **Pengembangan:** nodemon.

## Fitur

- Landing page: Home, Tentang Kami, Menu, Menu Bundling, dan Kontak.
- Katalog menu makanan, karbohidrat dan sambal, serta minuman dari satu sumber data (`lib/catalog.js`) yang dirender dinamis ke halaman.
- Modal detail menu dan menu bundling dinamis dengan Bootstrap Modal dan JavaScript.
- Validasi pesanan di `lib/order-items.js`: ID item, jumlah (maksimal 99 per item), dan jumlah baris (maksimal 50) diperiksa di server.
- Keranjang: tambah, kurangi, hapus item, total harga, dan badge jumlah item.
- Pencarian, navigasi hamburger, dan panel keranjang.
- Form checkout (nama, email, telepon) dengan validasi di server.
- Popup pembayaran Midtrans Snap.

## Application Preview

### Desktop

![Home](docs/screenshots/pc-dimension-home.png)
![Menu](docs/screenshots/pc-dimension-menu.png)
![Menu Bundling](docs/screenshots/pc-dimension-menu-bundling.png)
![Cart](docs/screenshots/pc-dimension-cart.png)
![Snap Checkout](docs/screenshots/pc-dimensions-midtrans-snap.png)

### Mobile (375 x 667)

![Home Mobile](docs/screenshots/mobile-dimension-home.png)
![Hamburger Menu Mobile](docs/screenshots/mobile-dimension-sidebar-hamburger-menu.png)
![Menu Mobile](docs/screenshots/mobile-dimension-menu.png)
![Menu Bundling Mobile](docs/screenshots/mobile-dimension-menu-bundling.png)
![Cart Mobile](docs/screenshots/mobile-dimension-cart.png)
![Snap Checkout Mobile](docs/screenshots/mobile-dimension-midtrans-snap.png)

## Struktur Proyek

```text
resto-laut-lestari/
├── index.html            # Struktur halaman dan template Bootstrap
├── css/
│   └── custom.css        # Gaya kustom di atas Bootstrap
├── src/
│   ├── app.js            # Render katalog, keranjang, modal, checkout
│   └── script.js         # Interaksi UI (search, navbar, offcanvas)
├── lib/
│   ├── catalog.js        # Data katalog (UMD: server & browser)
│   └── order-items.js    # Validasi dan perhitungan item pesanan
├── img/
├── docs/screenshots/
├── tests/
├── server.js             # Server Express dan endpoint Midtrans
├── package.json
├── package-lock.json
├── .env.example
├── .env
├── .gitignore
├── .htaccess
└── README.md
```

Catatan perubahan struktur:

- `js/script.js` dipindah ke `src/script.js`.
- `src/catalog.js` dipindah ke `lib/catalog.js`. File ini memakai pola UMD agar bisa dipakai server (`require`) dan browser (`<script src="lib/catalog.js">`, dengan mount `app.use("/lib", express.static(...))` di `server.js`).
- Logika validasi pesanan dipisah ke `lib/order-items.js`.
- Modal, offcanvas keranjang, dan collapse navigasi memakai komponen Bootstrap 5, bukan implementasi manual.

> **Catatan:** `index.html` masih memuat `src/catalog.js` dan `server.js` belum me-mount folder `/lib`. Perbarui keduanya agar browser bisa memuat katalog dari `lib/catalog.js`.

## Konfigurasi Midtrans

Midtrans memiliki dua environment. Pilih salah satu sesuai kebutuhan, lalu sesuaikan `.env` dan URL Snap.js.

### Sandbox (Pengembangan)

1. Masuk ke [dashboard Midtrans](https://dashboard.midtrans.com) dan aktifkan mode **Sandbox**.
2. Buka **Settings > Access Keys**, lalu salin **Server Key** dan **Client Key**.
3. Salin template konfigurasi: `cp .env.example .env`.
4. Isi variabel berikut pada `.env`:

   ```env
   MIDTRANS_IS_PRODUCTION=false
   MIDTRANS_SERVER_KEY=SB-Mid-server-...
   MIDTRANS_CLIENT_KEY=SB-Mid-client-...
   ```

5. Pastikan Snap.js di `index.html` memakai URL Sandbox:
   `https://app.sandbox.midtrans.com/snap/snap.js`
6. Uji pembayaran menggunakan [kartu uji Midtrans](https://docs.midtrans.com/docs/testing-payment-on-sandbox).

### Production

1. Aktifkan environment **Production** pada dashboard Midtrans. Aktivasi memerlukan verifikasi dan persetujuan akun bisnis.
2. Ambil kredensial Production pada **Settings > Access Keys** (tanpa prefix `SB-`).
3. Sesuaikan `.env`:

   ```env
   MIDTRANS_IS_PRODUCTION=true
   MIDTRANS_SERVER_KEY=Mid-server-...
   MIDTRANS_CLIENT_KEY=Mid-client-...
   ```

4. Ganti URL Snap.js di `index.html` menjadi:
   `https://app.midtrans.com/snap/snap.js`
5. Daftarkan dan setujui domain serta URL notifikasi (webhook) pada dashboard Production.
6. Opsional: isi `MIDTRANS_SIGNATURE_SECRET_KEY` untuk verifikasi notifikasi.

### Referensi Variabel

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `PORT` | Tidak | Port server, default `3000`. |
| `MIDTRANS_IS_PRODUCTION` | Ya | `false` untuk Sandbox, `true` untuk Production. |
| `MIDTRANS_SERVER_KEY` | Ya | Hanya digunakan di sisi server; format berbeda per environment. |
| `MIDTRANS_CLIENT_KEY` | Ya | Disuntikkan ke halaman untuk Snap.js; format berbeda per environment. |
| `MIDTRANS_SIGNATURE_SECRET_KEY` | Tidak | Untuk verifikasi webhook. |

> Restart server setelah mengubah `.env` karena konfigurasi dibaca saat startup.

## Menjalankan Aplikasi

Prasyarat: Node.js 18+ dan npm.

```bash
npm install
npm run dev
```

`npm run dev` menjalankan server dengan nodemon, sedangkan `npm start` tanpa nodemon. Buka `http://localhost:3000/`. Langkah `npm install` dapat dilewati jika folder `node_modules` sudah tersedia.

## Keamanan

- Server Key hanya untuk sisi server dan tidak boleh masuk HTML, JavaScript frontend, atau commit.
- Client Key bersifat publik dan memang diperlukan Snap.js.
- `.env` diabaikan Git dan diblokir aksesnya melalui `.htaccess`.
- `gross_amount` dihitung ulang di server dari katalog (`lib/catalog.js`), bukan dari harga yang dikirim browser.
- Item pesanan divalidasi di server melalui `lib/order-items.js`; data hanya dikirim jika terisi.

## Troubleshooting

- **`EADDRINUSE` port 3000:** hentikan proses yang memakai port tersebut, lalu jalankan ulang.
- **`customer_details.email format is invalid`:** kosongkan email atau gunakan format yang valid.
- **`401 Unauthorized`:** pastikan Server Key sesuai dengan `MIDTRANS_IS_PRODUCTION`.
- **`window.snap` tidak terdefinisi:** periksa URL Snap.js dan `MIDTRANS_CLIENT_KEY`.

Untuk memeriksa proses pada port 3000 di Windows:

```powershell
Get-NetTCPConnection -LocalPort 3000 -State Listen | Select-Object LocalAddress, LocalPort, OwningProcess
Stop-Process -Id <PID> -Force
```

## Lisensi

Proyek ini dibuat untuk keperluan pembelajaran dan portofolio.
