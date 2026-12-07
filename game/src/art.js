// Canvas painting for the Moon Museum: three rooms, one robot, three runaway exhibits.
import { W, SCENE_H, FLOOR_Y, PAL } from './config.js';

export function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function circ(g, x, y, r, fill) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); }

// Deterministic starfield so screenshots are stable frame to frame.
function stars(g, seed, n, x0, y0, x1, y1, t) {
  let s = seed;
  const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0);
    const tw = 0.55 + 0.45 * Math.sin(t * 1.7 + i * 1.37);
    g.globalAlpha = 0.35 + 0.6 * tw;
    circ(g, x, y, rnd() < 0.12 ? 2.1 : 1.2, '#dfe9ff');
  }
  g.globalAlpha = 1;
}

export function moon(g, x, y, r) {
  const glow = g.createRadialGradient(x, y, r * 0.4, x, y, r * 3.2);
  glow.addColorStop(0, 'rgba(246,236,215,0.35)');
  glow.addColorStop(1, 'rgba(246,236,215,0)');
  g.fillStyle = glow; g.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
  circ(g, x, y, r, '#f6ecd7');
  circ(g, x - r * 0.35, y - r * 0.2, r * 0.16, '#e3d3ae');
  circ(g, x + r * 0.3, y + r * 0.35, r * 0.12, '#e3d3ae');
  circ(g, x + r * 0.45, y - r * 0.4, r * 0.09, '#e3d3ae');
}

// Nameplate that always fits its case: shrink the font until the words fit the plate.
export function plate(g, cx, y, w, text) {
  g.save();
  rr(g, cx - w / 2, y, w, 20, 4);
  g.fillStyle = '#2a2140'; g.fill();
  g.strokeStyle = PAL.gold; g.lineWidth = 1.2; g.stroke();
  let size = 12;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  do { g.font = `600 ${size}px Georgia, serif`; size -= 0.5; } while (g.measureText(text).width > w - 10 && size > 6);
  g.fillStyle = PAL.goldSoft;
  g.fillText(text, cx, y + 10.5);
  g.restore();
}

export function drawCase(g, x, y, w, h, name) {
  g.save();
  // pedestal
  g.fillStyle = PAL.woodDark; g.fillRect(x - 4, y + h - 26, w + 8, 26);
  g.fillStyle = PAL.wood; g.fillRect(x - 4, y + h - 30, w + 8, 6);
  // glass box
  rr(g, x, y, w, h - 28, 6);
  g.fillStyle = PAL.glass; g.fill();
  g.strokeStyle = PAL.glassEdge; g.lineWidth = 2; g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(x + 10, y + h - 44); g.lineTo(x + w * 0.42, y + 10); g.stroke();
  plate(g, x + w / 2, y + h - 22, Math.min(w + 6, 150), name);
  g.restore();
}

// MOPPY the janitor robot: dome head, round body, one wheel, endless patience.
export function drawMoppy(g, x, y, t, opts = {}) {
  const bob = opts.walking ? Math.abs(Math.sin(t * 10)) * 3 : Math.sin(t * 2) * 1.2;
  const dir = opts.dir || 1;
  g.save();
  g.translate(x, y - bob);
  // shadow
  g.fillStyle = 'rgba(0,0,0,0.3)';
  g.beginPath(); g.ellipse(0, 4 + bob, 26, 6, 0, 0, Math.PI * 2); g.fill();
  // wheel
  circ(g, 0, -6, 9, '#39406e');
  circ(g, 0, -6, 4, PAL.gold);
  // body
  rr(g, -22, -58, 44, 46, 14);
  const bg = g.createLinearGradient(0, -58, 0, -12);
  bg.addColorStop(0, '#9fb4d8'); bg.addColorStop(1, '#5f74a8');
  g.fillStyle = bg; g.fill();
  g.strokeStyle = '#2c3757'; g.lineWidth = 2; g.stroke();
  // chest light + badge
  circ(g, 0, -38, 5, PAL.cyan);
  g.fillStyle = PAL.gold; g.fillRect(-14, -30, 10, 7);
  // arm (holds mop when carrying)
  g.strokeStyle = '#46557f'; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(dir * 20, -46); g.lineTo(dir * 30, -30); g.stroke();
  if (opts.hasMop) {
    g.strokeStyle = PAL.wood; g.lineWidth = 4;
    g.beginPath(); g.moveTo(dir * 30, -34); g.lineTo(dir * 38, -72); g.stroke();
    g.strokeStyle = '#cfd8ea'; g.lineWidth = 3;
    for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(dir * 38, -72); g.lineTo(dir * 38 + i * 3, -84); g.stroke(); }
  }
  // dome head
  g.beginPath(); g.arc(0, -58, 17, Math.PI, 0); g.closePath();
  g.fillStyle = 'rgba(190,225,255,0.5)'; g.fill();
  g.strokeStyle = '#2c3757'; g.lineWidth = 2; g.stroke();
  circ(g, dir * 5, -66, 5.5, '#ffffff');
  circ(g, dir * 6.5, -66, 2.6, PAL.ink);
  // antenna
  g.strokeStyle = '#46557f'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(0, -75); g.lineTo(0, -84); g.stroke();
  circ(g, 0, -86, 3, PAL.gold);
  g.restore();
}

export function drawOwl(g, x, y, t) {
  const blink = (t % 3.7) > 3.55;
  g.save(); g.translate(x, y);
  g.fillStyle = '#8a6a42';
  g.beginPath(); g.ellipse(0, 0, 17, 21, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#c9a86a';
  g.beginPath(); g.ellipse(0, 5, 11, 13, 0, 0, Math.PI * 2); g.fill();
  // ear tufts
  g.fillStyle = '#8a6a42';
  g.beginPath(); g.moveTo(-13, -14); g.lineTo(-9, -24); g.lineTo(-4, -15); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(13, -14); g.lineTo(9, -24); g.lineTo(4, -15); g.closePath(); g.fill();
  // spectacles + eyes
  g.strokeStyle = PAL.gold; g.lineWidth = 1.6;
  g.beginPath(); g.arc(-6, -8, 5.5, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(6, -8, 5.5, 0, Math.PI * 2); g.stroke();
  if (blink) { g.strokeStyle = PAL.ink; g.beginPath(); g.moveTo(-9, -8); g.lineTo(-3, -8); g.moveTo(3, -8); g.lineTo(9, -8); g.stroke(); }
  else { circ(g, -6, -8, 2.2, PAL.ink); circ(g, 6, -8, 2.2, PAL.ink); }
  g.fillStyle = PAL.gold;
  g.beginPath(); g.moveTo(-3, -2); g.lineTo(3, -2); g.lineTo(0, 2.5); g.closePath(); g.fill();
  g.restore();
}

export function drawMoth(g, x, y, t, scale = 1) {
  const flap = Math.sin(t * 22) * 0.55;
  g.save(); g.translate(x, y); g.scale(scale, scale);
  g.fillStyle = 'rgba(216,247,195,0.9)';
  for (const s of [-1, 1]) {
    g.save(); g.rotate(s * (0.5 + flap * 0.4));
    g.beginPath(); g.ellipse(s * 11, -3, 12, 6.5, s * 0.4, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(s * 9, 4, 9, 5, s * 0.7, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  g.fillStyle = '#7a8c5a';
  g.beginPath(); g.ellipse(0, 0, 4.5, 8, 0, 0, Math.PI * 2); g.fill();
  circ(g, 0, -8, 3.4, '#7a8c5a');
  g.strokeStyle = '#7a8c5a'; g.lineWidth = 1.4;
  g.beginPath(); g.moveTo(-2, -10); g.quadraticCurveTo(-7, -16, -10, -15); g.stroke();
  g.beginPath(); g.moveTo(2, -10); g.quadraticCurveTo(7, -16, 10, -15); g.stroke();
  // moon spot
  circ(g, 0, 1, 2.4, '#f6ecd7');
  g.restore();
}

export function drawTeapot(g, x, y, t, opts = {}) {
  g.save(); g.translate(x, y);
  const wob = Math.sin(t * 3.2) * 0.04;
  g.rotate(wob);
  // body
  g.fillStyle = '#e8b4c8';
  g.beginPath(); g.ellipse(0, 0, 21, 15, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#a86a84'; g.lineWidth = 1.6; g.stroke();
  // spout + handle
  g.strokeStyle = '#e8b4c8'; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(18, -4); g.quadraticCurveTo(28, -8, 30, -14); g.stroke();
  g.lineWidth = 4;
  g.beginPath(); g.arc(-21, -2, 8, Math.PI * 0.6, Math.PI * 1.5); g.stroke();
  // lid (or the sad open top)
  if (opts.hasLid) { g.fillStyle = '#d98fb0'; g.beginPath(); g.ellipse(0, -14, 10, 4, 0, Math.PI, 0); g.fill(); circ(g, 0, -18, 3, PAL.gold); }
  else { g.fillStyle = '#8a5a70'; g.beginPath(); g.ellipse(0, -13, 8, 2.6, 0, 0, Math.PI * 2); g.fill(); }
  // face
  circ(g, 6, -3, 1.8, PAL.ink);
  g.strokeStyle = PAL.ink; g.lineWidth = 1.4;
  g.beginPath(); g.arc(9, 2, 3.4, 0.15 * Math.PI, 0.75 * Math.PI); g.stroke();
  // steam + notes
  if (opts.singing) {
    g.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.7 + i / 3) % 1;
      g.globalAlpha = 0.7 * (1 - p);
      circ(g, 29 + Math.sin(p * 6 + i) * 3, -16 - p * 22, 2.5 + p * 3.5, '#ffffff');
    }
    g.globalAlpha = 1;
    g.fillStyle = PAL.pink; g.font = 'bold 15px Georgia, serif'; g.textAlign = 'center';
    const notes = ['♪', '♫', '♪'];
    notes.forEach((n, i) => {
      const p = (t * 0.5 + i / 3) % 1;
      g.globalAlpha = 1 - p * 0.6;
      g.fillText(n, 34 + Math.sin(p * 5 + i * 2) * 6, -24 - p * 30);
    });
    g.globalAlpha = 1;
  }
  g.restore();
}

export function drawComet(g, x, y, t, angle) {
  g.save(); g.translate(x, y); g.rotate(angle);
  const grad = g.createLinearGradient(0, 0, -64, 0);
  grad.addColorStop(0, 'rgba(183,200,255,0.95)');
  grad.addColorStop(1, 'rgba(183,200,255,0)');
  g.fillStyle = grad;
  g.beginPath(); g.moveTo(0, -5); g.lineTo(-64, 0); g.lineTo(0, 5); g.closePath(); g.fill();
  circ(g, 0, 0, 7, '#eef3ff');
  circ(g, -1, -1, 3, '#b7c8ff');
  g.restore();
}

function roomShell(g, t) {
  const grad = g.createLinearGradient(0, 0, 0, SCENE_H);
  grad.addColorStop(0, PAL.wallHi); grad.addColorStop(0.7, PAL.wall); grad.addColorStop(1, '#1c2450');
  g.fillStyle = grad; g.fillRect(0, 0, W, SCENE_H);
  // floorboards
  g.fillStyle = '#3a2c4e'; g.fillRect(0, FLOOR_Y - 6, W, SCENE_H - FLOOR_Y + 6);
  g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 1;
  for (let x = 0; x < W; x += 64) { g.beginPath(); g.moveTo(x, FLOOR_Y - 6); g.lineTo(x - 18, SCENE_H); g.stroke(); }
  g.fillStyle = 'rgba(255,217,138,0.08)'; g.fillRect(0, FLOOR_Y - 6, W, 3);
}

function door(g, x, label) {
  g.save();
  rr(g, x, 236, 66, 164, 8);
  g.fillStyle = '#4a3220'; g.fill();
  g.strokeStyle = PAL.gold; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#5d4028'; g.fillRect(x + 8, 248, 50, 60); g.fillRect(x + 8, 318, 50, 66);
  circ(g, x + 54, 322, 4, PAL.gold);
  plate(g, x + 33, 216, 92, label);
  g.restore();
}

export function paintHall(g, t, st) {
  roomShell(g, t);
  // arched moon window, center back
  g.save();
  g.beginPath(); g.moveTo(432, 210); g.lineTo(432, 90); g.arc(492, 90, 60, Math.PI, 0); g.lineTo(552, 210); g.closePath();
  g.fillStyle = '#0e1430'; g.fill();
  g.clip();
  stars(g, 7, 40, 432, 30, 552, 210, t);
  moon(g, 492, 92, 26);
  g.restore();
  g.strokeStyle = PAL.gold; g.lineWidth = 3;
  g.beginPath(); g.moveTo(432, 210); g.lineTo(432, 90); g.arc(492, 90, 60, Math.PI, 0); g.lineTo(552, 210); g.stroke();
  g.beginPath(); g.moveTo(492, 32); g.lineTo(492, 210); g.stroke();
  // chandelier
  g.strokeStyle = PAL.gold; g.lineWidth = 2;
  g.beginPath(); g.moveTo(492, 0); g.lineTo(492, 22); g.stroke();
  circ(g, 492, 30, 7, PAL.goldSoft);
  for (const dx of [-26, 0, 26]) circ(g, 492 + dx, 24 + Math.abs(dx) * 0.15, 3.5, '#fff3c9');
  // high shelf + crank
  g.fillStyle = PAL.wood; g.fillRect(428, 108, 128, 8);
  g.fillStyle = PAL.woodDark; g.fillRect(436, 116, 8, 14); g.fillRect(540, 116, 8, 14);
  if (!st.crankDown && !st.inv.includes('crank')) {
    g.strokeStyle = PAL.gold; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(492, 100); g.lineTo(492, 84); g.lineTo(506, 84); g.stroke();
    circ(g, 492, 100, 5, PAL.gold);
  } else if (st.crankDown && !st.inv.includes('crank')) {
    g.strokeStyle = PAL.gold; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(492, 396); g.lineTo(492, 384); g.lineTo(504, 384); g.stroke();
    circ(g, 492, 396, 5, PAL.gold);
  }
  // portrait of the founder
  rr(g, 392, 150, 64, 84, 4); g.fillStyle = '#241d3f'; g.fill(); g.strokeStyle = PAL.gold; g.lineWidth = 2.5; g.stroke();
  circ(g, 424, 182, 13, '#c9a86a');
  g.fillStyle = '#3a2c5e'; g.beginPath(); g.ellipse(424, 216, 17, 14, 0, Math.PI, 0); g.fill();
  plate(g, 424, 238, 84, 'FOUNDER');
  // wall clock
  circ(g, 560, 140, 20, '#efe3c8'); g.strokeStyle = PAL.gold; g.lineWidth = 2.5; g.beginPath(); g.arc(560, 140, 20, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = PAL.ink; g.lineWidth = 2;
  g.beginPath(); g.moveTo(560, 140); g.lineTo(560, 128); g.stroke();
  g.beginPath(); g.moveTo(560, 140); g.lineTo(569, 145); g.stroke();
}

export function paintHallFront(g, t, st) {
  door(g, 10, 'GREENHOUSE');
  door(g, 884, 'OBSERVATORY');
  // mop + bucket
  if (!st.inv.includes('mop')) {
    g.strokeStyle = PAL.wood; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(104, 398); g.lineTo(122, 306); g.stroke();
    g.strokeStyle = '#cfd8ea'; g.lineWidth = 3;
    for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(122, 306); g.lineTo(122 + i * 3.5, 292); g.stroke(); }
  }
  g.fillStyle = '#7a8fb0';
  g.beginPath(); g.moveTo(88, 376); g.lineTo(120, 376); g.lineTo(115, 400); g.lineTo(93, 400); g.closePath(); g.fill();
  g.fillStyle = 'rgba(160,210,255,0.6)'; g.fillRect(90, 376, 28, 4);
  // owl perch
  g.strokeStyle = PAL.wood; g.lineWidth = 5;
  g.beginPath(); g.moveTo(176, 400); g.lineTo(176, 222); g.stroke();
  g.beginPath(); g.moveTo(152, 222); g.lineTo(202, 222); g.stroke();
  drawOwl(g, 176, 198, t);
  plate(g, 176, 404, 110, 'PROF. HOOT');
  // moth case
  drawCase(g, 248, 208, 128, 172, 'MOON-MOTH');
  if (st.mothHome) drawMoth(g, 312, 268, t, 1.25);
  else { g.fillStyle = 'rgba(246,236,215,0.5)'; g.font = 'italic 12px Georgia, serif'; g.textAlign = 'center'; g.fillText('(empty)', 312, 280); }
  // teapot case
  drawCase(g, 584, 208, 128, 172, 'SINGING TEAPOT');
  if (st.teapotHome) drawTeapot(g, 648, 292, t, { hasLid: true, singing: true });
  else { g.fillStyle = 'rgba(246,236,215,0.5)'; g.font = 'italic 12px Georgia, serif'; g.textAlign = 'center'; g.fillText('(empty)', 648, 280); }
  // globe
  circ(g, 717, 362, 17, '#3f7fbf');
  g.strokeStyle = PAL.leaf; g.lineWidth = 3;
  g.beginPath(); g.arc(712, 358, 9, 0.4, 2.2); g.stroke();
  g.fillStyle = PAL.woodDark; g.fillRect(712, 378, 10, 16);
  // tea trolley
  g.fillStyle = PAL.wood; g.fillRect(752, 336, 120, 8);
  g.fillRect(758, 344, 6, 40); g.fillRect(860, 344, 6, 40);
  circ(g, 761, 390, 6, PAL.ink); circ(g, 863, 390, 6, PAL.ink);
  g.fillStyle = '#efe3c8'; g.fillRect(752, 330, 120, 6);
  if (!st.teapotHome) drawTeapot(g, 800, 314, t, { hasLid: false, singing: true });
  if (!st.inv.includes('sugar') && !st.sugarPlaced) {
    g.fillStyle = '#ffffff'; g.fillRect(758, 320, 11, 10);
    g.strokeStyle = '#c9d4e8'; g.strokeRect(758, 320, 11, 10);
  }
  // jar shelf
  g.fillStyle = PAL.wood; g.fillRect(876, 176, 70, 7);
  if (!st.inv.includes('jar') && !st.inv.includes('mothJar') && !st.mothHome) {
    rr(g, 900, 140, 22, 36, 4); g.fillStyle = PAL.glass; g.fill(); g.strokeStyle = PAL.glassEdge; g.lineWidth = 1.6; g.stroke();
    g.fillStyle = PAL.gold; g.fillRect(898, 134, 26, 7);
  }
}

export function paintGreenhouse(g, t, st, dyn) {
  const grad = g.createLinearGradient(0, 0, 0, SCENE_H);
  grad.addColorStop(0, '#0e2a3a'); grad.addColorStop(1, '#123524');
  g.fillStyle = grad; g.fillRect(0, 0, W, SCENE_H);
  stars(g, 21, 70, 0, 0, W, 260, t);
  moon(g, 838, 74, 30);
  // glass dome ribs
  g.strokeStyle = 'rgba(190,225,255,0.35)'; g.lineWidth = 3;
  for (const cx of [120, 320, 520, 720]) { g.beginPath(); g.arc(cx + 100, 430, 300, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
  g.beginPath(); g.arc(480, 436, 470, Math.PI, Math.PI * 2); g.stroke();
  // soil floor
  g.fillStyle = '#2c2417'; g.fillRect(0, FLOOR_Y - 6, W, SCENE_H - FLOOR_Y + 6);
  g.fillStyle = 'rgba(120,200,120,0.15)'; g.fillRect(0, FLOOR_Y - 6, W, 3);
  door(g, 10, 'GRAND HALL');
  // plants: left pot with lid saucer
  g.fillStyle = '#a0522d';
  g.beginPath(); g.moveTo(118, 356); g.lineTo(182, 356); g.lineTo(172, 400); g.lineTo(128, 400); g.closePath(); g.fill();
  g.strokeStyle = PAL.leafDark; g.lineWidth = 4; g.lineCap = 'round';
  for (const a of [-0.7, -0.3, 0.1, 0.5]) { g.beginPath(); g.moveTo(150, 356); g.quadraticCurveTo(150 + a * 60, 316, 150 + a * 90, 296 + Math.abs(a) * 22); g.stroke(); }
  g.fillStyle = PAL.leaf;
  for (const [lx, ly] of [[112, 308], [140, 292], [176, 300], [196, 318]]) { g.beginPath(); g.ellipse(lx, ly, 13, 6, lx * 0.02, 0, Math.PI * 2); g.fill(); }
  if (!st.inv.includes('lid') && !st.teapotHome) {
    g.fillStyle = '#d98fb0'; g.beginPath(); g.ellipse(150, 352, 15, 5, 0, Math.PI, 0); g.fill();
    circ(g, 150, 346, 3.4, PAL.gold);
  }
  // watering can
  g.fillStyle = '#7a8fb0'; rr(g, 306, 362, 34, 30, 5); g.fill();
  g.strokeStyle = '#7a8fb0'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(340, 370); g.lineTo(356, 358); g.stroke();
  // moonflower lamp (center)
  g.strokeStyle = PAL.leafDark; g.lineWidth = 5;
  g.beginPath(); g.moveTo(470, 400); g.quadraticCurveTo(462, 300, 470, 222); g.stroke();
  const glow = g.createRadialGradient(470, 206, 6, 470, 206, 90);
  glow.addColorStop(0, 'rgba(246,236,215,0.5)'); glow.addColorStop(1, 'rgba(246,236,215,0)');
  g.fillStyle = glow; g.fillRect(380, 116, 180, 180);
  g.fillStyle = '#f6ecd7';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.sin(t * 0.8) * 0.05;
    g.beginPath(); g.ellipse(470 + Math.cos(a) * 15, 206 + Math.sin(a) * 15, 13, 7, a, 0, Math.PI * 2); g.fill();
  }
  circ(g, 470, 206, 9, PAL.goldSoft);
  // big fern
  g.strokeStyle = PAL.leaf; g.lineWidth = 3.4;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.32;
    g.beginPath(); g.moveTo(600, 398);
    g.quadraticCurveTo(600 + Math.cos(a) * 44, 398 + Math.sin(a) * 60, 600 + Math.cos(a) * 78, 398 + Math.sin(a) * 96 + 22);
    g.stroke();
  }
  g.fillStyle = '#a0522d'; g.fillRect(578, 386, 44, 16);
  // snail on a leaf
  g.fillStyle = PAL.leaf; g.beginPath(); g.ellipse(668, 262, 30, 9, -0.2, 0, Math.PI * 2); g.fill();
  circ(g, 664, 254, 8, '#d98fb0'); circ(g, 664, 254, 4, '#a86a84');
  g.fillStyle = '#c9d4a8'; g.beginPath(); g.ellipse(678, 258, 10, 4, 0, 0, Math.PI * 2); g.fill();
  // windowsill (right) + sugar
  g.fillStyle = PAL.wood; g.fillRect(696, 300, 188, 10);
  g.fillStyle = PAL.woodDark; g.fillRect(706, 310, 8, 26); g.fillRect(864, 310, 8, 26);
  rr(g, 712, 196, 156, 104, 6); g.fillStyle = 'rgba(14,20,48,0.55)'; g.fill();
  g.strokeStyle = PAL.glassEdge; g.lineWidth = 2; g.stroke();
  g.beginPath(); g.moveTo(790, 196); g.lineTo(790, 300); g.stroke();
  if (st.sugarPlaced && !st.mothCaught) { g.fillStyle = '#ffffff'; g.fillRect(784, 290, 12, 10); }
  // the moth herself
  if (!st.mothCaught && !st.mothHome) drawMoth(g, dyn.moth.x, dyn.moth.y, t, 1.35);
  plate(g, 480, 404, 150, 'GREENHOUSE DOME');
}

export function paintObservatory(g, t, st, dyn) {
  const grad = g.createLinearGradient(0, 0, 0, SCENE_H);
  grad.addColorStop(0, '#141b3d'); grad.addColorStop(1, '#1c2450');
  g.fillStyle = grad; g.fillRect(0, 0, W, SCENE_H);
  // dome opening: stars + moon when the shutter is open
  g.save();
  g.beginPath(); g.rect(380, 8, 200, 120); g.clip();
  g.fillStyle = '#0a0f28'; g.fillRect(380, 8, 200, 120);
  stars(g, 33, 46, 380, 8, 580, 128, t);
  moon(g, 520, 58, 22);
  g.restore();
  // shutter panels slide apart with dyn.shutter (0 closed, 1 open)
  const slide = dyn.shutter * 96;
  g.fillStyle = '#39406e';
  g.fillRect(380 - slide, 8, 100, 120);
  g.fillRect(480 + slide, 8, 100, 120);
  g.strokeStyle = PAL.gold; g.lineWidth = 2;
  g.strokeRect(380 - slide, 8, 100, 120); g.strokeRect(480 + slide, 8, 100, 120);
  g.strokeStyle = 'rgba(190,225,255,0.4)'; g.lineWidth = 3;
  g.beginPath(); g.arc(480, 436, 470, Math.PI, Math.PI * 2); g.stroke();
  // floor
  g.fillStyle = '#2a2140'; g.fillRect(0, FLOOR_Y - 6, W, SCENE_H - FLOOR_Y + 6);
  g.fillStyle = 'rgba(183,200,255,0.1)'; g.fillRect(0, FLOOR_Y - 6, W, 3);
  door(g, 884, 'GRAND HALL');
  // star chart
  rr(g, 180, 140, 92, 72, 4); g.fillStyle = '#efe3c8'; g.fill(); g.strokeStyle = PAL.wood; g.lineWidth = 2.5; g.stroke();
  stars(g, 55, 16, 188, 148, 264, 204, t);
  g.strokeStyle = '#8a6a42'; g.lineWidth = 1.2;
  g.beginPath(); g.moveTo(198, 196); g.lineTo(220, 172); g.lineTo(242, 184); g.lineTo(256, 160); g.stroke();
  // chalkboard
  rr(g, 770, 150, 102, 80, 4); g.fillStyle = '#1e3328'; g.fill(); g.strokeStyle = PAL.wood; g.lineWidth = 2.5; g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.font = '11px Georgia, serif'; g.textAlign = 'left';
  g.fillText('comet: DO NOT', 780, 172);
  g.fillText('let out again!', 780, 188);
  g.fillText('— mgmt', 780, 208);
  // winch
  g.fillStyle = PAL.woodDark; g.fillRect(108, 320, 44, 80);
  circ(g, 130, 306, 17, '#39406e');
  g.strokeStyle = PAL.gold; g.lineWidth = 2; g.beginPath(); g.arc(130, 306, 17, 0, Math.PI * 2); g.stroke();
  if (st.crankOn) {
    g.strokeStyle = PAL.gold; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(130, 306); g.lineTo(130, 290); g.lineTo(142, 290); g.stroke();
  }
  plate(g, 130, 404, 110, 'DOME WINCH');
  // telescope
  g.save(); g.translate(330, 300); g.rotate(-0.62);
  rr(g, -16, -150, 32, 150, 10);
  const tg = g.createLinearGradient(-16, 0, 16, 0);
  tg.addColorStop(0, '#8a6a42'); tg.addColorStop(0.5, '#d8b878'); tg.addColorStop(1, '#8a6a42');
  g.fillStyle = tg; g.fill();
  g.fillStyle = '#39406e'; g.fillRect(-18, -156, 36, 12);
  g.restore();
  g.strokeStyle = '#46557f'; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(330, 312); g.lineTo(296, 400); g.stroke();
  g.beginPath(); g.moveTo(330, 312); g.lineTo(364, 400); g.stroke();
  circ(g, 330, 306, 9, PAL.gold);
  // orrery
  g.strokeStyle = 'rgba(242,193,78,0.6)'; g.lineWidth = 1.4;
  for (const r of [14, 24, 34]) { g.beginPath(); g.ellipse(575, 348, r, r * 0.4, 0, 0, Math.PI * 2); g.stroke(); }
  circ(g, 575, 348, 6, PAL.goldSoft);
  circ(g, 575 + 24 * Math.cos(t * 0.7), 348 + 9.6 * Math.sin(t * 0.7), 3.4, PAL.cyan);
  circ(g, 575 + 34 * Math.cos(t * 0.45 + 2), 348 + 13.6 * Math.sin(t * 0.45 + 2), 4, PAL.pink);
  g.fillStyle = PAL.woodDark; g.fillRect(569, 356, 12, 44);
  // comet case
  drawCase(g, 640, 208, 128, 172, 'COMET IN A JAR');
  if (st.cometHome) drawComet(g, 704, 272, t, Math.PI + Math.sin(t * 1.3) * 0.2);
  else { g.fillStyle = 'rgba(246,236,215,0.5)'; g.font = 'italic 12px Georgia, serif'; g.textAlign = 'center'; g.fillText('(empty)', 704, 280); }
  // ice bucket
  if (!st.inv.includes('bucket') && !st.inv.includes('cometBucket') && !st.cometHome) {
    g.fillStyle = '#b7c8ff';
    g.beginPath(); g.moveTo(804, 356); g.lineTo(846, 356); g.lineTo(840, 398); g.lineTo(810, 398); g.closePath(); g.fill();
    g.strokeStyle = '#7a8fb0'; g.lineWidth = 2; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(806, 352, 38, 6);
  }
  // the comet, loose in the dome
  if (!st.cometCaught && !st.cometHome) drawComet(g, dyn.comet.x, dyn.comet.y, t, dyn.comet.angle);
  plate(g, 480, 404, 130, 'OBSERVATORY');
}

export function paintTitle(g, t) {
  const grad = g.createLinearGradient(0, 0, 0, SCENE_H);
  grad.addColorStop(0, '#0a0f28'); grad.addColorStop(1, '#26305e');
  g.fillStyle = grad; g.fillRect(0, 0, W, SCENE_H);
  stars(g, 99, 130, 0, 0, W, 330, t);
  moon(g, 480, 108, 54);
  // museum silhouette
  g.fillStyle = '#131a3a';
  g.fillRect(180, 300, 600, 136);
  g.beginPath(); g.arc(480, 300, 150, Math.PI, 0); g.fill();
  g.fillRect(462, 128, 36, 30);
  for (let i = 0; i < 9; i++) {
    const wx = 216 + i * 66;
    g.fillStyle = i % 3 === 1 ? 'rgba(255,217,138,0.25)' : PAL.goldSoft;
    g.fillRect(wx, 340, 26, 40);
  }
  g.fillStyle = '#0b0e1a'; g.fillRect(0, 424, W, 12);
  drawMoppy(g, 480, 424, t, { hasMop: true });
  drawMoth(g, 610 + Math.sin(t * 0.9) * 26, 180 + Math.cos(t * 1.3) * 14, t, 1.5);
  drawTeapot(g, 340, 404, t, { hasLid: true, singing: true });
  drawComet(g, 250 + Math.sin(t * 0.6) * 40, 120 + Math.cos(t * 0.8) * 16, t, Math.PI * 0.9);
  g.textAlign = 'center';
  g.fillStyle = PAL.goldSoft;
  g.font = 'bold 54px Georgia, serif';
  g.fillText('MOPPY', 480, 206);
  g.font = 'italic 21px Georgia, serif';
  g.fillStyle = PAL.cream;
  g.fillText('Night Janitor of the Moon Museum', 480, 236);
}

export function paintEnding(g, t) {
  const grad = g.createLinearGradient(0, 0, 0, SCENE_H);
  grad.addColorStop(0, '#7fb2e8'); grad.addColorStop(0.55, '#f2c98a'); grad.addColorStop(1, '#f6ecd7');
  g.fillStyle = grad; g.fillRect(0, 0, W, SCENE_H);
  circ(g, 480, 150, 40, '#fff3c9');
  const glow = g.createRadialGradient(480, 150, 20, 480, 150, 220);
  glow.addColorStop(0, 'rgba(255,243,201,0.6)'); glow.addColorStop(1, 'rgba(255,243,201,0)');
  g.fillStyle = glow; g.fillRect(260, 0, 440, 380);
  g.fillStyle = '#3a2c5e';
  g.fillRect(180, 300, 600, 136);
  g.beginPath(); g.arc(480, 300, 150, Math.PI, 0); g.fill();
  for (let i = 0; i < 9; i++) { g.fillStyle = '#f6ecd7'; g.fillRect(216 + i * 66, 340, 26, 40); }
  drawMoppy(g, 480, 424, t, { hasMop: true });
  // the employee-of-the-night rosette
  circ(g, 480, 372, 10, PAL.red);
  circ(g, 480, 372, 6, PAL.goldSoft);
  drawMoth(g, 360, 360 + Math.sin(t * 2) * 5, t, 1.2);
  drawTeapot(g, 600, 398, t, { hasLid: true, singing: true });
  drawComet(g, 640, 150, t, Math.PI);
  g.textAlign = 'center';
  rr(g, 215, 222, 530, 92, 12);
  g.fillStyle = 'rgba(246,236,215,0.92)'; g.fill();
  g.strokeStyle = PAL.gold; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#2a2140';
  g.font = 'bold 34px Georgia, serif';
  g.fillText('SHIFT COMPLETE', 480, 256);
  g.font = 'italic 16px Georgia, serif';
  g.fillText('All three exhibits home before sunrise. Employee of the Night: MOPPY.', 480, 284);
}
