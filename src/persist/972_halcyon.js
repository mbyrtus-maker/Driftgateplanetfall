//@src persist/972_halcyon.js
// Halcyon's ship trait cut (Matt, 10 Dec 2026: "Cut the [Charter] down to 18%"). In the 96-hour checks Halcyon led half of all hours
// and reached 24 systems in 13 of 20 galaxies (Ostrova 7, Varkesh 5). Its +25% (613_bal3.js's BAL3.perkUp, shields) becomes +18%,
// in the persistent build only; the live game keeps +25% until this is ported.
BAL3.perkUp.halcyon=.18;FACTIONS.halcyon.trait.shield=1.18;FACTIONS.halcyon.traitText=FACTIONS.halcyon.traitText.replace(/Shields \+\d+%/,"Shields +18%");
// Fights out of view use the live-fit table's side strength (04b_livefit.js, LF.s: halcyon 1.125), not the trait itself, so the cut is
// carried there too: a ship's worth goes about as the square root of its staying power, and shields are most of it, so
// x sqrt(1.18/1.25) (1.125 to about 1.093). Ostrova's trait change (957_ostrova.js) never reached LF.s: out of view it still fights at 1.065.
LF.s.halcyon=+(LF.s.halcyon*Math.sqrt(1.18/1.25)).toFixed(4);
