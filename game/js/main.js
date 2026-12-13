// Boot: the shared game object, scaling the 1280x800 stage to the window, and the first screen.

const Game = {
  screen: 'title',
  run: null,
  combat: null,
  overlay: null,
  keyHandler: null,
  sel: null,
  targetUid: null,
  mapSelect: null,
  nextSeed: 0,
};

function fitStage() {
  const stage = document.getElementById('stage');
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}

function readSeedParam() {
  const params = new URLSearchParams(window.location.search);
  const seed = params.get('seed');
  if (!seed) return freshSeed() % 1000000;
  return /^\d+$/.test(seed) ? Number(seed) : seedFromText(seed) % 1000000;
}

// ?speed=0.5 halves every animation pause (useful when replaying a seed).
function readSpeedParam() {
  const speed = Number(new URLSearchParams(window.location.search).get('speed'));
  window.HB_SPEED = speed > 0 && speed <= 2 ? speed : 1;
}

function boot() {
  window.__errors = [];
  window.addEventListener('error', (event) => window.__errors.push(String(event.message)));
  readSpeedParam();
  Game.nextSeed = readSeedParam();
  fitStage();
  window.addEventListener('resize', fitStage);
  initTooltips();
  initInput();
  showTitleScreen();
}

window.addEventListener('DOMContentLoaded', boot);
