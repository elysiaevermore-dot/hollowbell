// Plays Hollowbell in a real Chrome through the DevTools protocol: it reads the game state, decides,
// and sends real key presses and mouse clicks, then captures screenshots at chosen moments.
// Usage: node tools/autoplay.mjs --seed 7 [--shots screenshots] [--headful] [--speed 0.6]
// Development tool only: the game itself is game/, and nothing here is loaded by it.

import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(`--${name}`); return i < 0 ? def : args[i + 1]; };
const seed = opt('seed', '7');
const shotsDir = opt('shots', null);
const speed = opt('speed', '0.6');
const headful = args.includes('--headful');
const chrome = opt('chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe');
const port = 9333 + Math.floor(Math.random() * 500);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const page = pathToFileURL(resolve('game/index.html')).href + `?seed=${seed}&speed=${speed}`;
const profile = mkdtempSync(join(tmpdir(), 'hb-chrome-'));
const proc = spawn(chrome, [
  ...(headful ? [] : ['--headless=new']), `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  '--window-size=1280,800', '--force-device-scale-factor=1', '--hide-scrollbars', '--no-first-run',
  '--no-default-browser-check', '--mute-audio', 'about:blank',
], { stdio: 'ignore' });

let ws;
let msgId = 0;
const pending = new Map();
function send(method, params = {}) {
  const id = ++msgId;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((res, rej) => pending.set(id, { res, rej }));
}
async function connect() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const target = list.find((t) => t.type === 'page');
      if (target) {
        ws = new WebSocket(target.webSocketDebuggerUrl);
        await new Promise((r) => ws.addEventListener('open', r));
        ws.addEventListener('message', (ev) => {
          const msg = JSON.parse(ev.data);
          if (msg.id && pending.has(msg.id)) {
            const p = pending.get(msg.id);
            pending.delete(msg.id);
            msg.error ? p.rej(new Error(msg.error.message)) : p.res(msg.result);
          }
        });
        return;
      }
    } catch { /* not up yet */ }
    await sleep(200);
  }
  throw new Error('Chrome did not start');
}

async function evaluate(expr) {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ' ' + (r.exceptionDetails.exception?.description || ''));
  return r.result.value;
}

const KEYS = {
  Enter: { key: 'Enter', code: 'Enter', keyCode: 13, text: '\r' },
  ArrowLeft: { key: 'ArrowLeft', code: 'ArrowLeft', keyCode: 37 },
  ArrowRight: { key: 'ArrowRight', code: 'ArrowRight', keyCode: 39 },
  Escape: { key: 'Escape', code: 'Escape', keyCode: 27 },
};
async function press(name) {
  const k = KEYS[name] || { key: name, code: /\d/.test(name) ? `Digit${name}` : `Key${name.toUpperCase()}`, keyCode: name.toUpperCase().charCodeAt(0), text: name };
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k.key, code: k.code, windowsVirtualKeyCode: k.keyCode, text: k.text });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k.key, code: k.code, windowsVirtualKeyCode: k.keyCode });
  await sleep(60);
}
async function click(x, y) {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  await sleep(80);
}
async function hover(x, y) { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); }
async function clickSelector(sel) {
  const box = await evaluate(`(() => { const n = document.querySelector(${JSON.stringify(sel)}); if (!n) return null; const r = n.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  if (box) await click(box.x, box.y);
  return !!box;
}

let shotCount = 0;
async function shot(name) {
  if (!shotsDir) return;
  mkdirSync(shotsDir, { recursive: true });
  await evaluate(`document.getElementById('tooltip').classList.remove('show')`);
  let quality = 90;
  let data;
  do {
    const r = await send('Page.captureScreenshot', { format: 'jpeg', quality });
    data = Buffer.from(r.data, 'base64');
    quality -= 4;
  } while (data.length > 250 * 1024 && quality > 40);
  writeFileSync(join(shotsDir, name), data);
  shotCount++;
  console.log(`shot ${name} ${data.length} bytes q${quality + 4}`);
}

// ---------- reading the game ----------

const STATE = `(() => {
  const g = Game; const c = g.combat; const run = g.run;
  const s = { screen: g.screen, overlay: g.overlay ? g.overlay.kind : null, floor: run ? run.floor : 0, hp: run ? run.hp : 0, maxHp: run ? run.maxHp : 0, gold: run ? run.gold : 0 };
  if (run) s.deckSize = run.deck.length;
  if (g.screen === 'map') s.reach = reachableNodes(run).map((n) => ({ id: n.id, type: n.type, col: n.col })), s.sel = g.mapSelect;
  if (c) {
    s.phase = c.phase; s.result = c.result; s.energy = c.energy; s.kind = c.kind; s.chordStep = c.chordStep;
    s.player = { hp: c.player.hp, ward: c.player.ward, st: c.player.statuses };
    s.wild = !!c.player.statuses.wildtone;
    s.hand = c.hand.map((h) => { const d = cardDef(h); return { uid: h.uid, id: h.id, type: d.type, tone: d.tone, target: d.target, cost: cardCost(h), playable: !cardPlayableReason(c, h), v: cardValues(h) }; });
    s.enemies = c.enemies.filter((e) => !e.dead).map((e) => { const m = e.def.moves[e.intent] || {}; return { uid: e.uid, hp: e.hp, ward: e.ward, st: e.statuses, incoming: m.dmg ? attackDamage(m.dmg, e, c.player) * (m.hits || 1) : 0 }; });
    s.targetUid = g.targetUid; s.sel = g.sel ? g.sel.uid : null;
  }
  return s;
})()`;

const RANK = { L: 1, M: 2, H: 3 };
const CARD_PREF = {
  grand_carillon: 9, overtone: 8, perfect_pitch: 7, iron_hymn: 8, tolling_hymn: 7, reverb_hymn: 7, harmonic_shield: 6,
  shatter_chime: 6, crescendo: 6, bronze_fist: 6, sweeping_knell: 6, hush: 6, counterpoint: 6, bulwark_hymn: 6,
  pitch_hook: 5, rising_scale: 5, rebuke: 5, fracture: 4, iron_toll: 5, death_knell: 4, quickening: 5, hold_note: 5,
  cathedral_echo: 5, retune: 5, undertone: 5, dampen: 4, rattle: 4, tuning_fork: 4, anvil_drop: 3, reckoning: 3,
};

function chooseCard(s) {
  const playable = s.hand.filter((h) => h.playable);
  if (!playable.length) return null;
  const incoming = s.enemies.reduce((a, e) => a + e.incoming, 0);
  const threat = Math.max(0, incoming - s.player.ward);
  const score = (h) => {
    let v = 0;
    const next = s.wild ? true : h.tone && RANK[h.tone] === s.chordStep + 1;
    if (next) v += 6 + s.chordStep * 3;
    if (h.tone && s.chordStep > 0 && RANK[h.tone] > (s.chordStep)) v += 2;
    if (h.type === 'hymn') v += 7;
    if (h.cost === 0) v += 3;
    if (h.v.ward) v += threat > 0 ? Math.min(threat, h.v.ward) * 1.2 : -2;
    if (h.v.dmg) v += h.v.dmg * 0.6 * (h.target === 'all' ? s.enemies.length : 1);
    if (h.id === 'tuning_fork' || h.id === 'quickening' || h.id === 'retune') v += 5;
    if (h.id === 'anvil_drop') v += s.player.ward * 0.6 - 2;
    if (h.id === 'reckoning') v += Math.max(...s.enemies.map((e) => e.st.toll || 0)) * 1.5 - 2;
    return v;
  };
  return playable.sort((a, b) => score(b) - score(a))[0];
}

function chooseTarget(s) {
  return [...s.enemies].sort((a, b) => (a.hp + a.ward) - (b.hp + b.ward))[0];
}

function chooseRoom(s) {
  const hpPct = s.hp / s.maxHp;
  const pref = (t) => {
    if (t === 'boss') return 100;
    if (t === 'rest') return hpPct < 0.55 ? 30 : 6;
    if (t === 'elite') return hpPct > 0.7 && s.floor >= 4 ? 20 : -10;
    if (t === 'shop') return s.gold >= 140 ? 18 : 2;
    if (t === 'treasure') return 25;
    if (t === 'event') return 10;
    return 12;
  };
  return [...s.reach].sort((a, b) => pref(b.type) - pref(a.type))[0];
}

// ---------- the play loop ----------

const plan = { coverTaken: false, mapTaken: false, bossTaken: false };

async function playCombat(s) {
  if (s.phase !== 'player' || s.result) { await sleep(250); return; }
  const card = chooseCard(s);
  const coverMoment = shotsDir && !plan.coverTaken && s.floor >= Number(opt('coverFloor', '7')) && s.enemies.length >= 2 && s.chordStep >= 1 && s.hand.length >= 4 && card && card.target === 'enemy';
  if (!card) {
    await press('e');
    await sleep(120);
    const again = await evaluate(STATE);
    if (again.phase === 'player') await press('e');
    await sleep(800);
    return;
  }
  const index = s.hand.findIndex((h) => h.uid === card.uid);
  await press(index === 9 ? '0' : String(index + 1));
  await sleep(150);
  let st = await evaluate(STATE);
  if (st.sel) {
    const want = chooseTarget(st);
    for (let i = 0; i < 5 && st.targetUid !== want.uid; i++) { await press('ArrowRight'); st = await evaluate(STATE); }
    if (coverMoment) {
      await sleep(700);
      await shot('1-combat.jpg');
      plan.coverTaken = true;
    }
    await press('Enter');
  }
  await sleep(380);
}

async function step() {
  const s = await evaluate(STATE);
  if (s.overlay) {
    if (['Temper a card', 'Remove a card', 'Upgrade a card', 'Duplicate a card', 'Melt a card'].includes(s.overlay)) {
      await clickSelector('#overlay .card.pickable');
    } else await press('Escape');
    await sleep(300);
    return true;
  }
  switch (s.screen) {
    case 'title': await press('Enter'); await sleep(400); return true;
    case 'map': {
      if (shotsDir && !plan.mapTaken && s.floor >= Number(opt('mapFloor', '6'))) {
        await sleep(500);
        await shot('2-map.jpg');
        plan.mapTaken = true;
      }
      const room = chooseRoom(s);
      for (let i = 0; i < 6 && s.sel !== room.id; i++) { await press('ArrowRight'); s.sel = (await evaluate(STATE)).sel; }
      await press('Enter');
      await sleep(1200);
      return true;
    }
    case 'combat':
      if (shotsDir && !plan.bossTaken && s.kind === 'boss' && s.phase === 'player' && s.energy <= 1 && s.enemies.length >= 2) {
        await sleep(900);
        await shot('3-boss.jpg');
        plan.bossTaken = true;
      }
      await playCombat(s);
      return true;
    case 'reward': {
      const choices = await evaluate(`[...document.querySelectorAll('.reward-cards .card')].map((n) => { const c = Game.run.deck; return n.querySelector('.card-name').textContent; })`);
      const ids = await evaluate(`(() => { const names = [...document.querySelectorAll('.reward-cards .card .card-name')].map((n) => n.textContent.replace('+','')); return names.map((nm) => Object.keys(CARD_DEFS).find((k) => CARD_DEFS[k].name === nm)); })()`);
      let best = -1; let bestScore = s.deckSize > 20 ? 6 : 3;
      ids.forEach((id, i) => { const p = CARD_PREF[id] || 2; if (p > bestScore) { best = i; bestScore = p; } });
      void choices;
      await press(best >= 0 ? String(best + 1) : 'Enter');
      await sleep(600);
      return true;
    }
    case 'rest': {
      const resting = await evaluate(`!!document.querySelector('#opt-rest')`);
      if (resting) await press(s.hp / s.maxHp < 0.7 ? '1' : '2');
      else await press('Enter');
      await sleep(500);
      return true;
    }
    case 'shop': {
      const bought = await evaluate(`(() => { const slots = [...document.querySelectorAll('.shop-slot:not(.sold):not(.poor), .shop-charm:not(.sold):not(.poor):not(.removal)')]; const pick = slots.find((n) => n.classList.contains('shop-charm')) || slots.find((n) => n.querySelector('.gem.rare, .gem.uncommon')); if (!pick) return null; const r = pick.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
      if (bought) await click(bought.x, bought.y);
      else await press('Enter');
      await sleep(500);
      return true;
    }
    case 'event': {
      const open = await evaluate(`!!document.querySelector('.event-options')`);
      if (open) {
        const n = await evaluate(`document.querySelectorAll('.event-options .option').length`);
        await press(s.hp / s.maxHp < 0.5 ? String(Math.min(2, n)) : '1');
      } else await press('Enter');
      await sleep(500);
      return true;
    }
    case 'treasure': await press('Enter'); await sleep(700); return true;
    case 'end': {
      await sleep(1500);
      const won = await evaluate(`document.querySelector('.screen-end').classList.contains('won')`);
      console.log(`RESULT ${won ? 'VICTORY' : 'DEFEAT'} floor ${s.floor} hp ${s.hp}`);
      if (shotsDir && won) await shot('4-victory.jpg');
      return false;
    }
    default: await sleep(300); return true;
  }
}

try {
  await connect();
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: page });
  await sleep(1200);
  const errors = [];
  for (let i = 0; i < 4000; i++) {
    let more;
    try { more = await step(); } catch (err) { errors.push(String(err)); console.log('error', err.message); await sleep(300); more = errors.length < 20; }
    if (!more) break;
  }
  const consoleErrors = await evaluate(`window.__errors || []`);
  if (consoleErrors.length) console.log('page errors', consoleErrors);
} finally {
  try { ws?.close(); } catch { /* closed */ }
  proc.kill();
}
