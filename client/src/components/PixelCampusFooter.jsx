import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';
import { BRAND } from '../config/brand';
import { putRaster } from './pixelCampusEngine';
import { getHourFromLocation, getPhase, paintCampusScene } from './pixelCampusScene';
import { createCampusCast, updateAndDrawSprites } from './pixelCampusSprites';
import './PixelCampusFooter.css';

const NAV_LINKS = [
  { label: 'Beranda', href: '#beranda' },
  { label: 'Fitur', href: '#fitur' },
  { label: 'Cara Kerja', href: '#tentang' },
  { label: 'Testimoni', href: '#cerita' },
];

const FEATURE_LINKS = [
  { label: 'Campus Radar', to: '/login' },
  { label: 'Open Party', to: '/login' },
  { label: `Asisten ${BRAND.aiPersona}`, to: '/login' },
  { label: 'Event Kampus', to: '/login' },
];

const SOCIAL_LINKS = [
  // TODO: ganti "#" dengan URL akun resmi SIMPUL.
  { label: 'Instagram', href: '#', icon: 'instagram' },
  { label: 'GitHub', href: '#', icon: 'github' },
  { label: 'LinkedIn', href: '#', icon: 'linkedin' },
  { label: 'X', href: '#', icon: 'x' },
];

function SocialIcon({ name }) {
  const common = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
  if (name === 'instagram') return (<svg {...common}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" /></svg>);
  if (name === 'github') return (<svg {...common}><path d="M9 19c-4 1.2-4-2-5.5-2.4M14.5 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.7-1.4 5.7-6a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2S17.3 2.8 15 4.4a11.3 11.3 0 0 0-6 0C6.7 2.8 5.7 3.1 5.7 3.1a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 4.3 9.5c0 4.6 2.9 5.7 5.7 6-.6.6-.6 1.2-.5 2V21" /></svg>);
  if (name === 'linkedin') return (<svg {...common}><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></svg>);
  return (<svg {...common}><path d="M4 4l11.5 16H20L8.5 4H4z" /><path d="M4 20l6.5-6.5M13.5 10.5L20 4" /></svg>);
}

function getDisplayDate() {
  const display = new Date();
  if (import.meta.env.DEV) {
    const raw = new URLSearchParams(window.location.search).get('jam');
    if (raw !== null && raw !== '') {
      const n = Number(raw);
      if (Number.isFinite(n)) display.setHours(((Math.floor(n) % 24) + 24) % 24, 0, 0, 0);
    }
  }
  return display;
}

export default function PixelCampusFooter() {
  const wrapRef = useRef(null);
  const staticRef = useRef(null);
  const spriteRef = useRef(null);
  const [phase, setPhase] = useState(() => getPhase(getHourFromLocation()));
  const [clockTick, setClockTick] = useState(0);

  useEffect(() => {
    const update = () => {
      setPhase(getPhase(getHourFromLocation()));
      setClockTick((t) => t + 1);
    };
    update();
    const id = window.setInterval(update, 30_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    const staticCanvas = staticRef.current;
    const spriteCanvas = spriteRef.current;
    if (!wrap || !staticCanvas || !spriteCanvas) return;
    const dctx = spriteCanvas.getContext('2d');
    if (!dctx) return;

    const reduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lastKey = '';
    let cast = null;
    let raf = 0;
    let lastT = 0;
    let visible = true;
    let timer = 0;

    const place = (cv, W, H, px) => {
      cv.style.width = `${W * px}px`;
      cv.style.height = `${H * px}px`;
      cv.style.left = '0px';
      cv.style.top = '0px';
    };

    const drawStatic = () => {
      const cw = wrap.clientWidth;
      const ch = wrap.clientHeight;
      if (!cw || !ch) return;
      const px = Math.max(2, Math.round(cw / 340));
      const W = Math.ceil(cw / px);
      const H = Math.ceil(ch / px);
      const now = getDisplayDate();
      const key = `${W}x${H}:${phase}:${now.getHours()}:${Math.floor(now.getMinutes() / 5)}`;
      if (key === lastKey) return;
      lastKey = key;

      const scene = paintCampusScene(W, H, phase, now, 7);
      putRaster(staticCanvas, scene.bg);
      place(staticCanvas, W, H, px);

      spriteCanvas.width = W;
      spriteCanvas.height = H;
      dctx.imageSmoothingEnabled = false;
      place(spriteCanvas, W, H, px);

      cast = createCampusCast(W, H, phase, scene.lamps, 7);
      updateAndDrawSprites(dctx, cast, 0, 0);
    };

    drawStatic();

    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        window.clearTimeout(timer);
        timer = window.setTimeout(drawStatic, lastKey ? 150 : 0);
      });
      ro.observe(wrap);
    }

    let io = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver((entries) => {
        for (const e of entries) visible = e.isIntersecting;
      });
      io.observe(wrap);
    }

    if (!reduced) {
      const loop = (now) => {
        raf = window.requestAnimationFrame(loop);
        if (!visible || !cast || now - lastT < 33) return;
        lastT = now;
        updateAndDrawSprites(dctx, cast, 0.033, now / 1000);
      };
      raf = window.requestAnimationFrame(loop);
    }

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      ro?.disconnect();
      io?.disconnect();
    };
  }, [phase, clockTick]);

  const year = new Date().getFullYear();
  const phaseLabel =
    phase === 'pagi'
      ? 'Pagi di kampus'
      : phase === 'siang'
      ? 'Siang di kampus'
      : phase === 'sore'
      ? 'Sore di kampus'
      : 'Malam di kampus';

  return (
    <footer className="pcf" aria-label="Footer SIMPUL">
      <div className="pcf-top">
        <div className="pcf-brand">
          <div className="pcf-logo">
            <Logo variant="horizontal" />
          </div>
          <p className="pcf-note">Ekosistem kampus IPB dalam satu tempat: koneksi, komunitas, dan event.</p>
          <div className="pcf-socials" aria-label="Media sosial">
            {SOCIAL_LINKS.map((s) => (
              <a key={s.label} className="pcf-social" href={s.href} aria-label={s.label} title={s.label} target={s.href === '#' ? undefined : '_blank'} rel={s.href === '#' ? undefined : 'noreferrer noopener'}>
                <SocialIcon name={s.icon} />
              </a>
            ))}
          </div>
        </div>

        <div className="pcf-cols">
          <div className="pcf-col">
            <p className="pcf-head">Navigasi</p>
            {NAV_LINKS.map((l) => <a key={l.href} className="pcf-link" href={l.href}>{l.label}</a>)}
          </div>
          <div className="pcf-col">
            <p className="pcf-head">Fitur</p>
            {FEATURE_LINKS.map((l) => <Link key={l.label} className="pcf-link" to={l.to}>{l.label}</Link>)}
          </div>
          <div className="pcf-col">
            <p className="pcf-head">Akun</p>
            <Link className="pcf-btn pcf-btn-primary" to="/register">Daftar</Link>
            <Link className="pcf-btn pcf-btn-ghost" to="/login">Masuk</Link>
          </div>
        </div>
      </div>

      <div className="pcf-scene" ref={wrapRef} aria-hidden="true">
        <canvas ref={staticRef} className="pcf-canvas pcf-canvas-static" />
        <canvas ref={spriteRef} className="pcf-canvas pcf-canvas-sprites" />
        <div className="pcf-scene-overlay" />
        <div className="pcf-scene-caption">
          <span className="pcf-scene-pill">{phaseLabel}</span>
        </div>
      </div>

      <div className="pcf-bottom">
        <span>© {year} {BRAND.name}</span>
        <span className="pcf-bottom-note">Dibuat untuk komunitas kampus IPB.</span>
      </div>
    </footer>
  );
}
