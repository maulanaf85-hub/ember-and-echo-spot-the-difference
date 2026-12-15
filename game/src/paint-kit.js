// Ember & Echo — procedural painting kit.
// Every scene is drawn from these small vector brushes on a 560x540 stage,
// so both twin panels share one painter and differ only where a listed
// difference tells the painter to change its mind. No images, no fonts,
// no network: pure canvas paths, gradients and seeded scatter.

export const STAGE_W = 560;
export const STAGE_H = 540;

// Deterministic scatter so the two panels match star for star.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function verticalGradient(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

export function radialGlow(ctx, x, y, r, color, alpha = 0.55) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

export function roundedRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function fillRound(ctx, x, y, w, h, r, color) {
  roundedRect(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}

export function circle(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function triangle(ctx, x1, y1, x2, y2, x3, y3, color) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function starField(ctx, seed, count, yMax, color = '#ffffff') {
  const rnd = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * STAGE_W;
    const y = rnd() * yMax;
    const r = 0.7 + rnd() * 1.7;
    ctx.save();
    ctx.globalAlpha = 0.35 + rnd() * 0.65;
    circle(ctx, x, y, r, color);
    if (rnd() > 0.86) {
      line(ctx, x - r * 3, y, x + r * 3, y, color, 0.8);
      line(ctx, x, y - r * 3, x, y + r * 3, color, 0.8);
    }
    ctx.restore();
  }
}

export function crescentMoon(ctx, x, y, r, color = '#f7e8b8', shadow = '#1b2340') {
  circle(ctx, x, y, r, color);
  circle(ctx, x + r * 0.45, y - r * 0.28, r * 0.82, shadow);
}

export function fullMoon(ctx, x, y, r, color = '#f6ecd2') {
  radialGlow(ctx, x, y, r * 2.6, '#ffeeb8', 0.35);
  circle(ctx, x, y, r, color);
  circle(ctx, x - r * 0.35, y - r * 0.2, r * 0.16, 'rgba(190,175,140,0.55)');
  circle(ctx, x + r * 0.3, y + r * 0.35, r * 0.12, 'rgba(190,175,140,0.5)');
  circle(ctx, x + r * 0.05, y - r * 0.45, r * 0.09, 'rgba(190,175,140,0.45)');
}

export function cloudPuff(ctx, x, y, scale, color) {
  ctx.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 26], [-24, 6, 18], [24, 6, 20], [-8, -10, 18], [12, -8, 16]]) {
    ctx.beginPath();
    ctx.arc(x + dx * scale, y + dy * scale, r * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  fillRound(ctx, x - 38 * scale, y + 2 * scale, 76 * scale, 14 * scale, 7 * scale, color);
}

export function hangingLantern(ctx, x, y, r, body, cap = '#3a2a3f') {
  radialGlow(ctx, x, y, r * 2.4, body, 0.4);
  line(ctx, x, y - r - 16, x, y - r, cap, 2);
  fillRound(ctx, x - r * 0.42, y - r - 4, r * 0.84, 6, 2, cap);
  ellipse(ctx, x, y, r * 0.78, r, body);
  ctx.save();
  ctx.strokeStyle = 'rgba(60,30,40,0.45)';
  ctx.lineWidth = 1.4;
  for (const f of [-0.5, -0.25, 0, 0.25, 0.5]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * r * 1.5 + 1, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  ellipse(ctx, x - r * 0.25, y - r * 0.3, r * 0.2, r * 0.34, 'rgba(255,255,255,0.5)');
  fillRound(ctx, x - r * 0.42, y + r - 2, r * 0.84, 6, 2, cap);
  line(ctx, x, y + r + 4, x, y + r + 14, cap, 2);
  circle(ctx, x, y + r + 17, 3, body);
}

export function stringLights(ctx, x1, y1, x2, y2, sag, count, colors, bulbR = 5) {
  ctx.save();
  ctx.strokeStyle = 'rgba(20,16,32,0.8)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.stroke();
  ctx.restore();
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const mx = (x1 + x2) / 2;
    const my = Math.max(y1, y2) + sag;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
    const color = colors[i % colors.length];
    line(ctx, x, y, x, y + 7, 'rgba(20,16,32,0.8)', 1.6);
    radialGlow(ctx, x, y + 7 + bulbR, bulbR * 3.2, color, 0.5);
    circle(ctx, x, y + 7 + bulbR, bulbR, color);
    circle(ctx, x - bulbR * 0.3, y + 7 + bulbR * 0.7, bulbR * 0.32, 'rgba(255,255,255,0.85)');
  }
}

export function litWindow(ctx, x, y, w, h, glass, frame = '#2c2138', mullions = true) {
  fillRound(ctx, x - 3, y - 3, w + 6, h + 6, 4, frame);
  const g = verticalGradient(ctx, y, y + h, [[0, glass], [1, shade(glass, -28)]]);
  fillRound(ctx, x, y, w, h, 2, g);
  if (mullions) {
    line(ctx, x + w / 2, y, x + w / 2, y + h, frame, 3);
    line(ctx, x, y + h / 2, x + w, y + h / 2, frame, 3);
  }
  ctx.save();
  ctx.globalAlpha = 0.18;
  triangle(ctx, x + 4, y + h - 4, x + w * 0.45, y + 4, x + w * 0.7, y + 4, '#ffffff');
  ctx.restore();
}

export function stripedAwning(ctx, x, y, w, h, colorA, colorB, stripes = 7) {
  const sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? colorB : colorA;
    ctx.beginPath();
    ctx.moveTo(x + i * sw, y);
    ctx.lineTo(x + (i + 1) * sw, y);
    ctx.lineTo(x + (i + 1) * sw + 6, y + h);
    ctx.lineTo(x + i * sw - 6, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + (i + 0.5) * sw, y + h, sw / 2, 0, Math.PI);
    ctx.fill();
  }
  line(ctx, x - 4, y, x + w + 4, y, 'rgba(0,0,0,0.25)', 3);
}

export function woodenCrate(ctx, x, y, w, h, tone = '#9a6a42') {
  fillRound(ctx, x, y, w, h, 3, tone);
  ctx.save();
  ctx.strokeStyle = shade(tone, -42);
  ctx.lineWidth = 3;
  roundedRect(ctx, x + 2, y + 2, w - 4, h - 4, 2);
  ctx.stroke();
  line(ctx, x + 3, y + h / 2, x + w - 3, y + h / 2, shade(tone, -42), 3);
  line(ctx, x + 4, y + 4, x + w - 4, y + h - 4, shade(tone, -30), 2.4);
  line(ctx, x + w - 4, y + 4, x + 4, y + h - 4, shade(tone, -30), 2.4);
  ctx.restore();
}

export function pottedPlant(ctx, x, y, scale, leaf = '#3f9e63', pot = '#b5563c') {
  const rnd = seededRandom(Math.round(x * 7 + y * 13));
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.32 + rnd() * 0.12;
    const len = (34 + rnd() * 22) * scale;
    const ex = x + Math.cos(a) * len;
    const ey = y - 18 * scale + Math.sin(a) * len;
    line(ctx, x, y - 16 * scale, ex, ey, shade(leaf, -25), 2.4 * scale);
    ellipse(ctx, ex, ey, 9 * scale, 4.6 * scale, i % 2 ? leaf : shade(leaf, 22), a);
  }
  ctx.fillStyle = pot;
  ctx.beginPath();
  ctx.moveTo(x - 17 * scale, y - 18 * scale);
  ctx.lineTo(x + 17 * scale, y - 18 * scale);
  ctx.lineTo(x + 12 * scale, y + 12 * scale);
  ctx.lineTo(x - 12 * scale, y + 12 * scale);
  ctx.closePath();
  ctx.fill();
  fillRound(ctx, x - 19 * scale, y - 24 * scale, 38 * scale, 8 * scale, 3, shade(pot, 18));
}

export function leafyTree(ctx, x, y, scale, leaf = '#2e7d54', trunk = '#5a4030') {
  ctx.fillStyle = trunk;
  ctx.beginPath();
  ctx.moveTo(x - 7 * scale, y);
  ctx.quadraticCurveTo(x - 3 * scale, y - 60 * scale, x - 16 * scale, y - 92 * scale);
  ctx.lineTo(x - 6 * scale, y - 96 * scale);
  ctx.quadraticCurveTo(x, y - 70 * scale, x + 4 * scale, y - 96 * scale);
  ctx.lineTo(x + 14 * scale, y - 92 * scale);
  ctx.quadraticCurveTo(x + 5 * scale, y - 55 * scale, x + 8 * scale, y);
  ctx.closePath();
  ctx.fill();
  const rnd = seededRandom(Math.round(x * 3 + y));
  const blobs = [[0, -128, 46], [-40, -104, 34], [40, -104, 36], [-18, -148, 32], [22, -146, 30], [0, -96, 38]];
  for (const [dx, dy, r] of blobs) {
    circle(ctx, x + dx * scale, y + dy * scale, r * scale, leaf);
  }
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI * 2;
    const d = rnd() * 52 * scale;
    circle(ctx, x + Math.cos(a) * d, y - 122 * scale + Math.sin(a) * d * 0.72,
      (3 + rnd() * 5) * scale, rnd() > 0.5 ? shade(leaf, 26) : shade(leaf, -22));
  }
}

export function sittingCat(ctx, x, y, scale, fur = '#2e2a3a', collar = '#e2543e') {
  ellipse(ctx, x, y - 16 * scale, 17 * scale, 20 * scale, fur);
  circle(ctx, x, y - 44 * scale, 14 * scale, fur);
  triangle(ctx, x - 13 * scale, y - 52 * scale, x - 9 * scale, y - 68 * scale, x - 2 * scale, y - 56 * scale, fur);
  triangle(ctx, x + 13 * scale, y - 52 * scale, x + 9 * scale, y - 68 * scale, x + 2 * scale, y - 56 * scale, fur);
  triangle(ctx, x - 10 * scale, y - 55 * scale, x - 8.4 * scale, y - 63 * scale, x - 4.6 * scale, y - 56 * scale, '#e89bb0');
  triangle(ctx, x + 10 * scale, y - 55 * scale, x + 8.4 * scale, y - 63 * scale, x + 4.6 * scale, y - 56 * scale, '#e89bb0');
  // curled tail
  ctx.save();
  ctx.strokeStyle = fur;
  ctx.lineWidth = 6 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x + 16 * scale, y - 6 * scale, 14 * scale, Math.PI * 0.9, Math.PI * 1.9);
  ctx.stroke();
  ctx.restore();
  ellipse(ctx, x - 9 * scale, y - 2 * scale, 8 * scale, 4 * scale, fur);
  ellipse(ctx, x + 9 * scale, y - 2 * scale, 8 * scale, 4 * scale, fur);
  // collar + bell + eyes
  ctx.save();
  ctx.strokeStyle = collar;
  ctx.lineWidth = 4.4 * scale;
  ctx.beginPath();
  ctx.arc(x, y - 36 * scale, 11 * scale, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  ctx.restore();
  circle(ctx, x, y - 26 * scale, 3.6 * scale, '#f2c14e');
  ellipse(ctx, x - 5.4 * scale, y - 45 * scale, 2.2 * scale, 3.2 * scale, '#ffd968');
  ellipse(ctx, x + 5.4 * scale, y - 45 * scale, 2.2 * scale, 3.2 * scale, '#ffd968');
}

export function littleBird(ctx, x, y, scale, body = '#4a90c2', belly = '#dceef7', flip = 1) {
  ellipse(ctx, x, y, 15 * scale, 10 * scale, body, -0.25 * flip);
  ellipse(ctx, x + 3 * scale * flip, y + 3.4 * scale, 9 * scale, 6 * scale, belly, -0.25 * flip);
  circle(ctx, x + 12 * scale * flip, y - 7 * scale, 7.4 * scale, body);
  triangle(ctx, x + 18 * scale * flip, y - 8 * scale, x + 27 * scale * flip, y - 5.4 * scale, x + 18 * scale * flip, y - 3.6 * scale, '#f2a541');
  circle(ctx, x + 14 * scale * flip, y - 8.6 * scale, 1.8 * scale, '#1c1c26');
  ellipse(ctx, x - 2 * scale * flip, y - 2 * scale, 9 * scale, 5 * scale, shade(body, -30), -0.5 * flip);
  triangle(ctx, x - 13 * scale * flip, y - 2 * scale, x - 26 * scale * flip, y - 9 * scale, x - 24 * scale * flip, y + 3 * scale, shade(body, -18));
  line(ctx, x + 2 * scale, y + 9 * scale, x + 2 * scale, y + 15 * scale, '#8a6a3a', 1.8 * scale);
  line(ctx, x + 7 * scale * flip, y + 9 * scale, x + 7 * scale * flip, y + 15 * scale, '#8a6a3a', 1.8 * scale);
}

export function flowerPatch(ctx, x, y, w, seed, colors, count = 16) {
  const rnd = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const fx = x + rnd() * w;
    const fy = y + rnd() * 16;
    const c = colors[Math.floor(rnd() * colors.length)];
    line(ctx, fx, fy + 8, fx, fy, '#2e7d4f', 1.6);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circle(ctx, fx + Math.cos(a) * 3.6, fy + Math.sin(a) * 3.6, 3, c);
    }
    circle(ctx, fx, fy, 2.2, '#ffd968');
  }
}

export function cobblestones(ctx, y0, seed, tone = '#4a4258') {
  const rnd = seededRandom(seed);
  for (let row = 0; row < 5; row++) {
    const y = y0 + row * ((STAGE_H - y0) / 5);
    const h = (STAGE_H - y0) / 5;
    let x = -10 + (row % 2) * 26;
    while (x < STAGE_W + 10) {
      const w = 44 + rnd() * 30;
      fillRound(ctx, x + 2, y + 2, w - 4, h - 4, 9, shade(tone, Math.round((rnd() - 0.5) * 22)));
      x += w;
    }
  }
}

export function brickWall(ctx, x, y, w, h, tone = '#7a4a44', mortar = 'rgba(0,0,0,0.22)') {
  fillRound(ctx, x, y, w, h, 2, tone);
  ctx.save();
  ctx.strokeStyle = mortar;
  ctx.lineWidth = 1.6;
  const bh = 15;
  const bw = 42;
  for (let row = 0; row * bh < h; row++) {
    line(ctx, x, y + row * bh, x + w, y + row * bh, mortar, 1.6);
    const off = (row % 2) * bw * 0.5;
    for (let bx = x + off; bx < x + w; bx += bw) {
      line(ctx, bx, y + row * bh, bx, Math.min(y + (row + 1) * bh, y + h), mortar, 1.6);
    }
  }
  ctx.restore();
}

export function hangingSign(ctx, x, y, w, h, board, glyph) {
  line(ctx, x + 8, y - 16, x + 8, y, '#241c30', 2.4);
  line(ctx, x + w - 8, y - 16, x + w - 8, y, '#241c30', 2.4);
  fillRound(ctx, x, y, w, h, 5, board);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,240,200,0.75)';
  ctx.lineWidth = 2;
  roundedRect(ctx, x + 4, y + 4, w - 8, h - 8, 3);
  ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.font = `700 ${Math.round(h * 0.52)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(glyph, x + w / 2, y + h / 2 + 1);
  ctx.restore();
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + amt);
  const g = clamp(((n >> 8) & 0xff) + amt);
  const b = clamp((n & 0xff) + amt);
  return `rgb(${r},${g},${b})`;
}
