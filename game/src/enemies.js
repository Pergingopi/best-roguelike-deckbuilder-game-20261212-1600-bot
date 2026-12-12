// Bestiary of the flooded, burning stacks. Each enemy is drawn as an
// original inline SVG (see render-combat.js) from its shape + palette,
// and fights from a weighted move pattern so intents stay readable:
// attack (sword + number), block (shield), buff, debuff, summon, status.

export const ENEMY_LIBRARY = [
  { id: "ink-mite", name: "Ink Mite", hp: [16, 20], shape: "mite", hue: "#3fd0c9", scale: 0.82,
    moves: [
      { kind: "attack", damage: 5, weight: 3, label: "Nibble" },
      { kind: "attack", damage: 3, hits: 2, weight: 2, label: "Double Nibble" },
      { kind: "debuff", weak: 1, weight: 1, label: "Ink Spray" },
    ] },
  { id: "ash-wisp", name: "Ash Wisp", hp: [14, 18], shape: "wisp", hue: "#ff8a3d", scale: 0.8,
    moves: [
      { kind: "attack", damage: 6, weight: 3, label: "Scorch" },
      { kind: "buff", strength: 2, weight: 1, label: "Feed the Flame" },
      { kind: "attack", damage: 4, burnSelf: true, weight: 2, label: "Flare" },
    ] },
  { id: "damp-tome", name: "Damp Tome", hp: [24, 30], shape: "tome", hue: "#5ab0e8", scale: 0.95,
    moves: [
      { kind: "attack", damage: 7, weight: 2, label: "Soggy Slam" },
      { kind: "status", card: "damp-page", count: 1, weight: 2, label: "Drip Pages" },
      { kind: "block", block: 8, weight: 1, label: "Swollen Cover" },
    ] },
  { id: "shelf-goblin", name: "Shelf Goblin", hp: [26, 32], shape: "goblin", hue: "#7ee08a", scale: 0.92,
    moves: [
      { kind: "attack", damage: 8, weight: 3, label: "Bookend Bash" },
      { kind: "debuff", vulnerable: 1, weight: 1, label: "Dog-Ear" },
      { kind: "block", block: 7, weight: 2, label: "Hide in Stacks" },
    ] },
  { id: "moth-cultist", name: "Moth Cultist", hp: [28, 34], shape: "moth", hue: "#ff6b9d", scale: 0.95,
    moves: [
      { kind: "buff", strength: 3, weight: 1, label: "Chant of Wings" },
      { kind: "attack", damage: 6, hits: 2, weight: 2, label: "Wing Buffet" },
      { kind: "attack", damage: 10, weight: 2, label: "Dust Dive" },
    ] },
  { id: "candle-knight", name: "Candle Knight", hp: [38, 46], shape: "knight", hue: "#ffc24d", scale: 1.05,
    moves: [
      { kind: "attack", damage: 11, weight: 3, label: "Wax Lance" },
      { kind: "block", block: 12, weight: 2, label: "Shield of Wax" },
      { kind: "attack", damage: 7, block: 6, weight: 2, label: "Guarded Thrust" },
    ] },
  { id: "ink-serpent", name: "Ink Serpent", hp: [34, 42], shape: "serpent", hue: "#9a7bff", scale: 1.0,
    moves: [
      { kind: "attack", damage: 9, weight: 3, label: "Coil Strike" },
      { kind: "debuff", weak: 2, weight: 1, label: "Blot the Eyes" },
      { kind: "attack", damage: 5, hits: 3, weight: 2, label: "Triple Flick" },
    ] },
  { id: "catalogue-golem", name: "Catalogue Golem", hp: [52, 62], shape: "golem", hue: "#b9c7d9", scale: 1.15,
    moves: [
      { kind: "attack", damage: 13, weight: 2, label: "Drawer Slam" },
      { kind: "block", block: 16, weight: 2, label: "Lock the Drawers" },
      { kind: "status", card: "torn-binding", count: 1, weight: 1, label: "Shred Bindings" },
    ] },
  { id: "lantern-wraith", name: "Lantern Wraith", hp: [36, 44], shape: "wraith", hue: "#3fd0c9", scale: 1.0,
    moves: [
      { kind: "attack", damage: 12, weight: 2, label: "Cold Light" },
      { kind: "debuff", vulnerable: 2, weight: 1, label: "Expose the Spine" },
      { kind: "buff", strength: 2, weight: 1, label: "Trim the Wick" },
    ] },
  { id: "ember-hound", name: "Ember Hound", hp: [30, 38], shape: "hound", hue: "#ff5a3c", scale: 0.98,
    moves: [
      { kind: "attack", damage: 8, weight: 3, label: "Bite of Coals" },
      { kind: "attack", damage: 4, hits: 2, weight: 2, label: "Snap Snap" },
      { kind: "buff", strength: 2, weight: 1, label: "Howl at the Hearth" },
    ] },
  { id: "paper-dragon", name: "Paper Dragon", hp: [58, 70], shape: "dragon", hue: "#f3e3c2", scale: 1.2,
    moves: [
      { kind: "attack", damage: 14, weight: 2, label: "Origami Breath" },
      { kind: "attack", damage: 6, hits: 3, weight: 2, label: "Page Storm" },
      { kind: "block", block: 14, weight: 1, label: "Folded Wings" },
    ] },
  { id: "vault-sentinel", name: "Vault Sentinel", hp: [66, 78], shape: "sentinel", hue: "#ffd166", scale: 1.22,
    moves: [
      { kind: "attack", damage: 15, weight: 3, label: "Keyblade Arc" },
      { kind: "block", block: 18, weight: 2, label: "Seal the Vault" },
      { kind: "buff", strength: 3, weight: 1, label: "Wind the Mechanism" },
    ] },
];

export const ELITE_LIBRARY = [
  { id: "grand-moth", name: "Grand Moth of the Stacks", hp: [76, 86], shape: "moth", hue: "#ff6b9d", scale: 1.35, elite: true,
    moves: [
      { kind: "attack", damage: 9, hits: 2, weight: 3, label: "Cathedral Wings" },
      { kind: "buff", strength: 3, weight: 1, label: "Dust Liturgy" },
      { kind: "debuff", weak: 2, vulnerable: 1, weight: 1, label: "Blinding Dust" },
    ] },
  { id: "furnace-librarian", name: "Furnace Librarian", hp: [84, 94], shape: "golem", hue: "#ff8a3d", scale: 1.38, elite: true,
    moves: [
      { kind: "attack", damage: 16, weight: 3, label: "Overdue!" },
      { kind: "block", block: 20, weight: 2, label: "Iron Shelves" },
      { kind: "status", card: "damp-page", count: 2, weight: 1, label: "Flood the Returns" },
    ] },
  { id: "tide-serpent", name: "Tide Serpent", hp: [80, 90], shape: "serpent", hue: "#3fd0c9", scale: 1.34, elite: true,
    moves: [
      { kind: "attack", damage: 11, hits: 2, weight: 2, label: "Twin Currents" },
      { kind: "attack", damage: 18, weight: 2, label: "Drowning Coil" },
      { kind: "debuff", weak: 2, weight: 1, label: "Salt in the Eyes" },
    ] },
];

export const BOSS_LIBRARY = [
  { id: "the-unwritten", name: "THE UNWRITTEN", hp: [150, 162], shape: "boss", hue: "#ff5a3c", scale: 1.62, boss: true,
    moves: [
      { kind: "attack", damage: 14, weight: 3, label: "Erase a Chapter" },
      { kind: "attack", damage: 7, hits: 3, weight: 2, label: "Tornado of Pages" },
      { kind: "buff", strength: 3, block: 12, weight: 1, label: "Rewrite Itself" },
      { kind: "status", card: "torn-binding", count: 2, weight: 1, label: "Unbind the World" },
      { kind: "debuff", weak: 2, vulnerable: 2, weight: 1, label: "The Blank Stare" },
    ] },
];

export const ENEMIES_BY_ID = Object.fromEntries(
  [...ENEMY_LIBRARY, ...ELITE_LIBRARY, ...BOSS_LIBRARY].map((enemy) => [enemy.id, enemy])
);

// Encounter tables by act depth (floor band). Each entry is a list of ids.
export const ENCOUNTER_TABLES = [
  [["ink-mite", "ink-mite"], ["ash-wisp", "ink-mite"], ["damp-tome"], ["shelf-goblin"], ["ash-wisp", "ash-wisp"]],
  [["moth-cultist", "ink-mite"], ["candle-knight"], ["ink-serpent"], ["ember-hound", "ash-wisp"], ["damp-tome", "shelf-goblin"]],
  [["catalogue-golem"], ["lantern-wraith", "moth-cultist"], ["paper-dragon"], ["vault-sentinel"], ["ember-hound", "ember-hound"], ["candle-knight", "lantern-wraith"]],
];

export function encounterForFloor(rng, floor, kind) {
  if (kind === "boss") return [rng.pick(BOSS_LIBRARY).id];
  if (kind === "elite") {
    const elite = rng.pick(ELITE_LIBRARY).id;
    return floor > 9 && rng.chance(0.5) ? [elite, "ash-wisp"] : [elite];
  }
  const band = floor <= 4 ? 0 : floor <= 9 ? 1 : 2;
  return rng.pick(ENCOUNTER_TABLES[band]).slice();
}

let enemyCounter = 0;
export function spawnEnemy(enemyId, rng, floor) {
  const def = ENEMIES_BY_ID[enemyId];
  enemyCounter += 1;
  const scaleBonus = def.boss ? 0 : Math.floor(floor / 4) * 3;
  const maxHp = rng.int(def.hp[0], def.hp[1]) + scaleBonus;
  return {
    uid: "e" + enemyCounter,
    id: def.id,
    name: def.name,
    shape: def.shape,
    hue: def.hue,
    scale: def.scale,
    elite: Boolean(def.elite),
    boss: Boolean(def.boss),
    maxHp,
    hp: maxHp,
    block: 0,
    statuses: { burn: 0, weak: 0, vulnerable: 0, strength: 0 },
    intent: null,
    lastMoveKind: null,
    hitFlash: false,
  };
}

export function rollIntent(enemy, rng) {
  const def = ENEMIES_BY_ID[enemy.id];
  let moves = def.moves;
  // Avoid repeating a pure buff three turns running; keeps pressure honest.
  if (enemy.lastMoveKind === "buff") {
    const filtered = moves.filter((move) => move.kind !== "buff");
    if (filtered.length) moves = filtered;
  }
  const move = rng.weighted(moves.map((m) => ({ value: m, weight: m.weight })));
  enemy.intent = Object.assign({}, move);
  enemy.lastMoveKind = move.kind;
  return enemy.intent;
}

export function intentDamage(enemy) {
  if (!enemy.intent || enemy.intent.kind !== "attack") return 0;
  let damage = enemy.intent.damage + (enemy.statuses.strength || 0);
  if (enemy.statuses.weak > 0) damage = Math.floor(damage * 0.75);
  return Math.max(0, damage);
}

export function describeIntent(enemy) {
  const intent = enemy.intent;
  if (!intent) return { icon: "❔", text: "…", cssClass: "intent-buff" };
  if (intent.kind === "attack") {
    const hits = intent.hits || 1;
    return {
      icon: "⚔️",
      text: intentDamage(enemy) + (hits > 1 ? " ×" + hits : "") + " " + intent.label,
      cssClass: "intent-attack",
    };
  }
  if (intent.kind === "block") return { icon: "🛡️", text: intent.block + " " + intent.label, cssClass: "intent-block" };
  if (intent.kind === "buff") return { icon: "⬆️", text: intent.label, cssClass: "intent-buff" };
  if (intent.kind === "debuff") return { icon: "⬇️", text: intent.label, cssClass: "intent-debuff" };
  if (intent.kind === "status") return { icon: "🃏", text: intent.label, cssClass: "intent-debuff" };
  return { icon: "✦", text: intent.label, cssClass: "intent-buff" };
}
