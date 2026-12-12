// Every non-combat screen: title, card draft rewards, the hearth,
// the peddler's shop, strange-room events, run endings and overlays.

import { cardHtml, cardGridHtml, pileSummaryHtml } from "./render-cards.js";
import { RELICS_BY_ID } from "./relics.js";
import { restHealAmount, upgradableCards, runSummary } from "./run-state.js";
import { makeCardInstance } from "./cards.js";

export function hudHtml(app) {
  const run = app.run;
  if (!run) {
    return '<span class="hud-brand">🔥 EMBER ARCHIVE</span><span class="hud-spacer"></span>' +
      '<span class="hud-seed">a roguelike deckbuilder</span>';
  }
  const hpPct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  const relicChips = run.relics.map((relicId) => {
    const relic = RELICS_BY_ID[relicId];
    return '<span class="relic-chip" title="' + relic.name + ": " + relic.text + '">' + relic.icon + "</span>";
  }).join("");
  return (
    '<span class="hud-brand">🔥 EMBER ARCHIVE</span>' +
    '<span class="hud-stat" title="Health"><span class="ico">❤️</span>' + run.hp + "/" + run.maxHp +
    '<span class="hud-hp-bar"><span class="hud-hp-fill" style="display:block;width:' + hpPct + '%"></span></span></span>' +
    '<span class="hud-stat" title="Gold"><span class="ico">🪙</span>' + run.gold + "</span>" +
    '<span class="hud-stat" title="Floor"><span class="ico">🏛️</span>Floor ' + Math.max(1, run.floor) + "/14</span>" +
    '<span class="hud-stat" title="Cards in deck"><span class="ico">🃏</span>' + run.deck.length + "</span>" +
    '<span class="hud-relics">' + relicChips + "</span>" +
    '<span class="hud-spacer"></span>' +
    '<span class="hud-seed">seed ' + run.seed + "</span>" +
    '<button class="hud-btn" data-action="view-deck" title="Inspect your deck (or press D)">🃏 Deck <kbd>D</kbd></button>' +
    '<button class="hud-btn" data-action="view-help">How to play</button>' +
    '<button class="hud-btn" data-action="toggle-mute">' + (app.muted ? "🔇 Sound off" : "🔊 Sound on") + "</button>"
  );
}

export function titleScreenHtml(app) {
  const showcase = ["conflagration", "chain-of-sparks", "hearth-heart"]
    .map((id, i) => cardHtml(makeCardInstance(id, i === 1), { small: true }))
    .join("");
  return (
    '<div class="screen-pad center-col">' +
    '<div class="shelf-silhouette"></div>' +
    '<h1 class="game-title"><span class="ember-word">EMBER</span> ARCHIVE</h1>' +
    '<div class="title-sub">The library is burning, flooding, and rewriting itself. ' +
    "You are its last keeper — climb fourteen floors of shelves and face The Unwritten.</div>" +
    '<div class="title-cards-row">' + showcase + "</div>" +
    '<div class="title-menu">' +
    '<button class="big-btn" data-action="start-run">🔥 Begin a New Run</button>' +
    '<div class="seed-row"><input class="seed-input" id="seed-input" maxlength="24" ' +
    'placeholder="seed (optional)" value="' + (app.seedDraft || "") + '">' +
    '<button class="ghost-btn" data-action="start-seeded-run">Run this seed</button></div>' +
    "</div>" +
    '<div class="title-how">Play cards with <b>mouse</b> or keys <kbd>1</kbd>–<kbd>9</kbd>, ' +
    "end your turn with <kbd>E</kbd>, inspect your deck any time with <kbd>D</kbd>. " +
    "Read enemy <b>intents</b> before they strike, draft a stronger deck " +
    "after every victory, and choose your road on the map — battles, elites, hearths, peddlers and strange rooms.</div>" +
    "</div>"
  );
}

export function rewardScreenHtml(app) {
  const reward = app.reward;
  const run = app.run;
  const title = reward.kind === "boss" ? "👁️ The Unwritten is unwritten no more"
    : reward.kind === "elite" ? "💀 Elite vanquished!"
    : reward.kind === "treasure" ? "🎁 Relic cache opened"
    : "⚔️ Victory!";
  const loot = [];
  if (reward.gold) {
    loot.push('<div class="loot-chip"><span class="loot-ico">🪙</span><span>' + reward.gold +
      " gold<small>already in your purse</small></span></div>");
  }
  for (const relicId of reward.relics) {
    const relic = RELICS_BY_ID[relicId];
    if (reward.pickOneRelic) {
      loot.push('<button class="loot-chip" data-action="pick-relic" data-uid="' + relicId +
        '" style="cursor:pointer;font:inherit;color:inherit"><span class="loot-ico">' + relic.icon +
        "</span><span>" + relic.name + "<small>" + relic.text + "</small></span></button>");
    } else {
      loot.push('<div class="loot-chip"><span class="loot-ico">' + relic.icon + "</span><span>" +
        relic.name + "<small>" + relic.text + "</small></span></div>");
    }
  }
  const cardChoices = reward.cards.length
    ? '<div class="screen-lede" style="text-align:center;margin-top:18px">Draft <b>one</b> card into your deck (' +
      run.deck.length + " cards), or skip to keep it lean:</div>" +
      '<div class="choice-row">' +
      reward.cards.map((instance) =>
        '<div class="choice-card-wrap">' + cardHtml(instance, { action: "draft-card" }) + "</div>"
      ).join("") +
      "</div>"
    : "";
  const relicHint = reward.pickOneRelic && !app.rewardRelicPicked
    ? '<div class="screen-lede" style="text-align:center;margin-top:16px">Choose <b>one</b> relic:</div>'
    : "";
  return (
    '<div class="screen-pad center-col">' +
    '<h2 class="screen-title">' + title + "</h2>" +
    (loot.length ? relicHint + '<div class="reward-loot">' + loot.join("") + "</div>" : "") +
    cardChoices +
    '<div style="margin-top:28px;display:flex;gap:16px">' +
    (reward.cards.length ? '<button class="ghost-btn" data-action="skip-draft">Skip card</button>' : "") +
    (!reward.cards.length && (!reward.pickOneRelic || app.rewardRelicPicked)
      ? '<button class="big-btn" data-action="reward-continue">Continue to the map 🗺️</button>' : "") +
    "</div></div>"
  );
}

export function restScreenHtml(app) {
  const run = app.run;
  if (app.restMode === "upgrade") {
    const pool = upgradableCards(run);
    return (
      '<div class="screen-pad">' +
      '<h2 class="screen-title">🔨 Forge at the Hearth</h2>' +
      '<div class="screen-lede">Choose a card to upgrade permanently. Upgraded cards hit harder, guard deeper, or cost less.</div>' +
      '<div class="scroll-area">' +
      cardGridHtml(pool, { action: "upgrade-card", className: "upgrade-pick", emptyText: "Every card is already forged as sharp as it gets." }) +
      '</div><div><button class="ghost-btn" data-action="rest-back">← Back to the hearth</button></div></div>'
    );
  }
  const heal = restHealAmount(run);
  return (
    '<div class="screen-pad center-col">' +
    '<div class="event-art">🔥</div>' +
    '<h2 class="screen-title">The Hearth Between Shelves</h2>' +
    '<div class="screen-lede" style="text-align:center">A fire that asks nothing. Rest and mend, ' +
    "or spend the quiet forging one card into something sharper. You cannot do both.</div>" +
    '<div class="option-cards">' +
    '<div class="option-card" data-action="rest-heal"><div class="option-ico">🛌</div>' +
    "<h3>Rest</h3><p>Heal <b>" + heal + " HP</b> (now " + run.hp + "/" + run.maxHp + ").</p></div>" +
    '<div class="option-card" data-action="rest-upgrade"><div class="option-ico">🔨</div>' +
    "<h3>Forge</h3><p>Upgrade one card in your deck, permanently.</p></div>" +
    "</div></div>"
  );
}

export function shopScreenHtml(app) {
  const run = app.run;
  const shop = app.shop;
  if (app.shopMode === "remove") {
    return (
      '<div class="screen-pad">' +
      '<h2 class="screen-title">✂️ The Peddler\'s Shears</h2>' +
      '<div class="screen-lede">Choose a card to remove from your deck forever (' + shop.removePrice + " gold).</div>" +
      '<div class="scroll-area">' + pileSummaryHtml(run.deck) +
      cardGridHtml(run.deck, { action: "remove-card", className: "upgrade-pick remove-pick" }) +
      '</div><div><button class="ghost-btn" data-action="shop-back">← Back to the stall</button></div></div>'
    );
  }
  const cardItems = shop.cards.map((item) =>
    '<div class="shop-item' + (item.sold ? " sold" : "") + '">' +
    cardHtml(item.instance, { action: "buy-card" }) +
    '<div class="shop-price">🪙 ' + item.price + "</div></div>"
  ).join("");
  const relicItems = shop.relics.map((item) => {
    const relic = RELICS_BY_ID[item.relicId];
    return (
      '<div class="shop-item' + (item.sold ? " sold" : "") + '">' +
      '<div class="shop-relic" data-action="buy-relic" data-uid="' + item.relicId + '">' +
      '<div class="relic-big">' + relic.icon + "</div><h4>" + relic.name + "</h4><p>" + relic.text + "</p></div>" +
      '<div class="shop-price">🪙 ' + item.price + "</div></div>"
    );
  }).join("");
  return (
    '<div class="screen-pad">' +
    '<div style="display:flex;justify-content:space-between;align-items:center">' +
    '<h2 class="screen-title">🪙 The Peddler of Lost Pages</h2>' +
    '<div class="loot-chip"><span class="loot-ico">🪙</span><span>' + run.gold + " gold</span></div></div>" +
    '<div class="screen-lede">“Everything must go — the tide is coming for the lower shelves.”</div>' +
    '<div class="shop-grid">' + cardItems + relicItems + "</div>" +
    '<div style="display:flex;gap:16px;justify-content:center;margin-top:26px">' +
    '<button class="ghost-btn" data-action="shop-remove"' + (shop.removeUsed || run.gold < shop.removePrice ? " disabled" : "") +
    ">✂️ Remove a card — " + shop.removePrice + " gold</button>" +
    '<button class="big-btn" data-action="leave-room">Leave the stall →</button>' +
    "</div></div>"
  );
}

export function eventScreenHtml(app) {
  const event = app.event;
  if (app.eventResult) {
    return (
      '<div class="screen-pad center-col">' +
      '<div class="event-art">' + event.icon + "</div>" +
      '<h2 class="screen-title">' + event.title + "</h2>" +
      '<div class="reward-loot">' + app.eventResult.map((line) =>
        '<div class="loot-chip"><span class="loot-ico">✦</span><span>' + line + "</span></div>").join("") +
      '</div><div style="margin-top:30px"><button class="big-btn" data-action="leave-room">Continue →</button></div></div>'
    );
  }
  const options = event.options.map((option, index) => {
    const disabled = option.needsGold && app.run.gold < option.needsGold;
    return (
      '<div class="option-card" data-action="event-option" data-uid="' + index + '"' +
      (disabled ? ' style="opacity:.45;pointer-events:none"' : "") + ">" +
      '<div class="option-ico">' + ["🕯️", "🗝️", "🌙"][index % 3] + "</div>" +
      "<h3>" + option.label + "</h3><p>" + option.detail + "</p></div>"
    );
  }).join("");
  return (
    '<div class="screen-pad center-col">' +
    '<div class="event-art">' + event.icon + "</div>" +
    '<h2 class="screen-title">' + event.title + "</h2>" +
    '<div class="screen-lede" style="text-align:center;max-width:820px">' + event.body + "</div>" +
    '<div class="option-cards">' + options + "</div></div>"
  );
}

export function endScreenHtml(app) {
  const summary = runSummary(app.run, app.victory);
  const title = app.victory ? "🏆 THE ARCHIVE ENDURES" : "🕯️ THE LANTERN GOES OUT";
  const lede = app.victory
    ? "The Unwritten unravels into blank pages that flutter down like snow. Somewhere below, the tide retreats. The archive will burn a little longer — and so will you."
    : "Your lantern gutters on floor " + summary.floor + ". The shelves close over another keeper. But every run teaches the archive a new shape — begin again.";
  const stat = (num, label) =>
    '<div class="end-stat"><div class="end-num">' + num + '</div><div class="end-lab">' + label + "</div></div>";
  return (
    '<div class="screen-pad center-col">' +
    '<div class="event-art">' + (app.victory ? "🏆" : "🕯️") + "</div>" +
    '<h2 class="screen-title" style="font-size:46px">' + title + "</h2>" +
    '<div class="screen-lede" style="text-align:center">' + lede + "</div>" +
    '<div class="end-stats">' +
    stat(summary.floor + "/14", "Floor reached") +
    stat(summary.battlesWon, "Battles won") +
    stat(summary.elitesSlain, "Elites slain") +
    stat(summary.cardsInDeck, "Cards in deck") +
    stat(summary.relics, "Relics held") +
    stat(summary.goldEarned, "Gold earned") +
    "</div>" +
    '<div class="screen-lede">Seed <b>' + summary.seed + "</b> — replay it, or roll a new fate.</div>" +
    '<div style="display:flex;gap:16px;margin-top:24px">' +
    '<button class="big-btn" data-action="start-run">🔥 New Run</button>' +
    '<button class="ghost-btn" data-action="replay-seed">Replay seed ' + summary.seed + "</button>" +
    "</div></div>"
  );
}

// Deck/pile viewer: one overlay for the whole deck (HUD button or D)
// and for each combat pile (click the draw, discard or exhaust pile).
// Cards are shown sorted for reading — never in draw order — with a
// composition summary; Esc, the Close button, D (for the deck) or a
// click on the dimmed backdrop outside the panel all close it.
const PILE_VIEWS = {
  deck: {
    title: "🃏 Your Deck",
    emptyText: "Your deck is empty — draft a card after your next victory.",
    cards: (app) => (app.run ? app.run.deck : []),
  },
  draw: {
    title: "🂠 Draw Pile (shuffled order hidden)",
    emptyText: "The draw pile is empty — the discard pile will be reshuffled in.",
    cards: (app) => (app.combat ? app.combat.drawPile : []),
  },
  discard: {
    title: "♻️ Discard Pile",
    emptyText: "Nothing discarded yet this fight.",
    cards: (app) => (app.combat ? app.combat.discardPile : []),
  },
  exhaust: {
    title: "🕳️ Exhaust Pile (gone for this fight)",
    emptyText: "Nothing exhausted yet this fight.",
    cards: (app) => (app.combat ? app.combat.exhaustPile : []),
  },
};

export function overlayHtml(app) {
  if (!app.overlay) return "";
  let body = "";
  const pileView = PILE_VIEWS[app.overlay];
  if (pileView) {
    const cards = pileView.cards(app);
    body = "<h2>" + pileView.title + " (" + cards.length + ")</h2>" +
      pileSummaryHtml(cards) +
      cardGridHtml(cards, { emptyText: pileView.emptyText });
  } else if (app.overlay === "help") {
    body =
      "<h2>📖 How to keep the archive</h2>" +
      '<div class="help-cols"><div>' +
      "<h3>Combat</h3><p>Each turn you draw 5 cards and gain <b>3 Energy</b>. " +
      "Click a card to play it; attacks then ask for a target — click an enemy. " +
      "Keys <kbd>1</kbd>–<kbd>9</kbd> pick cards, <kbd>E</kbd> ends the turn, <kbd>Esc</kbd> cancels.</p>" +
      "<p>Press <kbd>D</kbd> (or the Deck button) to inspect your whole deck; in combat, " +
      "click the draw, discard or exhaust pile to see exactly what is in it. " +
      "<kbd>Esc</kbd> or a click outside the panel closes the viewer.</p>" +
      "<p><b>Block</b> absorbs damage and fades next turn. <b>Burn</b> 🔥 ticks at the start of the enemy turn. " +
      "<b>Weak</b> 🌫️ cuts attack damage by 25%; <b>Vulnerable</b> 🎯 raises damage taken by 50%; " +
      "<b>Strength</b> 💪 adds flat damage to every hit.</p></div>" +
      "<div><h3>The climb</h3><p>Choose rooms on the map: ⚔️ battles draft new cards, " +
      "💀 elites guard relics, 🔥 hearths heal or forge, 🪙 peddlers sell and prune, " +
      "❓ strange rooms gamble. Floor 14 holds <b>The Unwritten</b>.</p>" +
      "<p>Thin decks draw their best cards more often. Exhaust and Retain cards bend the rules — " +
      "build combos: fan Burn everywhere, then cash it in with Ashen Ward.</p></div></div>";
  }
  // The backdrop is a sibling behind the panel, so a click outside the
  // panel lands on it (and closes), while clicks inside never do.
  return '<div class="overlay-backdrop" data-action="close-overlay" title="Click to close"></div>' +
    '<div class="overlay-panel">' + body +
    '<div class="overlay-foot"><button class="big-btn" data-action="close-overlay">Close</button>' +
    '<span class="overlay-hint">or press <kbd>Esc</kbd> / click outside</span></div></div>';
}
