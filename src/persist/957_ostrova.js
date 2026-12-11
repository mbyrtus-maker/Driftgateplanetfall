//@src persist/957_ostrova.js
// Ostrova's ship trait (Matt, 10 Dec 2026: "Increase weapons and soften shield cut slightly"). With 613_bal3.js's perks the powers'
// strengths were Halcyon shields +25%, Varkesh hull +20% and Ostrova weapons +12% (never raised), each with a 3% weakness, and Ostrova
// trailed in every first-Ascendancy run; on neutral stats it drew level (27 galaxies, 10 Dec 2026). Persistent build: weapons +20% (as
// Varkesh's strength), shields -2%. The live game keeps +12% / -3% until this is ported.
BAL3.perkUp.ostrova=.2;bal3Perks();FACTIONS.ostrova.trait.shield=.98;FACTIONS.ostrova.traitText=FACTIONS.ostrova.traitText.replace(/Shields −\d+%/,'Shields −2%');
// (later the same day) Fights out of view use the live-fit side strength (04b_livefit.js, LF.s), which the trait change above never
// reached: out of view Ostrova still fought at 1.065. Carried there the way 972_halcyon.js does it (a ship's worth goes about as the
// square root of its staying power times its damage): x sqrt(1.20/1.12) for the weapons and x sqrt(0.98/0.97) for the shields, 1.065 to about 1.108.
LF.s.ostrova=+(LF.s.ostrova*Math.sqrt(1.2/1.12)*Math.sqrt(.98/.97)).toFixed(4);
