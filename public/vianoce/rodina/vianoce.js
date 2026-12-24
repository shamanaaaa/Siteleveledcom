(() => {
'use strict';

const root = document.documentElement;
const cvs = document.getElementById('sky');
const ctx = cvs.getContext('2d');
const vf = document.getElementById('vf');
const focusBox = document.getElementById('focus');
const countEl = document.getElementById('count');
const vfList = document.getElementById('vfList');
const flash = document.getElementById('flash');
const nextBtn = document.getElementById('next');
const soundBtn = document.getElementById('sound');
const scenes = [...document.querySelectorAll('.scene')];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU = Math.PI * 2;

/* ---------- palette (index is stored per light) ---------- */
const PAL = ['#fbf7ef', '#f2c46d', '#f6dfb8', '#e0584f', '#5fa37c', '#a9744f'];
const C_CREAM = 0, C_GOLD = 1, C_BLUSH = 2, C_ROSE = 3, C_SAGE = 4, C_BARK = 5;
const PAL_RGB = PAL.map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
const GLOW = [false, true, false, false, false, false];
function nearest(r, g, b) {
  let best = 0, bd = 1e9;
  for (let i = 0; i < PAL_RGB.length; i++) {
    const p = PAL_RGB[i], d = (p[0] - r) ** 2 + (p[1] - g) ** 2 + (p[2] - b) ** 2;
    if (d < bd) { bd = d; best = i; }
  }
  return best;
}

/* ---------- canvas + lights ---------- */
let W = 0, H = 0, DPR = 1, N = 0;
let px, py, vx, vy, tx, ty, sz, ph, fall, kk, col, mode;
let shapes = [], shapeSize = 2.6, shapeGlow = false, scene = -1, live = false;

function sizeCanvas() {
  W = window.innerWidth; H = window.innerHeight;
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  cvs.width = Math.round(W * DPR); cvs.height = Math.round(H * DPR);
}

function allocate() {
  N = Math.max(3000, Math.min(8000, Math.round(W * H / 190)));
  px = new Float32Array(N); py = new Float32Array(N);
  vx = new Float32Array(N); vy = new Float32Array(N);
  tx = new Float32Array(N); ty = new Float32Array(N);
  sz = new Float32Array(N); ph = new Float32Array(N);
  fall = new Float32Array(N); kk = new Float32Array(N);
  col = new Uint8Array(N); mode = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    const r = Math.random();
    sz[i] = 0.6 + r * r * 1.5;
    fall[i] = (0.22 + sz[i] * 0.42) * (RM ? 0.35 : 1);
    ph[i] = Math.random() * TAU;
    kk[i] = 0.007 + Math.random() * 0.012;
    px[i] = Math.random() * W; py[i] = Math.random() * H;
  }
}

/* ---------- out-of-focus lights behind everything ---------- */
const SPRITES = [C_GOLD, C_BLUSH, C_CREAM].map(ci => {
  const s = document.createElement('canvas'); s.width = s.height = 128;
  const c = s.getContext('2d'), [r, g, b] = PAL_RGB[ci];
  const grad = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, `rgba(${r},${g},${b},.5)`);
  grad.addColorStop(0.8, `rgba(${r},${g},${b},.62)`);
  grad.addColorStop(0.9, `rgba(${r},${g},${b},.8)`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
  c.fillStyle = grad; c.fillRect(0, 0, 128, 128);
  return s;
});
let discs = [];
function makeDiscs() {
  const n = W < 600 ? 9 : 14, unit = Math.min(W, H) / 800;
  discs = [];
  for (let i = 0; i < n; i++) {
    discs.push({
      x: Math.random() * W, y: H * (0.1 + Math.random() * 0.9),
      r: (36 + Math.random() * 110) * Math.max(0.6, unit),
      vx: (Math.random() - 0.5) * 0.16, vy: -0.02 - Math.random() * 0.07,
      a: 0.035 + Math.random() * 0.075, p: Math.random() * TAU, s: i % SPRITES.length,
    });
  }
}
function drawDiscs(now, dt) {
  for (const d of discs) {
    if (!RM) {
      d.x += d.vx * dt; d.y += d.vy * dt;
      if (d.y < -d.r) { d.y = H + d.r; d.x = Math.random() * W; }
      if (d.x < -d.r) d.x = W + d.r; else if (d.x > W + d.r) d.x = -d.r;
    }
    ctx.globalAlpha = d.a * (RM ? 1 : 0.7 + 0.3 * Math.sin(now * 0.0006 + d.p));
    ctx.drawImage(SPRITES[d.s], d.x - d.r, d.y - d.r, d.r * 2, d.r * 2);
  }
  ctx.globalAlpha = 1;
}

/* ---------- shapes: draw to an offscreen canvas, sample it into points ---------- */
const off = document.createElement('canvas');
const octx = off.getContext('2d', { willReadFrequently: true });
const SERIF = fs => `600 ${fs}px "Fraunces", Georgia, "Times New Roman", serif`;

/* Each scene's text starts at 63 % of the height, but never so low that it runs off the screen or under
   the "Ďalej" button: on a small phone it moves up and the picture above it gets the room that is left */
const copies = scenes.map(s => s.querySelector('.copy'));
let boxes = [];
function layout() {
  boxes = copies.map((copy, k) => {
    const reserve = k === copies.length - 1 ? 18 : 60;
    const top = Math.round(Math.min(H * 0.63, H - reserve - copy.offsetHeight));
    copy.style.top = top + 'px';
    const y0 = H * 0.135, y1 = Math.min(H * 0.575, top - 24);
    const bh = Math.max(64, y1 - y0);
    return { cx: W / 2, cy: y0 + bh / 2, bw: Math.min(W * 0.88, 980), bh };
  });
}

function fitText(c, lines, fontOf, maxW, maxH, lh) {
  let fs = maxH / (lines.length * lh);
  c.font = fontOf(fs);
  let widest = 0;
  for (const l of lines) widest = Math.max(widest, c.measureText(l).width);
  if (widest > maxW) fs *= maxW / widest;
  c.font = fontOf(fs);
  return fs;
}

function drawGreeting(c, b) {
  const lines = ['Veselé', 'Vianoce'];
  const lh = 1.04;
  const fs = fitText(c, lines, SERIF, b.bw, b.bh, lh);
  c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.fillStyle = PAL[C_CREAM];
  const total = lines.length * fs * lh;
  let y = b.cy - total / 2 + fs * 0.82;
  for (const l of lines) { c.fillText(l, b.cx, y); y += fs * lh; }
}

function star(c, x, y, R, r) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R;
    c.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  c.closePath(); c.fill();
}

function drawTree(c, b) {
  const th = b.bh, tw = Math.min(th * 0.74, b.bw * 0.92);
  const starR = th * 0.075, trunkH = th * 0.09;
  const top = b.cy - th / 2 + starR * 1.5;
  const base = b.cy + th / 2 - trunkH;
  const overlap = 0.6, tierH = (base - top) / (1 + 2 * overlap);
  const tiers = [];
  c.fillStyle = PAL[C_SAGE];
  for (let k = 0; k < 3; k++) {
    const ay = top + k * tierH * overlap, by = ay + tierH, hw = tw / 2 * (0.52 + 0.24 * k);
    tiers.push({ ay, by, hw });
    c.beginPath(); c.moveTo(b.cx, ay); c.lineTo(b.cx + hw, by); c.lineTo(b.cx - hw, by); c.closePath(); c.fill();
  }
  c.fillStyle = PAL[C_BARK];
  c.fillRect(b.cx - tw * 0.055, base, tw * 0.11, trunkH * 0.8);
  c.fillStyle = PAL[C_CREAM];
  c.beginPath(); c.ellipse(b.cx, base + trunkH * 0.86, tw * 0.62, th * 0.018, 0, 0, TAU); c.fill();
  const lights = [C_GOLD, C_BLUSH, C_CREAM, C_GOLD, C_ROSE, C_CREAM, C_BLUSH];
  const R = Math.max(4.5, th * 0.026);
  let n = 0;
  tiers.forEach((t, k) => {
    const count = 3 + k;
    for (let i = 0; i < count; i++) {
      const u = (i / (count - 1)) * 2 - 1;
      const yy = t.ay + (t.by - t.ay) * (0.7 + 0.16 * (1 - u * u));
      const hwAt = t.hw * ((yy - t.ay) / (t.by - t.ay));
      c.fillStyle = PAL[lights[n++ % lights.length]];
      c.beginPath(); c.arc(b.cx + u * hwAt * 0.72, yy, R, 0, TAU); c.fill();
    }
  });
  c.fillStyle = PAL[C_GOLD];
  star(c, b.cx, top - starR * 0.35, starR, starR * 0.45);
}

function heart(c, x, y, s) {
  c.beginPath();
  c.moveTo(x, y + s * 0.62);
  c.bezierCurveTo(x - s * 1.25, y - s * 0.12, x - s * 0.62, y - s * 0.98, x, y - s * 0.38);
  c.bezierCurveTo(x + s * 0.62, y - s * 0.98, x + s * 1.25, y - s * 0.12, x, y + s * 0.62);
  c.closePath(); c.fill();
}

function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

/* A house with lit windows: home */
function drawHouse(c, b) {
  const s = Math.min(b.bh * 0.96, b.bw * 0.62);
  const w = s * 0.9, bodyH = s * 0.42, roofH = s * 0.38;
  const top = b.cy - (roofH + bodyH) / 2, wallTop = top + roofH;
  c.fillStyle = PAL[C_BARK];
  c.fillRect(b.cx + w * 0.2, top + roofH * 0.12, w * 0.11, roofH * 0.6);
  c.fillStyle = PAL[C_ROSE];
  c.beginPath(); c.moveTo(b.cx - w * 0.6, wallTop); c.lineTo(b.cx, top); c.lineTo(b.cx + w * 0.6, wallTop); c.closePath(); c.fill();
  c.fillStyle = PAL[C_CREAM];
  c.fillRect(b.cx - w / 2, wallTop, w, bodyH);
  c.fillStyle = PAL[C_BARK];
  c.fillRect(b.cx - w * 0.075, wallTop + bodyH * 0.4, w * 0.15, bodyH * 0.6);
  c.fillStyle = PAL[C_GOLD];
  const win = w * 0.18;
  c.fillRect(b.cx - w * 0.36, wallTop + bodyH * 0.24, win, win);
  c.fillRect(b.cx + w * 0.18, wallTop + bodyH * 0.24, win, win);
}

function drawYear(c, b) {
  c.textBaseline = 'alphabetic';
  if (W < H * 0.8) {
    const lh = 0.98, fs = fitText(c, ['2027'], SERIF, b.bw * 0.9, b.bh / 2, lh);
    c.textAlign = 'center';
    const y = b.cy - fs * lh + fs * 0.82;
    c.fillStyle = PAL[C_GOLD]; c.fillText('PF', b.cx, y);
    c.fillStyle = PAL[C_CREAM]; c.fillText('2027', b.cx, y + fs * lh);
    return;
  }
  const text = 'PF 2027';
  const fs = fitText(c, [text], SERIF, b.bw * 0.96, b.bh * 0.8, 1);
  c.textAlign = 'left';
  const wAll = c.measureText(text).width, wPF = c.measureText('PF ').width;
  const x = b.cx - wAll / 2, y = b.cy + fs * 0.36;
  c.fillStyle = PAL[C_GOLD]; c.fillText('PF', x, y);
  c.fillStyle = PAL[C_CREAM]; c.fillText('2027', x + wPF, y);
}

const DRAW = [
  { draw: drawGreeting, sparkle: 0.08 },
  { draw: drawTree, sparkle: 0, glow: true },
  { draw: drawHouse, sparkle: 0, glow: true },
  { draw: drawYear, sparkle: 0.06 },
];

function sample(def, b, budget) {
  off.width = W; off.height = H;
  octx.clearRect(0, 0, W, H);
  def.draw(octx, b);
  const x0 = Math.max(0, Math.floor(b.cx - b.bw / 2 - 12)), y0 = Math.max(0, Math.floor(b.cy - b.bh / 2 - 12));
  const rw = Math.min(W - x0, Math.ceil(b.bw + 24)), rh = Math.min(H - y0, Math.ceil(b.bh + 24));
  const data = octx.getImageData(x0, y0, rw, rh).data;
  let area = 0;
  for (let y = 0; y < rh; y += 2) for (let x = 0; x < rw; x += 2) if (data[(y * rw + x) * 4 + 3] > 128) area += 4;
  const step = Math.max(2.2, Math.sqrt(area / budget) * 1.02);
  const pts = [];
  let row = 0;
  for (let y = step / 2; y < rh; y += step, row++) {
    for (let x = (row & 1) ? step : step / 2; x < rw; x += step) {
      const i = ((y | 0) * rw + (x | 0)) * 4;
      if (data[i + 3] > 128) {
        let ci = nearest(data[i], data[i + 1], data[i + 2]);
        if (def.sparkle && ci === C_CREAM && Math.random() < def.sparkle) ci = Math.random() < 0.6 ? C_GOLD : C_BLUSH;
        pts.push(x0 + x + (Math.random() - 0.5) * step * 0.25, y0 + y + (Math.random() - 0.5) * step * 0.25, ci);
      }
    }
  }
  const n = pts.length / 3;
  for (let i = n - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    for (let k = 0; k < 3; k++) { const t = pts[i * 3 + k]; pts[i * 3 + k] = pts[j * 3 + k]; pts[j * 3 + k] = t; }
  }
  return { pts, n: Math.min(n, budget), size: Math.max(1.9, Math.min(4.4, step * 0.92)), glow: !!def.glow };
}

function buildShapes() {
  const budget = Math.floor(N * 0.85);
  layout();
  shapes = DRAW.map((d, k) => sample(d, boxes[k], budget));
}

function applyScene(k, snap) {
  const s = shapes[k];
  if (!s) return;
  shapeSize = s.size; shapeGlow = s.glow;
  for (let i = 0; i < N; i++) {
    if (i < s.n) {
      mode[i] = 1; tx[i] = s.pts[i * 3]; ty[i] = s.pts[i * 3 + 1]; col[i] = s.pts[i * 3 + 2];
      if (snap) { px[i] = tx[i]; py[i] = ty[i]; vx[i] = vy[i] = 0; }
    } else {
      mode[i] = 0; col[i] = C_CREAM;
    }
  }
}

/* ---------- sparks (tap fireworks) ---------- */
const SP = 420;
const sx = new Float32Array(SP), sy = new Float32Array(SP), svx = new Float32Array(SP), svy = new Float32Array(SP), sl = new Float32Array(SP);
const sc = new Uint8Array(SP);
let sHead = 0;
function burst(x, y) {
  const set = [C_GOLD, C_BLUSH, C_ROSE, C_CREAM];
  const main = set[(Math.random() * set.length) | 0];
  for (let n = 0; n < 80; n++) {
    const i = sHead; sHead = (sHead + 1) % SP;
    const a = Math.random() * TAU, sp = 1.5 + Math.random() * 6.5;
    sx[i] = x; sy[i] = y; svx[i] = Math.cos(a) * sp; svy[i] = Math.sin(a) * sp - 1.2;
    sl[i] = 0.7 + Math.random() * 0.5;
    sc[i] = Math.random() < 0.7 ? main : C_CREAM;
  }
  const R = 170;
  for (let i = 0; i < N; i++) {
    const dx = px[i] - x, dy = py[i] - y, d2 = dx * dx + dy * dy;
    if (d2 < R * R && d2 > 0.01) {
      const d = Math.sqrt(d2), f = (1 - d / R) * 13;
      vx[i] += dx / d * f; vy[i] += dy / d * f;
    }
  }
  pop();
}

/* ---------- pointer ---------- */
let mx = -9999, my = -9999, pointerOn = false;
window.addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; pointerOn = true; }, { passive: true });
window.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') pointerOn = false; }, { passive: true });
window.addEventListener('pointercancel', () => { pointerOn = false; }, { passive: true });
document.addEventListener('pointerleave', () => { pointerOn = false; });
window.addEventListener('click', e => {
  if (!live || e.target.closest('a,button')) return;
  burst(e.clientX, e.clientY);
});

/* ---------- loop ---------- */
let last = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(2.4, (now - last) / 16.667 || 1); last = now;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, W, H);
  drawDiscs(now, dt);
  if (!live) return;

  const damp = Math.pow(0.86, dt), ease = 1 - Math.pow(0.96, dt);
  const wind = Math.sin(now * 0.00013) * 0.3;
  const R = 86, R2 = R * R;
  const repel = pointerOn && !RM;

  for (let i = 0; i < N; i++) {
    if (mode[i] === 1) {
      vx[i] = (vx[i] + (tx[i] - px[i]) * kk[i] * dt) * damp;
      vy[i] = (vy[i] + (ty[i] - py[i]) * kk[i] * dt) * damp;
    } else {
      const drift = wind + Math.sin(now * 0.0007 + ph[i]) * 0.3;
      vx[i] += (drift - vx[i]) * ease;
      vy[i] += (fall[i] - vy[i]) * ease;
      if (py[i] > H + 6) { py[i] = -6; px[i] = Math.random() * W; }
      else if (py[i] < -40) { py[i] = -6; vy[i] = fall[i]; }
      if (px[i] > W + 6) px[i] = -6; else if (px[i] < -6) px[i] = W + 6;
    }
    if (repel) {
      const dx = px[i] - mx, dy = py[i] - my, d2 = dx * dx + dy * dy;
      if (d2 < R2 && d2 > 0.01) {
        const d = Math.sqrt(d2), f = (1 - d / R) * 2.4 * dt;
        vx[i] += dx / d * f; vy[i] += dy / d * f;
      }
    }
    px[i] += vx[i] * dt; py[i] += vy[i] * dt;
  }

  // falling snow
  ctx.globalAlpha = 0.8; ctx.fillStyle = PAL[C_CREAM];
  ctx.beginPath();
  for (let i = 0; i < N; i++) if (mode[i] === 0) { ctx.moveTo(px[i] + sz[i], py[i]); ctx.arc(px[i], py[i], sz[i], 0, TAU); }
  ctx.fill();

  // shape, one pass per colour
  const tw = now * 0.0032, base = shapeSize / 2;
  for (let c = 0; c < PAL.length; c++) {
    if (shapeGlow && GLOW[c]) {
      ctx.globalAlpha = 0.12; ctx.fillStyle = PAL[c];
      ctx.beginPath();
      for (let i = 0; i < N; i++) if (mode[i] === 1 && col[i] === c) { const r = base * 3; ctx.moveTo(px[i] + r, py[i]); ctx.arc(px[i], py[i], r, 0, TAU); }
      ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.fillStyle = PAL[c];
    ctx.beginPath();
    for (let i = 0; i < N; i++) if (mode[i] === 1 && col[i] === c) {
      const r = base * (RM ? 1 : 0.84 + 0.22 * Math.sin(tw + ph[i]));
      ctx.moveTo(px[i] + r, py[i]); ctx.arc(px[i], py[i], r, 0, TAU);
    }
    ctx.fill();
  }

  // sparks
  for (let i = 0; i < SP; i++) {
    if (sl[i] <= 0) continue;
    sl[i] -= 0.016 * dt;
    svx[i] *= Math.pow(0.975, dt); svy[i] = svy[i] * Math.pow(0.975, dt) + 0.07 * dt;
    sx[i] += svx[i] * dt; sy[i] += svy[i] * dt;
    ctx.globalAlpha = Math.max(0, Math.min(1, sl[i] * 1.4));
    ctx.fillStyle = PAL[sc[i]];
    ctx.beginPath(); ctx.arc(sx[i], sy[i], 1.5, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/* ---------- sound: on by default. Browsers keep a page silent until the visitor's first tap, click
   or key press, so the audio starts at that moment and the button only switches it off again ---------- */
let ac = null, soundOn = true;
const audible = () => soundOn && ac && ac.state === 'running';
function wake() {
  if (!soundOn) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'running') startMusic();
    else ac.resume().then(startMusic).catch(() => {});
  } catch (e) { /* no audio on this device */ }
}
['pointerdown', 'keydown', 'touchend'].forEach(type => window.addEventListener(type, wake, { passive: true }));
if (navigator.userActivation && navigator.userActivation.hasBeenActive) wake();

function bell(f, when, g, len, out) {
  const t = ac.currentTime + when, d = len || 1.9;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(g, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + d);
  gain.connect(out || ac.destination);
  [[1, 1], [2.76, 0.22], [5.4, 0.08]].forEach(([m, a]) => {
    const o = ac.createOscillator(), og = ac.createGain();
    o.type = 'sine'; o.frequency.value = f * m; og.gain.value = a;
    o.connect(og); og.connect(gain); o.start(t); o.stop(t + d + 0.1);
  });
}
// Scene chimes and tap sparks stay in the carol's key (C major pentatonic), so they never clash with it
const CHORDS = [
  [523.25, 659.25, 783.99, 1046.5],
  [587.33, 783.99, 880, 1174.66],
  [659.25, 783.99, 1046.5, 1318.5],
  [783.99, 1046.5, 1318.5, 1567.98],
];
const SPARKLE = [1318.5, 1567.98, 1760, 2093];
function chime(k) {
  if (!audible()) return;
  CHORDS[k % CHORDS.length].forEach((f, i) => bell(f, i * 0.11, 0.045));
}
function pop() {
  if (audible()) bell(SPARKLE[(Math.random() * SPARKLE.length) | 0], 0, 0.035);
}
/** The self-timer's beep */
function beep() {
  if (audible()) bell(1046.5, 0, 0.05, 0.18);
}
/** The shutter: two short clicks of noise, mirror up and curtain down */
function shutter() {
  if (!audible()) return;
  [0, 0.07].forEach((when, k) => {
    const len = 0.05, buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * len), ac.sampleRate), data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 3);
    const src = ac.createBufferSource(), g = ac.createGain(), hp = ac.createBiquadFilter();
    src.buffer = buf; hp.type = 'highpass'; hp.frequency.value = k ? 900 : 1800; g.gain.value = 0.22;
    src.connect(hp); hp.connect(g); g.connect(ac.destination); src.start(ac.currentTime + when);
  });
}

/* ---------- music: Silent Night (Franz Xaver Gruber, 1818, public domain) as a music box, played by the
   same bells. It loops from the flash on, pauses with the tab, and stops with the sound button ---------- */
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = n => 440 * Math.pow(2, (STEP[n[0]] + 12 * (+n[1] + 1) - 69) / 12);
// note (R is a rest) and its length in beats, 3 beats to a bar
const BAR_BEATS = 3, BEAT = 0.62;
const MELODY = 'G4 1.5,A4 .5,G4 1,E4 3,G4 1.5,A4 .5,G4 1,E4 3,D5 2,D5 1,B4 3,C5 2,C5 1,G4 3,A4 2,A4 1,C5 1.5,'
  + 'B4 .5,A4 1,G4 1.5,A4 .5,G4 1,E4 3,A4 2,A4 1,C5 1.5,B4 .5,A4 1,G4 1.5,A4 .5,G4 1,E4 3,D5 2,D5 1,'
  + 'F5 1.5,D5 .5,B4 1,C5 3,E5 3,C5 1,G4 1,E4 1,G4 1.5,F4 .5,D4 1,C4 3,R 3';
const BARS = 'C C C C G G C C F F C C F F C C G G C C C G C C'.split(' ');
const BROKEN = { C: ['C3', 'G3', 'E4'], F: ['F3', 'A3', 'C4'], G: ['G3', 'B3', 'D4'] };
// beats of the bar on which the accompaniment plays the chord's notes in turn
const PATTERN = [0, 1, 2];
const LOOP_BEATS = (BARS.length + 2) * BAR_BEATS;
const SONG = [];
{
  let at = 0;
  for (const item of MELODY.split(',')) { const [n, d] = item.split(' '); if (n !== 'R') SONG.push([at, hz(n), 0.08, 2.4]); at += +d; }
  BARS.forEach((chord, bar) => PATTERN.forEach((beat, k) => SONG.push([bar * BAR_BEATS + beat, hz(BROKEN[chord][k]), k ? 0.022 : 0.034, 1.7])));
  SONG.sort((a, b) => a[0] - b[0]);
}
let musicOut = null, musicTimer = 0, songAt = 0, songBase = 0;
function startMusic() {
  if (musicTimer || !started || document.hidden || !audible()) return;
  musicOut = ac.createGain();
  musicOut.gain.setValueAtTime(0.0001, ac.currentTime);
  musicOut.gain.exponentialRampToValueAtTime(1, ac.currentTime + 0.6);
  musicOut.connect(ac.destination);
  songBase = ac.currentTime + 0.3 - SONG[songAt][0] * BEAT;
  const out = musicOut;
  const schedule = () => {
    // a little ahead of the clock, so a busy page never makes the tune stumble
    while (SONG[songAt][0] * BEAT + songBase < ac.currentTime + 0.5) {
      const [beat, f, g, len] = SONG[songAt];
      bell(f, Math.max(0, beat * BEAT + songBase - ac.currentTime), g, len, out);
      if (++songAt >= SONG.length) { songAt = 0; songBase += LOOP_BEATS * BEAT; }
    }
  };
  schedule();
  musicTimer = setInterval(schedule, 120);
}
function stopMusic() {
  if (!musicTimer) return;
  clearInterval(musicTimer); musicTimer = 0;
  const out = musicOut; musicOut = null;
  try {
    out.gain.cancelScheduledValues(ac.currentTime);
    out.gain.setTargetAtTime(0.0001, ac.currentTime, 0.12);
    setTimeout(() => out.disconnect(), 1200);
  } catch (e) { /* already gone */ }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) stopMusic(); else startMusic(); });

soundBtn.addEventListener('click', () => {
  soundOn = !soundOn;
  soundBtn.setAttribute('aria-pressed', String(soundOn));
  soundBtn.textContent = soundOn ? 'Vypnúť zvuk' : 'Zapnúť zvuk';
  if (soundOn) { wake(); startMusic(); } else stopMusic();
});

/* ---------- scenes follow the scroll ---------- */
function activate(k, snap) {
  if (k === scene && !snap) return;
  scene = k;
  applyScene(k, snap || RM);
  scenes.forEach((s, i) => s.classList.toggle('is-active', i === k));
  nextBtn.hidden = k >= scenes.length - 1;
  chime(k);
}
function sceneFromScroll() {
  let best = 0, bd = 1e9;
  scenes.forEach((s, i) => {
    const d = Math.abs(s.getBoundingClientRect().top);
    if (d < bd) { bd = d; best = i; }
  });
  return best;
}
let ticking = false;
window.addEventListener('scroll', () => {
  if (!live || ticking) return;
  ticking = true;
  requestAnimationFrame(() => { ticking = false; if (live && started) activate(sceneFromScroll()); });
}, { passive: true });
nextBtn.addEventListener('click', () => {
  const s = scenes[Math.min(scene + 1, scenes.length - 1)];
  s.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
});

let resizeT = 0, lastW = 0;
window.addEventListener('resize', () => {
  clearTimeout(resizeT);
  resizeT = setTimeout(() => {
    // mobile browsers fire resize when the address bar hides; only rebuild on a real change
    if (window.innerWidth === lastW && Math.abs(window.innerHeight - H) < 120) return;
    lastW = window.innerWidth;
    sizeCanvas(); makeDiscs();
    if (live) { buildShapes(); applyScene(Math.max(0, scene), RM); }
  }, 180);
});

/* ---------- viewfinder intro ---------- */
const sleep = ms => new Promise(r => setTimeout(r, ms));
const STEPS = ['Stromček svieti', 'Kapustnica vonia', 'Oblátky s medom sú na stole', 'Všetci sú doma'];
const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5.2 5.2L20 7" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>';
let runId = 0, started = false, state = 'intro';

function setCount(text, word) {
  countEl.textContent = text;
  countEl.className = 'vf__count' + (word ? ' word' : '');
  void countEl.offsetWidth;
  countEl.classList.add('tick');
}

async function intro() {
  const id = ++runId;
  await sleep(750);
  for (const text of STEPS) {
    if (id !== runId) return;
    const li = document.createElement('li');
    li.innerHTML = CHECK + '<span></span>';
    li.lastChild.textContent = text;
    vfList.appendChild(li);
    void li.offsetWidth;
    li.classList.add('in');
    vf.dataset.step = String(vfList.children.length);
    await sleep(760);
  }
  if (id !== runId) return;
  focusBox.className = 'vf__focus lock';
  await sleep(520);
  if (id !== runId) return;
  vfList.classList.add('fade');
  for (const n of []) {
    if (id !== runId) return;
    setCount(n, false); beep();
    await sleep(740);
  }
  if (id !== runId) return;
  setCount('Cililing!', true);
  await sleep(1200);
  if (id !== runId) return;
  compile();
}

const fontsReady = (document.fonts && document.fonts.load)
  ? Promise.race([
      Promise.all([
        document.fonts.load('600 64px "Fraunces"', 'Veselé Vianoce PF 2027'),
      ]).catch(() => {}),
      sleep(2500),
    ])
  : Promise.resolve();

async function compile() {
  if (state !== 'intro') return;
  state = 'live';
  runId++;
  await fontsReady;
  sizeCanvas(); lastW = W;
  buildShapes();
  const side = Math.min(W, H) * 0.5, cx = W / 2, cy = H * 0.46;
  for (let i = 0; i < N; i++) {
    mode[i] = 0; col[i] = C_CREAM;
    if (RM) continue;
    px[i] = cx + (Math.random() - 0.5) * side;
    py[i] = cy + (Math.random() - 0.5) * side;
    const a = Math.atan2(py[i] - cy, px[i] - cx) + (Math.random() - 0.5) * 0.9;
    const sp = 2 + Math.random() * 17;
    vx[i] = Math.cos(a) * sp; vy[i] = Math.sin(a) * sp;
  }
  vf.classList.add('is-gone');
  shutter();
  if (!RM) { flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go'); }
  live = true;
  root.classList.remove('intro');
  await sleep(RM ? 0 : 760);
  started = true;
  activate(sceneFromScroll(), RM);
  startMusic();
}

function start() {
  state = 'intro'; started = false; live = false; scene = -1;
  stopMusic(); songAt = 0;
  root.classList.add('intro');
  scenes.forEach(s => s.classList.remove('is-active'));
  window.scrollTo(0, 0);
  vfList.innerHTML = ''; vfList.classList.remove('fade');
  countEl.textContent = ''; countEl.className = 'vf__count';
  focusBox.className = 'vf__focus hunt';
  vf.classList.remove('is-gone');
  delete vf.dataset.step;
  if (RM) compile(); else intro();
}

document.getElementById('skip').addEventListener('click', compile);
document.getElementById('replay').addEventListener('click', start);
window.addEventListener('keydown', e => {
  if (state === 'intro' && (e.key === 'Escape' || e.key === 'Enter') && !e.target.closest('button,a')) compile();
});

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
sizeCanvas();
allocate();
makeDiscs();
requestAnimationFrame(frame);
start();
})();
