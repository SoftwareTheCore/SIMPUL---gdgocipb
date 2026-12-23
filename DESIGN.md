# DESIGN

---
name: SIMPUL Bright
colors:
  background: '#ffffff'
  surface: '#ffffff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f5f6f8'
  surface-container: '#eceff4'
  surface-container-high: '#e1e6ee'
  on-surface: '#0b0d12'
  on-surface-variant: '#4a5060'
  text-muted: '#7b8192'
  outline: 'rgba(11, 13, 18, 0.12)'
  outline-variant: 'rgba(11, 13, 18, 0.06)'
  primary: '#2f62eb'
  primary-hover: '#2452c9'
  on-primary: '#ffffff'
  accent: '#5be4ee'
  on-accent: '#0b0d12'
  accent-soft: '#e3fbfd'
  primary-soft: '#eaf1ff'
  primary-fixed: '#d6e3ff'
  ink: '#0b0d12'
  on-ink: '#ffffff'
  hero-scrim: '#14285a'
  highlight: '#ffd23f'
  focus-ring: 'rgba(47, 98, 235, 0.35)'
  secondary: '#12985a'
  on-secondary: '#ffffff'
  secondary-container: '#dcf7e8'
  tertiary: '#b7791f'
  error: '#d92d20'
  on-error: '#ffffff'
  error-container: '#fef3f2'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 64px
    fontWeight: '700'
    lineHeight: 1.0
    letterSpacing: -0.035em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 1.08
    letterSpacing: -0.03em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 26px
    fontWeight: '700'
    lineHeight: 1.15
    letterSpacing: -0.02em
  title-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: -0.01em
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
    letterSpacing: 0em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
    letterSpacing: 0em
  mono-meta:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
    letterSpacing: 0em
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 24px
  xl: 32px
  full: 9999px
spacing:
  scale: [4, 8, 12, 16, 20, 24, 32, 48, 64, 96]
---

## Brand & Style

SIMPUL adalah platform kolaborasi kampus untuk mahasiswa dan organisasi di kampus IPB (Bogor): mengecek fasilitas tempat belajar di Campus Radar, membentuk grup belajar Open Party, chat di komunitas, dan mengelola event kampus dengan check-in QR.

- **Karakter:** segar, percaya diri, dan dekat dengan budaya mahasiswa. Visualnya cerah dengan biru yang tegas dan cyan sebagai kejutan, tetap rapi dan mudah dipindai.
- **Ikuti referensi untuk:** layout section, ritme spasi, tipografi heading besar, bentuk tombol pill, kartu berwarna, FAQ accordion, dan stat card.
- **Ganti dari referensi:** nama kampus, logo, teks promosi, foto, dan angka statistik. Semua konten harus milik SIMPUL dan kampus IPB.
- **Aset brand:**
  - Logo horizontal: `/SIMPUL_bgremover.png` (latar transparan, RGBA; `height: 44–48px` di header, `36px` di footer, `40px` di sidebar terbuka).
  - Di atas permukaan biru atau hitam, pakai versi logo putih (`/SIMPUL_logo_white.png`). Jika belum ada, letakkan logo di dalam pill putih kecil. Jangan letakkan logo dengan latar putih (`/SIMPUL_Logo.jpeg`) di atas warna gelap.
  - Mark kompak (ikon saja): potong dari logo dan simpan sebagai `/SIMPUL_mark.png` (`height: 28px`).
- **Foto:** gunakan foto gedung dan suasana kampus IPB Bogor untuk hero. Pakai foto mahasiswa dan kegiatan kampus untuk section lain. Semua foto harus punya izin pakai atau bersumber dari dokumentasi sendiri.
- **Hindari:** gradasi ungu atau indigo, efek cahaya blur, bayangan tebal berlapis, `animate-ping` atau `animate-pulse` pada badge statis, dan emoji di UI.

## Colors

Latar putih bersih dengan biru royal sebagai warna utama, cyan sebagai aksen segar, dan hitam sebagai pasangan teks serta tombol sekunder. Setiap warna punya peran tetap agar layar tidak terasa ramai.

- **Latar (`#ffffff`) dan permukaan abu tipis (`#f5f6f8`):** untuk halaman dan section selang-seling. Jangan pakai krem atau warna hangat sebagai latar.
- **Primary (`#2f62eb`):** tombol utama (`.btn-primary`), banner CTA penuh (seperti "2027 Admissions"), dan kartu sorotan (seperti kartu testimoni pertama). Teks di atasnya selalu putih (kontras sekitar 5:1). Hover memakai `#2452c9`.
- **Accent cyan (`#5be4ee`):** kartu sorotan, badge aktif, item FAQ yang terbuka, kartu akreditasi, dan highlight stepped transition. Teks di atas cyan selalu hitam (`#0b0d12`), bukan putih.
- **Ink hitam (`#0b0d12`):** tombol sekunder pill (misalnya "Explore Campus Life"), ikon panah di dalam lingkaran, dan heading utama di latar putih.
- **Highlight kuning (`#ffd23f`):** hanya untuk dekorasi kecil seperti garis lengkung atau titik, tidak untuk teks atau tombol.
- **Peran teks:** utama `#0b0d12` (kontras sekitar 19:1), sekunder `#4a5060`, muted `#7b8192` (hanya untuk metadata, bukan teks penting).
- **Semantik:** sukses `#12985a`, peringatan `#b7791f`, error `#d92d20`.

## Typography & Copy

- **Font antarmuka:** `Plus Jakarta Sans` untuk semua teks. Heading memakai `700` dengan letter-spacing rapat (`-0.03em` sampai `-0.035em`). Body `400`, label `500`, title `600`.
- **Monospace:** `JetBrains Mono` untuk koordinat, jumlah, dan metadata, dengan `tabular-nums` pada semua angka.
- **Heading besar:** pecah menjadi dua baris pendek dengan baris kedua boleh berwarna abu muted (`#7b8192`) sebagai penekanan, seperti "are now open!" di referensi.
- **Aturan copy:** sentence case, tanpa headline sapaan (`Selamat datang, ...`), tanpa emoji pada label atau heading. Tanda seru hanya dipakai di judul kampanye, tidak di body.
- **Eyebrow / label section:** pill kecil dengan border tipis (`rounded-full`, `border: 1px solid outline`, teks `label-sm`), diletakkan di atas heading (seperti "OUR PROGRAMS", "STUDENT STORY", "ABOUT US").

## Layout & Sections

Urutan section mengikuti referensi, dengan konten SIMPUL:

1. **Hero:** foto gedung dan suasana kampus IPB Bogor full-bleed, headline besar putih dua baris, tombol pill cyan dengan ikon panah hitam. Pakai overlay gelap tipis agar teks tetap terbaca. Tulisan kecil di pojok kiri bawah dan "Scroll for explore" di kanan bawah.
2. **Banner CTA:** latar `primary` dengan judul dua baris, misalnya "Campus Radar / Grup belajar terbuka", kurva cyan di tengah sebagai dekorasi, foto di sisi kanan, dan tombol pill putih "Learn More".
3. **About:** eyebrow pill di kiri, heading besar di kanan dengan baris terakhir berwarna abu muted.
4. **Stats:** grid empat kartu. Kartu pertama berwarna cyan dengan badge bulat, kartu kedua dan ketiga berlatar abu tipis dengan angka besar `headline-lg`, kartu keempat berisi foto dengan angka besar putih di bawahnya.
5. **Programs (Our Programs):** heading kiri dengan daftar tab pill vertikal (tab aktif berlatar cyan), dan grid foto di kanan.
6. **Testimonial (Student Story):** heading tengah, tiga kartu. Kartu pertama berlatar `primary` dengan teks putih, dua kartu lainnya putih dengan foto mahasiswa di bagian bawah dan tombol panah bulat di pojok kanan bawah.
7. **FAQ:** heading tengah, daftar accordion pill dengan item terbuka berlatar cyan.
8. **CTA akhir:** kartu `primary` lebar dengan heading "Your next chapter" dan foto mahasiswa.

## Components

- **Tombol:** semua tombol berbentuk pill (`rounded-full`), tinggi `44px` untuk tombol standar dan `52px` untuk CTA utama.
  - `.btn-primary`: latar `primary`, teks putih.
  - `.btn-accent`: latar `accent`, teks hitam, dengan ikon panah hitam di dalam lingkaran kecil. Dipakai di hero.
  - `.btn-ink`: latar `ink`, teks putih, dipakai sebagai CTA sekunder ("Explore Campus Life").
  - `.btn-ghost`: latar putih dengan border tipis, dipakai di atas foto.
  - Tombol panah kecil: lingkaran `36px` dengan ikon panah di dalamnya.
- **Kartu:** `rounded-lg` (24px). Kartu sorotan memakai latar `primary` atau `accent`, kartu biasa memakai `surface-container-low` tanpa border tebal.
- **Stat card:** angka besar `headline-lg` dengan label kecil di atasnya (seperti "YEARS OF EXCELLENCE"). Satu kartu boleh berisi foto.
- **Tag kategori:** pill kecil dengan border tipis di bagian bawah kartu (seperti "Business & Management", "Medicine & Health").
- **FAQ:** setiap item pill atau kartu putih dengan border tipis; item yang terbuka berlatar `accent` dengan teks hitam dan deskripsi kecil di bawah pertanyaan.
- **Navigasi:** bar transparan di atas hero, link `label-sm` di tengah, ikon pencarian di kanan, dan tombol CTA pill berwarna `primary` ("Daftar Sekarang").

## Icons & Motion

- **Ikon:** `Material Symbols Outlined` `16px`–`20px`, `wght: 400`, `FILL: 0`. Di dalam lingkaran, gunakan panah diagonal (`north_east`).
- **Easing:** `cubic-bezier(0.22, 1, 0.36, 1)`, durasi `150–250ms` untuk interaksi kecil dan `600–900ms` untuk transisi section.
- **Transisi yang diizinkan:** `color`, `background-color`, `border-color`, `opacity`, dan `transform`. Hindari `transition: all` dan loop tak henti.
- **Stepped transition landing page:** blok tangga berwarna `primary` dan `accent` bergantian, naik bertahap dengan GSAP + ScrollTrigger. Gambar hero tetap di-pin dan teks diberi highlight saat scroll. Hormati `prefers-reduced-motion` dengan menonaktifkan pin dan stagger.
- **Tanpa Three.js.** Visual cukup berupa foto, ilustrasi statis, dan animasi GSAP yang ringan.