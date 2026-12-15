# Ember & Echo — 8 Scenes, 72 Fair Differences, Magnifier + Keyboard Hunt

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/maulanaf85-hub/ember-and-echo-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/maulanaf85-hub/ember-and-echo-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A spot-the-difference hunt across eight hand-painted procedural scenes.
Two near-identical pictures sit side by side — the ember and its echo —
and somewhere in each pair, nine quiet lies are hiding.

## Play

Open `game/index.html` in a desktop browser. No build step, no assets,
no network: every scene is painted with canvas paths at load, and every
sound is synthesised with WebAudio.

- **Click** a difference on either picture to mark it.
- **←↑↓→ / WASD** steer twin crosshairs, **Enter** marks, **Tab/Q/E**
  swaps the active twin.
- **M** toggles the 2× magnifier lens, **H** spends a hint (3 per scene),
  **L** opens the scene map, **P** pauses, **R** restarts, **?** helps.

## The hunt

- 8 scenes × 9 differences = **72 fair differences**: a lantern turns
  teal, a cat vanishes, a clock tells the wrong hour, a treasure chest
  opens, a snowman loses its nose…
- A ticking clock that tightens scene by scene (3:30 → 2:50), a wrong
  click costing −100 points and −5 seconds.
- Streak scoring (+50 more per find in a row), hint rings on both
  twins, stars per scene, sequential unlocks, saved progress.
- Procedural music-box audio whose key follows the scene; find-chimes
  climb with your streak.

## The eight scenes

| # | Scene | Clock | Watch for |
|---|-------|-------|-----------|
| 1 | Lantern Market at Dusk | 3:30 | a vanishing cat, a paper boat |
| 2 | Clocktower Square | 3:20 | the wrong hour, a missing bell |
| 3 | Rainy Bookshop Alley | 3:15 | a reader upstairs, lost flowers |
| 4 | The Night Train Platform | 3:10 | a fast clock, a dark carriage |
| 5 | The Glass-Fern Greenhouse | 3:05 | koi, a snail's new stripes |
| 6 | Deep Reef Garden | 3:00 | an opening treasure chest |
| 7 | The Patisserie Window | 2:55 | stolen cherries, a sleeping cat |
| 8 | Mountain Observatory | 2:50 | a closed dome, a cold campfire |

## How it is built

Each scene is one painter function that draws **both** twins from the
same code; a difference list flips exactly one detail per lie on the
right-hand panel, so the pictures can never drift apart anywhere else.
Scenes render once at 2× for a crisp magnifier, then markers, hint
rings, particles, floating score and drifting motes animate on top.

- `game/src/paint-kit.js` — vector brushes: lanterns, awnings, cats,
  cobblestones, string lights, seeded scatter.
- `game/src/scenes-town.js` — market, clocktower, bookshop, night train.
- `game/src/scenes-wild.js` — greenhouse, reef, patisserie, observatory.
- `game/src/audio.js` — WebAudio music-box, chimes, thuds, fanfares.
- `game/src/main.js` — hunt state, input (mouse + twin keyboard
  crosshairs), HUD, magnifier, overlays, saved progress.

## Hand-in

`node main.ts` copies `game/` and `screenshots/` to `/output` (or
`$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with the vendored
make.fun library in `vendor/makefun-game.ts`, unchanged from the kit.

Built for the make.fun bounty
[best-spot-the-difference-game-20261215-0400](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).
Original art, names and sounds throughout; MIT licensed.
