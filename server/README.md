# Driftgate galaxy server

Runs one Driftgate Planetfall galaxy around the clock on your PC. Outside pilots join it with the normal invite link, at any hour,
whether or not you are playing. The galaxy keeps running when nobody is online, and it is saved to disk every minute.

It does not change the game. The server opens the game in a hidden browser (headless Chromium, through Playwright), hosts your galaxy
code there, and parks its own pilot (named "Server") at a freeport. Pilots connect the same way as always: the public matchmaking
server introduces the browsers, then they talk directly over WebRTC. **You don't need to open ports on your router.**

## Setup (once)
1. Install **Node.js 18 or newer** (the LTS installer from nodejs.org).
2. Open this `server` folder and double-click **`setup.bat`** (or run `npm run setup`). This downloads Playwright and a
   headless Chromium, about 150 MB.
3. Copy `config.example.json` to **`config.json`** and set `"galaxy"` to your galaxy code. Pick something hard to guess:
   anyone who knows the code can join.

## Running it
- Double-click **`start-server.bat`** (or run `node server.js`). Leave the window open; closing it stops the galaxy.
- The window prints the invite link, who is online, galaxy news, and a status line every 10 minutes.
- To stop it, press **Ctrl+C** once in the window and wait for "Server stopped." It saves first: "Saved the galaxy (shutting down
  …)". If it was between galaxies (loading a new build, say) it tells you how old the last save is instead.
- Your PC needs to stay awake. In Windows, set Power & sleep to "Never" while it is serving.

**Invite link:** `https://mbyrtus-maker.github.io/Driftgateplanetfall/?galaxy=YOUR-CODE`. Pilots can also open the game and type
the code into the multiplayer box.

## Settings (`config.json`, or the same names on the command line, e.g. `--backup-mins 5`)
| Setting | Default | What it does |
|---|---|---|
| `galaxy` | (required) | The galaxy code to host. |
| `name` | `Server` | The server pilot's callsign (pilots can't use it). |
| `game` | `published` | `published` loads the game from GitHub Pages, so it always matches what your pilots load. `local` uses `../index.html` from this checkout, served on this PC only (pilots must then be on the same version). A path or URL also works. `test` loads the **persistent test copy** (`…/DriftgatePlanetfall/test/`) and `test-local` uses `../test/index.html` from this checkout (build it with `python3 tools/build.py --persist`); test galaxies keep their saves in `data-test/`, apart from the live game's. |
| `chrome` | | Advanced: a Chromium to use instead of Playwright's own (its full path). |
| `backupMins` | `1` | How often the galaxy is written to disk. |
| `updateMins` | `1` | How often (in minutes) the server checks the game page for a newly published build. When the page has changed on two checks in a row, it saves and restarts on the new build, continuing the same galaxy (with pilots online, it warns them and waits a minute first). `0` turns it off. |
| `hourlyKeep` | `48` | How many hourly snapshots to keep. |
| `onWin` | `new` | When a side wins the galaxy: `new` keeps the old galaxy's save and starts a fresh one on the same code a minute later; `stop` stops the server. |
| `log` | `news` | `news` shows everything except routine notices (contracts, freeport requests); `all` shows everything. |
| `freeport` | `mw` | The freeport where the server pilot parks. |
| `sig`, `mqtt`, `ice` | | Advanced: the game's own matchmaking overrides, passed through unchanged. |

## Admin commands (the persistent test copy)
Type in the server window: `who`, `logins` (who logged in over the last 7 days, when and for how long; `logins 30` for 30 days, `logins all` for everything), `say <message>`, `kick <callsign>`, `ban <callsign>`, `unban <callsign>`,
`release <callsign>` (let that pilot join from a new device), `dev <callsign>` (let that pilot use the developer tools, Ctrl+Alt+D; `undev <callsign>` takes it back, `dev` alone lists them), `saves` (the latest hourly saves) and `restore <hourly save>`
(`saves` and `restore` work on any galaxy). On the test copy the server is the only host: pilots wait while it is down,
each pilot's device gets a token on first join, and up to 10 pilots can be online. Pilot records are kept in `pilots.json`.

**Resets:**
- `resetgalaxy confirm` saves the galaxy, moves it to `finished/<galaxy>-reset-<date>.json` and starts a brand-new galaxy on the
  same code (works on any galaxy). Pilot records (logins, Legend, bans) are kept, so pilots start new pilots in the new galaxy.
- **Choosing a galaxy at start-up:** when you start the server in a window (`start-server.bat`), it first lists your galaxies:
  the one you were in (Enter picks it), every named one, every archived one, and "Start a brand-new galaxy". Type a number,
  name a new galaxy if you chose one, and press Enter to go. The galaxy you were in is kept under its name first. `--pick no`
  (or `"pick": "no"` in `config.json`) skips the list and continues where you left off.
- **Named galaxies** (keep several galaxies on one code and switch between them; pilot logins, Legend and bans are shared):
  - `name <name>`: names the running galaxy (letters, numbers, `-` and `_`; spaces become `-`).
  - `galaxies`: lists the running galaxy, every named galaxy in `galaxies/` and every archived one in `finished/`, with game time.
  - `newgalaxy <name> confirm`: saves the running galaxy as `galaxies/<its name>.json` (`unnamed-<date>` if it has none) and starts
    a brand-new galaxy called `<name>`.
  - `load <name> confirm`: saves the running galaxy the same way and switches to a named galaxy (or an archived one in `finished/`).
  Pilots online are sent back to the menu and rejoin, as with a reset. A pilot who joined the galaxy before finds their pilot there.
  `resetgalaxy confirm` also keeps a named copy when the running galaxy has a name.
- `resetpilot <callsign>` retires that pilot: it stays in the galaxy, offline for good, with everything it owned. Its device is told
  to forget its pilot, so next time it joins as a brand-new pilot. `resetpilots confirm` does this for every pilot.

## Saves
Everything is in `data/<code>/`:
- `latest.json`: the running galaxy. The server always continues from it.
- `hourly/`: one snapshot an hour (the last 48).
- `finished/`: the last save of each galaxy that was won or reset.
- `galaxies/`: named galaxies that are not running (`galaxy-name.txt` holds the running galaxy's name).
- `hourly/` is shared by every galaxy on the code: `restore` of an hourly save from another galaxy leaves the running galaxy unnamed.

To roll back, stop the server, copy an hourly snapshot over `latest.json`, and start it again.

## Things to know
- **When the server is down, a pilot's browser can take over hosting,** because the game is built to hand hosting to the next pilot.
  When the server comes back it sees the code is taken and retries every minute, then takes the galaxy back once that pilot leaves.
  Progress made in the meantime carries over only if that pilot's save gets back to the server. Stopping guests from taking over
  would need a change to the game itself, which hasn't been made.
- **A won galaxy still ends** (the Ascendancy rules in the persistent-galaxy proposal aren't built yet). Until they are, the server
  keeps the finished save and starts a new galaxy.
- The server pilot shows in the roster like any pilot.
- Some strict networks (certain corporate or mobile networks) can block direct browser connections. The game falls back to public
  relay (TURN) servers. If one pilot can never connect, it's usually their network.
- It runs without drawing anything, so it is light on CPU. Each pilot online adds their system's simulation.
