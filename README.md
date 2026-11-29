[![make.fun](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Kazutor/fighting-game-20261129/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Kazutor/fighting-game-20261129/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)

# Ember & Tide: Island Clash — 2-player fighting game

A complete two-player fighting game in plain static files: **3 fighter pairs** (RAKA vs DEWI on Volcano Beach, KALA vs SARI in the Storm Temple, BIMA vs KIRANA in the Bamboo Grove), **6 moves each** (jab, heavy punch, roundhouse kick, Spirit Blast projectile, block, jump), **best-of-3 rounds** with a 60-second timer, **2-player local** and **vs-CPU** modes, hitstop, screen shake, hit sparks, particles, and synthesised WebAudio sound effects — no network, no build step, all original art, names and sounds drawn in code.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

- **Player 1:** A/D move, W jump, F jab, G heavy, H kick, T Spirit Blast (costs 50 meter), S block.
- **Player 2:** Arrow keys move/jump, Numpad 1 jab, Numpad 2 heavy, Numpad 3 kick, Numpad 0 Spirit Blast, Arrow Down block.
- **Title screen:** 1/2/3 or ←/→ pick a fighter pair, V toggles 2P vs CPU, Enter fights. P pauses, M mutes, R restarts the round.
- First to win 2 rounds takes the match; a K.O. or the timer decides each round.

## Files

- `game/index.html` — the page; `game/src/main.js` — loop and screens; `game/src/config.js` — arena, move table (reach, damage, frames, knockback, meter, hitstop) and the 3 pairs; `game/src/match.js` — rounds, timer, hits, projectiles, CPU brain; `game/src/fighter.js` — fighter state machine; `game/src/render.js` — stage, fighters, HUD; `game/src/input.js` — keyboard + mouse; `game/src/audio.js` — synthesised SFX; `game/src/shots.js` — deterministic screenshot scenes.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json`.
- `screenshots/` — 4 real renders of the game (cover first): title, mid-fight heavy hit, crossing Spirit Blasts, K.O.

Built for the [make.fun best two-player fighting game bounty](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200).
