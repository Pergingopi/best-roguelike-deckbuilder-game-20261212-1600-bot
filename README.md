# 🔥 Ember Archive

A complete roguelike deckbuilder for the browser. The great library is
burning, flooding and rewriting itself; you are its last keeper. Climb
fourteen floors of shelves, draft a deck card by card, and face
**The Unwritten** — the thing that eats endings — before your lantern
goes out.

Entered in the make.fun bounty
[Make the best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

## How to play

Open `game/index.html` through any static server (`node serve.ts`, then
http://localhost:8080). No build step, no network requests, no external
assets — every creature is inline SVG, every sound is synthesized with
WebAudio after your first click.

- **Map:** choose your road through 14 floors of rooms — ⚔️ battles,
  💀 elites, 🔥 hearths (heal *or* forge an upgrade), 🪙 peddlers
  (buy cards/relics, remove a card), ❓ strange rooms, 🎁 relic caches,
  and the 👁️ boss door at the top.
- **Combat:** each turn draw 5 cards and gain 3 Energy. Click a card to
  play it; attacks ask for a target — click an enemy. Enemy **intents**
  (⚔️ attack + number, 🛡️ block, ⬆️ buff, ⬇️ debuff) are telegraphed
  above their heads, so every turn is a planning puzzle.
- **Deck viewer:** press `D` (or the 🃏 Deck button in the HUD) to
  inspect your whole deck — every card with cost, text and upgrade
  state, sorted by type and cost, with a composition summary
  (attacks/skills/powers, average cost, upgrades). In combat, click
  the draw pile, discard pile or exhaust pile to inspect that pile
  the same way (the draw pile's shuffled order stays hidden). `Esc`,
  `D` again, or a click outside the panel closes the viewer; hand
  keys and End Turn stay locked while it is open.
- **Keyboard:** `1`–`9` pick hand cards, `E` / `Enter` ends the turn,
  `D` toggles the deck viewer, `Esc` cancels targeting or closes
  overlays.
- **Drafting:** after every victory pick 1 of 3 cards (4 with the
  Gilded Index), take the gold, and keep the deck lean — thin decks
  draw their best cards more often.
- **Seeds:** every run is reproducible. Type a seed on the title screen
  (or add `?seed=your-word`) to replay the exact map, drafts and draws.

## What's inside

- **42 cards** across starter/common/uncommon/rare: attacks, skills and
  powers with upgrades, plus status junk enemies stuff into your deck.
  Combos are built in — fan 🔥 Burn everywhere with Oil Lamp, cash it
  in as Block with Ashen Ward; Exhaust cards feed the Ever-Burning
  Index; Margin Note and The Final Page scale with cards played.
- **Statuses:** Burn ticks, Weak softens, Vulnerable exposes, Strength
  stacks — on both sides of the fight.
- **16 relics** with real hooks (extra energy, kept Block, first-hit
  negation, burn on the first attack…).
- **15 enemy kinds** with distinct intent patterns, 3 elites, and a
  three-hit boss that rewrites itself stronger.
- **Feel:** fanned hand with hover lift, floating damage numbers,
  screen shake on heavy hits, turn banners, synthesized card snaps,
  bells and a quiet archive drone.

## Structure

One file, one job, under `game/src/`:

| File | Job |
| --- | --- |
| `rng.js` | Seeded randomness (mulberry32) |
| `cards.js` | The card pool, drafting, prices |
| `enemies.js` | Bestiary, encounters, intents |
| `relics.js` | Passive treasures and their hooks |
| `events.js` | Strange-room choices |
| `map-gen.js` | Branching 14-floor room map |
| `run-state.js` | HP/gold/deck/relics, rewards, shop, rest |
| `combat.js` | Turn engine: energy, statuses, powers |
| `sprites.js` | Original inline-SVG creature art |
| `render-cards.js` | Card faces, shared card grids, pile summaries, status chips |
| `render-combat.js` | Combat arena, hand, clickable piles, energy orb |
| `render-map.js` | SVG map of rooms |
| `render-screens.js` | Title, reward, hearth, shop, event, ending, deck/pile viewer |
| `audio.js` | WebAudio synth SFX and drone |
| `input.js` | Mouse delegation, keyboard, stage scaling |
| `shots.js` | Deterministic screenshot scenes (`?shot=…&seed=…`) |
| `main.js` | Boot and screen orchestration |

`main.ts` hands the entry in (copies `game/` + `screenshots/`, writes
`dossier.json` via the kit's `buildDossier`); `serve.ts` is the local
play-test server. MIT licensed.
