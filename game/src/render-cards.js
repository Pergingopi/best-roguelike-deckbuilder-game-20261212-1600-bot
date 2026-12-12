// Card faces, card grids and status chips: one place that turns card
// data into the parchment rectangles the player reads at a glance.
// Every multi-card surface (deck/pile viewer, forge, shears) renders
// through cardGridHtml so sorting and empty states stay consistent.

import { cardDef, cardDisplayName, cardText } from "./cards.js";

export function cardHtml(instance, options) {
  const opts = options || {};
  const def = cardDef(instance);
  const classes = [
    "card",
    "type-" + def.type,
    "rarity-" + def.rarity,
    instance.upgraded ? "upgraded" : "",
    opts.small ? "small" : "",
    opts.playable ? "playable" : "",
    opts.unplayable ? "unplayable" : "",
    opts.selected ? "selected" : "",
  ].join(" ");
  const style = opts.style ? ' style="' + opts.style + '"' : "";
  const action = opts.action ? ' data-action="' + opts.action + '" data-uid="' + instance.uid + '"' : "";
  const keyBadge = opts.keyLabel ? '<span class="card-key">' + opts.keyLabel + "</span>" : "";
  const costClass = def.cost === 0 ? "card-cost free" : "card-cost";
  const rarityWord = def.rarity === "starter" ? "Starter"
    : def.rarity === "status" ? "Status"
    : def.rarity[0].toUpperCase() + def.rarity.slice(1);
  return (
    '<div class="' + classes + '"' + style + action + ' title="' + def.name + '">' +
    '<span class="' + costClass + '">' + def.cost + "</span>" +
    '<div class="card-name">' + cardDisplayName(instance) + "</div>" +
    '<div class="card-art art-' + (def.statusCard ? "status" : def.type) + '">' + def.icon + "</div>" +
    '<div class="card-type">' + rarityWord + " " + def.type + "</div>" +
    '<div class="card-text">' + cardText(instance) + "</div>" +
    keyBadge +
    "</div>"
  );
}

// Viewing order for grids: attacks, then skills, powers, status junk;
// inside a type, cheapest first, then by name, upgraded copies ahead
// of their plain twins. Pure and deterministic — the underlying pile
// order (the draw pile's hidden shuffle) is never touched or leaked.
const TYPE_ORDER = { attack: 0, skill: 1, power: 2, status: 3 };

function viewingType(def) {
  return def.statusCard ? "status" : def.type;
}

export function sortCardsForViewing(instances) {
  return instances.slice().sort((a, b) => {
    const defA = cardDef(a);
    const defB = cardDef(b);
    const typeDelta = (TYPE_ORDER[viewingType(defA)] ?? 9) - (TYPE_ORDER[viewingType(defB)] ?? 9);
    if (typeDelta) return typeDelta;
    if (defA.cost !== defB.cost) return defA.cost - defB.cost;
    const nameDelta = defA.name.localeCompare(defB.name);
    if (nameDelta) return nameDelta;
    return (b.upgraded ? 1 : 0) - (a.upgraded ? 1 : 0);
  });
}

// Shared grid of small card faces. options: action (click dispatch),
// className (extra grid classes), emptyText (shown instead of a grid
// when there is nothing to show), sort (default true; pass false to
// keep the caller's order).
export function cardGridHtml(instances, options) {
  const opts = options || {};
  if (!instances.length) {
    return '<div class="deck-empty">' + (opts.emptyText || "No cards here.") + "</div>";
  }
  const shown = opts.sort === false ? instances : sortCardsForViewing(instances);
  const cards = shown.map((instance) =>
    cardHtml(instance, { small: true, action: opts.action })
  ).join("");
  return '<div class="deck-grid' + (opts.className ? " " + opts.className : "") + '">' + cards + "</div>";
}

// One-line composition summary for the deck/pile viewer: type counts,
// average cost and how many copies are upgraded.
export function pileSummaryHtml(instances) {
  if (!instances.length) return "";
  const counts = { attack: 0, skill: 0, power: 0, status: 0 };
  let totalCost = 0;
  let upgraded = 0;
  for (const instance of instances) {
    const def = cardDef(instance);
    const bucket = viewingType(def);
    if (counts[bucket] !== undefined) counts[bucket] += 1;
    totalCost += def.cost;
    if (instance.upgraded) upgraded += 1;
  }
  const parts = [];
  if (counts.attack) parts.push("⚔️ " + counts.attack + " attacks");
  if (counts.skill) parts.push("🛡️ " + counts.skill + " skills");
  if (counts.power) parts.push("✦ " + counts.power + " powers");
  if (counts.status) parts.push("🗑️ " + counts.status + " status");
  parts.push("avg cost " + (totalCost / instances.length).toFixed(1));
  if (upgraded) parts.push("⬆️ " + upgraded + " upgraded");
  return '<div class="pile-summary">' + parts.join(" · ") + "</div>";
}

const STATUS_META = {
  burn: { icon: "🔥", label: "Burn", kind: "debuff", help: "Burn: takes this much damage at the start of its turn, then Burn drops by 1." },
  weak: { icon: "🌫️", label: "Weak", kind: "debuff", help: "Weak: attacks deal 25% less damage." },
  vulnerable: { icon: "🎯", label: "Vulnerable", kind: "debuff", help: "Vulnerable: takes 50% more attack damage." },
  strength: { icon: "💪", label: "Strength", kind: "buff", help: "Strength: attacks deal this much extra damage." },
};

export function statusChipsHtml(statuses) {
  const chips = [];
  for (const key of ["strength", "burn", "weak", "vulnerable"]) {
    const amount = statuses[key] || 0;
    if (!amount) continue;
    const meta = STATUS_META[key];
    chips.push(
      '<span class="status-chip ' + meta.kind + '" title="' + meta.help + '">' +
      meta.icon + " " + amount + "</span>"
    );
  }
  return chips.length ? '<div class="status-row">' + chips.join("") + "</div>" : '<div class="status-row"></div>';
}

export function hpBarHtml(hp, maxHp, isPlayer) {
  const pct = Math.max(0, Math.min(100, Math.round((hp / maxHp) * 100)));
  return (
    '<div class="hp-bar"><div class="hp-fill' + (isPlayer ? " player" : "") +
    '" style="width:' + pct + '%"></div><span class="hp-text">' + hp + " / " + maxHp + "</span></div>"
  );
}

export function blockBadgeHtml(block) {
  return block > 0 ? '<div class="block-badge" title="Block absorbs damage">' + block + "</div>" : "";
}
