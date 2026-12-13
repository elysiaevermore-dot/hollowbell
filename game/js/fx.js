// Visual feedback: floating numbers, shakes, flashes and banners, driven by events the engine emits.

const FxHandlers = {};
let fxStagger = 0;
let fxStaggerTimer = null;

function fxEmit(type, payload) {
  const handler = FxHandlers[type];
  if (handler) handler(payload);
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms * (window.HB_SPEED || 1)));
}

// Consecutive numbers in one burst (a multi-hit) fan out in time so each one lands on its own.
function nextStagger() {
  const delay = fxStagger;
  fxStagger += 110;
  clearTimeout(fxStaggerTimer);
  fxStaggerTimer = setTimeout(() => { fxStagger = 0; }, 60);
  return delay;
}

function stagePoint(el, dx = 0, dy = 0) {
  const stage = document.getElementById('stage');
  const sr = stage.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const scale = sr.width / 1280;
  return { x: (r.left - sr.left + r.width / 2) / scale + dx, y: (r.top - sr.top + r.height / 2) / scale + dy };
}

function floatText(el, text, cls, { dy = -40, delay = 0 } = {}) {
  if (!el) return;
  const layer = document.getElementById('fx-layer');
  const p = stagePoint(el, (Math.random() - 0.5) * 40, dy);
  const node = document.createElement('div');
  node.className = `float-text ${cls}`;
  node.textContent = text;
  node.style.left = `${p.x}px`;
  node.style.top = `${p.y}px`;
  node.style.animationDelay = `${delay}ms`;
  layer.appendChild(node);
  setTimeout(() => node.remove(), 1300 + delay);
}

function pulseClass(el, cls, ms = 400, delay = 0) {
  if (!el) return;
  setTimeout(() => {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), ms);
  }, delay);
}

function showBanner(text, cls = '') {
  const layer = document.getElementById('fx-layer');
  const node = document.createElement('div');
  node.className = `turn-banner ${cls}`;
  node.innerHTML = `<span>${text}</span>`;
  layer.appendChild(node);
  setTimeout(() => node.remove(), 1400);
}

function chordFlash() {
  const layer = document.getElementById('fx-layer');
  const node = document.createElement('div');
  node.className = 'chord-flash';
  node.innerHTML = `<div class="chord-ring"></div><div class="chord-ring r2"></div><div class="chord-word">CHORD</div>`;
  layer.appendChild(node);
  setTimeout(() => node.remove(), 1500);
}

function screenShake(strength = 'small') {
  pulseClass(document.getElementById('world'), `shake-${strength}`, 400);
}
