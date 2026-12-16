# SIMPUL

<p align="center">
  <img src="images/SIMPUL_Logo.jpeg" alt="SIMPUL logo" width="220">
</p>

**Bangun koneksi kampus lewat kolaborasi dan inovasi.**

SIMPUL adalah platform web kampus untuk membantu mahasiswa menemukan grup belajar, organisasi, event, komunitas, dan tempat belajar lewat satu aplikasi. SIMPUL juga menyiapkan fondasi asisten AI **Kating** dengan kontrol manusia (*human-in-the-loop*).

> Proyek ini merupakan pengembangan baru dari proyek sebelumnya, dengan fokus produk dan nama baru: **SIMPUL**.

## Ringkasan build saat ini

Versi yang siap dijalankan lokal ini sudah mencakup:

- **Branding SIMPUL penuh** — logo/favicon WebP, warna navy-cobalt, dan font self-host (Plus Jakarta Sans, JetBrains Mono, Material Symbols) sesuai `DESIGN.md`.
- **Landing page** — latar jaringan 3D (Three.js, lazy-load saat idle) dan testimoni marquee CSS, tanpa dependency baru.
- **Auth & role** — login/register, JWT, dan pembagian izin mahasiswa / organisasi / admin yang divalidasi di backend.
- **Fitur inti** — Open Party + QR check-in, Campus Radar, organisasi & event/tiket QR, komunitas chat, poin/leaderboard/badge, panel admin.
- **Kating (AI)** — masih rule-based; arah agen AI dengan konfirmasi manusia (*human-in-the-loop*) tercatat di `AGENTS.md` dan `PRD_SIMPUL.md`.
- **Mobile-first & performa** — perbaikan overflow filter/hamburger di `/party`, podium leaderboard rapi di mobile, dan optimasi font/gambar untuk skor Lighthouse produksi yang tinggi.

Cek cepat bahwa lingkungan sudah benar: jalankan perintah di [Verifikasi](#verifikasi).

## Kenapa SIMPUL

Banyak info kegiatan kampus tersebar di banyak kanal. SIMPUL menyatukannya supaya mahasiswa bisa:
- cari teman belajar yang relevan,
- lihat aktivitas kampus secara real-time,
- ikut event/komunitas lebih cepat,
- tetap punya kendali penuh saat fitur AI membantu.

## Fitur utama

- **Open Party (Grup Belajar):** buat/cari/gabung grup, diskusi, QR check-in, dan riwayat partisipasi.
- **Campus Radar:** peta lokasi belajar/fasilitas, rating bintang, dan info keramaian spot.
- **Organisasi:** registrasi, verifikasi admin, profil, analitik peserta, dan kolaborasi.
- **Event & Tiket QR:** publikasi acara, pendaftaran, persetujuan, kapasitas, tiket, dan check-in QR.
- **Komunitas Chat:** chat anggota, broadcast, dan aturan balasan otomatis.
- **Poin & Leaderboard:** XP aktivitas, badge, dan peringkat.
- **Kating (AI):** saat ini rule-based; arah produk: agen AI dengan konfirmasi manusia sebelum aksi penting.

## Tech stack

| Bagian | Teknologi |
|---|---|
| Frontend | React 18, Vite, React Router, Axios, Leaflet, Three.js, Lenis |
| Backend | Node.js, Express |
| Database | MySQL 8 / MariaDB 10.4+ |
| Auth | JWT + bcrypt |

## Mulai cepat (lokal)

### Prasyarat
- Node.js 18+
- npm 9+
- MySQL 8 / MariaDB 10.4+

### 1) Siapkan database

Buat schema:

```bash
mysql -u root -p < server/db/schema.sql
```

Windows PowerShell (dari root repo):

```powershell
cmd /c "mysql -u root -p < server\db\schema.sql"
```

Jika DB sudah ada dari versi lama, jalankan migrasi berurutan (sekali saja):

```bash
mysql -u root -p simpul_db < server/db/migrations/001_organization_meetings.sql
mysql -u root -p simpul_db < server/db/migrations/002_event_check_ins.sql
mysql -u root -p simpul_db < server/db/migrations/003_campus_radar_and_party_check_ins.sql
mysql -u root -p simpul_db < server/db/migrations/004_profile_and_group_history.sql
```

PowerShell:

```powershell
cmd /c "mysql -u root -p simpul_db < server\db\migrations\001_organization_meetings.sql"
cmd /c "mysql -u root -p simpul_db < server\db\migrations\002_event_check_ins.sql"
cmd /c "mysql -u root -p simpul_db < server\db\migrations\003_campus_radar_and_party_check_ins.sql"
cmd /c "mysql -u root -p simpul_db < server\db\migrations\004_profile_and_group_history.sql"
```

Isi data demo (**mengosongkan tabel DB lokal**):

```bash
cd server
npm install
npm run seed
```

> PERINGATAN: `npm run seed` menghapus isi tabel lalu isi data demo. Jalankan hanya di DB lokal/dev.

Seed tambahan (aman/idempotent, tanpa hapus data lain):

```bash
cd server
npm run seed:campus-radar
npm run seed:live-spot
```

### 2) Jalankan backend

```bash
cd server
Copy-Item .env.example .env   # PowerShell
# cp .env.example .env        # macOS/Linux
npm run dev
```

Isi `DB_PASSWORD` dan ganti `JWT_SECRET` di `server/.env`. Backend: `http://localhost:4000`.

### 3) Jalankan frontend

```bash
cd client
Copy-Item .env.example .env   # PowerShell
# cp .env.example .env        # macOS/Linux
npm install
npm run dev
```

Frontend: `http://localhost:5173`.

## Akun demo

Jalankan `npm run seed` dari folder `server/` dulu (lihat [Mulai cepat](#mulai-cepat-lokal)). Password akun demo mahasiswa dan organisasi: `Password123!`. Akun admin tidak memiliki kredensial demo bersama; buat atau provision akun admin secara terpisah dengan password unik.

| Email | Peran | Catatan |
|---|---|---|
| `mikail@simpul.test` | Mahasiswa | Akun demo utama — STEI, Informatics, 120 poin |
| `farrel@simpul.test` | Mahasiswa | STEI, Information System, 75 poin |
| `raffi@simpul.test` | Mahasiswa | FTI, Industrial Engineering, 50 poin |
| `rani@simpul.test` | Mahasiswa | Peringkat teratas leaderboard, 310 poin |
| `dimas@simpul.test` | Mahasiswa | 260 poin |
| `fajar@simpul.test` | Mahasiswa | 210 poin |
| `sinta@simpul.test` | Mahasiswa | 150 poin |
| `bagas@simpul.test` | Mahasiswa | 90 poin |
| `hima@simpul.test` | Organisasi | Pemilik HMIF (**terverifikasi**) |
| `robotics@simpul.test` | Organisasi | Pemilik Robotics Club (**pending**, untuk demo verifikasi) |

> Email lama berakhiran `@kolaborin.test` sudah tidak dipakai. Semua akun demo sekarang memakai domain `@simpul.test`.

## Struktur repo

```text
client/                 Frontend React + Vite
  src/components/       Komponen UI
  src/pages/            Halaman
  src/config/brand.js   Sumber nama produk/persona (SIMPUL/Kating)
server/                 Backend Express
  src/routes/           Endpoint API
  src/services/         Logic/service (termasuk chatbot rule-based)
  db/schema.sql         Schema DB
  db/migrations/        Migrasi bernomor
  db/seed*.js           Seed data demo
docs/                   Dokumen referensi
PRD_SIMPUL.md           PRD produk
DESIGN.md               Acuan visual UI
```

## Verifikasi

```bash
cd server
npm run test:audit
npm run test:chatbot
```

```bash
cd client
npm run build
```

## Catatan pengembangan

- Jangan hardcode nama produk/persona; gunakan `client/src/config/brand.js`.
- Jangan jalankan seed di database penting.
- Arah fitur AI: aksi penting wajib konfirmasi manusia (human-in-the-loop). Lihat `AGENTS.md` dan `PRD_SIMPUL.md`.