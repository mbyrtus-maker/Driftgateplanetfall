# Planetfall sims on your PC

Runs persistent-test-copy galaxies headless (strategic only, as `tools/persist_sim.js`) and writes an HTML report: who reaches the
first Ascendancy and when, second place, and each side's systems, treasury, warehouse and fleet stores, capitals, ship tier, Wire,
Coil and raw ore by hour.

1. Install Node.js LTS from https://nodejs.org (once).
2. Put this folder anywhere, with the game page beside `sim.js` as `index.html` (the persistent copy, `test/index.html` from the
   repository). Inside a clone of the repository it finds `test/index.html` on its own.
3. Double-click `run_sims.bat` (the first run installs Playwright and Chromium), or run it from a terminal with options:
   `run_sims.bat --games 200 --hours 48 --brood 1.5`
   - `--games` galaxies (default 100), `--hours` game hours each (48), `--workers` parallel galaxies (your cores minus one)
   - `--brood x` the Brood produces x times faster (grazing x times, builds x times as often)
   - `--tune file.js` code run in the game before the first galaxy
4. Each run makes a folder under `results\` with `results.json` and `report.html`. `node report.js <folder>` rebuilds a report.

A galaxy of 48 h takes about 3 minutes on one worker here; with 8 workers, 200 galaxies take about 75 minutes.
