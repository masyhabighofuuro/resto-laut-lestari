# Resto Laut Lestari

Website restoran seafood dengan katalog menu, paket bundling, keranjang belanja, dan pembayaran online melalui Midtrans Snap. Proyek ini dibuat sebagai portofolio integrasi payment gateway yang aman antara frontend dan backend.

## Ringkasan

- **Latar belakang:** restoran membutuhkan media pemesanan online sederhana.
- **Masalah:** checkout gagal dengan pesan `"undefined" is not valid JSON`, backend PHP terkendala ekstensi CURL, dan pembuatan token tersebar di dua teknologi.
- **Solusi:** token Midtrans dibuat di backend Node.js/Express, kredensial disimpan di `.env` melalui `dotenv`, dan `gross_amount` dihitung ulang di server.
- **Hasil:** proses checkout berjalan, kunci rahasia tetap di sisi server, dan kode lebih terstruktur.

## Teknologi

- **Frontend:** HTML5, CSS3, JavaScript, Alpine.js, Feather Icons, Google Fonts, Midtrans Snap.js.
- **Backend:** Node.js, Express, dotenv, midtrans-client.
- **Pengembangan:** nodemon.

## Fitur

- Landing page: Home, Tentang Kami, Menu, Menu Bundling, dan Kontak.
- Katalog menu makanan, karbohidrat dan sambal, serta minuman.
- Modal detail menu dan menu bundling dinamis berbasis Alpine.js.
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
├── index.html
├── css/style.css
├── js/script.js
├── src/app.js
├── img/
├── docs/screenshots/
├── server.js
├── package.json
├── package-lock.json
├── .env.example
├── .env
├── .gitignore
├── .htaccess
└── README.md
```

## Konfigurasi Midtrans

1. Masuk ke [dashboard Midtrans](https://dashboard.midtrans.com) dan pilih environment **Sandbox**.
2. Buka **Settings > Access Keys**, lalu salin **Server Key** dan **Client Key**.
3. Salin template konfigurasi: `cp .env.example .env`.
4. Isi variabel berikut pada `.env`:

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `PORT` | Tidak | Port server, default `3000`. |
| `MIDTRANS_IS_PRODUCTION` | Ya | `false` untuk Sandbox, `true` untuk Production. |
| `MIDTRANS_SERVER_KEY` | Ya | Hanya digunakan di sisi server. |
| `MIDTRANS_CLIENT_KEY` | Ya | Disuntikkan ke halaman untuk Snap.js. |
| `MIDTRANS_SIGNATURE_SECRET_KEY` | Tidak | Untuk verifikasi webhook. |

5. Sesuaikan URL Snap.js di `index.html` dengan environment:
   - Sandbox: `https://app.sandbox.midtrans.com/snap/snap.js`
   - Production: `https://app.midtrans.com/snap/snap.js`
6. Uji pembayaran menggunakan [kartu uji Midtrans](https://docs.midtrans.com/docs/testing-payment-on-sandbox).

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
- `gross_amount` dihitung ulang di server; data hanya dikirim jika terisi.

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
