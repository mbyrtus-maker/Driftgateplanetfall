//@src persist/900_persist.js
// The persistent-galaxy test copy (PLANETFALL_DESIGN.md, "Building the persistent galaxy: the test copy"). Only in test/index.html,
// built by `python3 tools/build.py --persist`; the live game never loads this file. PERSIST holds the test copy's settings.
// build: a hash of this build, filled in by build.py (the server turns away a browser on another build).
// srv: the server's own records, never part of S (so never sent to guests): pilot tokens, pilot records, bans. server.js loads
// them from data-test/<code>/pilots.json and writes them back with every backup.
const PERSIST={v:1,label:'Persistent test',build:'__PERSIST_BUILD__',max:10,srv:{tok:{},rec:{},ban:{}}};
