//@src persist/957_ostrova.js
// Ostrova's ship trait (Matt, 10 Dec 2026: "Increase weapons and soften shield cut slightly"). With 613_bal3.js's perks the powers'
// strengths were Halcyon shields +25%, Varkesh hull +20% and Ostrova weapons +12% (never raised), each with a 3% weakness, and Ostrova
// trailed in every first-Ascendancy run; on neutral stats it drew level (27 galaxies, 10 Dec 2026). Persistent build: weapons +20% (as
// Varkesh's strength), shields -2%. The live game keeps +12% / -3% until this is ported.
BAL3.perkUp.ostrova=.2;bal3Perks();FACTIONS.ostrova.trait.shield=.98;FACTIONS.ostrova.traitText=FACTIONS.ostrova.traitText.replace(/Shields −\d+%/,'Shields −2%');
