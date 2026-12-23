import {
  clamp,
  mulberry32,
  hexToRgb,
  mixRgb,
  hash2,
  vnoise,
  fbm,
  pickRamp,
  makeRaster,
  setPx,
  addGlow,
  paintLeaves,
  drawSprite,
} from './pixelCampusEngine';
import { SPRITES } from './pixelCampusSprites';

export function getPhase(hour) {
  const h = ((hour % 24) + 24) % 24;
  if (h >= 5 && h < 10) return 'pagi';
  if (h >= 10 && h < 15) return 'siang';
  if (h >= 15 && h < 18) return 'sore';
  return 'malam';
}

export function getHourFromLocation() {
  if (import.meta.env.DEV) {
    const raw = new URLSearchParams(window.location.search).get('jam');
    if (raw !== null && raw !== '') {
      const n = Number(raw);
      if (Number.isFinite(n)) return ((Math.floor(n) % 24) + 24) % 24;
    }
  }
  return new Date().getHours();
}

const RAMPS = {
  pagi: {
    sky: ['#6ba3d6', '#8abae4', '#a9d0ed', '#cbe2f2', '#e7eff5', '#f7ebe2'],
    mountain: ['#6a83a4', '#8198b6', '#9bb0c8', '#b7c7d8', '#d4e0e9'],
    grass: ['#2f5829', '#3f7333', '#528e3d', '#6ca847', '#88be56', '#a4ce6b'],
    roof: ['#3c1a1c', '#572427', '#733034', '#8f3e41', '#a65050', '#bc6866'],
    brick: ['#3a1d20', '#54272a', '#6e3437', '#874344', '#9e5656'],
    trim: ['#b6bac4', '#d4d7de', '#eaecf0', '#f9f9fa'],
    wall: ['#8b8f9c', '#adb1bc', '#cdd0d8', '#e5e7ec'],
    winDark: ['#1f293b', '#2b3a52', '#3d506e', '#567093'],
    winLit: ['#d8e6f3', '#edf4fa'],
    plaza: ['#7a3b34', '#984e45', '#b5655a', '#cf8074'],
    road: ['#565a62', '#6f737b', '#888c94', '#a2a5ac'],
    leavesFar: ['#243f2d', '#31543a', '#406c47', '#548554', '#6b9c64'],
    leaves: ['#172b1d', '#213f26', '#2e5730', '#41733b', '#5a9046', '#79ad55', '#9bc66d'],
    bark: '#2c1e16',
    barkHi: '#4a3525',
    cloud: ['#d7e4ef', '#ecf2f7', '#ffffff'],
    sun: [255, 232, 168],
    sunGlow: [255, 224, 150],
    litWindows: false,
    lampLit: false,
    stars: false,
  },
  siang: {
    sky: ['#3e89cf', '#58a0df', '#76b6ea', '#99cbf2', '#bfe0f8', '#dceefa'],
    mountain: ['#56769c', '#6e8db0', '#89a5c3', '#a5bdd4', '#c5d7e6'],
    grass: ['#2b5424', '#3d6f2e', '#518b38', '#6da741', '#8cbf4f', '#abd164'],
    roof: ['#351518', '#4f1f23', '#6b2a2f', '#87383d', '#a24a4c', '#bc6362'],
    brick: ['#33181b', '#4d2225', '#682f33', '#823f42', '#9c5253'],
    trim: ['#b2b8c4', '#cfd4dd', '#e7eaf0', '#fbfcfd'],
    wall: ['#868d9b', '#a8afbc', '#c8cdd7', '#e2e5eb'],
    winDark: ['#182230', '#233145', '#32455f', '#465e7e'],
    winLit: ['#96c3e2', '#cfe5f5'],
    plaza: ['#7b372f', '#9c4c42', '#bb6458', '#d47f72'],
    road: ['#52565e', '#696e77', '#838790', '#9da1a9'],
    leavesFar: ['#1e3b25', '#2a5031', '#38693d', '#4c844a', '#659f58'],
    leaves: ['#132718', '#1d3a20', '#2a522a', '#3d6f35', '#558e40', '#74ac4e', '#99c765'],
    bark: '#261a12',
    barkHi: '#463222',
    cloud: ['#d3e6f6', '#ebf4fc', '#ffffff'],
    sun: [255, 246, 186],
    sunGlow: [255, 242, 165],
    litWindows: false,
    lampLit: false,
    stars: false,
  },
  sore: {
    sky: ['#304a7d', '#556594', '#86789c', '#bd878c', '#e49f77', '#f7c589'],
    mountain: ['#414161', '#585070', '#72607c', '#917488', '#b58d94'],
    grass: ['#223e21', '#315529', '#446d30', '#5b8736', '#769f41', '#95b253'],
    roof: ['#2c1318', '#441b21', '#5e242a', '#7a3034', '#943e3e', '#b0564d'],
    brick: ['#2b1419', '#421e23', '#5c292e', '#763639', '#914644'],
    trim: ['#9d9291', '#bfb1aa', '#ded0c4', '#f4e8da'],
    wall: ['#756c70', '#978b8c', '#b7a9a5', '#d3c5bd'],
    winDark: ['#242336', '#332e46', '#463d58', '#60516b'],
    winLit: ['#f4b56a', '#ffe09e'],
    plaza: ['#63302b', '#7f4138', '#9b5548', '#b86d5b'],
    road: ['#48454d', '#5e5a61', '#756f75', '#8f878b'],
    leavesFar: ['#1c2e25', '#283f2e', '#375436', '#4b6c3f', '#65844a'],
    leaves: ['#122019', '#1b3120', '#274627', '#385f2e', '#4f7a35', '#6e9740', '#94b252'],
    bark: '#201511',
    barkHi: '#3d281f',
    cloud: ['#cf9b98', '#eeb99f', '#ffdfb8'],
    sun: [255, 204, 118],
    sunGlow: [255, 174, 96],
    litWindows: true,
    lampLit: true,
    stars: false,
  },
  malam: {
    sky: ['#070e24', '#0d193d', '#152759', '#1f3773', '#2d4b8c'],
    mountain: ['#0e1a36', '#152448', '#1e325c', '#294170', '#385386'],
    grass: ['#0c1c17', '#132a20', '#1b3b29', '#254e34', '#336241', '#44764e'],
    roof: ['#170c14', '#26131d', '#371b26', '#492530', '#5b303a', '#6e3d44'],
    brick: ['#1a0e16', '#291520', '#3a1e29', '#4d2833', '#61343e'],
    trim: ['#4b556b', '#67738b', '#8692a9', '#a9b3c6'],
    wall: ['#2c3448', '#3c455c', '#4f5a73', '#66728c'],
    winDark: ['#0e1526', '#151e34', '#1d2945'],
    winLit: ['#e8a642', '#ffd16e', '#ffecb3'],
    plaza: ['#332026', '#452b31', '#58383d', '#6d474b'],
    road: ['#1e2433', '#2a3142', '#373f52', '#475066'],
    leavesFar: ['#0a1521', '#10202e', '#172c3a', '#213a46', '#2d4b54'],
    leaves: ['#071019', '#0c1b24', '#132830', '#1b383c', '#264b48', '#366155', '#4b7965'],
    bark: '#0b0e18',
    barkHi: '#1c263d',
    cloud: ['#1b2c52', '#263b69'],
    sun: [244, 240, 212],
    sunGlow: [170, 194, 242],
    litWindows: true,
    lampLit: true,
    stars: true,
  },
};

function toRamp(hexList) {
  return hexList.map(hexToRgb);
}

function drawRect(r, x, y, w, h, c, a = 1) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = x0 + Math.floor(w);
  const y1 = y0 + Math.floor(h);
  for (let py = y0; py < y1; py++) {
    for (let px = x0; px < x1; px++) {
      setPx(r, px, py, c, a);
    }
  }
}

function drawDisk(r, cx, cy, rad, c, a = 1) {
  const icx = Math.floor(cx);
  const icy = Math.floor(cy);
  const rr = Math.floor(rad);
  for (let dy = -rr; dy <= rr; dy++) {
    for (let dx = -rr; dx <= rr; dx++) {
      if (dx * dx + dy * dy <= rr * rr + Math.floor(rr * 0.4)) {
        setPx(r, icx + dx, icy + dy, c, a);
      }
    }
  }
}

function drawIntLine(r, x0, y0, x1, y1, c) {
  let ix0 = Math.floor(x0);
  let iy0 = Math.floor(y0);
  const ix1 = Math.floor(x1);
  const iy1 = Math.floor(y1);
  const dx = Math.abs(ix1 - ix0);
  const dy = Math.abs(iy1 - iy0);
  const sx = ix0 < ix1 ? 1 : -1;
  const sy = iy0 < iy1 ? 1 : -1;
  let err = dx - dy;
  for (;;) {
    setPx(r, ix0, iy0, c);
    if (ix0 === ix1 && iy0 === iy1) break;
    const e2 = err * 2;
    if (e2 > -dy) {
      err -= dy;
      ix0 += sx;
    }
    if (e2 < dx) {
      err += dx;
      iy0 += sy;
    }
  }
}

function drawPixelCloud(r, cx, cy, rx, ry, ramp, seed) {
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      const d = dx * dx + dy * dy;
      const puff = vnoise(x / 6, y / 4, seed) * 0.45;
      if (d > 0.72 + puff) continue;
      if (dy > 0.48) continue;
      const t = clamp(0.85 - (dy + 0.5) * 0.65 - d * 0.25 + puff * 0.35, 0, 1);
      setPx(r, x, y, pickRamp(ramp, t, x, y, 0.7));
    }
  }
}

function drawMountains(r, W, H, horizon, pal, seed) {
  const mtnRamp = toRamp(pal.mountain);
  // Far Gunung Salak ridge on the left (mirrors reference/kampus.jpg)
  for (let x = 0; x < W; x++) {
    const u = x / W;
    const salak =
      Math.exp(-Math.pow((u - 0.17) / 0.085, 2)) * (H * 0.27) +
      Math.exp(-Math.pow((u - 0.11) / 0.055, 2)) * (H * 0.14);
    const midRidge =
      Math.exp(-Math.pow((u - 0.56) / 0.24, 2)) * (H * 0.08) +
      fbm(x / 22, 0.5, seed + 12) * (H * 0.06);
    const topY = Math.floor(horizon - Math.max(salak, midRidge) - H * 0.02);
    const peakSpan = Math.max(1, horizon - topY);
    for (let y = Math.max(0, topY); y < horizon; y++) {
      const v = (y - topY) / peakSpan;
      const slopeShade = u < 0.17 ? -0.14 : 0.18;
      const ridgeNoise = (fbm(x / 10, y / 6, seed + 23) - 0.5) * 0.28;
      const t = clamp(0.28 + 0.56 * v + slopeShade * (1 - v * 0.5) + ridgeNoise, 0, 1);
      setPx(r, x, y, pickRamp(mtnRamp, t, x, y, 0.85));
    }
  }

  // Far radio tower silhouette on the left slope (as in kampus.jpg)
  const tx = Math.floor(W * 0.14);
  const tBase = Math.floor(horizon - H * 0.16);
  const tTop = Math.max(4, tBase - Math.floor(H * 0.14));
  const tCol = mixRgb(hexToRgb(pal.mountain[0]), [240, 240, 248], 0.35);
  for (let y = tTop; y < tBase; y++) {
    setPx(r, tx, y, tCol);
    if ((y - tTop) % 4 === 2) {
      const hw = Math.floor(1 + (y - tTop) / 10);
      drawRect(r, tx - hw, y, hw * 2 + 1, 1, tCol);
    }
  }
  setPx(r, tx, tTop - 1, [220, 75, 70]);
}

function drawSideWing(r, x0, baseY, bw, bh, pal, seed, flip) {
  const roofRamp = toRamp(pal.roof);
  const wallRamp = toRamp(pal.wall);
  const trimRamp = toRamp(pal.trim);
  const winDark = toRamp(pal.winDark);
  const winLit = toRamp(pal.winLit);

  const roofH = Math.max(7, Math.floor(bh * 0.42));
  const wallTop = baseY - bh + roofH;

  // Sloped maroon roof with Bayer dithering
  for (let y = baseY - bh; y < wallTop; y++) {
    const u = (y - (baseY - bh)) / Math.max(1, roofH);
    const overhang = Math.floor(u * 4);
    const rx0 = x0 - overhang;
    const rx1 = x0 + bw + overhang;
    for (let x = rx0; x < rx1; x++) {
      const sideT = flip ? 0.32 : 0.62;
      const tile = (y % 2 === 0 ? 0.08 : -0.06) + (hash2(x, y, seed) - 0.5) * 0.14;
      setPx(r, x, y, pickRamp(roofRamp, sideT - u * 0.18 + tile, x, y, 0.7));
    }
  }

  // White eave trim
  drawRect(r, x0 - 2, wallTop, bw + 4, 1, trimRamp[3]);

  // Wall + alternating floors & windows
  for (let y = wallTop + 1; y < baseY; y++) {
    const ry = y - wallTop;
    const isBand = ry % 5 === 0;
    for (let x = x0; x < x0 + bw; x++) {
      if (isBand) {
        setPx(r, x, y, trimRamp[2]);
      } else {
        const colIdx = (x - x0) % 5;
        if (colIdx >= 1 && colIdx <= 3 && ry % 5 >= 2 && ry % 5 <= 3) {
          const lit = pal.litWindows && hash2(Math.floor(x / 5), Math.floor(y / 5), seed + 9) > 0.42;
          setPx(r, x, y, lit ? pickRamp(winLit, 0.7, x, y, 0.5) : pickRamp(winDark, 0.35, x, y, 0.5));
        } else {
          const shade = (x - x0) / Math.max(1, bw);
          setPx(r, x, y, pickRamp(wallRamp, 0.78 - shade * 0.35, x, y, 0.6));
        }
      }
    }
  }
}

/**
 * Iconic Gedung Andi Hakim Nasution (Rektorat IPB) modeled after reference/kampus.jpg:
 * - Large maroon hipped/pyramid roof with textured tiles, darker shadow slope,
 *   and 3 crisp white-trimmed triangular gable openings along its lower edge.
 * - Stepped horizontal tiers widening downward: thick white fascia/lisplang
 *   alternating with dark window bands (lit warm amber at night).
 * - Projecting maroon-brick clock tower at front center with arched upper window,
 *   clock face with real hour/minute hands, and white-pillared porch entrance.
 */
function drawRektorat(r, cx, baseY, bw, pal, hour, minute, seed) {
  const roofRamp = toRamp(pal.roof);
  const brickRamp = toRamp(pal.brick);
  const trimRamp = toRamp(pal.trim);
  const winDark = toRamp(pal.winDark);
  const winLit = toRamp(pal.winLit);

  const k = bw / 108; // ~1.0 at W=360 (1440px viewport)
  const tiers = 4;
  const tierH = Math.max(5, Math.round(5.5 * k));
  const tiersTotalH = tiers * tierH;
  const tiersTop = baseY - tiersTotalH;
  const topTierHalf = Math.round(31 * k);
  const tierStep = Math.round(6 * k);

  // 1. Stepped tiers widening downward (lisplang putih tebal + jendela gelap)
  for (let t = 0; t < tiers; t++) {
    const ty = tiersTop + t * tierH;
    const hw = topTierHalf + t * tierStep;
    const x0 = cx - hw;
    const x1 = cx + hw;
    const fasciaH = Math.max(2, Math.round(2.2 * k));

    // Thick bright-white horizontal fascia / lisplang
    for (let y = ty; y < ty + fasciaH; y++) {
      for (let x = x0; x <= x1; x++) {
        const edgeShade = x > cx + hw * 0.45 ? 1 : x < cx - hw * 0.65 ? 2 : 3;
        const bottomShadow = y === ty + fasciaH - 1 ? -1 : 0;
        setPx(r, x, y, trimRamp[clamp(edgeShade + bottomShadow, 1, trimRamp.length - 1)]);
      }
    }
    // Thin overhang shadow right beneath the lisplang
    for (let x = x0 + 1; x < x1; x++) {
      setPx(r, x, ty + fasciaH, winDark[0]);
    }

    // Dark window band with white vertical columns/mullions
    const winY0 = ty + fasciaH;
    const winY1 = ty + tierH;
    const colSpacing = Math.max(5, Math.round(6 * k));
    for (let y = winY0; y < winY1; y++) {
      for (let x = x0 + 1; x < x1; x++) {
        const rx = x - x0;
        const isMullion = rx % colSpacing === 0;
        if (isMullion) {
          setPx(r, x, y, trimRamp[x > cx ? 1 : 2]);
        } else {
          const cellX = Math.floor(rx / colSpacing);
          const hVal = hash2(cellX, t, seed + 41);
          const lit = pal.litWindows && hVal > (pal.stars ? 0.34 : 0.68);
          if (lit) {
            setPx(r, x, y, pickRamp(winLit, 0.35 + hVal * 0.65, x, y, 0.5));
          } else {
            const sideDark = x > cx + hw * 0.25 ? 0.12 : 0.42;
            const winBandV = (y - winY0) / Math.max(1, winY1 - winY0);
            setPx(r, x, y, pickRamp(winDark, sideDark + winBandV * 0.28, x, y, 0.6));
          }
        }
      }
    }
  }

  // Soft white ground terrace plinth beneath bottom tier
  const plinthHalf = topTierHalf + (tiers - 1) * tierStep + 2;
  drawRect(r, cx - plinthHalf, baseY, plinthHalf * 2 + 1, 1, trimRamp[2]);

  // 2. Large Maroon Pyramid Roof (atap limas)
  const roofBaseHalf = topTierHalf + Math.round(3 * k);
  const roofH = Math.max(26, Math.round(31 * k));
  const roofTopY = tiersTop - roofH;

  for (let dy = 0; dy <= roofH; dy++) {
    const y = roofTopY + dy;
    const progress = dy / Math.max(1, roofH);
    const hw = Math.round(roofBaseHalf * progress);
    for (let dx = -hw; dx <= hw; dx++) {
      const x = cx + dx;
      const onRightSlope = dx > 0;
      const ridgeProximity = Math.abs(dx) / Math.max(1, hw);
      // Genteng horizontal tile courses + fine noise
      const course = dy % 2 === 0 ? 0.08 : -0.07;
      const tileTick = hash2(x, dy, seed + 77) - 0.5;
      const baseShade = onRightSlope
        ? 0.26 - ridgeProximity * 0.12
        : 0.72 - ridgeProximity * 0.16;
      const vertFade = (1 - progress) * 0.14;
      const t = clamp(baseShade + vertFade + course + tileTick * 0.16, 0, 1);
      setPx(r, x, y, pickRamp(roofRamp, t, x, y, 0.85));
    }
    // Crisp dark ridge shadow line slightly right of center peak
    if (dy > 2) setPx(r, cx + 1, y, roofRamp[0]);
    // Thin sunlit left eave edge
    if (hw > 1) setPx(r, cx - hw, y, roofRamp[5]);
  }

  // Thin white roof rim directly under the maroon pyramid
  drawRect(r, cx - roofBaseHalf, tiersTop, roofBaseHalf * 2 + 1, 1, trimRamp[3]);

  // Rooftop lightning spire
  drawRect(r, cx, roofTopY - 3, 1, 3, trimRamp[2]);

  // 3. Iconic row of 3 triangular gable openings (deretan bukaan segitiga) along lower roof
  const dormerBaseY = tiersTop - Math.max(2, Math.round(2 * k));
  const dormerH = Math.max(6, Math.round(7.5 * k));
  const dormerHalf = Math.max(5, Math.round(6.2 * k));
  const dormerOffsets = [-Math.round(16 * k), 0, Math.round(16 * k)];

  for (let idx = 0; idx < dormerOffsets.length; idx++) {
    const dcx = cx + dormerOffsets[idx];
    for (let dy = 0; dy <= dormerH; dy++) {
      const y = dormerBaseY - dormerH + dy;
      const hw = Math.round((dormerHalf * dy) / Math.max(1, dormerH));
      for (let dx = -hw; dx <= hw; dx++) {
        const x = dcx + dx;
        const isBorder = Math.abs(dx) >= hw - 1 || dy === dormerH;
        if (isBorder) {
          setPx(r, x, y, trimRamp[dy === dormerH ? 2 : 3]);
        } else {
          const lit = pal.litWindows && hash2(idx, 5, seed + 13) > 0.3;
          setPx(
            r,
            x,
            y,
            lit
              ? pickRamp(winLit, 0.55 - dy * 0.03, x, y, 0.6)
              : pickRamp(winDark, 0.1 + (dy / dormerH) * 0.18, x, y, 0.5)
          );
        }
      }
    }
  }

  // 4. Projecting Maroon-Brick Clock Tower (menara jam di tengah depan)
  const twrHalf = Math.max(6, Math.round(7.5 * k));
  const twrH = Math.max(26, Math.round(31 * k));
  const twrTop = baseY - twrH;
  const xL = cx - twrHalf;
  const xR = cx + twrHalf;

  // Drop shadow cast by tower onto the white stepped tiers
  for (let y = twrTop + 2; y < baseY; y++) {
    setPx(r, xR + 1, y, winDark[0], 0.55);
    setPx(r, xR + 2, y, winDark[0], 0.3);
  }

  // Upper brick tower body (above porch)
  for (let y = twrTop; y < baseY; y++) {
    const isMortar = y % 3 === 0;
    for (let x = xL; x <= xR; x++) {
      const relX = (x - xL) / Math.max(1, xR - xL);
      const brickNoise = (hash2(x, y, seed + 101) - 0.5) * 0.18;
      const sideShade = relX > 0.62 ? 0.25 : relX < 0.25 ? 0.8 : 0.56;
      const mortarAdj = isMortar ? -0.14 : 0;
      setPx(r, x, y, pickRamp(brickRamp, sideShade + mortarAdj + brickNoise, x, y, 0.75));
    }
  }

  // Crisp flat cap trim on top of clock tower
  drawRect(r, xL - 1, twrTop, twrHalf * 2 + 3, 1, trimRamp[2]);
  drawRect(r, xL, twrTop - 1, twrHalf * 2 + 1, 1, brickRamp[4]);

  // Upper arched tall white-framed window on the tower
  const archW = Math.max(3, Math.round(3.6 * k));
  const archHalf = Math.floor(archW / 2);
  const archTop = twrTop + Math.max(3, Math.round(3.5 * k));
  const archH = Math.max(6, Math.round(7.5 * k));
  for (let dy = 0; dy < archH; dy++) {
    const y = archTop + dy;
    const narrow = dy === 0 ? 1 : 0;
    for (let dx = -archHalf; dx <= archHalf; dx++) {
      if (narrow && Math.abs(dx) === archHalf) continue;
      const isFrame = Math.abs(dx) === archHalf || dy === 0 || dy === archH - 1;
      setPx(
        r,
        cx + dx,
        y,
        isFrame
          ? trimRamp[3]
          : pal.litWindows
          ? winLit[pal.stars ? 2 : 1]
          : winDark[1]
      );
    }
  }

  // Wider clock housing band in middle-upper tower
  const clkY = twrTop + Math.round(13 * k);
  const clkBoxHalf = twrHalf + Math.round(2 * k);
  const clkBoxH = Math.max(7, Math.round(8.5 * k));
  for (let y = clkY; y < clkY + clkBoxH; y++) {
    for (let x = cx - clkBoxHalf; x <= cx + clkBoxHalf; x++) {
      const relX = (x - (cx - clkBoxHalf)) / Math.max(1, clkBoxHalf * 2);
      const t = relX > 0.65 ? 0.28 : 0.62 + (hash2(x, y, seed + 122) - 0.5) * 0.14;
      setPx(r, x, y, pickRamp(brickRamp, t, x, y, 0.7));
    }
  }
  drawRect(r, cx - clkBoxHalf, clkY, clkBoxHalf * 2 + 1, 1, trimRamp[1]);

  // Pixel clock face centered on the tower (with real hour/minute hands)
  const clockR = Math.max(3, Math.round(3.2 * k));
  const clockCY = clkY + Math.floor(clkBoxH / 2);
  drawDisk(r, cx, clockCY, clockR + 1, trimRamp[2]);
  drawDisk(r, cx, clockCY, clockR, pal.stars ? hexToRgb('#fff2bc') : hexToRgb('#f6f0dc'));
  const hrAng = (((hour % 12) + minute / 60) * Math.PI) / 6 - Math.PI / 2;
  const minAng = (minute / 60) * Math.PI * 2 - Math.PI / 2;
  const handCol = hexToRgb('#241c18');
  drawIntLine(
    r,
    cx,
    clockCY,
    cx + Math.round(Math.cos(hrAng) * (clockR - 1)),
    clockCY + Math.round(Math.sin(hrAng) * (clockR - 1)),
    handCol
  );
  drawIntLine(
    r,
    cx,
    clockCY,
    cx + Math.round(Math.cos(minAng) * clockR),
    clockCY + Math.round(Math.sin(minAng) * clockR),
    handCol
  );
  setPx(r, cx, clockCY, handCol);

  // Flared maroon entrance canopy / porch + white columns at tower base
  const porchY = baseY - Math.max(8, Math.round(9 * k));
  const porchHalf = clkBoxHalf + Math.round(2 * k);
  for (let y = porchY; y < porchY + 3; y++) {
    for (let x = cx - porchHalf; x <= cx + porchHalf; x++) {
      const shade = x > cx + 2 ? 0.25 : 0.65;
      setPx(r, x, y, pickRamp(brickRamp, shade, x, y, 0.7));
    }
  }
  drawRect(r, cx - porchHalf, porchY + 3, porchHalf * 2 + 1, 1, trimRamp[3]);

  // Recessed dark lobby & white pillars
  drawRect(r, cx - porchHalf + 2, porchY + 4, (porchHalf - 2) * 2 + 1, baseY - (porchY + 4), winDark[0]);
  const pillarPositions = [cx - porchHalf + 2, cx - 3, cx + 3, cx + porchHalf - 2];
  for (const px of pillarPositions) {
    drawRect(r, px, porchY + 4, 1, baseY - (porchY + 4), trimRamp[3]);
  }
  // White entrance steps
  drawRect(r, cx - porchHalf + 1, baseY - 1, (porchHalf - 1) * 2 + 1, 1, trimRamp[2]);
  drawRect(r, cx - porchHalf, baseY, porchHalf * 2 + 1, 1, trimRamp[3]);

  // Warm ambient light spill from windows & clock at night/dusk
  if (pal.stars) {
    addGlow(r, cx, clockCY, Math.round(14 * k), [255, 218, 130], 0.6);
    addGlow(r, cx - Math.round(22 * k), tiersTop + Math.round(10 * k), Math.round(18 * k), [255, 198, 102], 0.45);
    addGlow(r, cx + Math.round(22 * k), tiersTop + Math.round(10 * k), Math.round(18 * k), [255, 198, 102], 0.45);
  } else if (pal.lampLit) {
    addGlow(r, cx, clockCY, Math.round(10 * k), [255, 200, 120], 0.25);
  }
}

function drawTrunkAndBranches(r, x, baseY, topY, tw, pal, swayDir) {
  const bark = hexToRgb(pal.bark);
  const barkHi = hexToRgb(pal.barkHi);
  const ix = Math.floor(x);
  for (let y = Math.floor(topY); y < Math.floor(baseY); y++) {
    for (let i = 0; i < tw; i++) {
      setPx(r, ix + i, y, i === 0 ? barkHi : bark);
    }
  }
  // Angled pixel branches reaching up into the crown
  const midY = Math.floor(topY + (baseY - topY) * 0.35);
  const span = Math.max(4, Math.floor(tw * 3.5));
  for (let j = 0; j < span; j++) {
    setPx(r, ix + swayDir * j, midY - Math.floor(j * 0.7), bark);
    setPx(r, ix - swayDir * Math.floor(j * 0.7), midY - Math.floor(j * 0.5) - 2, bark);
  }
}

export function paintCampusScene(W, H, phase = 'siang', now = new Date(), seed = 7) {
  const pal = RAMPS[phase] || RAMPS.siang;
  const rand = mulberry32(seed);
  const r = makeRaster(W, H);
  const k = Math.max(0.55, W / 360);
  const horizon = Math.round(H * 0.62);
  const ground = Math.round(H * 0.66);
  const buildingBase = Math.round(H * 0.72);
  const cx = Math.floor(W * 0.5);

  // 1. Sky with ordered Bayer dithering
  const skyRamp = toRamp(pal.sky);
  for (let y = 0; y < horizon + 4; y++) {
    const t = y / Math.max(1, horizon + 2);
    for (let x = 0; x < W; x++) {
      setPx(r, x, y, pickRamp(skyRamp, t, x, y, 1));
    }
  }

  // Stars at night
  if (pal.stars) {
    for (let i = 0; i < Math.floor(W / 3.5); i++) {
      setPx(r, Math.floor(rand() * W), Math.floor(rand() * horizon * 0.65), [255, 255, 255], 0.25 + rand() * 0.65);
    }
  }

  // Sun / Moon disk + Bayer-quantised halo
  const sunX = Math.floor(W * (phase === 'sore' ? 0.76 : 0.78));
  const sunY = Math.floor(H * (phase === 'sore' ? 0.34 : 0.2));
  const sunRad = Math.max(5, Math.round(6.5 * k));
  addGlow(r, sunX, sunY, Math.round(sunRad * 4.2), pal.sunGlow, pal.stars ? 0.5 : 0.35);
  drawDisk(r, sunX, sunY, sunRad, pal.sun);
  if (pal.stars) {
    drawDisk(r, sunX + 3, sunY - 1, sunRad - 1, hexToRgb(pal.sky[1]));
  }

  // Soft pixel clouds (Bayer dithered)
  if (!pal.stars) {
    const cloudRamp = toRamp(pal.cloud);
    drawPixelCloud(r, W * 0.28, H * 0.17, 22 * k, 8 * k, cloudRamp, seed + 2);
    drawPixelCloud(r, W * 0.66, H * 0.14, 18 * k, 6 * k, cloudRamp, seed + 5);
    drawPixelCloud(r, W * 0.43, H * 0.26, 14 * k, 5 * k, cloudRamp, seed + 8);
  }

  // 2. Distant mountains (Gunung Salak + ridge)
  drawMountains(r, W, H, horizon, pal, seed);

  // 3. Far background treeline using paintLeaves
  const farRamp = toRamp(pal.leavesFar);
  const farShrubs = [];
  for (let x = -4; x < W + 4; x += (5 + rand() * 6) * k) {
    farShrubs.push({
      x,
      y: horizon - (1 + rand() * 5) * k,
      r: (4 + rand() * 6) * k,
      lift: (rand() - 0.5) * 0.2,
    });
  }
  paintLeaves(r, farShrubs, farRamp, seed + 14, -0.25, -1, 3);

  // 4. Campus green lawn with Bayer-dithered fbm patches & tree shadows
  const grassRamp = toRamp(pal.grass);
  for (let y = horizon; y < H; y++) {
    const v = (y - horizon) / Math.max(1, H - horizon);
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const patch = (fbm(x / (16 * k), y / (6 * k), seed + 21) - 0.5) * 0.34;
      const stripe = (Math.floor(x / (12 * k)) % 2 === 0 ? 0.05 : -0.04) * (1 - v * 0.3);
      let t = 0.42 + 0.32 * v + patch + stripe;
      // Darken under left and right framing tree canopies
      t -= 0.34 * Math.max(0, 1 - Math.abs(u - 0.1) / 0.2) * Math.max(0, 1 - v * 0.9);
      t -= 0.34 * Math.max(0, 1 - Math.abs(u - 0.9) / 0.2) * Math.max(0, 1 - v * 0.9);
      // Slight shadow right under the Rektorat base
      if (Math.abs(x - cx) < 58 * k && y < buildingBase + 4) t -= 0.16;
      setPx(r, x, y, pickRamp(grassRamp, t, x, y, 0.9));
    }
  }

  // 5. Curved campus asphalt road (pixel-evaluated, zero lineTo/bezier)
  const roadRamp = toRamp(pal.road);
  const trimRamp = toRamp(pal.trim);
  for (let x = 0; x < W; x++) {
    const u = x / W;
    const roadCenter =
      H * 0.855 - Math.sin(u * Math.PI) * (H * 0.055) + Math.sin(u * Math.PI * 2) * (H * 0.015);
    const roadHalfW = Math.round((4.5 + Math.abs(u - 0.5) * 3) * k);
    const y0 = Math.floor(roadCenter - roadHalfW);
    const y1 = Math.floor(roadCenter + roadHalfW);
    for (let y = y0; y <= y1; y++) {
      if (y < buildingBase || y >= H) continue;
      const d = (y - roadCenter) / Math.max(1, roadHalfW);
      if (Math.abs(d) > 0.84) {
        setPx(r, x, y, trimRamp[x % 6 < 3 ? 2 : 0]);
      } else {
        const grain = (hash2(x, y, seed + 55) - 0.5) * 0.18;
        setPx(r, x, y, pickRamp(roadRamp, 0.55 - d * 0.22 + grain, x, y, 0.8));
      }
    }
  }

  // 6. Iconic octagonal red-brick flagpole plaza in front of Rektorat
  const plazaRamp = toRamp(pal.plaza);
  const plazaCY = Math.floor(buildingBase + Math.max(8, Math.round(9 * k)));
  const prx = Math.round(22 * k);
  const pry = Math.round(6 * k);
  // Connecting walkway from entrance to plaza
  for (let y = buildingBase + 1; y <= plazaCY; y++) {
    for (let x = cx - Math.round(7 * k); x <= cx + Math.round(7 * k); x++) {
      const border = Math.abs(x - cx) >= Math.round(6 * k);
      setPx(r, x, y, border ? trimRamp[2] : pickRamp(plazaRamp, 0.6 + (hash2(x, y, seed + 61) - 0.5) * 0.16, x, y, 0.7));
    }
  }
  for (let dy = -pry; dy <= pry; dy++) {
    for (let dx = -prx; dx <= prx; dx++) {
      const oct = Math.abs(dx / prx) + Math.abs(dy / pry);
      if (oct > 1.38 || Math.abs(dx) > prx || Math.abs(dy) > pry) continue;
      const isEdge = oct > 1.18 || Math.abs(dx) >= prx - 1 || Math.abs(dy) >= pry - 1;
      setPx(
        r,
        cx + dx,
        plazaCY + dy,
        isEdge
          ? trimRamp[3]
          : pickRamp(plazaRamp, 0.58 - (dy / pry) * 0.18 + (hash2(dx, dy, seed + 63) - 0.5) * 0.18, cx + dx, plazaCY + dy, 0.8)
      );
    }
  }

  // 7. Distant side campus wings flanking the Rektorat
  drawSideWing(r, Math.floor(W * 0.21), buildingBase - 2, Math.floor(38 * k), Math.floor(20 * k), pal, seed + 17, false);
  drawSideWing(r, Math.floor(W * 0.69), buildingBase - 2, Math.floor(36 * k), Math.floor(19 * k), pal, seed + 29, true);

  // 8. Hero Building: Gedung Rektorat IPB (Andi Hakim Nasution)
  drawRektorat(r, cx, buildingBase, Math.round(108 * k), pal, now.getHours(), now.getMinutes(), seed + 5);

  // 9. Flagpole + Indonesian Flag right on the octagonal plaza
  const flagBaseY = plazaCY;
  const poleH = Math.max(18, Math.round(21 * k));
  drawRect(r, cx, flagBaseY - poleH, 1, poleH, trimRamp[3]);
  drawRect(r, cx - 1, flagBaseY, 3, 1, trimRamp[2]);
  const fw = Math.max(7, Math.round(8 * k));
  const fh = Math.max(4, Math.round(4 * k));
  drawRect(r, cx + 1, flagBaseY - poleH + 1, fw, Math.floor(fh / 2), hexToRgb('#d93832'));
  drawRect(r, cx + 1, flagBaseY - poleH + 1 + Math.floor(fh / 2), fw, Math.ceil(fh / 2), hexToRgb('#f5f7fa'));

  // 10. Two iconic campus shade trees flanking the front plaza (kampus.jpg)
  const leafRamp = toRamp(pal.leaves);
  const plazaTrees = [cx - Math.round(42 * k), cx + Math.round(42 * k)];
  for (let i = 0; i < plazaTrees.length; i++) {
    const tx = plazaTrees[i];
    drawTrunkAndBranches(r, tx, buildingBase + 5, buildingBase - Math.round(12 * k), Math.max(2, Math.round(2.5 * k)), pal, i === 0 ? 1 : -1);
  }
  const plazaCrowns = [];
  for (const tx of plazaTrees) {
    plazaCrowns.push(
      { x: tx - 4 * k, y: buildingBase - 11 * k, r: 8 * k, lift: -0.04 },
      { x: tx + 4 * k, y: buildingBase - 12 * k, r: 8 * k, lift: 0.04 },
      { x: tx, y: buildingBase - 17 * k, r: 8.5 * k, lift: 0.1 }
    );
  }
  paintLeaves(r, plazaCrowns, leafRamp, seed + 88, -0.35, -1, 3);

  // 11. Large, dense, layered framing trees on LEFT and RIGHT edges (like pixel-park-footer.md!)
  const trunkXs = [0.025, 0.095, 0.165, 0.835, 0.905, 0.975];
  for (const tx of trunkXs) {
    const x = Math.floor(W * tx);
    const tw = Math.max(2, Math.round(2.6 * k * (Math.abs(tx - 0.5) > 0.38 ? 1.35 : 1)));
    const base = ground + Math.round((Math.abs(tx - 0.5) * 0.48) * (H - ground));
    const top = Math.round(H * 0.22);
    drawTrunkAndBranches(r, x, base, top, tw, pal, tx < 0.5 ? 1 : -1);
  }

  const framingLeaves = [];
  for (let i = 0; i < 68; i++) {
    const isLeft = i % 2 === 0;
    const a = rand();
    const x = isLeft ? W * (-0.03 + a * 0.26) : W * (1.03 - a * 0.26);
    const y = H * (0.04 + rand() * 0.56) + a * H * 0.08;
    const rad = (7.5 + rand() * 11) * k;
    framingLeaves.push({ x, y, r: rad, lift: (rand() - 0.5) * 0.22 });
  }
  // Extra lush ground shrubs anchoring the bottom corners
  for (let i = 0; i < 16; i++) {
    const isLeft = i % 2 === 0;
    const x = isLeft ? W * (rand() * 0.18) : W * (0.82 + rand() * 0.18);
    framingLeaves.push({
      x,
      y: H * (0.64 + rand() * 0.22),
      r: (6 + rand() * 6.5) * k,
      lift: (rand() - 0.5) * 0.18,
    });
  }
  framingLeaves.sort((a, b) => a.y - b.y);
  paintLeaves(r, framingLeaves, leafRamp, seed + 6, -0.3, -1, 4);

  // 12. Campus street lamps (sprite string from SPRITES.lamp)
  const lampSpecs = [
    [0.24, 0.85],
    [0.37, 0.81],
    [0.63, 0.81],
    [0.76, 0.85],
  ];
  const lampAt = [];
  const lampFeet = [];
  const lampMap = {
    m: pal.stars ? '#0c1324' : '#2f3542',
    L: pal.lampLit ? '#ffe6a1' : '#d7e2ec',
  };
  for (const [lu, lv] of lampSpecs) {
    const lx = Math.floor(W * lu);
    const rows = Math.abs(lu - 0.5) < 0.2 ? SPRITES.lamp.slice(3) : SPRITES.lamp;
    const ly = Math.floor(H * lv) - rows.length;
    drawSprite(r, rows, lampMap, lx, ly);
    lampAt.push([lx + 2, ly + 1, Math.abs(lu - 0.5) < 0.2 ? 0.75 : 1]);
    lampFeet.push([lx, ly + rows.length]);
  }
  if (pal.lampLit) {
    for (const [lx, ly, ls] of lampAt) {
      addGlow(
        r,
        lx,
        ly,
        Math.round(14 * k * ls),
        [255, 214, 136],
        pal.stars ? 0.85 : 0.4
      );
    }
  }

  return { bg: r, lamps: lampAt, feet: lampFeet, ground };
}
