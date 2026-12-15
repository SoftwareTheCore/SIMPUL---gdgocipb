# SIMPUL (KOLABORIN)

<p align="center">
  <img src="images/SIMPUL_bgremover.png" alt="SIMPUL logo" width="220">
</p>

**Bangun Koneksi Kampus Lewat Kolaborasi & Inovasi.**

SIMPUL (pengembangan dari KOLABORIN) adalah platform kampus untuk menghubungkan mahasiswa dengan grup belajar, organisasi, event, komunitas, dan tempat belajar melalui peta interaktif serta asisten AI (**Kating**) dengan kontrol manusia (*human-in-the-loop*).

## Fitur Utama

- **Landing Page & Visual 3D Interaktif:** Pratinjau interaktif Campus Radar, Open Party, dan simulasi *human-in-the-loop* AI Kating dengan latar jaringan simpul 3D berbasis Three.js dan *smooth scroll* global.
- **Grup Belajar (Open Party):** Buat, cari, bergabung, berdiskusi, check-in QR, dan tutup grup.
- **Campus Radar:** Tampilkan lokasi belajar aktif, fasilitas, rating bintang, dan keramaian spot secara *real-time*.
- **Organisasi:** Registrasi, verifikasi admin, pengelolaan profil, analitik peserta, dan kolaborasi.
- **Event & Tiket QR:** Publikasi acara, pendaftaran mahasiswa, persetujuan, kapasitas, dan check-in QR.
- **Chat Hub Komunitas:** Chat anggota, broadcast, dan aturan balasan otomatis.
- **Poin & Leaderboard:** Penghargaan harian, badge keahlian, dan peringkat mahasiswa.

## Teknologi

| Bagian | Teknologi |
|---|---|
| Frontend | React 18, Vite, React Router, Axios, Leaflet, Three.js, Lenis |
| Backend | Node.js, Express |
| Database | MySQL 8 atau MariaDB 10.4+ |
| Autentikasi | JWT dan bcrypt |
| AI | Claude API (Anthropic) dengan *tool use* & *human-in-the-loop* |

## Jalankan Secara Lokal

### Prasyarat

- Node.js 18 atau lebih baru
- npm 9 atau lebih baru
- MySQL 8 atau MariaDB 10.4+

### 1. Siapkan database

Pastikan service MySQL aktif. Buat schema dengan MySQL CLI atau phpMyAdmin:

```bash
mysql -u root -p < server/db/schema.sql
```

Windows PowerShell (jalankan dari root proyek):

```powershell
cmd /c "mysql -u root -p < server\db\schema.sql"
```

Jika database sudah dibuat sebelum fitur meeting organisasi ditambahkan, jalankan migrasi satu kali:

```bash
mysql -u root -p kolaborin < server/db/migrations/001_organization_meetings.sql
```

Windows PowerShell:

```powershell
cmd /c "mysql -u root -p kolaborin < server\db\migrations\001_organization_meetings.sql"
```

Jika database sudah dibuat sebelum tiket QR dan check-in event ditambahkan, jalankan migrasi berikut satu kali:

```bash
mysql -u root -p kolaborin < server/db/migrations/002_event_check_ins.sql
```

Windows PowerShell:

```powershell
cmd /c "mysql -u root -p kolaborin < server\db\migrations\002_event_check_ins.sql"
```

Jika database sudah dibuat sebelum rating Campus Radar dan QR kehadiran Open Party ditambahkan, jalankan migrasi berikut satu kali:

```bash
mysql -u root -p kolaborin < server/db/migrations/003_campus_radar_and_party_check_ins.sql
```

Windows PowerShell:

```powershell
cmd /c "mysql -u root -p kolaborin < server\db\migrations\003_campus_radar_and_party_check_ins.sql"
```

Jika database sudah dibuat sebelum foto profil dan riwayat Open Party ditambahkan, jalankan migrasi berikut satu kali:

```bash
mysql -u root -p kolaborin < server/db/migrations/004_profile_and_group_history.sql
```

Windows PowerShell:

```powershell
cmd /c "mysql -u root -p kolaborin < server\\db\\migrations\\004_profile_and_group_history.sql"
```

Kemudian isi data demo:

```bash
cd server
npm install
npm run seed
```

PERINGATAN: `npm run seed` mengosongkan tabel database sebelum mengisi data demo. Jalankan hanya pada database lokal/dev yang boleh di-reset, bukan database berisi data penting atau production.

Untuk menambahkan 20 lokasi Campus Radar dan rating demo tanpa menghapus data database:

```bash
cd server
npm run seed:campus-radar
```

Perintah ini hanya menambahkan lokasi yang belum ada dan rating demo yang belum tercatat. Lokasi atau rating yang sudah ada tidak ditimpa.

Untuk menambahkan atau memperbarui data demo Live Spot organisasi tanpa menghapus data lain:

```bash
cd server
npm run seed:live-spot
```

Perintah ini idempotent dan menghubungkan dua lokasi Campus Radar ke HMIF, lalu menyiapkan satu meeting, satu event, dan satu pendaftar demo dengan tiket QR. Perintah ini tidak membuat request tempat.

### 2. Jalankan backend

```bash
cd server
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

MacOS atau Linux:

```bash
cp .env.example .env
```

Isi `DB_PASSWORD` dan ganti `JWT_SECRET` dengan secret acak. Jangan gunakan nilai example sebagai secret production.

```bash
npm run dev
```

Backend berjalan di `http://localhost:4000`.

### 3. Jalankan frontend

```bash
cd client
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

MacOS atau Linux:

```bash
cp .env.example .env
npm install
npm run dev
```

Frontend berjalan di `http://localhost:5173`.

## Akun Demo

Password semua akun demo: `Password123!`

| Email | Peran |
|---|---|
| `admin@kolaborin.test` | Admin platform |
| `mikail@kolaborin.test` | Mahasiswa |
| `hima@kolaborin.test` | Pemilik organisasi HMIF terverifikasi |
| `robotics@kolaborin.test` | Pemilik organisasi Robotics pending |
| `farrel@kolaborin.test` | Mahasiswa |
| `raffi@kolaborin.test` | Mahasiswa |

## Struktur Proyek

```text
client/          React and Vite frontend
server/src/      Express routes and services
server/db/       MySQL schema and seed script
images/          Project logo and visual assets
```

## Pengujian

```bash
cd server
npm run test:audit
npm run test:chatbot
```

Frontend dapat diperiksa dengan:

```bash
cd client
npm run build
```
