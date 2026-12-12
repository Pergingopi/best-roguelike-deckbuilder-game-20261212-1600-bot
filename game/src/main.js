// Ember Archive — boot and screen orchestration. Owns the app state,
// routes every click/key through one dispatch table, turns combat
// events into floating numbers and sound, and renders the current
// screen (title, map, combat, reward, hearth, shop, event, ending).

import { randomSeedWord } from "./rng.js";
import { needsTarget, cardDef } from "./cards.js";
import {
  newRun, enterNode, rollCombatReward, rollTreasureReward, restHealAmount,
  healRun, upgradeCardInDeck, removeCardFromDeck, rollShopStock,
  nextEventForRun, applyEventEffects, gainGold, addRelicToRun,
} from "./run-state.js";
import { startCombat, playCard, endPlayerTurn, drainEvents, canPlayCard } from "./combat.js";
import { combatScreenHtml } from "./render-combat.js";
import { mapScreenHtml } from "./render-map.js";
import {
  hudHtml, titleScreenHtml, rewardScreenHtml, restScreenHtml,
  shopScreenHtml, eventScreenHtml, endScreenHtml, overlayHtml,
} from "./render-screens.js";
import { bindClickInput, bindKeyboardInput, fitStageToWindow } from "./input.js";
import { buildShotScene } from "./shots.js";
import * as sfx from "./audio.js";

const app = {
  screen: "title",
  run: null,
  combat: null,
  reward: null,
  rewardRelicPicked: false,
  shop: null,
  shopMode: null,
  restMode: null,
  event: null,
  eventResult: null,
  selectedUid: null,
  banner: null,
  overlay: null,
  muted: false,
  victory: false,
  seedDraft: "",
  presetFloaters: [],
  busy: false,
};

const hudEl = document.getElementById("hud");
const screenEl = document.getElementById("screen");
const overlayEl = document.getElementById("overlay");
const floatersEl = document.getElementById("floaters");
const toastEl = document.getElementById("toast");
const stageEl = document.getElementById("stage");
let toastTimer = null;
let bannerTimer = null;

function render() {
  hudEl.innerHTML = hudHtml(app);
  const screens = {
    title: titleScreenHtml,
    map: mapScreenHtml,
    combat: combatScreenHtml,
    reward: rewardScreenHtml,
    rest: restScreenHtml,
    shop: shopScreenHtml,
    event: eventScreenHtml,
    end: endScreenHtml,
  };
  screenEl.innerHTML = (screens[app.screen] || titleScreenHtml)(app);
  overlayEl.innerHTML = overlayHtml(app);
  overlayEl.className = app.overlay ? "open" : "";
  if (app.presetFloaters.length) {
    for (const floater of app.presetFloaters) {
      spawnFloater(floater.text, floater.x, floater.y, floater.cssClass, true);
    }
    app.presetFloaters = [];
  }
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.className = "show";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.className = ""; }, 2600);
}

function showBanner(text) {
  app.banner = text;
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => { app.banner = null; render(); }, 1200);
}

function spawnFloater(text, x, y, cssClass, sticky) {
  const el = document.createElement("div");
  el.className = "floater " + (cssClass || "");
  el.textContent = text;
  el.style.left = x + "px";
  el.style.top = y + "px";
  if (sticky) el.style.animation = "none";
  floatersEl.appendChild(el);
  if (!sticky) setTimeout(() => el.remove(), 1300);
}

function enemyAnchor(uid) {
  const index = app.combat.enemies.findIndex((enemy) => enemy.uid === uid);
  const total = app.combat.enemies.filter((enemy) => enemy.hp > 0).length;
  const spread = total === 1 ? [820] : total === 2 ? [700, 950] : [600, 820, 1040];
  return { x: spread[Math.max(0, index)] || 820, y: 190 };
}

function presentCombatEvents() {
  if (!app.combat) return;
  for (const event of drainEvents(app.combat)) {
    if (event.type === "damage") {
      const anchor = enemyAnchor(event.target);
      spawnFloater("-" + event.amount, anchor.x, anchor.y, event.amount >= 14 ? "" : "small");
      sfx.playAttackHit(event.amount >= 14);
      if (event.amount >= 14) {
        stageEl.classList.remove("shake");
        void stageEl.offsetWidth;
        stageEl.classList.add("shake");
      }
    } else if (event.type === "burn") {
      const anchor = enemyAnchor(event.target);
      spawnFloater("🔥 -" + event.amount, anchor.x, anchor.y - 44, "small");
    } else if (event.type === "playerDamage" && event.dealt > 0) {
      spawnFloater("-" + event.dealt, 275, 190, "hurt");
      sfx.playHurt();
      stageEl.classList.remove("shake");
      void stageEl.offsetWidth;
      stageEl.classList.add("shake");
    } else if (event.type === "block") {
      spawnFloater("🛡️ +" + event.amount, 275, 150, "block small");
      sfx.playBlockGain();
    } else if (event.type === "heal" && event.amount > 0) {
      spawnFloater("💚 +" + event.amount, 275, 150, "heal small");
      sfx.playHeal();
    } else if (event.type === "play") {
      sfx.playCardSnap();
    } else if (event.type === "power") {
      sfx.playPowerChime();
    }
  }
  for (const enemy of app.combat.enemies) enemy.hitFlash = false;
}

function beginRun(seedWord) {
  const seed = (seedWord || "").trim() || randomSeedWord();
  app.run = newRun(seed);
  app.combat = null;
  app.selectedUid = null;
  app.overlay = null;
  app.screen = "map";
  sfx.ensureAudio();
  sfx.startDrone();
  showToast("Seed " + seed + " — the archive door creaks open.");
  render();
}

function openNode(nodeId) {
  const node = enterNode(app.run, nodeId);
  app.selectedUid = null;
  if (node.type === "battle" || node.type === "elite" || node.type === "boss") {
    app.combat = startCombat(app.run, node.type);
    app.screen = "combat";
    showBanner(node.type === "boss" ? "👁️ THE UNWRITTEN" : node.type === "elite" ? "💀 ELITE" : "⚔️ BATTLE");
    drainEvents(app.combat);
  } else if (node.type === "rest") {
    app.restMode = null;
    app.screen = "rest";
  } else if (node.type === "shop") {
    app.shop = rollShopStock(app.run);
    app.shopMode = null;
    app.screen = "shop";
  } else if (node.type === "event") {
    app.event = nextEventForRun(app.run);
    app.eventResult = null;
    app.screen = "event";
  } else if (node.type === "treasure") {
    app.reward = rollTreasureReward(app.run);
    gainGold(app.run, app.reward.gold);
    app.rewardRelicPicked = false;
    app.screen = "reward";
    sfx.playCoin();
  }
  render();
}

function finishCombatIfOver() {
  const combat = app.combat;
  if (!combat || !combat.over) return false;
  app.selectedUid = null;
  if (!combat.victory) {
    app.victory = false;
    app.screen = "end";
    sfx.playDefeatDirge();
    sfx.stopDrone();
    render();
    return true;
  }
  sfx.playVictoryFanfare();
  if (combat.kind === "boss") {
    app.victory = true;
    app.screen = "end";
    sfx.stopDrone();
    render();
    return true;
  }
  app.reward = rollCombatReward(app.run, combat.kind);
  gainGold(app.run, app.reward.gold);
  for (const relicId of app.reward.relics) addRelicToRun(app.run, relicId);
  app.rewardRelicPicked = true;
  app.screen = "reward";
  sfx.playCoin();
  render();
  return true;
}

function tryPlayHandCard(uid) {
  const combat = app.combat;
  if (!combat || app.busy) return;
  const instance = combat.hand.find((card) => card.uid === uid);
  if (!instance) return;
  if (!canPlayCard(combat, instance)) {
    const def = cardDef(instance);
    showToast(def.unplayable ? def.name + " cannot be played." : "Not enough Energy for " + def.name + ".");
    return;
  }
  if (needsTarget(instance)) {
    app.selectedUid = app.selectedUid === uid ? null : uid;
    render();
    return;
  }
  const result = playCard(combat, uid, null);
  if (!result.ok) showToast(result.reason);
  app.selectedUid = null;
  render();
  presentCombatEvents();
  finishCombatIfOver();
}

// While an overlay (deck/pile viewer, help) is open, only overlay
// actions get through — hand keys and End Turn must not fire blind
// behind the panel.
const OVERLAY_ACTIONS = new Set([
  "close-overlay", "view-deck", "view-pile", "view-help",
  "deck-key", "escape-key", "toggle-mute",
]);

function dispatch(action, uid, element) {
  sfx.ensureAudio();
  if (app.overlay && !OVERLAY_ACTIONS.has(action)) return;
  if (action === "start-run") beginRun("");
  else if (action === "start-seeded-run") {
    const input = document.getElementById("seed-input");
    beginRun(input ? input.value : app.seedDraft);
  } else if (action === "replay-seed") beginRun(app.run.seed);
  else if (action === "enter-node") openNode(uid);
  else if (action === "hand-card") tryPlayHandCard(uid);
  else if (action === "hand-key") {
    if (app.screen === "combat" && app.combat) {
      const instance = app.combat.hand[Number(uid) - 1];
      if (instance) tryPlayHandCard(instance.uid);
    }
  } else if (action === "target-enemy") {
    if (app.selectedUid && app.combat) {
      const result = playCard(app.combat, app.selectedUid, uid);
      if (!result.ok) showToast(result.reason);
      app.selectedUid = null;
      render();
      presentCombatEvents();
      finishCombatIfOver();
    }
  } else if (action === "end-turn" || action === "end-turn-key") {
    if (app.screen === "combat" && app.combat && !app.combat.over && !app.busy) {
      app.selectedUid = null;
      app.busy = true;
      endPlayerTurn(app.combat);
      sfx.playTurnBell();
      render();
      presentCombatEvents();
      app.busy = false;
      if (!finishCombatIfOver()) {
        showBanner("YOUR TURN");
        render();
      }
    }
  } else if (action === "escape-key") {
    if (app.overlay) app.overlay = null;
    app.selectedUid = null;
    render();
  } else if (action === "draft-card") {
    const instance = app.reward.cards.find((card) => card.uid === uid);
    if (instance) {
      app.run.deck.push(instance);
      showToast(cardDef(instance).name + " joins your deck (" + app.run.deck.length + " cards).");
      sfx.playCardSnap();
    }
    app.reward.cards = [];
    app.screen = "map";
    render();
  } else if (action === "skip-draft") {
    app.screen = "map";
    render();
  } else if (action === "pick-relic") {
    addRelicToRun(app.run, uid);
    app.rewardRelicPicked = true;
    sfx.playPowerChime();
    render();
  } else if (action === "reward-continue") {
    app.screen = "map";
    render();
  } else if (action === "rest-heal") {
    const healed = healRun(app.run, restHealAmount(app.run));
    showToast("You rest by the hearth. Healed " + healed + " HP.");
    sfx.playHeal();
    app.screen = "map";
    render();
  } else if (action === "rest-upgrade") {
    app.restMode = "upgrade";
    render();
  } else if (action === "rest-back") {
    app.restMode = null;
    render();
  } else if (action === "upgrade-card") {
    upgradeCardInDeck(app.run, uid);
    showToast("The card comes out of the fire sharper.");
    sfx.playPowerChime();
    app.screen = "map";
    render();
  } else if (action === "buy-card") {
    const item = app.shop.cards.find((entry) => entry.instance.uid === uid);
    if (item && !item.sold) {
      if (app.run.gold < item.price) { showToast("Not enough gold."); return; }
      app.run.gold -= item.price;
      item.sold = true;
      app.run.deck.push(item.instance);
      sfx.playCoin();
      render();
    }
  } else if (action === "buy-relic") {
    const item = app.shop.relics.find((entry) => entry.relicId === uid);
    if (item && !item.sold) {
      if (app.run.gold < item.price) { showToast("Not enough gold."); return; }
      app.run.gold -= item.price;
      item.sold = true;
      addRelicToRun(app.run, uid);
      sfx.playPowerChime();
      render();
    }
  } else if (action === "shop-remove") {
    app.shopMode = "remove";
    render();
  } else if (action === "shop-back") {
    app.shopMode = null;
    render();
  } else if (action === "remove-card") {
    if (app.run.gold < app.shop.removePrice) { showToast("Not enough gold."); return; }
    app.run.gold -= app.shop.removePrice;
    app.run.removeCost += 25;
    app.shop.removeUsed = true;
    removeCardFromDeck(app.run, uid);
    showToast("Snip. The deck breathes easier.");
    app.shopMode = null;
    render();
  } else if (action === "event-option") {
    const option = app.event.options[Number(uid)];
    app.eventResult = applyEventEffects(app.run, option.effects);
    if (app.run.hp <= 0) {
      app.victory = false;
      app.screen = "end";
      sfx.playDefeatDirge();
    }
    render();
  } else if (action === "leave-room") {
    app.screen = "map";
    render();
  } else if (action === "view-deck" || action === "deck-key") {
    if (!app.run) return;
    // D (and the HUD button) toggles the deck viewer; from a pile or
    // the help panel it switches straight to the deck.
    app.overlay = app.overlay === "deck" ? null : "deck";
    render();
  } else if (action === "view-pile") {
    const pile = element && element.dataset.pile;
    if (!app.combat || !["draw", "discard", "exhaust"].includes(pile)) return;
    app.overlay = pile;
    render();
  } else if (action === "view-help") {
    app.overlay = "help";
    render();
  } else if (action === "close-overlay") {
    app.overlay = null;
    render();
  } else if (action === "toggle-mute") {
    app.muted = !app.muted;
    sfx.setMuted(app.muted);
    if (!app.muted && app.run) sfx.startDrone();
    render();
  }
}

function boot() {
  fitStageToWindow(stageEl);
  bindClickInput(stageEl, dispatch);
  bindKeyboardInput(dispatch);
  const params = new URLSearchParams(window.location.search);
  const shot = params.get("shot");
  const seed = params.get("seed") || "ember-archive-7";
  if (shot) {
    buildShotScene(app, shot, seed);
  } else if (params.get("seed")) {
    app.seedDraft = params.get("seed");
  }
  render();
}

boot();
