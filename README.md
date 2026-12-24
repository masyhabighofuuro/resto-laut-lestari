# Resto Laut Lestari

Website restoran seafood dengan katalog menu, paket bundling, keranjang belanja, dan pembayaran online melalui Midtrans Snap. Proyek ini dibuat sebagai portofolio integrasi payment gateway yang aman antara frontend, backend, database, dan webhook notifikasi Midtrans.

## Ringkasan

- **Latar belakang:** restoran membutuhkan media pemesanan online sederhana.
- **Masalah awal:** checkout gagal dengan pesan `"undefined" is not valid JSON`, backend PHP terkendala ekstensi CURL, dan pembuatan token tersebar di dua teknologi.
- **Solusi:** token Midtrans dibuat di backend Node.js/Express, kredensial disimpan di `.env` melalui `dotenv`, `gross_amount` dihitung ulang di server, order disimpan ke PostgreSQL, dan notifikasi pembayaran diverifikasi dengan signature Midtrans.
- **Hasil:** proses checkout, pembayaran Snap, pencatatan order, dan pembaruan status pembayaran otomatis berjalan di Sandbox.

## Status Perkembangan

- [x] Katalog menu dan bundling dirender dinamis dari satu sumber data (`lib/catalog.js`).
- [x] Keranjang belanja, modal detail, pencarian, dan checkout form.
- [x] Token Snap dibuat di backend (`POST /api/place-order`).
- [x] Validasi item dan perhitungan harga di server (`lib/order-items.js`).
- [x] Integrasi PostgreSQL: tabel `orders`, `order_items`, dan `payment_notifications`.
- [x] Webhook Midtrans (`POST /api/midtrans/notification`) untuk memperbarui status order.
- [x] Verifikasi signature webhook SHA512 dengan `MIDTRANS_SIGNATURE_SECRET_KEY`.
- [x] Pemrosesan notifikasi idempoten (`ON CONFLICT DO NOTHING`) dan transisi status atomik.
- [x] Pengujian unit untuk validasi order, mapping status, dan verifikasi signature (`npm test`, 11 tes).
- [x] Integration test endpoint webhook + PostgreSQL dengan schema terisolasi (`npm run test:integration`, 9 skenario).
- [x] Uji end-to-end Sandbox (QRIS) melalui tunnel ngrok: notifikasi `settlement` berhasil mengubah order `pending` → `paid` dan tercatat di `payment_notifications`.
- [ ] Integrasi Production (aktivasi akun bisnis Midtrans) dan finalisasi halaman setelah pembayaran.
- [ ] Umpan balik UI setelah Snap selesai/ditutup (saat ini callback Snap baru `console.log`).

### Pelajaran Operasional Penting

- **Notification URL di dashboard Midtrans harus di-Save**, bukan hanya diisi lalu dites. Tombol **Test notification** bisa mengirim ke isi field, tetapi notifikasi transaksi asli hanya dikirim ke URL yang sudah tersimpan.
- **Sejak 28 Oktober 2026**, Midtrans memisahkan **Server Key** (otorisasi API) dari **Signature Secret Key** (verifikasi `signature_key` notifikasi). Jika Signature Secret Key berbeda dari Server Key, verifikasi wajib memakai Signature Secret Key.
- Tunnel harus tetap jalan (`ngrok http 3000` / `cloudflared tunnel --url http://localhost:3000`) selama transaksi dan pengiriman notifikasi berlangsung.
- Jika order sudah `settlement` di Midtrans tetapi masih `pending` di database, cek riwayat notifikasi di dashboard Midtrans lalu lakukan replay notifikasi manual (lihat bagian **Pengujian & Utilitas**).

## Teknologi

- **Frontend:** HTML5, CSS3, Bootstrap 5.3 (CDN: Modal, Offcanvas, Collapse), JavaScript (vanilla, tanpa framework), Feather Icons, Google Fonts, Midtrans Snap.js.
- **Backend:** Node.js, Express 4, dotenv, midtrans-client.
- **Database:** PostgreSQL 17 dengan driver `pg` (modul `db/pool.js` dan `db/orders.js`).
- **Validasi pesanan:** modul `lib/order-items.js` (CommonJS), dipakai di server.
- **Katalog:** modul UMD `lib/catalog.js` — satu sumber data untuk server (CommonJS) dan browser (`window.RestoCatalog`).
- **Keamanan webhook:** `lib/midtrans-signature.js` (SHA512 + `crypto.timingSafeEqual`) dan `lib/midtrans-status.js` (mapping status).
- **Pengujian:** `node:test` dan `node:assert/strict` (`npm test`).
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
- Pencatatan order, item order, dan notifikasi pembayaran ke PostgreSQL; notifikasi Midtrans diproses idempoten dengan `ON CONFLICT DO NOTHING` dan update status bersyarat yang atomik.

## Alur Pembayaran & Mapping Status

1. Customer checkout → browser mengirim `POST /api/place-order`.
2. Server memvalidasi item dan menghitung `gross_amount` dari katalog.
3. Server menyimpan order berstatus `pending` ke PostgreSQL, lalu meminta token Snap ke Midtrans.
4. Customer membayar melalui popup Snap.
5. Midtrans mengirim `POST /api/midtrans/notification` ke URL notifikasi.
6. Server memverifikasi signature, mencocokkan `order_id` dan nominal, lalu memperbarui status order secara idempoten.

Mapping status Midtrans ke status internal (`orders.status`):

| Status Midtrans | Kondisi | Status internal |
| --- | --- | --- |
| `settlement` | — | `paid` |
| `capture` | `fraud_status=accept` | `paid` |
| `capture` | `fraud_status=challenge` | `pending` |
| `capture` | `fraud_status=deny` | `failed` |
| `pending` | — | `pending` |
| `deny`, `cancel`, `failure` | — | `failed` |
| `expire` | — | `expired` |
| `refund`, `partial_refund` | — | `refunded` |

Transisi hanya boleh maju (mis. `pending` → `paid`, `paid` → `refunded`); notifikasi duplikat atau telat tidak mengubah order lagi.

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
![Snap Checkout Mobile](docs/screenshots/mobile-dimensions-midtrans-snap.png)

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
│   ├── midtrans-signature.js # Verifikasi signature webhook
│   ├── midtrans-status.js    # Mapping dan transisi status pembayaran
│   └── order-items.js    # Validasi dan perhitungan item pesanan
├── db/
│   ├── pool.js           # Pool koneksi PostgreSQL, transaksi, cek koneksi
│   ├── orders.js         # Query order, item order, notifikasi pembayaran
│   └── schema.sql        # Skema tabel orders, order_items, payment_notifications
├── scripts/
│   ├── db-check.js       # Cek koneksi & daftar tabel PostgreSQL
│   ├── order-check.js    # Contoh insert/query order (dev, menulis ke DB)
│   └── send-test-notification.js # Kirim notifikasi tes/manual replay
├── tests/
│   ├── integration/
│   │   └── midtrans-notification.test.js # Integration test webhook + PostgreSQL
│   ├── midtrans-signature.test.js
│   ├── midtrans-status.test.js
│   └── order-items.test.js
├── img/
├── docs/screenshots/
├── server.js             # Server Express dan endpoint Midtrans
├── package.json
├── package-lock.json
├── .env.example
├── .env
├── .gitignore
├── .htaccess
└── README.md
```

Catatan struktur:

- `lib/catalog.js` memakai pola UMD: `require("./lib/catalog.js")` di server dan `<script src="lib/catalog.js">` di browser. `server.js` sudah me-mount route `/lib/catalog.js` dan `index.html` sudah memuat path tersebut.
- `lib/order-items.js` memvalidasi item dan mengambil harga/nama dari katalog (bukan dari request browser).
- `scripts/order-check.js` menulis order dummy ke database — gunakan hanya untuk pengembangan lokal dan bersihkan datanya bila perlu.

## Konfigurasi Midtrans

Midtrans memiliki dua environment. Pilih salah satu sesuai kebutuhan, lalu sesuaikan `.env` dan URL Snap.js.

### Sandbox (Pengembangan)

1. Masuk ke [dashboard Midtrans](https://dashboard.midtrans.com) dan aktifkan mode **Sandbox**.
2. Buka **Settings > Access Keys**, lalu salin **Server Key**, **Client Key**, dan **Signature Secret Key**.
3. Salin template konfigurasi: `cp .env.example .env`.
4. Isi variabel berikut pada `.env`:

   ```env
   PORT=3000
   MIDTRANS_IS_PRODUCTION=false
   MIDTRANS_SERVER_KEY=SB-Mid-server-...
   MIDTRANS_CLIENT_KEY=SB-Mid-client-...
   MIDTRANS_SIGNATURE_SECRET_KEY=SB-Mid-server-...
   DATABASE_URL=postgres://resto_app:password-kuat-anda@localhost:5432/resto_laut_lestari
   ```

5. Pastikan Snap.js di `index.html` memakai URL Sandbox:
   `https://app.sandbox.midtrans.com/snap/snap.js`
6. Uji pembayaran menggunakan [kartu uji Midtrans](https://docs.midtrans.com/docs/testing-payment-on-sandbox) atau QRIS Sandbox.

> **Catatan:** sejak 28 Oktober 2026, `signature_key` notifikasi dihitung dengan **Signature Secret Key**:
> `SHA512(order_id + status_code + gross_amount + SignatureSecretKey)`.
> Jika `MIDTRANS_SIGNATURE_SECRET_KEY` kosong, server memakai `MIDTRANS_SERVER_KEY` sebagai fallback. Isi eksplisit jika Midtrans sudah memisahkan kedua key tersebut.

### Notification URL (Webhook) & Tunnel

Midtrans mengirim notifikasi dari internet ke server, jadi `localhost:3000` tidak bisa dipakai langsung. Buka tunnel ke port 3000:

**Opsi A — ngrok (disarankan, URL stabil di paket Free):**

```bash
ngrok config add-authtoken <AUTHTOKEN_DARI_DASHBOARD>
ngrok http 3000
```

Contoh URL yang muncul: `https://nama-acak.ngrok-free.dev` (dev domain akun; tidak berubah saat agent direstart selama authtoken sama).

**Opsi B — cloudflared quick tunnel (URL berubah tiap restart):**

```bash
cloudflared tunnel --url http://localhost:3000
```

Lalu di Dashboard Midtrans **Sandbox** → **Settings → Payment → Payment Notification URL**, isi URL lengkap:

```text
https://<host-tunnel>/api/midtrans/notification
```

Contoh: `https://nama-acak.ngrok-free.dev/api/midtrans/notification`.

**Wajib klik Save/Simpan.** Setelah itu klik **Test notification URL** untuk memastikan endpoint bisa dijangkau; order tes dari dashboard akan dibalas `200 {"message":"Diabaikan"}` karena `order_id`-nya tidak ada di database (ini normal dan dianggap sukses oleh Midtrans).

### Production

1. Aktifkan environment **Production** pada dashboard Midtrans. Aktivasi memerlukan verifikasi dan persetujuan akun bisnis.
2. Ambil kredensial Production pada **Settings > Access Keys** (tanpa prefix `SB-`), termasuk Signature Secret Key.
3. Sesuaikan `.env`:

   ```env
   MIDTRANS_IS_PRODUCTION=true
   MIDTRANS_SERVER_KEY=Mid-server-...
   MIDTRANS_CLIENT_KEY=Mid-client-...
   MIDTRANS_SIGNATURE_SECRET_KEY=...
   ```

4. Ganti URL Snap.js di `index.html` menjadi:
   `https://app.midtrans.com/snap/snap.js`
5. Daftarkan dan setujui domain serta URL notifikasi (webhook) pada dashboard Production, dengan path `/api/midtrans/notification`.
6. Verifikasi notifikasi webhook memakai `MIDTRANS_SIGNATURE_SECRET_KEY` (SHA512); fallback ke `MIDTRANS_SERVER_KEY` jika kosong.

### Referensi Variabel

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `PORT` | Tidak | Port server, default `3000`. |
| `MIDTRANS_IS_PRODUCTION` | Ya | `false` untuk Sandbox, `true` untuk Production. |
| `MIDTRANS_SERVER_KEY` | Ya | Hanya digunakan di sisi server untuk otorisasi API Midtrans; format berbeda per environment. |
| `MIDTRANS_CLIENT_KEY` | Ya | Disuntikkan ke halaman untuk Snap.js; format berbeda per environment. |
| `MIDTRANS_SIGNATURE_SECRET_KEY` | Tidak | Untuk verifikasi `signature_key` webhook (SHA512); fallback ke `MIDTRANS_SERVER_KEY` jika kosong. |
| `DATABASE_URL` | Ya | Connection string PostgreSQL, mis. `postgres://resto_app:password@localhost:5432/resto_laut_lestari`. |

> Restart server setelah mengubah `.env` karena konfigurasi dibaca saat startup.

## Database (PostgreSQL)

Aplikasi memakai PostgreSQL lokal untuk menyimpan order, item order, dan notifikasi pembayaran.

Tabel utama (`db/schema.sql`):

- `orders`: order Midtrans (`midtrans_order_id` unik), `gross_amount`, status internal (`pending`, `paid`, `failed`, `expired`, `refunded`), data customer.
- `order_items`: snapshot item order (nama, harga satuan, quantity) per `order_id`.
- `payment_notifications`: riwayat payload notifikasi Midtrans dengan `UNIQUE (order_id, transaction_id, transaction_status)` untuk deduplikasi.

Langkah setup:

1. Pastikan service PostgreSQL berjalan (di Windows: service `postgresql-x64-17`).
2. Buat role khusus aplikasi dan database (disarankan bukan superuser `postgres`):

   ```sql
   CREATE ROLE resto_app LOGIN PASSWORD 'password-kuat-anda';
   CREATE DATABASE resto_laut_lestari OWNER resto_app;
   ```

3. Terapkan skema:

   ```bash
   psql -h localhost -U resto_app -d resto_laut_lestari -f db/schema.sql
   ```

   Skema bersifat idempoten sehingga aman dijalankan ulang. Di Windows, jika muncul `'psql' is not recognized`, tambahkan `C:\Program Files\PostgreSQL\17\bin` ke `PATH` user lalu buka terminal baru, atau panggil langsung `& "C:\Program Files\PostgreSQL\17\bin\psql.exe" -h localhost -U resto_app -d resto_laut_lestari -f db/schema.sql`.

4. Isi `DATABASE_URL` di `.env`:

   ```env
   DATABASE_URL=postgres://resto_app:password-kuat-anda@localhost:5432/resto_laut_lestari
   ```

Saat server mulai, log akan menampilkan `Koneksi PostgreSQL OK` bila koneksi berhasil. Pool dan `checkDatabase` ada di `db/pool.js`; fungsi `createOrder`, `markOrderFailed`, `findOrderByMidtransId`, dan `applyNotification` ada di `db/orders.js`.

## Menjalankan Aplikasi

Prasyarat: Node.js 18+, npm, dan PostgreSQL yang sudah dikonfigurasi seperti bagian Database.

```bash
npm install
npm run dev
```

`npm run dev` menjalankan server dengan nodemon, sedangkan `npm start` tanpa nodemon. Buka `http://localhost:3000/`.

Untuk menerima webhook Midtrans, jalankan tunnel di terminal terpisah:

```bash
ngrok http 3000
# atau bila tidak memakai ngrok:
cloudflared tunnel --url http://localhost:3000
```

Langkah `npm install` dapat dilewati jika folder `node_modules` sudah tersedia.

## Pengujian & Utilitas

Jalankan unit test (tanpa database, 11 tes):

```bash
npm test
```

Jalankan integration test endpoint webhook + PostgreSQL (9 skenario):

```bash
npm run test:integration
```

Atau jalankan keduanya sekaligus:

```bash
npm run test:all
```

Integration test (`tests/integration/midtrans-notification.test.js`):

- Menjalankan aplikasi Express langsung di port acak (`app.listen(0)`) dan mengirim request HTTP nyata ke `POST /api/midtrans/notification`.
- Memakai schema PostgreSQL khusus `resto_laut_lestari_integration_test` di database dari `DATABASE_URL` (atau `TEST_DATABASE_URL` bila diisi). Schema dibuat ulang dan dihapus otomatis oleh test, jadi tabel asli di schema `public` tidak tersentuh. Role database perlu izin `CREATE` pada database.
- Skenario yang diuji: `settlement` valid → `paid` + tercatat di `payment_notifications`; notifikasi duplikat (idempoten); signature salah → 401; payload tidak lengkap → 400; nominal tidak cocok → 409; order tidak dikenal → 200 `Diabaikan`; `expire` → `expired`; `refund` setelah `paid` → `refunded`; notifikasi `pending` telat tidak menurunkan status `paid`.
- Tidak memanggil API Midtrans/ngrok; signature dibuat dengan `expectedSignature` dan kunci dummy test.

Script utilitas:

```bash
# Cek koneksi database dan daftar tabel
node scripts/db-check.js

# Contoh insert + query order dummy (menulis ke DB, khusus development)
node scripts/order-check.js

# Kirim notifikasi tes/manual replay ke http://localhost:3000/api/midtrans/notification
node scripts/send-test-notification.js <order_id> [gross_amount] [status] [transaction_id] [--bad]
```

Contoh manual replay order yang sudah `settlement` di Midtrans tetapi masih `pending` di DB:

```powershell
node scripts/send-test-notification.js ORDER-xxxx 228000.00 settlement <transaction_id>
```

Script menandatangani payload dengan `MIDTRANS_SIGNATURE_SECRET_KEY`; gunakan `gross_amount` dan `transaction_id` persis dari respons Midtrans Get Status API. Karena endpoint idempoten, replay aman dilakukan. Opsi `--bad` menghasilkan signature palsu untuk menguji respons 401.

Manual replay berguna jika notifikasi otomatis gagal/tidak terkirim (mis. Notification URL dashboard belum di-Save atau tunnel sempat mati). Notifikasi asli Midtrans tidak bisa di-resend lewat API publik; replay lokal dengan payload bertanda tangan sah adalah cara yang dapat direproduksi.

## Keamanan

- Server Key hanya untuk sisi server dan tidak boleh masuk HTML, JavaScript frontend, atau commit.
- Client Key bersifat publik dan memang diperlukan Snap.js.
- Signature Secret Key hanya disimpan di `.env` server dan dipakai untuk verifikasi webhook SHA512 (dibandingkan dengan `crypto.timingSafeEqual`).
- `.env` diabaikan Git dan diblokir aksesnya melalui `.htaccess`.
- `gross_amount` dihitung ulang di server dari katalog (`lib/catalog.js`), bukan dari harga yang dikirim browser.
- Item pesanan divalidasi di server melalui `lib/order-items.js`; data hanya dikirim jika terisi.
- Endpoint notifikasi memeriksa kelengkapan payload, signature, keberadaan order, kecocokan nominal, lalu memproses perubahan status secara atomik dan idempoten.

## Troubleshooting

- **`EADDRINUSE` port 3000:** hentikan proses yang memakai port tersebut, lalu jalankan ulang.
- **`customer_details.email format is invalid`:** kosongkan email atau gunakan format yang valid.
- **`401 Unauthorized` (Snap/API):** pastikan Server Key sesuai dengan `MIDTRANS_IS_PRODUCTION`.
- **Webhook dibalas `401 {"message":"Signature tidak valid"}`:** pastikan `MIDTRANS_SIGNATURE_SECRET_KEY` sama dengan Signature Secret Key di Dashboard Midtrans (bukan Client Key), lalu restart server. Notifikasi tes Midtrans ditandatangani dengan Signature Secret Key.
- **Order sudah settlement di Midtrans tapi tetap pending di DB:** cek riwayat notifikasi di dashboard (`Settings > Configuration > See History`) dan log request tunnel. Pastikan Notification URL sudah di-**Save** dan tunnel mengarah ke port 3000. Untuk rekonsiliasi, replay notifikasi dengan `scripts/send-test-notification.js`.
- **Notifikasi otomatis tidak masuk padahal Test notification berhasil:** tombol Test bisa memakai isi field yang belum tersimpan; klik **Save** pada Payment Notification URL di Dashboard Sandbox. Pastikan juga tidak ada `X-Override-Notification` pada transaksi.
- **`ERR_NGROK_105` / `does not look like a proper ngrok authtoken`:** authtoken di config ngrok salah/rusak. Salin ulang dari dashboard ngrok lalu jalankan `ngrok config add-authtoken <TOKEN>`.
- **ngrok Free menampilkan halaman peringatan di browser:** hanya berlaku untuk akses browser; request webhook/API POST dari Midtrans tidak terpengaruh.
- **`window.snap` tidak terdefinisi:** periksa URL Snap.js dan `MIDTRANS_CLIENT_KEY`.
- **`password authentication failed for user ...`:** periksa password di `DATABASE_URL` dan pastikan `pg_hba.conf` memakai `scram-sha-256`.
- **`Koneksi PostgreSQL gagal`:** pastikan service PostgreSQL berjalan, database `resto_laut_lestari` ada, dan `db/schema.sql` sudah diterapkan.
- **`'psql' is not recognized`:** `psql` belum ada di `PATH`; tambahkan `C:\Program Files\PostgreSQL\17\bin` ke `PATH` atau jalankan dengan path lengkap.
- **`database ... has a collation version mismatch`:** setelah upgrade PostgreSQL/OS, jalankan `ALTER DATABASE postgres REFRESH COLLATION VERSION;` dan yang sama untuk `template1` sebagai superuser.

Untuk memeriksa proses pada port 3000 di Windows:

```powershell
Get-NetTCPConnection -LocalPort 3000 -State Listen | Select-Object LocalAddress, LocalPort, OwningProcess
Stop-Process -Id <PID> -Force
```

## Lisensi

Proyek ini dibuat untuk keperluan pembelajaran dan portofolio.
