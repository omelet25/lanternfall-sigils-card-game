# lanternfall-sigils-card-game

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/omelet25/lanternfall-sigils-card-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/omelet25/lanternfall-sigils-card-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Lanternfall Sigils** — A complete original card-duelling game for desktop Chrome — keyboard and
mouse, no network, no build step. Open `game/index.html` through any static
file server and play.

## The game

The Great Lantern has gone dark, and four keepers guard its flame. You duel
them in turn with a deck of sigil cards in four suits — ▲ Ember (burn and
burst), ● Tide (block, healing, poison), ◆ Gale (speed and weaken) and
■ Stone (heavy guard and slam). There are 32 distinct cards; your deck grows
with a reward choice after every win, and your HP carries between duels.

- **Read the intent.** Each keeper telegraphs its exact next turn — the cards
  and the total damage — so every hand is a decision: block it, weaken it,
  heal through it, or kill first.
- **Resonance combos.** The second card of a suit in one turn gains +3 power;
  the third refunds energy. Sequencing a hand matters as much as its contents.
- **Status play.** Burn and poison tick through block, weaken cuts attacks by
  a quarter, strength rewards multi-hit cards, and block is a resource you
  time against the telegraphed hit.
- **Four keepers, four temperaments.** A reckless cinder imp, a patient tide
  oracle, a tricky gale thief and an unyielding stone warden, each with its
  own deck and AI priorities. Long duels tilt: keepers gain fury, so no duel
  can stall forever.

## Controls

- Mouse: click a card to play it; click End Turn to pass.
- Keyboard: `1`–`8` select a card, `←`/`→` move the selection, `Enter` plays
  it, `E` ends the turn, `H` opens help, `M` mutes the synthesized sound
  effects, `Esc` closes panels.

## Structure

Plain HTML/CSS/ES modules under `game/`, one job per file: card and opponent
data (`js/cards.js`, `js/opponents.js`), seeded RNG (`js/rng.js`), state
(`js/state.js`), rules (`js/rules.js`), opponent AI with telegraphed intent
(`js/ai.js`), rendering (`js/render.js`), screens (`js/screens.js`), input
(`js/input.js`), effects (`js/effects.js`), WebAudio sound (`js/audio.js`)
and orchestration (`js/main.js`). Add `?seed=<anything>` to the URL for a
reproducible run.

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `MAKEFUN_OUTPUT_DIR` (or `/output`) and writes
`dossier.json` via `vendor/makefun-game.ts`.

License: MIT — see `LICENSE`.

## Run it

```sh
# Play in the browser (static server, no build step):
python3 -m http.server 8000 --directory game
# then open http://localhost:8000/ in desktop Chrome

# Or run the hand-in program (Node 22+, standard library only):
MAKEFUN_OUTPUT_DIR=/tmp/lanternfall-output node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
