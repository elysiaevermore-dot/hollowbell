// Keyboard controls for every screen; the mouse is handled where each element is built.

function handleKey(event) {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const key = event.key;
  soundInit();

  if (Game.overlay) {
    if (key === 'Escape' && Game.overlay.closable) { closeOverlay(); event.preventDefault(); return; }
    if ((key === 'd' || key === 'D') && Game.overlay.kind === 'Your Deck') { closeOverlay(); return; }
    if ((key === 'm' || key === 'M') && Game.overlay.kind === 'Tower Map') { closeOverlay(); return; }
    if ((key === 'a' || key === 'A') && Game.overlay.kind === 'Draw Pile') { closeOverlay(); return; }
    if ((key === 'z' || key === 'Z') && Game.overlay.kind === 'Discard Pile') { closeOverlay(); return; }
    if (key === 'Escape' || key === 'Enter') return;
  }

  if (key === 's' || key === 'S') { soundToggleMute(); renderTopBar(); return; }
  if (Game.run && Game.screen !== 'title' && !Game.overlay) {
    if (key === 'd' || key === 'D') { toggleDeckOverlay(); return; }
    if ((key === 'm' || key === 'M') && Game.screen !== 'map') { toggleMapOverlay(); return; }
  }
  if (Game.overlay) return;

  if (Game.screen === 'combat') { if (handleCombatKey(key)) event.preventDefault(); return; }
  if (Game.screen === 'map') {
    if (key === 'ArrowLeft') { moveMapSelection(-1); event.preventDefault(); return; }
    if (key === 'ArrowRight' || key === 'Tab') { moveMapSelection(1); event.preventDefault(); return; }
    if ((key === 'Enter' || key === ' ') && Game.mapSelect) { enterRoom(Game.mapSelect); event.preventDefault(); return; }
    return;
  }
  if (Game.keyHandler && Game.keyHandler(key)) event.preventDefault();
}

function handleCombatKey(key) {
  const c = Game.combat;
  if (!c) return false;
  if (key === 'a' || key === 'A') { toggleDeckOverlay(c.draw, 'Draw Pile'); return true; }
  if (key === 'z' || key === 'Z') { toggleDeckOverlay(c.discard, 'Discard Pile'); return true; }
  if (c.phase !== 'player') return false;
  if (/^[0-9]$/.test(key)) {
    const index = key === '0' ? 9 : Number(key) - 1;
    const card = c.hand[index];
    if (card) selectCard(card.uid);
    return true;
  }
  if (key === 'ArrowLeft') { if (Game.sel) cycleTarget(-1); return true; }
  if (key === 'ArrowRight' || key === 'Tab') { if (Game.sel) cycleTarget(1); return true; }
  if (key === 'Enter' || key === ' ') { if (Game.sel) confirmPlay(); return true; }
  if (key === 'Escape') { cancelSelection(); return true; }
  if (key === 'e' || key === 'E') { requestEndTurn(); return true; }
  return false;
}

function initInput() {
  document.addEventListener('keydown', handleKey);
  document.addEventListener('pointerdown', () => soundInit(), { once: false });
  document.addEventListener('contextmenu', (event) => {
    if (Game.sel) { event.preventDefault(); cancelSelection(); }
  });
}
