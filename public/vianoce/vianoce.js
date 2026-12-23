(() => {
'use strict';

const root = document.documentElement;
const cvs = document.getElementById('sky');
const ctx = cvs.getContext('2d');
const term = document.getElementById('term');
const termBody = document.getElementById('termBody');
const flash = document.getElementById('flash');
const nextBtn = document.getElementById('next');
const soundBtn = document.getElementById('sound');
const scenes = [...document.querySelectorAll('.scene')];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- palette (index is stored per particle) ---------- */
const PAL = ['#f4f1ff', '#85ffeb', '#ffd27a', '#7b93ff', '#ff5c7a', '#1fb597'];
const C_SNOW = 0, C_MINT = 1, C_GOLD = 2, C_BLUE = 3, C_BERRY = 4, C_PINE = 5;
const PAL_RGB = PAL.map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
const GLOW = [false, false, true, true, true, false];
function nearest(r, g, b) {
  let best = 0, bd = 1e9;
  for (let i = 0; i < PAL_RGB.length; i++) {
    const p = PAL_RGB[i], d = (p[0] - r) ** 2 + (p[1] - g) ** 2 + (p[2] - b) ** 2;
    if (d < bd) { bd = d; best = i; }
  }
  return best;
}

/* ---------- canvas + particles ---------- */
let W = 0, H = 0, DPR = 1, N = 0;
let px, py, vx, vy, tx, ty, sz, ph, fall, kk, col, mode;
let shapes = [], shapeSize = 2.4, shapeGlow = false, scene = -1, live = false;

function sizeCanvas() {
  W = window.innerWidth; H = window.innerHeight;
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  cvs.width = Math.round(W * DPR); cvs.height = Math.round(H * DPR);
}

function allocate() {
  N = Math.max(3200, Math.min(9000, Math.round(W * H / 170)));
  px = new Float32Array(N); py = new Float32Array(N);
  vx = new Float32Array(N); vy = new Float32Array(N);
  tx = new Float32Array(N); ty = new Float32Array(N);
  sz = new Float32Array(N); ph = new Float32Array(N);
  fall = new Float32Array(N); kk = new Float32Array(N);
  col = new Uint8Array(N); mode = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    const r = Math.random();
    sz[i] = 1 + r * r * 2.4;
    fall[i] = (0.3 + sz[i] * 0.3) * (RM ? 0.35 : 1);
    ph[i] = Math.random() * 6.283;
    kk[i] = 0.008 + Math.random() * 0.014;
    px[i] = Math.random() * W; py[i] = Math.random() * H;
  }
}

/* ---------- shapes: draw to an offscreen canvas, sample it into points ---------- */
const off = document.createElement('canvas');
const octx = off.getContext('2d', { willReadFrequently: true });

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
  const font = fs => `900 ${fs}px "Hanken Grotesk", "Hanken Grotesk Variable", system-ui, sans-serif`;
  if ('letterSpacing' in c) c.letterSpacing = '0px';
  const lh = 0.98;
  const fs = fitText(c, lines, font, b.bw, b.bh, lh);
  if ('letterSpacing' in c) c.letterSpacing = (-fs * 0.03) + 'px';
  c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.fillStyle = PAL[C_SNOW];
  const total = lines.length * fs * lh;
  let y = b.cy - total / 2 + fs * 0.8;
  for (const l of lines) { c.fillText(l, b.cx, y); y += fs * lh; }
  if ('letterSpacing' in c) c.letterSpacing = '0px';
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
  c.fillStyle = PAL[C_PINE];
  for (let k = 0; k < 3; k++) {
    const ay = top + k * tierH * overlap, by = ay + tierH, hw = tw / 2 * (0.52 + 0.24 * k);
    tiers.push({ ay, by, hw });
    c.beginPath(); c.moveTo(b.cx, ay); c.lineTo(b.cx + hw, by); c.lineTo(b.cx - hw, by); c.closePath(); c.fill();
  }
  // trunk and the snow it stands in
  c.fillStyle = PAL[C_GOLD];
  c.fillRect(b.cx - tw * 0.055, base, tw * 0.11, trunkH * 0.8);
  c.fillStyle = PAL[C_SNOW];
  c.beginPath(); c.ellipse(b.cx, base + trunkH * 0.86, tw * 0.62, th * 0.018, 0, 0, 6.283); c.fill();
  // ornaments along a sagging garland on each tier
  const lights = [C_GOLD, C_BERRY, C_BLUE, C_MINT, C_GOLD, C_BERRY, C_BLUE];
  const R = Math.max(4.5, th * 0.026);
  let n = 0;
  tiers.forEach((t, k) => {
    const count = 3 + k;
    for (let i = 0; i < count; i++) {
      const u = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
      const yy = t.ay + (t.by - t.ay) * (0.7 + 0.16 * (1 - u * u));
      const hwAt = t.hw * ((yy - t.ay) / (t.by - t.ay));
      c.fillStyle = PAL[lights[n++ % lights.length]];
      c.beginPath(); c.arc(b.cx + u * hwAt * 0.72, yy, R, 0, 6.283); c.fill();
    }
  });
  c.fillStyle = PAL[C_GOLD];
  star(c, b.cx, top - starR * 0.35, starR, starR * 0.45);
}

function drawChevrons(c, b) {
  const s = Math.min(b.bh * 0.86, b.bw * 0.62);
  const half = s * 0.5, rise = half * 0.82, gap = s * 0.4;
  c.lineWidth = s * 0.15; c.lineJoin = 'miter'; c.lineCap = 'butt';
  const top = b.cy - (rise + gap) / 2;
  [[C_MINT, 0], [C_BLUE, gap]].forEach(([ci, dy]) => {
    c.strokeStyle = PAL[ci];
    c.beginPath();
    c.moveTo(b.cx - half, top + dy + rise); c.lineTo(b.cx, top + dy); c.lineTo(b.cx + half, top + dy + rise);
    c.stroke();
  });
}

function drawYear(c, b) {
  const font = fs => `900 ${fs}px "Hanken Grotesk", "Hanken Grotesk Variable", system-ui, sans-serif`;
  const text = 'PF 2027';
  if ('letterSpacing' in c) c.letterSpacing = '0px';
  const fs = fitText(c, [text], font, b.bw * 0.96, b.bh * 0.8, 1);
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  const wAll = c.measureText(text).width, wPF = c.measureText('PF ').width;
  const x = b.cx - wAll / 2, y = b.cy + fs * 0.36;
  c.fillStyle = PAL[C_MINT]; c.fillText('PF', x, y);
  c.fillStyle = PAL[C_SNOW]; c.fillText('2027', x + wPF, y);
}

const DRAW = [
  { draw: drawGreeting, sparkle: 0.05 },
  { draw: drawTree, sparkle: 0, glow: true },
  { draw: drawChevrons, sparkle: 0.04 },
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
        if (def.sparkle && ci === C_SNOW && Math.random() < def.sparkle) ci = Math.random() < 0.6 ? C_GOLD : C_MINT;
        pts.push(x0 + x + (Math.random() - 0.5) * step * 0.3, y0 + y + (Math.random() - 0.5) * step * 0.3, ci);
      }
    }
  }
  // shuffle so that neighbours in the shape come from all over the sky
  const n = pts.length / 3;
  for (let i = n - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    for (let k = 0; k < 3; k++) { const t = pts[i * 3 + k]; pts[i * 3 + k] = pts[j * 3 + k]; pts[j * 3 + k] = t; }
  }
  return { pts, n: Math.min(n, budget), size: Math.max(1.6, Math.min(3.9, step * 0.8)), glow: !!def.glow };
}

function buildShapes() {
  const budget = Math.floor(N * 0.84);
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
      mode[i] = 0; col[i] = C_SNOW;
    }
  }
}

/* ---------- sparks (click fireworks) ---------- */
const SP = 420;
const sx = new Float32Array(SP), sy = new Float32Array(SP), svx = new Float32Array(SP), svy = new Float32Array(SP), sl = new Float32Array(SP);
const sc = new Uint8Array(SP);
let sHead = 0;
function burst(x, y) {
  const set = [C_GOLD, C_MINT, C_BLUE, C_BERRY, C_SNOW];
  const main = set[(Math.random() * set.length) | 0];
  for (let n = 0; n < 80; n++) {
    const i = sHead; sHead = (sHead + 1) % SP;
    const a = Math.random() * 6.283, sp = 1.5 + Math.random() * 6.5;
    sx[i] = x; sy[i] = y; svx[i] = Math.cos(a) * sp; svy[i] = Math.sin(a) * sp - 1.2;
    sl[i] = 0.7 + Math.random() * 0.5;
    sc[i] = Math.random() < 0.7 ? main : C_SNOW;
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
  if (!live) { last = now; return; }
  const dt = Math.min(2.4, (now - last) / 16.667 || 1); last = now;
  const damp = Math.pow(0.86, dt), ease = 1 - Math.pow(0.96, dt);
  const wind = Math.sin(now * 0.00013) * 0.35;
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

  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, W, H);

  // falling snow
  ctx.globalAlpha = 0.78; ctx.fillStyle = PAL[C_SNOW];
  ctx.beginPath();
  for (let i = 0; i < N; i++) if (mode[i] === 0) { const s = sz[i]; ctx.rect(px[i] - s / 2, py[i] - s / 2, s, s); }
  ctx.fill();

  // shape, one pass per colour
  const tw = now * 0.0032;
  for (let c = 0; c < PAL.length; c++) {
    if (shapeGlow && GLOW[c]) {
      ctx.globalAlpha = 0.13; ctx.fillStyle = PAL[c];
      ctx.beginPath();
      for (let i = 0; i < N; i++) if (mode[i] === 1 && col[i] === c) { const s = shapeSize * 3.4; ctx.rect(px[i] - s / 2, py[i] - s / 2, s, s); }
      ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.fillStyle = PAL[c];
    ctx.beginPath();
    for (let i = 0; i < N; i++) if (mode[i] === 1 && col[i] === c) {
      const s = shapeSize * (RM ? 1 : 0.82 + 0.26 * Math.sin(tw + ph[i]));
      ctx.rect(px[i] - s / 2, py[i] - s / 2, s, s);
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
    const s = 2.6;
    ctx.fillRect(sx[i] - s / 2, sy[i] - s / 2, s, s);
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
/** A short square-wave blip, the 8-bit voice that doubles the carol's melody */
function blip(f, when, g, out) {
  const t = ac.currentTime + when;
  const o = ac.createOscillator(), gain = ac.createGain();
  o.type = 'square'; o.frequency.value = f;
  gain.gain.setValueAtTime(g, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
  o.connect(gain); gain.connect(out || ac.destination);
  o.start(t); o.stop(t + 0.2);
}
// Scene chimes and click sparks stay in the carol's key (C major pentatonic), so they never clash with it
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

/* ---------- music: Deck the Halls (traditional Welsh carol, public domain) played by the bells with an
   8-bit blip on the melody. It loops from the moment the terminal bursts, pauses with the tab, and
   stops with the sound button ---------- */
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = n => {
  const sharp = n[1] === '#' ? 1 : 0;
  return 440 * Math.pow(2, (STEP[n[0]] + sharp + 12 * (+n[1 + sharp] + 1) - 69) / 12);
};
// note and its length in beats, four beats to a bar
const BAR_BEATS = 4, BEAT = 0.36;
const MELODY = 'G5 1.5,F5 .5,E5 1,D5 1,C5 1,D5 1,E5 1,C5 1,D5 .5,E5 .5,F5 .5,D5 .5,E5 1.5,D5 .5,C5 1,B4 1,C5 2,'
  + 'G5 1.5,F5 .5,E5 1,D5 1,C5 1,D5 1,E5 1,C5 1,D5 .5,E5 .5,F5 .5,D5 .5,E5 1.5,D5 .5,C5 1,B4 1,C5 2,'
  + 'D5 1.5,E5 .5,F5 1,D5 1,E5 1.5,F5 .5,G5 1,D5 1,E5 .5,F#5 .5,G5 1,A5 .5,B5 .5,C6 1,B5 1,A5 1,G5 2,'
  + 'G5 1.5,F5 .5,E5 1,D5 1,C5 1,D5 1,E5 1,C5 1,A5 .5,A5 .5,A5 .5,A5 .5,G5 1.5,F5 .5,E5 1,D5 1,C5 2';
const BARS = 'C C G C C C G C G C G G C C F C'.split(' ');
const BROKEN = { C: ['C3', 'G3'], F: ['F3', 'C4'], G: ['G3', 'D4'] };
// beats of the bar on which the accompaniment plays the chord's root and fifth
const PATTERN = [0, 2];
const LOOP_BEATS = (BARS.length + 2) * BAR_BEATS;
const SONG = [];
{
  let at = 0;
  for (const item of MELODY.split(',')) { const [n, d] = item.split(' '); SONG.push([at, hz(n), 0.08, 1.5, true]); at += +d; }
  BARS.forEach((chord, bar) => PATTERN.forEach((beat, k) => SONG.push([bar * BAR_BEATS + beat, hz(BROKEN[chord][k]), k ? 0.022 : 0.034, 1.7, false])));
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
      const [beat, f, g, len, lead] = SONG[songAt];
      const when = Math.max(0, beat * BEAT + songBase - ac.currentTime);
      bell(f, when, g, len, out);
      if (lead) blip(f, when, 0.012, out);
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
    sizeCanvas();
    if (live) { buildShapes(); applyScene(Math.max(0, scene), RM); }
  }, 180);
});

/* ---------- terminal intro ---------- */
const sleep = ms => new Promise(r => setTimeout(r, ms));
const SCRIPT = [
  ['cmd', 'npm install vianoce'],
  ['out', '  <span class="t-ok">+</span> <span class="t-k">pokoj</span>@24.12.0', 150],
  ['out', '  <span class="t-ok">+</span> <span class="t-k">rodina</span>@latest', 150],
  ['out', '  <span class="t-ok">+</span> <span class="t-k">medovniky</span>@3.0.0', 150],
  ['out', '  <span class="t-ok">+</span> <span class="t-k">sneh</span>@1.0.0 <span class="t-d">(ak počasie dovolí)</span>', 150],
  ['out', '  <span class="t-d">pridané 4 balíčky za 0,8 s</span>', 360],
  ['out', '', 120],
  ['cmd', 'npm run build'],
  ['out', '  <span class="t-ok">[ok]</span> stromček postavený', 240],
  ['out', '  <span class="t-ok">[ok]</span> svetielka zapojené na prvý pokus', 240],
  ['out', '  <span class="t-ok">[ok]</span> kapor: 0 chýb, 0 varovaní', 240],
  ['out', '  <span class="t-ok">[ok]</span> pracovné e-maily stlmené', 240],
  ['out', '', 120],
  ['cmd', 'deploy --komu "vám všetkým"'],
  ['bar'],
];
const CURSOR = '<span class="t-cur"></span>';
let runId = 0, started = false, state = 'intro';

async function intro() {
  const id = ++runId;
  let html = '';
  const paint = tail => { termBody.innerHTML = html + (tail || '') + CURSOR; termBody.scrollTop = termBody.scrollHeight; };
  paint('<span class="t-p">$ </span>');
  await sleep(500);
  for (const step of SCRIPT) {
    if (id !== runId) return;
    if (step[0] === 'cmd') {
      let typed = '';
      for (const ch of step[1]) {
        typed += ch === '<' ? '&lt;' : ch;
        paint('<span class="t-p">$ </span><span class="t-c">' + typed + '</span>');
        await sleep(22 + Math.random() * 38);
        if (id !== runId) return;
      }
      await sleep(260);
      html += '<span class="t-p">$ </span><span class="t-c">' + typed + '</span>\n';
    } else if (step[0] === 'out') {
      html += step[1] + '\n';
      paint();
      await sleep(step[2]);
    } else if (step[0] === 'bar') {
      const t0 = performance.now(), dur = 950;
      while (true) {
        const p = Math.min(1, (performance.now() - t0) / dur);
        const e = 1 - Math.pow(1 - p, 2.2);
        termBody.innerHTML = html + '  <span class="t-bar"><span style="width:' + (e * 100).toFixed(1) + '%"></span></span>' + Math.round(e * 100) + ' %';
        termBody.scrollTop = termBody.scrollHeight;
        if (p >= 1) break;
        await sleep(16);
        if (id !== runId) return;
      }
      await sleep(240);
    }
  }
  if (id !== runId) return;
  compile();
}

const fontsReady = (document.fonts && document.fonts.load)
  ? Promise.race([
      Promise.all([
        document.fonts.load('900 64px "Hanken Grotesk"', 'Veselé Vianoce'),
        document.fonts.load('700 16px "Pixelify Sans"', 'Level 2027'),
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
  const r = term.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for (let i = 0; i < N; i++) {
    mode[i] = 0; col[i] = C_SNOW;
    if (RM) continue;
    px[i] = r.left + Math.random() * r.width;
    py[i] = r.top + Math.random() * r.height;
    const a = Math.atan2(py[i] - cy, px[i] - cx) + (Math.random() - 0.5) * 0.9;
    const sp = 2 + Math.random() * 17;
    vx[i] = Math.cos(a) * sp; vy[i] = Math.sin(a) * sp;
  }
  term.classList.add('is-gone');
  if (!RM) { flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go'); }
  live = true;
  root.classList.remove('intro');
  await sleep(RM ? 0 : 720);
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
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cvs.width, cvs.height);
  term.classList.remove('is-gone');
  if (RM) { termBody.textContent = ''; compile(); } else intro();
}

document.getElementById('skip').addEventListener('click', compile);
document.getElementById('replay').addEventListener('click', start);
window.addEventListener('keydown', e => {
  if (state === 'intro' && (e.key === 'Escape' || e.key === 'Enter') && !e.target.closest('button,a')) compile();
});

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
sizeCanvas();
allocate();
requestAnimationFrame(frame);
start();
})();
