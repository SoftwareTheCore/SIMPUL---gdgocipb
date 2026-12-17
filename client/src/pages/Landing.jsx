import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BRAND } from '../config/brand';
import Logo from '../components/Logo';
import TestimonialMarquee from '../components/TestimonialMarquee';
import api from '../api';
import { RuixenGradientFooter } from '../components/RuixenGradientFooter';
import './Landing.css';

const DEMO_SPOTS = [
  {
    name: 'Perpustakaan Pusat',
    meta: 'Lantai 2 • 40 kursi • Stopkontak & Wi-Fi kampus',
    category: 'Tenang',
    status: 'Tenang',
    tone: 'ok',
  },
  {
    name: 'Ruang Diskusi Common Room',
    meta: 'Gedung Kuliah Bersama • 12 kursi • Whiteboard',
    category: 'Diskusi',
    status: 'Tersedia',
    tone: 'info',
  },
  {
    name: 'Kafe & Plaza Mahasiswa',
    meta: 'Area Terbuka • 24 kursi • Colokan terbatas',
    category: 'Diskusi',
    status: 'Ramai',
    tone: 'info',
  },
];

const DEMO_PARTIES = [
  {
    name: 'Belajar Bareng Kalkulus II',
    meta: 'Perpustakaan Pusat • 3/5 anggota • Mulai 15.30',
    status: 'Terbuka',
    tone: 'ok',
  },
  {
    name: 'Tim Lomba UI/UX & AI Kampus',
    meta: 'Ruang Diskusi • 2/4 anggota • Cari Frontend',
    status: '2 Slot Lagi',
    tone: 'info',
  },
];

const BENTO_FEATURES = [
  {
    icon: 'radar',
    title: 'Campus Radar Real-Time',
    description:
      'Pantau tingkat keramaian spot belajar, ketersediaan colokan, dan ruang diskusi langsung di peta interaktif kampus.',
    tag: 'Peta Interaktif • Live Spot',
    span2: true,
  },
  {
    icon: 'verified_user',
    title: `Asisten AI ${BRAND.aiPersona} (Human-in-the-Loop)`,
    description:
      'Agen AI mengusulkan pendaftaran grup, event, atau draft pengumuman dengan status pending. Semua aksi baru berjalan setelah kamu setujui.',
    tag: 'Konfirmasi Manusia • Audit Log',
    accent: true,
  },
  {
    icon: 'groups',
    title: 'Open Party & Grup Belajar',
    description:
      'Bentuk atau gabung sesi belajar mendadak dan tim proyek sesuai mata kuliah, minat, dan jadwal kosongmu.',
    tag: 'Matchmaking Mahasiswa',
  },
  {
    icon: 'forum',
    title: 'Chat Hub Komunitas',
    description:
      'Terhubung dengan forum angkatan, UKM, dan komunitas belajar tanpa informasi tenggelam di grup chat acak.',
    tag: 'Diskusi Terstruktur',
  },
  {
    icon: 'qr_code_scanner',
    title: 'Event Kampus & Tiket QR',
    description:
      'Temukan seminar, workshop, dan kompetisi terbaru lengkap dengan pendaftaran cepat serta check-in tiket QR.',
    tag: 'Ticketing Terintegrasi',
  },
  {
    icon: 'insights',
    title: 'Workspace Organisasi',
    description:
      'Kelola profil organisasi, pantau analitik peserta, dan buat draft publikasi event dengan persetujuan pengurus.',
    tag: 'Khusus Pengurus UKM/Ormawa',
    span2: true,
  },
];

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Daftar Akun Kampus',
    desc: 'Buat akun mahasiswa atau organisasi dan lengkapi minat serta program studimu.',
  },
  {
    num: '02',
    title: 'Pantau Campus Radar',
    desc: 'Lihat spot belajar paling kondusif, event aktif, dan Open Party di sekitar kampus.',
  },
  {
    num: '03',
    title: `Tanya Asisten ${BRAND.aiPersona}`,
    desc: `Minta rekomendasi grup atau event. ${BRAND.aiPersona} menyiapkan usulan aksi berstatus pending.`,
  },
  {
    num: '04',
    title: 'Setujui & Berkolaborasi',
    desc: 'Konfirmasi usulan dengan satu klik, lalu langsung belajar atau aktif di organisasi.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Nadia Kusuma',
    role: 'Mahasiswa Ilmu Komputer • Angkatan 2024',
    quote:
      'Sebagai mahasiswa baru, Campus Radar dan Open Party bantu banget cari tempat nugas tenang sekaligus teman belajar lintas kelas.',
    profile:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop',
  },
  {
    name: 'Raka Pratama',
    role: 'Pengurus Divisi Acara • UKM Riset',
    quote:
      `Draft pengumuman dan jadwal event jadi lebih cepat lewat ${BRAND.aiPersona}, tapi tetap aman karena tidak pernah dipublikasikan tanpa persetujuan kami.`,
    profile:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=64&h=64&fit=crop',
  },
  {
    name: 'Salsa Aurelia',
    role: 'Mahasiswa Agribisnis • Angkatan 2025',
    quote:
      'Semua info event kampus, tiket QR, dan chat komunitas terkumpul rapi. Tampilannya ringan dan gampang dipakai dari HP.',
    profile:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop',
  },
];

export default function Landing() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [footerEmail, setFooterEmail] = useState('');
  const [activeTab, setActiveTab] = useState('radar');
  const [spotFilter, setSpotFilter] = useState('Semua');
  const [hitlState, setHitlState] = useState('pending');
  const [ThreeBackground, setThreeBackground] = useState(null);
  const [featuredEvents, setFeaturedEvents] = useState([]);

  useEffect(() => {
    api.get('/events/featured')
      .then((res) => setFeaturedEvents(res.data))
      .catch(() => setFeaturedEvents([]));
  }, []);

  useEffect(() => {
    let active = true;
    let idleId = 0;
    let timeoutId = 0;
    const load = () => import('../components/SimpulThreeCanvas').then(({ default: Component }) => {
      if (active) setThreeBackground(() => Component);
    });

    if ('requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(load, { timeout: 3000 });
    } else {
      timeoutId = window.setTimeout(load, 1200);
    }

    return () => {
      active = false;
      if (idleId) window.cancelIdleCallback(idleId);
      if (timeoutId) window.clearTimeout(timeoutId);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const handleFooterJoin = (e) => {
    e.preventDefault();
    const q = footerEmail.trim() ? `?email=${encodeURIComponent(footerEmail.trim())}` : '';
    navigate(`/register${q}`);
  };

  const visibleSpots =
    spotFilter === 'Semua'
      ? DEMO_SPOTS
      : DEMO_SPOTS.filter((spot) => spot.category === spotFilter);

  return (
    <div className="lp-page" id="beranda">
      {ThreeBackground ? <ThreeBackground /> : null}
      {/* ==================== FLOATING PILL HEADER (header-2) ==================== */}
      <header
        className={`lp-header${scrolled && !mobileMenuOpen ? ' is-scrolled' : ''}${mobileMenuOpen ? ' is-open' : ''}`}
      >
        <nav className="lp-nav" aria-label="Navigasi Utama">
          <Link className="lp-brand" to="/">
            <Logo height={44} />
          </Link>

          <div className="lp-nav-links">
            <a className="lp-nav-link" href="#fitur">Fitur</a>
            <a className="lp-nav-link" href="#alur">Cara Kerja</a>
            <a className="lp-nav-link" href="#testimoni">Testimoni</a>
          </div>

          <div className="lp-nav-actions">
            <Link className="lp-btn lp-btn-secondary" to="/login">Masuk</Link>
            <Link className="lp-btn lp-btn-primary" to="/register">Daftar Gratis</Link>
          </div>

          <button
            type="button"
            className="lp-menu-btn"
            aria-label="Buka menu navigasi"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </nav>

        {mobileMenuOpen && (
          <div className="lp-mobile-drawer">
            <div className="lp-mobile-drawer-links">
              <a href="#fitur" onClick={() => setMobileMenuOpen(false)}>Fitur</a>
              <a href="#alur" onClick={() => setMobileMenuOpen(false)}>Cara Kerja</a>
              <a href="#testimoni" onClick={() => setMobileMenuOpen(false)}>Testimoni</a>
            </div>
            <div className="lp-mobile-drawer-actions">
              <Link
                className="lp-btn lp-btn-secondary"
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
              >
                Masuk
              </Link>
              <Link
                className="lp-btn lp-btn-primary"
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
              >
                Daftar Gratis
              </Link>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* ==================== HERO + INTERACTIVE DEMO ==================== */}
        <section className="lp-hero">
          <div className="lp-container lp-hero-grid">
            <div>
              <h1 className="lp-hero-title">
                Temukan sirkel belajar, event, &amp; spot kampus dalam <span>satu simpul.</span>
              </h1>

              <p className="lp-hero-sub">
                {BRAND.name} menghubungkan mahasiswa dengan grup belajar, organisasi, dan peta
                spot kampus real-time, didampingi asisten AI {BRAND.aiPersona} yang selalu meminta
                persetujuanmu sebelum bertindak.
              </p>

              <div className="lp-hero-cta">
                <Link className="lp-btn lp-btn-primary" to="/register">
                  <span>Mulai Gratis</span>
                  <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
                </Link>
                <Link className="lp-btn lp-btn-secondary" to="/login">
                  <span className="material-symbols-outlined" aria-hidden="true">login</span>
                  <span>Masuk Akun</span>
                </Link>
              </div>

              <div className="lp-hero-metrics">
                <div>
                  <span className="lp-metric-val">150+</span>
                  <span className="lp-metric-lbl">Spot Kampus</span>
                </div>
                <div>
                  <span className="lp-metric-val">56+</span>
                  <span className="lp-metric-lbl">Organisasi Aktif</span>
                </div>
                <div>
                  <span className="lp-metric-val">100%</span>
                  <span className="lp-metric-lbl">Kendali Manusia</span>
                </div>
              </div>
            </div>

            {/* Interactive Product Preview */}
            <div className="lp-demo-card" aria-label="Pratinjau interaktif fitur platform">
              <div className="lp-demo-topbar">
                <div className="lp-demo-tabs" role="tablist" aria-label="Pilih mode pratinjau">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'radar'}
                    className="lp-demo-tab"
                    onClick={() => setActiveTab('radar')}
                  >
                    <span className="material-symbols-outlined" aria-hidden="true">radar</span>
                    <span>Campus Radar</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'ai'}
                    className="lp-demo-tab"
                    onClick={() => setActiveTab('ai')}
                  >
                    <span className="material-symbols-outlined" aria-hidden="true">verified_user</span>
                    <span>AI {BRAND.aiPersona}</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'party'}
                    className="lp-demo-tab"
                    onClick={() => setActiveTab('party')}
                  >
                    <span className="material-symbols-outlined" aria-hidden="true">groups</span>
                    <span>Open Party</span>
                  </button>
                </div>
              </div>

              <div className="lp-demo-body">
                {activeTab === 'radar' && (
                  <div>
                    <div className="lp-demo-filter-row">
                      <div className="lp-chip-group">
                        {['Semua', 'Tenang', 'Diskusi'].map((filter) => (
                          <button
                            key={filter}
                            type="button"
                            className={`lp-chip${spotFilter === filter ? ' is-active' : ''}`}
                            onClick={() => setSpotFilter(filter)}
                          >
                            {filter}
                          </button>
                        ))}
                      </div>
                      <span className="lp-mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {visibleSpots.length} spot tampil
                      </span>
                    </div>

                    <div className="lp-spot-list">
                      {visibleSpots.map((spot) => (
                        <div className="lp-spot-row" key={spot.name}>
                          <div>
                            <div className="lp-spot-name">{spot.name}</div>
                            <div className="lp-spot-meta">{spot.meta}</div>
                          </div>
                          <span className={`lp-status-badge lp-status-${spot.tone}`}>
                            {spot.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'ai' && (
                  <div>
                    <div className="lp-hitl-prompt">
                      <strong>Kamu:</strong> &ldquo;Carikan grup belajar Kalkulus II yang mulai sore ini dan ajukan gabung.&rdquo;
                    </div>

                    <div className="lp-hitl-card">
                      <div className="lp-hitl-head">
                        <span className="lp-hitl-title">
                          Usulan Aksi: Gabung Grup Belajar
                        </span>
                        <span className="lp-status-badge lp-status-info">
                          {hitlState === 'pending' && 'STATUS: PENDING'}
                          {hitlState === 'approved' && 'DISETUJUI'}
                          {hitlState === 'rejected' && 'DITOLAK'}
                        </span>
                      </div>
                      <p className="lp-hitl-detail">
                        {BRAND.aiPersona} menemukan <strong>Belajar Bareng Kalkulus II</strong> di
                        Perpustakaan Pusat (15.30). Eksekusi menunggu konfirmasimu.
                      </p>

                      <div className="lp-hitl-actions">
                        {hitlState === 'pending' ? (
                          <>
                            <button
                              type="button"
                              className="lp-btn lp-btn-primary"
                              onClick={() => setHitlState('approved')}
                            >
                              Setujui Aksi
                            </button>
                            <button
                              type="button"
                              className="lp-btn lp-btn-secondary"
                              onClick={() => setHitlState('rejected')}
                            >
                              Tolak
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="lp-btn lp-btn-secondary"
                            onClick={() => setHitlState('pending')}
                          >
                            Reset Simulasi
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'party' && (
                  <div className="lp-spot-list">
                    {DEMO_PARTIES.map((party) => (
                      <div className="lp-spot-row" key={party.name}>
                        <div>
                          <div className="lp-spot-name">{party.name}</div>
                          <div className="lp-spot-meta">{party.meta}</div>
                        </div>
                        <span className={`lp-status-badge lp-status-${party.tone}`}>
                          {party.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ==================== EVENT BARU & HOT EVENT ==================== */}
        {featuredEvents.length > 0 && (
          <section className="lp-section lp-hot-events-section" id="event-kampus">
            <div className="lp-container">
              <div className="lp-section-head">
                <span className="lp-eyebrow">Agenda Kampus</span>
                <h2 className="lp-section-title">Temukan event yang layak masuk kalender</h2>
                <p className="lp-section-sub">
                  Lihat apa yang sedang menarik minat mahasiswa, cek detail acaranya, dan temukan recruitment organisasi yang sedang dibuka.
                </p>
              </div>
              <div className="lp-bento-grid lp-hot-events-grid">
                {featuredEvents.slice(0, 6).map((event) => (
                  <Link
                    className="lp-bento-card lp-hot-event-card"
                    key={event.id}
                    to={`/events/${event.id}`}
                    aria-label={`Lihat detail ${event.title}`}
                  >
                    <div className="lp-hot-event-badges">
                      <span className={`lp-hot-event-badge${event.hot_score >= 12 ? ' is-hot' : ''}`}>
                        <span className="material-symbols-outlined" aria-hidden="true">
                          {event.hot_score >= 12 ? 'trending_up' : 'event'}
                        </span>
                        {event.hot_score >= 12 ? 'Hot Event' : event.is_promoted ? 'Promosi Berbayar' : 'Event Baru'}
                      </span>
                      {event.is_recruitment && <span className="lp-hot-event-badge is-recruitment">Recruitment</span>}
                    </div>
                    <div className="lp-icon-box" aria-hidden="true">
                      <span className="material-symbols-outlined" aria-hidden="true">
                        {event.is_recruitment ? 'group_add' : 'confirmation_number'}
                      </span>
                    </div>
                    <h3 className="lp-bento-title">{event.title}</h3>
                    <p className="lp-bento-desc">
                      {event.org_name} · {event.location_name || 'Lokasi mengikut'}
                    </p>
                    <p className="lp-bento-desc lp-hot-event-date">
                      {new Date(event.start_at).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })}
                    </p>
                    <div className="lp-hot-event-signals" aria-label="Minat mahasiswa">
                      <span><span className="material-symbols-outlined" aria-hidden="true">visibility</span>{event.view_count} dilihat</span>
                      <span><span className="material-symbols-outlined" aria-hidden="true">group_add</span>{event.application_count} pendaftar</span>
                    </div>
                    <span className="lp-hot-event-cta">
                      {event.is_recruitment ? 'Lihat peluang' : 'Lihat detail'}
                      <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ==================== BENTO GRID FITUR ==================== */}
        <section className="lp-section" id="fitur">
          <div className="lp-container">
            <div className="lp-section-head">
              <span className="lp-eyebrow">Ekosistem Terintegrasi</span>
              <h2 className="lp-section-title">
                Dirancang agar mahasiswa baru cepat nyambung dengan kampusnya
              </h2>
              <p className="lp-section-sub">
                Satu antarmuka yang konsisten dari halaman utama hingga dashboard, tanpa clutter
                dan tetap aman dengan kontrol manusia.
              </p>
            </div>

            <div className="lp-bento-grid">
              {BENTO_FEATURES.map((feat) => (
                <article
                  key={feat.title}
                  className={`lp-bento-card${feat.span2 ? ' lp-bento-span-2' : ''}${feat.accent ? ' lp-bento-card--accent' : ''}`}
                >
                  <div className="lp-icon-box">
                    <span className="material-symbols-outlined" aria-hidden="true">
                      {feat.icon}
                    </span>
                  </div>
                  <h3 className="lp-bento-title">{feat.title}</h3>
                  <p className="lp-bento-desc">{feat.description}</p>
                  <span className="lp-bento-tag">{feat.tag}</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== ALUR HUMAN-IN-THE-LOOP ==================== */}
        <section className="lp-section" id="alur">
          <div className="lp-container">
            <div className="lp-section-head lp-section-head--center">
              <span className="lp-eyebrow">Alur Kolaborasi</span>
              <h2 className="lp-section-title">
                Dari cari teman belajar sampai aksi AI yang terkendali
              </h2>
              <p className="lp-section-sub">
                Empat langkah ringkas untuk mulai aktif di komunitas kampus tanpa khawatir AI
                bertindak sendiri.
              </p>
            </div>

            <div className="lp-steps-grid">
              {WORKFLOW_STEPS.map((step) => (
                <article className="lp-step-card" key={step.num}>
                  <span className="lp-step-num">{step.num}</span>
                  <h3 className="lp-step-title">{step.title}</h3>
                  <p className="lp-step-desc">{step.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== TESTIMONI ==================== */}
        <section className="lp-section" id="testimoni">
          <div className="lp-container">
            <div className="lp-section-head">
              <span className="lp-eyebrow">Pengalaman Pengguna</span>
              <h2 className="lp-section-title">Dipakai mahasiswa dan pengurus organisasi</h2>
            </div>

            <TestimonialMarquee items={TESTIMONIALS} />
          </div>
        </section>

        {/* ==================== CTA BANNER ==================== */}
        <section className="lp-section">
          <div className="lp-container">
            <div className="lp-cta-banner">
              <div>
                <h2>Siap bangun lingkaran belajarmu di {BRAND.name}?</h2>
                <p>
                  Gratis untuk mahasiswa dan organisasi kampus. Daftar sekarang dan jelajahi
                  Campus Radar serta asisten AI {BRAND.aiPersona}.
                </p>
              </div>
              <div className="lp-cta-actions">
                <Link className="lp-btn lp-btn-white" to="/register">
                  Daftar Sekarang
                </Link>
                <Link className="lp-btn lp-btn-secondary" to="/login">
                  Masuk
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ==================== RUIXEN GRADIENT FOOTER ==================== */}
      <RuixenGradientFooter className="lp-footer" gradientHeight="38vh">
        <div className="lp-footer-inner">
          <div className="lp-footer-grid">
            <div>
              <Link className="lp-brand" to="/">
                <Logo height={66} />
              </Link>

              <form className="lp-footer-join" onSubmit={handleFooterJoin}>
                <input
                  id="lp-footer-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  aria-label="Email kampus"
                  placeholder="nama@kampus.ac.id"
                  className="lp-footer-input"
                  value={footerEmail}
                  onChange={(e) => setFooterEmail(e.target.value)}
                />
                <button type="submit" className="lp-btn lp-btn-primary">
                  Gabung
                </button>
              </form>
            </div>

            <div className="lp-footer-links-group">
              <div className="lp-footer-col">
                <h3>Navigasi</h3>
                <ul>
                  <li><a href="#beranda">Beranda</a></li>
                  <li><a href="#fitur">Fitur</a></li>
                  <li><a href="#alur">Cara Kerja</a></li>
                  <li><a href="#testimoni">Testimoni</a></li>
                </ul>
              </div>

              <div className="lp-footer-col">
                <h3>Fitur Utama</h3>
                <ul>
                  <li><Link to="/login">Campus Radar</Link></li>
                  <li><Link to="/login">Open Party</Link></li>
                  <li><Link to="/login">Asisten {BRAND.aiPersona}</Link></li>
                  <li><Link to="/login">Event Kampus</Link></li>
                </ul>
              </div>

              <div className="lp-footer-col">
                <h3>Akun</h3>
                <ul>
                  <li><Link to="/login">Masuk</Link></li>
                  <li><Link to="/register">Daftar Mahasiswa</Link></li>
                  <li><Link to="/register">Daftar Organisasi</Link></li>
                </ul>
              </div>
            </div>
          </div>

          {/* <div className="lp-footer-bottom">
            <span>© 2026 {BRAND.name}</span>
            <span className="lp-mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span className="lp-live-dot" aria-hidden="true" />
              Semua sistem normal
            </span>
            <span className="lp-mono">Human-in-the-Loop AI</span>
          </div> */}
        </div>
      </RuixenGradientFooter>
    </div>
  );
}
