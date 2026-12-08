# AquaQuest Frontend (SPA)

Antarmuka web Single Page Application (SPA) untuk **AquaQuest**, platform edukasi biota laut berbasis kuis interaktif dan koleksi kartu yang mendukung **SDG 14: Life Below Water**.  
Repo ini adalah **frontend** (Vue 3 + Vite). Layanan REST API ada di repo pasangan **`aquaquest-backend`**.

- Frontend (produksi): https://aquaquest-frontend.vercel.app
- API Base URL (produksi): `https://aquaquest-backend.hostless.app/api/v1`
- Contoh endpoint publik aktif: https://aquaquest-backend.hostless.app/api/v1/beranda

> Proyek Politeknik Negeri Madiun, TRPL 2A. v2 adalah arsitektur terpisah (SPA + REST API) dari AquaQuest v1 yang berupa monolith Laravel (Blade).

---

## Arsitektur

```
Browser ──► Frontend (Vue 3 SPA, Vercel)
              │  alamat relatif /api/v1/... dan /storage/...
              │  (Vercel meneruskan ke backend via vercel.json; di lokal diteruskan oleh Vite)
              ▼
            Backend (Laravel 12 API, Docker)  ──►  Database (MySQL / TiDB Cloud)
```

Prinsip yang dipakai:

1. **Satu pintu masuk relatif (`/api/v1`).** Seluruh pemanggilan API memakai alamat relatif dan diteruskan melalui _proxy_ Vite (lokal) maupun `vercel.json` (produksi), sehingga bebas masalah CORS dan pergantian host backend cukup diubah di satu konfigurasi.
2. **Kontrak dulu.** Struktur payload, paginasi, dan kode error (`401`, `403`, `404`, `422`, `429`) disepakati di kontrak API sebelum integrasi sehingga frontend dan backend dapat dikembangkan paralel.
3. **Server adalah sumber kebenaran.** Perhitungan skor, XP, level, pembukaan kartu, dan batas waktu kuis sepenuhnya divalidasi di server; frontend menampilkan _countdown_ dan _state_ berdasarkan respons server.
4. **Komponen & _composable_ terstandar.** Logika pengambilan data, paginasi, formulir, dan dialog konfirmasi dipusatkan di `src/composables/` dan `src/components/ui/`.

## Fitur

- **Publik:** beranda (statistik dan sorotan biota), ensiklopedia biota laut (pencarian, filter kategori, paginasi), peta persebaran interaktif berbasis koordinat, artikel materi edukasi, dan peringkat 20 pemain teratas (_leaderboard_).
- **Pemain (login):** registrasi dan login token Sanctum, kuis 5 soal dalam 5 menit (soal teks dan tebak gambar) dengan penghitung waktu mundur, progres XP dan level, koleksi kartu yang terbuka otomatis, dashboard pemain, serta ubah profil dan kata sandi.
- **Admin:** dashboard ringkasan statistik dan aktivitas kuis terkini, serta CRUD **Biota, Edukasi, Soal, dan Kartu** lengkap dengan unggah dan pratinjau gambar.

### Aturan permainan (ringkas)

- 5 soal acak per sesi dengan batas waktu **5 menit** (`deadline_at` dari server).
- XP sesi = total poin soal yang benar. **Hanya sesi pertama yang selesai setiap hari yang menambah XP** (anti-farming); sesi berikutnya tetap dapat dimainkan sebagai latihan.
- `level = floor(total_xp / 100) + 1`.
- Kartu terbuka otomatis saat `total_xp` pemain mencapai `xp_syarat` kartu.

## Teknologi

| Bagian                 | Teknologi                                                                              |
| ---------------------- | -------------------------------------------------------------------------------------- |
| Framework & Build Tool | Vue 3 (`<script setup>` SFC), Vite                                                     |
| Routing                | Vue Router (dengan _navigation guard_ autentikasi dan peran `admin`)                   |
| Styling & UI           | Tailwind CSS, ikon SVG inline                                                          |
| Komunikasi API         | REST JSON + `multipart/form-data` (override `_method=PUT` untuk pembaruan dengan file) |
| Hosting & Proxy        | Vercel (`vercel.json` rewrite & SPA fallback)                                          |
| CI/CD                  | GitHub Actions (otomatis menjalankan `lint` dan `build`)                               |

## Struktur kode

```
src/
  api/                  # Pemanggilan endpoint API (auth, publik, pemain, adminBiota, adminEdukasi, adminSoal, adminKartu, adminDashboard)
  assets/               # Aset statis dan gaya global Tailwind CSS
  components/
    layout/             # Navbar, footer, dan kerangka halaman
    ui/                 # Komponen reusable: StateBlock, PaginationBar, ConfirmDialog, FormField, ImageField
  composables/          # Logika terpakai ulang: useAsyncData, useAdminList, useAdminForm
  pages/
    admin/              # AdminDashboardPage, AdminBiotaPage/Form, AdminEdukasiPage/Form, AdminSoalPage/Form, AdminKartuPage/Form
    auth/               # Halaman login dan registrasi
    pemain/             # Dashboard pemain, kuis, koleksi kartu, profil
    publik/             # Beranda, ensiklopedia & peta biota, edukasi, leaderboard
  router/               # Definisi rute dan route guard (auth & role:admin)
  stores/               # Manajemen state sesi pengguna & autentikasi
public/                 # Favicon dan aset publik statis
vercel.json             # Konfigurasi proxy /api dan /storage ke backend produksi + SPA fallback
vite.config.js          # Konfigurasi Vite dan proxy pengembangan lokal ke localhost:8000
```

## Menjalankan secara lokal

**Prasyarat:** Node.js 20+ dan npm, serta backend `aquaquest-backend` yang sudah berjalan di `http://localhost:8000` (atau arahkan target proxy di `vite.config.js` ke URL API produksi).

```bash
git clone [https://github.com/Bangkitcahyalinuwih/aquaquest-frontend.git](https://github.com/Bangkitcahyalinuwih/aquaquest-frontend.git)
cd aquaquest-frontend
npm install
npm run dev              # http://localhost:5173
```

Secara bawaan, Vite meneruskan permintaan `/api` dan `/storage` ke `http://localhost:8000` sehingga frontend dapat langsung terhubung ke backend lokal tanpa konfigurasi tambahan.

**Akun demo** (dari seeder backend; kata sandi bawaan lokal `password`):

| Peran                    | Email                                                    |
| ------------------------ | -------------------------------------------------------- |
| Admin                    | `admin@aquaquest.test`                                   |
| Pemain demo (XP awal 80) | `demo@aquaquest.test`                                    |
| Pemain contoh            | `pemain1@aquaquest.test` sampai `pemain8@aquaquest.test` |

### Pemeriksaan kode & build produksi

```bash
npm run lint             # Cek gaya kode & potensi bug (ESLint)
npm run build            # Build bundel produksi ke folder dist/
npm run preview          # Pratinjau hasil build produksi secara lokal
```

## Deploy produksi (Vercel)

- **Branch produksi:** `main` (setiap merge ke `main` otomatis memicu build dan deploy di Vercel).
- **Konfigurasi `vercel.json`:**
  - Meneruskan `/api/:path*` ke `https://aquaquest-backend.hostless.app/api/:path*`.
  - Meneruskan `/storage/:path*` ke `https://aquaquest-backend.hostless.app/storage/:path*`.
  - Mengarahkan seluruh rute non-aset ke `/index.html` agar navigasi Vue Router tidak menghasilkan `404` saat halaman di-refresh.

**Checklist sebelum demo / rilis:**

1. Mode _mock_ data dalam keadaan nonaktif (`false`) sehingga seluruh halaman mengambil data langsung dari API.
2. `npm run lint` dan `npm run build` lolos tanpa error.
3. Bangunkan layanan backend gratis dengan membuka `https://aquaquest-backend.hostless.app/up` beberapa menit sebelum demo untuk menghindari _cold start_.

## Keamanan

- **Penegakan hak akses berlapis:** _route guard_ di Vue Router mengatur akses halaman di sisi klien, sementara otorisasi sebenarnya ditegakkan oleh API backend (`auth:sanctum` dan `role:admin`).
- **Penanganan sesi & error:** token Bearer otomatis disertakan pada setiap request terautentikasi; respons `401` membersihkan sesi lokal dan mengarahkan pengguna ke halaman login.
- **Perlindungan XSS:** seluruh konten teks dirender menggunakan interpolasi standar Vue (`{{ ... }}`) tanpa `v-html`, dan unggahan gambar dibatasi format (`JPG`, `PNG`, `WebP`) serta ukuran maksimal `2 MB`.

## Alur kerja Git dan rilis

- **Branch:** `main` (stabil, dirilis ke produksi), `dev` (integrasi), serta branch fitur/perbaikan. Commit mengikuti gaya Conventional Commits (`feat:`, `fix:`, `style:`, `docs:`, `chore:`).
- **CI & Rilis:** setiap Pull Request ke `dev` maupun `main` divalidasi oleh GitHub Actions (`lint` dan `build`). Rilis versi dilakukan melalui PR `dev` ke `main` dan penandaan tag semantik (`v2.0.0`).

## Tim

| Nama                  | Peran                                  |
| --------------------- | -------------------------------------- |
| Bangkit Cahya Linuwih | Backend, repo master, Docker dan CI/CD |
| Aisyah Nur Fadillah   | Backend                                |
| Abdul Aziz Mushthofa  | Frontend                               |
| Silfina Nur Fadilah   | Frontend                               |

Politeknik Negeri Madiun, Teknologi Rekayasa Perangkat Lunak (TRPL) 3A.

## Lisensi

Dibuat untuk keperluan akademik Politeknik Negeri Madiun.
