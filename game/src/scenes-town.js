// Ember & Echo — town scenes: lantern market, clocktower square,
// rainy bookshop alley and the night-train platform.
// Each painter draws BOTH twins; d[i] is true only on the right panel,
// exactly where difference i lives. Coordinates are stage pixels (560x540).

import {
  STAGE_W, STAGE_H, seededRandom, verticalGradient, radialGlow, fillRound,
  roundedRect, circle, ellipse, triangle, line, starField, crescentMoon,
  fullMoon, cloudPuff, hangingLantern, stringLights, litWindow,
  stripedAwning, woodenCrate, pottedPlant, leafyTree, sittingCat,
  littleBird, flowerPatch, cobblestones, brickWall, hangingSign, shade,
} from './paint-kit.js';

// ---------------------------------------------------------------- market
function paintLanternMarket(ctx, d) {
  ctx.fillStyle = verticalGradient(ctx, 0, 360, [
    [0, '#1d2447'], [0.45, '#4a3566'], [0.78, '#b45a52'], [1, '#e8935c'],
  ]);
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  starField(ctx, 41, 90, 190);
  if (d[0]) fullMoon(ctx, 486, 66, 24); else crescentMoon(ctx, 486, 66, 26, '#f7e8b8', '#232a4e');
  cloudPuff(ctx, 120, 74, 0.9, 'rgba(70,58,104,0.85)');
  cloudPuff(ctx, 330, 48, 0.65, 'rgba(80,64,112,0.8)');
  // far rooftops
  ctx.fillStyle = '#33264d';
  ctx.beginPath();
  ctx.moveTo(0, 300);
  for (const [x, y] of [[0, 252], [70, 252], [96, 222], [150, 252], [230, 240], [262, 210], [300, 240], [392, 232], [424, 204], [470, 232], [560, 244], [560, 300]]) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 22; i++) {
    const rnd = seededRandom(900 + i);
    fillRound(ctx, 14 + rnd() * 520, 248 + rnd() * 38, 7, 10, 1, rnd() > 0.4 ? '#ffd98a' : '#4a3a66');
  }
  // side buildings
  brickWall(ctx, -6, 150, 104, 300, '#5d3d52');
  brickWall(ctx, 466, 138, 100, 312, '#54405e');
  litWindow(ctx, 22, 182, 30, 42, '#ffca7a');
  litWindow(ctx, 22, 252, 30, 42, '#ffb46a');
  litWindow(ctx, 492, 176, 30, 42, '#ffca7a');
  // difference 8: a lit window goes dark
  litWindow(ctx, 492, 252, 30, 42, d[7] ? '#2c3350' : '#ffd98a');
  triangle(ctx, -12, 152, 46, 112, 104, 152, '#2c2138');
  triangle(ctx, 460, 140, 514, 100, 572, 140, '#2c2138');
  // string lights + bunting (difference 7: one flag changes colour)
  stringLights(ctx, 60, 128, 500, 118, 66, 13, ['#ffd166', '#ff8fa3', '#8be0d4', '#ffb46a']);
  stringLights(ctx, 20, 196, 540, 186, 52, 15, ['#ffb46a', '#ffd166', '#ff8fa3']);
  const flagCols = ['#e2543e', '#f2c14e', '#3fa7a0', '#7a5fb0', '#e88bb0'];
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const x = 150 + t * 260;
    const y = 96 + Math.sin(t * Math.PI) * 26;
    const col = i === 4 && d[6] ? '#3fa7a0' : flagCols[i % flagCols.length];
    triangle(ctx, x - 11, y, x + 11, y, x, y + 24, col);
  }
  line(ctx, 138, 94, 422, 94, 'rgba(20,16,32,0.7)', 1.6);
  // hanging lanterns (difference 3: the middle lantern turns teal)
  hangingLantern(ctx, 150, 168, 21, '#ff9e57');
  hangingLantern(ctx, 282, 150, 24, d[2] ? '#35c4b5' : '#e2543e');
  hangingLantern(ctx, 408, 170, 20, '#f2c14e');
  hangingLantern(ctx, 84, 300, 16, '#e88bb0');
  hangingLantern(ctx, 474, 318, 16, '#ff9e57');
  // left stall (difference 2: awning stripes swap red for teal)
  fillRound(ctx, 52, 300, 176, 118, 4, '#4a3049');
  litWindow(ctx, 70, 322, 140, 62, '#ffdf9e', '#33213a', false);
  for (let i = 0; i < 5; i++) {
    const jx = 84 + i * 28;
    fillRound(ctx, jx, 348, 18, 30, 5, ['#c95d63', '#e8a13c', '#7fb069', '#5b8e7d', '#bc6c25'][i]);
    fillRound(ctx, jx + 3, 342, 12, 8, 2, '#3a2a3f');
    circle(ctx, jx + 9, 362, 5, 'rgba(255,255,255,0.35)');
  }
  stripedAwning(ctx, 40, 262, 200, 34, d[1] ? '#2a9d8f' : '#c94f4f', '#f4e3c2', 8);
  line(ctx, 56, 296, 56, 428, '#33213a', 6);
  line(ctx, 224, 296, 224, 428, '#33213a', 6);
  fillRound(ctx, 44, 412, 192, 14, 3, '#6b4530');
  // right stall with hanging sign (difference 4: the sign's glyph)
  fillRound(ctx, 336, 306, 168, 112, 4, '#42304e');
  litWindow(ctx, 352, 330, 136, 56, '#ffd98a', '#33213a', false);
  for (let i = 0; i < 4; i++) {
    const bx = 366 + i * 32;
    ellipse(ctx, bx + 12, 368, 15, 10, ['#e8a13c', '#c95d63', '#7fb069', '#e88bb0'][i]);
    for (let k = 0; k < 5; k++) circle(ctx, bx + 4 + (k % 3) * 8, 360 - Math.floor(k / 3) * 8, 5.4, ['#f2c14e', '#e2543e', '#a7c957', '#f4a9c0'][i]);
  }
  stripedAwning(ctx, 326, 272, 188, 32, '#7a5fb0', '#f4e3c2', 8);
  line(ctx, 340, 304, 340, 428, '#33213a', 6);
  line(ctx, 500, 304, 500, 428, '#33213a', 6);
  fillRound(ctx, 330, 412, 182, 14, 3, '#6b4530');
  hangingSign(ctx, 386, 214, 66, 40, '#8a3b46', d[3] ? '☾' : '★');
  // ground, puddles, crates
  ctx.fillStyle = verticalGradient(ctx, 424, STAGE_H, [[0, '#57486a'], [1, '#3c3350']]);
  ctx.fillRect(0, 424, STAGE_W, STAGE_H - 424);
  cobblestones(ctx, 438, 77, '#52466a');
  // hooded shoppers (silhouettes keep the scene faceless and calm)
  for (const [x, y, s, c] of [[262, 452, 1, '#2e2a44'], [306, 458, 0.86, '#3d2c4e'], [150, 462, 0.8, '#33284a']]) {
    ellipse(ctx, x, y - 34 * s, 15 * s, 30 * s, c);
    circle(ctx, x, y - 70 * s, 11 * s, c);
    ellipse(ctx, x, y - 66 * s, 7 * s, 8 * s, '#e8b48c');
    fillRound(ctx, x + 12 * s, y - 40 * s, 16 * s, 20 * s, 3, '#8a6a42');
  }
  ellipse(ctx, 352, 498, 74, 15, 'rgba(120,140,200,0.4)');
  ellipse(ctx, 352, 496, 58, 10, 'rgba(255,180,110,0.35)');
  // difference 9: a paper boat sails the puddle (or not)
  if (!d[8]) {
    triangle(ctx, 338, 498, 366, 498, 352, 480, '#fdf6e3');
    triangle(ctx, 352, 480, 352, 498, 366, 498, '#e8dcc0');
    line(ctx, 330, 502, 374, 502, 'rgba(255,255,255,0.5)', 1.6);
  }
  woodenCrate(ctx, 58, 452, 62, 52);
  woodenCrate(ctx, 66, 412, 50, 44, '#a9784e');
  // difference 5: the market cat vanishes
  if (!d[4]) sittingCat(ctx, 92, 412, 0.92);
  woodenCrate(ctx, 452, 456, 64, 50, '#8a5f3c');
  pottedPlant(ctx, 530, 500, 0.9, '#3f9e63', '#b5563c');
  // fruit barrow (difference 6: red apples turn green)
  fillRound(ctx, 216, 452, 104, 12, 3, '#6b4530');
  circle(ctx, 236, 478, 13, '#33213a');
  circle(ctx, 300, 478, 13, '#33213a');
  circle(ctx, 236, 478, 5, '#c9a86a');
  circle(ctx, 300, 478, 5, '#c9a86a');
  const apple = d[5] ? '#a7c957' : '#d64541';
  for (let i = 0; i < 8; i++) {
    const ax = 230 + (i % 4) * 24;
    const ay = 440 - Math.floor(i / 4) * 17;
    circle(ctx, ax, ay, 10.5, apple);
    line(ctx, ax, ay - 10, ax + 3, ay - 16, '#5a4030', 2);
    ellipse(ctx, ax + 6, ay - 13, 5, 2.6, '#4a9e57', -0.5);
    circle(ctx, ax - 3.4, ay - 3.4, 2.6, 'rgba(255,255,255,0.55)');
  }
  radialGlow(ctx, 282, 150, 130, '#ffb46a', 0.16);
  radialGlow(ctx, 140, 360, 150, '#ffca7a', 0.14);
}

// ----------------------------------------------------------- clocktower
function paintClocktowerSquare(ctx, d) {
  ctx.fillStyle = verticalGradient(ctx, 0, 400, [
    [0, '#7fb2d9'], [0.55, '#c9dfef'], [1, '#f6e3c2'],
  ]);
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // difference 1: the sun trades places with a cloud bank
  if (d[0]) { cloudPuff(ctx, 84, 70, 1.05, '#ffffff'); }
  else {
    radialGlow(ctx, 84, 70, 90, '#ffe9a8', 0.8);
    circle(ctx, 84, 70, 30, '#ffd968');
    circle(ctx, 84, 70, 24, '#ffe9a8');
  }
  cloudPuff(ctx, 300, 58, 0.8, 'rgba(255,255,255,0.92)');
  cloudPuff(ctx, 486, 96, 0.7, 'rgba(255,255,255,0.85)');
  // birds (difference 2: one bird is missing from the flock)
  const flock = [[196, 96], [232, 78], [268, 100], [330, 128], [368, 108]];
  flock.forEach(([x, y], i) => {
    if (i === 2 && d[1]) return;
    ctx.save();
    ctx.strokeStyle = '#33506e';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x - 8, y, 8, Math.PI * 1.15, Math.PI * 1.85);
    ctx.arc(x + 8, y, 8, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.restore();
  });
  // distant hills + rooftops
  ctx.fillStyle = '#8fb08a';
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.quadraticCurveTo(140, 262, 300, 322);
  ctx.quadraticCurveTo(440, 368, 560, 306);
  ctx.lineTo(560, 400); ctx.lineTo(0, 400);
  ctx.closePath(); ctx.fill();
  for (const [x, y, w, c] of [[8, 318, 92, '#b5563c'], [108, 332, 76, '#c97b4a'], [392, 326, 84, '#b5563c'], [482, 314, 84, '#a34a52']]) {
    fillRound(ctx, x, y, w, 86, 2, '#e8dcc8');
    triangle(ctx, x - 6, y + 2, x + w / 2, y - 34, x + w + 6, y + 2, c);
    litWindow(ctx, x + 14, y + 22, 20, 28, '#bfe0f2', '#6b5540');
    litWindow(ctx, x + w - 34, y + 22, 20, 28, '#bfe0f2', '#6b5540');
  }
  // the tower
  brickWall(ctx, 238, 150, 92, 262, '#c08552');
  fillRound(ctx, 230, 140, 108, 16, 3, '#8a5f3c');
  triangle(ctx, 224, 142, 284, 58, 344, 142, '#4a6b8a');
  line(ctx, 284, 58, 284, 34, '#33506e', 3);
  // difference 3: the pennant flips colour
  triangle(ctx, 284, 34, 284, 52, 312, 43, d[2] ? '#2a9d8f' : '#e2543e');
  // clock face (difference 4: the hands tell a different hour)
  circle(ctx, 284, 196, 37, '#fdf6e3');
  ctx.save();
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(284, 196, 37, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, 284 + Math.cos(a) * 29, 196 + Math.sin(a) * 29,
      284 + Math.cos(a) * 34, 196 + Math.sin(a) * 34, '#5a4632', i % 3 ? 2 : 3.6);
  }
  const hourA = (d[3] ? 7 : 4) / 12 * Math.PI * 2 - Math.PI / 2;
  const minA = 2 / 12 * Math.PI * 2 - Math.PI / 2;
  line(ctx, 284, 196, 284 + Math.cos(hourA) * 19, 196 + Math.sin(hourA) * 19, '#33241a', 5);
  line(ctx, 284, 196, 284 + Math.cos(minA) * 27, 196 + Math.sin(minA) * 27, '#33241a', 3.4);
  circle(ctx, 284, 196, 4.4, '#b5563c');
  // belfry arch + bell (difference 5: the bell is gone)
  fillRound(ctx, 262, 262, 44, 62, 20, '#3d2c22');
  if (!d[4]) {
    ctx.fillStyle = '#e8b84b';
    ctx.beginPath();
    ctx.moveTo(272, 306);
    ctx.quadraticCurveTo(272, 282, 284, 280);
    ctx.quadraticCurveTo(296, 282, 296, 306);
    ctx.lineTo(300, 312); ctx.lineTo(268, 312);
    ctx.closePath(); ctx.fill();
    circle(ctx, 284, 316, 4, '#8a6a2a');
  }
  litWindow(ctx, 270, 348, 28, 40, '#ffe2a8', '#6b5540');
  fillRound(ctx, 264, 398, 40, 56, 16, '#5a4030');
  circle(ctx, 296, 428, 3.4, '#e8b84b');
  // square, fountain, benches, lamps
  ctx.fillStyle = verticalGradient(ctx, 404, STAGE_H, [[0, '#d9c9a8'], [1, '#b8a37e']]);
  ctx.fillRect(0, 404, STAGE_W, STAGE_H - 404);
  cobblestones(ctx, 452, 31, '#c4b28e');
  ellipse(ctx, 130, 478, 86, 26, '#9a8a6e');
  ellipse(ctx, 130, 472, 78, 22, '#7fc4d9');
  ellipse(ctx, 130, 470, 60, 15, '#a8ddef');
  fillRound(ctx, 124, 420, 12, 44, 4, '#9a8a6e');
  ellipse(ctx, 130, 420, 30, 9, '#b0a07e');
  // difference 6: the fountain's top jet stops
  if (!d[5]) {
    ctx.save();
    ctx.strokeStyle = 'rgba(190,230,250,0.95)';
    ctx.lineWidth = 3;
    for (const dx of [-26, -13, 0, 13, 26]) {
      ctx.beginPath();
      ctx.moveTo(130, 414);
      ctx.quadraticCurveTo(130 + dx * 0.7, 384, 130 + dx * 1.7, 462);
      ctx.stroke();
    }
    ctx.restore();
    circle(ctx, 130, 410, 6, '#eaf7ff');
  }
  for (const bx of [330, 452]) {
    fillRound(ctx, bx, 470, 74, 9, 3, '#7a5a3c');
    fillRound(ctx, bx, 448, 74, 8, 3, '#8a6a46');
    line(ctx, bx + 6, 456, bx + 6, 470, '#5a4632', 4);
    line(ctx, bx + 68, 456, bx + 68, 470, '#5a4632', 4);
    line(ctx, bx + 8, 479, bx + 8, 496, '#4a3a2c', 5);
    line(ctx, bx + 66, 479, bx + 66, 496, '#4a3a2c', 5);
  }
  // difference 7: a pigeon on the bench (or an empty bench)
  if (!d[6]) {
    ellipse(ctx, 486, 438, 15, 10, '#8a93a8', -0.2);
    circle(ctx, 499, 430, 7, '#6e7a94');
    triangle(ctx, 505, 430, 513, 433, 505, 436, '#e8a13c');
    circle(ctx, 501, 429, 1.7, '#1c1c26');
    ellipse(ctx, 482, 436, 9, 5, '#6e7a94', -0.4);
    triangle(ctx, 472, 434, 458, 428, 460, 440, '#5d6a84');
  }
  leafyTree(ctx, 66, 446, 0.92, '#4a9e57');
  leafyTree(ctx, 506, 440, 0.8, '#3f8e4f');
  flowerPatch(ctx, 330, 508, 180, 55, ['#e2543e', '#f2c14e', '#e88bb0', '#ffffff'], 20);
  // lamp posts (difference 8: one lamp is lit at noon)
  for (const [lx, lit] of [[196, false], [368, d[7]]]) {
    line(ctx, lx, 500, lx, 404, '#33506e', 5);
    fillRound(ctx, lx - 11, 378, 22, 28, 5, lit ? '#ffe9a8' : '#cfe4f2');
    if (lit) radialGlow(ctx, lx, 392, 52, '#ffe9a8', 0.75);
    triangle(ctx, lx - 15, 380, lx, 362, lx + 15, 380, '#33506e');
  }
  // difference 9: the ice-cream cart's umbrella stripes
  fillRound(ctx, 96, 352, 76, 46, 4, '#fdf6e3');
  fillRound(ctx, 96, 352, 76, 12, 4, '#e88bb0');
  circle(ctx, 112, 406, 11, '#4a3a2c');
  circle(ctx, 156, 406, 11, '#4a3a2c');
  line(ctx, 134, 352, 134, 310, '#8a6a46', 4);
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + (i / 6) * Math.PI;
    const a1 = Math.PI + ((i + 1) / 6) * Math.PI;
    ctx.fillStyle = i % 2 ? '#ffffff' : (d[8] ? '#2a9d8f' : '#e2543e');
    ctx.beginPath();
    ctx.moveTo(134, 312);
    ctx.arc(134, 312, 52, a0, a1);
    ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 3; i++) {
    triangle(ctx, 112 + i * 20, 348, 122 + i * 20, 348, 117 + i * 20, 334, '#e8c39a');
    circle(ctx, 117 + i * 20, 330, 8, ['#f4a9c0', '#a8ddef', '#f2c14e'][i]);
  }
}

// ------------------------------------------------------- bookshop alley
function paintRainyBookshopAlley(ctx, d) {
  ctx.fillStyle = verticalGradient(ctx, 0, 380, [
    [0, '#3c4a63'], [0.6, '#5d6f8a'], [1, '#8a93a8'],
  ]);
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  cloudPuff(ctx, 110, 56, 1.1, 'rgba(52,64,88,0.95)');
  cloudPuff(ctx, 420, 44, 1.25, 'rgba(46,58,80,0.95)');
  // rooftops + chimneys (difference 1: chimney smoke)
  ctx.fillStyle = '#2e3a50';
  ctx.fillRect(0, 150, 150, 300);
  ctx.fillRect(414, 140, 146, 310);
  triangle(ctx, -8, 152, 70, 104, 158, 152, '#24304a');
  triangle(ctx, 406, 142, 486, 94, 568, 142, '#24304a');
  fillRound(ctx, 104, 96, 22, 44, 2, '#3c4a63');
  if (!d[0]) {
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.globalAlpha = 0.5 - i * 0.09;
      circle(ctx, 115 + i * 13, 84 - i * 17, 9 + i * 4.5, '#dfe7f2');
      ctx.restore();
    }
  }
  // the bookshop, centre stage
  brickWall(ctx, 150, 168, 260, 286, '#6e4a52');
  triangle(ctx, 138, 170, 280, 104, 422, 170, '#33405c');
  fillRound(ctx, 196, 128, 168, 34, 6, '#f4e3c2');
  ctx.save();
  ctx.fillStyle = '#5a3a44';
  ctx.font = '700 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('EMBER & ECHO', 280, 152);
  ctx.restore();
  // big shop window with book spines (difference 2: one spine changes)
  fillRound(ctx, 172, 196, 216, 150, 6, '#2c2438');
  const winG = verticalGradient(ctx, 202, 340, [[0, '#ffe6b0'], [1, '#f2b879']]);
  fillRound(ctx, 178, 202, 204, 138, 4, winG);
  const spineCols = ['#c94f4f', '#2a9d8f', '#e8a13c', '#5b6ab0', '#7fb069', '#b5658f', '#4a90c2'];
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = 238 + shelf * 44;
    line(ctx, 184, sy + 26, 376, sy + 26, '#7a5238', 5);
    let bx = 188;
    const rnd = seededRandom(300 + shelf);
    let idx = 0;
    while (bx < 362) {
      const bw = 9 + rnd() * 7;
      const bh = 30 + rnd() * 12;
      let col = spineCols[Math.floor(rnd() * spineCols.length)];
      if (shelf === 1 && idx === 6 && d[1]) col = '#f2e14e';
      if (shelf === 1 && idx === 6 && !d[1]) col = '#5b6ab0';
      fillRound(ctx, bx, sy + 26 - bh, bw, bh, 1.5, col);
      line(ctx, bx + 2, sy + 20 - bh + 8, bx + bw - 2, sy + 20 - bh + 8, 'rgba(255,240,200,0.7)', 1.6);
      bx += bw + 2.4;
      idx++;
    }
  }
  // reading lamp glow inside (difference 3: lamp on/off)
  if (!d[2]) {
    radialGlow(ctx, 348, 226, 56, '#fff2c0', 0.85);
    triangle(ctx, 334, 228, 348, 206, 362, 228, '#3f7d5a');
    line(ctx, 348, 228, 348, 246, '#3a2c22', 3.4);
  }
  line(ctx, 280, 202, 280, 340, '#2c2438', 6);
  // door + wreath (difference 4: wreath berries)
  fillRound(ctx, 246, 362, 68, 92, 8, '#3f5a6e');
  fillRound(ctx, 256, 374, 48, 34, 5, '#ffe6b0');
  circle(ctx, 304, 420, 4, '#e8b84b');
  ctx.save();
  ctx.strokeStyle = '#2e7d4f';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(280, 392, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    circle(ctx, 280 + Math.cos(a) * 15, 392 + Math.sin(a) * 15, 3.2, d[3] ? '#f2e14e' : '#d64541');
  }
  // side windows
  litWindow(ctx, 34, 196, 34, 48, '#ffd98a', '#24304a');
  litWindow(ctx, 88, 196, 34, 48, '#9fc4e0', '#24304a');
  litWindow(ctx, 34, 282, 34, 48, '#9fc4e0', '#24304a');
  // difference 5: a silhouette reader appears upstairs
  litWindow(ctx, 442, 188, 34, 48, '#ffd98a', '#24304a');
  if (d[4]) {
    circle(ctx, 459, 206, 7.5, '#3a2c3a');
    ellipse(ctx, 459, 226, 10, 9, '#3a2c3a');
  }
  litWindow(ctx, 498, 188, 34, 48, '#ffd98a', '#24304a');
  litWindow(ctx, 470, 272, 34, 48, '#9fc4e0', '#24304a');
  // awnings over side doors
  stripedAwning(ctx, 22, 356, 104, 26, '#3f7d8a', '#e8e0cc', 6);
  stripedAwning(ctx, 436, 356, 104, 26, '#8a4a5e', '#e8e0cc', 6);
  fillRound(ctx, 52, 386, 46, 68, 6, '#2e3a50');
  fillRound(ctx, 464, 386, 46, 68, 6, '#2e3a50');
  // street, puddles, reflections
  ctx.fillStyle = verticalGradient(ctx, 448, STAGE_H, [[0, '#4a5872'], [1, '#333f57']]);
  ctx.fillRect(0, 448, STAGE_W, STAGE_H - 448);
  cobblestones(ctx, 462, 91, '#46536e');
  ellipse(ctx, 280, 500, 120, 17, 'rgba(255,214,150,0.4)');
  ellipse(ctx, 96, 512, 62, 12, 'rgba(160,190,230,0.4)');
  ellipse(ctx, 478, 508, 58, 11, 'rgba(160,190,230,0.38)');
  // bicycle (difference 6: the basket's flowers)
  const wheel = (x) => {
    ctx.save();
    ctx.strokeStyle = '#1e2739';
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(x, 486, 21, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      line(ctx, x, 486, x + Math.cos(a) * 20, 486 + Math.sin(a) * 20, 'rgba(220,232,245,0.6)', 1.4);
    }
    ctx.restore();
  };
  wheel(150); wheel(216);
  line(ctx, 150, 486, 182, 448, '#c94f4f', 4);
  line(ctx, 182, 448, 216, 486, '#c94f4f', 4);
  line(ctx, 182, 448, 178, 486, '#c94f4f', 4);
  line(ctx, 150, 486, 178, 486, '#c94f4f', 4);
  line(ctx, 206, 442, 216, 486, '#8a93a8', 3.4);
  line(ctx, 196, 440, 216, 438, '#1e2739', 4);
  fillRound(ctx, 168, 434, 26, 7, 3, '#5a4030');
  fillRound(ctx, 218, 452, 30, 22, 3, '#a9784e');
  if (!d[5]) flowerPatch(ctx, 220, 446, 26, 17, ['#e88bb0', '#f2c14e', '#ffffff'], 6);
  // umbrella walker (difference 7: umbrella colour)
  ellipse(ctx, 402, 478, 14, 26, '#2e3a50');
  circle(ctx, 402, 446, 9.5, '#e8b48c');
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + (i / 6) * Math.PI;
    const a1 = Math.PI + ((i + 1) / 6) * Math.PI;
    ctx.fillStyle = i % 2 ? '#f4e3c2' : (d[6] ? '#7a5fb0' : '#d64541');
    ctx.beginPath();
    ctx.moveTo(402, 438);
    ctx.arc(402, 438, 46, a0, a1);
    ctx.closePath(); ctx.fill();
  }
  line(ctx, 402, 438, 402, 470, '#1e2739', 3);
  // cat under the awning (difference 8: present or gone)
  if (!d[7]) sittingCat(ctx, 512, 470, 0.8, '#3a3f52', '#f2c14e');
  // rain streaks + a hanging lantern (difference 9: lantern colour)
  hangingLantern(ctx, 128, 322, 17, d[8] ? '#35c4b5' : '#ffb46a');
  const rnd = seededRandom(1234);
  ctx.save();
  ctx.strokeStyle = 'rgba(205,225,250,0.5)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 130; i++) {
    const x = rnd() * STAGE_W;
    const y = rnd() * STAGE_H;
    line(ctx, x, y, x - 4, y + 15, 'rgba(205,225,250,0.5)', 1.5);
  }
  ctx.restore();
  radialGlow(ctx, 280, 280, 190, '#ffdf9e', 0.13);
}

// -------------------------------------------------------- night train
function paintNightTrainPlatform(ctx, d) {
  ctx.fillStyle = verticalGradient(ctx, 0, 360, [
    [0, '#141b38'], [0.6, '#2c3460'], [1, '#5a4a72'],
  ]);
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  starField(ctx, 733, 120, 220);
  // difference 1: crescent vs full moon over the roofline
  if (d[0]) fullMoon(ctx, 76, 68, 25);
  else crescentMoon(ctx, 76, 68, 27, '#f7e8b8', '#1a2145');
  // station roof + clock
  ctx.fillStyle = '#232a4e';
  ctx.beginPath();
  ctx.moveTo(0, 168); ctx.lineTo(560, 150); ctx.lineTo(560, 196); ctx.lineTo(0, 214);
  ctx.closePath(); ctx.fill();
  for (let x = 24; x < 560; x += 64) line(ctx, x, 196 - x * 0.032, x, 452, '#2c3460', 7);
  circle(ctx, 478, 108, 30, '#fdf6e3');
  ctx.save();
  ctx.strokeStyle = '#3a3460'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(478, 108, 30, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, 478 + Math.cos(a) * 23, 108 + Math.sin(a) * 23,
      478 + Math.cos(a) * 27, 108 + Math.sin(a) * 27, '#3a3460', 2.4);
  }
  // difference 2: the station clock runs an hour fast
  const hA = (d[1] ? 11 : 10) / 12 * Math.PI * 2 - Math.PI / 2;
  line(ctx, 478, 108, 478 + Math.cos(hA) * 15, 108 + Math.sin(hA) * 15, '#23203a', 4.4);
  line(ctx, 478, 108, 478 + Math.cos(-Math.PI / 2 + 0.9) * 21, 108 + Math.sin(-Math.PI / 2 + 0.9) * 21, '#23203a', 3);
  circle(ctx, 478, 108, 3.6, '#b5563c');
  line(ctx, 478, 138, 478, 158, '#3a3460', 4);
  // departure board (difference 3: one destination light)
  fillRound(ctx, 196, 74, 172, 64, 6, '#161c34');
  ctx.save();
  ctx.strokeStyle = '#4a5588'; ctx.lineWidth = 2.4;
  roundedRect(ctx, 200, 78, 164, 56, 4); ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 15px "Courier New", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('22:10  LUMEN BAY', 210, 98);
  ctx.fillText('22:40  FERN HOLLOW', 210, 118);
  ctx.fillStyle = d[2] ? '#7fe0a8' : '#ff8fa3';
  ctx.fillText('23:05  EMBER FALLS', 210, 136 - 8);
  ctx.restore();
  // the train
  fillRound(ctx, 18, 238, 524, 148, 18, '#37506e');
  fillRound(ctx, 18, 238, 524, 34, 16, '#2a405c');
  fillRound(ctx, 18, 352, 524, 16, 6, '#e8a13c');
  fillRound(ctx, 18, 368, 524, 18, 6, '#22364e');
  for (let i = 0; i < 6; i++) {
    const wx = 44 + i * 82;
    // difference 4: one carriage window is dark
    const dark = i === 3 && d[3];
    litWindow(ctx, wx, 288, 58, 52, dark ? '#1d2c42' : '#ffd98a', '#22364e');
    if (!dark && i % 2 === 0) {
      circle(ctx, wx + 29, 318, 10, '#5a4632');
      ellipse(ctx, wx + 29, 338, 14, 8, '#7a4a52');
    }
  }
  // locomotive nose + headlamp (difference 5: headlamp beam)
  fillRound(ctx, 500, 262, 46, 124, 14, '#2a405c');
  circle(ctx, 540, 322, 11, '#fff2c0');
  if (!d[4]) {
    ctx.save();
    ctx.globalAlpha = 0.34;
    triangle(ctx, 548, 314, 560, 296, 560, 356, '#ffeeb8');
    ctx.restore();
    radialGlow(ctx, 540, 322, 44, '#ffeeb8', 0.8);
  }
  for (let i = 0; i < 7; i++) {
    const wx = 66 + i * 74;
    circle(ctx, wx, 404, 19, '#161c2c');
    circle(ctx, wx, 404, 8, '#4a5872');
    for (let s = 0; s < 4; s++) {
      const a = (s / 4) * Math.PI * 2 + 0.4;
      line(ctx, wx, 404, wx + Math.cos(a) * 17, 404 + Math.sin(a) * 17, '#4a5872', 3);
    }
  }
  line(ctx, 0, 424, 560, 424, '#8a93a8', 4);
  for (let x = 8; x < 560; x += 34) fillRound(ctx, x, 426, 22, 7, 2, '#4a3a30');
  // platform
  ctx.fillStyle = verticalGradient(ctx, 436, STAGE_H, [[0, '#4a4a66'], [1, '#33334c']]);
  ctx.fillRect(0, 436, STAGE_W, STAGE_H - 436);
  for (let x = 0; x < 560; x += 46) line(ctx, x, 436, x - 14, 540, 'rgba(0,0,0,0.22)', 2.4);
  fillRound(ctx, 0, 442, 560, 8, 0, '#f2c14e');
  // bench + suitcases (difference 6: suitcase colour)
  fillRound(ctx, 84, 472, 128, 10, 3, '#7a5a3c');
  fillRound(ctx, 84, 448, 128, 9, 3, '#8a6a46');
  line(ctx, 94, 457, 94, 472, '#5a4632', 4);
  line(ctx, 202, 457, 202, 472, '#5a4632', 4);
  line(ctx, 92, 482, 92, 502, '#3a3460', 6);
  line(ctx, 204, 482, 204, 502, '#3a3460', 6);
  fillRound(ctx, 238, 462, 56, 42, 6, d[5] ? '#2a9d8f' : '#b5563c');
  line(ctx, 238, 483, 294, 483, 'rgba(0,0,0,0.3)', 3.4);
  fillRound(ctx, 256, 450, 20, 14, 5, '#5a4030');
  fillRound(ctx, 248, 428, 38, 34, 5, '#e8a13c');
  line(ctx, 248, 445, 286, 445, 'rgba(0,0,0,0.3)', 3);
  // waiting traveller with a book (difference 7: hat colour)
  ellipse(ctx, 148, 446, 17, 24, '#4a3a5e');
  circle(ctx, 148, 414, 11, '#e8b48c');
  ellipse(ctx, 148, 404, 19, 5.5, d[6] ? '#2a9d8f' : '#c94f4f');
  fillRound(ctx, 134, 386, 28, 18, 5, d[6] ? '#2a9d8f' : '#c94f4f');
  ctx.save();
  ctx.translate(166, 442);
  ctx.rotate(-0.16);
  fillRound(ctx, -4, -13, 30, 24, 2, '#fdf6e3');
  line(ctx, 11, -13, 11, 11, '#c9b896', 2);
  ctx.restore();
  // lamp posts (difference 8: one lamp unlit)
  for (const [lx, lit] of [[356, true], [492, !d[7]]]) {
    line(ctx, lx, 506, lx, 414, '#232a4e', 5.4);
    fillRound(ctx, lx - 12, 386, 24, 30, 6, lit ? '#ffe9a8' : '#3c4668');
    if (lit) radialGlow(ctx, lx, 401, 58, '#ffe9a8', 0.7);
    triangle(ctx, lx - 16, 388, lx, 370, lx + 16, 388, '#232a4e');
  }
  // cat on the suitcase stack (difference 9)
  if (!d[8]) sittingCat(ctx, 267, 428, 0.72, '#2e2a3a', '#35c4b5');
  // steam wisps
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.globalAlpha = 0.32 - i * 0.045;
    circle(ctx, 512 - i * 26, 246 - i * 15, 13 + i * 6, '#dfe7f2');
    ctx.restore();
  }
  stringLights(ctx, 30, 206, 530, 190, 40, 14, ['#ffd166', '#ffb46a', '#ff8fa3']);
}

export const TOWN_SCENES = [
  {
    id: 'lantern-market', name: 'Lantern Market at Dusk', place: 'Scene 1 · Warm-up',
    time: 210, mote: '#ffca7a', paint: paintLanternMarket,
    diffs: [
      { x: 486, y: 66, r: 34, label: 'the moon changed shape' },
      { x: 140, y: 280, r: 40, label: 'the left awning changed colour' },
      { x: 282, y: 150, r: 36, label: 'the middle lantern turned teal' },
      { x: 419, y: 234, r: 38, label: 'the hanging sign shows a new glyph' },
      { x: 92, y: 378, r: 36, label: 'the market cat vanished' },
      { x: 268, y: 432, r: 38, label: 'the apples turned green' },
      { x: 280, y: 128, r: 34, label: 'one bunting flag changed colour' },
      { x: 507, y: 273, r: 34, label: 'a window went dark' },
      { x: 352, y: 492, r: 38, label: 'the paper boat sailed away' },
    ],
  },
  {
    id: 'clocktower-square', name: 'Clocktower Square', place: 'Scene 2 · Morning',
    time: 200, mote: '#ffffff', paint: paintClocktowerSquare,
    diffs: [
      { x: 84, y: 70, r: 40, label: 'the sun hid behind a cloud' },
      { x: 268, y: 100, r: 34, label: 'one bird left the flock' },
      { x: 298, y: 43, r: 32, label: 'the pennant changed colour' },
      { x: 284, y: 196, r: 40, label: 'the clock tells a different hour' },
      { x: 284, y: 296, r: 36, label: 'the bell is missing' },
      { x: 130, y: 408, r: 40, label: 'the fountain jet stopped' },
      { x: 486, y: 434, r: 36, label: 'the pigeon flew off' },
      { x: 368, y: 392, r: 36, label: 'a lamp is lit at noon' },
      { x: 134, y: 290, r: 42, label: 'the ice-cream umbrella changed colour' },
    ],
  },
  {
    id: 'bookshop-alley', name: 'Rainy Bookshop Alley', place: 'Scene 3 · Drizzle',
    time: 195, mote: '#bcd6f2', paint: paintRainyBookshopAlley,
    diffs: [
      { x: 130, y: 66, r: 40, label: 'the chimney smoke stopped' },
      { x: 287, y: 292, r: 36, label: 'one book spine changed colour' },
      { x: 348, y: 226, r: 38, label: 'the reading lamp went out' },
      { x: 280, y: 392, r: 34, label: 'the wreath berries changed colour' },
      { x: 459, y: 212, r: 36, label: 'a reader appeared upstairs' },
      { x: 233, y: 450, r: 36, label: 'the bicycle basket lost its flowers' },
      { x: 402, y: 418, r: 42, label: 'the umbrella changed colour' },
      { x: 512, y: 440, r: 36, label: 'the alley cat slipped away' },
      { x: 128, y: 322, r: 34, label: 'the lantern turned teal' },
    ],
  },
  {
    id: 'night-train', name: 'The Night Train Platform', place: 'Scene 4 · 22:10 to Lumen Bay',
    time: 190, mote: '#ffd98a', paint: paintNightTrainPlatform,
    diffs: [
      { x: 76, y: 68, r: 38, label: 'the moon changed shape' },
      { x: 478, y: 108, r: 38, label: 'the station clock runs fast' },
      { x: 290, y: 112, r: 42, label: 'a departure light changed colour' },
      { x: 319, y: 314, r: 40, label: 'a carriage window went dark' },
      { x: 540, y: 322, r: 34, label: 'the headlamp beam vanished' },
      { x: 266, y: 483, r: 38, label: 'the big suitcase changed colour' },
      { x: 148, y: 398, r: 36, label: 'the traveller changed hats' },
      { x: 492, y: 401, r: 38, label: 'a platform lamp went out' },
      { x: 267, y: 398, r: 36, label: 'the suitcase cat vanished' },
    ],
  },
];
