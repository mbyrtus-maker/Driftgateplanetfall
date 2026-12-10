//@src persist/966_menace2.js
// The Brood as a constant menace, steps 3 and 4 (PLANETFALL_DESIGN.md, "The Brood as a constant menace"; Matt, 10 Dec 2026).
// 3. It hunts the leader: when the Brood plans an offensive, targets held by the power with the most systems weigh x3 on top of the
//    Brood's own 0.6x to 1.5x "hunts the strong" (planOffensive's focus, as a reprisal uses it).
// 4. Ganging up beats it: the powers' Brood check (BROOD_CHECK: Brood targets x4 and others x0.4, for every power once the Brood has
//    7 systems or more than that power) now applies only to a power the Brood is pressing: one the
//    Brood has attacked in the last MEN2.hurt seconds. The others carry on with their own wars, so the Brood meets one or two powers
//    at a time, not all three.
//    And a small Brood is a nuisance, not a priority: a power's weight on Brood targets (BAL.antiBrood, 1.9) is scaled by
//    min(1, Brood systems / MEN2.big). The first 20-galaxy check of steps 1 and 2 had the Brood flickering between 1 and 2 systems
//    for 40 hours: every node it seeded was razed at once by the power next door.
const MEN2={lead:3,hurt:1800,big:9,smallW:0,calm:2};
// big 9 (later the same day): 7 gave waves of 2 to 7 only; 11 left the Brood parked at 8 to 10 for 20 hours under the size brake; 9 gives waves of 2 to 8 or 9 every few hours.
// (later the same day) on MEN.small systems or fewer the weight is MEN2.smallW, 0 (0.1 left 106 offensives on small-Brood nodes in 4 galaxies: a power at peace with its neighbours has no other target; the size scaling alone (2/7 at 2 systems) also
// had the powers' offensives razing most of a small Brood's new nodes.
function menLeader(){const cc=controlCounts();let b=null;for(const f of FAC_IDS)if(!b||(cc[f]||0)>(cc[b]||0))b=f;return b}
function menPressed(f){return (S.brHit&&S.brHit[f]||-1e9)>S.T-MEN2.hurt}
{const o=planOffensive;planOffensive=function(f){if(!S||S.glen!=='persist')return o.apply(this,arguments);
  if(f==='brood'){const L=menLeader(),A=S.ai.brood;if(A&&L&&!(A.focus&&A.focus.on!==L&&S.T<A.focus.until))A.focus={on:L,until:S.T+60,k:MEN2.lead};return o.apply(this,arguments)}
  if(!FAC_IDS.includes(f))return o.apply(this,arguments);
  const n0=BROOD_CHECK.n,u0=BROOD_CHECK.up,d0=BROOD_CHECK.down,a0=BAL.antiBrood;const p=menPressed(f);if(!p){const c=controlCounts().brood||0;BAL.antiBrood=a0*(menQuiet()?MEN2.smallW:Math.min(1,c/MEN2.big))}if(p)BROOD_CHECK.n=0;else{BROOD_CHECK.up=1;BROOD_CHECK.down=1}
  try{return o.apply(this,arguments)}finally{BROOD_CHECK.n=n0;BROOD_CHECK.up=u0;BROOD_CHECK.down=d0;BAL.antiBrood=a0}}}
// who the Brood is hitting: every Brood offensive marks the power that holds its target
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(S&&S.glen==='persist'){S.brHit=S.brHit||{};for(const e of S.events){if(e.att!=='brood'||e.type!=='offensive'||e.stage==='done')continue;
  const ow=sideNorm(e.st?(S.stations[e.st]&&S.stations[e.st].owner):(e.target&&S.outposts[e.target]&&S.outposts[e.target].owner));if(FAC_IDS.includes(ow))S.brHit[ow]=S.T}}}catch(e){}return r},'966_menace2');}
// The same for the powers' capital ships, which razed most of a small Brood's nodes (a 12-hour check: 203 of 353 nodes, a median
// node lived 4.5 minutes): a Brood node scores BAL.capBrood in frigOrders (7, against 3 for a rival's depot), scaled here, for a power the Brood
// isn't pressing, to 1 + 6 x min(1, Brood systems / MEN2.big): a power the Brood has hit lately hunts its nodes as before.
{const o=frigOrders;frigOrders=function(t){if(!S||S.glen!=='persist'||!t||t.side==='brood')return o.apply(this,arguments);const c0=BAL.capBrood;
  const f=sideNorm(t.side);BAL.capBrood=menPressed(f)?7:menQuiet()?-4:1+6*Math.min(1,(controlCounts().brood||0)/MEN2.big);try{return o.apply(this,arguments)}finally{BAL.capBrood=c0}}}
// A capital passing through also razed a Brood node in any system it entered, whatever frigOrders scored (capSiegeAt is only "hostile
// and at war"). So while the Brood holds fewer than MEN2.big systems, an AI power's capital leaves a Brood node alone unless the Brood
// has pressed that power lately or the power has an offensive on that system: it doesn't go out of its way, and it doesn't stop on the way.
// (10 Dec 2026) Calm, a capital won't strike a Brood node but the node's guns still fire on it: escorts parked in Bloom Node systems
// were the biggest single cause of capital deaths (37% after day 1, median life 2 minutes). So while calm a node's system scores -4
// in frigOrders, like any station a capital can't attack, and the capitals stay out.
{const o=capSiegeAt;capSiegeAt=function(sid,t){const r=o.apply(this,arguments);if(!r)return r;try{if(S&&S.glen==='persist'&&t&&!fOwn(t)){const R=S.stations[sid],f=sideNorm(t.side);
  if(R&&R.owner==='brood'&&FAC_IDS.includes(f)&&menQuiet()&&!S.events.some(e=>e.type==='offensive'&&sideNorm(e.att)===f&&e.sector===sid&&e.stage!=='done'))return false}}catch(e){}return r}}
// A small Brood's raids don't rouse the powers: on MEN.small systems or fewer its offensives mark no power as pressed (S.brHit), so its
// neighbours treat it as a nuisance while it breaks out of its hive. A 12-hour check with no small-Brood offensives at all left it
// walled in: the powers had filled every system next to the hive, and a Seeder only builds in an empty system next door.
// (Its offensives every few minutes had kept every power pressed, so each new node was razed within minutes.)
{const o=menPressed;menPressed=function(f){try{if(menQuiet())return false}catch(e){}return o.apply(this,arguments)}}
// The powers' war campaigns (05_freeports_campaigns.js) pick their strikes from campTargets, where a Brood node next door weighs
// x1.5. While the Brood holds MEN.small systems or fewer, an unpressed power's campaigns weigh its nodes by MEN2.smallW too.
{const o=campTargets;campTargets=function(f){const r=o.apply(this,arguments);try{if(S&&S.glen==='persist'&&FAC_IDS.includes(f)&&menQuiet())
  {for(const t of r)if(t.st&&S.stations[t.st]&&S.stations[t.st].owner==='brood')t.w*=MEN2.smallW;return r.filter(t=>t.w>0)}}catch(e){}return r}}
// The powers' mood (later the same day): with the quiet rules above keyed to "MEN.small systems or fewer", the Brood sat pinned at 4
// to 6 systems (it regrew to 4 at once and was struck down at 5). Now the quiet rules hold while the powers are calm, and the powers
// stay roused from the moment the Brood holds MEN2.big systems until it is down to MEN2.calm: a wave, not a pin. S.menHunt is a state,
// not a timer: it changes only with the Brood's system count.
function menQuiet(){return !(S&&S.menHunt)}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(S&&S.glen==='persist'){const c=controlCounts().brood||0;if(c>=MEN2.big)S.menHunt=1;else if(c<=MEN2.calm)S.menHunt=0}}catch(e){}return r},'966_menace2b');}
