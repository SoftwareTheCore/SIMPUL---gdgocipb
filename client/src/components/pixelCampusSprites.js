import { hexToRgb, mixRgb, rgbToHex, mulberry32, hash2 } from './pixelCampusEngine';

// String sprite definitions matching reference/pixel-park-footer.md
// (Characters & birds only; bikes and bus intentionally omitted.)
export const SPRITES = {
  walker: [
    '.hhh.',
    '.sss.',
    '.kkk.',
    'ccccC',
    'ccccC',
    'cccCC',
    's.cC.',
    '.pp..',
    '.p.p.',
    '.p.p.',
    'bb.bb',
  ],
  walkerAlt: [
    '.hhh.',
    '.sss.',
    '.kkk.',
    'ccccC',
    'ccccC',
    'cccCC',
    '.scC.',
    '.ppp.',
    '..pp.',
    '..pp.',
    '..bb.',
  ],
  walkerStand: [
    '.hhh.',
    '.sss.',
    '.kkk.',
    'ccccC',
    'ccccC',
    'cccCC',
    '.scC.',
    '.ppp.',
    '.p.p.',
    '.p.p.',
    'bb.bb',
  ],
  walkerWave: [
    's.hhh',
    's.sss',
    '.kkk.',
    'scccC',
    '.cccC',
    '.ccCC',
    '..cC.',
    '.ppp.',
    '.p.p.',
    '.p.p.',
    'bb.bb',
  ],
  sitter: [
    '.hhh.',
    '.sss.',
    '.kkk.',
    'ccccC',
    'cccCC',
    '.pppp',
    'bb..b',
  ],
  laptop: [
    'llll',
    'lssl',
  ],
  book: [
    'nnn',
    'nwn',
  ],
  lamp: [
    '.mmm.',
    'mLLLm',
    'mLLLm',
    '.mmm.',
    '..m..',
    '..m..',
    '..m..',
    '..m..',
    '..m..',
    '..m..',
    '..m..',
    '..m..',
    '..m..',
    '..m..',
    '.mmm.',
    'mmmmm',
  ],
  birdA: [
    'v...v',
    '.v.v.',
    '..V..',
  ],
  birdB: [
    '.....',
    'vVvVv',
    '.....',
  ],
  birdC: [
    '.....',
    '.vVv.',
    'v...v',
  ],
};

const COATS = ['#2f62eb', '#c8383a', '#e8b93a', '#3f8a5a', '#e7e2d8', '#7a3f8a', '#d86b2c', '#2a8c9e'];
const HATS = ['#1f1a18', '#2c1e16', '#4a3525', '#1d2a4a', '#e7e2d8', '#5c3c2e'];
const SKINS = ['#f0c7a6', '#e6b892', '#d7a47c'];

function dress(i) {
  const coat = COATS[(i * 3 + 2) % COATS.length];
  return {
    h: HATS[(i + 1) % HATS.length],
    s: SKINS[i % SKINS.length],
    k: COATS[(i + 3) % COATS.length],
    c: coat,
    C: rgbToHex(mixRgb(hexToRgb(coat), [12, 20, 40], 0.35)),
    p: i % 2 === 0 ? '#1f2940' : '#353d4e',
    b: '#0f1422',
    l: '#6f85a6',
    n: '#8c3b32',
    w: '#f4efe6',
  };
}

function blitInt(ctx, rows, map, x, y, flip = false) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const w = rows[0]?.length ?? 0;
  for (let j = 0; j < rows.length; j++) {
    for (let i = 0; i < w; i++) {
      const ch = rows[j][flip ? w - 1 - i : i];
      if (ch === '.' || !(ch in map)) continue;
      ctx.fillStyle = map[ch];
      ctx.fillRect(ix + i, iy + j, 1, 1);
    }
  }
}

function stand(ctx, rows, map, x, fy, flip = false, dy = 0, night = false) {
  const ix = Math.round(x);
  const ify = Math.round(fy);
  ctx.fillStyle = night ? 'rgba(8, 16, 28, 0.45)' : 'rgba(20, 42, 24, 0.30)';
  ctx.fillRect(ix, ify, rows[0].length, 1);
  blitInt(ctx, rows, map, ix, ify - rows.length + dy, flip);
}

const nfr = (t, fps, ph) => Math.floor((t + ph) * fps);

const tri = (s, d) => {
  const L = Math.max(1, 2 * d);
  const m = ((s % L) + L) % L;
  return m < d ? [m, false] : [L - m, true];
};

function roadCenterAt(x, W, H) {
  const u = x / Math.max(1, W);
  return (
    H * 0.855 -
    Math.sin(u * Math.PI) * (H * 0.055) +
    Math.sin(u * Math.PI * 2) * (H * 0.015)
  );
}

export function createCampusCast(W, H, phase, lamps = [], seed = 7) {
  const rand = mulberry32(seed + 23);
  const ph = () => rand() * 30;
  const night = phase === 'malam';
  const dusk = phase === 'sore';
  const X = (u) => Math.round(W * u);
  const actors = [];
  let who = 0;

  // 1. Pacing student walkers along the curved campus road
  const addPacer = (u0, u1, fps, yOff = 0) => {
    const map = dress(who++);
    const x0 = X(u0);
    const D = Math.max(4, Math.abs(X(u1) - x0));
    const sx = u1 < u0 ? -1 : 1;
    const p = ph();
    actors.push({
      fy: Math.round(roadCenterAt((x0 + X(u1)) * 0.5, W, H)) + yOff,
      draw(ctx, t) {
        const n = nfr(t, fps, p);
        const [s, back] = tri(n, D);
        const wx = x0 + sx * s;
        const wy = Math.round(roadCenterAt(wx, W, H)) + yOff;
        const rows = n % 2 === 0 ? SPRITES.walker : SPRITES.walkerAlt;
        stand(ctx, rows, map, wx, wy, back !== (sx < 0), 0, night);
      },
    });
  };

  addPacer(0.18, 0.42, 7, 1);
  addPacer(0.82, 0.58, 6, 1);
  if (!night) {
    addPacer(0.32, 0.68, 8, 3);
    addPacer(0.62, 0.46, 7, -1);
  }

  // 2. Chatting / waving pair near the octagonal flagpole plaza
  {
    const a = dress(who++);
    const b = dress(who++);
    const ax = X(0.45);
    const bx = ax + 7;
    const fy = Math.round(H * 0.805);
    const p = ph();
    actors.push({
      fy,
      draw(ctx, t) {
        const n = nfr(t, 2, p);
        const wave = n % 8 === 3 || n % 8 === 4;
        stand(ctx, wave ? SPRITES.walkerWave : SPRITES.walkerStand, a, ax, fy, false, 0, night);
        stand(ctx, n % 6 === 5 ? SPRITES.walkerWave : SPRITES.walkerStand, b, bx, fy, true, 0, night);
        if (!night && n % 5 < 2) {
          ctx.fillStyle = 'rgba(255,255,255,0.88)';
          ctx.fillRect(ax + 2, fy - 14, 2, 1);
        }
      },
    });
  }

  // 3. Students sitting & relaxing on the green campus lawn (with laptop / book)
  const sitSpots = night
    ? [[0.34, 0.94]]
    : [
        [0.29, 0.935],
        [0.33, 0.95],
        [0.67, 0.94],
        [0.71, 0.95],
      ];

  for (let i = 0; i < sitSpots.length; i++) {
    const [su, sv] = sitSpots[i];
    const map = dress(who++);
    const sx = X(su);
    const sy = Math.round(H * sv);
    const flip = su > 0.5;
    const hasLaptop = i % 2 === 0;
    const p = ph();
    actors.push({
      fy: sy,
      draw(ctx, t) {
        const bob = nfr(t, 2, p) % 6 === 0 ? 0 : 0;
        stand(ctx, SPRITES.sitter, map, sx, sy, flip, bob, night);
        const itemRows = hasLaptop ? SPRITES.laptop : SPRITES.book;
        const itemX = flip ? sx - 3 : sx + 4;
        const itemY = sy - 2;
        blitInt(ctx, itemRows, map, itemX, itemY, false);
        if (hasLaptop && night) {
          ctx.fillStyle = 'rgba(180,220,255,0.5)';
          ctx.fillRect(itemX + 1, itemY - 1, 2, 1);
        }
      },
    });
  }

  // Sort ground actors back-to-front by feet y coordinate
  actors.sort((a, b) => a.fy - b.fy);

  // 4. Flapping birds gliding across the open sky
  const birdCount = night ? 0 : 4;
  const birds = Array.from({ length: birdCount }, (_, i) => ({
    x: Math.round(W * (0.18 + rand() * 0.64)),
    y: Math.round(H * (0.09 + rand() * 0.2)),
    dir: i % 2 === 0 ? 1 : -1,
    speed: 7 + rand() * 6,
    fps: 4.5 + rand() * 2,
    ph: ph(),
  }));

  // 5. Subtle twinkling stars during malam phase
  const stars = [];
  if (night) {
    const horizon = Math.round(H * 0.62);
    for (let i = 0; i < 16; i++) {
      stars.push([
        Math.floor(rand() * W),
        Math.floor(rand() * horizon * 0.6),
        rand() * 12,
      ]);
    }
  }

  return { W, H, phase, night, dusk, actors, birds, stars, lamps };
}

export function updateAndDrawSprites(ctx, cast, dt, t) {
  const { W, H, night, dusk, actors, birds, stars, lamps } = cast;
  ctx.clearRect(0, 0, W, H);

  // Twinkling stars at night
  if (night) {
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy, sp] = stars[i];
      const on = Math.floor(t * 2 + sp) % 4;
      if (on === 0) continue;
      ctx.fillStyle = on === 3 ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.5)';
      ctx.fillRect(sx, sy, 1, 1);
    }
  }

  // Subtle flickering lamp halo during dusk / night
  if ((night || dusk) && lamps.length) {
    for (const [lx, ly, ls] of lamps) {
      const f = (night ? 0.14 : 0.08) + 0.04 * Math.sin(t * 6 + lx) * Math.sin(t * 2.9 + ly);
      ctx.fillStyle = 'rgba(255, 224, 148, ' + f.toFixed(3) + ')';
      const rr = Math.round(4 * ls);
      ctx.fillRect(lx - rr, ly - rr + 1, rr * 2 + 1, rr * 2 - 1);
      ctx.fillRect(lx - rr + 1, ly - rr, rr * 2 - 1, rr * 2 + 1);
    }
  }

  // Birds gliding across sky (integer pixel steps, 3-frame flap cycle)
  const birdCol = dusk ? '#2d2438' : '#1f2b3d';
  const birdMap = { v: birdCol, V: birdCol };
  const flapSeq = [SPRITES.birdA, SPRITES.birdB, SPRITES.birdC, SPRITES.birdB];
  for (const b of birds) {
    const bx = Math.round(b.x + b.dir * t * b.speed);
    const wrappedX = ((bx + 12) % (W + 24) + (W + 24)) % (W + 24) - 12;
    const by = Math.round(b.y + (hash2(Math.floor(t * 1.2 + b.ph), 2, 7) > 0.5 ? 0 : 1));
    const rows = flapSeq[nfr(t, b.fps, b.ph) % flapSeq.length];
    blitInt(ctx, rows, birdMap, wrappedX, by, b.dir < 0);
  }

  // Ground characters (walkers + chatting pair + lawn sitters)
  for (const actor of actors) {
    actor.draw(ctx, t);
  }
}
