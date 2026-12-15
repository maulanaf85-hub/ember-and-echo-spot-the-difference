// Ember & Echo — wild & cosy scenes: glass-fern greenhouse, deep reef
// garden, patisserie window and the mountain observatory.
// Same contract as the town scenes: d[i] flips only difference i,
// only on the right-hand twin. Stage is 560x540.

import {
  STAGE_W, STAGE_H, seededRandom, verticalGradient, radialGlow, fillRound,
  roundedRect, circle, ellipse, triangle, line, starField, fullMoon,
  cloudPuff, hangingLantern, stringLights, litWindow, stripedAwning,
  woodenCrate, pottedPlant, leafyTree, sittingCat, littleBird,
  flowerPatch, brickWall, hangingSign, shade,
} from './paint-kit.js';

// ------------------------------------------------------------ greenhouse
function paintGlassFernGreenhouse(ctx, d) {
  ctx.fillStyle = verticalGradient(ctx, 0, STAGE_H, [
    [0, '#bfe6d8'], [0.5, '#8fd0b8'], [1, '#5ea88a'],
  ]);
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // glass dome ribs
  ctx.save();
  ctx.strokeStyle = 'rgba(240,255,248,0.75)';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 6; i++) {
    const x = 30 + i * 84;
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.quadraticCurveTo(280 + (x - 280) * 0.35, -60, 280, 26);
    ctx.stroke();
  }
  for (const [y, w] of [[96, 330], [176, 440], [268, 505], [368, 540]]) {
    ctx.beginPath();
    ctx.ellipse(280, y + 130, w / 2, 130, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }
  ctx.restore();
  // sun through glass (difference 1: a cloud crosses it)
  radialGlow(ctx, 452, 84, 96, '#fff3b8', 0.85);
  circle(ctx, 452, 84, 30, '#ffe9a8');
  if (d[0]) cloudPuff(ctx, 452, 84, 0.95, 'rgba(255,255,255,0.96)');
  cloudPuff(ctx, 120, 66, 0.7, 'rgba(255,255,255,0.7)');
  // hanging planters (difference 2: one planter's flowers)
  for (const [hx, hy, s] of [[96, 150, 1], [214, 116, 0.85], [356, 124, 0.9], [472, 168, 1]]) {
    line(ctx, hx, hy - 74 * s, hx, hy - 14 * s, '#3f6b52', 2.6);
    ctx.fillStyle = '#b5563c';
    ctx.beginPath();
    ctx.moveTo(hx - 26 * s, hy - 14 * s);
    ctx.lineTo(hx + 26 * s, hy - 14 * s);
    ctx.lineTo(hx + 17 * s, hy + 16 * s);
    ctx.lineTo(hx - 17 * s, hy + 16 * s);
    ctx.closePath(); ctx.fill();
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.42;
      const ex = hx + Math.cos(a) * 34 * s;
      const ey = hy - 16 * s + Math.sin(a) * 30 * s;
      line(ctx, hx, hy - 14 * s, ex, ey, '#2e7d4f', 2.2);
      ellipse(ctx, ex, ey, 8 * s, 4 * s, i % 2 ? '#3f9e63' : '#57b877', a);
    }
    if (hx === 356) flowerPatch(ctx, hx - 22, hy - 30, 44, 23, d[1] ? ['#b565d8', '#e8a0f0'] : ['#e2543e', '#f28b82'], 7);
  }
  // big fern fronds, back layer
  const fern = (x, y, s, flip, tone) => {
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.34 * flip;
      const len = (120 + (i % 3) * 26) * s;
      const ex = x + Math.cos(a) * len;
      const ey = y + Math.sin(a) * len + 26 * s;
      ctx.save();
      ctx.strokeStyle = tone;
      ctx.lineWidth = 3.4 * s;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.cos(a) * len * 0.6, y + Math.sin(a) * len * 0.75, ex, ey);
      ctx.stroke();
      ctx.restore();
      for (let k = 1; k <= 6; k++) {
        const t = k / 7;
        const px = x + Math.cos(a) * len * t;
        const py = y + Math.sin(a) * len * t + 26 * s * t * t;
        ellipse(ctx, px, py, 13 * s * (1 - t * 0.55), 4.6 * s, shade(tone, 14), a + 0.7 * flip);
        ellipse(ctx, px, py, 13 * s * (1 - t * 0.55), 4.6 * s, shade(tone, -8), a - 0.7 * flip);
      }
    }
  };
  fern(66, 452, 1.05, 1, '#2e7d54');
  fern(502, 452, 1.0, -1, '#2a7350');
  fern(168, 466, 0.72, 1, '#37915f');
  fern(402, 466, 0.7, -1, '#37915f');
  // stone path + pond (difference 3: koi count in the pond)
  ctx.fillStyle = verticalGradient(ctx, 452, STAGE_H, [[0, '#7fb894'], [1, '#4f8a68']]);
  ctx.fillRect(0, 452, STAGE_W, STAGE_H - 452);
  ellipse(ctx, 280, 502, 128, 30, '#5fb8c9');
  ellipse(ctx, 280, 498, 112, 24, '#8fd8e8');
  const koi = (x, y, c, flip) => {
    ellipse(ctx, x, y, 17, 6.4, c, 0.15 * flip);
    triangle(ctx, x - 15 * flip, y, x - 26 * flip, y - 7, x - 26 * flip, y + 7, c);
    circle(ctx, x + 11 * flip, y - 1.6, 1.9, '#1c2c34');
    ellipse(ctx, x + 2 * flip, y - 2, 6, 3, 'rgba(255,255,255,0.65)', 0.15 * flip);
  };
  koi(232, 496, '#f28b4a', 1);
  koi(322, 508, '#fdf6e3', -1);
  if (!d[2]) koi(282, 490, '#e2543e', 1);
  for (const [x, y] of [[196, 512], [368, 490], [340, 520]]) {
    ellipse(ctx, x, y, 15, 6, '#3f9e63');
    circle(ctx, x + 4, y - 4, 4.6, '#f4a9c0');
  }
  // bench + watering can (difference 4: can colour)
  fillRound(ctx, 64, 428, 118, 10, 3, '#7a5a3c');
  fillRound(ctx, 64, 404, 118, 9, 3, '#8a6a46');
  line(ctx, 74, 413, 74, 428, '#5a4632', 4);
  line(ctx, 172, 413, 172, 428, '#5a4632', 4);
  line(ctx, 72, 438, 72, 460, '#3f6b52', 6);
  line(ctx, 174, 438, 174, 460, '#3f6b52', 6);
  const can = d[3] ? '#e8a13c' : '#4a90c2';
  fillRound(ctx, 206, 428, 42, 34, 6, can);
  triangle(ctx, 206, 440, 182, 424, 206, 456, can);
  circle(ctx, 180, 422, 7, shade(can, -26));
  ctx.save();
  ctx.strokeStyle = can; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(227, 428, 15, Math.PI, 0); ctx.stroke();
  ctx.restore();
  // butterfly pair (difference 5: one butterfly's wing colour)
  const butterfly = (x, y, c1, c2) => {
    ellipse(ctx, x - 11, y - 7, 12, 7.4, c1, -0.6);
    ellipse(ctx, x + 11, y - 7, 12, 7.4, c1, 0.6);
    ellipse(ctx, x - 9, y + 6, 9, 5.6, c2, 0.5);
    ellipse(ctx, x + 9, y + 6, 9, 5.6, c2, -0.5);
    ellipse(ctx, x, y, 3.2, 11, '#2e2a3a');
    line(ctx, x, y - 10, x - 7, y - 19, '#2e2a3a', 1.8);
    line(ctx, x, y - 10, x + 7, y - 19, '#2e2a3a', 1.8);
    circle(ctx, x - 12, y - 8, 2.6, 'rgba(255,255,255,0.8)');
    circle(ctx, x + 12, y - 8, 2.6, 'rgba(255,255,255,0.8)');
  };
  butterfly(150, 268, d[4] ? '#35c4b5' : '#b565d8', '#e8a0f0');
  butterfly(424, 300, '#f28b4a', '#ffd166');
  // bird on a branch (difference 6: present or flown)
  line(ctx, 438, 392, 528, 366, '#5a4030', 6);
  line(ctx, 478, 380, 500, 352, '#5a4030', 4);
  for (let i = 0; i < 8; i++) ellipse(ctx, 452 + i * 10, 384 - i * 2.6, 10, 4.6, i % 2 ? '#3f9e63' : '#57b877', -0.5);
  if (!d[5]) littleBird(ctx, 486, 356, 1, '#4a90c2', '#dceef7', -1);
  // terracotta pots row (difference 7: one pot's plant blooms)
  pottedPlant(ctx, 96, 500, 0.95);
  pottedPlant(ctx, 452, 502, 0.9, '#2e8e57');
  pottedPlant(ctx, 512, 512, 0.72, '#57b877');
  if (d[6]) flowerPatch(ctx, 74, 446, 46, 41, ['#e88bb0', '#ffffff'], 8);
  // snail on a leaf (difference 8: shell stripes)
  ellipse(ctx, 330, 442, 44, 13, '#3f9e63', -0.12);
  ellipse(ctx, 330, 446, 34, 7, '#2e7d4f', -0.12);
  ellipse(ctx, 344, 434, 20, 7, '#c9d97a');
  circle(ctx, 322, 424, 16, '#e8a13c');
  ctx.save();
  ctx.strokeStyle = d[7] ? '#b565d8' : '#a86a24';
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(322, 424, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(322, 424, 5, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  line(ctx, 360, 430, 368, 414, '#c9d97a', 3.4);
  line(ctx, 354, 430, 356, 413, '#c9d97a', 3.4);
  circle(ctx, 368, 412, 3.6, '#2e2a3a');
  circle(ctx, 356, 411, 3.6, '#2e2a3a');
  // string of paper stars (difference 9: one star dark)
  stringLights(ctx, 70, 210, 490, 196, 44, 11, ['#ffd166', '#ffb46a']);
  for (let i = 0; i < 5; i++) {
    const x = 140 + i * 70;
    const y = 252 - Math.abs(i - 2) * 7;
    const lit = !(i === 2 && d[8]);
    ctx.save();
    ctx.fillStyle = lit ? '#ffe9a8' : '#7fae9c';
    if (lit) radialGlow(ctx, x, y, 30, '#ffe9a8', 0.55);
    ctx.beginPath();
    for (let p = 0; p < 10; p++) {
      const a = -Math.PI / 2 + (p / 10) * Math.PI * 2;
      const r = p % 2 ? 6 : 14;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (p === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

// ----------------------------------------------------------------- reef
function paintDeepReefGarden(ctx, d) {
  ctx.fillStyle = verticalGradient(ctx, 0, STAGE_H, [
    [0, '#3fa7c9'], [0.45, '#1f6f9e'], [1, '#123f63'],
  ]);
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // god rays
  ctx.save();
  ctx.globalAlpha = 0.16;
  for (const [x, w] of [[70, 46], [190, 64], [330, 52], [452, 70]]) {
    triangle(ctx, x, 0, x + w, 0, x + w + 90, 470, '#dff6ff');
  }
  ctx.restore();
  // surface shimmer
  ctx.save();
  ctx.strokeStyle = 'rgba(230,250,255,0.75)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.arc(34 + i * 62, 6, 26, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
  ctx.restore();
  // bubbles (difference 1: a bubble trail is missing)
  const bubbles = (x, y, n, seed) => {
    const rnd = seededRandom(seed);
    for (let i = 0; i < n; i++) {
      const bx = x + (rnd() - 0.5) * 22;
      const by = y - i * 26 - rnd() * 8;
      const r = 3.4 + rnd() * 5;
      ctx.save();
      ctx.strokeStyle = 'rgba(225,248,255,0.9)';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.stroke();
      circle(ctx, bx - r * 0.34, by - r * 0.34, r * 0.28, 'rgba(255,255,255,0.9)');
      ctx.restore();
    }
  };
  bubbles(96, 330, 7, 5);
  if (!d[0]) bubbles(466, 300, 6, 9);
  bubbles(300, 210, 5, 13);
  // fish school (difference 2: one fish changes colour)
  const fish = (x, y, s, body, fin, flip = 1) => {
    ellipse(ctx, x, y, 21 * s, 11 * s, body);
    triangle(ctx, x - 18 * s * flip, y, x - 32 * s * flip, y - 11 * s, x - 32 * s * flip, y + 11 * s, fin);
    triangle(ctx, x - 2 * s, y - 9 * s, x + 8 * s, y - 17 * s, x + 12 * s, y - 7 * s, fin);
    circle(ctx, x + 13 * s * flip, y - 2 * s, 2.8 * s, '#10222e');
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath(); ctx.arc(x + 6 * s * flip, y, 8 * s, -1.1, 1.1); ctx.stroke();
    ctx.restore();
  };
  const school = [[120, 150], [172, 126], [224, 152], [150, 190], [206, 196], [262, 176]];
  school.forEach(([x, y], i) => {
    const alt = i === 4 && d[1];
    fish(x, y, 0.92, alt ? '#b565d8' : '#f2a541', alt ? '#8a4ab0' : '#e2543e');
  });
  fish(430, 140, 1.05, '#35c4b5', '#1f8a7d', -1);
  fish(378, 190, 0.8, '#ffd166', '#e8a13c', -1);
  // turtle (difference 3: shell pattern spot)
  ellipse(ctx, 392, 268, 52, 34, '#3f8e6e');
  ellipse(ctx, 392, 262, 44, 27, '#57b877');
  for (const [dx, dy, r] of [[-22, -6, 11], [2, -14, 13], [24, -4, 10], [-8, 10, 10], [16, 12, 8]]) {
    ctx.save();
    ctx.strokeStyle = 'rgba(24,80,54,0.65)';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(392 + dx, 262 + dy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  if (!d[2]) circle(ctx, 394, 248, 6.4, '#f2c14e');
  circle(ctx, 450, 258, 15, '#7fc98f');
  circle(ctx, 456, 254, 2.6, '#10222e');
  ellipse(ctx, 352, 296, 20, 8, '#4aa877', 0.6);
  ellipse(ctx, 432, 298, 20, 8, '#4aa877', -0.6);
  ellipse(ctx, 338, 262, 9, 5, '#7fc98f', 0.4);
  // sandy floor + rocks
  ctx.fillStyle = verticalGradient(ctx, 452, STAGE_H, [[0, '#e8d9ae'], [1, '#c9b57e']]);
  ctx.beginPath();
  ctx.moveTo(0, 478);
  ctx.quadraticCurveTo(160, 440, 320, 470);
  ctx.quadraticCurveTo(460, 496, 560, 464);
  ctx.lineTo(560, 540); ctx.lineTo(0, 540);
  ctx.closePath(); ctx.fill();
  for (const [x, y, rx, ry] of [[70, 470, 62, 30], [492, 476, 70, 34], [280, 500, 54, 24]]) {
    ellipse(ctx, x, y, rx, ry, '#6e7a94');
    ellipse(ctx, x - rx * 0.3, y - ry * 0.4, rx * 0.55, ry * 0.5, '#8a96b0');
  }
  // corals (difference 4: staghorn colour, 5: anemone tentacles)
  const staghorn = (x, y, s, tone) => {
    const branch = (bx, by, a, len, w) => {
      if (len < 12) { circle(ctx, bx, by, w * 0.8, shade(tone, 26)); return; }
      const ex = bx + Math.cos(a) * len;
      const ey = by + Math.sin(a) * len;
      line(ctx, bx, by, ex, ey, tone, w);
      branch(ex, ey, a - 0.42, len * 0.72, w * 0.74);
      branch(ex, ey, a + 0.38, len * 0.72, w * 0.74);
    };
    branch(x, y, -Math.PI / 2, 44 * s, 9 * s);
  };
  staghorn(84, 486, 1.15, d[3] ? '#35c4b5' : '#f28bb0');
  staghorn(492, 492, 1.0, '#f28b4a');
  const anemone = (x, y, tone, tips) => {
    ellipse(ctx, x, y + 8, 30, 13, shade(tone, -24));
    const rnd = seededRandom(Math.round(x));
    for (let i = 0; i < tips; i++) {
      const a = -Math.PI / 2 + (i / Math.max(1, tips - 1) - 0.5) * 1.9;
      const ex = x + Math.cos(a) * 34;
      const ey = y + Math.sin(a) * 30;
      line(ctx, x, y + 4, ex, ey, tone, 5);
      circle(ctx, ex, ey, 4.6, shade(tone, 34));
    }
  };
  anemone(196, 484, '#b565d8', d[4] ? 7 : 13);
  anemone(386, 496, '#35c4b5', 11);
  // seaweed (difference 6: one frond is shorter / missing a leaf)
  const seaweed = (x, y, h, tone, leaves) => {
    ctx.save();
    ctx.strokeStyle = tone;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x - 16, y - h * 0.36, x + 16, y - h * 0.68, x - 6, y - h);
    ctx.stroke();
    ctx.restore();
    for (let i = 0; i < leaves; i++) {
      const t = 0.24 + i * 0.19;
      ellipse(ctx, x + (i % 2 ? 14 : -14), y - h * t, 15, 5.4, shade(tone, 18), i % 2 ? -0.6 : 0.6);
    }
  };
  seaweed(140, 500, 150, '#2e8e57', 4);
  seaweed(436, 504, 132, '#37915f', d[5] ? 2 : 4);
  seaweed(524, 496, 104, '#2e7d54', 3);
  seaweed(34, 498, 118, '#37915f', 3);
  // treasure chest (difference 7: lid open with gold / shut)
  fillRound(ctx, 252, 462, 72, 42, 6, '#7a5238');
  line(ctx, 252, 478, 324, 478, '#5a3a26', 4);
  line(ctx, 272, 462, 272, 504, '#e8b84b', 6);
  line(ctx, 304, 462, 304, 504, '#e8b84b', 6);
  if (d[6]) {
    ctx.save();
    ctx.translate(252, 462);
    ctx.rotate(-0.72);
    fillRound(ctx, 0, -24, 72, 26, 10, '#8a5f3c');
    ctx.restore();
    for (let i = 0; i < 9; i++) circle(ctx, 262 + (i % 5) * 13, 458 - Math.floor(i / 5) * 9, 6.4, '#ffd968');
    radialGlow(ctx, 288, 452, 52, '#ffe9a8', 0.55);
  } else {
    ctx.fillStyle = '#8a5f3c';
    ctx.beginPath();
    ctx.moveTo(252, 464);
    ctx.quadraticCurveTo(288, 432, 324, 464);
    ctx.closePath(); ctx.fill();
    fillRound(ctx, 280, 464, 16, 20, 3, '#e8b84b');
    circle(ctx, 288, 474, 3.4, '#5a4632');
  }
  // starfish + shells (difference 8: starfish colour)
  const starfish = (x, y, r, tone) => {
    ctx.save();
    ctx.fillStyle = tone;
    ctx.beginPath();
    for (let p = 0; p < 10; p++) {
      const a = -Math.PI / 2 + (p / 10) * Math.PI * 2;
      const rr = p % 2 ? r * 0.48 : r;
      const px = x + Math.cos(a) * rr;
      const py = y + Math.sin(a) * rr;
      if (p === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
    circle(ctx, x, y, 3.4, shade(tone, -30));
  };
  starfish(150, 518, 19, d[7] ? '#35c4b5' : '#f28b4a');
  starfish(452, 522, 15, '#e88bb0');
  for (const [x, y, c] of [[216, 524, '#f4e3c2'], [348, 526, '#f4a9c0'], [96, 526, '#dceef7']]) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x, y, 12, Math.PI, 0);
    ctx.closePath(); ctx.fill();
    for (let i = -2; i <= 2; i++) line(ctx, x, y, x + i * 5.4, y - 11, 'rgba(120,90,70,0.55)', 1.8);
  }
  // jellyfish (difference 9: one jelly drifts away)
  const jelly = (x, y, s, tone) => {
    ctx.save();
    ctx.globalAlpha = 0.88;
    ctx.fillStyle = tone;
    ctx.beginPath();
    ctx.arc(x, y, 24 * s, Math.PI, 0);
    ctx.quadraticCurveTo(x + 12 * s, y + 10 * s, x, y + 6 * s);
    ctx.quadraticCurveTo(x - 12 * s, y + 10 * s, x - 24 * s, y);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = tone;
    ctx.lineWidth = 3.4 * s;
    for (const dx of [-15, -6, 3, 12]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * s, y + 7 * s);
      ctx.bezierCurveTo(x + (dx - 7) * s, y + 26 * s, x + (dx + 7) * s, y + 40 * s, x + dx * s, y + 58 * s);
      ctx.stroke();
    }
    ctx.restore();
    circle(ctx, x - 7 * s, y - 9 * s, 3 * s, 'rgba(255,255,255,0.75)');
  };
  jelly(96, 252, 0.9, 'rgba(244,169,192,0.95)');
  if (!d[8]) jelly(500, 226, 0.78, 'rgba(168,221,239,0.95)');
}

// ------------------------------------------------------------ patisserie
function paintPatisserieWindow(ctx, d) {
  ctx.fillStyle = verticalGradient(ctx, 0, STAGE_H, [
    [0, '#f7e3d3'], [0.55, '#f2cfba'], [1, '#e3b394'],
  ]);
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // wallpaper dots + bunting
  const rnd = seededRandom(64);
  for (let i = 0; i < 90; i++) circle(ctx, rnd() * STAGE_W, rnd() * 430, 3, 'rgba(190,120,100,0.25)');
  const flagCols = ['#e88bb0', '#f2c14e', '#7fb069', '#4a90c2'];
  for (let i = 0; i < 10; i++) {
    const t = i / 9;
    const x = 40 + t * 480;
    const y = 36 + Math.sin(t * Math.PI) * 30;
    triangle(ctx, x - 13, y, x + 13, y, x, y + 28, flagCols[i % 4]);
  }
  line(ctx, 26, 34, 534, 34, 'rgba(120,80,60,0.6)', 2);
  // hanging sign (difference 1: glyph)
  hangingSign(ctx, 222, 84, 116, 44, '#8a4a5e', d[0] ? '☕' : '✿');
  // shelves with jars (difference 2: one jar's contents)
  for (const sy of [176, 252]) {
    fillRound(ctx, 36, sy + 44, 488, 10, 3, '#8a5f3c');
    line(ctx, 52, sy + 54, 52, sy + 70, '#6b4530', 5);
    line(ctx, 508, sy + 54, 508, sy + 70, '#6b4530', 5);
  }
  const jar = (x, y, contents, lid = '#b5563c') => {
    fillRound(ctx, x, y, 40, 48, 7, 'rgba(255,252,246,0.85)');
    fillRound(ctx, x + 4, y + 14, 32, 30, 5, contents);
    fillRound(ctx, x + 2, y - 7, 36, 10, 3, lid);
    circle(ctx, x + 11, y + 24, 3.4, 'rgba(255,255,255,0.7)');
  };
  jar(56, 128, '#e88bb0'); jar(112, 128, '#f2c14e'); jar(168, 128, '#a7c957');
  jar(356, 128, '#c95d63'); jar(412, 128, d[1] ? '#35c4b5' : '#e8a13c'); jar(468, 128, '#b565d8');
  // teapot centre top (difference 3: teapot colour)
  const pot = d[2] ? '#2a9d8f' : '#c94f4f';
  ellipse(ctx, 280, 192, 42, 30, pot);
  triangle(ctx, 242, 186, 214, 168, 246, 204, pot);
  ctx.save();
  ctx.strokeStyle = pot; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(330, 190, 17, -1.2, 1.2); ctx.stroke();
  ctx.restore();
  fillRound(ctx, 262, 158, 36, 10, 4, shade(pot, -26));
  circle(ctx, 280, 154, 6.4, '#f2c14e');
  for (let i = 0; i < 5; i++) circle(ctx, 252 + i * 14, 196, 4.6, 'rgba(255,240,220,0.85)');
  // cake stands row (differences 4,5,6)
  const cakeStand = (x, y) => {
    ellipse(ctx, x, y, 56, 10, '#fdf6e3');
    line(ctx, x, y + 6, x, y + 30, '#c9b896', 6);
    ellipse(ctx, x, y + 34, 30, 6, '#e8dcc0');
  };
  // layered cake (difference 4: cherry count on top)
  cakeStand(110, 318);
  fillRound(ctx, 66, 272, 88, 46, 8, '#f4a9c0');
  fillRound(ctx, 66, 272, 88, 15, 7, '#fdf6e3');
  for (let i = 0; i < 6; i++) circle(ctx, 76 + i * 14, 290, 5.4, '#e88bb0');
  const cherries = d[3] ? 3 : 5;
  for (let i = 0; i < cherries; i++) {
    const cx = 110 + (i - (cherries - 1) / 2) * 17;
    circle(ctx, cx, 264, 7.4, '#c22f4e');
    line(ctx, cx, 258, cx + 4, 248, '#4a7d3a', 2);
    circle(ctx, cx - 2.4, 261, 2.2, 'rgba(255,255,255,0.8)');
  }
  // cupcakes (difference 5: one frosting colour)
  cakeStand(280, 318);
  const cup = (x, y, frosting) => {
    ctx.fillStyle = '#e8a13c';
    ctx.beginPath();
    ctx.moveTo(x - 17, y); ctx.lineTo(x + 17, y);
    ctx.lineTo(x + 12, y + 26); ctx.lineTo(x - 12, y + 26);
    ctx.closePath(); ctx.fill();
    for (let i = -1; i <= 1; i++) line(ctx, x + i * 8, y + 3, x + i * 6, y + 23, 'rgba(140,90,40,0.6)', 2.2);
    circle(ctx, x - 10, y - 4, 10, frosting);
    circle(ctx, x + 10, y - 4, 10, frosting);
    circle(ctx, x, y - 14, 11, frosting);
    circle(ctx, x, y - 26, 5, '#c22f4e');
  };
  cup(238, 288, '#f4a9c0');
  cup(280, 282, d[4] ? '#35c4b5' : '#a8ddef');
  cup(322, 288, '#f2e14e');
  // macaron tower (difference 6: one macaron missing a tier)
  cakeStand(450, 318);
  const macCols = ['#e88bb0', '#a7c957', '#f2c14e', '#b565d8', '#4a90c2'];
  const tiers = d[5] ? 4 : 5;
  for (let tier = 0; tier < tiers; tier++) {
    const n = 5 - tier;
    for (let i = 0; i < n; i++) {
      const mx = 450 + (i - (n - 1) / 2) * 21;
      const my = 304 - tier * 17;
      ellipse(ctx, mx, my, 11, 7, macCols[(tier + i) % macCols.length]);
      line(ctx, mx - 10, my, mx + 10, my, 'rgba(255,252,246,0.9)', 3);
    }
  }
  // counter
  ctx.fillStyle = verticalGradient(ctx, 368, STAGE_H, [[0, '#a9784e'], [1, '#7a5238']]);
  ctx.fillRect(0, 368, STAGE_W, STAGE_H - 368);
  fillRound(ctx, 0, 362, 560, 14, 3, '#c9a86a');
  for (let x = 30; x < 560; x += 62) fillRound(ctx, x, 392, 44, 116, 5, 'rgba(0,0,0,0.14)');
  // croissants on a tray (difference 7: croissant count)
  ellipse(ctx, 118, 452, 78, 16, '#e8dcc0');
  const croissant = (x, y, s) => {
    ctx.save();
    ctx.strokeStyle = '#d98e4a';
    ctx.lineWidth = 13 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, y, 17 * s, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.strokeStyle = '#b96f32';
    ctx.lineWidth = 3 * s;
    for (const f of [-0.6, 0, 0.6]) {
      ctx.beginPath();
      ctx.arc(x, y, 17 * s, Math.PI * (1.5 + f * 0.5), Math.PI * (1.5 + f * 0.5 + 0.07));
      ctx.stroke();
    }
    ctx.restore();
  };
  croissant(84, 446, 1); croissant(128, 440, 1.05); croissant(160, 452, 0.92);
  if (!d[6]) croissant(104, 424, 0.95);
  // cat asleep on the counter (difference 8)
  if (!d[7]) {
    ellipse(ctx, 452, 446, 44, 19, '#8a93a8');
    circle(ctx, 414, 438, 16, '#8a93a8');
    triangle(ctx, 402, 428, 404, 412, 412, 424, '#8a93a8');
    triangle(ctx, 420, 424, 428, 412, 430, 428, '#8a93a8');
    ctx.save();
    ctx.strokeStyle = '#5d6a84'; ctx.lineWidth = 3;
    for (const dx of [-16, 2, 20]) {
      ctx.beginPath();
      ctx.arc(452 + dx, 446, 15, Math.PI * 1.15, Math.PI * 1.7);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(496, 452, 16, Math.PI * 0.9, Math.PI * 1.8);
    ctx.stroke();
    ctx.restore();
    line(ctx, 406, 440, 414, 440, '#3a3f52', 2.4);
    ellipse(ctx, 422, 448, 5, 3.4, '#e89bb0');
    ctx.save();
    ctx.fillStyle = '#8a6a8a';
    ctx.font = '700 19px Georgia, serif';
    ctx.fillText('z', 398, 414);
    ctx.font = '700 25px Georgia, serif';
    ctx.fillText('z', 386, 394);
    ctx.restore();
  }
  // menu board (difference 9: today's special star)
  fillRound(ctx, 238, 398, 92, 108, 6, '#3d4a42');
  ctx.save();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3;
  roundedRect(ctx, 244, 404, 80, 96, 4); ctx.stroke();
  ctx.fillStyle = '#f4e3c2';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TODAY', 284, 428);
  ctx.font = '13px Georgia, serif';
  ctx.fillText('rose tart', 284, 450);
  ctx.fillText('fern fizz', 284, 470);
  ctx.fillText('moon bun', 284, 490);
  if (!d[8]) {
    ctx.fillStyle = '#ffd968';
    ctx.font = '17px Georgia, serif';
    ctx.fillText('★', 318, 452);
  }
  ctx.restore();
  pottedPlant(ctx, 528, 500, 0.78, '#3f9e63', '#8a4a5e');
  flowerPatch(ctx, 36, 512, 120, 71, ['#e88bb0', '#ffffff', '#f2c14e'], 10);
}

// ----------------------------------------------------------- observatory
function paintMountainObservatory(ctx, d) {
  ctx.fillStyle = verticalGradient(ctx, 0, 420, [
    [0, '#101736'], [0.55, '#2c3460'], [1, '#6e5a8a'],
  ]);
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  starField(ctx, 2024, 170, 330);
  // milky way band
  ctx.save();
  ctx.translate(280, 150);
  ctx.rotate(-0.5);
  const mw = ctx.createLinearGradient(0, -46, 0, 46);
  mw.addColorStop(0, 'rgba(200,215,255,0)');
  mw.addColorStop(0.5, 'rgba(200,215,255,0.20)');
  mw.addColorStop(1, 'rgba(200,215,255,0)');
  ctx.fillStyle = mw;
  ctx.fillRect(-380, -46, 760, 92);
  ctx.restore();
  // difference 1: a shooting star (or clear sky)
  if (!d[0]) {
    const g = ctx.createLinearGradient(120, 66, 196, 118);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(1, '#ffffff');
    ctx.save();
    ctx.strokeStyle = g;
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    line(ctx, 120, 66, 196, 118, g, 3.4);
    ctx.restore();
    circle(ctx, 198, 120, 4, '#ffffff');
    radialGlow(ctx, 198, 120, 26, '#ffffff', 0.8);
  }
  fullMoon(ctx, 482, 76, 27);
  // constellation (difference 2: one star missing)
  const cons = [[96, 150], [140, 118], [188, 138], [226, 104], [268, 128]];
  ctx.save();
  ctx.strokeStyle = 'rgba(190,210,255,0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  cons.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
  ctx.stroke();
  ctx.restore();
  cons.forEach(([x, y], i) => {
    if (i === 3 && d[1]) return;
    radialGlow(ctx, x, y, 18, '#cfe0ff', 0.7);
    circle(ctx, x, y, 3.8, '#ffffff');
  });
  // mountains with snowcaps
  const peak = (x, base, w, h, tone) => {
    triangle(ctx, x - w / 2, base, x, base - h, x + w / 2, base, tone);
    ctx.fillStyle = '#eef3fb';
    ctx.beginPath();
    ctx.moveTo(x - w * 0.16, base - h * 0.72);
    ctx.lineTo(x, base - h);
    ctx.lineTo(x + w * 0.16, base - h * 0.72);
    ctx.lineTo(x + w * 0.06, base - h * 0.64);
    ctx.lineTo(x, base - h * 0.72);
    ctx.lineTo(x - w * 0.07, base - h * 0.63);
    ctx.closePath(); ctx.fill();
  };
  peak(86, 430, 250, 215, '#39466e');
  peak(486, 436, 260, 240, '#333f66');
  peak(300, 446, 330, 170, '#2c3860');
  // observatory dome (difference 3: dome slit open/closed)
  fillRound(ctx, 196, 330, 168, 116, 6, '#5d6a8a');
  brickWall(ctx, 196, 330, 168, 116, '#55638a', 'rgba(20,26,48,0.35)');
  ctx.fillStyle = '#8a96b8';
  ctx.beginPath();
  ctx.arc(280, 332, 92, Math.PI, 0);
  ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.strokeStyle = 'rgba(40,50,80,0.55)';
  ctx.lineWidth = 3;
  for (const f of [-0.66, -0.33, 0, 0.33, 0.66]) {
    ctx.beginPath();
    ctx.ellipse(280, 332, Math.abs(f) * 130 + 2, 92, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  if (!d[2]) {
    fillRound(ctx, 266, 238, 30, 96, 8, '#141b38');
    // telescope peeking out
    ctx.save();
    ctx.translate(282, 272);
    ctx.rotate(-0.62);
    fillRound(ctx, -9, -64, 18, 74, 7, '#c9a86a');
    fillRound(ctx, -12, -72, 24, 14, 5, '#8a6a3a');
    ctx.restore();
  } else {
    fillRound(ctx, 266, 238, 30, 96, 8, '#7a88ae');
  }
  litWindow(ctx, 222, 366, 30, 40, '#ffd98a', '#2c3860');
  // difference 4: a second window dark
  litWindow(ctx, 308, 366, 30, 40, d[3] ? '#232c4c' : '#ffd98a', '#2c3860');
  fillRound(ctx, 262, 392, 36, 54, 14, '#3a2c22');
  circle(ctx, 290, 420, 3.2, '#e8b84b');
  hangingLantern(ctx, 244, 392, 13, '#ffb46a');
  // pine forest
  const pine = (x, y, s, tone) => {
    fillRound(ctx, x - 3.4 * s, y - 16 * s, 6.8 * s, 16 * s, 2, '#4a3628');
    for (let i = 0; i < 3; i++) {
      const w = (44 - i * 10) * s;
      const ty = y - 14 * s - i * 26 * s;
      triangle(ctx, x - w / 2, ty, x, ty - 38 * s, x + w / 2, ty, tone);
    }
  };
  pine(52, 470, 1.15, '#1f4a3c');
  pine(112, 486, 0.9, '#265846');
  pine(164, 466, 0.72, '#1f4a3c');
  pine(404, 468, 0.78, '#265846');
  pine(462, 488, 1.0, '#1f4a3c');
  pine(522, 466, 1.2, '#1a4236');
  // snow ground + path
  ctx.fillStyle = verticalGradient(ctx, 440, STAGE_H, [[0, '#dfe8f6'], [1, '#b9c8e4']]);
  ctx.beginPath();
  ctx.moveTo(0, 468);
  ctx.quadraticCurveTo(200, 438, 380, 462);
  ctx.quadraticCurveTo(480, 476, 560, 458);
  ctx.lineTo(560, 540); ctx.lineTo(0, 540);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(150,170,205,0.55)';
  ctx.beginPath();
  ctx.moveTo(262, 446);
  ctx.quadraticCurveTo(250, 496, 218, 540);
  ctx.lineTo(300, 540);
  ctx.quadraticCurveTo(292, 492, 298, 446);
  ctx.closePath(); ctx.fill();
  // astronomer with tripod telescope (difference 5: scarf colour)
  ellipse(ctx, 128, 486, 15, 24, '#3a4668');
  circle(ctx, 128, 454, 10.5, '#e8b48c');
  ellipse(ctx, 128, 444, 15, 5, '#5d6a8a');
  fillRound(ctx, 116, 430, 24, 15, 5, '#5d6a8a');
  const scarf = d[4] ? '#f2c14e' : '#e2543e';
  fillRound(ctx, 116, 462, 24, 9, 4, scarf);
  fillRound(ctx, 132, 468, 9, 24, 4, scarf);
  ctx.save();
  ctx.translate(168, 466);
  ctx.rotate(-0.58);
  fillRound(ctx, -8, -52, 16, 62, 6, '#b5563c');
  fillRound(ctx, -11, -60, 22, 13, 5, '#8a3b46');
  circle(ctx, 0, -54, 5.4, '#a8ddef');
  ctx.restore();
  line(ctx, 168, 472, 146, 514, '#4a3628', 4.4);
  line(ctx, 168, 472, 190, 514, '#4a3628', 4.4);
  line(ctx, 168, 472, 168, 516, '#4a3628', 4.4);
  // snowman (difference 6: carrot nose / coal smile)
  circle(ctx, 452, 500, 26, '#f4f8ff');
  circle(ctx, 452, 462, 18, '#f4f8ff');
  circle(ctx, 452, 436, 13, '#f4f8ff');
  circle(ctx, 447, 433, 2.2, '#232c4c');
  circle(ctx, 457, 433, 2.2, '#232c4c');
  if (!d[5]) triangle(ctx, 452, 436, 474, 440, 452, 442, '#f28b4a');
  fillRound(ctx, 436, 448, 32, 8, 4, '#2a9d8f');
  fillRound(ctx, 448, 452, 9, 22, 4, '#2a9d8f');
  circle(ctx, 452, 462, 2.8, '#232c4c');
  circle(ctx, 452, 474, 2.8, '#232c4c');
  line(ctx, 434, 464, 408, 446, '#5a4030', 3.6);
  line(ctx, 470, 464, 494, 444, '#5a4030', 3.6);
  // owl on a branch (difference 7)
  line(ctx, 36, 348, 128, 330, '#3a2c3a', 6);
  if (!d[6]) {
    ellipse(ctx, 86, 312, 17, 21, '#7a5a44');
    ellipse(ctx, 86, 320, 11, 14, '#e8dcc8');
    circle(ctx, 79, 302, 6.4, '#fdf6e3');
    circle(ctx, 93, 302, 6.4, '#fdf6e3');
    circle(ctx, 79, 302, 2.8, '#23203a');
    circle(ctx, 93, 302, 2.8, '#23203a');
    triangle(ctx, 82, 308, 90, 308, 86, 314, '#e8a13c');
    triangle(ctx, 72, 292, 76, 280, 82, 290, '#7a5a44');
    triangle(ctx, 100, 292, 96, 280, 90, 290, '#7a5a44');
  }
  // campfire (difference 8: fire lit or cold ashes)
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    ellipse(ctx, 356 + Math.cos(a) * 26, 508 + Math.sin(a) * 9, 8, 5.4, '#8a93a8');
  }
  line(ctx, 338, 512, 374, 500, '#5a4030', 6);
  line(ctx, 374, 512, 338, 500, '#6b4a34', 6);
  if (!d[7]) {
    radialGlow(ctx, 356, 494, 58, '#ffb46a', 0.75);
    triangle(ctx, 340, 508, 356, 464, 372, 508, '#e8734a');
    triangle(ctx, 347, 508, 356, 480, 365, 508, '#f2c14e');
    triangle(ctx, 352, 508, 356, 492, 360, 508, '#fff2c0');
  }
  // red sled (difference 9: present or gone)
  if (!d[8]) {
    fillRound(ctx, 486, 512, 58, 8, 3, '#c94f4f');
    line(ctx, 492, 520, 492, 530, '#8a3b46', 4);
    line(ctx, 536, 520, 536, 530, '#8a3b46', 4);
    ctx.save();
    ctx.strokeStyle = '#8a3b46';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(484, 532);
    ctx.lineTo(548, 532);
    ctx.quadraticCurveTo(560, 532, 558, 520);
    ctx.stroke();
    ctx.restore();
    fillRound(ctx, 500, 496, 30, 16, 4, '#e8a13c');
    line(ctx, 500, 504, 530, 504, '#b96f32', 3);
  }
}

export const WILD_SCENES = [
  {
    id: 'glass-fern-greenhouse', name: 'The Glass-Fern Greenhouse', place: 'Scene 5 · Humid & green',
    time: 185, mote: '#d8ffd8', paint: paintGlassFernGreenhouse,
    diffs: [
      { x: 452, y: 84, r: 42, label: 'a cloud crossed the sun' },
      { x: 356, y: 96, r: 38, label: 'the hanging flowers changed colour' },
      { x: 282, y: 492, r: 38, label: 'one koi left the pond' },
      { x: 220, y: 440, r: 40, label: 'the watering can changed colour' },
      { x: 150, y: 268, r: 38, label: 'a butterfly changed wings' },
      { x: 486, y: 352, r: 38, label: 'the branch bird flew off' },
      { x: 96, y: 452, r: 40, label: 'a potted plant burst into bloom' },
      { x: 322, y: 424, r: 36, label: 'the snail shell changed stripes' },
      { x: 280, y: 252, r: 36, label: 'one paper star went dark' },
    ],
  },
  {
    id: 'deep-reef-garden', name: 'Deep Reef Garden', place: 'Scene 6 · Under the rays',
    time: 180, mote: '#bfeaff', paint: paintDeepReefGarden,
    diffs: [
      { x: 466, y: 240, r: 42, label: 'a bubble trail vanished' },
      { x: 206, y: 196, r: 38, label: 'one fish changed colour' },
      { x: 394, y: 248, r: 36, label: 'the turtle lost its golden spot' },
      { x: 84, y: 430, r: 42, label: 'the staghorn coral changed colour' },
      { x: 196, y: 462, r: 40, label: 'the anemone tucked in its tentacles' },
      { x: 436, y: 440, r: 40, label: 'the seaweed lost its leaves' },
      { x: 288, y: 452, r: 42, label: 'the treasure chest opened' },
      { x: 150, y: 518, r: 34, label: 'the starfish changed colour' },
      { x: 500, y: 240, r: 42, label: 'a jellyfish drifted away' },
    ],
  },
  {
    id: 'patisserie-window', name: 'The Patisserie Window', place: 'Scene 7 · Sugar & steam',
    time: 175, mote: '#ffe0ec', paint: paintPatisserieWindow,
    diffs: [
      { x: 280, y: 106, r: 42, label: 'the shop sign changed its glyph' },
      { x: 432, y: 150, r: 38, label: 'one jar changed its contents' },
      { x: 280, y: 186, r: 44, label: 'the teapot changed colour' },
      { x: 110, y: 258, r: 40, label: 'the cake lost two cherries' },
      { x: 280, y: 272, r: 38, label: 'a cupcake changed frosting' },
      { x: 450, y: 252, r: 42, label: 'the macaron tower lost a tier' },
      { x: 104, y: 424, r: 40, label: 'one croissant was eaten' },
      { x: 452, y: 436, r: 44, label: 'the counter cat woke and left' },
      { x: 318, y: 450, r: 34, label: "today's special lost its star" },
    ],
  },
  {
    id: 'mountain-observatory', name: 'Mountain Observatory', place: 'Scene 8 · The last hunt',
    time: 170, mote: '#cfe0ff', paint: paintMountainObservatory,
    diffs: [
      { x: 160, y: 92, r: 44, label: 'the shooting star faded' },
      { x: 226, y: 104, r: 36, label: 'a constellation star went out' },
      { x: 281, y: 272, r: 44, label: 'the dome slit closed' },
      { x: 323, y: 386, r: 36, label: 'an observatory window went dark' },
      { x: 128, y: 472, r: 38, label: 'the astronomer changed scarves' },
      { x: 460, y: 439, r: 34, label: 'the snowman lost its nose' },
      { x: 86, y: 308, r: 40, label: 'the owl flew off' },
      { x: 356, y: 492, r: 42, label: 'the campfire went cold' },
      { x: 515, y: 512, r: 42, label: 'the red sled slid away' },
    ],
  },
];
