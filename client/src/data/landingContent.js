import { BRAND } from '../config/brand';

// TODO API: ganti data statis ini dengan endpoint landing/content saat tersedia.
export const LANDING = {
  campus: 'IPB University',
  city: 'Bogor',
  hero: {
    titleLine1: 'Ruang kolaborasi kampus',
    titleLine2: 'untuk mahasiswa IPB.',
    subtitle:
      `${BRAND.name} membantu mahasiswa IPB menemukan spot belajar, membentuk Open Party, ngobrol di komunitas, dan mengelola event kampus dengan check-in QR.`,
    cta: 'Jelajahi Campus Radar',
    meta: 'IPB University • Dramaga & Baranangsiang • Bogor',
    scrollLabel: 'Scroll for explore',
    image: '/images/hero-kampus-ipb.webp',
    imageAlt: 'Suasana kampus IPB University, Bogor',
  },
  banner: {
    titleLine1: 'Campus Radar &',
    titleLine2: 'Open Party terbuka!',
    body:
      'Pantau spot belajar yang nyaman, lalu bentuk grup belajar lintas fakultas di sekitar kampus IPB.',
    cta: 'Pelajari fitur',
    image: '/images/banner-diskusi.webp',
    imageAlt: 'Mahasiswa IPB berdiskusi bersama',
  },
  about: {
    eyebrow: 'Tentang SIMPUL',
    titleLine1: 'Satu tempat untuk',
    titleLine2: 'nyambung di kampus IPB.',
    mutedLine: 'Dari cari tempat sampai ikut kegiatan.',
    body:
      'SIMPUL menyatukan informasi tempat belajar, grup belajar, komunitas, dan event kampus agar mahasiswa IPB lebih mudah berkolaborasi.',
  },
  stats: [
    {
      label: 'Spot terverifikasi IPB',
      value: '[JUMLAH SPOT]',
      note: 'Dramaga & Baranangsiang',
      tone: 'accent',
      icon: 'verified',
    },
    {
      label: 'Grup Open Party aktif',
      value: '[JUMLAH GRUP AKTIF]',
      note: 'Sesi belajar terbuka tiap pekan',
      tone: 'soft',
    },
    {
      label: 'Check-in QR acara',
      value: '[JUMLAH CHECK-IN]',
      note: 'Presensi kegiatan kampus',
      tone: 'soft',
    },
    {
      label: 'Mahasiswa terhubung',
      value: '[JUMLAH MAHASISWA]',
      note: 'Komunitas kampus IPB',
      tone: 'photo',
      image: '/images/stat-mahasiswa.webp',
      imageAlt: 'Mahasiswa IPB di area kampus',
    },
  ],
  features: [
    { id: 'radar', icon: 'radar', title: 'Campus Radar', desc: 'Pantau kursi, colokan, dan suasana spot belajar' },
    { id: 'party', icon: 'groups', title: 'Open Party', desc: 'Grup belajar terbuka lintas fakultas' },
    { id: 'komunitas', icon: 'forum', title: 'Ruang Komunitas', desc: 'Kanal diskusi PPKU, himpunan, UKM' },
    { id: 'event', icon: 'qr_code_scanner', title: 'Event & Check-in QR', desc: 'Tiket digital dan presensi cepat' },
  ],
  radarFilters: ['Semua', 'Tenang', 'Diskusi', 'Ramai'],
  // TODO API: GET /spots?status=
  radarSpots: [
    { id: 's1', name: '[NAMA SPOT 1]', area: '[LOKASI/KAMPUS IPB]', meta: '[FASILITAS]', status: 'Tenang', updated: '[WAKTU UPDATE]' },
    { id: 's2', name: '[NAMA SPOT 2]', area: '[LOKASI/KAMPUS IPB]', meta: '[FASILITAS]', status: 'Tersedia', updated: '[WAKTU UPDATE]' },
    { id: 's3', name: '[NAMA SPOT 3]', area: '[LOKASI/KAMPUS IPB]', meta: '[FASILITAS]', status: 'Ramai', updated: '[WAKTU UPDATE]' },
    { id: 's4', name: '[NAMA SPOT 4]', area: '[LOKASI/KAMPUS IPB]', meta: '[FASILITAS]', status: 'Tenang', updated: '[WAKTU UPDATE]' },
  ],
  // TODO API: GET /groups/open + POST /groups/:id/join + POST /groups
  openParties: [
    { id: 'p1', title: '[NAMA SESI BELAJAR 1]', course: '[MATA KULIAH]', location: '[LOKASI]', time: '[JAM]', current: 0, max: 0, host: '[NAMA HOST]' },
    { id: 'p2', title: '[NAMA SESI BELAJAR 2]', course: '[MATA KULIAH]', location: '[LOKASI]', time: '[JAM]', current: 0, max: 0, host: '[NAMA HOST]' },
    { id: 'p3', title: '[NAMA SESI BELAJAR 3]', course: '[MATA KULIAH]', location: '[LOKASI]', time: '[JAM]', current: 0, max: 0, host: '[NAMA HOST]' },
  ],
  // TODO API: GET /communities/:id/messages + POST /communities/:id/messages
  communityChannels: [
    { id: 'ppku', label: 'PPKU' },
    { id: 'himpunan', label: 'Himpunan' },
    { id: 'ukm', label: 'UKM' },
  ],
  communityMessages: {
    ppku: [
      { id: 'm1', author: '[NAMA MAHASISWA]', role: '[FAKULTAS/ANGKATAN]', text: '[CONTOH PESAN KOMUNITAS PPKU]', time: '[HH.MM]' },
      { id: 'm2', author: '[NAMA MAHASISWA]', role: '[FAKULTAS/ANGKATAN]', text: '[CONTOH BALASAN KOMUNITAS PPKU]', time: '[HH.MM]' },
    ],
    himpunan: [
      { id: 'm3', author: '[NAMA MAHASISWA]', role: '[HIMPUNAN]', text: '[CONTOH PESAN KANAL HIMPUNAN]', time: '[HH.MM]' },
    ],
    ukm: [
      { id: 'm4', author: '[NAMA MAHASISWA]', role: '[UKM]', text: '[CONTOH PESAN KANAL UKM]', time: '[HH.MM]' },
    ],
  },
  // TODO API: GET /events + GET /events/:id/ticket
  events: [
    { id: 'e1', title: '[NAMA EVENT 1]', org: '[NAMA ORGANISASI]', location: '[LOKASI EVENT]', date: '[TANGGAL/WAKTU]', tag: 'Terbuka' },
    { id: 'e2', title: '[NAMA EVENT 2]', org: '[NAMA ORGANISASI]', location: '[LOKASI EVENT]', date: '[TANGGAL/WAKTU]', tag: 'Terbuka' },
  ],
  testimonials: [
    {
      name: '[NAMA MAHASISWA]',
      meta: '[ANGKATAN] • [FAKULTAS]',
      tag: '[PROGRAM STUDI/UKM]',
      quote: '[KUTIPAN TESTIMONI 1: ceritakan pengalaman pakai SIMPUL di IPB.]',
      image: '/images/testimoni-1.webp',
      tone: 'primary',
    },
    {
      name: '[NAMA MAHASISWA]',
      meta: '[ANGKATAN] • [FAKULTAS]',
      tag: '[PROGRAM STUDI/UKM]',
      quote: '[KUTIPAN TESTIMONI 2: ceritakan pengalaman pakai SIMPUL di IPB.]',
      image: '/images/testimoni-2.webp',
      tone: 'white',
    },
    {
      name: '[NAMA MAHASISWA]',
      meta: '[ANGKATAN] • [FAKULTAS]',
      tag: '[PROGRAM STUDI/UKM]',
      quote: '[KUTIPAN TESTIMONI 3: ceritakan pengalaman pakai SIMPUL di IPB.]',
      image: '/images/testimoni-3.webp',
      tone: 'white',
    },
  ],
  faq: [
    {
      q: 'Apakah SIMPUL hanya untuk mahasiswa IPB University?',
      a: 'SIMPUL dirancang untuk mahasiswa dan organisasi kampus IPB University di Bogor. [ISI DETAIL AKSES/JANGKAUAN].',
    },
    {
      q: 'Bagaimana data Campus Radar diperbarui?',
      a: 'Status spot belajar diperbarui dari laporan komunitas dan/atau pengelola lokasi. [ISI MEKANISME UPDATE RESMI].',
    },
    {
      q: 'Apakah saya bisa membuat sesi Open Party?',
      a: 'Bisa. Mahasiswa dapat membuat sesi belajar dengan mata kuliah, lokasi, waktu, dan kuota. [ISI ATURAN/KETENTUAN].',
    },
    {
      q: 'Bagaimana check-in QR event bekerja?',
      a: 'Peserta yang terdaftar mendapat tiket QR, lalu panitia memindai QR untuk mencatat kehadiran. [ISI DETAIL ALUR].',
    },
    {
      q: 'Apakah SIMPUL berbayar?',
      a: '[ISI STATUS BIAYA/AKSES SIMPUL].',
    },
  ],
  cta: {
    eyebrow: 'Untuk sivitas IPB University',
    title: 'Langkah kolaborasi berikutnya',
    body:
      'Masuk untuk mulai memantau Campus Radar, gabung Open Party, dan ikut event kampus IPB dengan lebih mudah.',
    button: 'Mulai jelajah',
    image: '/images/cta-akhir.webp',
    imageAlt: 'Mahasiswa IPB berkolaborasi',
  },
  footer: {
    address: '[ALAMAT/UNIT IPB UNIVERSITY, BOGOR]',
    email: '[EMAIL KONTAK SIMPUL]',
    note: 'Dibuat untuk komunitas kampus IPB University, Bogor.',
  },
};

export const SEARCH_INDEX = [
  ...LANDING.radarSpots.map((s) => ({ type: 'Campus Radar', title: s.name, meta: `${s.area} • ${s.status}`, tab: 'radar' })),
  ...LANDING.openParties.map((p) => ({ type: 'Open Party', title: p.title, meta: `${p.location} • ${p.time}`, tab: 'party' })),
  ...LANDING.events.map((e) => ({ type: 'Event', title: e.title, meta: `${e.location} • ${e.date}`, tab: 'event' })),
];
