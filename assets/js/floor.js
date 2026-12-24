// The crowd on the home page. One dot is one guest.
const canvas = document.querySelector('#floor');
const ctx = canvas.getContext('2d');
const tabs = [...document.querySelectorAll('[data-stage]')];
const slider = document.querySelector('#guests');
const count = document.querySelector('#guest-count');
const caption = document.querySelector('#stage-caption');
const pause = document.querySelector('#pause');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const COLOURS = ['#ffffff', '#ffffff', '#ffc9b5', '#ff8a73', '#ffd84a'];
const WALL = 0.22;
const DOOR = { x: WALL, y: 0.62 };
const STAGE_SECONDS = 6;

// Math.random with a seed (mulberry32), so the colours don't change on every visit
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = seeded(2026);

// a and b decide where a guest stands. The odd multipliers spread people evenly instead of in clumps.
const guests = Array.from({ length: Number(slider.max) }, (_, i) => ({
  x: rand() * 0.18, y: 0.08 + rand() * 0.86, tx: 0, ty: 0,
  a: (0.5 + i * 0.7548777) % 1, b: (0.5 + i * 0.5698403) % 1, pace: 0.16 + rand() * 0.16, colour: COLOURS[Math.floor(rand() * COLOURS.length)],
}));

// Where guest i stands at each stage, as a fraction of the canvas
const place = {
  promotion: (g) => [0.015 + g.a * 0.17, 0.06 + g.b * 0.88],
  tickets: (g, i, n) => {
    const queue = Math.floor(n * 0.42);
    if (i < queue) {
      const row = Math.floor(i / 6);
      const col = row % 2 ? 5 - (i % 6) : i % 6;
      return [0.185 - col * 0.031, DOOR.y - 0.02 + (row - queue / 12) * 0.052];
    }
    return [0.46 + g.a * 0.37, 0.3 + g.b * 0.62];
  },
  bar: (g, i) => {
    if (i % 4 === 0) {
      const k = i / 4;
      return [0.33 + (k % 10) * 0.036, 0.215 + Math.floor(k / 10) * 0.042];
    }
    return crowd(g, 1);
  },
  stock: (g, i) => {
    if (i % 12 === 0) {
      const k = i / 12;
      return [0.33 + (k % 10) * 0.036, 0.215 + Math.floor(k / 10) * 0.042];
    }
    return crowd(g, 1.12);
  },
};

// Half circle around the stage
function crowd(g, spread) {
  const angle = Math.PI * (0.69 + g.a * 0.62);
  const radius = (0.13 + Math.sqrt(g.b) * 0.33) * spread;
  return [Math.max(0.43, 0.92 + Math.cos(angle) * radius), Math.min(0.94, Math.max(0.42, 0.66 + Math.sin(angle) * radius * 0.78))];
}

let stage = 'promotion';
let total = Number(slider.value);
let playing = !calm;
let visible = true;
let clock = 0;
let last = 0;
let queued = false;
let W = 0;
let H = 0;

function aim() {
  for (let i = 0; i < total; i++) [guests[i].tx, guests[i].ty] = place[stage](guests[i], i, total);
}

function step(seconds, now) {
  for (let i = 0; i < total; i++) {
    const g = guests[i];
    // Everyone uses the door
    const crossing = (g.x < WALL) !== (g.tx < WALL);
    const goalX = crossing ? DOOR.x + (g.tx < WALL ? -0.012 : 0.012) : g.tx;
    const goalY = crossing ? DOOR.y + (g.a - 0.5) * 0.05 : g.ty;
    const dx = goalX - g.x;
    const dy = goalY - g.y;
    const far = Math.hypot(dx, dy);
    if (far > 0.001) {
      const move = Math.min(far, g.pace * seconds * Math.min(1, 0.25 + far * 6));
      g.x += (dx / far) * move;
      g.y += (dy / far) * move;
    }
    g.sway = calm ? 0 : Math.sin(now / 420 + i) * (stage === 'promotion' ? 0.3 : 1.3);
  }
}

// Jump straight to the end, for when the animation is paused
function settle() {
  for (const g of guests.slice(0, total)) {
    g.x = g.tx;
    g.y = g.ty;
    g.sway = 0;
  }
}

function area(name, x, y, w, h, on) {
  ctx.fillStyle = on ? '#ffd84a' : 'rgba(255,255,255,.14)';
  ctx.beginPath();
  ctx.roundRect(x * W, y * H, w * W, h * H, 6);
  ctx.fill();
  ctx.fillStyle = on ? '#15133d' : '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name, (x + w / 2) * W, (y + h / 2) * H);
}

function draw() {
  ctx.clearRect(0, 0, W, H);
  ctx.font = `600 ${W < 480 ? 13 : 15}px Archivo, sans-serif`;
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(WALL * W, (DOOR.y - 0.05) * H);
  ctx.lineTo(WALL * W, 0.025 * H);
  ctx.lineTo(0.99 * W, 0.025 * H);
  ctx.lineTo(0.99 * W, 0.975 * H);
  ctx.lineTo(WALL * W, 0.975 * H);
  ctx.lineTo(WALL * W, (DOOR.y + 0.05) * H);
  ctx.stroke();

  area('Bar', 0.31, 0.07, 0.36, 0.09, stage === 'bar');
  area('Stock', 0.73, 0.07, 0.22, 0.09, stage === 'stock');
  area('Tickets', WALL + 0.02, DOOR.y - 0.18, W < 480 ? 0.2 : 0.15, 0.08, stage === 'tickets');
  area('Stage', 0.87, 0.48, 0.1, 0.34, false);
  if (stage === 'promotion') {
    ctx.fillStyle = '#ffd84a';
    ctx.textAlign = 'left';
    ctx.fillText('Theme is posted. Guests on their way.', (WALL + 0.05) * W, 0.36 * H);
  }
  const size = Math.max(2.5, W * 0.0075);
  for (let i = 0; i < total; i++) {
    const g = guests[i];
    ctx.fillStyle = g.colour;
    ctx.beginPath();
    ctx.arc(g.x * W, g.y * H + (g.sway || 0), size, 0, 7);
    ctx.fill();
  }
}

function show(next) {
  stage = next;
  clock = 0;
  for (const tab of tabs) {
    const on = tab.dataset.stage === next;
    tab.setAttribute('aria-pressed', on);
    if (on) caption.textContent = tab.dataset.caption;
  }
  aim();
  if (calm) { settle(); draw(); }
}

function setPlaying(on) {
  playing = on;
  pause.textContent = on ? 'Pause' : 'Play';
  request();
}

function request() {
  if (queued || !playing || !visible || document.hidden) return;
  queued = true;
  last = 0;
  requestAnimationFrame(frame);
}

function frame(now) {
  queued = false;
  if (!playing || !visible || document.hidden) return;
  const seconds = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
  clock += seconds;
  if (clock > STAGE_SECONDS) show(tabs[(tabs.findIndex((t) => t.dataset.stage === stage) + 1) % tabs.length].dataset.stage);
  step(seconds, now);
  draw();
  queued = true;
  last = now;
  requestAnimationFrame(frame);
}

function resize() {
  const box = canvas.getBoundingClientRect();
  const ratio = Math.min(2, devicePixelRatio || 1);
  W = box.width;
  H = box.height;
  canvas.width = W * ratio;
  canvas.height = H * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  draw();
}

for (const tab of tabs) {
  tab.addEventListener('click', () => {
    show(tab.dataset.stage);
    if (!playing) { settle(); draw(); }
  });
}
slider.addEventListener('input', () => {
  total = Number(slider.value);
  count.textContent = total;
  aim();
  if (!playing) { settle(); draw(); }
});
pause.addEventListener('click', () => setPlaying(!playing));
document.addEventListener('visibilitychange', request);
new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; request(); }).observe(canvas);
new ResizeObserver(resize).observe(canvas);

if (calm) pause.hidden = true;
show('tickets');
settle();
document.fonts?.ready.then(draw);
request();
