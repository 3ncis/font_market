# White Box Security Test Record

**Project:** Marketplace font digital (frontend Vue.js, API Express/MongoDB)  
**Tanggal pemeriksaan:** 1 Desember 2026  
**Scope:** Autentikasi, sesi, unduhan, upload font, IDOR, webhook pembayaran, rate limiting  
**Konteks bisnis:** Buyer, Creator individu WNI atau studio yang beroperasi di Indonesia (tanpa asumsi wajib badan hukum formal), Administrator, dan Payment Gateway. Pembayaran yang dimaksud adalah Midtrans sandbox QRIS MPM Dinamis; tidak melibatkan dana nyata atau split payment.
**Batas lingkungan:** Frontend berada di repository ini. Backend berada di `../backend` (repository terpisah). Tidak ada test suite otomatis yang tercatat pada kedua repository. Tidak ada akun Buyer/Creator/Admin untuk uji end-to-end, koneksi MongoDB yang disiapkan untuk pengujian, atau akses dashboard Midtrans sandbox yang digunakan dalam pemeriksaan ini. Nilai rahasia dari file konfigurasi tidak dicetak maupun dimasukkan ke laporan.

## Ringkasan

- Build frontend dan type-check berhasil setelah alur Google login diubah ke kode sekali pakai. JavaScript backend yang diubah lolos `node --check`.
- Uji mock lokal backend berhasil menunjukkan bahwa Google login menerbitkan kode acak 256-bit, hanya hash SHA-256 yang disimpan, kode memiliki masa berlaku 60 detik, format kode divalidasi, dan penukaran ulang ditolak. Ini bukan uji MongoDB atau Google OAuth nyata.
- Callback Google yang sebelumnya membaca bearer token dari query sekarang membaca kode dari URL fragment, membersihkan URL sebelum menukarkan kode melalui POST, dan halaman menetapkan `Referrer-Policy: no-referrer`. Backend mengonsumsi kode secara atomik menggunakan `findOneAndDelete` dan membatasi masa berlakunya.
- Upload frontend dan backend sekarang membatasi format ke TTF, OTF, dan WOFF. Pemeriksaan menemukan bahwa sebelum perubahan, WOFF2 juga diterima. Validasi isi berkas backend saat ini hanya memeriksa empat byte awal, bukan mem-parsing keseluruhan berkas.
- Order dan font draf terlihat memiliki pembatasan kepemilikan di service. Middleware autentikasi/role juga terpasang pada rute creator/admin. Kontrol ini baru ditinjau dari kode, belum diuji terhadap database/API hidup.
- Temuan sesi: logout frontend hanya menghapus token dari localStorage. Backend tidak menyediakan pencabutan token; bearer token yang sudah disalin masih dapat digunakan sampai masa JWT berakhir (default satu hari).
- Temuan unduhan: rute file font yang ditemukan hanya mengizinkan admin atau creator pemilik file. Tidak ditemukan rute unduhan Buyer yang memeriksa order lunas, maupun rute EULA PDF.
- Temuan integritas pembayaran: service webhook tidak membandingkan nominal notifikasi dengan total order. Implementasi yang ditemukan juga memakai header HMAC dan payload `reference_number/status` khusus; kesesuaiannya dengan notifikasi Midtrans QRIS MPM Dinamis belum terverifikasi.
- Nilai limit yang terpasang: login 10 kegagalan/15 menit, upload 10/jam, webhook 120/menit, dan global 300/15 menit. Limit checkout khusus tidak ditemukan.

## Ringkasan Temuan

| # | Severity | File | Lines | Vulnerability | Confidence |
|---|----------|------|-------|---------------|------------|
| 1 | 🟡 MEDIUM | `src/views/auth/GoogleOAuthCallback.vue` | 13-27 (sebelum perbaikan) | Bearer token Google berada di query URL sebelum dibersihkan; mitigasi diterapkan dengan kode singkat sekali pakai di fragment dan penukaran POST. | 9/10 |
| 2 | 🟡 MEDIUM | `../backend/src/services/payment.service.js` | 76-185 | Sebelum perbaikan, status sukses webhook memicu pemenuhan order tanpa membandingkan nominal. Kini `amount` wajib dan dibandingkan dengan total order; kesesuaian adapter terhadap payload Midtrans tetap perlu diuji manual. | 8/10 |
| 3 | ⚪ LOW | `src/core/auth/authStores.ts`; `../backend/src/middlewares/auth.middleware.js` | `logout`; `authenticate` | Logout hanya menghapus token sisi klien; token yang telah disalin tidak dicabut dan tetap lolos verifikasi sampai kedaluwarsa. | 9/10 |

Temuan #1 dan validasi nominal pada #2 telah diperbaiki. Keselarasan adapter webhook terhadap payload/signature Midtrans tetap menunggu uji manual. Temuan #3 belum diubah: strategi pencabutan sesi perlu keputusan apakah logout hanya mencabut sesi perangkat ini atau seluruh sesi akun.

## Skenario dan Hasil

Status **Menunggu Uji Manual** berarti alur perlu diuji dengan API, akun, atau layanan eksternal nyata; pemeriksaan statis/mock yang disebutkan bukan pengganti pengujian tersebut.

### Autentikasi

#### WB-AUTH-01 — Login dan register lokal berhasil
- **ID Uji:** WB-AUTH-01
- **Aspek Keamanan (RM1):** Autentikasi
- **Lokasi Kode:** `../backend/src/routes/auth.routes.js` (`/register`, `/login`); `../backend/src/services/auth.service.js` (`register`, `login`); `src/core/auth/authStores.ts` (`register`, `login`, `applyAuth`)
- **Jenis Eksekusi:** Dijalankan oleh AI (Sebagian) & Perlu Uji Manual
- **Skenario & Input Uji:** Kredensial Buyer valid; registrasi dengan nama/email/password valid. Ulangi email yang sudah terdaftar.
- **Hasil yang Diharapkan:** Login mengembalikan profil dan token; password salah tidak mengautentikasi; email duplikat ditolak.
- **Hasil Aktual:** `[PERLU UJI MANUAL - akun dan koneksi MongoDB pengujian tidak tersedia]`
- **Status:** Menunggu Uji Manual
- **Bukti Teknis & Catatan:** Service membandingkan password melalui `comparePassword`, menyamarkan email/password salah dengan respons unauthorized yang sama, dan memeriksa email duplikat sebelum membuat pengguna. Jalankan pada database uji dengan akun Buyer khusus, jangan memakai akun produksi.

#### WB-AUTH-02 — Kredensial salah, akun tidak ditemukan, dan input tidak valid
- **ID Uji:** WB-AUTH-02
- **Aspek Keamanan (RM1):** Autentikasi
- **Lokasi Kode:** `../backend/src/validations/index.js` (`auth.register`, `auth.login`); `../backend/src/services/auth.service.js` (`login`); `src/views/auth/login.vue` (`submitLogin`)
- **Jenis Eksekusi:** Dijalankan oleh AI (Sebagian) & Perlu Uji Manual
- **Skenario & Input Uji:** Email tidak terdaftar, password salah, email dengan format buruk, password kosong, serta password register yang tidak memenuhi aturan.
- **Hasil yang Diharapkan:** Input tidak valid ditolak; akun tidak ditemukan dan password salah tidak membocorkan status eksistensi akun.
- **Hasil Aktual:** `[PERLU UJI MANUAL - validasi request memerlukan API berjalan]`
- **Status:** Menunggu Uji Manual
- **Bukti Teknis & Catatan:** Joi membatasi email dan password register (min. 8 karakter, huruf besar/kecil dan angka). Login menggunakan pesan unauthorized generik untuk akun tidak ditemukan dan password salah.

#### WB-AUTH-03 — Google login dan pertukaran kode
- **ID Uji:** WB-AUTH-03
- **Aspek Keamanan (RM1):** Autentikasi
- **Lokasi Kode:** `../backend/src/services/auth.service.js` (`loginWithGoogle`, `issueGoogleLoginCode`, `exchangeGoogleLoginCode`); `../backend/src/models/googleLoginCode.model.js`; `src/views/auth/GoogleOAuthCallback.vue`; `src/core/auth/auth.api.ts`
- **Jenis Eksekusi:** Dijalankan oleh AI (Sebagian) & Perlu Uji Manual
- **Skenario & Input Uji:** Kredensial Google valid/tidak valid; kode pertukaran valid, format salah, tidak dikenal, kedaluwarsa, dan dipakai ulang.
- **Hasil yang Diharapkan:** Hanya kredensial Google terverifikasi diterima; kode 64 digit hex hanya bisa ditukar sekali dalam 60 detik; token akses tidak muncul pada query URL.
- **Hasil Aktual:** Mock lokal lulus untuk kode 256-bit, penyimpanan hash, TTL 60 detik, validasi format, penukaran valid, penolakan replay, dan kode tidak dikenal. `[PERLU UJI MANUAL - Google Identity Services dan MongoDB nyata belum diuji]`
- **Status:** Menunggu Uji Manual
- **Bukti Teknis & Catatan:** Uji mock mengganti Google verifier dan model MongoDB; tidak menghubungi Google. Kode dikonsumsi dengan filter `expires_at > now` melalui `findOneAndDelete`. Uji manual: gunakan client OAuth uji, login, pastikan URL tidak berisi token, lalu coba tukarkan kode yang sama dua kali.

### Manajemen Sesi

#### WB-SESSION-01 — Token valid pada endpoint terproteksi
- **ID Uji:** WB-SESSION-01
- **Aspek Keamanan (RM1):** Manajemen Sesi
- **Lokasi Kode:** `../backend/src/middlewares/auth.middleware.js` (`authenticate`); `src/core/services/jwtService.ts`; `src/core/services/ApiService.ts`
- **Jenis Eksekusi:** Dijalankan oleh AI (Sebagian) & Perlu Uji Manual
- **Skenario & Input Uji:** Login, lalu akses `GET /auth/me` dengan bearer token yang diterbitkan.
- **Hasil yang Diharapkan:** Token valid diterima; profil yang dikembalikan terkait dengan subject token.
- **Hasil Aktual:** `[PERLU UJI MANUAL - tidak ada API dan database uji aktif]`
- **Status:** Menunggu Uji Manual
- **Bukti Teknis & Catatan:** Middleware memverifikasi JWT lalu mencari pengguna berdasarkan `payload.sub`; frontend menyimpan token pada localStorage dan memasang Authorization pada request yang diproteksi.

#### WB-SESSION-02 — Tanpa token, token cacat, atau token kedaluwarsa
- **ID Uji:** WB-SESSION-02
- **Aspek Keamanan (RM1):** Manajemen Sesi
- **Lokasi Kode:** `../backend/src/middlewares/auth.middleware.js` (`authenticate`); `../backend/src/utils/jwt.js`
- **Jenis Eksekusi:** Dijalankan oleh AI (Sebagian) & Perlu Uji Manual
- **Skenario & Input Uji:** Request terproteksi tanpa header, format bukan `Bearer`, token acak, dan JWT lewat masa berlaku.
- **Hasil yang Diharapkan:** Semua request ditolak dengan 401 tanpa data terlindungi.
- **Hasil Aktual:** Pemeriksaan kode menunjukkan cabang penolakan untuk header hilang, token invalid, dan token expired. `[PERLU UJI MANUAL - respons HTTP belum dijalankan]`
- **Status:** Menunggu Uji Manual
- **Bukti Teknis & Catatan:** `verifyAccessToken` membatasi algoritma dan issuer; penanganan exception verifikasi mengembalikan unauthorized.

#### WB-SESSION-03 — Replay token setelah logout
- **ID Uji:** WB-SESSION-03
- **Aspek Keamanan (RM1):** Manajemen Sesi
- **Lokasi Kode:** `src/core/auth/authStores.ts` (`clearAuth`, `logout`); `../backend/src/middlewares/auth.middleware.js` (`authenticate`)
- **Jenis Eksekusi:** Dijalankan oleh AI (Sebagian) & Perlu Uji Manual
- **Skenario & Input Uji:** Salin token sebelum logout, logout melalui UI, lalu kirim token lama ke endpoint terproteksi.
- **Hasil yang Diharapkan:** Token yang dicabut setelah logout ditolak.
- **Hasil Aktual:** Pemeriksaan kode menunjukkan logout hanya menghapus localStorage dan state Pinia; tidak ada pencabutan di server. Token yang masih berlaku tetap dapat lolos pemeriksaan JWT. `[PERLU UJI MANUAL - replay HTTP belum dijalankan]`
- **Status:** Gagal
- **Bukti Teknis & Catatan:** JWT memiliki expiry default satu hari dan middleware tidak memeriksa denylist/session version. Untuk memperbaiki, tentukan apakah logout harus mencabut token perangkat ini atau seluruh sesi akun.

### Otorisasi Akses Unduhan

#### WB-DL-01 — Buyer pemilik order lunas mengunduh font dan EULA
- **ID Uji:** WB-DL-01
- **Aspek Keamanan (RM1):** Otorisasi Akses Unduhan
- **Lokasi Kode:** `../backend/src/routes/font.routes.js`; `../backend/src/services/font.service.js` (`getFamilyFile`); seluruh `../backend/src/routes`
- **Jenis Eksekusi:** Dijalankan oleh AI (Sebagian) & Perlu Uji Manual
- **Skenario & Input Uji:** Buyer pemilik order berstatus lunas meminta berkas font dan EULA PDF; ulangi pada order pending/gagal.
- **Hasil yang Diharapkan:** Hanya pemilik order sukses dapat mengambil font/EULA; status lain ditolak.
- **Hasil Aktual:** Tidak ditemukan route unduhan Buyer berdasarkan order atau route EULA PDF di backend yang diperiksa. Route file yang ada hanya untuk admin/creator. `[PERLU UJI MANUAL - pastikan tidak ada route yang dipasang di deployment terpisah]`
- **Status:** Gagal
- **Bukti Teknis & Catatan:** Route `GET /fonts/:id/families/:index/file` mensyaratkan `authorize('admin', 'creator')`; `getFamilyFile` membatasi creator ke font miliknya. Tidak ditemukan pemeriksaan order lunas untuk Buyer.

#### WB-DL-02 — Creator/admin mengakses file milik pihak lain
- **ID Uji:** WB-DL-02
- **Aspek Keamanan (RM1):** Otorisasi Akses Unduhan
- **Lokasi Kode:** `../backend/src/routes/font.routes.js` (route family file); `../backend/src/services/font.service.js` (`getFamilyFile`)
- **Jenis Eksekusi:** Dijalankan oleh AI (Sebagian) & Perlu Uji Manual
- **Skenario & Input Uji:** Creator A meminta file milik Creator B; Creator B meminta file miliknya sendiri; admin meminta file untuk moderasi.
- **Hasil yang Diharapkan:** Creator lain ditolak; creator pemilik dan admin yang berwenang dapat mengakses file.
- **Hasil Aktual:** Pemeriksaan kode menemukan role admin/creator dan perbandingan `font.user_id` dengan `user.id`; belum diuji terhadap berkas fisik/database.
- **Status:** Menunggu Uji Manual
- **Bukti Teknis & Catatan:** Coba ID font milik akun uji lain dan pastikan respons 403/404 tidak membocorkan isi atau path berkas.

### Validasi Unggahan Berkas Font

#### WB-UPLOAD-01 — Berkas font valid TTF, OTF, dan WOFF
- **ID Uji:** WB-UPLOAD-01
- **Aspek Keamanan (RM1):** Validasi Unggahan Berkas Font
- **Lokasi Kode:** `../backend/src/middlewares/fontUpload.middleware.js`; `../backend/src/services/font.service.js` (`validateFontFile`, `create`); `src/views/CreatorFontsView.vue`
- **Jenis Eksekusi:** Dijalankan oleh AI (Sebagian) & Perlu Uji Manual
- **Skenario & Input Uji:** Unggah masing-masing berkas font TTF, OTF, dan WOFF yang valid sebagai Creator yang disetujui.
- **Hasil yang Diharapkan:** Ketiga format diterima sebagai draft tanpa tampil di katalog publik sebelum disetujui admin.
- **Hasil Aktual:** Kode menetapkan ekstensi TTF/OTF/WOFF dan signature awal yang diharapkan; upload dengan file riil belum dijalankan. WOFF2 yang sebelumnya diterima sudah dikeluarkan dari allowlist frontend/backend.
- **Status:** Menunggu Uji Manual
- **Bukti Teknis & Catatan:** Uji file riil ke storage uji, verifikasi state draft, lalu pastikan file tidak tersedia pada katalog publik sebelum admin menyetujui.

#### WB-UPLOAD-02 — Ekstensi palsu, format terlarang, atau signature salah
- **ID Uji:** WB-UPLOAD-02
- **Aspek Keamanan (RM1):** Validasi Unggahan Berkas Font
- **Lokasi Kode:** `../backend/src/middlewares/fontUpload.middleware.js` (`fileFilter`); `../backend/src/services/font.service.js` (`validateFontFile`)
- **Jenis Eksekusi:** Dijalankan oleh AI (Sebagian) & Perlu Uji Manual
- **Skenario & Input Uji:** File executable/gambar bernama `.ttf`, ekstensi selain TTF/OTF/WOFF, serta font dengan signature empat byte yang salah.
- **Hasil yang Diharapkan:** Upload ditolak dan file sementara dibersihkan.
- **Hasil Aktual:** Pemeriksaan kode menunjukkan ekstensi dibatasi dan empat byte awal diverifikasi. Uji upload nyata dan pembersihan file belum dijalankan.
- **Status:** Menunggu Uji Manual
- **Bukti Teknis & Catatan:** Upload memakai nama penyimpanan acak dan file permissions terbatas. Jalankan request multipart pada storage uji, lalu periksa file invalid tidak tertinggal.

#### WB-UPLOAD-03 — Berkas rusak yang meniru signature valid dan batas ukuran
- **ID Uji:** WB-UPLOAD-03
- **Aspek Keamanan (RM1):** Validasi Unggahan Berkas Font
- **Lokasi Kode:** `../backend/src/middlewares/fontUpload.middleware.js` (`limits`); `../backend/src/services/font.service.js` (`validateFontFile`)
- **Jenis Eksekusi:** Dijalankan oleh AI (Sebagian) & Perlu Uji Manual
- **Skenario & Input Uji:** Berkas hanya berisi empat byte header yang valid tetapi bukan font lengkap; berkas di atas 10 MiB.
- **Hasil yang Diharapkan:** Berkas rusak dan file terlalu besar ditolak.
- **Hasil Aktual:** Batas 10 MiB diterapkan oleh Multer (error `LIMIT_FILE_SIZE` menjadi 413). Pemeriksaan konten hanya membaca empat byte; berkas yang meniru header dapat melewati pemeriksaan awal. Tidak ada parser penuh.
- **Status:** Gagal
- **Bukti Teknis & Catatan:** Uji dengan font parser/validator pada backend sebelum menerima berkas; jangan menganggap pemeriksaan magic bytes sebagai validasi struktur penuh. Uji 10 MiB perlu dilakukan pada API/storage uji.

### Pencegahan IDOR

#### WB-IDOR-01 — Akses order, koleksi, atau data unduhan milik Buyer lain
- **ID Uji:** WB-IDOR-01
- **Aspek Keamanan (RM1):** Pencegahan IDOR
- **Lokasi Kode:** `../backend/src/services/order.service.js` (`getOrderForUser`, `listOrdersForUser`); `../backend/src/services/collection.service.js`; `../backend/src/controllers/order.controller.js`
- **Jenis Eksekusi:** Dijalankan oleh AI (Sebagian) & Perlu Uji Manual
- **Skenario & Input Uji:** Buyer A mengganti ID order atau font pada URL dengan milik Buyer B, termasuk request koleksi dan status pembayaran.
- **Hasil yang Diharapkan:** Data dibatasi ke pengguna pada token; ID milik orang lain menghasilkan 404/403 tanpa membocorkan metadata.
- **Hasil Aktual:** Pemeriksaan kode menemukan query order dengan pasangan `_id` dan `user_id`, serta koleksi menggunakan `user_id` dari token. Request dengan dua akun belum dilakukan.
- **Status:** Menunggu Uji Manual
- **Bukti Teknis & Catatan:** Gunakan dua akun Buyer uji dan bandingkan ID order/koleksi; jangan mengandalkan pengamanan frontend.

#### WB-IDOR-02 — Mengubah atau membaca draf Creator lain
- **ID Uji:** WB-IDOR-02
- **Aspek Keamanan (RM1):** Pencegahan IDOR
- **Lokasi Kode:** `../backend/src/services/font.service.js` (`update`, `submitForReview`, `getFamilyFile`); `../backend/src/routes/font.routes.js`
- **Jenis Eksekusi:** Dijalankan oleh AI (Sebagian) & Perlu Uji Manual
- **Skenario & Input Uji:** Creator A mengganti ID saat mengubah draf, mengirim review, atau mengunduh file Creator B.
- **Hasil yang Diharapkan:** Operasi dibatasi pada draf/file milik Creator peminta.
- **Hasil Aktual:** Query perubahan dan submit memuat `user_id`; file service membandingkan pemilik; uji lintas akun belum dijalankan.
- **Status:** Menunggu Uji Manual
- **Bukti Teknis & Catatan:** Periksa bahwa respons tidak mengungkap apakah ID pihak lain ada (prefer 404 generik).

#### WB-IDOR-03 — Buyer memanggil fungsi khusus Creator/Admin
- **ID Uji:** WB-IDOR-03
- **Aspek Keamanan (RM1):** Pencegahan IDOR
- **Lokasi Kode:** `../backend/src/middlewares/auth.middleware.js` (`authorize`); `../backend/src/routes/font.routes.js`; `../backend/src/routes/admin.routes.js`
- **Jenis Eksekusi:** Dijalankan oleh AI (Sebagian) & Perlu Uji Manual
- **Skenario & Input Uji:** Buyer mencoba create/update font, review queue, approve payment testing, dan pengelolaan pengguna.
- **Hasil yang Diharapkan:** 403 untuk Buyer; hanya Creator/Admin dengan role yang tepat diperbolehkan.
- **Hasil Aktual:** Pemeriksaan kode menemukan middleware role pada route creator/admin. Tidak ada request live.
- **Status:** Menunggu Uji Manual
- **Bukti Teknis & Catatan:** Middleware mengambil role dari database dan mengembalikan forbidden bila tidak cocok. Uji dengan token Buyer, Creator, dan Admin nonproduksi.

### Verifikasi Webhook

#### WB-WH-01 — Signature kosong, salah, atau timestamp di luar toleransi
- **ID Uji:** WB-WH-01
- **Aspek Keamanan (RM1):** Verifikasi Webhook
- **Lokasi Kode:** `../backend/src/middlewares/webhookSignature.middleware.js`; `../backend/src/app.js` (raw body); `../backend/src/routes/webhook.routes.js`
- **Jenis Eksekusi:** Dijalankan oleh AI (Sebagian) & Perlu Uji Manual
- **Skenario & Input Uji:** Tanpa signature, signature salah, body diubah, timestamp lebih dari 5 menit, dan signature valid sesuai format aplikasi.
- **Hasil yang Diharapkan:** Request tidak sah ditolak sebelum mengubah status pembayaran/order.
- **Hasil Aktual:** Pemeriksaan kode menunjukkan signature HMAC dibandingkan dengan `safeEqual`, raw body disimpan, dan timestamp dibatasi 5 menit. Uji endpoint nyata belum dilakukan.
- **Status:** Menunggu Uji Manual
- **Bukti Teknis & Catatan:** Format yang diimplementasikan adalah `X-Webhook-Timestamp` dan `X-Webhook-Signature` atas `timestamp.rawBody`. Pastikan format ini benar-benar adapter gateway yang digunakan; jangan menganggapnya otomatis setara signature native Midtrans.

#### WB-WH-02 — Reference tidak dikenal dan status pending/failed/expired
- **ID Uji:** WB-WH-02
- **Aspek Keamanan (RM1):** Verifikasi Webhook
- **Lokasi Kode:** `../backend/src/validations/index.js` (`payment.webhook`); `../backend/src/services/payment.service.js` (`handleWebhook`)
- **Jenis Eksekusi:** Dijalankan oleh AI (Sebagian) & Perlu Uji Manual
- **Skenario & Input Uji:** Reference tidak ada; status `pending`, `failed`, dan `expired` untuk pembayaran uji yang masih pending.
- **Hasil yang Diharapkan:** Reference tidak dikenal tidak mengubah data; status non-sukses tidak membuat akses download.
- **Hasil Aktual:** Kode mencari pembayaran berdasarkan `reference_number`; reference tidak ada menghasilkan not-found. Pending tidak memenuhi order; expired menjalankan expire path; failed mengubah status gagal dan melepas reservasi. Belum diuji terhadap MongoDB.
- **Status:** Menunggu Uji Manual
- **Bukti Teknis & Catatan:** Pastikan pula tidak ada `FontLibrary` baru pada status pending/failed/expired.

#### WB-WH-03 — Order ID atau nominal tidak cocok
- **ID Uji:** WB-WH-03
- **Aspek Keamanan (RM1):** Verifikasi Webhook
- **Lokasi Kode:** `../backend/src/validations/index.js` (`payment.webhook`); `../backend/src/services/payment.service.js` (`handleWebhook`, `fulfillOrder`)
- **Jenis Eksekusi:** Dijalankan oleh AI (Sebagian) & Perlu Uji Manual
- **Skenario & Input Uji:** Notifikasi signed dengan reference yang benar tetapi order/nominal pembayaran tidak cocok atau nominal di bawah total.
- **Hasil yang Diharapkan:** Ketidakcocokan order dan nominal menolak fulfillment serta tidak memberikan hak unduh.
- **Hasil Aktual:** Mock backend lulus: amount hilang ditolak validasi; amount mismatch ditolak sebelum payment/order update atau fulfillment; amount yang sama dengan order total melanjutkan fulfillment. Webhook signed end-to-end belum diuji.
- **Status:** Menunggu Uji Manual
- **Bukti Teknis & Catatan:** `amount` kini wajib pada schema, lalu service membandingkan amount dalam satuan sen dengan `Order.total` sebelum memproses status atau fulfillment; helper uji admin memberikan total order yang tersimpan. Adapter Midtrans harus memetakan nominal gateway ke `amount`; jalankan uji QRIS sandbox untuk memastikan nilai tersebut benar.

#### WB-WH-04 — Webhook sukses valid dan QRIS MPM Dinamis
- **ID Uji:** WB-WH-04
- **Aspek Keamanan (RM1):** Verifikasi Webhook
- **Lokasi Kode:** `../backend/src/services/payment.service.js` (`handleWebhook`, `fulfillOrder`); `../backend/src/routes/payment.routes.js`; `src/views/auth/PaymentConfirmation.vue`
- **Jenis Eksekusi:** Perlu Uji Manual
- **Skenario & Input Uji:** Buat transaksi QRIS MPM Dinamis di sandbox, selesaikan dengan akun/simulator sandbox, lalu terima notifikasi sukses dan ulangi notifikasi yang sama.
- **Hasil yang Diharapkan:** Transaksi sukses yang diverifikasi memperbarui order/payment sekali dan membuka koleksi; notifikasi duplikat idempotent.
- **Hasil Aktual:** `[PERLU UJI MANUAL - dashboard Midtrans dan kredensial sandbox tidak tersedia]`
- **Status:** Menunggu Uji Manual
- **Bukti Teknis & Catatan:** Source yang tersedia memperlihatkan custom webhook HMAC dan checkout yang mengembalikan payment pending; tidak ditemukan pemanggilan SDK/API Midtrans atau bukti QR dinamis aktual. Validasi end-to-end dan kesesuaian signature harus dijalankan pemilik proyek pada sandbox.

### Rate Limiting

#### WB-RATE-01 — Percobaan login berulang
- **ID Uji:** WB-RATE-01
- **Aspek Keamanan (RM1):** Rate Limiting
- **Lokasi Kode:** `../backend/src/middlewares/rateLimit.middleware.js` (`authLimiter`); `../backend/src/routes/auth.routes.js`
- **Jenis Eksekusi:** Dijalankan oleh AI (Sebagian) & Perlu Uji Manual
- **Skenario & Input Uji:** Kirim lebih dari 10 login gagal dari sumber yang sama dalam 15 menit; ulangi login valid.
- **Hasil yang Diharapkan:** Request gagal berikutnya dibatasi dengan 429; login valid tidak dihitung sebagai kegagalan.
- **Hasil Aktual:** Konfigurasi menetapkan 10 request/15 menit dan `skipSuccessfulRequests: true`; limit belum ditembus lewat HTTP.
- **Status:** Menunggu Uji Manual
- **Bukti Teknis & Catatan:** Verifikasi header rate-limit dan respons 429, lalu ulangi dari IP berbeda. Pastikan perilaku proxy/IP sesuai deployment.

#### WB-RATE-02 — Upload, checkout, dan webhook berulang
- **ID Uji:** WB-RATE-02
- **Aspek Keamanan (RM1):** Rate Limiting
- **Lokasi Kode:** `../backend/src/middlewares/rateLimit.middleware.js`; `../backend/src/routes/font.routes.js`; `../backend/src/routes/payment.routes.js`; `../backend/src/routes/webhook.routes.js`
- **Jenis Eksekusi:** Dijalankan oleh AI (Sebagian) & Perlu Uji Manual
- **Skenario & Input Uji:** Lebih dari 10 upload/jam; request checkout berulang; lebih dari 120 webhook/menit.
- **Hasil yang Diharapkan:** Upload/webhook mendapat 429 setelah batas; checkout tidak menciptakan transaksi duplikat dan memiliki pembatasan abuse yang sesuai.
- **Hasil Aktual:** Upload 10/jam dan webhook 120/menit dikonfigurasi. Checkout hanya tercakup global limiter 300/15 menit; tidak ditemukan limiter checkout khusus. Belum ada request berulang yang dijalankan.
- **Status:** Menunggu Uji Manual
- **Bukti Teknis & Catatan:** Checkout service mengembalikan pembayaran pending yang sudah ada, tetapi ini tidak menggantikan rate limit. Uji dengan beban rendah pada environment uji; jangan mengirim request ke gateway produksi.

## Langkah Uji Manual Lanjutan

1. **Auth/session:** jalankan backend dan MongoDB khusus pengujian; gunakan akun Buyer/Creator/Admin nonproduksi. Uji login lokal dan Google sandbox, token absent/expired, logout lalu replay token lama.
2. **Unduhan:** konfirmasi apakah fitur Buyer download dan EULA PDF memang tersedia di deployment. Jika ya, uji order milik sendiri status lunas, pending, gagal, expired, dan order milik akun lain.
3. **Upload:** uji TTF/OTF/WOFF valid, ekstensi palsu, payload corrupt dengan signature valid, dan ukuran di atas 10 MiB; verifikasi respons dan file cleanup.
4. **IDOR/role:** gunakan dua Buyer dan dua Creator; ganti ID order, collection, draf, dan file. Uji endpoint admin dengan token Buyer/Creator.
5. **Webhook/payment:** gunakan Midtrans sandbox QRIS MPM Dinamis dan konfirmasi kontrak payload/signature yang benar. Uji signature salah, reference/nominal mismatch, pending/failed/expired, success, dan replay.
6. **Rate limit:** uji bertahap pada login/upload/checkout/webhook di environment nonproduksi; catat status HTTP, header limit, IP yang dikenali, dan apakah transaksi/berkas duplikat dibuat.

## Validasi yang Dijalankan

- `npm run build` pada frontend: **Lulus** (vue-tsc dan Vite production build).
- Mock Node.js pada service auth dan payment backend: **Lulus** untuk issuance/hash/TTL/validation/single-use/replay rejection serta amount mismatch ditolak sebelum fulfillment.
- `node --check` pada file JavaScript backend yang diubah: **Lulus**.
- `git diff --check` pada kedua repository: **Lulus**.
- Uji live Google, MongoDB, Midtrans, akun role, upload berkas HTTP, dan rate-limit HTTP: **Belum dijalankan**, mengikuti batasan akses yang dijelaskan pada skenario.
