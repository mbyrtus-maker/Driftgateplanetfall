//@src persist/2018_magload.js
// ============================================================ a ship's own magazine (Matt, 23 Dec 2026; persistent galaxy only)
// "in battle formation my other guns aren't firing just the nose guns ... The Huckster". Rounds were counted on the pilot, not the
// ship: flying a hull with no machine gun (a corvette above all) set them to 0, and the next ship started with 0, so the Huckster's
// pod guns never fired while its lasers did. Mining charges went the same way.
//  - A ship you change to by any road (bought, a fresh starter, a new hull after a loss) has a full magazine and charge rack.
//  - A berthed ship keeps the rounds, charges and torpedoes it went in with, so swapping ships refills nothing.
//  - A pilot already sitting in a gunboat with an empty magazine from this has it filled once.
{const o=shipRec;shipRec=function(P){const r=o.apply(this,arguments);if(r&&P){if(P.magC===P.cls){r.ammo=P.ammo;r.blN=P.blN}if(P.gbTp!=null&&P.gbTpC===P.cls)r.gbTp=P.gbTp}return r}}
{const o=shipLoad;shipLoad=function(P,r){const x=o.apply(this,arguments);if(P&&r){P.ammo=r.ammo==null?null:r.ammo;P.blN=r.blN==null?null:r.blN;P.magC=P.cls;if(gbSpec(P.cls)){P.gbTp=r.gbTp==null?null:r.gbTp;P.gbTpC=P.cls}}return x}}
{const o=magTick;magTick=function(P){if(P&&P.tiers&&P.cls&&P.magC!==P.cls){if(P.magC!==undefined||(gbSpec(P.cls)&&!P.ammo)){P.ammo=null;P.blN=null}P.magC=P.cls}return o.apply(this,arguments)}}
