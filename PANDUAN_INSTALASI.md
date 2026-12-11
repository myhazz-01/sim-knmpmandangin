# Panduan Instalasi — SIM-KNMP Pulau Mandangin

Aplikasi ini terdiri dari 2 bagian terpisah (arsitektur GAS-PRO-API):

- **backend/** — Google Apps Script sebagai REST API murni (JSON), database di Google Sheets.
- **frontend/** — Aplikasi React + Vite (website publik + dashboard internal), di-deploy ke GitHub Pages / Vercel / Netlify.

Tidak ada iframe, tidak ada `google.script.run`. Komunikasi memakai `fetch()` biasa, sehingga website bisa dihosting di mana saja dan tetap cepat.

---

## BAGIAN 1 — Backend (Google Apps Script)

1. Buka https://script.google.com → **Proyek Baru**.
2. Hapus isi `Code.gs` bawaan, lalu salin seluruh isi `backend/Kode.gs` ke sana (boleh ganti nama file menjadi `Kode`).
3. Klik ikon ⚙️ **Project Settings** → centang **"Show appsscript.json manifest file in editor"**.
4. Buka file `appsscript.json` di editor, ganti seluruh isinya dengan isi `backend/appsscript.json`.
5. **Buat Google OAuth Client ID** (untuk tombol "Login dengan Google"):
   - Buka https://console.cloud.google.com/apis/credentials (pakai project yang sama dengan proyek Apps Script, atau buat baru).
   - **Create Credentials → OAuth client ID → Web application**.
   - **Authorized JavaScript origins**: isi dengan domain frontend Anda nanti (contoh: `https://namauser.github.io` atau domain Vercel Anda). Boleh ditambah belakangan.
   - Salin **Client ID** yang berakhiran `.apps.googleusercontent.com`.
6. Kembali ke proyek Apps Script → ⚙️ **Project Settings** → scroll ke **Script Properties** → **Add script property**:
   - `GOOGLE_CLIENT_ID` = Client ID dari langkah 5.
   - (Opsional, agar akun Master User pertama otomatis dibuat) `SUPER_ADMIN_EMAIL` = email Google Anda sendiri, dan `SUPER_ADMIN_NAME` = nama Anda.
   - **Jangan** mengisi `SPREADSHEET_ID` atau `SESSION_SECRET` secara manual — keduanya dibuat otomatis oleh skrip setup.
7. Di dropdown fungsi (atas kiri area kode), pilih **`setupAppEnvironment`** → klik ▶ **Run**.
   - Google akan meminta izin akses ke Sheets & Drive → klik **Review permissions** → pilih akun Anda → **Advanced** → **Go to (nama proyek) (unsafe)** → **Allow**. (Ini wajar untuk skrip buatan sendiri yang belum diverifikasi Google.)
   - Buka **Execution log** (Ctrl+Enter atau menu Executions) → pastikan muncul `✅ Spreadsheet baru dibuat` dan ringkasan setup.
   - Jika log menunjukkan `⚠️ Belum ada akun SUPER_ADMIN`, jalankan fungsi `tambahSuperAdminPertama` sekali dengan isi email & nama Anda di parameter (klik dropdown fungsi → ketik manual lewat tombol **Run** → `tambahSuperAdminPertama("email@gmail.com","Nama Anda")` via editor, atau set `SUPER_ADMIN_EMAIL` lalu jalankan ulang `setupAppEnvironment`).
   - **Jangan jalankan `setupAppEnvironment` berkali-kali tanpa perlu** — aman diulang (idempoten), tapi tidak perlu.
8. **Deploy → New deployment**:
   - Klik ikon ⚙️ di sebelah "Select type" → pilih **Web app**.
   - Execute as: **Me**.
   - Who has access: **Anyone**.
   - Klik **Deploy** → salin **URL** yang berakhiran `/exec`. Inilah `API_URL` untuk frontend.
9. Setiap kali Anda mengubah `Kode.gs` setelah ini, buka **Deploy → Manage deployments → ✏️ Edit → New version → Deploy** agar perubahan ikut tayang (URL `/exec` tetap sama).

### Catatan keamanan (mengikuti skill `gas-rahasia-script-properties`)
- Seluruh rahasia (`SESSION_SECRET`, dll.) dan ID (`SPREADSHEET_ID`, `GOOGLE_CLIENT_ID`) hanya hidup di **Script Properties** — tidak pernah di kode, tidak pernah dikirim ke frontend, tidak pernah tercatat di log.
- Jangan membagikan spreadsheet database ke orang lain sebagai "editor", dan jangan menambahkan orang lain sebagai editor proyek Apps Script kecuali benar-benar perlu.
- Sesi login berumur 12 jam, ditandatangani HMAC, dan dapat dicabut (logout paksa) saat akun dinonaktifkan.
- Batas 6 akun internal aktif (termasuk Master User) ditegakkan di server, bukan hanya di tampilan.

---

## BAGIAN 2 — Frontend

### 2.1 Isi URL backend

Buka `frontend/src/config.ts`, ganti:

```ts
export const API_URL = 'GANTI_DENGAN_URL_WEB_APP_APPS_SCRIPT';
```

dengan URL `/exec` dari langkah 8 di atas.

### 2.2 Jalankan secara lokal (opsional, untuk uji coba)

```bash
cd frontend
npm install
npm run dev
```

Buka `http://localhost:5173`.

### 2.3 Build untuk produksi

```bash
npm run build
```

Hasilnya ada di folder `frontend/dist/` — inilah yang di-deploy ke hosting pilihan Anda.

### 2.4 Deploy — pilih salah satu

**GitHub Pages**
1. Buat repository baru di GitHub (publik).
2. Push seluruh isi folder `frontend/` (bukan hanya `dist/`) ke repo tersebut.
3. Tambahkan GitHub Action bawaan Vite atau cukup jalankan `npm run build` lalu push folder `dist/` ke branch `gh-pages` (bisa pakai paket `gh-pages`: `npm i -D gh-pages`, tambahkan script `"deploy": "gh-pages -d dist"`, lalu `npm run build && npm run deploy`).
4. Di repo → **Settings → Pages** → Source: branch `gh-pages` (atau folder `/docs` jika Anda memilih pola itu).
5. Tambahkan domain `https://<username>.github.io` ke **Authorized JavaScript origins** pada OAuth Client ID (langkah 5 bagian backend) bila belum.

**Vercel**
```bash
npm i -g vercel
cd frontend
vercel deploy --prod
```
Vercel otomatis mendeteksi Vite. Tambahkan domain yang diberikan Vercel ke **Authorized JavaScript origins**.

**Netlify**
- Drag & drop folder `frontend/dist` ke https://app.netlify.com/drop, atau hubungkan repo Git dengan build command `npm run build` dan publish directory `dist`.

### 2.5 Uji coba

1. Buka URL frontend → halaman publik harus tampil tanpa login.
2. Klik **Login Internal → Login dengan Google** menggunakan email yang didaftarkan sebagai SUPER_ADMIN.
3. Dari dashboard, buka **Master Pengguna** untuk menyetujui/menolak permintaan akses staf lain (maksimal 6 akun aktif termasuk Master User).
4. Coba tambah data di **Operasional / Keuangan / Data SDM**, lalu **Ekspor Excel** dan **Cetak/PDF**.
5. Buka DevTools → tab Network saat submit form → pastikan tidak ada error CORS/preflight (permintaan POST harus langsung sukses, bukan `OPTIONS` yang gagal).

---

## Arsitektur performa yang diterapkan (ringkas)

- Seluruh tabel Google Sheets dibaca sekali lalu disimpan di `CacheService` dengan versi — bukan dibaca ulang setiap permintaan. Setelah data ditulis, versi dinaikkan sehingga pembaca berikutnya otomatis mendapat data terbaru.
- Setiap penulisan memakai satu kunci (`LockService`) pendek dan satu `setValues`/`appendRow`, bukan berulang per baris.
- Sesi login tanpa status tersimpan di server (`stateless HMAC`), sehingga verifikasi token sangat cepat tanpa perlu membaca Sheets setiap permintaan.
- Di frontend, pustaka berat (`recharts` untuk grafik, `xlsx` untuk ekspor Excel) **tidak** ikut dimuat saat halaman pertama kali dibuka — baru diunduh saat dashboard/ekspor benar-benar dipakai. Ini memangkas ukuran muat awal dari ±860 KB menjadi ±186 KB (gzip ±58 KB), sehingga website publik dan halaman login tampil jauh lebih cepat di jaringan lambat maupun di ponsel.
- CSS sudah responsif penuh (mobile, tablet, desktop) dan punya mode cetak (`@media print`) untuk tombol "Cetak / PDF".

## Jika sesuatu tidak berjalan

| Gejala | Kemungkinan penyebab |
|---|---|
| "URL backend belum diatur di frontend/src/config.ts" | `API_URL` di `config.ts` masih placeholder |
| Tombol Google Sign-In tidak muncul | `GOOGLE_CLIENT_ID` belum diisi di Script Properties, atau domain frontend belum ditambahkan ke Authorized JavaScript origins |
| "Email Anda belum terdaftar" | Ajukan akses lewat form di halaman Login, lalu setujui dari akun Master User |
| "Kuota penuh" saat menyetujui akses | Nonaktifkan dulu salah satu dari 6 akun aktif, atau itu memang batas yang disengaja |
| Perubahan kode backend tidak terasa | Lakukan **Deploy → Manage deployments → New version** setelah mengedit `Kode.gs` |
| Data di Sheets diedit manual tapi tidak muncul di app | Jalankan fungsi `bersihkanCache()` sekali dari editor Apps Script |
