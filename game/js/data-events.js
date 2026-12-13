// Echo rooms: small story moments with a choice. act(run, rng) changes the run and says what happened;
// it may ask for a card to be picked from the deck (remove, upgrade or duplicate).

const EVENT_DEFS = {
  drowned_choir: {
    title: 'The Drowned Choir', glyph: 'notes', color: '#7fd0ff',
    text: 'Water pools in the nave. Beneath its surface, pale singers hold a note that never ends. They turn their faces up, waiting for a voice to join them.',
    options: [
      { label: 'Sing with them', desc: 'Lose 7 HP. Gain a random rare card.',
        act: (run, rng) => { loseHp(run, 7); const id = rng.pick(CARD_POOL.filter((c) => CARD_DEFS[c].rarity === 'rare')); addCardToDeck(run, id); return { text: `Your throat burns, but the note stays with you: ${CARD_DEFS[id].name} joins your deck.` }; } },
      { label: 'Listen in silence', desc: 'Heal 12 HP.',
        act: (run) => { healHp(run, 12); return { text: 'The song washes over you. Old bruises fade.' }; } },
      { label: 'Walk on', desc: 'Nothing happens.', act: () => ({ text: 'You leave the singers to their endless note.' }) },
    ],
  },
  bellfounder_furnace: {
    title: "The Bellfounder's Furnace", glyph: 'flame', color: '#ff9a4a',
    text: 'A furnace still glows where the tower\'s bells were cast. A crucible of bronze bubbles, ready to take whatever is fed to it.',
    options: [
      { label: 'Melt a card', desc: 'Remove a card from your deck.', act: () => ({ text: 'The bronze swallows it whole.', pick: 'remove' }) },
      { label: 'Recast your tools', desc: 'Lose 6 HP. Upgrade 2 random cards.',
        act: (run, rng) => { loseHp(run, 6); const names = upgradeRandomCards(run, rng, 2); return { text: names.length ? `Burned fingers, sharper tools: ${names.join(' and ')} upgraded.` : 'There was nothing left to improve.' }; } },
      { label: 'Leave', desc: 'Nothing happens.', act: () => ({ text: 'The furnace sighs as you go.' }) },
    ],
  },
  mute_pilgrim: {
    title: 'The Mute Pilgrim', glyph: 'mask', color: '#d0c0a0',
    text: 'A pilgrim with a stitched mouth sits on the stair, a velvet pouch in their lap. They point at your coin purse, then at the pouch.',
    options: [
      { label: 'Pay 50 gold', desc: 'Receive a random charm.', cond: (run) => run.gold >= 50,
        act: (run, rng) => { run.gold -= 50; const id = grantRandomCharm(run, rng); return { text: id ? `The pouch holds ${CHARM_DEFS[id].name}.` : 'The pouch is empty. The pilgrim shrugs.' }; } },
      { label: 'Share your bread', desc: 'Gain 5 max HP. Heal 10 HP.',
        act: (run) => { run.maxHp += 5; healHp(run, 10); return { text: 'You eat together without a word. You feel sturdier.' }; } },
      { label: 'Pass by', desc: 'Nothing happens.', act: () => ({ text: 'The pilgrim watches you climb.' }) },
    ],
  },
  cracked_mirror: {
    title: 'The Cracked Mirror', glyph: 'shards', color: '#c0e0ff',
    text: 'A tall mirror leans against the wall, split down the middle. Your reflection on the left moves a moment after you do.',
    options: [
      { label: 'Reach into it', desc: 'Duplicate a card in your deck.', act: () => ({ text: 'Your reflection hands something back.', pick: 'duplicate' }) },
      { label: 'Shatter it', desc: 'Gain 35 gold. Add a Discord to your deck.',
        act: (run) => { run.gold += 35; addCardToDeck(run, 'discord'); return { text: 'Silver coins spill from the frame, and a sour note follows you.' }; } },
      { label: 'Look away', desc: 'Nothing happens.', act: () => ({ text: 'You climb on, not looking back.' }) },
    ],
  },
  rope_lift: {
    title: 'The Rope Lift', glyph: 'rope', color: '#d8b67a',
    text: 'A frayed rope dangles beside an old lift cage. Someone has scratched a tally on the wall: forty marks, then nothing.',
    options: [
      { label: 'Haul yourself up', desc: 'Lose 5 HP. Gain 60 gold found in the cage.',
        act: (run) => { loseHp(run, 5); run.gold += 60; return { text: 'Rope burns on both hands, and a stash of coins.' }; } },
      { label: 'Study the tally', desc: 'Upgrade a card.', act: () => ({ text: 'You learn from those who came before.', pick: 'upgrade' }) },
    ],
  },
};
