// Strange rooms: small choices with teeth. Each option declares its
// effects as data; run-state.js applies them and reports the outcome.

export const EVENT_LIBRARY = [
  {
    id: "weeping-index",
    icon: "🗂️",
    title: "The Weeping Index",
    body: "A catalogue drawer sobs quietly. Inside, index cards shuffle themselves into a name you almost remember — yours, spelled with one letter wrong.",
    options: [
      { label: "Correct the spelling", detail: "Upgrade a random card.", effects: { upgradeRandom: 1 } },
      { label: "Tear out the card", detail: "Remove a random card. Lose 4 HP.", effects: { removeRandom: 1, hp: -4 } },
      { label: "Close the drawer gently", detail: "Heal 6 HP.", effects: { hp: 6 } },
    ],
  },
  {
    id: "tide-pool",
    icon: "🌊",
    title: "Tide Pool in the Stacks",
    body: "Salt water laps between the shelves, though the sea is a hundred miles away. Something gold glints under the surface, guarded by pale crabs made of bookmarks.",
    options: [
      { label: "Reach in bare-handed", detail: "Gain 90 gold. Lose 7 HP.", effects: { gold: 90, hp: -7 } },
      { label: "Trade a page for passage", detail: "Add a Damp Page to your deck. Gain 130 gold.", effects: { addCard: "damp-page", gold: 130 } },
      { label: "Drink the tide", detail: "Heal 10 HP.", effects: { hp: 10 } },
    ],
  },
  {
    id: "moth-choir",
    icon: "🦋",
    title: "The Moth Choir",
    body: "Ten thousand moths hum a hymn in a language of wingbeats. The harmony is beautiful and slightly hungry. They circle your lantern, waiting for a verse.",
    options: [
      { label: "Sing with them", detail: "Gain a random relic. Lose 6 Max HP.", effects: { relic: 1, maxHp: -6 } },
      { label: "Offer them a card", detail: "Remove a random card. Heal 8 HP.", effects: { removeRandom: 1, hp: 8 } },
      { label: "Back away slowly", detail: "Nothing happens.", effects: {} },
    ],
  },
  {
    id: "burning-book",
    icon: "📕",
    title: "A Book That Burns Forever",
    body: "It has burned for a century and lost not one page. The flames spell words as they rise: TAKE. READ. REMEMBER. The heat feels like an invitation and a warning in the same breath.",
    options: [
      { label: "Read the burning pages", detail: "Add a random rare card. Lose 5 HP.", effects: { addRare: 1, hp: -5 } },
      { label: "Warm your hands", detail: "Heal 12 HP.", effects: { hp: 12 } },
      { label: "Feed it gold leaf", detail: "Pay 60 gold. Upgrade 2 random cards.", effects: { gold: -60, upgradeRandom: 2 }, needsGold: 60 },
    ],
  },
  {
    id: "keeper-ghost",
    icon: "👻",
    title: "The Previous Keeper",
    body: "She sits where you will one day sit, annotating a ledger of her own failures. \"One lesson,\" she says, \"before the ink takes me. Choose quickly.\"",
    options: [
      { label: "\"Never trust a quiet room.\"", detail: "Gain 10 Max HP and heal 10.", effects: { maxHp: 10, hp: 10 } },
      { label: "\"Burn what slows you.\"", detail: "Remove 2 random cards.", effects: { removeRandom: 2 } },
      { label: "\"Gold is just frozen time.\"", detail: "Gain 110 gold.", effects: { gold: 110 } },
    ],
  },
  {
    id: "sealed-vault",
    icon: "🔐",
    title: "The Sealed Vault",
    body: "A door of black iron, warm to the touch. Three keyholes weep wax. Whatever the first keeper locked away, they locked it away from themselves.",
    options: [
      { label: "Force the door", detail: "Gain a random relic. Lose 10 HP.", effects: { relic: 1, hp: -10 } },
      { label: "Pick the locks", detail: "Gain 75 gold.", effects: { gold: 75 } },
      { label: "Leave it sealed", detail: "Heal 5 HP. Some doors are load-bearing.", effects: { hp: 5 } },
    ],
  },
];

export function rollEvent(rng, seenIds) {
  const fresh = EVENT_LIBRARY.filter((event) => !seenIds.includes(event.id));
  return rng.pick(fresh.length ? fresh : EVENT_LIBRARY);
}
