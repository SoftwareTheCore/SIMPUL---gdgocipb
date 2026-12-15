import React, { useEffect, useId, useRef, useState } from 'react';

const VBW = 1271;
const VBH = 599;

const RUIXEN_STOPS = [
  { offset: 0, color: '#340B05' },
  { offset: 0.1827, color: '#0358F7' },
  { offset: 0.2837, color: '#5092C7' },
  { offset: 0.4135, color: '#E1ECFE' },
  { offset: 0.5866, color: '#FFD400' },
  { offset: 0.6827, color: '#FA3D1D' },
  { offset: 0.8029, color: '#FD02F5' },
  { offset: 1, color: '#FFC0FD00' },
];

function bellHeights(n, peak, valley) {
  const out = [];
  const mid = (n - 1) / 2;
  for (let i = 0; i < n; i += 1) {
    const t = mid === 0 ? 0 : Math.abs(i - mid) / mid;
    const eased = 1 - t ** 1.24;
    out.push(peak * VBH * (valley + (1 - valley) * eased));
  }
  return out;
}

const clamp01 = (v) => Math.max(0, Math.min(1, v));

export function RuixenGradientFooter({
  children,
  gradientHeight = '38vh',
  minReveal = 0.045,
  bars = 9,
  blur = 15,
  peak = 0.98,
  valley = 0.55,
  stops = RUIXEN_STOPS,
  className = '',
  style,
}) {
  const uid = useId().replace(/:/g, '');
  const bandRef = useRef(null);
  const [progress, setProgress] = useState(minReveal);

  useEffect(() => {
    const el = bandRef.current;
    if (!el) return undefined;

    const doc = el.ownerDocument;
    const win = doc.defaultView || window;
    const measure = () => {
      const h = el.offsetHeight || 1;
      const left = doc.documentElement.scrollHeight - win.innerHeight - win.scrollY;
      const t = clamp01((h - left) / h);
      setProgress(minReveal + (1 - minReveal) * t);
    };

    measure();
    win.addEventListener('scroll', measure, { passive: true });
    win.addEventListener('resize', measure, { passive: true });
    return () => {
      win.removeEventListener('scroll', measure);
      win.removeEventListener('resize', measure);
    };
  }, [minReveal]);

  const colW = VBW / bars;

  return (
    <footer className={className} style={{ paddingBottom: gradientHeight, ...style }}>
      <div style={{ position: 'relative', zIndex: 2 }}>{children}</div>

      <div
        ref={bandRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          height: gradientHeight,
          pointerEvents: 'none',
          transformOrigin: 'bottom',
          transform: `scaleY(${progress})`,
          willChange: 'transform',
          zIndex: 1,
        }}
      >
        <svg
          style={{ height: '100%', width: '100%', display: 'block' }}
          viewBox={`0 0 ${VBW} ${VBH}`}
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id={`grad-${uid}`} x1="0" y1="1" x2="0" y2="0">
              {stops.map((s, i) => (
                <stop key={i} offset={s.offset} stopColor={s.color} />
              ))}
            </linearGradient>
            <filter id={`blur-${uid}`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation={blur} />
            </filter>
          </defs>
          {bellHeights(bars, peak, valley).map((barH, i) => (
            <g key={i} filter={`url(#blur-${uid})`}>
              <rect
                x={i * colW}
                y={VBH - barH}
                width={colW * 1.23}
                height={barH}
                fill={`url(#grad-${uid})`}
              />
            </g>
          ))}
        </svg>
      </div>
    </footer>
  );
}
