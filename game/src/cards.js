// The card pool of the Ember Archive. Each card is data; combat.js reads
// these fields to resolve effects, so combos come from combining fields:
// damage, hits, block, draw, energy, burn, weak, vulnerable, strength,
// exhaust, retain, scaling (damage per card played this turn) and more.
//
// Fields: id, name, type (attack|skill|power), rarity (starter|common|
// uncommon|rare), cost, icon, text (with {d} {b} {n} placeholders),
// plus any effect fields. `up` holds the upgraded overrides.

export const CARD_LIBRARY = [
  // ---- Starter deck ----
  { id: "spark-strike", name: "Spark Strike", type: "attack", rarity: "starter", cost: 1, icon: "🔥",
    damage: 7, text: "Deal {d} damage.", up: { damage: 10 } },
  { id: "ash-guard", name: "Ash Guard", type: "skill", rarity: "starter", cost: 1, icon: "🛡️",
    block: 6, text: "Gain {b} Block.", up: { block: 9 } },
  { id: "kindle", name: "Kindle", type: "skill", rarity: "starter", cost: 0, icon: "🕯️",
    draw: 1, exhaust: true, text: "Draw {n} card. Exhaust.", up: { draw: 2 } },
  { id: "ember-jab", name: "Ember Jab", type: "attack", rarity: "starter", cost: 0, icon: "✨",
    damage: 3, text: "Deal {d} damage.", up: { damage: 5 } },

  // ---- Common attacks ----
  { id: "cinder-slash", name: "Cinder Slash", type: "attack", rarity: "common", cost: 1, icon: "🗡️",
    damage: 8, burn: 2, text: "Deal {d} damage. Apply {n} Burn.", up: { damage: 11, burn: 3 } },
  { id: "twin-flames", name: "Twin Flames", type: "attack", rarity: "common", cost: 1, icon: "🔥",
    damage: 4, hits: 2, text: "Deal {d} damage twice.", up: { damage: 5 } },
  { id: "soot-throw", name: "Soot Throw", type: "attack", rarity: "common", cost: 1, icon: "🌑",
    damage: 5, weak: 2, text: "Deal {d} damage. Apply {n} Weak.", up: { damage: 7, weak: 3 } },
  { id: "paper-cut", name: "Paper Cut", type: "attack", rarity: "common", cost: 0, icon: "📄",
    damage: 4, draw: 1, exhaust: true, text: "Deal {d} damage. Draw {n} card. Exhaust.", up: { damage: 6 } },
  { id: "bell-strike", name: "Bell Strike", type: "attack", rarity: "common", cost: 2, icon: "🔔",
    damage: 14, text: "Deal {d} damage.", up: { damage: 19 } },
  { id: "ink-lash", name: "Ink Lash", type: "attack", rarity: "common", cost: 1, icon: "🖋️",
    damage: 6, vulnerable: 1, text: "Deal {d} damage. Apply {n} Vulnerable.", up: { damage: 8, vulnerable: 2 } },
  { id: "fanned-coals", name: "Fanned Coals", type: "attack", rarity: "common", cost: 1, icon: "💨",
    damage: 5, allEnemies: true, text: "Deal {d} damage to ALL enemies.", up: { damage: 8 } },
  { id: "margin-note", name: "Margin Note", type: "attack", rarity: "common", cost: 1, icon: "📝",
    damage: 5, perCardPlayed: 2, text: "Deal {d} damage, +{n} for each card played this turn.", up: { damage: 7, perCardPlayed: 3 } },

  // ---- Common skills ----
  { id: "ledger-shield", name: "Ledger Shield", type: "skill", rarity: "common", cost: 1, icon: "📚",
    block: 8, text: "Gain {b} Block.", up: { block: 12 } },
  { id: "quick-index", name: "Quick Index", type: "skill", rarity: "common", cost: 1, icon: "🗂️",
    draw: 2, text: "Draw {n} cards.", up: { draw: 3 } },
  { id: "banked-coal", name: "Banked Coal", type: "skill", rarity: "common", cost: 0, icon: "⚫",
    energy: 1, exhaust: true, text: "Gain {n} Energy. Exhaust.", up: { energy: 2 } },
  { id: "smoke-screen", name: "Smoke Screen", type: "skill", rarity: "common", cost: 1, icon: "🌫️",
    block: 6, weakAll: 1, text: "Gain {b} Block. ALL enemies gain {n} Weak.", up: { block: 9, weakAll: 2 } },
  { id: "wax-seal", name: "Wax Seal", type: "skill", rarity: "common", cost: 1, icon: "🟥",
    block: 7, retain: true, text: "Retain. Gain {b} Block.", up: { block: 11 } },
  { id: "oil-lamp", name: "Oil Lamp", type: "skill", rarity: "common", cost: 1, icon: "🏮",
    burnAll: 3, text: "Apply {n} Burn to ALL enemies.", up: { burnAll: 5 } },
  { id: "second-draft", name: "Second Draft", type: "skill", rarity: "common", cost: 1, icon: "♻️",
    draw: 2, discardRandom: 1, text: "Draw {n} cards, then discard {x} at random.", up: { draw: 3 } },

  // ---- Uncommon ----
  { id: "pyre-rite", name: "Pyre Rite", type: "attack", rarity: "uncommon", cost: 2, icon: "🔆",
    damage: 10, burn: 5, text: "Deal {d} damage. Apply {n} Burn.", up: { damage: 13, burn: 7 } },
  { id: "stoke-the-stacks", name: "Stoke the Stacks", type: "skill", rarity: "uncommon", cost: 1, icon: "📖",
    strength: 2, exhaust: true, text: "Gain {n} Strength. Exhaust.", up: { strength: 3 } },
  { id: "glass-inkwell", name: "Glass Inkwell", type: "skill", rarity: "uncommon", cost: 0, icon: "🧪",
    draw: 2, exhaust: true, text: "Draw {n} cards. Exhaust.", up: { draw: 3 } },
  { id: "chain-of-sparks", name: "Chain of Sparks", type: "attack", rarity: "uncommon", cost: 1, icon: "⚡",
    damage: 3, hits: 3, text: "Deal {d} damage 3 times.", up: { hits: 4 } },
  { id: "iron-binding", name: "Iron Binding", type: "skill", rarity: "uncommon", cost: 2, icon: "⛓️",
    block: 14, draw: 1, text: "Gain {b} Block. Draw {n} card.", up: { block: 18, draw: 2 } },
  { id: "exposed-spine", name: "Exposed Spine", type: "skill", rarity: "uncommon", cost: 1, icon: "🎯",
    vulnerable: 2, targeted: true, text: "Apply {n} Vulnerable.", up: { vulnerable: 3, cost: 0 } },
  { id: "ashen-ward", name: "Ashen Ward", type: "skill", rarity: "uncommon", cost: 1, icon: "🧿",
    blockPerBurn: 2, text: "Gain Block equal to {n} × total Burn on enemies.", up: { blockPerBurn: 3 } },
  { id: "kindled-fury", name: "Kindled Fury", type: "attack", rarity: "uncommon", cost: 1, icon: "🌋",
    damage: 7, energyOnKill: 1, drawOnKill: 1, text: "Deal {d} damage. If it kills, gain {n} Energy and draw {x}.", up: { damage: 10 } },
  { id: "moth-swarm", name: "Moth Swarm", type: "attack", rarity: "uncommon", cost: 2, icon: "🦋",
    damage: 6, hits: 2, allEnemies: true, text: "Deal {d} damage twice to ALL enemies.", up: { damage: 8 } },
  { id: "deep-breath", name: "Deep Breath", type: "skill", rarity: "uncommon", cost: 1, icon: "🌬️",
    heal: 4, exhaust: true, text: "Heal {n} HP. Exhaust.", up: { heal: 7 } },
  { id: "bookmark", name: "Bookmark", type: "skill", rarity: "uncommon", cost: 0, icon: "🔖",
    retain: true, block: 4, draw: 1, text: "Retain. Gain {b} Block. Draw {n} card.", up: { block: 7 } },
  { id: "volatile-ink", name: "Volatile Ink", type: "attack", rarity: "uncommon", cost: 1, icon: "💥",
    damage: 6, splash: 4, text: "Deal {d} damage; other enemies take {n}.", up: { damage: 8, splash: 6 } },

  // ---- Powers ----
  { id: "ever-burning-index", name: "Ever-Burning Index", type: "power", rarity: "uncommon", cost: 1, icon: "♾️",
    power: "drawOnExhaust", text: "Whenever you Exhaust a card, draw 1 card.", up: { cost: 0 } },
  { id: "hearth-heart", name: "Hearth Heart", type: "power", rarity: "uncommon", cost: 2, icon: "❤️‍🔥",
    power: "blockEachTurn", powerAmount: 4, text: "At the start of your turn, gain {n} Block.", up: { powerAmount: 6 } },
  { id: "slow-combustion", name: "Slow Combustion", type: "power", rarity: "uncommon", cost: 1, icon: "🕰️",
    power: "burnEachTurn", powerAmount: 2, text: "At the start of your turn, apply {n} Burn to ALL enemies.", up: { powerAmount: 3 } },
  { id: "archivists-rage", name: "Archivist's Rage", type: "power", rarity: "rare", cost: 2, icon: "😤",
    power: "strengthOnHit", powerAmount: 1, text: "Whenever you lose HP, gain {n} Strength.", up: { powerAmount: 2 } },
  { id: "second-wind-shelf", name: "Second-Wind Shelf", type: "power", rarity: "rare", cost: 1, icon: "🪜",
    power: "energyEachTurn", powerAmount: 1, text: "Gain {n} extra Energy each turn.", up: { cost: 0 } },
  { id: "phoenix-margin", name: "Phoenix Margin", type: "power", rarity: "rare", cost: 2, icon: "🐦‍🔥",
    power: "healEachTurn", powerAmount: 2, text: "At the end of your turn, heal {n} HP.", up: { powerAmount: 3 } },

  // ---- Rare ----
  { id: "conflagration", name: "Conflagration", type: "attack", rarity: "rare", cost: 3, icon: "☄️",
    damage: 16, allEnemies: true, burnAll: 4, text: "Deal {d} damage and apply {n} Burn to ALL enemies.", up: { damage: 21, burnAll: 6 } },
  { id: "the-final-page", name: "The Final Page", type: "attack", rarity: "rare", cost: 2, icon: "📜",
    damage: 12, perCardPlayed: 4, exhaust: true, text: "Deal {d} damage, +{n} per card played this turn. Exhaust.", up: { damage: 16, perCardPlayed: 5 } },
  { id: "grand-catalogue", name: "Grand Catalogue", type: "skill", rarity: "rare", cost: 2, icon: "🏛️",
    draw: 4, energy: 1, text: "Draw {n} cards. Gain {x} Energy.", up: { draw: 5 } },
  { id: "unwritten-law", name: "Unwritten Law", type: "skill", rarity: "rare", cost: 1, icon: "⚖️",
    block: 10, strength: 1, text: "Gain {b} Block and {n} Strength.", up: { block: 13, strength: 2 } },
  { id: "wildfire-verse", name: "Wildfire Verse", type: "attack", rarity: "rare", cost: 1, icon: "🎇",
    damage: 9, burn: 3, draw: 1, text: "Deal {d} damage, apply {n} Burn, draw {x} card.", up: { damage: 12, burn: 4 } },
  { id: "vault-of-embers", name: "Vault of Embers", type: "skill", rarity: "rare", cost: 3, icon: "🔐",
    block: 22, heal: 3, exhaust: true, text: "Gain {b} Block. Heal {n} HP. Exhaust.", up: { block: 28, heal: 5 } },

  // ---- Status / curse (added by enemies & events) ----
  { id: "damp-page", name: "Damp Page", type: "skill", rarity: "status", cost: 1, icon: "💧",
    statusCard: true, exhaust: true, text: "Unplayable. Exhausts at end of turn.", unplayable: true, up: {} },
  { id: "torn-binding", name: "Torn Binding", type: "skill", rarity: "status", cost: 1, icon: "🩹",
    statusCard: true, text: "Unplayable.", unplayable: true, up: {} },
];

export const CARDS_BY_ID = Object.fromEntries(CARD_LIBRARY.map((card) => [card.id, card]));

export function starterDeckIds() {
  return [
    "spark-strike", "spark-strike", "spark-strike", "spark-strike",
    "ash-guard", "ash-guard", "ash-guard", "ash-guard",
    "kindle", "ember-jab",
  ];
}

let instanceCounter = 0;
export function makeCardInstance(cardId, upgraded) {
  instanceCounter += 1;
  return { uid: "c" + instanceCounter, id: cardId, upgraded: Boolean(upgraded) };
}

export function cardDef(instance) {
  const base = CARDS_BY_ID[instance.id];
  if (!instance.upgraded || !base.up) return base;
  return Object.assign({}, base, base.up);
}

export function cardDisplayName(instance) {
  const def = cardDef(instance);
  return def.name + (instance.upgraded ? "+" : "");
}

export function cardText(instance) {
  const def = cardDef(instance);
  const n = def.burn ?? def.weak ?? def.vulnerable ?? def.draw ?? def.energy ??
    def.strength ?? def.heal ?? def.perCardPlayed ?? def.burnAll ?? def.weakAll ??
    def.blockPerBurn ?? def.energyOnKill ?? def.splash ?? def.powerAmount ?? "";
  const x = def.discardRandom ?? def.drawOnKill ?? def.energy ?? def.draw ?? "";
  return def.text
    .replace("{d}", def.damage ?? "")
    .replace("{b}", def.block ?? "")
    .replace("{n}", n)
    .replace("{x}", x);
}

export function needsTarget(instance) {
  const def = cardDef(instance);
  if (def.unplayable) return false;
  if (def.allEnemies) return false;
  return def.type === "attack" || Boolean(def.targeted);
}

export function draftPool(rarity) {
  return CARD_LIBRARY.filter((card) => card.rarity === rarity);
}

export function rollCardRarity(rng, eliteBonus) {
  const roll = rng.next() + (eliteBonus || 0);
  if (roll > 0.93) return "rare";
  if (roll > 0.62) return "uncommon";
  return "common";
}

export function rollDraftChoices(rng, count, eliteBonus) {
  const chosen = [];
  const seen = new Set();
  let guard = 0;
  while (chosen.length < count && guard < 60) {
    guard += 1;
    const rarity = rollCardRarity(rng, eliteBonus);
    const pool = draftPool(rarity).filter((card) => !seen.has(card.id));
    if (!pool.length) continue;
    const card = rng.pick(pool);
    seen.add(card.id);
    chosen.push(makeCardInstance(card.id, rng.chance(0.12)));
  }
  return chosen;
}

export function cardPrice(instance, rng) {
  const def = cardDef(instance);
  const base = { common: 48, uncommon: 78, rare: 150, starter: 40, status: 0 }[def.rarity] || 50;
  return Math.round(base * (0.9 + rng.next() * 0.25));
}
