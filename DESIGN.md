# DESIGN

---
name: SIMPUL Ember
colors:
  background: '#f7f6f4'
  surface: '#f7f6f4'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f1ee'
  surface-container: '#ebe9e5'
  surface-container-high: '#e2dfd9'
  on-surface: '#1c1917'
  on-surface-variant: '#57534e'
  text-muted: '#78716c'
  outline: 'rgba(28, 25, 23, 0.16)'
  outline-variant: 'rgba(28, 25, 23, 0.08)'
  primary: '#c2410c'
  primary-hover: '#9a3412'
  on-primary: '#ffffff'
  accent: '#ea580c'
  primary-soft: '#fff4ed'
  primary-fixed: '#ffe4d1'
  focus-ring: 'rgba(234, 88, 12, 0.22)'
  secondary: '#15803d'
  on-secondary: '#ffffff'
  secondary-container: '#dcfce7'
  tertiary: '#a16207'
  error: '#dc2626'
  on-error: '#ffffff'
  error-container: '#fef2f2'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 52px
    fontWeight: '600'
    lineHeight: 1.06
    letterSpacing: -0.025em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 1.15
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 1.2
    letterSpacing: -0.02em
  title-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: 0em
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: 0em
  mono-meta:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
    letterSpacing: 0em
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 10px
  lg: 12px
  xl: 16px
spacing:
  scale: [4, 8, 12, 16, 20, 24, 32, 48, 64]
---

## Brand & Style

SIMPUL adalah platform kolaborasi kampus untuk mahasiswa dan organisasi (berpusat di ITB): mengecek fasilitas tempat belajar di Campus Radar, membentuk grup belajar Open Party, chat di komunitas, dan mengelola event kampus dengan check-in QR.

- **Karakter:** hangat, energik, dekat dengan budaya mahasiswa, tetap rapi dan tepercaya.
- **Aset brand:**
  - Logo horizontal: `/SIMPUL_bgremover.png` (latar transparan, RGBA; `height: 44–48px` di header dan bar autentikasi, `36px` di footer, `40px` di sidebar terbuka; `mix-blend-mode: multiply` di permukaan terang).
  - Logo dengan latar putih: `/SIMPUL_Logo.jpeg` (dipakai sebagai cadangan untuk materi cetak atau presentasi, jangan dipakai di permukaan berwarna gelap atau krem karena latar putihnya akan terlihat).
  - Mark kompak (ikon saja, untuk sidebar tertutup atau favicon): belum tersedia sebagai file terpisah. Saat ini belum ada aset ini; ikon bisa dipotong dari `SIMPUL_bgremover.png` lalu disimpan sebagai `/SIMPUL_mark.png` (`height: 28px`).
- **Hindari:** gradasi ungu atau indigo, orb cahaya blur, `animate-ping` atau `animate-pulse` pada badge statis, huruf kapital dengan tracking lebar, bobot `700`–`900` pada heading, dan emoji di UI.

## Colors

Basis netral hangat dengan oranye jingga sebagai aksen utama. Oranye dipakai untuk fokus dan elemen non-teks; tombol memakai oranye yang lebih gelap agar label tetap terbaca nyaman.

- **Latar (`#f7f6f4`) dan kartu (`#ffffff`):** permukaan krem tipis, tidak menyilaukan untuk membaca lama.
- **Permukaan naik (`#ebe9e5`) dan garis tipis (`rgba(28, 25, 23, 0.08)`):** elevasi halus dan border 1px.
- **Primary (`#c2410c`):** tombol utama (`.btn-primary`, `.st-cta-primary`, `.lc-submit-btn`, `.rc-submit-btn`) dengan teks putih, kontras sekitar 5,2:1. Hover memakai `#9a3412`.
- **Aksen (`#ea580c`):** garis fokus (`0 0 0 3px rgba(234, 88, 12, 0.22)`), indikator aktif, dan seri chart utama. Tidak dipakai untuk teks kecil.
- **Latar aksen lembut (`#fff4ed`):** badge, highlight, dan state terpilih.
- **Peran teks:** utama `#1c1917` (kontras sekitar 16:1 di latar), sekunder `#57534e`, muted `#78716c`.
- **Semantik:** sukses `#15803d`, peringatan `#a16207`, error `#dc2626`. Peringatan sengaja dibedakan dari oranye aksen.

## Typography & Copy

- **Font antarmuka:** `Plus Jakarta Sans` untuk semua teks, heading maupun body. Bobot `400` untuk body, `500` untuk label, dan `600` untuk heading. Tidak memakai `700` ke atas.
- **Font monospace:** `JetBrains Mono` untuk koordinat, jumlah, dan metadata (`tabular-nums` pada semua angka).
- **Aturan copy:** kalimat sentence case (tanpa `text-transform: uppercase` dengan tracking lebar), tanpa headline sapaan (`Selamat datang, ...`), tanpa tanda seru, dan tanpa emoji pada label atau heading.
- **Panjang baca:** paragraf panjang memakai `body-md` dengan lebar maksimal sekitar 68 karakter, dan tidak memakai oranye.

## Icons & Motion

- **Ikon:** `Material Symbols Outlined` ukuran `16px`–`18px`, `wght: 300`, `FILL: 0`, warna sekunder atau muted.
- **Motion:** satu easing `cubic-bezier(0.22, 1, 0.36, 1)` dengan durasi `120–180ms`. Transisi hanya pada `color`, `background-color`, `border-color`, `opacity`, dan `transform` (tanpa `transition: all`, `hover:scale`, atau loop ping tak henti).