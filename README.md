# TIDEWRACK COVENANT — roguelike deckbuilder (50 cards · 12 foes · 16 relics · 15-floor map)

[![make.fun bounty](https://img.shields.io/badge/make.fun-best--roguelike--deckbuilder-8b5cf6)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![prize](https://img.shields.io/badge/prize-%24100-f2c14e)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![offline](https://img.shields.io/badge/plays-offline%20in%20Chrome-2dd4bf)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A complete, original roguelike deckbuilder for the make.fun
**best-roguelike-deckbuilder-game-20261212-1600** bounty ($100). Static files,
desktop Chrome, keyboard + mouse, zero network requests.

**The game:** you are Mara, lantern-cartographer of a city that only exists at
low tide. Climb a **15-floor branching room map** (combat / elite / shop / rest /
event / treasure / boss), draft from **50 cards** (costs, Attack/Skill/Power,
Common/Uncommon/Rare, upgrades), fight **12 enemy types** whose **intents are
telegraphed** (attack numbers ×hits, Block, buffs, Weak/Vulnerable/Frail, Rot),
collect **16 relics** and **6 potions**, and kill **Vesskar, the Drowned Ledger**
— a two-phase boss who enrages at half health. Three acts, card rewards after
every fight, shops with card removal, rest-site smithing, gamble events, run
timer, score screen, save/continue, WebAudio synth sound. No copied names or art.
Every fight shows a live **PLAN bar** — the best affordable line from your hand
simulated with the real combat arithmetic (exact damage, enemy HP before→after,
your Block vs telegraphed incoming, damage you will take) plus each foe's
NEXT move — over a layered drowned-city skyline, with a scope strip
(50 cards · 100 forms · 12 foes · 16 relics · 6 potions · 45 floors · 3 acts).

**Controls:** click a card (then click a target if it needs one) · keys 1–9 play
cards · E / Space ends turn · Esc cancels/closes · click potions to use them ·
Deck / Map / mute in the top bar.

**Files:** `game/` is the playable game — `index.html` + `css/style.css` +
`js/` with one clear job per file (`cards.js` pool, `enemies.js` intents,
`relics.js`, `map-gen.js`, `combat.js` rules, `render.js` HTML, `audio.js`
synth, `main.js` run state machine). `main.ts` hands it in: copies `game/` +
`screenshots/` to `/output` and writes `dossier.json` via the vendored
`vendor/makefun-game.ts`. `screenshots/` holds 4 real browser renders
(cover = elite combat with hand, energy, intents, piles).

Built fresh in a post-open agent session for this competition.
