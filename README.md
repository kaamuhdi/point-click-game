# Lentera Senja — Misteri Warung Kopi

A complete, original point-and-click game. One painted dusk scene: Nara's
coffee stall at the edge of a rice field. Click the copper kettle, the old
wooden drawer and the fogged window, listen to Nara — she remembers what you
did — unlock the chest under the counter with the brass key, and light the
Lantern of Dusk before the sunset is gone.

- **Play:** mouse / touch to click hotspots and inventory items; keyboard
  `1–5` picks a hotspot, `Tab` cycles inventory, `Esc` clears the selection,
  `Enter` advances dialogue.
- **Puzzle:** brew coffee → find the brass key in the drawer → wipe the
  window for Grandfather's clue → open the chest → hang and light the lantern.
- **Tech:** plain Canvas 2D + DOM, no libraries, no network requests, no
  audio files (all sounds are synthesized with WebAudio). No build step:
  `node serve.ts` serves `game/` on http://localhost:8080.
- **Screenshots:** `screenshots/` holds three real renders of this game's own
  code, taken in headless Chromium. `shots.json` lists them; `?shot=start`,
  `?shot=play` and `?shot=solved` stage each scene deterministically.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored
`vendor/makefun-game.ts` library.

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/kaamuhdi/point-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/kaamuhdi/point-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

## License

MIT — see `LICENSE`.
