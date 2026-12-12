// Relics: passive treasures pried from the stacks. Hooks are read by
// combat.js / run-state.js at the moments named in each description.

export const RELIC_LIBRARY = [
  { id: "brass-bookmark", name: "Brass Bookmark", icon: "🔖", rarity: "common",
    text: "Draw 1 extra card on the first turn of each combat." },
  { id: "ember-locket", name: "Ember Locket", icon: "🧡", rarity: "common",
    text: "Heal 2 HP after each combat victory." },
  { id: "wax-candle", name: "Wax Candle", icon: "🕯️", rarity: "common",
    text: "Start each combat with 6 Block." },
  { id: "moth-wing-fan", name: "Moth-Wing Fan", icon: "🪭", rarity: "common",
    text: "The first Attack each combat applies 3 Burn." },
  { id: "iron-ribbon", name: "Iron Ribbon", icon: "🎀", rarity: "common",
    text: "Gain 8 Max HP." },
  { id: "inkstone", name: "Inkstone", icon: "🪨", rarity: "common",
    text: "Start each combat with 1 Strength." },
  { id: "tide-pearl", name: "Tide Pearl", icon: "🦪", rarity: "uncommon",
    text: "Gain 1 Energy on the first turn of each combat." },
  { id: "phoenix-quill", name: "Phoenix Quill", icon: "🪶", rarity: "uncommon",
    text: "Whenever you play a Power, draw 1 card." },
  { id: "gilded-index", name: "Gilded Index", icon: "📇", rarity: "uncommon",
    text: "Card rewards offer 4 choices instead of 3." },
  { id: "ashen-crown", name: "Ashen Crown", icon: "👑", rarity: "rare",
    text: "Gain 1 extra Energy every turn. Enemies start with 1 Strength." },
  { id: "heart-of-the-vault", name: "Heart of the Vault", icon: "💎", rarity: "rare",
    text: "Block is not removed at the start of your turn (up to 15 kept)." },
  { id: "serpent-scale", name: "Serpent Scale", icon: "🐍", rarity: "uncommon",
    text: "Whenever you gain Block from a card, deal 2 damage to a random enemy." },
  { id: "lantern-of-returns", name: "Lantern of Returns", icon: "🏮", rarity: "uncommon",
    text: "Rest sites heal 12 extra HP." },
  { id: "golden-ledger", name: "Golden Ledger", icon: "📒", rarity: "common",
    text: "Gain 25% more gold from combat." },
  { id: "bottled-storm", name: "Bottled Storm", icon: "🌩️", rarity: "rare",
    text: "At the start of each combat, apply 4 Burn to ALL enemies." },
  { id: "quiet-bell", name: "Quiet Bell", icon: "🔕", rarity: "uncommon",
    text: "The first time you would take damage each combat, take 6 less." },
];

export const RELICS_BY_ID = Object.fromEntries(RELIC_LIBRARY.map((relic) => [relic.id, relic]));

export function hasRelic(run, relicId) {
  return run.relics.includes(relicId);
}

export function rollRelicChoices(rng, ownedIds, count) {
  const pool = RELIC_LIBRARY.filter((relic) => !ownedIds.includes(relic.id));
  if (!pool.length) return [];
  const weighted = [];
  for (const relic of pool) {
    const weight = relic.rarity === "rare" ? 1 : relic.rarity === "uncommon" ? 3 : 5;
    for (let i = 0; i < weight; i++) weighted.push(relic);
  }
  const chosen = [];
  const seen = new Set();
  let guard = 0;
  while (chosen.length < Math.min(count, pool.length) && guard < 80) {
    guard += 1;
    const relic = rng.pick(weighted);
    if (seen.has(relic.id)) continue;
    seen.add(relic.id);
    chosen.push(relic.id);
  }
  return chosen;
}

export function relicPrice(relicId, rng) {
  const relic = RELICS_BY_ID[relicId];
  const base = { common: 120, uncommon: 180, rare: 280 }[relic.rarity] || 140;
  return Math.round(base * (0.9 + rng.next() * 0.2));
}
