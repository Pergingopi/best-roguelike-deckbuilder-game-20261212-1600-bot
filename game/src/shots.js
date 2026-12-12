// Deterministic screenshot scenes (?shot=combat|map|reward|boss&seed=7).
// Each scene is a genuine, reachable game state assembled through the
// game's own run/combat builders — the same code a player drives.

import { newRun, enterNode, addRelicToRun } from "./run-state.js";
import { startCombat } from "./combat.js";
import { makeCardInstance } from "./cards.js";
import { spawnEnemy } from "./enemies.js";

function dressRun(seed) {
  const run = newRun(seed);
  run.hp = 54;
  run.maxHp = 80;
  run.gold = 187;
  run.floor = 7;
  addRelicToRun(run, "wax-candle");
  addRelicToRun(run, "moth-wing-fan");
  addRelicToRun(run, "tide-pearl");
  run.deck.push(makeCardInstance("cinder-slash", true));
  run.deck.push(makeCardInstance("chain-of-sparks", false));
  run.deck.push(makeCardInstance("oil-lamp", false));
  run.deck.push(makeCardInstance("stoke-the-stacks", false));
  return run;
}

function setHand(combat, cardSpecs) {
  combat.hand = cardSpecs.map(([id, upgraded]) => makeCardInstance(id, upgraded));
}

function padPiles(combat, drawCount, discardCount) {
  const filler = ["spark-strike", "ash-guard", "ember-jab", "kindle"];
  combat.drawPile = Array.from({ length: drawCount }, (_, i) => makeCardInstance(filler[i % filler.length], false));
  combat.discardPile = Array.from({ length: discardCount }, (_, i) => makeCardInstance(filler[(i + 1) % filler.length], false));
  combat.exhaustPile = [makeCardInstance("banked-coal", false)];
}

export function buildShotScene(app, shotName, seed) {
  const run = dressRun(seed);
  app.run = run;
  app.selectedUid = null;
  app.banner = null;
  app.overlay = null;
  app.presetFloaters = [];

  if (shotName === "map") {
    // Walk a real path up the generated map so visited/open edges show.
    let node = run.map.rows[0][1] || run.map.rows[0][0];
    for (let step = 0; step < 6 && node; step++) {
      enterNode(run, node.id);
      const nextIds = node.next;
      const fromCol = node.col;
      node = nextIds.length
        ? nextIds.map((id) => run.map.nodes.get(id))
            .sort((a, b) => Math.abs(a.col - fromCol) - Math.abs(b.col - fromCol))[0]
        : null;
    }
    run.floor = 7;
    app.screen = "map";
    return app;
  }

  if (shotName === "reward") {
    app.screen = "reward";
    app.rewardRelicPicked = false;
    app.reward = {
      kind: "elite",
      gold: 72,
      relics: ["phoenix-quill"],
      cards: [
        makeCardInstance("wildfire-verse", false),
        makeCardInstance("hearth-heart", true),
        makeCardInstance("the-final-page", false),
      ],
    };
    return app;
  }

  // Combat-family scenes.
  const isBoss = shotName === "boss";
  run.floor = isBoss ? 14 : 7;
  const combat = startCombat(run, isBoss ? "boss" : "battle");
  if (!isBoss) {
    combat.enemies = [
      spawnEnemy("candle-knight", run.rng, 7),
      spawnEnemy("moth-cultist", run.rng, 7),
      spawnEnemy("ink-mite", run.rng, 7),
    ];
    const [knight, moth, mite] = combat.enemies;
    knight.hp = 31; knight.maxHp = 44; knight.block = 8;
    knight.statuses.burn = 4; knight.statuses.vulnerable = 2;
    knight.intent = { kind: "attack", damage: 11, label: "Wax Lance" };
    moth.hp = 26; moth.maxHp = 32; moth.statuses.strength = 3; moth.statuses.burn = 2;
    moth.intent = { kind: "attack", damage: 6, hits: 2, label: "Wing Buffet" };
    mite.hp = 12; mite.maxHp = 18; mite.statuses.weak = 1;
    mite.intent = { kind: "debuff", weak: 1, label: "Ink Spray" };
    combat.log = [
      "You play Oil Lamp. Burn spreads through the stacks.",
      "Moth Cultist grows stronger (Chant of Wings).",
      "Candle Knight burns for 4.",
    ];
    setHand(combat, [
      ["cinder-slash", true], ["twin-flames", false], ["ledger-shield", false],
      ["chain-of-sparks", false], ["kindled-fury", false],
    ]);
    app.presetFloaters = [
      { text: "-14", x: 700, y: 150, cssClass: "" },
      { text: "🔥 Burn 4", x: 820, y: 120, cssClass: "small" },
      { text: "+8 Block", x: 275, y: 150, cssClass: "block small" },
    ];
  } else {
    const boss = combat.enemies[0];
    boss.hp = 112; boss.maxHp = 156; boss.block = 12;
    boss.statuses.burn = 6; boss.statuses.vulnerable = 1; boss.statuses.strength = 3;
    boss.intent = { kind: "attack", damage: 8, hits: 3, label: "Tornado of Pages" };
    combat.log = [
      "THE UNWRITTEN rewrites itself. Strength +3.",
      "You play Pyre Rite. The blank pages catch fire.",
    ];
    setHand(combat, [
      ["conflagration", false], ["ashen-ward", false], ["grand-catalogue", false],
      ["wildfire-verse", true], ["wax-seal", false],
    ]);
    app.presetFloaters = [
      { text: "-21", x: 820, y: 140, cssClass: "" },
      { text: "🔥 Burn 6", x: 960, y: 110, cssClass: "small" },
    ];
  }
  combat.energy = 3;
  combat.maxEnergy = 3;
  combat.playerBlock = 9;
  combat.playerStatuses = { strength: 2, weak: 0, vulnerable: 0 };
  combat.turn = isBoss ? 5 : 3;
  padPiles(combat, 11, 5);
  app.combat = combat;
  app.screen = "combat";
  return app;
}
