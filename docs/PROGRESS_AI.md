# Progress Integrasi AI SIMPUL ↔ n8n

Tanggal: 2026-12-16

## Ringkasan

AI SIMPUL sekarang memakai workflow n8n `GDGOCIPB` (`I4wffv2DlnwuUoxf`) sebagai mesin teks. Workflow sudah di-publish dan aktif. Chat komunitas, ringkasan, rekomendasi, dan draft organisasi memanggil webhook n8n. Workflow hanya menghasilkan teks: tidak ada tool, tidak ada penulisan DB dari AI. Semua perubahan data tetap lewat konfirmasi/publish manual pengguna.

Webhook: `http://localhost:5678/webhook/19feea8c-4bcb-498c-803b-b0ea04d2a579/chat`

## Fitur yang sudah tersambung

| ID | Fitur | Lokasi UI | Endpoint/route | Role |
|---|---|---|---|---|
| AI-1 | Asisten chat Kating | `/communities/:id`, kolom chat | `POST /api/communities/:id/messages` | member komunitas |
| AI-2 | Ringkasan event | `/events/:id` → **Ringkasan event** | `POST /api/ai/summary` | student, organization |
| AI-2 | Ringkasan grup | `/groups/:id` → **Ringkasan grup** | `POST /api/ai/summary` | student, organization |
| AI-2 | Ringkasan komunitas | `/communities/:id` → sidebar **Ringkasan komunitas** | `POST /api/ai/summary` | member komunitas |
| AI-3 | Rekomendasi grup/event | `/party`, `/events` → **Rekomendasi...** | `POST /api/ai/recommendations` | student |
| AI-4 | Draft deskripsi event | `/orgs/:id/manage` → **Draft deskripsi event** | `POST /api/ai/draft` | organization owner |
| AI-4 | Draft pengumuman | `/communities/:id` → sidebar **Draft pengumuman** | `POST /api/ai/draft` | organization + admin komunitas |

AI-4 hanya menghasilkan draft. Tombol **Pakai draft** memindahkan teks ke textarea/kolom chat. Publish tetap dilakukan pengguna lewat alur lama.

## Perubahan kode

Backend:

- `server/src/services/aiAssistant.js` — client webhook n8n, ekstraksi `output`/`text`/`response.text`, error Bahasa Indonesia, `AbortController`, kuota harian in-memory.
- `server/src/config/brand.js` — sumber persona sisi server (`Kating`), mengikuti pola `client/src/config/brand.js`.
- `server/src/routes/ai.js` — endpoint `/api/ai/summary`, `/api/ai/recommendations`, `/api/ai/draft` + role guard.
- `server/src/routes/communities.js` — AI-1. Fakta rule-based dikirim sebagai data ke n8n. Pesan user di-commit sebelum panggilan AI; kalau AI gagal, response `201` dengan `reply:null` dan `aiError`.
- `server/src/app.js` — mount `/api/ai`.
- `server/src/services/audit.test.js` — guard role AI.
- `server/src/services/aiAssistant.test.js` + script `npm run test:ai`.
- `server/package.json` — script `test:ai`.

Frontend:

- `client/src/components/AiFeaturePanel.jsx` — panel AI reusable, loading, result, tombol pakai draft, toast error merah.
- `client/src/styles.css` — `.toast-pill.is-error`, `.ai-panel`, `.ai-panel-result`.
- `client/src/pages/CommunityRoom.jsx`, `EventDetail.jsx`, `GroupDetail.jsx`, `Party.jsx`, `Events.jsx`, `OrgManage.jsx` — pemasangan panel + penyesuaian pesan error AI-1.

Konfigurasi:

- `server/.env` dan `server/.env.example`:
  - `N8N_CHAT_WEBHOOK_URL=http://localhost:5678/webhook/19feea8c-4bcb-498c-803b-b0ea04d2a579/chat`
  - `N8N_AI_TIMEOUT_MS=150000`
  - `N8N_AI_DAILY_LIMIT=50`

n8n:

- Workflow di-publish via `docker exec n8n-local-n8n-1 n8n publish:workflow --id I4wffv2DlnwuUoxf`.
- Container di-restart agar webhook terdaftar.
- Node **When chat message received** sudah `public: true`, mode Embedded Chat.

## Verifikasi

Lolos:

- `cd client && npm run build`
- `cd server && npm run test:audit`
- `cd server && npm run test:chatbot`
- `cd server && npm run test:ai`

End-to-end dengan XAMPP aktif + DB `simpul_db`:

- Login demo `mikail@simpul.test` / `Password123!` → `200`.
- AI-1 `POST /api/communities/1/messages` → `201`, balasan bot tersimpan.
- Jalur error AI-1 (webhook sengaja invalid di server port 4001) → `201`, `reply:null`, `aiError:"Kating belum bisa terhubung. Coba lagi sebentar ya."`. Server uji sudah dimatikan.
- AI-2 event id `1` → `200`; komunitas id `1` → `200`.
- AI-3 student → `200`; organization → `403` `Rekomendasi hanya untuk mahasiswa.`
- AI-4 organization, event description → `200`; announcement → `200`; student → `403` `Draft AI hanya untuk organisasi.`
- Live `ask()` → balasan nyata dari Gemini lewat n8n.

Latensi teramati: 7–118 detik per permintaan (cold start n8n/Gemini paling lama). Timeout diset 150 detik.

## Catatan / belum

- Dua pesan uji AI-1 masih ada di komunitas 1, id `17` dan `19`. Tidak dihapus tanpa izin.
- AI-5 (log aksi AI) belum punya tabel migrasi. Draft aman karena tidak ada publish otomatis, tapi siapa/kapan menyetujui belum tercatat di DB.
- Kuota AI masih in-memory, reset saat server restart. Pindah ke tabel DB jika multi-instance.
- Role dan kepemilikan dicek di backend; UI menyembunyikan panel yang tidak relevan.
- Error webhook ditampilkan lewat toast merah `.toast-pill.is-error` dengan teks Bahasa Indonesia.

## Cara coba cepat

1. Pastikan XAMPP/MySQL jalan dan `npm run dev` di `server/` + `client/`.
2. Login `mikail@simpul.test` / `Password123!`.
3. Buka `/communities/1`, kirim pesan untuk AI-1; klik **Ringkas** di sidebar untuk AI-2; buka `/party` untuk AI-3.
4. Login `hima@simpul.test` / `Password123!`.
5. Buka `/orgs/1/manage` untuk draft deskripsi event; buka `/communities/1` untuk draft pengumuman.
