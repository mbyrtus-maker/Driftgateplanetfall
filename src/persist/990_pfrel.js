//@src persist/990_pfrel.js
// A declared player faction on every board of relations between the powers (Matt, 11 Dec 2026: "Make sure the player faction
// (once created) shows up on the allegiance or war powers friendly - hostile boards"). Persistent test copy only (Matt: main is
// deprecated). The boards read relSides(); the helpers (relBandX, relShort, relCol) are in 106_leaders.js.
relSides=function(){return[...FAC_IDS,...relPFs().map(F=>'pf:'+pkeyOf(F))]};
