// Pure JS port of the pixel-art raster engine from reference/pixel-park-footer.md

export function clamp(v, a, b) {
  return v < a ? a : v > b ? b : v;
}

export function smoothstep(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hexToRgb(hex) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex).trim());
  if (!m) return [0, 0, 0];
  let s = m[1];
  if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
  const n = parseInt(s, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex(c) {
  return (
    '#' +
    c
      .slice(0, 3)
      .map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0'))
      .join('')
  );
}

export function mixRgb(a, b, t) {
  const k = clamp(t, 0, 1);
  return [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
  ];
}

/** Integer lattice hash in [0, 1). */
export function hash2(x, y, s) {
  let h =
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(s | 0, 982451653);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

export function vnoise(x, y, s) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = hash2(xi, yi, s);
  const b = hash2(xi + 1, yi, s);
  const c = hash2(xi, yi + 1, s);
  const d = hash2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export function fbm(x, y, s) {
  return (
    vnoise(x, y, s) * 0.55 +
    vnoise(x * 2.03, y * 2.03, s + 17) * 0.3 +
    vnoise(x * 4.1, y * 4.1, s + 31) * 0.15
  );
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export function bayer(x, y) {
  return (BAYER[((y | 0) & 3) * 4 + ((x | 0) & 3)] + 0.5) / 16;
}

/**
 * Colour from a ramp, ordered-dithered between neighbouring steps.
 * A `spread` under 1 narrows the dithered band for crisp hand-pixelled edges.
 */
export function pickRamp(ramp, t, x, y, spread = 1) {
  const n = ramp.length;
  if (!n) return [0, 0, 0];
  const f = clamp(t, 0, 1) * (n - 1);
  const i = Math.floor(f);
  return ramp[
    Math.min(n - 1, f - i > 0.5 + (bayer(x, y) - 0.5) * spread ? i + 1 : i)
  ];
}

export function makeRaster(w, h) {
  const iw = Math.max(0, Math.floor(w));
  const ih = Math.max(0, Math.floor(h));
  return { w: iw, h: ih, d: new Uint8ClampedArray(iw * ih * 4) };
}

export function setPx(r, x, y, c, a = 1) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  if (ix < 0 || iy < 0 || ix >= r.w || iy >= r.h || a <= 0) return;
  const i = (iy * r.w + ix) * 4;
  if (a >= 1) {
    r.d[i] = c[0];
    r.d[i + 1] = c[1];
    r.d[i + 2] = c[2];
    r.d[i + 3] = 255;
    return;
  }
  const da = r.d[i + 3] / 255;
  const oa = a + da * (1 - a);
  for (let k = 0; k < 3; k++) {
    r.d[i + k] = oa ? (c[k] * a + r.d[i + k] * da * (1 - a)) / oa : 0;
  }
  r.d[i + 3] = oa * 255;
}

export function getPx(r, x, y) {
  const ix = clamp(Math.floor(x), 0, r.w - 1);
  const iy = clamp(Math.floor(y), 0, r.h - 1);
  const i = (iy * r.w + ix) * 4;
  return [r.d[i], r.d[i + 1], r.d[i + 2], r.d[i + 3]];
}

export function putRaster(cv, r) {
  cv.width = r.w;
  cv.height = r.h;
  const ctx = cv.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  const img = ctx.createImageData(r.w, r.h);
  img.data.set(r.d);
  ctx.putImageData(img, 0, 0);
}

/** Light spilling onto what is already painted, quantised to 3 Bayer bands. */
export function addGlow(r, cx, cy, rad, c, strength) {
  const x0 = Math.floor(cx - rad);
  const x1 = Math.ceil(cx + rad);
  const y0 = Math.floor(cy - rad);
  const y1 = Math.ceil(cy + rad);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (x < 0 || y < 0 || x >= r.w || y >= r.h) continue;
      const d = Math.hypot(x - cx, y - cy) / rad;
      if (d >= 1) continue;
      const k = strength * (1 - d) * (1 - d);
      const q = Math.floor(k * 3 + bayer(x, y)) / 3;
      if (q <= 0) continue;
      const i = (y * r.w + x) * 4;
      for (let j = 0; j < 3; j++) {
        r.d[i + j] = Math.min(255, r.d[i + j] + (c[j] - r.d[i + j] * 0.35) * q);
      }
    }
  }
}

/**
 * Foliage: overlapping crowns shaded from a light direction, broken into
 * small leaf clumps (jittered cell grid) with ragged leafy edges.
 */
export function paintLeaves(r, leaves, ramp, seed, lx, ly, clump = 4) {
  const ll = Math.hypot(lx, ly) || 1;
  const nx = lx / ll;
  const ny = ly / ll;
  for (const b of leaves) {
    const x0 = Math.floor(b.x - b.r - 2);
    const x1 = Math.ceil(b.x + b.r + 2);
    const y0 = Math.max(0, Math.floor(b.y - b.r - 2));
    const y1 = Math.min(r.h - 1, Math.ceil(b.y + b.r + 2));
    for (let y = y0; y <= y1; y++) {
      for (let x = Math.max(0, x0); x <= Math.min(r.w - 1, x1); x++) {
        const dx = x - b.x;
        const dy = y - b.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        const edge =
          b.r * (0.82 + 0.32 * vnoise(x / 3.4, y / 3.4, seed)) +
          (hash2(x, y, seed + 1) - 0.5) * 1.6;
        if (d > edge) continue;
        const cx = Math.floor(x / clump);
        const cy = Math.floor(y / clump);
        let best = 1e9;
        let bx = 0;
        let by = 0;
        for (let j = -1; j <= 1; j++) {
          for (let i = -1; i <= 1; i++) {
            const px =
              (cx + i + 0.15 + 0.7 * hash2(cx + i, cy + j, seed + 3)) * clump;
            const py =
              (cy + j + 0.15 + 0.7 * hash2(cx + i, cy + j, seed + 4)) * clump;
            const q = (x - px) * (x - px) + (y - py) * (y - py);
            if (q < best) {
              best = q;
              bx = x - px;
              by = y - py;
            }
          }
        }
        const local = (bx * nx + by * ny) / clump;
        const n = (dx * nx + dy * ny) / Math.max(1, b.r);
        const rim = d / Math.max(1, edge);
        const t =
          0.42 +
          0.4 * n +
          0.2 * local -
          0.26 * rim * rim -
          0.12 * (best / (clump * clump)) +
          0.14 * (vnoise(x / 1.6, y / 1.6, seed + 5) - 0.5) +
          b.lift;
        setPx(r, x, y, pickRamp(ramp, t, x, y, 0.4));
      }
    }
  }
}

export function drawSprite(
  r,
  rows,
  map,
  x,
  y,
  flip = false,
  tint = null,
  dim = 0
) {
  const w = rows[0]?.length ?? 0;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const cache = {};
  for (let j = 0; j < rows.length; j++) {
    for (let i = 0; i < w; i++) {
      const ch = rows[j][flip ? w - 1 - i : i];
      if (ch === '.' || !(ch in map)) continue;
      if (!cache[ch]) {
        cache[ch] = tint
          ? mixRgb(hexToRgb(map[ch]), tint, dim)
          : hexToRgb(map[ch]);
      }
      setPx(r, ix + i, iy + j, cache[ch]);
    }
  }
}
