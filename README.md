# BARA REMPAH — Karavan Terakhir ke Gunung Api

![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)
![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/sintajojoo/bara-rempah-deckbuilder/rank.svg)
![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/sintajojoo/bara-rempah-deckbuilder/reward.svg)

Entry for the make.fun bounty [Make the best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

**Racikan: 3 matching spices trigger a Secret Blend.** You are the spice
caravan master crossing an archipelago to the volcano before the storm
season closes the sea lanes. **36 cards in 4 spice families** (Cabai =
damage + burn, Kunyit = block + heal, Lada = draw + weaken, Cengkeh =
energy + reshuffle), **14 intent-driven foes** whose next move is shown
with a number above their heads, a **45-room branching sea map in 3 acts**
(Jalur Karang, Selat Badai, Kaki Gunung Api) ending at the boss
**PENJAGA GUNUNG API**, **12 Pusaka** heirlooms and **6 Jamu** tonics.
Energy is **BARA**, the stove ember: orb, hand, deck/discard/exhaust
counts, enemy intents and the mini-map are all on one screen, with the
blend meter counting toward **BUMBU RAHASIA** (Cabai burns everyone,
Kunyit shields + heals, Lada draws 2, Cengkeh refunds BARA). Draft
1-of-3 after every fight, upgrade at harbours, buy at markets, rest,
events, elites — every run is seeded (SEED in the HUD) and scored:
rooms×40 + kills×25 + elites×150 + boss 1000 + HP×10 + gold + relics×60.

## Play

Static files, no build step, no network: serve `game/` with any static
server (`node serve.ts`, then http://localhost:8080) and open it in
desktop Chrome. Click a card to play it (attack cards then ask for a
target), 1–5 select, Space ends the turn, M opens the map, D shows the
deck, Esc closes overlays. Click a Jamu bottle in the top bar to drink it.

## Structure

`game/src/` splits one job per file: `cards.js` (36 cards), `enemies.js`
(14 foes + intents), `combat.js` (turns, BARA, Racikan blend, statuses),
`map-gen.js` (45-room branching map), `relics.js` (12 Pusaka, 6 Jamu,
events), `render.js` (all drawing, cover = one-frame proof), `main.js`
(run flow), `shots.js` (deterministic screenshot states), `audio.js`,
`config.js`, `random.js`. `main.ts` hands the game in with
`vendor/makefun-game.ts`.
