// Ember & Echo — a spot-the-difference hunt across 8 hand-painted scenes.
// Two near-identical pictures sit side by side; click (or keyboard-mark)
// every place where the right twin quietly disagrees with the left.
// 72 fair differences, a ticking clock, limited hints, streak scoring,
// a magnifier lens and procedural music-box audio. No assets, no network.

import { STAGE_W, STAGE_H, seededRandom, fillRound, roundedRect, circle, ellipse, line, radialGlow } from './paint-kit.js';
import { TOWN_SCENES } from './scenes-town.js';
import { WILD_SCENES } from './scenes-wild.js';
import { EmberAudio } from './audio.js';

export const SCENES = [...TOWN_SCENES, ...WILD_SCENES];
export const TOTAL_DIFFS = SCENES.reduce((n, s) => n + s.diffs.length, 0);

const VIEW_W = 1280;
const VIEW_H = 800;
const PANEL_Y = 104;
const PANEL_X = [36, 684]; // left twin, right twin (560 wide each)
const GUTTER_X = 640;      // centre column between the twins

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const audio = new EmberAudio();

const game = {
  mode: 'playing', // playing | paused | clear | timeup | campaign | scenes | help
  sceneIndex: 0,
  found: new Set(),
  score: 0,
  sceneScore: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: SCENES[0].time,
  hintDiff: -1,
  hintUntil: 0,
  toast: '',
  toastUntil: 0,
  shake: 0,
  magnifier: false,
  keyboardMode: false,
  cursor: { x: 280, y: 270, panel: 0 },
  mouse: { x: -99, y: -99, panel: -1, sx: 0, sy: 0 },
  particles: [],
  floaters: [],
  wrongMarks: [],
  foundAt: new Map(),
  stars: new Array(SCENES.length).fill(0),
  unlocked: 1,
  totalFound: 0,
  lastTickSecond: -1,
  startedAt: performance.now(),
};

let twinCanvases = [null, null];
let motes = [];

function loadProgress() {
  try {
    const raw = localStorage.getItem('ember-and-echo-progress');
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (Array.isArray(saved.stars)) game.stars = saved.stars.slice(0, SCENES.length);
    if (saved.unlocked) game.unlocked = Math.min(SCENES.length, saved.unlocked);
    if (saved.bestStreak) game.bestStreak = saved.bestStreak;
  } catch { /* private mode: play without saving */ }
}

function saveProgress() {
  try {
    localStorage.setItem('ember-and-echo-progress', JSON.stringify({
      stars: game.stars, unlocked: game.unlocked, bestStreak: game.bestStreak,
    }));
  } catch { /* ignore */ }
}

// Paint both twins once per scene at 2x, so the magnifier stays crisp.
function renderTwins(scene) {
  twinCanvases = [0, 1].map((panel) => {
    const c = document.createElement('canvas');
    c.width = STAGE_W * 2;
    c.height = STAGE_H * 2;
    const g = c.getContext('2d');
    g.scale(2, 2);
    scene.paint(g, scene.diffs.map(() => panel === 1));
    return c;
  });
  const rnd = seededRandom(500 + game.sceneIndex * 37);
  motes = Array.from({ length: 42 }, () => ({
    x: rnd() * STAGE_W, y: rnd() * STAGE_H,
    r: 1 + rnd() * 2.4, drift: 4 + rnd() * 10, phase: rnd() * Math.PI * 2,
  }));
}

function startScene(index, keepScore = true) {
  game.sceneIndex = Math.max(0, Math.min(SCENES.length - 1, index));
  const scene = SCENES[game.sceneIndex];
  game.found = new Set();
  game.foundAt = new Map();
  game.streak = 0;
  game.mistakes = 0;
  game.hintsLeft = 3;
  game.hintsUsed = 0;
  game.sceneScore = 0;
  if (!keepScore) { game.score = 0; game.totalFound = 0; }
  game.timeLeft = scene.time;
  game.hintDiff = -1;
  game.particles = [];
  game.floaters = [];
  game.wrongMarks = [];
  game.mode = 'playing';
  game.lastTickSecond = -1;
  game.cursor = { x: 280, y: 270, panel: 0 };
  game.magnifier = false;
  game.keyboardMode = false;
  game.mouse = { x: -99, y: -99, panel: -1, sx: 0, sy: 0 };
  renderTwins(scene);
  audio.setScene(game.sceneIndex);
  showToast(`${scene.place} — find ${scene.diffs.length} differences`, 3400);
  announce(`${scene.name}. Find ${scene.diffs.length} differences. ${formatTime(game.timeLeft)} on the clock.`);
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function showToast(text, ms = 2600) {
  game.toast = text;
  game.toastUntil = performance.now() + ms;
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function remainingCount() {
  return SCENES[game.sceneIndex].diffs.length - game.found.size;
}

// ------------------------------------------------------------- marking
function markAt(stageX, stageY, panel) {
  if (game.mode !== 'playing') return;
  audio.unlock();
  const scene = SCENES[game.sceneIndex];
  let hit = -1;
  let best = Infinity;
  scene.diffs.forEach((diff, i) => {
    if (game.found.has(i)) return;
    const dist = Math.hypot(stageX - diff.x, stageY - diff.y);
    if (dist <= diff.r && dist < best) { best = dist; hit = i; }
  });
  if (hit >= 0) {
    game.found.add(hit);
    game.foundAt.set(hit, performance.now());
    game.totalFound++;
    game.streak++;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    const points = 300 + (game.streak - 1) * 50;
    game.score += points;
    game.sceneScore += points;
    if (game.hintDiff === hit) game.hintDiff = -1;
    burst(PANEL_X[panel] + scene.diffs[hit].x, PANEL_Y + scene.diffs[hit].y, scene.mote);
    burst(PANEL_X[1 - panel] + scene.diffs[hit].x, PANEL_Y + scene.diffs[hit].y, '#ffd968');
    game.floaters.push({
      x: PANEL_X[panel] + scene.diffs[hit].x, y: PANEL_Y + scene.diffs[hit].y - 30,
      text: `+${points}`, born: performance.now(), color: '#ffd968',
    });
    audio.playFind(game.streak);
    showToast(`Found: ${scene.diffs[hit].label}  ·  ${remainingCount()} to go`);
    announce(`Found: ${scene.diffs[hit].label}. ${remainingCount()} differences remain.`);
    if (remainingCount() === 0) clearScene();
  } else {
    game.mistakes++;
    game.streak = 0;
    game.score = Math.max(0, game.score - 100);
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.shake = 7;
    game.wrongMarks.push({ x: PANEL_X[panel] + stageX, y: PANEL_Y + stageY, born: performance.now() });
    game.floaters.push({
      x: PANEL_X[panel] + stageX, y: PANEL_Y + stageY - 24,
      text: '−100 · −5s', born: performance.now(), color: '#ff8fa3',
    });
    audio.playWrong();
    showToast('Not there — the twins agree on that spot. −5 seconds');
    announce('Wrong spot. Five seconds lost.');
  }
}

function useHint() {
  if (game.mode !== 'playing') return;
  audio.unlock();
  const scene = SCENES[game.sceneIndex];
  const unfound = scene.diffs.map((_, i) => i).filter((i) => !game.found.has(i));
  if (!unfound.length) return;
  if (game.hintsLeft <= 0) {
    showToast('No hints left in this scene — trust your eyes');
    return;
  }
  game.hintsLeft--;
  game.hintsUsed++;
  game.score = Math.max(0, game.score - 150);
  game.hintDiff = unfound[Math.floor(Math.random() * unfound.length)];
  game.hintUntil = performance.now() + 3600;
  audio.playHint();
  showToast(`Hint: watch the pulsing ring (−150) · ${game.hintsLeft} hints left`);
  announce('Hint ring shown on both pictures.');
}

function clearScene() {
  const scene = SCENES[game.sceneIndex];
  const timeBonus = Math.round(game.timeLeft) * 10;
  game.score += timeBonus;
  game.sceneScore += timeBonus;
  const slips = game.mistakes + game.hintsUsed;
  const stars = slips <= 1 && game.timeLeft > scene.time * 0.22 ? 3 : slips <= 4 ? 2 : 1;
  game.stars[game.sceneIndex] = Math.max(game.stars[game.sceneIndex], stars);
  game.unlocked = Math.max(game.unlocked, Math.min(SCENES.length, game.sceneIndex + 2));
  saveProgress();
  const last = game.sceneIndex === SCENES.length - 1;
  game.mode = last ? 'campaign' : 'clear';
  game.clearStars = stars;
  game.clearBonus = timeBonus;
  if (last) audio.playCampaignClear(); else audio.playSceneClear(stars);
  for (let i = 0; i < 5; i++) {
    burst(220 + i * 210, 240 + (i % 2) * 120, ['#ffd968', '#ff8fa3', '#8be0d4', '#b565d8', '#ffb46a'][i], 42);
  }
  announce(last ? 'Campaign complete.' : `${scene.name} complete with ${stars} stars.`);
}

function timeUp() {
  game.mode = 'timeup';
  game.hintDiff = -1;
  audio.playTimeUp();
  announce('Time up. The remaining differences are circled in rose.');
}

// ------------------------------------------------------------- effects
function burst(x, y, color, count = 30) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 170;
    game.particles.push({
      x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 60,
      r: 1.8 + Math.random() * 3.4, born: performance.now(),
      life: 620 + Math.random() * 620, color,
    });
  }
}

function updateEffects(now, dt) {
  game.particles = game.particles.filter((p) => now - p.born < p.life);
  for (const p of game.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    p.vx *= 0.985;
  }
  game.floaters = game.floaters.filter((f) => now - f.born < 1400);
  game.wrongMarks = game.wrongMarks.filter((m) => now - m.born < 900);
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt * 26);
}

// ------------------------------------------------------------- drawing
function drawBackdrop(now) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#171b33');
  g.addColorStop(0.55, '#232048');
  g.addColorStop(1, '#2e2148');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const rnd = seededRandom(99);
  for (let i = 0; i < 110; i++) {
    ctx.save();
    ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(now / 1600 + i));
    circle(ctx, rnd() * VIEW_W, rnd() * VIEW_H, 1.1, '#cfd8ff');
    ctx.restore();
  }
  radialGlow(ctx, 180, 90, 300, '#7a5fb0', 0.16);
  radialGlow(ctx, 1120, 720, 320, '#e8734a', 0.13);
}

function drawTopBar(now) {
  const scene = SCENES[game.sceneIndex];
  ctx.save();
  ctx.textBaseline = 'middle';
  // brand
  ctx.fillStyle = '#ffd968';
  ctx.font = '800 27px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('✦ EMBER & ECHO', 36, 34);
  ctx.fillStyle = 'rgba(220,226,255,0.72)';
  ctx.font = '600 14.5px system-ui, sans-serif';
  ctx.fillText(`8 scenes · ${TOTAL_DIFFS} fair differences · magnifier + keyboard hunt`, 38, 62);
  // scene name, centre
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 31px Georgia, serif';
  ctx.fillText(scene.name, GUTTER_X, 32);
  ctx.fillStyle = 'rgba(220,226,255,0.78)';
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText(scene.place, GUTTER_X, 60);
  // score + clock, right
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd968';
  ctx.font = '800 29px system-ui, sans-serif';
  ctx.fillText(game.score.toLocaleString('en-US'), VIEW_W - 36, 32);
  ctx.fillStyle = 'rgba(220,226,255,0.72)';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText('SCORE', VIEW_W - 36, 58);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(220,226,255,0.72)';
  ctx.fillText('CLOCK', 1010, 58);
  const urgent = game.timeLeft <= 30 && game.mode === 'playing';
  ctx.fillStyle = urgent && Math.floor(now / 420) % 2 ? '#ff8fa3' : '#ffffff';
  ctx.font = '800 29px system-ui, sans-serif';
  ctx.fillText(formatTime(game.timeLeft), 1008, 32);
  ctx.restore();
  // timer ribbon under the bar
  const frac = Math.max(0, game.timeLeft / scene.time);
  fillRound(ctx, 36, 82, VIEW_W - 72, 9, 5, 'rgba(255,255,255,0.13)');
  const ribbon = ctx.createLinearGradient(36, 0, VIEW_W - 36, 0);
  if (frac < 0.16) { ribbon.addColorStop(0, '#e2543e'); ribbon.addColorStop(1, '#ff8fa3'); }
  else { ribbon.addColorStop(0, '#35c4b5'); ribbon.addColorStop(0.6, '#ffd968'); ribbon.addColorStop(1, '#ff9e57'); }
  if (frac > 0) fillRound(ctx, 36, 82, (VIEW_W - 72) * frac, 9, 5, ribbon);
}

function drawPanel(panel, now) {
  const scene = SCENES[game.sceneIndex];
  const x = PANEL_X[panel];
  const shakeX = game.shake ? (Math.random() - 0.5) * game.shake : 0;
  const shakeY = game.shake ? (Math.random() - 0.5) * game.shake : 0;
  ctx.save();
  ctx.translate(shakeX, shakeY);
  // frame + shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  fillRound(ctx, x - 7, PANEL_Y - 7, STAGE_W + 14, STAGE_H + 14, 16, panel ? '#4a3566' : '#3a4a7a');
  ctx.restore();
  fillRound(ctx, x - 7, PANEL_Y - 7, STAGE_W + 14, STAGE_H + 14, 16, panel ? '#4a3566' : '#3a4a7a');
  ctx.save();
  roundedRect(ctx, x, PANEL_Y, STAGE_W, STAGE_H, 10);
  ctx.clip();
  ctx.drawImage(twinCanvases[panel], x, PANEL_Y, STAGE_W, STAGE_H);
  // drifting motes keep both pictures breathing
  ctx.save();
  for (const m of motes) {
    const mx = x + ((m.x + Math.sin(now / 2400 + m.phase) * m.drift + STAGE_W) % STAGE_W);
    const my = PANEL_Y + ((m.y - (now / 90) * (m.drift / 14) % STAGE_H + STAGE_H) % STAGE_H);
    ctx.globalAlpha = 0.16 + 0.2 * Math.abs(Math.sin(now / 900 + m.phase));
    circle(ctx, mx, my, m.r, scene.mote);
  }
  ctx.restore();
  ctx.restore();
  // panel caption chip
  const label = panel ? 'RIGHT TWIN — the echo' : 'LEFT TWIN — the ember';
  ctx.save();
  ctx.font = '700 14px system-ui, sans-serif';
  const w = ctx.measureText(label).width + 26;
  fillRound(ctx, x + 12, PANEL_Y + 12, w, 27, 13, 'rgba(16,18,38,0.72)');
  ctx.fillStyle = panel ? '#d8c8ff' : '#ffd9a8';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 25, PANEL_Y + 26);
  ctx.restore();
  drawMarkers(panel, now);
  ctx.restore();
}

function drawMarkers(panel, now) {
  const scene = SCENES[game.sceneIndex];
  const x0 = PANEL_X[panel];
  scene.diffs.forEach((diff, i) => {
    const cx = x0 + diff.x;
    const cy = PANEL_Y + diff.y;
    if (game.found.has(i)) {
      const age = now - (game.foundAt.get(i) || now);
      const pop = age < 380 ? 1 + 0.55 * (1 - age / 380) : 1;
      const r = diff.r * 0.8 * pop;
      ctx.save();
      ctx.strokeStyle = '#ffd968';
      ctx.lineWidth = 4.4;
      ctx.shadowColor = 'rgba(255,180,60,0.9)';
      ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(cx, cy, r - 5, 0, Math.PI * 2); ctx.stroke();
      // check badge
      const bx = cx + r * 0.74;
      const by = cy - r * 0.74;
      circle(ctx, bx, by, 11, '#2e9e63');
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx - 5, by);
      ctx.lineTo(bx - 1.4, by + 4.4);
      ctx.lineTo(bx + 5.6, by - 4.4);
      ctx.stroke();
      ctx.restore();
    } else if (game.mode === 'timeup') {
      ctx.save();
      ctx.strokeStyle = '#ff8fa3';
      ctx.lineWidth = 3.6;
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.arc(cx, cy, diff.r * 0.8, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  });
  // hint ring pulses on both twins
  if (game.hintDiff >= 0 && now < game.hintUntil && game.mode === 'playing') {
    const diff = scene.diffs[game.hintDiff];
    const cx = x0 + diff.x;
    const cy = PANEL_Y + diff.y;
    const pulse = 0.72 + 0.28 * Math.sin(now / 190);
    ctx.save();
    ctx.strokeStyle = '#35e0d4';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 7]);
    ctx.lineDashOffset = -now / 28;
    ctx.shadowColor = 'rgba(53,224,212,0.95)';
    ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.arc(cx, cy, (diff.r + 14) * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#35e0d4';
    ctx.font = '800 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HINT', cx, cy - (diff.r + 24) * pulse);
    ctx.restore();
  }
}

function drawGutter(now) {
  const scene = SCENES[game.sceneIndex];
  const left = remainingCount();
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // remaining counter — the number the whole hunt orbits
  radialGlow(ctx, GUTTER_X, 196, 66, '#ffd968', 0.28);
  circle(ctx, GUTTER_X, 196, 40, 'rgba(22,24,52,0.92)');
  ctx.strokeStyle = '#ffd968';
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(GUTTER_X, 196, 40, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 42px system-ui, sans-serif';
  ctx.fillText(String(left), GUTTER_X, 190);
  ctx.fillStyle = '#ffd968';
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.fillText(left === 1 ? 'LEFT' : 'LEFT', GUTTER_X, 218);
  ctx.fillStyle = 'rgba(220,226,255,0.85)';
  ctx.font = '700 14.5px system-ui, sans-serif';
  ctx.fillText(`FOUND ${game.found.size}/${scene.diffs.length}`, GUTTER_X, 256);
  // found pips
  scene.diffs.forEach((_, i) => {
    const py = 282 + i * 26;
    if (game.found.has(i)) {
      circle(ctx, GUTTER_X, py, 9, '#ffd968');
      ctx.strokeStyle = '#7a5410';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(GUTTER_X - 4, py);
      ctx.lineTo(GUTTER_X - 1, py + 3.6);
      ctx.lineTo(GUTTER_X + 4.6, py - 3.6);
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(220,226,255,0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(GUTTER_X, py, 8.4, 0, Math.PI * 2); ctx.stroke();
    }
  });
  // streak flame
  const sy = 282 + scene.diffs.length * 26 + 26;
  if (game.streak >= 2) {
    const flick = 1 + 0.12 * Math.sin(now / 90);
    ctx.save();
    ctx.translate(GUTTER_X, sy);
    ctx.scale(flick, flick);
    ctx.fillStyle = '#ff9e57';
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.quadraticCurveTo(15, -4, 9, 10);
    ctx.quadraticCurveTo(4, 20, 0, 20);
    ctx.quadraticCurveTo(-12, 16, -10, 2);
    ctx.quadraticCurveTo(-8, -10, 0, -22);
    ctx.fill();
    ctx.fillStyle = '#ffd968';
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.quadraticCurveTo(8, 2, 4, 11);
    ctx.quadraticCurveTo(0, 16, -4, 11);
    ctx.quadraticCurveTo(-7, 1, 0, -8);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#ffb46a';
    ctx.font = '800 16px system-ui, sans-serif';
    ctx.fillText(`STREAK ×${game.streak}`, GUTTER_X, sy + 38);
  } else {
    ctx.fillStyle = 'rgba(220,226,255,0.55)';
    ctx.font = '700 13.5px system-ui, sans-serif';
    ctx.fillText('STREAK', GUTTER_X, sy + 6);
    ctx.fillText('×0', GUTTER_X, sy + 26);
  }
  ctx.restore();
}

const BUTTONS = [
  { id: 'hint', label: () => `✦ Hint (${game.hintsLeft})  [H]`, x: 36 },
  { id: 'mag', label: () => `${game.magnifier ? '✦ Magnifier ON' : '✦ Magnifier'}  [M]`, x: 216 },
  { id: 'scenes', label: () => '▦ Scenes  [L]', x: 436 },
  { id: 'pause', label: () => (game.mode === 'paused' ? '▶ Resume  [P]' : '✦ Pause  [P]'), x: 596 },
  { id: 'sound', label: () => (audio.muted ? '🔇 Sound off' : '🔊 Sound on'), x: 756 },
  { id: 'restart', label: () => '↻ Restart  [R]', x: 916 },
];
const BUTTON_Y = 742;
const BUTTON_W = 168;
const BUTTON_H = 42;

function drawBottomBar(now) {
  const scene = SCENES[game.sceneIndex];
  ctx.save();
  ctx.textBaseline = 'middle';
  // toast / instruction line
  const toast = now < game.toastUntil ? game.toast
    : 'Click a difference on either picture — or move with ←↑↓→ / WASD and press Enter.';
  ctx.textAlign = 'center';
  ctx.font = '700 19px system-ui, sans-serif';
  const tw = ctx.measureText(toast).width + 44;
  fillRound(ctx, GUTTER_X - tw / 2, 662, tw, 38, 19, 'rgba(16,18,38,0.78)');
  ctx.fillStyle = now < game.toastUntil ? '#ffe9a8' : 'rgba(230,236,255,0.92)';
  ctx.fillText(toast, GUTTER_X, 682);
  // scene progress dots + campaign total, top-right of the bar
  ctx.textAlign = 'left';
  ctx.font = '700 14.5px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(220,226,255,0.8)';
  ctx.textAlign = 'right';
  ctx.fillText(`Campaign: ${game.stars.reduce((a, b) => a + b, 0)}/24 ★ · best streak ×${game.bestStreak}`, VIEW_W - 36, 682);
  ctx.textAlign = 'left';
  SCENES.forEach((s, i) => {
    const dx = VIEW_W - 36 - (SCENES.length - 1 - i) * 19 - 6;
    circle(ctx, dx, 710, 6.4, i === game.sceneIndex ? '#ffd968' : game.stars[i] ? '#2e9e63' : 'rgba(220,226,255,0.3)');
  });
  ctx.fillStyle = 'rgba(220,226,255,0.8)';
  ctx.fillText(`Scene ${game.sceneIndex + 1} of 8`, 36, 682);
  ctx.fillText(`${scene.diffs.length} differences · ${formatTime(scene.time)} clock · wrong click −5s`, 36, 710);
  // buttons
  for (const b of BUTTONS) {
    const active = (b.id === 'mag' && game.magnifier) || (b.id === 'hint' && game.hintsLeft > 0);
    fillRound(ctx, b.x, BUTTON_Y, BUTTON_W, BUTTON_H, 12, active ? '#5a4680' : 'rgba(38,42,78,0.95)');
    ctx.strokeStyle = active ? '#ffd968' : 'rgba(160,170,220,0.45)';
    ctx.lineWidth = active ? 2.4 : 1.6;
    roundedRect(ctx, b.x, BUTTON_Y, BUTTON_W, BUTTON_H, 12);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 16.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label(), b.x + BUTTON_W / 2, BUTTON_Y + BUTTON_H / 2 + 1);
  }
  ctx.restore();
}

function drawMagnifier(now) {
  if (!game.magnifier || game.mode !== 'playing') return;
  const { panel, x, y } = game.mouse.panel >= 0 ? game.mouse : { ...game.cursor, panel: game.cursor.panel };
  if (panel < 0) return;
  const cx = PANEL_X[panel] + x;
  const cy = PANEL_Y + y;
  const R = 96;
  const zoom = 2.0;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 22;
  circle(ctx, cx, cy, R, '#10122a');
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.arc(cx, cy, R - 3, 0, Math.PI * 2);
  ctx.clip();
  const srcW = (R * 2) / zoom;
  ctx.drawImage(
    twinCanvases[panel],
    (x - srcW / 2) * 2, (y - srcW / 2) * 2, srcW * 2, srcW * 2,
    cx - R, cy - R, R * 2, R * 2,
  );
  // markers inside the lens, magnified too
  const scene = SCENES[game.sceneIndex];
  scene.diffs.forEach((diff, i) => {
    if (!game.found.has(i)) return;
    const mx = cx + (diff.x - x) * zoom;
    const my = cy + (diff.y - y) * zoom;
    ctx.strokeStyle = '#ffd968';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(mx, my, diff.r * 0.8 * zoom, 0, Math.PI * 2); ctx.stroke();
  });
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = '#ffd968';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(cx, cy, R - 6, 0, Math.PI * 2); ctx.stroke();
  // handle
  line(ctx, cx + R * 0.72, cy + R * 0.72, cx + R * 1.22, cy + R * 1.22, '#8a5f3c', 15);
  line(ctx, cx + R * 0.72, cy + R * 0.72, cx + R * 1.22, cy + R * 1.22, '#c9a86a', 6);
  // crosshair at lens centre
  line(ctx, cx - 13, cy, cx + 13, cy, 'rgba(255,80,90,0.95)', 2.6);
  line(ctx, cx, cy - 13, cx, cy + 13, 'rgba(255,80,90,0.95)', 2.6);
  ctx.fillStyle = '#ffd968';
  ctx.font = '800 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('2× MAGNIFIER', cx, cy - R - 14);
  ctx.restore();
}

function drawKeyboardCursor(now) {
  if (!game.keyboardMode || game.mode !== 'playing') return;
  for (let panel = 0; panel < 2; panel++) {
    const cx = PANEL_X[panel] + game.cursor.x;
    const cy = PANEL_Y + game.cursor.y;
    const active = panel === game.cursor.panel;
    ctx.save();
    ctx.strokeStyle = active ? '#ff5a6e' : 'rgba(255,120,140,0.55)';
    ctx.lineWidth = active ? 3.4 : 2.2;
    const r = 21 + 2.4 * Math.sin(now / 220);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    line(ctx, cx - r - 9, cy, cx - 7, cy, ctx.strokeStyle, ctx.lineWidth);
    line(ctx, cx + 7, cy, cx + r + 9, cy, ctx.strokeStyle, ctx.lineWidth);
    line(ctx, cx, cy - r - 9, cx, cy - 7, ctx.strokeStyle, ctx.lineWidth);
    line(ctx, cx, cy + 7, cx, cy + r + 9, ctx.strokeStyle, ctx.lineWidth);
    circle(ctx, cx, cy, 2.8, active ? '#ff5a6e' : 'rgba(255,120,140,0.6)');
    ctx.restore();
  }
}

function drawEffects(now) {
  for (const p of game.particles) {
    const t = 1 - (now - p.born) / p.life;
    ctx.save();
    ctx.globalAlpha = Math.max(0, t);
    circle(ctx, p.x, p.y, p.r * (0.5 + t * 0.7), p.color);
    ctx.restore();
  }
  for (const m of game.wrongMarks) {
    const t = 1 - (now - m.born) / 900;
    ctx.save();
    ctx.globalAlpha = t;
    ctx.strokeStyle = '#ff5a6e';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const r = 15;
    line(ctx, m.x - r, m.y - r, m.x + r, m.y + r, '#ff5a6e', 5);
    line(ctx, m.x + r, m.y - r, m.x - r, m.y + r, '#ff5a6e', 5);
    ctx.beginPath(); ctx.arc(m.x, m.y, 24 + (1 - t) * 16, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,90,110,0.6)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '800 24px system-ui, sans-serif';
  for (const f of game.floaters) {
    const age = (now - f.born) / 1400;
    ctx.globalAlpha = 1 - age * age;
    ctx.fillStyle = f.color;
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 6;
    ctx.fillText(f.text, f.x, f.y - age * 46);
  }
  ctx.restore();
}

function drawOverlayCard(w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(12,14,34,0.66)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 34;
  fillRound(ctx, GUTTER_X - w / 2, 400 - h / 2, w, h, 22, '#26224e');
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#ffd968';
  ctx.lineWidth = 2.6;
  roundedRect(ctx, GUTTER_X - w / 2, 400 - h / 2, w, h, 22);
  ctx.stroke();
  ctx.restore();
}

function drawStars(cx, cy, earned, size = 30) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * (size * 2 + 12);
    ctx.save();
    ctx.fillStyle = i < earned ? '#ffd968' : 'rgba(220,226,255,0.22)';
    if (i < earned) { ctx.shadowColor = 'rgba(255,200,80,0.9)'; ctx.shadowBlur = 16; }
    ctx.beginPath();
    for (let p = 0; p < 10; p++) {
      const a = -Math.PI / 2 + (p / 10) * Math.PI * 2;
      const r = p % 2 ? size * 0.46 : size;
      const px = x + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (p === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

function drawOverlays(now) {
  const scene = SCENES[game.sceneIndex];
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (game.mode === 'paused') {
    drawOverlayCard(520, 300);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 44px Georgia, serif';
    ctx.fillText('Paused', GUTTER_X, 316);
    ctx.font = '600 19px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(230,236,255,0.9)';
    ctx.fillText(`${remainingCount()} differences still hiding in ${scene.name}.`, GUTTER_X, 372);
    ctx.fillText('Press P or click Resume to keep hunting.', GUTTER_X, 406);
    ctx.fillText('H hint · M magnifier · L scenes · R restart · ? help', GUTTER_X, 452);
  } else if (game.mode === 'clear' || game.mode === 'campaign') {
    drawOverlayCard(620, 392);
    const campaign = game.mode === 'campaign';
    ctx.fillStyle = '#ffd968';
    ctx.font = '800 43px Georgia, serif';
    ctx.fillText(campaign ? '✦ Campaign Complete!' : '✦ Scene Complete!', GUTTER_X, 268);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 23px system-ui, sans-serif';
    ctx.fillText(campaign
      ? `All 8 scenes · ${TOTAL_DIFFS} differences found`
      : `${scene.name} — all ${scene.diffs.length} differences found`, GUTTER_X, 314);
    drawStars(GUTTER_X, 372, game.clearStars || 1, 31);
    ctx.font = '600 19.5px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(230,236,255,0.95)';
    ctx.fillText(`Scene score ${game.sceneScore.toLocaleString('en-US')}  (time bonus +${(game.clearBonus || 0).toLocaleString('en-US')})`, GUTTER_X, 434);
    ctx.fillText(`Mistakes ${game.mistakes} · hints used ${game.hintsUsed} · best streak ×${game.bestStreak}`, GUTTER_X, 466);
    ctx.fillText(`Campaign stars ${game.stars.reduce((a, b) => a + b, 0)}/24 · total score ${game.score.toLocaleString('en-US')}`, GUTTER_X, 498);
    ctx.fillStyle = '#ffd968';
    ctx.font = '800 21px system-ui, sans-serif';
    ctx.fillText(campaign ? 'Press Enter to hunt again from Scene 1' : 'Press Enter for the next scene →', GUTTER_X, 548);
  } else if (game.mode === 'timeup') {
    drawOverlayCard(580, 330);
    ctx.fillStyle = '#ff8fa3';
    ctx.font = '800 43px Georgia, serif';
    ctx.fillText('◷ Time Up!', GUTTER_X, 300);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.fillText(`${remainingCount()} differences stayed hidden — circled in rose.`, GUTTER_X, 356);
    ctx.font = '600 19px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(230,236,255,0.92)';
    ctx.fillText(`Found ${game.found.size}/${scene.diffs.length} · score ${game.score.toLocaleString('en-US')}`, GUTTER_X, 398);
    ctx.fillStyle = '#ffd968';
    ctx.font = '800 21px system-ui, sans-serif';
    ctx.fillText('Press Enter to retry this scene', GUTTER_X, 456);
  } else if (game.mode === 'scenes') {
    drawOverlayCard(980, 560);
    ctx.fillStyle = '#ffd968';
    ctx.font = '800 38px Georgia, serif';
    ctx.fillText('▦ Choose a Scene', GUTTER_X, 168);
    ctx.fillStyle = 'rgba(230,236,255,0.9)';
    ctx.font = '600 17px system-ui, sans-serif';
    ctx.fillText(`8 scenes · ${TOTAL_DIFFS} differences · clear a scene to unlock the next · keys 1–8`, GUTTER_X, 206);
    SCENES.forEach((s, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const x = GUTTER_X - 460 + col * 236;
      const y = 238 + row * 196;
      const locked = i >= game.unlocked;
      fillRound(ctx, x, y, 220, 176, 16, locked ? 'rgba(40,42,74,0.9)' : '#37306a');
      ctx.strokeStyle = i === game.sceneIndex ? '#ffd968' : 'rgba(160,170,220,0.4)';
      ctx.lineWidth = i === game.sceneIndex ? 3 : 1.6;
      roundedRect(ctx, x, y, 220, 176, 16);
      ctx.stroke();
      ctx.fillStyle = locked ? 'rgba(200,206,235,0.45)' : '#ffffff';
      ctx.font = '800 19px Georgia, serif';
      const words = s.name.split(' ');
      const mid = Math.ceil(words.length / 2);
      ctx.fillText(words.slice(0, mid).join(' '), x + 110, y + 40);
      ctx.fillText(words.slice(mid).join(' '), x + 110, y + 66);
      ctx.font = '600 14.5px system-ui, sans-serif';
      ctx.fillStyle = 'rgba(220,226,255,0.8)';
      ctx.fillText(locked ? 'locked — clear the scene before' : `${s.diffs.length} differences · ${formatTime(s.time)}`, x + 110, y + 98);
      drawStars(x + 110, y + 134, game.stars[i], 15);
      ctx.fillStyle = '#ffd968';
      ctx.font = '800 15px system-ui, sans-serif';
      ctx.fillText(String(i + 1), x + 20, y + 24);
    });
    ctx.fillStyle = 'rgba(230,236,255,0.85)';
    ctx.font = '600 16px system-ui, sans-serif';
    ctx.fillText('Click a scene, press its number, or Esc to return', GUTTER_X, 652);
  } else if (game.mode === 'help') {
    drawOverlayCard(720, 500);
    ctx.fillStyle = '#ffd968';
    ctx.font = '800 38px Georgia, serif';
    ctx.fillText('How to Hunt', GUTTER_X, 196);
    ctx.fillStyle = 'rgba(238,242,255,0.96)';
    ctx.font = '600 19px system-ui, sans-serif';
    const lines = [
      'Two pictures, one quiet lie after another: click every spot',
      'where the right twin disagrees with the left. 9 per scene,',
      `8 scenes, ${TOTAL_DIFFS} differences in all.`,
      '',
      '✦ Click either picture to mark a difference',
      '✦ ←↑↓→ / WASD move the twin crosshairs · Enter marks',
      '✦ M toggles the 2× magnifier lens',
      '✦ H spends a hint (3 per scene, −150 points)',
      '✦ Streaks pay +50 more per find in a row',
      '✗ A wrong click costs −100 points and −5 seconds',
      '✦ P pause · R restart · L scenes · ? this help',
    ];
    lines.forEach((text, i) => ctx.fillText(text, GUTTER_X, 248 + i * 33));
    ctx.fillStyle = '#ffd968';
    ctx.font = '800 19px system-ui, sans-serif';
    ctx.fillText('Press Esc or ? to return to the hunt', GUTTER_X, 632);
  }
  ctx.restore();
}

// ------------------------------------------------------------- loop
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (game.mode === 'playing') {
    game.timeLeft -= dt;
    const whole = Math.ceil(game.timeLeft);
    if (whole <= 10 && whole > 0 && whole !== game.lastTickSecond) {
      game.lastTickSecond = whole;
      audio.playTick();
    }
    if (game.timeLeft <= 0) { game.timeLeft = 0; timeUp(); }
    moveKeyboardCursor(dt);
  }
  audio.updateMusic(dt, game.mode === 'playing');
  updateEffects(now, dt);
  drawBackdrop(now);
  drawTopBar(now);
  drawPanel(0, now);
  drawPanel(1, now);
  drawGutter(now);
  drawBottomBar(now);
  drawKeyboardCursor(now);
  drawMagnifier(now);
  drawEffects(now);
  drawOverlays(now);
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------- input
const heldKeys = new Set();
function moveKeyboardCursor(dt) {
  if (!heldKeys.size) return;
  const speed = (heldKeys.has('shift') ? 130 : 340) * dt;
  let dx = 0;
  let dy = 0;
  if (heldKeys.has('left')) dx -= speed;
  if (heldKeys.has('right')) dx += speed;
  if (heldKeys.has('up')) dy -= speed;
  if (heldKeys.has('down')) dy += speed;
  if (dx || dy) {
    game.keyboardMode = true;
    game.cursor.x = Math.max(8, Math.min(STAGE_W - 8, game.cursor.x + dx));
    game.cursor.y = Math.max(8, Math.min(STAGE_H - 8, game.cursor.y + dy));
  }
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW_W / rect.width),
    y: (event.clientY - rect.top) * (VIEW_H / rect.height),
  };
}

function panelAt(x, y) {
  for (let panel = 0; panel < 2; panel++) {
    if (x >= PANEL_X[panel] && x <= PANEL_X[panel] + STAGE_W && y >= PANEL_Y && y <= PANEL_Y + STAGE_H) {
      return { panel, sx: x - PANEL_X[panel], sy: y - PANEL_Y };
    }
  }
  return { panel: -1, sx: 0, sy: 0 };
}

function pressButton(id) {
  audio.unlock();
  if (id === 'hint') useHint();
  else if (id === 'mag') {
    game.magnifier = !game.magnifier;
    showToast(game.magnifier ? 'Magnifier on — hover a picture to inspect it at 2×' : 'Magnifier off');
  } else if (id === 'scenes') game.mode = game.mode === 'scenes' ? 'playing' : 'scenes';
  else if (id === 'pause') togglePause();
  else if (id === 'sound') showToast(audio.toggleMute() ? 'Sound off' : 'Sound on');
  else if (id === 'restart') startScene(game.sceneIndex);
}

function togglePause() {
  if (game.mode === 'playing') game.mode = 'paused';
  else if (game.mode === 'paused') game.mode = 'playing';
}

canvas.addEventListener('pointermove', (event) => {
  const p = canvasPoint(event);
  const hit = panelAt(p.x, p.y);
  game.mouse = { x: hit.sx, y: hit.sy, panel: hit.panel, sx: p.x, sy: p.y };
  if (hit.panel >= 0) {
    game.cursor = { x: hit.sx, y: hit.sy, panel: hit.panel };
  }
});

canvas.addEventListener('pointerdown', (event) => {
  audio.unlock();
  const p = canvasPoint(event);
  if (game.mode === 'scenes') {
    SCENES.forEach((s, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const x = GUTTER_X - 460 + col * 236;
      const y = 238 + row * 196;
      if (p.x >= x && p.x <= x + 220 && p.y >= y && p.y <= y + 176 && i < game.unlocked) {
        startScene(i);
      }
    });
    return;
  }
  if (game.mode === 'clear' || game.mode === 'campaign' || game.mode === 'timeup') {
    advanceFromOverlay();
    return;
  }
  for (const b of BUTTONS) {
    if (p.x >= b.x && p.x <= b.x + BUTTON_W && p.y >= BUTTON_Y && p.y <= BUTTON_Y + BUTTON_H) {
      pressButton(b.id);
      return;
    }
  }
  const hit = panelAt(p.x, p.y);
  if (hit.panel >= 0) {
    game.keyboardMode = false;
    markAt(hit.sx, hit.sy, hit.panel);
  }
});

function advanceFromOverlay() {
  if (game.mode === 'clear') startScene(game.sceneIndex + 1);
  else if (game.mode === 'campaign') startScene(0, false);
  else if (game.mode === 'timeup') startScene(game.sceneIndex);
}

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  audio.unlock();
  const dirMap = {
    arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right',
    arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down',
  };
  if (key === 'shift') heldKeys.add('shift');
  if (dirMap[key]) {
    heldKeys.add(dirMap[key]);
    game.keyboardMode = true;
    event.preventDefault();
    return;
  }
  if (key === 'enter' || key === ' ') {
    event.preventDefault();
    if (game.mode === 'playing') markAt(game.cursor.x, game.cursor.y, game.cursor.panel);
    else if (['clear', 'campaign', 'timeup'].includes(game.mode)) advanceFromOverlay();
    return;
  }
  if (key === 'tab' || key === 'q' || key === 'e') {
    event.preventDefault();
    game.cursor.panel = 1 - game.cursor.panel;
    game.keyboardMode = true;
    return;
  }
  if (key === 'h') useHint();
  else if (key === 'l') pressButton('scenes');
  else if (key === 'm') pressButton('mag');
  else if (key === 'p') togglePause();
  else if (key === 'r' && game.mode !== 'scenes') startScene(game.sceneIndex);
  else if (key === '?' || key === '/') game.mode = game.mode === 'help' ? 'playing' : 'help';
  else if (key === 'escape') {
    if (['scenes', 'help'].includes(game.mode)) game.mode = 'playing';
    else togglePause();
  } else if (/^[1-8]$/.test(key) && game.mode === 'scenes') {
    const index = Number(key) - 1;
    if (index < game.unlocked) startScene(index);
  }
});

window.addEventListener('keyup', (event) => {
  const key = event.key.toLowerCase();
  const dirMap = {
    arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right',
    arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', shift: 'shift',
  };
  if (dirMap[key]) heldKeys.delete(dirMap[key]);
});

// Optional staging via URL (?scene=2&found=4&hint=1&mag=1) so screenshots
// and playtests can land mid-hunt; normal play never needs it.
function applyUrlStaging() {
  const params = new URLSearchParams(location.search);
  if (![...params.keys()].length) return;
  const scene = Number(params.get('scene') || 0);
  game.unlocked = SCENES.length;
  startScene(scene, false);
  const found = Number(params.get('found') || 0);
  const sceneDef = SCENES[game.sceneIndex];
  for (let i = 0; i < Math.min(found, sceneDef.diffs.length); i++) {
    game.found.add(i);
    game.foundAt.set(i, performance.now() - 900);
    game.totalFound++;
  }
  game.streak = Number(params.get('streak') || Math.min(found, 5));
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  game.score = Number(params.get('score') || found * 380);
  game.sceneScore = game.score;
  if (params.get('time')) game.timeLeft = Number(params.get('time'));
  if (params.get('hints')) game.hintsLeft = Number(params.get('hints'));
  if (params.get('hint')) {
    const unfound = sceneDef.diffs.map((_, i) => i).filter((i) => !game.found.has(i));
    if (unfound.length) {
      game.hintDiff = unfound[0];
      game.hintUntil = performance.now() + 60000;
    }
  }
  if (params.get('mag')) {
    game.magnifier = true;
    const target = sceneDef.diffs[Math.min(found, sceneDef.diffs.length - 1)];
    game.mouse = { x: target.x, y: target.y, panel: 1, sx: PANEL_X[1] + target.x, sy: PANEL_Y + target.y };
    game.cursor = { x: target.x, y: target.y, panel: 1 };
  }
  if (params.get('mode') === 'scenes') game.mode = 'scenes';
  if (params.get('mode') === 'help') game.mode = 'help';
  showToast(params.get('toast') || game.toast, 60000);
}

// Playtest / inspection hook: read-only state plus scene jumping.
window.__emberEcho = {
  get state() {
    return {
      mode: game.mode,
      sceneIndex: game.sceneIndex,
      sceneName: SCENES[game.sceneIndex].name,
      found: game.found.size,
      remaining: remainingCount(),
      score: game.score,
      streak: game.streak,
      mistakes: game.mistakes,
      hintsLeft: game.hintsLeft,
      timeLeft: Math.round(game.timeLeft),
      magnifier: game.magnifier,
      cursor: { ...game.cursor },
      totalScenes: SCENES.length,
      totalDiffs: TOTAL_DIFFS,
      stars: [...game.stars],
    };
  },
  diffScreenPoint(index, panel = 0) {
    const diff = SCENES[game.sceneIndex].diffs[index];
    return { x: PANEL_X[panel] + diff.x, y: PANEL_Y + diff.y, label: diff.label };
  },
  gotoScene(index) {
    game.unlocked = SCENES.length;
    startScene(index, false);
  },
};

loadProgress();
startScene(0, false);
applyUrlStaging();
requestAnimationFrame(frame);
