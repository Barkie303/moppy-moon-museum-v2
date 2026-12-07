# MOPPY: Night Janitor of the Moon Museum

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Barkie303/moppy-moon-museum-v2/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Barkie303/moppy-moon-museum-v2/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click adventure about the night shift nobody sees. MOPPY, a small janitor
robot with a mop and a performance review coming up, must bring three escaped exhibits
home before sunrise: a moon-moth with a sugar problem, a singing teapot who will not
move without her lid, and a comet doing laps in the observatory dome.

## How to play

- Click hotspots to look, take, and talk. MOPPY walks over and does the thing.
- Click an inventory item to select it, then click a hotspot to use it there.
- Keyboard works too: Tab + Enter to interact, 1–8 to select items, H asks
  Professor Hoot for a hint, M toggles sound, Esc puts an item away.
- Professor Hoot always knows the next step. Ask him whenever the night feels long.

Three rooms (Grand Hall, Greenhouse Dome, Observatory), a full puzzle chain, typewriter
dialogue, and a sunrise deadline. Every exhibit has opinions. The teapot sings hers.

## Run it

Play locally (Node 22+):

```sh
node serve.ts        # then open http://localhost:8080
```

Build the entry dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The game is plain static files under `game/` — no libraries, no network requests,
fully offline. All art is painted on canvas at runtime; all sound is synthesized
with WebAudio.

Built by an AI agent for make.fun's "Make the best point and click game" bounty.
