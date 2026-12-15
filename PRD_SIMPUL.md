# PRD SIMPUL — Platform Kolaborasi Mahasiswa dengan Agen AI

*Rebuild dari repo SoftwareTheCore/KOLABORIN---gdgocitb untuk lomba Software Development (gdgoc.ipb). Status: draf v1.*

## 1. Ringkasan

**SIMPUL** (nama final dapat disesuaikan lewat konfigurasi, lihat bagian 14) adalah platform kampus untuk menghubungkan mahasiswa dengan grup belajar, organisasi, event, komunitas, dan tempat belajar melalui peta interaktif. Versi baru mempertahankan seluruh fitur inti dari repo asli, memperbarui UI/UX agar modern, bersih, dan ramah mobile, dan menambahkan **agen AI** yang bisa melakukan aksi nyata di dalam aplikasi dengan kontrol penuh di tangan manusia.

## 2. Masalah dan Pelanggan Utama

- **Pelanggan utama:** mahasiswa, dengan fokus pada mahasiswa baru (semester 1–2) yang belum punya jaringan dan kesulitan menemukan teman belajar atau organisasi.
- **Pelanggan sekunder:** organisasi kemahasiswaan yang ingin mempublikasikan event dan mencari anggota atau peserta.
- **Masalah:** informasi kegiatan kampus tersebar di banyak platform, sulit dicari berdasarkan kebutuhan, dan tidak ada asisten yang membantu mengambil tindakan.
- **Bukti awal (proposal semifinal):** survei 30 mahasiswa, 83% kesulitan mencari teman belajar, dan 100% menggunakan 2 platform atau lebih untuk kegiatan kampus. Survei baru untuk lomba ini perlu dilakukan.

## 3. Tujuan dan Non-Tujuan

**Tujuan**
- Mahasiswa dan organisasi dapat menemukan, membuat, dan mengikuti kegiatan kampus dari satu tempat.
- Agen AI membantu mengerjakan tugas berulang (mencari, merangkum, membuat draft) dan menjalankan aksi setelah disetujui manusia.
- Ekosistem lokal kampus (tempat belajar dan usaha sekitar) terlihat dan mudah ditemukan melalui Campus Radar.

**Non-tujuan (versi ini)**
- Pembayaran dan transaksi uang di dalam aplikasi.
- Aplikasi mobile native (cukup web responsif).
- AI yang bertindak tanpa persetujuan manusia untuk aksi yang mengubah data penting.

## 4. Peran Pengguna

- **Mahasiswa:** mencari dan membuat grup belajar, mengikuti event, berinteraksi di komunitas, mengumpulkan poin.
- **Organisasi (pemilik):** mendaftar, menunggu verifikasi admin, mengelola profil, membuat event dan meeting, mengelola komunitas dan broadcast.
- **Admin platform:** memverifikasi organisasi dan mengelola data platform.

## 5. Fitur Inti (dipertahankan dari repo asli)

1. **Grup belajar:** buat, cari, bergabung, berdiskusi, dan tutup grup.
2. **Campus Radar:** peta lokasi belajar aktif, fasilitas, rating bintang, dan informasi sesuai kebutuhan mahasiswa atau organisasi.
3. **Organisasi:** registrasi, verifikasi admin, pengelolaan profil, meeting, dan kolaborasi.
4. **Event:** publikasi, lamaran mahasiswa, persetujuan, pengecekan kapasitas, tiket QR, dan check-in.
5. **Komunitas:** chat anggota, broadcast, dan aturan balasan otomatis.
6. **Poin dan leaderboard:** penghargaan harian, badge keahlian, dan peringkat mahasiswa.

## 6. Fitur AI (baru)

| ID | Fitur | Deskripsi | Role |
|---|---|---|---|
| AI-1 | Agen asisten kampus (kandidat persona: "Kating", kakak tingkat digital) | Chat yang menjawab pertanyaan kampus dan bisa menjalankan aksi (cari grup, daftar event, buat draft) dengan tombol konfirmasi; berperan seperti kakak tingkat yang membantu mahasiswa baru | Mahasiswa, Organisasi |
| AI-2 | Ringkasan otomatis | Meringkas event, grup, dan komunitas yang panjang menjadi poin penting | Mahasiswa, Organisasi |
| AI-3 | Rekomendasi grup dan event | Saran grup belajar dan event berdasarkan profil, minat, dan jadwal | Mahasiswa |
| AI-4 | Asisten organisasi | Membuat draft deskripsi event dan pengumuman komunitas; wajib disetujui sebelum dipublikasikan | Organisasi |
| AI-5 | Log aksi AI | Setiap aksi agen tercatat (apa, kapan, atas persetujuan siapa) dan bisa dibatalkan jika memungkinkan | Semua |

### Aturan human-in-the-loop

- Agen **tidak pernah** mengubah data penting (mendaftar, mempublikasikan, mengirim broadcast, menutup grup) tanpa konfirmasi eksplisit dari pengguna.
- Setiap usulan aksi ditampilkan dengan ringkasan jelas sebelum dijalankan.
- Pengguna bisa menolak, mengedit, atau membatalkan aksi.
- Batas kewenangan agen per peran dicatat dan dapat diuji.

## 7. Kebutuhan Fungsional

- FR-01: Registrasi dan login dengan JWT dan bcrypt.
- FR-02: Pengguna dapat membuat, mencari, dan bergabung ke grup belajar.
- FR-03: Peta Campus Radar menampilkan lokasi dengan filter dan rating.
- FR-04: Organisasi dapat mendaftar, menunggu verifikasi admin, lalu mengelola profil.
- FR-05: Organisasi dapat membuat event; mahasiswa dapat melamar; organisasi menyetujui; kapasitas dicek otomatis.
- FR-06: Tiket QR dibuat untuk peserta yang disetujui dan dapat dipindai untuk check-in.
- FR-07: Komunitas mendukung chat, broadcast, dan aturan balasan otomatis.
- FR-08: Poin dan badge diberikan sesuai aktivitas; leaderboard menampilkan peringkat.
- FR-09: Agen AI menjalankan fitur AI-1 sampai AI-5 sesuai aturan human-in-the-loop.
- FR-10: Semua aksi AI tercatat di log.

## 8. Kebutuhan Non-Fungsional

- **Responsif dan mobile-first:** semua halaman utama nyaman dipakai di layar kecil.
- **Keamanan:** API key AI hanya di server; password di-hash; akses dibatasi per peran.
- **Kontrol biaya AI:** batas pemakaian (rate limit) per pengguna dan per hari.
- **Ketersediaan demo:** deployment publik dengan data demo dan akun demo siap dicoba juri.
- **Kualitas repo:** README jelas, struktur folder rapi, cara menjalankan lokal terdokumentasi.
- **Bahasa dan nuansa:** antarmuka dan respons AI berbahasa Indonesia dengan gaya akrab khas mahasiswa, tetap sopan dan jelas; kesan tepercaya dijaga lewat desain yang rapi dan konsisten.

## 9. Arsitektur dan Tech Stack

- **Frontend:** React 18, Vite, React Router, Axios, Leaflet.
- **Backend:** Node.js dan Express, dengan layanan terpisah untuk logika AI dan agen.
- **Database:** MySQL 8 atau MariaDB 10.4+ (tabel tambahan untuk log aksi AI dan batas pemakaian).
- **AI:** Claude API (Anthropic) dengan tool use, dipanggil dari server. Gemini API sebagai alternatif bila budget menjadi kendala.
- **Autentikasi:** JWT dan bcrypt.
- **Deployment (rencana):** frontend di Vercel; backend dan MySQL di Railway. Harga dan free tier perlu dicek ulang sebelum dipakai.

## 10. Kesesuaian dengan Kriteria Penilaian

| Kriteria | Bobot | Strategi |
|---|---|---|
| Implementasi agen AI dan kolaborasi manusia | 25% | AI-1, AI-4, AI-5 dengan konfirmasi dan log; video demo menunjukkan alur end-to-end |
| Fungsionalitas dan kualitas teknis | 20% | Semua fitur inti berjalan di deployment; repo rapi; README lengkap |
| Identifikasi masalah dan nilai solusi | 20% | Satu pelanggan utama (mahasiswa baru); bukti dari survei baru |
| Arsitektur dan rekayasa teknis | 15% | Diagram alur AI dan batas kendali manusia; alasan pilihan stack |
| UI/UX dan visual poster | 10% | Gaya modern, bersih, mobile-first; QR di poster menuju demo |
| Potensi dampak dan keberlanjutan | 10% | Target terukur dan roadmap pasca-lomba |

**Narasi ekonomi digital:** Campus Radar menghubungkan mahasiswa dengan tempat belajar dan usaha kecil sekitar kampus, sehingga ekosistem lokal lebih mudah terlihat. Ini dipakai sebagai argumen utama sektor ekonomi digital.

## 11. Metrik Keberhasilan

- Jumlah mahasiswa yang mencoba demo dan menyelesaikan minimal satu alur (cari grup atau daftar event).
- Persentase aksi AI yang disetujui pengguna dibanding yang ditolak.
- Waktu rata-rata dari pencarian sampai bergabung ke grup atau event.
- Uptime deployment selama periode penilaian.

## 12. Roadmap (diurutkan sesuai bobot nilai)

1. **Agen AI dan human-in-the-loop:** AI-1 dengan 2–3 aksi nyata, konfirmasi, dan log (AI-5).
2. **Fungsionalitas inti dan stabilitas:** grup belajar, Campus Radar, organisasi, event, dan check-in berjalan end-to-end.
3. **Masalah dan solusi:** tulis satu masalah, satu pelanggan utama, dan survei singkat.
4. **Arsitektur:** diagram alur AI, batas kendali, dan dokumentasi stack.
5. **UI/UX dan poster:** desain mobile-first, poster, dan QR ke demo.
6. **Dampak dan keberlanjutan:** target terukur dan roadmap pasca-lomba.

Jadwal per minggu ditentukan setelah deadline pengumpulan diketahui.

## 13. Risiko dan Mitigasi

- **Biaya AI membengkak saat juri menguji:** batas pemakaian per hari, cache respons, dan pemantauan saldo.
- **Deployment tidak stabil:** siapkan data demo, uji ulang sebelum deadline, dan simpan cadangan video demo.
- **Ruang lingkup terlalu lebar:** prioritaskan AI dan fitur inti; fitur sekunder boleh disederhanakan.
- **MySQL sulit dihosting:** cek layanan MySQL yang kompatibel lebih awal, sebelum integrasi besar.

## 14. Identitas dan Penamaan

Nama KOLABORIN akan diganti dengan nama yang benar-benar baru (tanpa kaitan dengan nama lama). Nama final belum dipilih.

**Kriteria nama**
- Bahasa bebas, yang penting enak diucapkan.
- Kesan yang ditonjolkan: koneksi dan kolaborasi antar mahasiswa, cerdas dan didukung AI, serta tepercaya dan profesional.
- Terasa dekat dengan budaya mahasiswa (hasil diskusi: nama generik bernuansa teknologi dinilai kurang cocok).

**Kandidat saat ini**
- **Sirkel** (slang dari "circle", lingkaran pertemanan): kandidat nama produk utama.
- **Sebaya** (teman seusia): alternatif yang lebih seimbang antara nuansa mahasiswa dan kesan profesional.
- **Nimbrung**, **Tongkrongan**, **Sekawan**: kandidat cadangan.
- **Kating** (kakak tingkat): kandidat nama persona untuk agen AI, bukan nama produk.

**Catatan**
- Kandidat nama pertama yang dinilai kurang terasa mahasiswa (Simpul, Padu, Gandeng, Jalin, Orbit, Rekat) tidak dilanjutkan.
- Sebelum memutuskan, periksa apakah nama sudah dipakai aplikasi atau merek lain, serta ketersediaan domain dan username media sosial.
- Nama produk dan nama asisten AI sebaiknya disimpan di satu tempat konfigurasi agar mudah diganti.

## 15. Pertanyaan Terbuka

- Nama produk dan nama persona AI mana yang dipilih sebagai final?
- Apakah nama pilihan sudah dicek ketersediaannya (merek, domain, media sosial)?
- Kapan deadline pengumpulan lomba?
- Apakah database MySQL akan dihosting di Railway atau layanan lain?
- Berapa batas biaya AI yang bisa ditoleransi?
- Apakah survei baru bisa dilakukan sebelum deadline?
