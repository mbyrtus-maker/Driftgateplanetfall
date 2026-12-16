// ============================================================ Colonies feel like their current state: the state, the Brood's raids (Matt, 16 Dec 2026; persistent galaxy only)
// Matt: "Colonies need to feel like their current state. So if there's brood nests nearby they are attacked by brood. If they are
// rioting it needs to look like it. Etc.." This file works out, from what the galaxy already holds, what is happening to a colony
// right now (cflMood): the Brood near it, its loyalty band (strike, riot, breaking away), a war over it (siege of the gate, ground
// war, a bombardment), a blockade, needs run out, a sabotage blackout, a hidden market nearby, a new owner, or good times. The
// looks are built on it in 1799_colfeelfx.js (in flight and over the colony, and on foot in its streets); the colony card says it.
// The Brood's raids (Matt chose "Real raids, light toll"): Brood nests within 3 km of a colony's built-up area raid it, in view and
// out of view alike (coTick runs for every colony): loyalty -1.5 an hour and 1% of its people an hour for each nest, at most 4,
// halved while its guards stand at the gate. Burning the nests ends the raids. The creep's own rules (unrest as it closes in, the
// ground war when it reaches the colony) are unchanged. Nothing here moves a good or a credit.
// See "Colonies look like what is happening to them" in PLANETFALL_DESIGN.md.
const CFL={raid:true,raidR:3000,raidLoy:-1.5,raidPop:.01,raidMax:4,guardK:.5,bombT:900,capT:1800};
// the Brood nests close enough to raid: within raidR of the colony's built-up area
function cflNests(c){try{const w=S.pw&&S.pw[c.sid];if(!w||!(w.creep>0)||!w.cs)return[];const R=CO_R[c.stage]*.6+CFL.raidR;return crpNests(c.sid,w).filter(n=>hyp(n.x-c.x,n.z-c.z)<R)}catch(e){return[]}}
function cflShort(c){let n=0;try{for(const k of coNeeds(c))if((c.store[k]||0)<1)n++}catch(e){}return n}
// what is happening to colony c now. brood: 0 none, 1 nests near (raids) or the creep within reach, 2 the creep at the colony, 3 the
// Brood's ground war. lines: what the colony card says, worst first.
function cflMood(c){const M={brood:0,nests:0,loy:1,strike:false,riot:false,breaking:false,war:null,siege:false,ground:false,bombed:false,gateDark:false,
    blockade:false,short:0,dark:false,hidden:false,captured:false,compact:false,thriving:false,lines:[],key:''};if(!c)return M;
  const w=S.pw&&S.pw[c.sid],W2=w&&w.war,R=CO_R[c.stage];
  M.nests=cflNests(c).length;
  try{if(w&&w.creep>0&&w.cs){if(crpIn(w,c.x,c.z,R*.5))M.brood=2;else if(crpIn(w,c.x,c.z,R*CRP.reach))M.brood=1}}catch(e){}
  if(M.nests&&M.brood<1)M.brood=1;
  if(W2&&W2.att==='brood'&&W2.ph==='ground')M.brood=3;
  try{M.loy=loyState(c)}catch(e){}
  M.compact=c.owner==='neutral';M.strike=M.loy===2;M.riot=M.loy===3;M.breaking=M.loy===4&&!M.compact;
  if(W2&&W2.att!=='brood'){M.war={att:W2.att,def:W2.def,ph:W2.ph};M.siege=W2.ph==='siege';M.ground=W2.ph==='ground'}
  M.bombed=!!(w&&w.bombT>0&&S.T-w.bombT<CFL.bombT);
  try{M.gateDark=pwDark(c.sid)}catch(e){}
  try{M.blockade=coBlocked(c)}catch(e){}
  M.short=cflShort(c);M.dark=c.sabDark>S.T;
  try{M.hidden=!!hmOf(c.sid)}catch(e){}
  M.captured=!!(c.capT&&S.T-c.capT<CFL.capT&&!M.compact);
  M.thriving=M.loy===0&&!M.short&&!M.brood&&!W2&&!M.blockade&&!M.dark;
  // the card's lines
  const L=M.lines,red='#ff8f6b',pur='#c890ff',amb='#f0b24a',grn='#7ad9a7';
  if(M.brood===3)L.push([pur,'The Brood are in the streets: its drop zones are being fought over.']);
  else if(M.brood===2)L.push([pur,'The creep is at the colony\'s edge. Its people are sick and afraid.']);
  if(M.nests)L.push([pur,`Brood raiders from ${M.nests} nest${M.nests>1?'s':''} within ${CFL.raidR/1000} km are attacking it${CFL.raid?': loyalty and people fall each hour until the nests are burned':''}.`]);
  else if(M.brood===1)L.push([pur,'The Brood creep is spreading toward it.']);
  if(M.breaking)L.push([red,'Its people want out: the streets are in open revolt.']);
  else if(M.riot)L.push([red,'Rioting: fires in the streets, barricades, the militia out.']);
  else if(M.strike)L.push([amb,'Its workers are on strike: the works stand idle and pickets hold the gates.']);
  if(M.ground&&M.war)L.push([red,`Ground war: ${pwSideName(M.war.att)} against ${pwSideName(M.war.def)}.`]);
  else if(M.siege&&M.war)L.push([red,`Under siege: ${pwSideName(M.war.att)} are battering the planet's gate.`]);
  if(M.bombed)L.push([red,'Bombarded from orbit: whole blocks are burning.']);
  if(M.gateDark&&!M.siege)L.push([amb,'The planetary gate is dark.']);
  if(M.blockade)L.push([amb,'Blockaded: no liners land, the spaceport is quiet.']);
  if(M.dark)L.push([amb,'Blackout: its power plant is down, the streets are dark.']);
  if(M.short)L.push([amb,`Short of ${M.short} need${M.short>1?'s':''}: rationing, queues at the market.`]);
  if(M.captured)L.push([amb,'Newly taken: its new owner\'s troops patrol the streets.']);
  if(M.hidden)L.push(['#c08cff','Word in the streets: the Unbound run a hidden market out past the edge of town.']);
  if(M.thriving)L.push([grn,'Its people are content and it is growing: the streets are busy and bright.']);
  M.key=[M.brood,M.nests?1:0,M.loy,M.ground?2:M.siege?1:0,M.bombed?1:0,M.blockade?1:0,M.short?1:0,M.dark?1:0,M.captured?1:0,M.thriving?1:0].join('');
  return M}
// ---- the raids, and the times the looks need (an owner change, a bombardment)
function cflOwnerMsg(c,msg,kind){try{if(c.owner!=='player')return;if(c.pid&&c.pid!==NET.me&&S.pilots&&S.pilots[c.pid])netMsg(c.pid,'feed',msg,kind);else if(!c.pid||c.pid===NET.me)feed(msg,kind)}catch(e){}}
function cflRaid(c){const n=Math.min(CFL.raidMax,cflNests(c).length);if(!n||c.owner==='brood'){if(c.raidOn){c.raidOn=0;cflOwnerMsg(c,`${c.name}: the Brood raids have stopped.`,'good')}return}
  const k=loyGuards(c)?CFL.guardK:1,h=coH();loyAdd(c,CFL.raidLoy*n*k*h);c.pop=Math.max(.5,c.pop*(1-CFL.raidPop*n*k*h));
  if(!c.raidOn){c.raidOn=1;cflOwnerMsg(c,`☣ ${c.name} on ${PLANETS[c.sid].name}: Brood raiders from ${n} nest${n>1?'s':''} nearby are attacking. Burn the nests to stop them.`,'bad')}}
{const o=coTick;coTick=function(c){const own0=c.owner;const r=o.apply(this,arguments);
  try{if(c._cflOwn!==undefined&&c._cflOwn!==c.owner)c.capT=S.T;c._cflOwn=c.owner;if(own0!==c.owner)c.capT=S.T}catch(e){}
  try{if(CFL.raid&&S.glen==='persist')cflRaid(c)}catch(e){console.error(e)}return r}}
{const o=pwBomb;pwBomb=function(c,w){const r=o.apply(this,arguments);try{if(w)w.bombT=S.T}catch(e){}return r}}
// ---- the colony card: what is happening, under the title
{const o=coHtml;coHtml=function(c,P){let h=o.apply(this,arguments);try{const M=cflMood(c);if(M.lines.length){const t=`<div class="note" style="margin:6px 0 2px">${M.lines.map(l=>`<div style="color:${l[0]}">● ${esc(l[1])}</div>`).join('')}</div>`;
  const i=h.indexOf('</div>',h.indexOf('<div class="rt">'));if(i>0)h=h.slice(0,i+6)+t+h.slice(i+6);else h+=t}}catch(e){console.error(e)}return h}}
