# tidebound-flood-duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/zz4560/tidebound-flood-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/zz4560/tidebound-flood-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

## Tidebound Duel: every card you play floods a lane — 24 duels, 72 cards, 18 rivals, 36 skills, 6 bosses

A complete original card game for the desktop browser. Its one big idea:
**a card's tide cost is also the water it pours into its lane.** Play across
**3 lanes** (Shallows, Channel, Deep), each with a visible water gauge and a
flood mark. When a lane's water reaches the mark, the lane **FLOODS**: the
weakest card on **both** sides drowns (Anchor cards hold), and the side with
less total power in that lane takes flood damage. Expensive cards are strong —
and they flood your own board. That tension is the game.

### Content

- **24 duels** in one campaign; your HP persists between duels, heal a little on each win
- **72 unique cards** across 4 suits (Wave ≈, Stone ◆, Ember ✦, Gale ≋), costs 1–6,
  with 8 keyword effects resolved for real: Splash, Anchor, Surge, Shield,
  Draw, Drain, Rally, Undertow
- **18 named rival archetypes** with their own suit pairings, aggression and
  program-generated decks that grow heavier as the campaign deepens
- **36 passive skills** (12 families × 3 ranks) — draft 1 of 3 every third win;
  draft 1 of 3 cards after every won duel
- **6 bosses** on duels 4/8/12/16/20/24, each bending one flood rule
  (lower flood marks, burning floods, extra draws, maelstrom water, lanes
  starting flooded, double drowning)
- Rival hand is face-up, combat log explains every flood, procedural
  WebAudio sounds (play / flood / hit / win / lose), CSS-art card table with
  animated water levels — no external assets, fonts or network requests

### How to play

- **Mouse:** click a card in your hand, then click a lane to play it there.
  Click **End turn** when done — the rival plays, then lanes clash and the
  stronger side in each lane deals the power difference to the opposing hero.
- **Keyboard:** `1`–`7` select a card, `Q`/`W`/`E` play it to
  Shallows/Channel/Deep, `Enter`/`Space` end turn, `H` help, `M` mute,
  `R` restart on the win/loss screens.
- Watch the gauges: a lane at 8/9 floods on the next card played there —
  make sure you are winning that lane before you pour.

### Run it

Open `game/index.html` in a desktop browser (works offline from `file://`),
or serve the folder with any static server. To produce the make.fun dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` via the vendored library.
Source layout: `game/src/cards.js` (72 cards + 36 skills),
`game/src/rivals.js` (18 rivals + 6 bosses), `game/src/engine.js`
(campaign/duel/flood rules + rival AI), `game/src/render.js`,
`game/src/audio.js`, `game/src/main.js` (input + `?shot=` screenshot modes).

---
<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
