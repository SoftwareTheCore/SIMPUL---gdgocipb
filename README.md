# SIMPUL

<p align="center">
  <img src="images/SIMPUL_Logo.jpeg" alt="SIMPUL logo" width="220">
</p>

<p align="center">
  <strong>Bangun koneksi kampus lewat kolaborasi dan inovasi.</strong><br>
  Platform web terpadu untuk grup belajar, peta keramaian kampus, organisasi, event & tiket QR, komunitas chat, dan asisten AI <strong>Kating</strong>.
</p>

<p align="center">
  <a href="https://simpul-feonly.vercel.app/"><strong>Live Preview (Frontend Overview)</strong></a>
</p>

> **Pratinjau Demo Online:** Tampilan antarmuka dan alur utama SIMPUL dapat langsung dieksplorasi melalui [https://simpul-feonly.vercel.app/](https://simpul-feonly.vercel.app/). Versi ini merupakan deployment *frontend-only* tanpa koneksi backend dan database, sehingga ditujukan untuk memberikan gambaran umum (*overview*) UI/UX dan navigasi aplikasi. Untuk mencoba seluruh fitur secara penuh—termasuk autentikasi, penyimpanan data, WebSocket real-time, dan asisten AI Kating—silakan jalankan secara lokal mengikuti panduan [Menjalankan Secara Lokal](#menjalankan-secara-lokal).

---

## Ringkasan Projek

### Masalah
Informasi kegiatan kampus (grup belajar, event himpunan, spot belajar yang kosong, hingga komunikasi komunitas) tersebar di banyak kanal yang terpisah. Mahasiswa sulit menemukan teman belajar yang relevan atau memantau aktivitas kampus secara real-time.

### Solusi
**SIMPUL** menyatukan ekosistem aktivitas kampus dalam satu aplikasi web *mobile-first* dengan pembagian peran **Mahasiswa**, **Organisasi**, dan **Admin**:

| Pilar Fitur | Yang Bisa Dilakukan |
|---|---|
| **Open Party (Grup Belajar)** | Buat, cari, dan gabung grup belajar dengan diskusi, **QR check-in**, dan riwayat partisipasi |
| **Campus Radar** | Peta interaktif lokasi belajar/fasilitas, rating bintang, dan estimasi keramaian spot |
| **Event & Tiket QR** | Publikasi acara oleh organisasi terverifikasi, pendaftaran, persetujuan, kapasitas, tiket, dan check-in QR |
| **Organisasi & Kolaborasi** | Registrasi organisasi, verifikasi admin, profil, analitik peserta, dan kolaborasi antar organisasi |
| **Komunitas & Direct Message** | Chat anggota komunitas, broadcast, pesan langsung, dan balasan otomatis |
| **Poin, Badge & Leaderboard** | XP aktivitas, badge keahlian, dan papan peringkat (termasuk bulanan) |
| **Asisten AI — Kating** | Integrasi webhook **n8n** (NVIDIA Nemotron `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning`) untuk bantuan teks/draf + fallback *rule-based* (`chatbot.js`) |

> **Prinsip AI (*Human-in-the-Loop*):** Fitur AI di SIMPUL hanya mengembalikan teks/draf dan tidak menulis langsung ke database tanpa konfirmasi manusia.

---

## Arsitektur Singkat

```text
[Client: React 18 + Vite]
   |  HTTP/REST (JWT) + WebSocket (ws)
   v
[Server: Node.js + Express]
   |---> [MySQL 8 / MariaDB 10.4+]
   |---> [Rule-based Chatbot] (server/src/services/chatbot.js)
   |---> [n8n Webhook] ---> [NVIDIA Nemotron LLM] (opsional, untuk Kating AI)
```

| Lapisan | Teknologi |
|---|---|
| **Frontend** | React 18, Vite, React Router, Axios, Leaflet, Three.js (lazy-load), Lenis |
| **Backend** | Node.js, Express, `ws` (WebSocket real-time) |
| **Database** | MySQL 8 / MariaDB 10.4+ |
| **Keamanan & Auth** | JWT + bcrypt, validasi peran di backend |
| **AI & Otomasi** | n8n Webhook + NVIDIA Nemotron (teks-only, batas kuota harian) + fallback *rule-based* |

---

## Alur Demo Cepat (5 Menit)

Setelah menjalankan aplikasi dan `npm run seed`, gunakan akun di bagian [Akun Demo](#akun-demo):

1. **Mahasiswa (`mikail@simpul.test`)**
   - Jelajahi **Beranda**, **Campus Radar** (cek spot & keramaian), dan **Open Party** (gabung/buat grup belajar).
   - Buka **Events** untuk melihat acara mendatang & tiket QR, lalu cek **Leaderboard** & **Chat Hub**.
   - Coba tanya asisten **Kating** (membutuhkan n8n aktif di `N8N_CHAT_WEBHOOK_URL` untuk respons LLM).
2. **Organisasi (`hima@simpul.test`)**
   - Lihat pengelolaan organisasi terverifikasi (HMIF), analitik peserta, dan publikasi event.
3. **Admin (`admin@simpul.test`)**
   - Buka panel admin untuk memoderasi dan memverifikasi organisasi pending (`Robotics Club` dari `robotics@simpul.test`).

---

## Akun Demo

Password semua akun demo: **`Password123!`**

| Email | Peran | Catatan |
|---|---|---|
| `admin@simpul.test` | Admin platform | Moderasi & verifikasi organisasi |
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

---

## Menjalankan Secara Lokal

### Prasyarat
- Node.js 18+
- npm 9+
- MySQL 8 / MariaDB 10.4+
- *(Opsional)* n8n lokal di `http://localhost:5678` jika ingin menguji Kating berbasis LLM

### 1) Siapkan Database

```bash
mysql -u root -p < server/db/schema.sql
```

Windows PowerShell (dari root repo):

```powershell
cmd /c "mysql -u root -p < server\db\schema.sql"
```

Jika menggunakan database dari versi sebelumnya, jalankan migrasi berurutan (sekali saja):

```bash
mysql -u root -p simpul_db < server/db/migrations/001_organization_meetings.sql
mysql -u root -p simpul_db < server/db/migrations/002_event_check_ins.sql
mysql -u root -p simpul_db < server/db/migrations/003_campus_radar_and_party_check_ins.sql
mysql -u root -p simpul_db < server/db/migrations/004_profile_and_group_history.sql
mysql -u root -p simpul_db < server/db/migrations/005_paid_promotions.sql
mysql -u root -p simpul_db < server/db/migrations/006_direct_messages.sql
mysql -u root -p simpul_db < server/db/migrations/007_party_event_deadline_monthly_leaderboard.sql
```

Isi data demo (**hanya untuk DB lokal/dev — menghapus isi tabel terlebih dahulu**):

```bash
cd server
npm install
npm run seed
```

Seed tambahan yang aman (*idempotent*, tanpa menghapus data lain):

```bash
npm run seed:campus-radar
npm run seed:live-spot
```

### 2) Jalankan Backend (`http://localhost:4000`)

```bash
cd server
Copy-Item .env.example .env   # PowerShell
# cp .env.example .env        # macOS/Linux
npm run dev
```

Isi `DB_PASSWORD` dan ganti `JWT_SECRET` di `server/.env`. Variabel opsional untuk AI:
- `N8N_CHAT_WEBHOOK_URL` (default contoh: `http://localhost:5678/webhook/simpul-kating-assistant`)
- `N8N_AI_TIMEOUT_MS`
- `N8N_AI_DAILY_LIMIT`

### 3) Jalankan Frontend (`http://localhost:5173`)

```bash
cd client
Copy-Item .env.example .env   # PowerShell
# cp .env.example .env        # macOS/Linux
npm install
npm run dev
```

---

## Struktur Repositori

```text
client/                 Frontend React 18 + Vite
  src/components/       Komponen UI modular
  src/pages/            Halaman aplikasi (lazy-loaded)
  src/config/brand.js   Sumber tunggal nama produk/persona (SIMPUL / Kating)
server/                 Backend Express + WebSocket
  src/routes/           Endpoint API (/api/*)
  src/services/         Logika bisnis, AI webhook client (aiAssistant.js), chatbot rule-based
  db/schema.sql         Skema dasar database
  db/migrations/        Migrasi bernomor (001–007)
  db/seed*.js           Seed data demo
docs/                   Dokumentasi tambahan & template n8n
DESIGN.md               Panduan sistem desain (Plus Jakarta Sans, palet navy-cobalt)
PRD_SIMPUL.md           Product Requirements Document
```

---

## Verifikasi

Jalankan tes backend dan build frontend:

```bash
cd server
npm run test:audit
npm run test:chatbot
npm run test:ai
```

```bash
cd client
npm run build
```

---

## Catatan Pengembangan

- Gunakan `client/src/config/brand.js` sebagai sumber tunggal nama produk dan persona AI.
- Jangan menjalankan `npm run seed` pada database penting.
- Jangan mengubah file migrasi lama; tambahkan file migrasi bernomor baru di `server/db/migrations/`.
- Seluruh aksi penting berbasis AI dirancang tetap membutuhkan konfirmasi manusia (*human-in-the-loop*).
