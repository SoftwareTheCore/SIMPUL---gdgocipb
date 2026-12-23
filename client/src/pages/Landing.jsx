import Icon from '../components/Icon';
import PixelCampusFooter from '../components/PixelCampusFooter';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BRAND } from '../config/brand';
import { LANDING, SEARCH_INDEX } from '../data/landingContent';
import api from '../api';
import './Landing.css';

gsap.registerPlugin(ScrollTrigger);

const TICKET_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
  <rect width="180" height="180" fill="#ffffff"/>
  <rect x="18" y="18" width="42" height="42" fill="#0b0d12"/>
  <rect x="120" y="18" width="42" height="42" fill="#0b0d12"/>
  <rect x="18" y="120" width="42" height="42" fill="#0b0d12"/>
  <rect x="30" y="30" width="18" height="18" fill="#ffffff"/>
  <rect x="132" y="30" width="18" height="18" fill="#ffffff"/>
  <rect x="30" y="132" width="18" height="18" fill="#ffffff"/>
  <rect x="72" y="18" width="12" height="12" fill="#0b0d12"/>
  <rect x="90" y="30" width="12" height="12" fill="#0b0d12"/>
  <rect x="72" y="48" width="12" height="12" fill="#0b0d12"/>
  <rect x="96" y="54" width="12" height="12" fill="#0b0d12"/>
  <rect x="72" y="72" width="12" height="12" fill="#0b0d12"/>
  <rect x="90" y="72" width="12" height="12" fill="#0b0d12"/>
  <rect x="108" y="72" width="12" height="12" fill="#0b0d12"/>
  <rect x="126" y="72" width="12" height="12" fill="#0b0d12"/>
  <rect x="144" y="72" width="12" height="12" fill="#0b0d12"/>
  <rect x="18" y="72" width="12" height="12" fill="#0b0d12"/>
  <rect x="36" y="90" width="12" height="12" fill="#0b0d12"/>
  <rect x="54" y="72" width="12" height="12" fill="#0b0d12"/>
  <rect x="72" y="96" width="12" height="12" fill="#0b0d12"/>
  <rect x="96" y="96" width="12" height="12" fill="#0b0d12"/>
  <rect x="120" y="96" width="12" height="12" fill="#0b0d12"/>
  <rect x="144" y="108" width="12" height="12" fill="#0b0d12"/>
  <rect x="120" y="120" width="12" height="12" fill="#0b0d12"/>
  <rect x="96" y="132" width="12" height="12" fill="#0b0d12"/>
  <rect x="72" y="120" width="12" height="12" fill="#0b0d12"/>
  <rect x="144" y="144" width="12" height="12" fill="#0b0d12"/>
</svg>`
)}`;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

function SimpulMark({ className = '' }) {
  // Logo mark from reference/reference.html.
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className} fill="none">
      <rect x="0" y="0" width="32" height="32" rx="10" fill="#2f62eb" />
      <circle cx="11.5" cy="10.5" r="2.75" fill="#ffffff" />
      <circle cx="20.5" cy="10.5" r="2.75" fill="#5be4ee" />
      <circle cx="16" cy="19.5" r="2.75" fill="#ffffff" />
      <path d="M11.5 10.5H20.5M11.5 10.5L16 19.5M20.5 10.5L16 19.5" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function scrollToId(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export default function Landing() {
  const reducedMotion = usePrefersReducedMotion();
  const rootRef = useRef(null);
  const heroRef = useRef(null);
  const bannerRef = useRef(null);
  const mobileDrawerRef = useRef(null);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeFeature, setActiveFeature] = useState('radar');
  const [radarFilter, setRadarFilter] = useState('Semua');
  const [joined, setJoined] = useState({});
  const [partyModal, setPartyModal] = useState(false);
  const [partyForm, setPartyForm] = useState({ title: '', course: '', location: '', time: '', max: '' });
  const [parties, setParties] = useState(LANDING.openParties);
  const [partyNotice, setPartyNotice] = useState('');
  const [channel, setChannel] = useState('ppku');
  const [chatByChannel, setChatByChannel] = useState(LANDING.communityMessages);
  const [chatInput, setChatInput] = useState('');
  const [faqOpen, setFaqOpen] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [authOpen, setAuthOpen] = useState(false);
  const [qrEvent, setQrEvent] = useState(null);
  const [liveEvents, setLiveEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState('');
  const [summary, setSummary] = useState(null);
  const [liveSpots, setLiveSpots] = useState([]);
  const [spotsLoading, setSpotsLoading] = useState(true);
  const [spotsError, setSpotsError] = useState('');
  const [liveGroups, setLiveGroups] = useState([]);
  const [groupsLoading, setGroupsLoading] = useState(true);
  const [groupsError, setGroupsError] = useState('');

  const fetchLiveSummary = (signal) => {
    api.get('/public/landing-summary', { signal })
      .then((res) => setSummary(res.data || null))
      .catch(() => {});
  };

  const fetchLiveSpots = (signal) => {
    setSpotsLoading(true);
    setSpotsError('');
    api.get('/public/radar-preview', { signal })
      .then((res) => setLiveSpots(Array.isArray(res.data) ? res.data : []))
      .catch((err) => {
        if (err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') return;
        setSpotsError('Gagal memuat Campus Radar.');
      })
      .finally(() => setSpotsLoading(false));
  };

  const fetchLiveGroups = (signal) => {
    setGroupsLoading(true);
    setGroupsError('');
    api.get('/public/groups-preview', { signal })
      .then((res) => setLiveGroups(Array.isArray(res.data) ? res.data : []))
      .catch((err) => {
        if (err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') return;
        setGroupsError('Gagal memuat Open Party.');
      })
      .finally(() => setGroupsLoading(false));
  };

  const fetchLiveEvents = (signal) => {
    setEventsLoading(true);
    setEventsError('');
    api.get('/events/featured', { signal })
      .then((res) => {
        setLiveEvents(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        if (err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') return;
        setEventsError('Gagal memuat event publik.');
      })
      .finally(() => {
        setEventsLoading(false);
      });
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchLiveSummary(controller.signal);
    fetchLiveSpots(controller.signal);
    fetchLiveGroups(controller.signal);
    fetchLiveEvents(controller.signal);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen || searchOpen || authOpen || partyModal || qrEvent ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen, searchOpen, authOpen, partyModal, qrEvent]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false); setSearchOpen(false); setAuthOpen(false); setPartyModal(false); setQrEvent(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = (e) => {
      if (e.matches) setMobileOpen(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (mobileDrawerRef.current) {
      mobileDrawerRef.current.inert = !mobileOpen;
    }
  }, [mobileOpen]);

  // Simple reference-style entrance + scroll reveal (no pin, no scrub, no stepped bars).
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const ctx = gsap.context(() => {
      const revealEls = root.querySelectorAll('[data-reveal]');
      const heroLines = root.querySelectorAll('[data-hero-line]');
      const stepBars = root.querySelectorAll('.lp-step-bar');
      if (reducedMotion) {
        gsap.set(revealEls, { opacity: 1, y: 0, clearProps: 'transform' });
        gsap.set(heroLines, { opacity: 1, y: 0, clearProps: 'transform' });
        gsap.set(stepBars, { scaleY: 1, clearProps: 'transform' });
        return;
      }

      gsap.fromTo(
        heroLines,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out', clearProps: 'transform' }
      );
      gsap.fromTo(
        stepBars,
        { scaleY: 0 },
        { scaleY: 1, duration: 0.8, stagger: 0.08, ease: 'power3.out', clearProps: 'transform' }
      );

      revealEls.forEach((el) => {
        if (el.getBoundingClientRect().top <= window.innerHeight * 0.95) {
          gsap.set(el, { opacity: 1, y: 0, clearProps: 'transform' });
          return;
        }
        gsap.fromTo(el, { opacity: 0, y: 24 }, {
          opacity: 1, y: 0, duration: 0.75, ease: 'power3.out', clearProps: 'transform',
          scrollTrigger: { trigger: el, start: 'top 86%', once: true },
        });
      });
    }, root);
    return () => ctx.revert();
  }, [reducedMotion]);

  const visibleSpots = useMemo(() => {
    if (radarFilter === 'Semua') return liveSpots;
    if (radarFilter === 'Lega' || radarFilter === 'Tenang') return liveSpots.filter((s) => s.status === 'Lega' || s.status === 'Tenang');
    if (radarFilter === 'Sedang' || radarFilter === 'Diskusi') return liveSpots.filter((s) => s.status === 'Sedang' || s.status === 'Diskusi');
    return liveSpots.filter((s) => s.status === 'Padat' || s.status === 'Ramai');
  }, [radarFilter, liveSpots]);

  const liveSearchIndex = useMemo(() => {
    const items = [
      ...liveSpots.map((s) => ({ type: 'Campus Radar', title: s.name, meta: `${s.area} • ${s.status}`, tab: 'radar' })),
      ...liveGroups.map((p) => ({ type: 'Open Party', title: p.title, meta: `${p.location} • ${p.course}`, tab: 'party' })),
      ...liveEvents.map((ev) => ({ type: 'Event', title: ev.title, meta: `${ev.location_name || 'Kampus IPB'} • ${ev.org_name}`, tab: 'event' })),
    ];
    return items.length > 0 ? items : SEARCH_INDEX;
  }, [liveSpots, liveGroups, liveEvents]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return liveSearchIndex.slice(0, 6);
    return liveSearchIndex.filter((it) => `${it.title} ${it.meta} ${it.type}`.toLowerCase().includes(q)).slice(0, 8);
  }, [searchQuery, liveSearchIndex]);

  const goFeature = (id) => {
    setActiveFeature(id);
    scrollToId('fitur');
    setMobileOpen(false);
  };

  const handleJoin = (id) => {
    // TODO API: POST /groups/:id/join
    setJoined((prev) => ({ ...prev, [id]: true }));
  };

  const handleCreateParty = (e) => {
    e.preventDefault();
    const title = partyForm.title.trim();
    if (!title) return;
    // TODO API: POST /groups
    setParties((prev) => [
      {
        id: `local-${Date.now()}`,
        title,
        course: partyForm.course.trim() || '[MATA KULIAH]',
        location: partyForm.location.trim() || '[LOKASI]',
        time: partyForm.time.trim() || '[JAM]',
        current: 1,
        max: Number(partyForm.max) > 0 ? Number(partyForm.max) : 4,
        host: 'Kamu',
        local: true,
      },
      ...prev,
    ]);
    setPartyForm({ title: '', course: '', location: '', time: '', max: '' });
    setPartyModal(false);
    setPartyNotice('Sesi dibuat (simulasi lokal). TODO: sambungkan ke API Open Party.');
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;
    // TODO API: POST /communities/:id/messages
    setChatByChannel((prev) => ({
      ...prev,
      [channel]: [...(prev[channel] || []), { id: `local-${Date.now()}`, author: 'Kamu', role: 'Mahasiswa IPB', text, time: '[BARU]' }],
    }));
    setChatInput('');
  };

  const navLinks = [
    { label: 'Tentang', href: '#tentang' },
    { label: 'Fitur', href: '#fitur' },
    { label: 'Cerita', href: '#cerita' },
    { label: 'FAQ', href: '#faq' },
  ];
  return (
    <div className={`lp-page${scrolled ? ' is-scrolled' : ''}`} ref={rootRef} id="beranda">
      <a className="lp-skip" href="#main">Lewati ke konten</a>

      <header className="lp-nav-wrap">
        <nav className="lp-nav" aria-label="Navigasi utama">
          <a className="lp-brand" href="#hero" aria-label={`${BRAND.name} beranda`}>
            <span className="lp-brand-logo-wrap">
              <img src="/SIMPUL_bgremover.png" alt="SIMPUL" width="1344" height="756" className="lp-brand-logo lp-brand-logo-header" />
            </span>
          </a>

          <div className="lp-nav-links">
            {navLinks.map((l) => <a key={l.href} href={l.href} className="lp-nav-link">{l.label}</a>)}
          </div>

          <div className="lp-nav-actions">
            <button type="button" className="lp-icon-btn" aria-label="Buka pencarian" onClick={() => setSearchOpen(true)}>
              <Icon name="search" aria-hidden="true" />
            </button>
            <Link className="lp-btn lp-btn-primary lp-btn-nav" to="/register">Daftar Sekarang</Link>
            <button
              type="button"
              className={`lp-burger${mobileOpen ? ' is-open' : ''}`}
              aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={mobileOpen}
              aria-controls="lp-mobile-drawer"
              onClick={() => setMobileOpen((v) => !v)}
            >
              <span className="lp-burger-box" aria-hidden="true">
                <span className="lp-burger-bar" />
                <span className="lp-burger-bar" />
                <span className="lp-burger-bar" />
              </span>
            </button>
          </div>
        </nav>

        <div
          id="lp-mobile-drawer"
          ref={mobileDrawerRef}
          className={`lp-mobile-menu${mobileOpen ? ' is-open' : ''}`}
          role="dialog"
          aria-label="Menu navigasi"
          aria-hidden={!mobileOpen}
        >
          {navLinks.map((l) => (
            <a key={l.href} href={l.href} className="lp-mobile-link" onClick={() => setMobileOpen(false)}>{l.label}</a>
          ))}
          <button type="button" className="lp-mobile-link lp-mobile-link-btn" onClick={() => { setSearchOpen(true); setMobileOpen(false); }}>Cari fitur</button>
          <Link className="lp-btn lp-btn-primary lp-btn-block" to="/register" onClick={() => setMobileOpen(false)}>Daftar Sekarang</Link>
        </div>
      </header>

      <main id="main">
        {/* HERO (pinned for stepped transition) */}
        <section className="lp-hero" id="hero" ref={heroRef} aria-label="Hero SIMPUL">
          <div className="lp-hero-media" aria-hidden="true">
            <img
              src={LANDING.hero.image}
              alt=""
              width="1344"
              height="756"
              fetchpriority="high"
              className="lp-hero-img"
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
            {/* blue scrim only behind text area (not full black overlay) */}
            <div className="lp-hero-scrim" />
            <div className="lp-hero-scrim-bottom" />
          </div>

          <div className="lp-stepped" aria-hidden="true">
            <span className="lp-step-bar lp-step-1" />
            <span className="lp-step-bar lp-step-2" />
            <span className="lp-step-bar lp-step-3" />
            <span className="lp-step-bar lp-step-4" />
            <span className="lp-step-bar lp-step-5" />
          </div>

          <div className="lp-container lp-hero-inner">
            <div className="lp-hero-copy">
              <h1 className="lp-display">
                <span className="lp-hero-line" data-hero-line>{LANDING.hero.titleLine1}</span>
                <span className="lp-hero-line lp-hero-line-muted" data-hero-line>{LANDING.hero.titleLine2}</span>
              </h1>
              <p className="lp-hero-sub" data-hero-line>{LANDING.hero.subtitle}</p>
              <div className="lp-hero-cta" data-hero-line>
                <button type="button" className="lp-btn lp-btn-accent" onClick={() => goFeature('radar')}>
                  <span>{LANDING.hero.cta}</span>
                  <span className="lp-btn-icon-circle" aria-hidden="true">
                    <Icon name="north_east" />
                  </span>
                </button>
                <button type="button" className="lp-btn lp-btn-ghost-light" onClick={() => setAuthOpen(true)}>
                  <span>Masuk dengan akun kampus</span>
                </button>
              </div>
            </div>
          </div>

          <div className="lp-container lp-hero-bottom">
            <p className="lp-mono lp-hero-meta">{LANDING.hero.meta}</p>
            <a className="lp-scroll-cue" href="#banner-cta" onClick={(e) => { e.preventDefault(); scrollToId('banner-cta'); }}>
              <span>{LANDING.hero.scrollLabel}</span>
              <Icon name="south" aria-hidden="true" />
            </a>
          </div>
        </section>
        {/* BANNER CTA */}
        <section className="lp-section lp-banner" id="banner-cta" ref={bannerRef}>
          <div className="lp-container">
            <div className="lp-banner-card">
              <div className="lp-banner-copy">
                <p className="lp-eyebrow lp-eyebrow-light"><span className="lp-eyebrow-dot lp-eyebrow-dot-light" aria-hidden="true" />Fitur unggulan</p>
                <h2 className="lp-h2 lp-h2-light">
                  <span className="lp-line">{LANDING.banner.titleLine1}</span>
                  <span className="lp-line">{LANDING.banner.titleLine2}</span>
                </h2>
                <p className="lp-body lp-body-light">{LANDING.banner.body}</p>
                <button type="button" className="lp-btn lp-btn-white" onClick={() => goFeature('radar')}>
                  <span>{LANDING.banner.cta}</span>
                  <Icon name="north_east" aria-hidden="true" />
                </button>
              </div>
              <div className="lp-banner-decor" aria-hidden="true">
                <svg viewBox="0 0 120 140" className="lp-banner-curve">
                  <path d="M12 122C18 68 58 24 108 18" stroke="#5be4ee" strokeWidth="6" strokeLinecap="round"/>
                  <path d="M36 128C46 86 74 58 112 52" stroke="#5be4ee" strokeOpacity="0.45" strokeWidth="5" strokeLinecap="round"/>
                  <circle cx="100" cy="24" r="6" fill="#ffd23f"/>
                </svg>
              </div>
              <div className="lp-banner-media">
                <img src={LANDING.banner.image} alt={LANDING.banner.imageAlt} width="800" height="534" className="lp-banner-img" loading="lazy"
                  onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.parentElement.classList.add('is-empty'); }} />
                <div className="lp-banner-img-fallback" aria-hidden="true">
                  <Icon name="image" />
                  <span className="lp-mono">/images/banner-diskusi.webp</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section className="lp-section" id="tentang">
          <div className="lp-container lp-about-grid">
            <div data-reveal>
              <p className="lp-eyebrow"><span className="lp-eyebrow-dot" aria-hidden="true" />{LANDING.about.eyebrow}</p>
              <h2 className="lp-h2">
                <span className="lp-line">{LANDING.about.titleLine1}</span>
                <span className="lp-line">{LANDING.about.titleLine2}</span>
                <span className="lp-line lp-muted">{LANDING.about.mutedLine}</span>
              </h2>
            </div>
            <div className="lp-about-body" data-reveal>
              <p className="lp-body">{LANDING.about.body}</p>
              <div className="lp-about-points">
                <span className="lp-point"><Icon name="location_on" aria-hidden="true" />IPB Dramaga & Baranangsiang</span>
                <span className="lp-point"><Icon name="school" aria-hidden="true" />Untuk mahasiswa & organisasi</span>
              </div>
            </div>
          </div>
        </section>

        {/* STATS */}
        <section className="lp-section lp-section-tight" aria-label="Statistik SIMPUL">
          <div className="lp-container">
            <div className="lp-stats-grid" data-reveal>
              {LANDING.stats.map((s, i) => {
                const liveValues = summary
                  ? [summary.activeSpots, summary.openGroups, summary.totalCheckIns, summary.totalStudents]
                  : null;
                const displayValue = liveValues ? String(liveValues[i]) : s.value;
                return (
                <article key={s.label} className={`lp-stat-card tone-${s.tone}`}>
                  {s.tone === 'photo' && (
                    <>
                      <img src={s.image} alt={s.imageAlt} width="800" height="534" className="lp-stat-photo" loading="lazy"
                        onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                      <div className="lp-stat-photo-scrim" aria-hidden="true" />
                    </>
                  )}
                  <div className="lp-stat-top">
                    <span className="lp-stat-label">{s.label}</span>
                    {s.icon && (
                      <span className="lp-stat-icon" aria-hidden="true">
                        <Icon name={s.icon} />
                      </span>
                    )}
                  </div>
                  <div className="lp-stat-bottom">
                    <p className="lp-stat-value">{displayValue}</p>
                    <p className="lp-stat-note">{s.note}</p>
                  </div>
                </article>
                );
              })}
            </div>
          </div>
        </section>
        {/* FEATURES */}
        <section className="lp-section lp-section-soft" id="fitur">
          <div className="lp-container">
            <div className="lp-section-head" data-reveal>
              <p className="lp-eyebrow"><span className="lp-eyebrow-dot" aria-hidden="true" />Fitur SIMPUL</p>
              <h2 className="lp-h2">
                <span className="lp-line">Alat harian kampus</span>
                <span className="lp-line lp-muted">yang saling terhubung.</span>
              </h2>
            </div>

            <div className="lp-feature-layout" data-reveal>
              <div className="lp-feature-tabs" role="tablist" aria-label="Fitur utama SIMPUL">
                {LANDING.features.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    aria-selected={activeFeature === f.id}
                    aria-controls={`panel-${f.id}`}
                    id={`tab-${f.id}`}
                    className={`lp-feature-tab${activeFeature === f.id ? ' is-active' : ''}`}
                    onClick={() => setActiveFeature(f.id)}
                  >
                    <span className="lp-feature-tab-icon" aria-hidden="true">
                      <Icon name={f.icon} />
                    </span>
                    <span className="lp-feature-tab-copy">
                      <span className="lp-feature-tab-title">{f.title}</span>
                      <span className="lp-feature-tab-desc">{f.desc}</span>
                    </span>
                    <span className="lp-feature-tab-arrow" aria-hidden="true">
                      <Icon name="north_east" />
                    </span>
                  </button>
                ))}
              </div>

              <div className="lp-feature-panel">
                <div className="lp-feature-photo-grid" aria-hidden="true">
                  <img src="/images/radar-lsi.webp" alt="" width="800" height="564" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                  <img src="/images/banner-diskusi.webp" alt="" width="800" height="534" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                  <img src="/images/event-expo.webp" alt="" width="800" height="450" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                </div>
                {/* RADAR */}
                {activeFeature === 'radar' && (
                  <div id="panel-radar" role="tabpanel" aria-labelledby="tab-radar" className="lp-panel">
                    <div className="lp-panel-hero">
                      <img src="/images/radar-lsi.webp" alt="Spot belajar kampus IPB" width="800" height="564" className="lp-panel-hero-img" loading="lazy"
                        onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                      <div className="lp-panel-hero-scrim" aria-hidden="true" />
                      <div className="lp-panel-hero-copy">
                        <p className="lp-panel-hero-title">Pantauan spot belajar IPB</p>
                        <p className="lp-mono lp-panel-hero-meta">Dramaga & Baranangsiang • Bogor</p>
                      </div>
                    </div>

                    <div className="lp-filter-row" aria-label="Filter status spot">
                      {LANDING.radarFilters.map((f) => (
                        <button key={f} type="button" className={`lp-chip${radarFilter === f ? ' is-active' : ''}`} onClick={() => setRadarFilter(f)}>{f}</button>
                      ))}
                      <span className="lp-mono lp-filter-count">{visibleSpots.length} spot</span>
                    </div>

                    <div className="lp-spot-list">
                      {spotsLoading ? (
                        <p className="lp-body-sm lp-muted">Memuat Campus Radar...</p>
                      ) : spotsError ? (
                        <div className="lp-inline-notice" role="alert">
                          {spotsError}{' '}
                          <button type="button" className="lp-btn lp-btn-ghost lp-btn-sm" onClick={() => fetchLiveSpots()}>Coba lagi</button>
                        </div>
                      ) : visibleSpots.length === 0 ? (
                        <p className="lp-body-sm lp-muted">Belum ada data spot belajar.</p>
                      ) : visibleSpots.map((s) => (
                        <article key={s.id} className="lp-spot-row">
                          <div className="lp-spot-main">
                            <p className="lp-spot-name">{s.name}</p>
                            <p className="lp-spot-meta">{s.area}{s.rating > 0 ? ` • Rating ${s.rating}` : ''}</p>
                          </div>
                          <div className="lp-spot-side">
                            <span className={`lp-status status-${(s.status || '').toLowerCase()}`}>{s.status}</span>
                            {s.updated_at && <span className="lp-mono lp-spot-time">{new Date(s.updated_at).toLocaleDateString('id-ID')}</span>}
                          </div>
                        </article>
                      ))}
                    </div>
                    <p className="lp-panel-note">Data Campus Radar live dari server.</p>
                  </div>
                )}

                {/* PARTY */}
                {activeFeature === 'party' && (
                  <div id="panel-party" role="tabpanel" aria-labelledby="tab-party" className="lp-panel">
                    <div className="lp-panel-head">
                      <div>
                        <h3 className="lp-h3">Sesi Open Party</h3>
                        <p className="lp-body-sm">Gabung grup belajar atau buat sesi baru.</p>
                      </div>
                      <Link className="lp-btn lp-btn-primary" to="/login">
                        <Icon name="add" aria-hidden="true" />
                        <span>Buat sesi</span>
                      </Link>
                    </div>
                    {partyNotice && <p className="lp-inline-notice" role="status">{partyNotice}</p>}
                    <div className="lp-party-list">
                      {groupsLoading ? (
                        <p className="lp-body-sm lp-muted">Memuat Open Party...</p>
                      ) : groupsError ? (
                        <div className="lp-inline-notice" role="alert">
                          {groupsError}{' '}
                          <button type="button" className="lp-btn lp-btn-ghost lp-btn-sm" onClick={() => fetchLiveGroups()}>Coba lagi</button>
                        </div>
                      ) : liveGroups.length === 0 ? (
                        <p className="lp-body-sm lp-muted">Belum ada data sesi Open Party terbuka.</p>
                      ) : liveGroups.map((p) => (
                        <article key={p.id} className="lp-party-card">
                          <div className="lp-party-main">
                            <p className="lp-party-title">{p.title}</p>
                            <p className="lp-spot-meta">{p.course} • {p.location}</p>
                            <p className="lp-mono lp-party-time">{p.scheduled_at ? new Date(p.scheduled_at).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '-'}</p>
                          </div>
                          <div className="lp-party-side">
                            <span className="lp-mono lp-quota">{p.current}/{p.max} kuota</span>
                            <Link className="lp-btn lp-btn-primary lp-btn-sm" to="/login">Gabung</Link>
                          </div>
                        </article>
                      ))}
                    </div>
                    <p className="lp-panel-note">Data Open Party live dari server. Masuk untuk bergabung atau membuat sesi baru.</p>
                  </div>
                )}

                {/* KOMUNITAS */}
                {activeFeature === 'komunitas' && (
                  <div id="panel-komunitas" role="tabpanel" aria-labelledby="tab-komunitas" className="lp-panel">
                    <div className="lp-panel-head">
                      <div>
                        <h3 className="lp-h3">Ruang Komunitas</h3>
                        <p className="lp-body-sm">Masuk dengan akun kampus untuk bergabung ke kanal diskusi PPKU, himpunan, dan UKM.</p>
                      </div>
                      <Link className="lp-btn lp-btn-primary" to="/login">Masuk ke komunitas</Link>
                    </div>
                    <p className="lp-panel-note">Isi percakapan komunitas hanya tersedia untuk pengguna yang sudah login.</p>
                  </div>
                )}

                {/* EVENT */}
                {activeFeature === 'event' && (
                  <div id="panel-event" role="tabpanel" aria-labelledby="tab-event" className="lp-panel">
                    <div className="lp-panel-hero lp-panel-hero-event">
                      <img src="/images/event-expo.webp" alt="Kegiatan event kampus IPB" width="800" height="450" className="lp-panel-hero-img" loading="lazy"
                        onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                      <div className="lp-panel-hero-scrim" aria-hidden="true" />
                      <div className="lp-panel-hero-copy">
                        <p className="lp-panel-hero-title">Event kampus & tiket QR</p>
                        <p className="lp-mono lp-panel-hero-meta">Organisasi IPB • Presensi cepat</p>
                      </div>
                    </div>
                    <div className="lp-event-list">
                      {eventsLoading ? (
                        <p className="lp-body-sm lp-muted">Memuat event publik...</p>
                      ) : eventsError ? (
                        <div className="lp-inline-notice" role="alert">
                          {eventsError}{' '}
                          <button type="button" className="lp-btn lp-btn-ghost lp-btn-sm" onClick={() => fetchLiveEvents()}>Coba lagi</button>
                        </div>
                      ) : liveEvents.length === 0 ? (
                        <p className="lp-body-sm lp-muted">Belum ada data event publik.</p>
                      ) : liveEvents.slice(0, 4).map((ev) => (
                        <article key={ev.id} className="lp-event-card">
                          <div className="lp-event-main">
                            <div className="lp-event-badge-row">
                              <span className="lp-badge">{ev.is_recruitment ? 'Rekrutmen' : 'Terbuka'}</span>
                              <span className="lp-mono lp-event-org">{ev.org_name}</span>
                            </div>
                            <p className="lp-party-title">{ev.title}</p>
                            <p className="lp-spot-meta">{ev.location_name || 'Kampus IPB'} • {ev.start_at ? new Date(ev.start_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'}</p>
                          </div>
                          <Link className="lp-btn lp-btn-ink lp-btn-sm" to="/login">
                            <Icon name="qr_code_2" aria-hidden="true" />
                            <span>Masuk untuk tiket</span>
                          </Link>
                        </article>
                      ))}
                    </div>
                    <p className="lp-panel-note">Data event publik live dari server. Tiket QR tersedia setelah login.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
        {/* TESTIMONIALS */}
        <section className="lp-section" id="cerita">
          <div className="lp-container">
            <div className="lp-section-head lp-section-head-center" data-reveal>
              <p className="lp-eyebrow"><span className="lp-eyebrow-dot" aria-hidden="true" />Cerita mahasiswa</p>
              <h2 className="lp-h2">
                <span className="lp-line">Pengalaman dari</span>
                <span className="lp-line lp-muted">sudut kampus IPB.</span>
              </h2>
            </div>

            <div className="lp-testi-grid" data-reveal>
              {LANDING.testimonials.map((t, i) => (
                <article key={i} className={`lp-testi-card tone-${t.tone}`}>
                  <p className="lp-testi-quote">"{t.quote}"</p>
                  <div className="lp-testi-footer">
                    <div className="lp-testi-person">
                      <div className="lp-testi-avatar">
                        <img src={t.image} alt="" width="800" height="534" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                        <span className="lp-testi-avatar-fallback" aria-hidden="true"><Icon name="person" /></span>
                      </div>
                      <div>
                        <p className="lp-testi-name">{t.name}</p>
                        <p className="lp-mono lp-testi-meta">{t.meta}</p>
                      </div>
                    </div>
                    <span className="lp-testi-tag">{t.tag}</span>
                  </div>
                  <button type="button" className="lp-testi-arrow" aria-label="Lihat fitur terkait" onClick={() => goFeature('radar')}>
                    <Icon name="north_east" aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
            <p className="lp-placeholder-note" data-reveal>Testimoni placeholder — ganti dengan kutipan nyata + izin pemilik.</p>
          </div>
        </section>

        {/* FAQ */}
        <section className="lp-section lp-section-soft" id="faq">
          <div className="lp-container lp-faq-wrap">
            <div className="lp-section-head lp-section-head-center" data-reveal>
              <p className="lp-eyebrow"><span className="lp-eyebrow-dot" aria-hidden="true" />Pertanyaan umum</p>
              <h2 className="lp-h2">
                <span className="lp-line">Hal yang sering</span>
                <span className="lp-line lp-muted">ditanyakan mahasiswa.</span>
              </h2>
            </div>

            <div className="lp-faq-list" data-reveal>
              {LANDING.faq.map((item, idx) => {
                const open = faqOpen === idx;
                return (
                  <div key={item.q} className={`lp-faq-item${open ? ' is-open' : ''}`}>
                    <button
                      type="button"
                      className="lp-faq-q"
                      aria-expanded={open}
                      aria-controls={`faq-a-${idx}`}
                      id={`faq-q-${idx}`}
                      onClick={() => setFaqOpen(open ? -1 : idx)}
                    >
                      <span className="lp-faq-q-text">{item.q}</span>
                      <span className="lp-faq-icon" aria-hidden="true">
                        <Icon name="add" />
                      </span>
                    </button>
                    <div id={`faq-a-${idx}`} role="region" aria-labelledby={`faq-q-${idx}`} className="lp-faq-a" hidden={!open}>
                      <p className="lp-body-sm">{item.a}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="lp-section">
          <div className="lp-container">
            <div className="lp-cta-card" data-reveal>
              <div className="lp-cta-copy">
                <p className="lp-eyebrow lp-eyebrow-light"><span className="lp-eyebrow-dot lp-eyebrow-dot-light" aria-hidden="true" />{LANDING.cta.eyebrow}</p>
                <h2 className="lp-h2 lp-h2-light">
                  {LANDING.cta.title}
                  <svg className="lp-cta-squiggle" width="110" height="14" viewBox="0 0 110 14" fill="none" aria-hidden="true">
                    <path d="M2 10C30 2 76 2 108 9" stroke="#ffd23f" strokeWidth="3.5" strokeLinecap="round"/>
                  </svg>
                </h2>
                <p className="lp-body lp-body-light">{LANDING.cta.body}</p>
                <div className="lp-cta-actions">
                  <Link className="lp-btn lp-btn-white" to="/register">{LANDING.cta.button}</Link>
                  <Link className="lp-btn lp-btn-ghost-light" to="/login">Sudah punya akun</Link>
                </div>
              </div>
              <div className="lp-cta-media">
                <img src={LANDING.cta.image} alt={LANDING.cta.imageAlt} width="800" height="450" className="lp-cta-img" loading="lazy"
                  onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.parentElement.classList.add('is-empty'); }} />
                <div className="lp-banner-img-fallback" aria-hidden="true">
                  <Icon name="image" />
                  <span className="lp-mono">/images/cta-akhir.webp</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PixelCampusFooter />
      {/* SEARCH MODAL */}
      {searchOpen && (
        <div className="lp-modal-overlay" role="dialog" aria-modal="true" aria-label="Pencarian fitur">
          <button className="lp-modal-backdrop" aria-label="Tutup pencarian" onClick={() => setSearchOpen(false)} />
          <div className="lp-modal lp-modal-search">
            <div className="lp-modal-head">
              <p className="lp-modal-title">Cari di SIMPUL</p>
              <button type="button" className="lp-icon-btn" aria-label="Tutup" onClick={() => setSearchOpen(false)}>
                <Icon name="close" aria-hidden="true" />
              </button>
            </div>
            <label className="lp-sr-only" htmlFor="global-search">Kata kunci pencarian</label>
            <input id="global-search" className="lp-input lp-input-lg" type="search" placeholder="Cari spot, sesi Open Party, atau event..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} autoFocus />
            <div className="lp-search-results">
              {searchResults.length === 0 ? (
                <p className="lp-body-sm lp-muted">Tidak ada hasil untuk "{searchQuery}".</p>
              ) : searchResults.map((r, i) => (
                <button key={`${r.type}-${i}`} type="button" className="lp-search-item" onClick={() => { setSearchOpen(false); setSearchQuery(''); goFeature(r.tab); }}>
                  <span className="lp-search-item-main">
                    <span className="lp-search-title">{r.title}</span>
                    <span className="lp-mono lp-search-meta">{r.meta}</span>
                  </span>
                  <span className="lp-mono lp-search-type">{r.type}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* AUTH PLACEHOLDER MODAL */}
      {authOpen && (
        <div className="lp-modal-overlay" role="dialog" aria-modal="true" aria-label="Masuk akun kampus">
          <button className="lp-modal-backdrop" aria-label="Tutup" onClick={() => setAuthOpen(false)} />
          <div className="lp-modal">
            <div className="lp-modal-head">
              <p className="lp-modal-title">Masuk ke SIMPUL</p>
              <button type="button" className="lp-icon-btn" aria-label="Tutup" onClick={() => setAuthOpen(false)}>
                <Icon name="close" aria-hidden="true" />
              </button>
            </div>
            <p className="lp-body-sm">Gunakan akun yang sudah terdaftar untuk mengakses Campus Radar, Open Party, dan fitur kampus lainnya.</p>
            <div className="lp-modal-actions">
              <Link className="lp-btn lp-btn-primary" to="/login" onClick={() => setAuthOpen(false)}>Ke halaman masuk</Link>
              <Link className="lp-btn lp-btn-ghost" to="/register" onClick={() => setAuthOpen(false)}>Daftar akun</Link>
            </div>
          </div>
        </div>
      )}

      {/* CREATE PARTY MODAL */}
      {partyModal && (
        <div className="lp-modal-overlay" role="dialog" aria-modal="true" aria-label="Buat sesi Open Party">
          <button className="lp-modal-backdrop" aria-label="Tutup" onClick={() => setPartyModal(false)} />
          <div className="lp-modal">
            <div className="lp-modal-head">
              <p className="lp-modal-title">Buat sesi Open Party</p>
              <button type="button" className="lp-icon-btn" aria-label="Tutup" onClick={() => setPartyModal(false)}>
                <Icon name="close" aria-hidden="true" />
              </button>
            </div>
            <form className="lp-form" onSubmit={handleCreateParty}>
              <label className="lp-field"><span className="lp-label">Nama sesi</span>
                <input className="lp-input" value={partyForm.title} onChange={(e) => setPartyForm({ ...partyForm, title: e.target.value })} placeholder="Contoh: Belajar bareng [MATA KULIAH]" required />
              </label>
              <label className="lp-field"><span className="lp-label">Mata kuliah / topik</span>
                <input className="lp-input" value={partyForm.course} onChange={(e) => setPartyForm({ ...partyForm, course: e.target.value })} placeholder="[MATA KULIAH]" />
              </label>
              <div className="lp-form-row">
                <label className="lp-field"><span className="lp-label">Lokasi</span>
                  <input className="lp-input" value={partyForm.location} onChange={(e) => setPartyForm({ ...partyForm, location: e.target.value })} placeholder="[LOKASI IPB]" />
                </label>
                <label className="lp-field"><span className="lp-label">Waktu</span>
                  <input className="lp-input" value={partyForm.time} onChange={(e) => setPartyForm({ ...partyForm, time: e.target.value })} placeholder="[JAM]" />
                </label>
              </div>
              <label className="lp-field"><span className="lp-label">Kuota</span>
                <input className="lp-input" type="number" min="1" value={partyForm.max} onChange={(e) => setPartyForm({ ...partyForm, max: e.target.value })} placeholder="[JUMLAH]" />
              </label>
              <p className="lp-mono lp-form-note">Simulasi lokal. TODO API: POST /groups</p>
              <div className="lp-modal-actions">
                <button type="submit" className="lp-btn lp-btn-primary">Simpan sesi</button>
                <button type="button" className="lp-btn lp-btn-ghost" onClick={() => setPartyModal(false)}>Batal</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR TICKET MODAL */}
      {qrEvent && (
        <div className="lp-modal-overlay" role="dialog" aria-modal="true" aria-label="Tiket QR event">
          <button className="lp-modal-backdrop" aria-label="Tutup" onClick={() => setQrEvent(null)} />
          <div className="lp-modal lp-modal-ticket">
            <div className="lp-modal-head">
              <p className="lp-modal-title">Tiket QR</p>
              <button type="button" className="lp-icon-btn" aria-label="Tutup" onClick={() => setQrEvent(null)}>
                <Icon name="close" aria-hidden="true" />
              </button>
            </div>
            <div className="lp-ticket">
              <div className="lp-ticket-info">
                <p className="lp-ticket-event">{qrEvent.title}</p>
                <p className="lp-body-sm">{qrEvent.org}</p>
                <p className="lp-mono lp-ticket-meta">{qrEvent.location}</p>
                <p className="lp-mono lp-ticket-meta">{qrEvent.date}</p>
                <p className="lp-mono lp-ticket-id">ID: [TIKET-ID-PLACEHOLDER]</p>
              </div>
              <div className="lp-ticket-qr">
                <img src={TICKET_SVG} alt="Contoh kode QR tiket (placeholder)" className="lp-qr-img" width="180" height="180" />
                <p className="lp-mono lp-qr-note">QR contoh/placeholder</p>
              </div>
            </div>
            <p className="lp-body-sm lp-muted">Ini contoh tampilan tiket. {/* TODO API: GET /events/:id/ticket */}</p>
          </div>
        </div>
      )}
    </div>
  );
}
