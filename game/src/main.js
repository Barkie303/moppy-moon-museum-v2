// MOPPY engine: canvas, clicks, walks, talk, pockets. The museum itself lives in world.js.
import { W, H, SCENE_H, PANEL_Y, INV_Y, FLOOR_Y, PAL, SPEAKERS, ITEMS } from './config.js';
import { paintHall, paintHallFront, paintGreenhouse, paintObservatory, paintTitle, paintEnding, drawMoppy, rr } from './art.js';
import { createState, ROOMS, INTRO, hintFor, restoredCount } from './world.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const FAST = params.get('fast') === '1';

let st = createState();
let mode = 'title'; // title | play | ending
let moppy = { x: 480, dir: 1, target: null, pending: null, walking: false };
let hover = null;
let focusIdx = -1;
let mouse = { x: -99, y: -99 };
let dlg = { queue: [], current: null, shown: 0, timer: 0 };
let pendingWin = false;
let shutterT = 0;
let view = { scale: 1, ox: 0, oy: 0 };

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  view.scale = Math.min(canvas.width / W, canvas.height / H);
  view.ox = (canvas.width - W * view.scale) / 2;
  view.oy = (canvas.height - H * view.scale) / 2;
}
addEventListener('resize', resize);
resize();

function toGame(ev) {
  const r = canvas.getBoundingClientRect();
  const px = (ev.clientX - r.left) * (canvas.width / r.width);
  const py = (ev.clientY - r.top) * (canvas.height / r.height);
  return { x: (px - view.ox) / view.scale, y: (py - view.oy) / view.scale };
}

function dynAt(t) {
  const moth = st.sugarPlaced && !st.mothCaught
    ? { x: 790 + Math.sin(t * 3) * 3, y: 280 + Math.cos(t * 4) * 2 }
    : { x: 470 + Math.sin(t * 0.9) * 72, y: 196 + Math.cos(t * 1.7) * 34 };
  let comet;
  if (st.shutterOpen) comet = { x: 480, y: 96 + Math.sin(t * 1.4) * 3, angle: -0.76 };
  else {
    const a = t * 1.6;
    comet = { x: 480 + Math.cos(a) * 95, y: 170 + Math.sin(a) * 48, angle: Math.atan2(Math.cos(a) * 48, -Math.sin(a) * 95) };
  }
  return { moth, comet, shutter: shutterT };
}

function visibleHotspots() {
  return ROOMS[st.room].hotspots.filter((h) => !h.visible || h.visible(st));
}
function rectOf(h, dyn) { return h.rectFn ? h.rectFn(st, dyn) : h.rect; }
function hotspotAt(x, y, dyn) {
  const list = visibleHotspots();
  for (let i = list.length - 1; i >= 0; i--) {
    const r = rectOf(list[i], dyn);
    if (x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]) return list[i];
  }
  return null;
}

function sayLines(lines) {
  dlg.queue.push(...lines);
  if (!dlg.current) nextLine();
}
function nextLine() {
  dlg.current = dlg.queue.shift() || null;
  dlg.shown = 0;
  if (dlg.current) statusEl.textContent = dlg.current.text;
  else if (pendingWin) finishShift();
}
function advanceDialogue() {
  if (!dlg.current) return false;
  if (dlg.shown < dlg.current.text.length) dlg.shown = dlg.current.text.length;
  else nextLine();
  return true;
}

function applyResult(res) {
  if (!res) return;
  if (res.sfx && sfx[res.sfx]) sfx[res.sfx]();
  if (res.set) Object.assign(st, res.set);
  if (res.take) {
    st.inv = st.inv.filter((i) => i !== res.take);
    if (st.selected === res.take) st.selected = null;
  }
  if (res.give && !st.inv.includes(res.give)) st.inv.push(res.give);
  if (res.goto) {
    st.room = res.goto;
    moppy.x = res.goto === 'hall' ? (moppy.x < 480 ? 120 : 840) : 120;
    moppy.target = null; moppy.pending = null; moppy.walking = false;
    focusIdx = -1;
    statusEl.textContent = ROOMS[st.room].name;
  }
  if (res.say) sayLines(res.say);
  if (res.win) pendingWin = true;
}

function finishShift() {
  pendingWin = false;
  st.ended = true;
  st.finishedIn = Math.max(1, Math.round((performance.now() - st.startedAt) / 1000));
  mode = 'ending';
  sfx.fanfare();
  statusEl.textContent = 'Shift complete. All three exhibits home.';
}

function interact(h) {
  if (st.selected && !st.inv.includes(st.selected)) st.selected = null;
  if (st.selected && !h.door) {
    const item = st.selected;
    const res = h.use ? h.use(item, st) : null;
    if (res) { applyResult(res); st.selected = null; return; }
    sfx.error();
    sayLines([{ who: 'MOPPY', text: `Using the ${ITEMS[item].label.toLowerCase()} on that does nothing. The museum remains unimpressed.` }]);
    return;
  }
  applyResult(h.act ? h.act(st) : null);
}

function goInteract(h) {
  const wx = h.walk ? h.walk[0] : moppy.x;
  if (FAST || Math.abs(wx - moppy.x) < 6) { moppy.x = wx; interact(h); return; }
  moppy.target = wx;
  moppy.pending = h;
  moppy.walking = true;
  moppy.dir = wx >= moppy.x ? 1 : -1;
}

function startGame() {
  st = createState();
  st.startedAt = performance.now();
  mode = 'play';
  moppy = { x: 480, dir: 1, target: null, pending: null, walking: false };
  dlg = { queue: [], current: null, shown: 0, timer: 0 };
  pendingWin = false;
  shutterT = 0;
  sayLines(INTRO);
  sfx.unlock(); sfx.click();
}

const START_BTN = [380, 300, 200, 52];
const AGAIN_BTN = [380, 326, 200, 52];
const HINT_BTN = [756, 492, 88, 44];
const SOUND_BTN = [852, 492, 96, 44];
const inRect = (x, y, r) => x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3];

function invSlotAt(x, y) {
  for (let i = 0; i < st.inv.length; i++) {
    if (inRect(x, y, [12 + i * 52, 492, 44, 44])) return st.inv[i];
  }
  return null;
}

function onClick(x, y) {
  sfx.unlock();
  if (mode === 'title') { if (inRect(x, y, START_BTN)) startGame(); return; }
  if (mode === 'ending') { if (inRect(x, y, AGAIN_BTN)) startGame(); return; }
  st.clicks++;
  if (dlg.current) { advanceDialogue(); return; }
  if (inRect(x, y, HINT_BTN)) { sfx.hoot(); sayLines(hintFor(st)); return; }
  if (inRect(x, y, SOUND_BTN)) { sfx.toggleMute(); sfx.click(); return; }
  const item = invSlotAt(x, y);
  if (item) {
    if (st.selected === item) { sayLines([{ who: 'MOPPY', text: ITEMS[item].blurb }]); }
    else { st.selected = item; sfx.click(); }
    return;
  }
  if (y >= PANEL_Y) return;
  const dyn = dynAt(performance.now() / 1000);
  const h = hotspotAt(x, y, dyn);
  if (h) { goInteract(h); return; }
  // clicked the floor: walk there
  st.selected = null;
  const wx = Math.max(36, Math.min(924, x));
  if (FAST) { moppy.x = wx; return; }
  moppy.target = wx; moppy.pending = null; moppy.walking = true;
  moppy.dir = wx >= moppy.x ? 1 : -1;
}

canvas.addEventListener('pointermove', (ev) => { mouse = toGame(ev); });
canvas.addEventListener('pointerdown', (ev) => { const p = toGame(ev); mouse = p; onClick(p.x, p.y); });

addEventListener('keydown', (ev) => {
  sfx.unlock();
  if (mode === 'title' && (ev.key === 'Enter' || ev.key === ' ')) { startGame(); return; }
  if (mode === 'ending' && (ev.key === 'Enter' || ev.key === ' ')) { startGame(); return; }
  if (mode !== 'play') return;
  if (dlg.current && (ev.key === ' ' || ev.key === 'Enter')) { advanceDialogue(); ev.preventDefault(); return; }
  const list = visibleHotspots();
  if (ev.key === 'Tab') {
    focusIdx = ((focusIdx + (ev.shiftKey ? -1 : 1)) % list.length + list.length) % list.length;
    ev.preventDefault();
  } else if (ev.key === 'Enter' && focusIdx >= 0 && list[focusIdx]) goInteract(list[focusIdx]);
  else if (ev.key === 'Escape') st.selected = null;
  else if (ev.key === 'h' || ev.key === 'H') { sfx.hoot(); sayLines(hintFor(st)); }
  else if (ev.key === 'm' || ev.key === 'M') sfx.toggleMute();
  else if (/^[1-8]$/.test(ev.key)) {
    const it = st.inv[Number(ev.key) - 1];
    if (it) st.selected = st.selected === it ? null : it;
  }
});

function drawItemIcon(g, id, cx, cy) {
  g.save(); g.translate(cx, cy);
  if (id === 'mop') {
    g.strokeStyle = PAL.wood; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-6, 12); g.lineTo(6, -8); g.stroke();
    g.strokeStyle = '#cfd8ea'; g.lineWidth = 2;
    for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(6, -8); g.lineTo(6 + i * 2.4, -16); g.stroke(); }
  } else if (id === 'jar' || id === 'mothJar') {
    rr(g, -8, -10, 16, 22, 3); g.fillStyle = PAL.glass; g.fill(); g.strokeStyle = PAL.glassEdge; g.lineWidth = 1.6; g.stroke();
    g.fillStyle = PAL.gold; g.fillRect(-9, -14, 18, 5);
    if (id === 'mothJar') { g.fillStyle = '#d8f7c3'; g.beginPath(); g.ellipse(-3, 2, 5, 3, -0.5, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(3, 2, 5, 3, 0.5, 0, Math.PI * 2); g.fill(); }
  } else if (id === 'sugar') {
    g.fillStyle = '#ffffff'; g.fillRect(-7, -7, 14, 14); g.strokeStyle = '#c9d4e8'; g.strokeRect(-7, -7, 14, 14);
  } else if (id === 'crank') {
    g.strokeStyle = PAL.gold; g.lineWidth = 3.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-6, 10); g.lineTo(-6, -6); g.lineTo(8, -6); g.stroke();
    g.beginPath(); g.arc(-6, 10, 3.4, 0, Math.PI * 2); g.fillStyle = PAL.gold; g.fill();
  } else if (id === 'lid') {
    g.fillStyle = '#d98fb0'; g.beginPath(); g.ellipse(0, 4, 12, 6, 0, Math.PI, 0); g.fill();
    g.beginPath(); g.arc(0, -4, 3.4, 0, Math.PI * 2); g.fillStyle = PAL.gold; g.fill();
  } else if (id === 'bucket' || id === 'cometBucket') {
    g.fillStyle = '#b7c8ff';
    g.beginPath(); g.moveTo(-11, -6); g.lineTo(11, -6); g.lineTo(8, 12); g.lineTo(-8, 12); g.closePath(); g.fill();
    g.strokeStyle = '#7a8fb0'; g.lineWidth = 1.6; g.stroke();
    if (id === 'cometBucket') { g.fillStyle = '#eef3ff'; g.beginPath(); g.arc(0, -8, 4, 0, Math.PI * 2); g.fill(); }
    else { g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(-11, -9, 22, 4); }
  }
  g.restore();
}

function wrapText(text, maxWidth, font) {
  g.font = font;
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (g.measureText(test).width > maxWidth && line) { lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function drawPanel(t) {
  g.fillStyle = '#0e1226'; g.fillRect(0, PANEL_Y, W, H - PANEL_Y);
  g.fillStyle = PAL.gold; g.fillRect(0, PANEL_Y, W, 2);
  // hover / focus label line (fixed strip: labels can never collide with the scene)
  g.textAlign = 'left'; g.textBaseline = 'middle';
  g.font = '600 13px Georgia, serif';
  let label = '';
  const focusH = focusIdx >= 0 ? visibleHotspots()[focusIdx] : null;
  const target = hover || focusH;
  if (mode === 'play' && target) {
    label = st.selected ? `Use ${ITEMS[st.selected].label} on ${target.label}` : target.label;
  } else if (mode === 'play' && st.selected) label = `${ITEMS[st.selected].label} — click something to use it on`;
  if (label) { g.fillStyle = PAL.goldSoft; g.fillText(label, 14, PANEL_Y + 11); }
  // room name, right side
  g.textAlign = 'right';
  g.fillStyle = 'rgba(246,236,215,0.65)';
  g.fillText(mode === 'play' ? ROOMS[st.room].name : '', W - 14, PANEL_Y + 11);
  // dialogue
  if (dlg.current) {
    const sp = SPEAKERS[dlg.current.who] || SPEAKERS.NARR;
    const shownText = dlg.current.text.slice(0, Math.floor(dlg.shown));
    g.textAlign = 'left';
    let x = 14;
    if (sp.name) {
      g.font = 'bold 13px Georgia, serif'; g.fillStyle = sp.color;
      g.fillText(sp.name + ':', x, PANEL_Y + 31);
      x += g.measureText(sp.name + ':').width + 8;
    }
    g.font = '14px Georgia, serif'; g.fillStyle = PAL.cream;
    const lines = wrapText(shownText, W - x - 30, '14px Georgia, serif');
    lines.forEach((ln, i) => g.fillText(ln, x, PANEL_Y + 31 + i * 16));
    if (dlg.shown >= dlg.current.text.length) {
      g.fillStyle = PAL.goldSoft; g.font = '12px Georgia, serif'; g.textAlign = 'right';
      g.fillText('▸ click', W - 14, PANEL_Y + 31);
    }
  } else if (mode === 'play') {
    g.font = 'italic 13px Georgia, serif'; g.fillStyle = 'rgba(246,236,215,0.55)'; g.textAlign = 'left';
    g.fillText('Click a hotspot to explore. Tab + Enter works too. H asks Professor Hoot.', 14, PANEL_Y + 31);
  }
  // inventory strip
  g.fillStyle = '#121836'; g.fillRect(0, INV_Y, W, H - INV_Y);
  g.fillStyle = 'rgba(242,193,78,0.5)'; g.fillRect(0, INV_Y, W, 1.5);
  st.inv.forEach((id, i) => {
    const x = 12 + i * 52, y = 492;
    rr(g, x, y, 44, 44, 7);
    g.fillStyle = st.selected === id ? '#2c3a6e' : '#1a2148'; g.fill();
    g.strokeStyle = st.selected === id ? PAL.gold : 'rgba(190,225,255,0.35)';
    g.lineWidth = st.selected === id ? 2.4 : 1.2; g.stroke();
    drawItemIcon(g, id, x + 22, y + 22);
    g.fillStyle = 'rgba(246,236,215,0.6)'; g.font = '10px Georgia, serif'; g.textAlign = 'center';
    g.fillText(String(i + 1), x + 22, y + 40);
  });
  if (st.inv.length === 0) {
    g.font = 'italic 12px Georgia, serif'; g.fillStyle = 'rgba(246,236,215,0.45)'; g.textAlign = 'left';
    g.fillText('Pockets: empty. A janitor without a mop is just a robot with dreams.', 14, 514);
  }
  // exhibits counter + buttons
  g.textAlign = 'left'; g.font = '600 14px Georgia, serif'; g.fillStyle = PAL.cream;
  g.fillText(`Exhibits home: ${restoredCount(st)} / 3`, 560, 514);
  for (const [r, txt] of [[HINT_BTN, 'Hint (H)'], [SOUND_BTN, sfx.muted ? 'Sound: Off' : 'Sound: On']]) {
    rr(g, r[0], r[1], r[2], r[3], 8);
    g.fillStyle = '#1a2148'; g.fill();
    g.strokeStyle = 'rgba(190,225,255,0.4)'; g.lineWidth = 1.2; g.stroke();
    g.fillStyle = PAL.cream; g.font = '600 13px Georgia, serif'; g.textAlign = 'center';
    g.fillText(txt, r[0] + r[2] / 2, r[1] + r[3] / 2 + 1);
  }
}

function drawButton(r, text) {
  rr(g, r[0], r[1], r[2], r[3], 10);
  g.fillStyle = PAL.gold; g.fill();
  g.strokeStyle = '#a87c1e'; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#2a2140'; g.font = 'bold 18px Georgia, serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, r[0] + r[2] / 2, r[1] + r[3] / 2 + 1);
}

function fmtTime(sec) {
  const m = Math.floor(sec / 60), s = sec % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

function render(t) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = PAL.deep; g.fillRect(0, 0, canvas.width, canvas.height);
  g.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  const dyn = dynAt(t);
  if (mode === 'title') {
    paintTitle(g, t);
    drawButton(START_BTN, 'Start the shift');
    g.font = '13px Georgia, serif'; g.fillStyle = 'rgba(246,236,215,0.8)'; g.textAlign = 'center';
    g.fillText('Click hotspots · pick up items · use items on exhibits · bring all three home before sunrise', 480, 372);
    g.fillText('Keyboard: Tab + Enter to interact, 1–8 select items, H for hints, M for sound', 480, 392);
  } else if (mode === 'ending') {
    paintEnding(g, t);
    g.font = '600 16px Georgia, serif'; g.fillStyle = '#2a2140'; g.textAlign = 'center';
    g.fillText(`Shift time: ${fmtTime(st.finishedIn)}   ·   Clicks: ${st.clicks}   ·   Exhibits home: 3 / 3`, 480, 306);
    drawButton(AGAIN_BTN, 'Play again');
  } else {
    if (st.room === 'hall') { paintHall(g, t, st); paintHallFront(g, t, st); }
    else if (st.room === 'greenhouse') paintGreenhouse(g, t, st, dyn);
    else paintObservatory(g, t, st, dyn);
    // hotspot highlight
    const focusH = focusIdx >= 0 ? visibleHotspots()[focusIdx] : null;
    const hl = hover || focusH;
    if (hl && !dlg.current) {
      const r = rectOf(hl, dyn);
      g.save();
      g.strokeStyle = PAL.goldSoft; g.lineWidth = 2;
      g.setLineDash([6, 4]); g.lineDashOffset = -t * 24;
      rr(g, r[0], r[1], r[2], r[3], 8); g.stroke();
      g.restore();
    }
    drawMoppy(g, moppy.x, FLOOR_Y, t, { walking: moppy.walking, dir: moppy.dir, hasMop: st.inv.includes('mop') });
  }
  if (mode !== 'title') drawPanel(t);
  else { g.fillStyle = '#0e1226'; g.fillRect(0, PANEL_Y, W, H - PANEL_Y); g.fillStyle = PAL.gold; g.fillRect(0, PANEL_Y, W, 2); }
}

let lastTs = 0;
function frame(ts) {
  const t = ts / 1000;
  const dt = Math.min(0.05, lastTs ? t - lastTs : 0.016);
  lastTs = t;
  // shutter animation
  const target = st.shutterOpen ? 1 : 0;
  shutterT += Math.sign(target - shutterT) * Math.min(Math.abs(target - shutterT), dt * 0.7);
  // walking
  if (moppy.walking && moppy.target !== null) {
    const dx = moppy.target - moppy.x;
    const step = 300 * dt;
    if (Math.abs(dx) <= step) {
      moppy.x = moppy.target; moppy.target = null; moppy.walking = false;
      const p = moppy.pending; moppy.pending = null;
      if (p) interact(p);
    } else moppy.x += Math.sign(dx) * step;
  }
  // typewriter
  if (dlg.current && dlg.shown < dlg.current.text.length) dlg.shown = Math.min(dlg.current.text.length, dlg.shown + dt * 42);
  // hover
  hover = mode === 'play' && mouse.y < PANEL_Y ? hotspotAt(mouse.x, mouse.y, dynAt(t)) : null;
  canvas.style.cursor = hover ? 'pointer' : 'default';
  render(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Screenshot staging: ?shot=cover|greenhouse|observatory|ending poses a moment of the shift.
function stageShot(name) {
  if (name === 'cover') { mode = 'title'; return; }
  startGame();
  dlg.queue = []; dlg.current = null;
  if (name === 'greenhouse') {
    st.room = 'greenhouse';
    st.inv = ['mop', 'jar'];
    st.sugarPlaced = true;
    moppy.x = 690; moppy.dir = 1;
    sayLines([
      { who: 'MOTH', text: 'Sugar. SUGAR. I would commit minor crimes for this sugar.' },
      { who: 'MOPPY', text: 'She is distracted. Now, gently, with the jar...' },
    ]);
  } else if (name === 'observatory') {
    st.room = 'observatory';
    st.inv = ['mop', 'bucket'];
    st.crankOn = true; st.shutterOpen = true; shutterT = 1;
    st.mothHome = true; st.teapotHome = true;
    moppy.x = 420; moppy.dir = 1;
    sayLines([
      { who: 'COMET', text: 'Shh. Moon-gazing. This is my whole personality now.' },
      { who: 'MOPPY', text: 'It is completely still. A bucket could work. A bucket WILL work.' },
    ]);
  } else if (name === 'ending') {
    st.inv = ['mop'];
    st.mothHome = true; st.teapotHome = true; st.cometHome = true;
    st.finishedIn = 754; st.clicks = 41;
    mode = 'ending';
    return;
  }
  if (dlg.current) dlg.shown = dlg.current.text.length;
}
const shot = params.get('shot');
if (shot) stageShot(shot);

// Hooks for automated playtests (harmless in normal play).
window.__moppy = {
  state: () => ({
    mode, room: st.room, inv: [...st.inv], selected: st.selected,
    crankDown: st.crankDown, crankOn: st.crankOn, sugarPlaced: st.sugarPlaced,
    mothCaught: st.mothCaught, mothHome: st.mothHome, teapotHome: st.teapotHome,
    shutterOpen: st.shutterOpen, cometCaught: st.cometCaught, cometHome: st.cometHome,
    ended: st.ended, restored: restoredCount(st), dialogue: !!dlg.current,
  }),
  start: () => startGame(),
  act: (id) => {
    const h = visibleHotspots().find((x) => x.id === id);
    if (!h) return 'no-hotspot:' + id;
    goInteract(h);
    return 'ok';
  },
  select: (id) => { st.selected = st.inv.includes(id) ? id : null; return st.selected; },
  drain: () => { let n = 0; while (dlg.current && n++ < 40) advanceDialogue(); return n; },
};
