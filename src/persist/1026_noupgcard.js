// ==== No "Upgrade ready" card where upgrades in place are gone (Matt, 11 Dec 2026; persistent test copy only)
// Matt's screenshot: the dock home offered "Upgrade ready: Armor Grade 2 / Fit Grade 2" (4 Alloy Plate), and pressing it put up
// the red "Upgrades in place are gone" line. With companies on (rdOn(), every persistent galaxy) a better system is a higher grade
// bought from its maker and installed in Loadout, and 334_rd.js refuses 'upg'. The home card and the Ship tab's dot still came from
// Driftgate 1's material upgrade check (upgReady), so they offered a step the game refuses. Here upgReady finds nothing while rdOn().
{const o=upgReady;upgReady=function(){if(rdOn())return null;return o.apply(this,arguments)}}
