//@src 2018_evenmines.js
// ==== Every power mines at the same rate (Matt, 22 Dec 2026: "Remove it, give Varkesh a new perk"; persistent test copy only)
// Deep Drills (613_bal3.js: Varkesh's sites mined 20% faster) was why Varkesh led: 14.4 systems on average with it against 10.5 and
// 10.2 for the others, 11.7 against 10.8 and 12.1 without (106 galaxies). Varkesh keeps its hulls and their self-repair.
// See "Why Varkesh leads and Ostrova lags" in PLANETFALL_DESIGN.md.
ECO.drill=1;
FACTIONS.varkesh.traitText=FACTIONS.varkesh.traitText.replace(/ · Deep Drills:[^·<]*/,'');
