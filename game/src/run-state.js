// Run state: one keeper, one deck, one climb. Owns gold, HP, relics,
// the map position and every non-combat reward, rest, shop and event.

import { makeRng } from "./rng.js";
import { starterDeckIds, makeCardInstance, rollDraftChoices, cardPrice, draftPool } from "./cards.js";
import { generateMap, availableNodeIds } from "./map-gen.js";
import { rollRelicChoices, relicPrice, hasRelic, RELICS_BY_ID } from "./relics.js";
import { rollEvent } from "./events.js";

export function newRun(seedWord) {
  const rng = makeRng(seedWord);
  const run = {
    seed: seedWord,
    rng,
    hp: 80,
    maxHp: 80,
    gold: 99,
    floor: 0,
    deck: starterDeckIds().map((id) => makeCardInstance(id, false)),
    relics: ["brass-bookmark"],
    map: generateMap(rng),
    currentNodeId: null,
    seenEvents: [],
    stats: { battlesWon: 0, elitesSlain: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0 },
    removeCost: 75,
  };
  return run;
}

export function healRun(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}

export function damageRun(run, amount) {
  run.hp = Math.max(0, run.hp - amount);
  return run.hp <= 0;
}

export function gainGold(run, amount) {
  run.gold = Math.max(0, run.gold + amount);
  if (amount > 0) run.stats.goldEarned += amount;
}

export function addRelicToRun(run, relicId) {
  if (run.relics.includes(relicId)) return false;
  run.relics.push(relicId);
  if (relicId === "iron-ribbon") {
    run.maxHp += 8;
    run.hp += 8;
  }
  return true;
}

export function enterNode(run, nodeId) {
  const node = run.map.nodes.get(nodeId);
  node.visited = true;
  run.currentNodeId = nodeId;
  run.floor = node.row + 1;
  return node;
}

export function reachableNodes(run) {
  return availableNodeIds(run.map, run.currentNodeId);
}

export function rollCombatReward(run, kind) {
  const rng = run.rng;
  let gold = kind === "boss" ? rng.int(120, 160)
    : kind === "elite" ? rng.int(55, 85)
    : rng.int(16, 34);
  if (hasRelic(run, "golden-ledger")) gold = Math.round(gold * 1.25);
  const choiceCount = hasRelic(run, "gilded-index") ? 4 : 3;
  const cards = rollDraftChoices(rng, choiceCount, kind === "elite" ? 0.12 : kind === "boss" ? 0.3 : 0);
  const relics = kind === "elite" || kind === "boss"
    ? rollRelicChoices(rng, run.relics, 1)
    : rng.chance(0.12) ? rollRelicChoices(rng, run.relics, 1) : [];
  return { gold, cards, relics, kind };
}

export function rollTreasureReward(run) {
  return {
    gold: run.rng.int(30, 60),
    cards: [],
    relics: rollRelicChoices(run.rng, run.relics, 3),
    kind: "treasure",
    pickOneRelic: true,
  };
}

export function restHealAmount(run) {
  const base = Math.round(run.maxHp * 0.3);
  return base + (hasRelic(run, "lantern-of-returns") ? 12 : 0);
}

export function upgradableCards(run) {
  return run.deck.filter((card) => !card.upgraded && card.id !== "damp-page" && card.id !== "torn-binding");
}

export function upgradeCardInDeck(run, uid) {
  const card = run.deck.find((entry) => entry.uid === uid);
  if (card && !card.upgraded) card.upgraded = true;
  return card;
}

export function removeCardFromDeck(run, uid) {
  const index = run.deck.findIndex((entry) => entry.uid === uid);
  if (index >= 0) return run.deck.splice(index, 1)[0];
  return null;
}

export function rollShopStock(run) {
  const rng = run.rng;
  const cards = rollDraftChoices(rng, 4, 0.06).map((instance) => ({
    instance,
    price: cardPrice(instance, rng),
    sold: false,
  }));
  const relics = rollRelicChoices(rng, run.relics, 2).map((relicId) => ({
    relicId,
    price: relicPrice(relicId, rng),
    sold: false,
  }));
  return { cards, relics, removePrice: run.removeCost, removeUsed: false };
}

export function nextEventForRun(run) {
  const event = rollEvent(run.rng, run.seenEvents);
  run.seenEvents.push(event.id);
  return event;
}

// Applies an event option's declared effects; returns human-readable lines.
export function applyEventEffects(run, effects) {
  const lines = [];
  const rng = run.rng;
  if (effects.gold) {
    gainGold(run, effects.gold);
    lines.push(effects.gold > 0 ? "Gained " + effects.gold + " gold." : "Paid " + Math.abs(effects.gold) + " gold.");
  }
  if (effects.maxHp) {
    run.maxHp = Math.max(20, run.maxHp + effects.maxHp);
    run.hp = Math.min(run.hp, run.maxHp);
    lines.push((effects.maxHp > 0 ? "Max HP +" : "Max HP ") + effects.maxHp + ".");
  }
  if (effects.hp) {
    if (effects.hp > 0) lines.push("Healed " + healRun(run, effects.hp) + " HP.");
    else {
      damageRun(run, Math.abs(effects.hp));
      lines.push("Lost " + Math.abs(effects.hp) + " HP.");
    }
  }
  if (effects.upgradeRandom) {
    for (let i = 0; i < effects.upgradeRandom; i++) {
      const pool = upgradableCards(run);
      if (!pool.length) break;
      const card = rng.pick(pool);
      card.upgraded = true;
      lines.push("Upgraded a card in your deck.");
    }
  }
  if (effects.removeRandom) {
    for (let i = 0; i < effects.removeRandom; i++) {
      if (run.deck.length <= 5) break;
      const card = rng.pick(run.deck);
      removeCardFromDeck(run, card.uid);
      lines.push("A card leaves your deck forever.");
    }
  }
  if (effects.addCard) {
    run.deck.push(makeCardInstance(effects.addCard, false));
    lines.push("A soggy page joins your deck.");
  }
  if (effects.addRare) {
    const rare = rng.pick(draftPool("rare"));
    run.deck.push(makeCardInstance(rare.id, false));
    lines.push("Learned " + rare.name + ".");
  }
  if (effects.relic) {
    const choices = rollRelicChoices(rng, run.relics, 1);
    if (choices.length && addRelicToRun(run, choices[0])) {
      lines.push("Gained relic: " + RELICS_BY_ID[choices[0]].name + ".");
    } else {
      gainGold(run, 60);
      lines.push("No relic remained; took 60 gold instead.");
    }
  }
  if (!lines.length) lines.push("The archive keeps its secret.");
  return lines;
}

export function runSummary(run, victory) {
  return {
    victory,
    floor: run.floor,
    battlesWon: run.stats.battlesWon,
    elitesSlain: run.stats.elitesSlain,
    cardsInDeck: run.deck.length,
    relics: run.relics.length,
    goldEarned: run.stats.goldEarned,
    hpLeft: run.hp,
    seed: run.seed,
  };
}
