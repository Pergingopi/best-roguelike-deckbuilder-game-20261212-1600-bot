// Combat arena rendering: keeper on the left, intent-telegraphing
// enemies on the right, fanned hand along the bottom, energy orb,
// draw/discard piles and the End Turn bell.

import { cardHtml, statusChipsHtml, hpBarHtml, blockBadgeHtml } from "./render-cards.js";
import { enemySpriteSvg, keeperSpriteSvg } from "./sprites.js";
import { describeIntent } from "./enemies.js";
import { canPlayCard, livingEnemies } from "./combat.js";
import { needsTarget } from "./cards.js";

function enemySlotHtml(app, enemy, index, total) {
  const combat = app.combat;
  const intent = describeIntent(enemy);
  const selected = app.selectedUid
    ? combat.hand.find((card) => card.uid === app.selectedUid)
    : null;
  const targetable = Boolean(selected && needsTarget(selected) && enemy.hp > 0);
  const spread = total === 1 ? [820] : total === 2 ? [700, 950] : [600, 820, 1040];
  const left = spread[index] || 820;
  const top = enemy.boss ? 66 : 104 + (index % 2) * 26;
  const width = enemy.boss ? 300 : 230;
  return (
    '<div class="combatant enemy-slot' + (targetable ? " targetable" : "") +
    (enemy.hitFlash ? " hit" : "") + '" data-action="target-enemy" data-uid="' + enemy.uid +
    '" style="left:' + (left - width / 2) + "px;top:" + top + "px;width:" + width + 'px">' +
    '<div class="intent-badge ' + intent.cssClass + '" title="Intent: what this enemy will do">' +
    '<span class="intent-ico">' + intent.icon + "</span>" + intent.text + "</div>" +
    enemySpriteSvg(enemy) +
    blockBadgeHtml(enemy.block) +
    '<div class="combatant-name">' + (enemy.elite ? "💀 " : "") + enemy.name + "</div>" +
    hpBarHtml(enemy.hp, enemy.maxHp, false) +
    statusChipsHtml(enemy.statuses) +
    "</div>"
  );
}

function playerSlotHtml(app) {
  const run = app.run;
  const combat = app.combat;
  return (
    '<div class="combatant" style="left:150px;top:118px;width:250px">' +
    keeperSpriteSvg() +
    blockBadgeHtml(combat.playerBlock) +
    '<div class="combatant-name">🔥 The Keeper</div>' +
    hpBarHtml(run.hp, run.maxHp, true) +
    statusChipsHtml(combat.playerStatuses) +
    "</div>"
  );
}

function handHtml(app) {
  const combat = app.combat;
  const count = combat.hand.length;
  const cards = combat.hand.map((instance, index) => {
    const playable = canPlayCard(combat, instance);
    const angle = count > 1 ? (index - (count - 1) / 2) * 4.2 : 0;
    const lift = count > 1 ? Math.abs(index - (count - 1) / 2) * 7 : 0;
    return cardHtml(instance, {
      playable,
      unplayable: !playable,
      selected: app.selectedUid === instance.uid,
      keyLabel: String(index + 1),
      action: "hand-card",
      style: "transform: rotate(" + angle + "deg) translateY(" + lift + "px)",
    });
  });
  return '<div class="hand-row">' + cards.join("") + "</div>";
}

function pileHtml(kind, count, label) {
  const icon = kind === "draw" ? "🂠" : "♻️";
  const name = kind === "draw" ? "draw pile" : "discard pile";
  return (
    '<div class="pile pile-' + kind + '" data-action="view-pile" data-pile="' + kind +
    '" title="Click to inspect the ' + name + ' (' + count + ' cards)"><div class="pile-stack">' + icon +
    '<span class="pile-count">' + count + '</span></div><div class="pile-label">' + label + "</div></div>"
  );
}

export function combatScreenHtml(app) {
  const combat = app.combat;
  const enemies = livingEnemies(combat);
  const logLines = combat.log.slice(-4).map((line) => "<div>" + line + "</div>").join("");
  const banner = app.banner ? '<div class="turn-banner">' + app.banner + "</div>" : "";
  const selected = app.selectedUid
    ? combat.hand.find((card) => card.uid === app.selectedUid)
    : null;
  const hint = selected
    ? '<div class="target-hint">Choose a target for your card — or press Esc to cancel</div>'
    : "";
  const powers = Object.keys(combat.powers).length
    ? '<div class="exhaust-note" style="bottom:196px">✦ ' + Object.keys(combat.powers).length + " power(s) in play</div>"
    : "";
  return (
    '<div class="combat-arena">' +
    '<div class="shelf-silhouette"></div>' +
    (logLines ? '<div class="combat-log">' + logLines + "</div>" : "") +
    hint + banner +
    playerSlotHtml(app) +
    enemies.map((enemy, index) => enemySlotHtml(app, enemy, index, enemies.length)).join("") +
    '<div class="energy-orb" title="Energy: spend it on cards, refills each turn">' +
    '<div><div class="energy-num">' + combat.energy + '</div><div class="energy-cap">/ ' +
    combat.maxEnergy + "</div></div></div>" +
    '<div class="energy-label">ENERGY</div>' +
    pileHtml("draw", combat.drawPile.length, "DRAW PILE") +
    pileHtml("discard", combat.discardPile.length, "DISCARD") +
    '<div class="exhaust-note exhaust-pile" data-action="view-pile" data-pile="exhaust" ' +
    'title="Click to inspect the exhaust pile (' + combat.exhaustPile.length + ' cards)">🕳️ ' +
    combat.exhaustPile.length + " exhausted</div>" +
    powers +
    '<button class="end-turn-btn" data-action="end-turn"' +
    (combat.phase !== "player" || combat.over ? " disabled" : "") +
    '>End Turn 🔔<span class="end-turn-key">press E</span></button>' +
    handHtml(app) +
    "</div>"
  );
}
