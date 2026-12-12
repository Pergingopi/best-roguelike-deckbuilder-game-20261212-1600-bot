// Turn-based combat: energy, Block, Burn / Weak / Vulnerable / Strength,
// exhaust and retain, powers that tick, relic hooks, and enemy intents
// that resolve exactly as telegraphed. Pure state transitions — the
// renderer only reads this state, and events drive floaters and sound.

import { cardDef, makeCardInstance, needsTarget } from "./cards.js";
import { encounterForFloor, spawnEnemy, rollIntent, intentDamage } from "./enemies.js";
import { hasRelic } from "./relics.js";
import { healRun } from "./run-state.js";

export function startCombat(run, kind) {
  const rng = run.rng;
  const enemyIds = encounterForFloor(rng, run.floor, kind);
  const combat = {
    run,
    kind,
    enemies: enemyIds.map((id) => spawnEnemy(id, rng, run.floor)),
    drawPile: rng.shuffle(run.deck.map((card) => ({ ...card }))),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    energy: 0,
    maxEnergy: 3 + (hasRelic(run, "ashen-crown") ? 1 : 0),
    turn: 0,
    playerBlock: 0,
    playerStatuses: { strength: 0, weak: 0, vulnerable: 0 },
    powers: {},
    cardsPlayedThisTurn: 0,
    firstAttackDone: false,
    quietBellUsed: false,
    phase: "player",
    over: false,
    victory: false,
    log: [],
    events: [],
  };
  if (hasRelic(run, "wax-candle")) combat.playerBlock += 6;
  if (hasRelic(run, "inkstone")) combat.playerStatuses.strength += 1;
  if (hasRelic(run, "ashen-crown")) {
    for (const enemy of combat.enemies) enemy.statuses.strength += 1;
  }
  if (hasRelic(run, "bottled-storm")) {
    for (const enemy of combat.enemies) enemy.statuses.burn += 4;
    pushLog(combat, "The Bottled Storm breaks: 4 Burn on all enemies.");
  }
  for (const enemy of combat.enemies) rollIntent(enemy, rng);
  beginPlayerTurn(combat, true);
  return combat;
}

function pushLog(combat, line) {
  combat.log.push(line);
  if (combat.log.length > 5) combat.log.shift();
}

function emit(combat, type, payload) {
  combat.events.push(Object.assign({ type }, payload || {}));
}

export function drainEvents(combat) {
  const events = combat.events;
  combat.events = [];
  return events;
}

export function livingEnemies(combat) {
  return combat.enemies.filter((enemy) => enemy.hp > 0);
}

function beginPlayerTurn(combat, firstTurn) {
  const run = combat.run;
  combat.turn += 1;
  combat.phase = "player";
  combat.cardsPlayedThisTurn = 0;
  if (!firstTurn) {
    const kept = hasRelic(run, "heart-of-the-vault") ? Math.min(15, combat.playerBlock) : 0;
    combat.playerBlock = kept;
  }
  combat.energy = combat.maxEnergy
    + (combat.powers.energyEachTurn || 0)
    + (firstTurn && hasRelic(run, "tide-pearl") ? 1 : 0);
  if (combat.powers.blockEachTurn) {
    combat.playerBlock += combat.powers.blockEachTurn;
    emit(combat, "block", { target: "player", amount: combat.powers.blockEachTurn });
  }
  if (combat.powers.burnEachTurn) {
    for (const enemy of livingEnemies(combat)) enemy.statuses.burn += combat.powers.burnEachTurn;
    pushLog(combat, "Slow Combustion smoulders: Burn on all enemies.");
  }
  let drawCount = 5;
  if (firstTurn && hasRelic(run, "brass-bookmark")) drawCount += 1;
  drawCards(combat, drawCount);
  emit(combat, "turn", { turn: combat.turn });
}

export function drawCards(combat, count) {
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) break;
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) break;
      combat.drawPile = combat.run.rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      pushLog(combat, "Discard shuffled back into the deck.");
    }
    combat.hand.push(combat.drawPile.pop());
    drawn += 1;
  }
  return drawn;
}

function modifiedDamage(combat, base, target) {
  let damage = base + combat.playerStatuses.strength;
  if (combat.playerStatuses.weak > 0) damage = Math.floor(damage * 0.75);
  if (target && target.statuses.vulnerable > 0) damage = Math.floor(damage * 1.5);
  return Math.max(0, damage);
}

function damageEnemy(combat, enemy, rawDamage, sourceLabel) {
  if (enemy.hp <= 0) return 0;
  const blocked = Math.min(enemy.block, rawDamage);
  enemy.block -= blocked;
  const dealt = rawDamage - blocked;
  enemy.hp = Math.max(0, enemy.hp - dealt);
  combat.run.stats.damageDealt += dealt;
  enemy.hitFlash = true;
  emit(combat, "damage", { target: enemy.uid, amount: rawDamage, blocked, killed: enemy.hp <= 0 });
  if (enemy.hp <= 0) {
    pushLog(combat, enemy.name + " crumbles to ash" + (sourceLabel ? " (" + sourceLabel + ")" : "") + ".");
    emit(combat, "kill", { target: enemy.uid });
  }
  return dealt;
}

function damagePlayer(combat, rawDamage, sourceName) {
  const run = combat.run;
  let incoming = rawDamage;
  if (combat.playerStatuses.vulnerable > 0) incoming = Math.floor(incoming * 1.5);
  if (hasRelic(run, "quiet-bell") && !combat.quietBellUsed && incoming > 0) {
    combat.quietBellUsed = true;
    incoming = Math.max(0, incoming - 6);
    pushLog(combat, "The Quiet Bell tolls: 6 damage silenced.");
  }
  const blocked = Math.min(combat.playerBlock, incoming);
  combat.playerBlock -= blocked;
  const dealt = incoming - blocked;
  run.hp = Math.max(0, run.hp - dealt);
  emit(combat, "playerDamage", { amount: incoming, blocked, dealt });
  if (dealt > 0 && combat.powers.strengthOnHit) {
    combat.playerStatuses.strength += combat.powers.strengthOnHit;
    pushLog(combat, "Archivist's Rage: +" + combat.powers.strengthOnHit + " Strength.");
  }
  if (sourceName) pushLog(combat, sourceName + " hits you for " + dealt + (blocked ? " (" + blocked + " blocked)" : "") + ".");
  return dealt;
}

function gainBlock(combat, amount, fromCard) {
  combat.playerBlock += amount;
  emit(combat, "block", { target: "player", amount });
  if (fromCard && hasRelic(combat.run, "serpent-scale")) {
    const targets = livingEnemies(combat);
    if (targets.length) {
      const victim = combat.run.rng.pick(targets);
      damageEnemy(combat, victim, 2, "Serpent Scale");
    }
  }
}

export function canPlayCard(combat, instance) {
  if (combat.over || combat.phase !== "player") return false;
  const def = cardDef(instance);
  if (def.unplayable) return false;
  return def.cost <= combat.energy;
}

export function playCard(combat, uid, targetUid) {
  const index = combat.hand.findIndex((card) => card.uid === uid);
  if (index < 0) return { ok: false, reason: "That card is not in your hand." };
  const instance = combat.hand[index];
  const def = cardDef(instance);
  if (def.unplayable) return { ok: false, reason: def.name + " cannot be played." };
  if (def.cost > combat.energy) return { ok: false, reason: "Not enough Energy." };
  let target = null;
  if (needsTarget(instance)) {
    target = combat.enemies.find((enemy) => enemy.uid === targetUid && enemy.hp > 0) || null;
    if (!target) return { ok: false, reason: "Choose a target." };
  }
  combat.hand.splice(index, 1);
  combat.energy -= def.cost;
  combat.cardsPlayedThisTurn += 1;
  combat.run.stats.cardsPlayed += 1;
  emit(combat, "play", { cardId: def.id, cardType: def.type });
  pushLog(combat, "You play " + def.name + (instance.upgraded ? "+" : "") + ".");

  const wasFirstAttack = def.type === "attack" && !combat.firstAttackDone;
  if (def.type === "attack") combat.firstAttackDone = true;

  // --- Damage (single target, all enemies, splashes, scaling) ---
  let killedTarget = false;
  if (def.damage) {
    let base = def.damage + (def.perCardPlayed ? def.perCardPlayed * (combat.cardsPlayedThisTurn - 1) : 0);
    const hits = def.hits || 1;
    const targets = def.allEnemies ? livingEnemies(combat) : [target];
    for (const victim of targets) {
      for (let hit = 0; hit < hits; hit++) {
        if (victim.hp <= 0) break;
        damageEnemy(combat, victim, modifiedDamage(combat, base, victim), def.name);
      }
      if (victim === target && victim.hp <= 0) killedTarget = true;
    }
    if (def.splash && target) {
      for (const other of livingEnemies(combat)) {
        if (other !== target) damageEnemy(combat, other, def.splash, def.name);
      }
    }
    if (wasFirstAttack && hasRelic(combat.run, "moth-wing-fan")) {
      for (const victim of livingEnemies(combat)) victim.statuses.burn += 3;
      pushLog(combat, "Moth-Wing Fan: 3 Burn fanned onto all enemies.");
    }
  }

  // --- Statuses on enemies ---
  if (target && target.hp > 0) {
    if (def.burn) target.statuses.burn += def.burn;
    if (def.weak) target.statuses.weak += def.weak;
    if (def.vulnerable) target.statuses.vulnerable += def.vulnerable;
  }
  if (def.burnAll) for (const enemy of livingEnemies(combat)) enemy.statuses.burn += def.burnAll;
  if (def.weakAll) for (const enemy of livingEnemies(combat)) enemy.statuses.weak += def.weakAll;

  // --- Self effects ---
  if (def.block) gainBlock(combat, def.block, true);
  if (def.blockPerBurn) {
    const totalBurn = livingEnemies(combat).reduce((sum, enemy) => sum + enemy.statuses.burn, 0);
    gainBlock(combat, totalBurn * def.blockPerBurn, true);
    pushLog(combat, "Ashen Ward drinks the Burn: " + totalBurn * def.blockPerBurn + " Block.");
  }
  if (def.strength) combat.playerStatuses.strength += def.strength;
  if (def.energy) combat.energy += def.energy;
  if (def.heal) {
    const healed = healRun(combat.run, def.heal);
    emit(combat, "heal", { amount: healed });
  }
  if (def.draw) drawCards(combat, def.draw);
  if (def.discardRandom && combat.hand.length) {
    const victim = combat.run.rng.pick(combat.hand);
    combat.hand = combat.hand.filter((card) => card.uid !== victim.uid);
    combat.discardPile.push(victim);
    pushLog(combat, "Discarded a card at random.");
  }
  if (killedTarget && (def.energyOnKill || def.drawOnKill)) {
    combat.energy += def.energyOnKill || 0;
    if (def.drawOnKill) drawCards(combat, def.drawOnKill);
    pushLog(combat, def.name + " feeds on the kill.");
  }

  // --- Powers stay in play; everything else discards or exhausts ---
  if (def.type === "power" && def.power) {
    const amount = def.powerAmount || 1;
    if (def.power === "drawOnExhaust") combat.powers.drawOnExhaust = true;
    else combat.powers[def.power] = (combat.powers[def.power] || 0) + amount;
    emit(combat, "power", { cardId: def.id });
    if (hasRelic(combat.run, "phoenix-quill")) drawCards(combat, 1);
  } else if (def.exhaust) {
    exhaustCard(combat, instance);
  } else {
    combat.discardPile.push(instance);
  }

  checkCombatEnd(combat);
  return { ok: true };
}

function exhaustCard(combat, instance) {
  combat.exhaustPile.push(instance);
  emit(combat, "exhaust", { cardId: instance.id });
  if (combat.powers.drawOnExhaust) drawCards(combat, 1);
}

export function endPlayerTurn(combat) {
  if (combat.over || combat.phase !== "player") return;
  if (combat.powers.healEachTurn) {
    const healed = healRun(combat.run, combat.powers.healEachTurn);
    if (healed) emit(combat, "heal", { amount: healed });
  }
  // Hand: retain stays, status pages exhaust, the rest discards.
  const kept = [];
  for (const card of combat.hand) {
    const def = cardDef(card);
    if (def.retain) kept.push(card);
    else if (def.statusCard && def.exhaust) exhaustCard(combat, card);
    else combat.discardPile.push(card);
  }
  combat.hand = kept;
  combat.phase = "enemy";
  runEnemyPhase(combat);
  if (combat.over) return;
  // Status clocks tick down at the end of the round.
  for (const enemy of combat.enemies) {
    enemy.statuses.weak = Math.max(0, enemy.statuses.weak - 1);
    enemy.statuses.vulnerable = Math.max(0, enemy.statuses.vulnerable - 1);
    enemy.block = 0;
  }
  combat.playerStatuses.weak = Math.max(0, combat.playerStatuses.weak - 1);
  combat.playerStatuses.vulnerable = Math.max(0, combat.playerStatuses.vulnerable - 1);
  for (const enemy of livingEnemies(combat)) rollIntent(enemy, combat.run.rng);
  beginPlayerTurn(combat, false);
}

function runEnemyPhase(combat) {
  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0) continue;
    // Burn bites before the enemy acts, then fades by one.
    if (enemy.statuses.burn > 0) {
      const burnDamage = enemy.statuses.burn;
      enemy.statuses.burn -= 1;
      pushLog(combat, enemy.name + " burns for " + burnDamage + ".");
      emit(combat, "burn", { target: enemy.uid, amount: burnDamage });
      damageEnemy(combat, enemy, burnDamage, "Burn");
      if (enemy.hp <= 0) continue;
    }
    const intent = enemy.intent;
    if (!intent) continue;
    emit(combat, "enemyAct", { target: enemy.uid, kind: intent.kind });
    if (intent.kind === "attack") {
      const hits = intent.hits || 1;
      for (let hit = 0; hit < hits; hit++) {
        damagePlayer(combat, intentDamage(enemy), hits > 1 ? null : enemy.name);
        if (combat.run.hp <= 0) break;
      }
      if (hits > 1) pushLog(combat, enemy.name + " strikes " + hits + " times.");
      if (intent.block) enemy.block += intent.block;
    } else if (intent.kind === "block") {
      enemy.block += intent.block;
      pushLog(combat, enemy.name + " gains " + intent.block + " Block.");
    } else if (intent.kind === "buff") {
      if (intent.strength) enemy.statuses.strength += intent.strength;
      if (intent.block) enemy.block += intent.block;
      pushLog(combat, enemy.name + " grows stronger (" + intent.label + ").");
    } else if (intent.kind === "debuff") {
      if (intent.weak) combat.playerStatuses.weak += intent.weak;
      if (intent.vulnerable) combat.playerStatuses.vulnerable += intent.vulnerable;
      pushLog(combat, enemy.name + " afflicts you (" + intent.label + ").");
    } else if (intent.kind === "status") {
      for (let i = 0; i < (intent.count || 1); i++) {
        combat.discardPile.push(makeCardInstance(intent.card, false));
      }
      pushLog(combat, enemy.name + " stuffs junk into your discard pile.");
    }
    if (checkCombatEnd(combat)) return;
  }
  checkCombatEnd(combat);
}

export function checkCombatEnd(combat) {
  if (combat.over) return true;
  if (combat.run.hp <= 0) {
    combat.over = true;
    combat.victory = false;
    emit(combat, "defeat", {});
    return true;
  }
  if (livingEnemies(combat).length === 0) {
    combat.over = true;
    combat.victory = true;
    combat.run.stats.battlesWon += 1;
    if (combat.kind === "elite") combat.run.stats.elitesSlain += 1;
    if (hasRelic(combat.run, "ember-locket")) healRun(combat.run, 2);
    emit(combat, "victory", {});
    return true;
  }
  return false;
}

export function totalBurnOnEnemies(combat) {
  return livingEnemies(combat).reduce((sum, enemy) => sum + enemy.statuses.burn, 0);
}
