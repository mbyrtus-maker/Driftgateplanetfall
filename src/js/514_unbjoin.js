// ============================================================ Planetfall: joining the Unbound (More planet features doc, 26 Nov 2026)
// In a normal galaxy any contractor can fly to The Wrack and run the Rusty Tankard's rumours for the Unbound (black-market
// runs and convoy plunder, 139_wrack.js). Each one done earns favour with the Unbound, shown only at The Wrack. After three,
// the pilot can declare for the Unbound there and becomes an Unbound faction fighter (sworn 'pirate'): hostile to the three
// powers, friendly with Unbound ships, based at Scrapheart Haven. Declaring costs 30 standing with each power. Leaving is
// possible like any declaration (496_leave.js) and wins nothing back. The Unbound start option (an Unbound galaxy, for a
// callsign with a Legend point) stays as the fast track.
// Legend, as in Unbound galaxies: at the galaxy's end an Unbound fighter earns 1 point if the Brood didn't win, their Infamy
// rank is above Nuisance (200 Infamy) and they have at least one Deed. Infamy comes from Unbound jobs (1 per 20 cr paid) and
// kills of the powers' ships (traders 10, warships 3). Deeds: Heist (a convoy plundered for the Unbound), The long con (a run
// delivered into a power's capital), Ace-breaker (a named ace downed).
// The Unbound don't hold or take planets; they sell illegal goods to colonies: a rioting colony, or a Trade world's
// Metropolis, buys stolen goods at its pads (80% of value, paid by its owner, or the Compact for a Compact world).
const UJ={need:3,fav:10,cost:30,infPer:20,infCiv:10,infMil:3,fence:.8};
function ujOK(P){return!S.unb&&!P.sworn&&!P.decl&&(P.unbN||0)>=UJ.need}
function ujAtHaven(P){const R=S.stations[P.sector];return P.docked==='station'&&typeof wrHaven==='function'&&wrHaven(R)}
function ujDone(P,pay,deed){P.unbN=(P.unbN||0)+1;P.unbFav=Math.min(100,(P.unbFav||0)+UJ.fav);if(pay>0)P.inf=(P.inf||0)+pay/UJ.infPer;if(deed)ujDeed(P,deed);
  if(P===S.player&&!P.sworn&&P.unbN===UJ.need)feed('☠ The Unbound have noticed you. At Scrapheart Haven you can now declare for them.','info')}
function ujDeed(P,d){P.deeds=P.deeds||[];if(!P.deeds.includes(d)){P.deeds.push(d);if(P===S.player)feed(`☠ Deed: ${DEED_NAMES[d]||d}.`,'good')}}
function ujDeclare(P){if(S.unb)return'';if(P.sworn)return'You fly for a power: leave it first.';if(P.decl)return'You lead your own faction: dissolve it first.';if((P.unbN||0)<UJ.need)return`The Unbound want ${UJ.need} jobs done first (${P.unbN||0} so far).`;
  P.sworn='pirate';P.home=null;P.inf=P.inf||0;P.deeds=P.deeds||[];for(const f of FAC_IDS)standAdd(f,-UJ.cost,'you declared for the Unbound',P);
  try{allFeed(`☠ ${P.name||'A contractor'} has declared for the Unbound.`,'news')}catch(e){}
  return`☠ You fly for the Unbound now. The powers think less of you (−${UJ.cost} standing each); Unbound ships are your wing, and Scrapheart Haven is your home.`}
// sworn Unbound pilots dock at the haven, its guns and ships are friendly
{const o=tradeOK;tradeOK=function(P,owner){P=P||S.player;if(owner==='pirate'&&!S.unb&&P&&P.sworn==='pirate')return true;return o.apply(this,arguments)}}
{const o=pilotHostile;pilotHostile=function(P,x){P=P||S.player;if(x==='pirate'&&!S.unb&&P&&P.sworn==='pirate')return false;return o.apply(this,arguments)}}
{const o=stHostile;stHostile=function(SE,e){if(!S.unb&&SE&&SE.fac==='pirate'){const P=pilotOfEnt(e);if(P&&P.sworn==='pirate')return false}return o.apply(this,arguments)}}
// counting jobs done: a Tankard run delivered, a convoy plundered for the Unbound
{const o=openDock;openDock=function(){const P=S.player,R=P&&P.run,mine=R&&R.payer==='pirate'&&!NET.cl&&P.docked==='station'&&P.sector===R.to,cr=P?P.credits:0,core=mine&&S.stations[R.to]&&S.stations[R.to].kind==='core';
  const r=o.apply(this,arguments);try{if(mine&&!P.run)ujDone(P,P.credits-cr,core?'con':null)}catch(e){console.error(e)}return r}}
{const o=payKill;payKill=function(e,src,at){const P=S.player,j=P&&P.job&&P.job.by==='pirate'?P.job:null,cr=P?P.credits:0;const r=o.apply(this,arguments);
  try{if(!NET.cl&&P){if(j&&!P.job&&P.credits>cr)ujDone(P,P.credits-cr,'heist');
    if(P.sworn==='pirate'&&!S.unb&&e&&FAC_IDS.includes(e.side)&&(src==='player'||(at&&at.src&&at.src.isPlayer))){P.inf=(P.inf||0)+(e.role==='trader'?UJ.infCiv:UJ.infMil);try{if(aceOfEnt(e))ujDeed(P,'ace')}catch(er){}}}}catch(er){console.error(er)}return r}}
// Legend at the galaxy's end: Unbound fighters by the Unbound rule, everyone else as before
{const o=legAward;legAward=function(side){if(!S||S.training||NET.cl||S.unb)return o.apply(this,arguments);const oa=allPilots,pir=oa().filter(P=>P&&P.sworn==='pirate'&&P.name);
  if(!pir.length)return o.apply(this,arguments);allPilots=function(){return oa.apply(this,arguments).filter(P=>!(P&&P.sworn==='pirate'))};try{o.apply(this,arguments)}finally{allPilots=oa}
  for(const P of pir){const k=P.pid||'me',ok=side!=='brood'&&unbRank(P.inf||0)>0&&(P.deeds||[]).length>0;if(!NET.on||isMe(k))legGrant(P.name,'pirate',ok,P.cls,null);else{const c=readyCl().find(x=>x.pid===k);if(c)send(c.L,{t:'legend',side:'pirate',ok,cls:P.cls})}}}}
// the haven's card: favour (shown only here), declaring, an Unbound fighter's rank
function ujHtml(P){if(S.unb||!P||!ujAtHaven(P))return'';const fav=Math.round(P.unbFav||0),n=P.unbN||0;
  if(P.sworn==='pirate'){const rk=UNB_RANKS[unbRank(P.inf||0)][0];return`<div class="rcard"><div class="rt"><span>☠ The Unbound</span><span class="rv">${esc(rk)}</span></div><div class="note" style="margin:6px 0">You fly for the Unbound. Infamy ${Math.floor(P.inf||0)}${unbRank(P.inf||0)<UNB_RANKS.length-1?` (next rank at ${UNB_RANKS[unbRank(P.inf||0)+1][1]})`:''}. Deeds: ${(P.deeds||[]).map(d=>esc(DEED_NAMES[d]||d)).join(', ')||'none yet'}. At the galaxy's end you earn a Legend point if the Brood haven't won, your rank is above Nuisance and you have a Deed.</div></div>`}
  return`<div class="rcard"><div class="rt"><span>☠ The Unbound</span><span class="rv">favour ${fav}</span></div><div class="note" style="margin:6px 0">Jobs done for the Unbound: ${n} of ${UJ.need}. ${ujOK(P)?`They'll take you in. Declaring costs ${UJ.cost} standing with each power, and leaving later won't win it back.`:P.decl?'You lead your own faction: the Unbound won\'t take you while you do.':`Run the Rusty Tankard's rumours to earn their trust.`}</div>${ujOK(P)?'<div class="act"><button class="btn sm pri" type="button" data-act="ujdecl">Declare for the Unbound</button></div>':''}</div>`}
{const o=allegianceHtml;allegianceHtml=function(P){const h=o.apply(this,arguments);try{return ujHtml(P||S.player)+h}catch(e){console.error(e);return h}}}
{DOCK_ACT.on(["cofence","ujdecl"],o=>function(act,arg){if(act==='ujdecl'){const P=S.player;if(!ujAtHaven(P)){dockErr='Declare at Scrapheart Haven.';return}dockErr=ujDeclare(P);return}
  if(act==='cofence'){dockErr=ujFence(S.player);return}return o.apply(this,arguments)},'493_handover');}
// ---- colonies buy illegal goods: rioting ones, and a Trade world's Metropolis
function ujColBuys(c){try{return(typeof loyState==='function'&&loyState(c)>=3)||(typeof roleHas==='function'&&roleHas(c,'trade')&&c.stage>=3)}catch(e){return false}}
function ujFence(P){const c=coById(P.colId);if(!c||P.docked!=='col'||!ujColBuys(c))return'This colony isn\'t buying.';stolSync(P);const T=S.econ.treasury,payer=c.owner==='player'?null:c.owner;let got=0,n=0;
  for(const k of Object.keys(P.stol||{})){const have=Math.min(stolTot(P,k),P.cargo[k]||0);if(have<=0)continue;const pr=Math.max(1,Math.floor(baseValue(k)*UJ.fence));let can=have;if(payer)can=Math.min(can,Math.floor((T[payer]||0)/pr));if(can<=0)continue;
    inv.take(P.cargo,k,can);inv.add(c.store,k,can);if(payer)T[payer]-=can*pr;got+=can*pr;n+=can;let left=can;for(const f in P.stol[k]){const d=Math.min(left,P.stol[k][f]);P.stol[k][f]-=d;left-=d;if(P.stol[k][f]<=0)delete P.stol[k][f]}if(!Object.keys(P.stol[k]).length)delete P.stol[k]}
  if(!n)return'You carry no stolen goods.';P.credits+=got;if(P.sworn==='pirate')P.inf=(P.inf||0)+got/UJ.infPer;return`✓ ${c.name} took ${n} t of stolen goods, no questions asked: +${fmt(got)} cr.`}
{const o=coHtml;coHtml=function(c,P){let h=o.apply(this,arguments);try{if(P&&P.docked==='col'&&P.colId===c.id&&c.owner!=='player'&&ujColBuys(c)){stolSync(P);let n=0;for(const k in P.stol||{})n+=Math.min(stolTot(P,k),P.cargo[k]||0);
  h=h.replace(/(<\/div>\s*)$/,`<div class="act" style="margin:4px 0"><span class="note" style="margin:0 8px 0 0">${loyState(c)>=3?'With the colony rioting, no one asks where goods came from.':'A Trade world\'s back streets buy anything.'}</span>${n?`<button class="btn sm" type="button" data-act="cofence">Sell ${n} t of stolen goods</button>`:''}</div>$1`)}}catch(e){console.error(e)}return h}}
// leaving the Unbound uses the Allegiance tab's leave row
{const o=leaveHtml;leaveHtml=function(P){P=P||S.player;if(P&&P.sworn==='pirate'&&!S.unb){const N=FAC('pirate');return(lvAsk==='leavefac'
  ?`<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0 10px"><span class="note" style="margin:0;flex:1;min-width:240px;color:var(--amber)">Leave the Unbound? You become an independent contractor based at the nearest freeport. Your standings stay where they are.</span><button class="btn sm pri" type="button" data-act="leavefac" data-arg="yes">Confirm</button><button class="btn sm" type="button" data-act="leavefac" data-arg="no">Cancel</button></div>`
  :`<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0 10px"><span class="note" style="margin:0;flex:1;min-width:240px">You fly for ${esc(N.name)}.</span><button class="btn sm" type="button" data-act="leavefac" data-arg="ask">Leave the Unbound</button></div>`)}return o.apply(this,arguments)}}
// the haven's Overview carries the card too (the haven's tabs have no Allegiance tab)
{const o=homeHtml;homeHtml=function(c,P,srcs,p){const h=o.apply(this,arguments);try{if(c&&c.owner==='pirate')return ujHtml(P||S.player)+h}catch(e){console.error(e)}return h}}
// ---- the Wrack always has work (user, 27 Nov 2026: "make sure the Wrack actually offers Unbound jobs"). The Tankard's runs used
// to trickle in (a 1-in-5 chance a fixer tick), so a pilot arriving early could find none. Now the haven keeps at least three
// open runs, topped up whenever someone docks and every strategic tick, and at the haven the Tankard's rumours lead the list.
const UJ_RUM={min:3};
function ujRumMake(){const R=S.stations[WRACK.sid];if(!wrHaven(R))return null;const st=mkStock(R),goods=Object.keys(st).filter(k=>(st[k]||0)>=6&&ITEMS[k]&&!ITEMS[k].part&&!String(k).startsWith('v_')&&!artVal(k));if(!goods.length)return null;
  const dests=Object.keys(S.stations).filter(s=>{const D=S.stations[s];return D&&FAC_IDS.includes(D.owner)&&HOP[WRACK.sid]&&HOP[WRACK.sid][s]!=null&&HOP[WRACK.sid][s]<=6});if(!dests.length)return null;
  const to=pick(dests),f=S.stations[to].owner,core=S.stations[to].kind==='core',rating=core?'Severe':'Heavy',item=pick(goods),n=Math.min(st[item],ri(5,12));
  const x={id:S.nextId++,from:WRACK.sid,to,f,item,n,rating,payer:'pirate',rum:1,pay:Math.round(baseValue(item)*n*(1+BM_RATE[rating])+250+80*HOP[WRACK.sid][to]),until:S.T+900};S.bm=S.bm||[];S.bm.push(x);return x}
function ujRumFill(){if(NET.cl||!S||S.training||S.unb)return;S.bm=S.bm||[];let n=S.bm.filter(x=>x.from===WRACK.sid&&!x.taken&&S.T<x.until).length,guard=0;while(n<UJ_RUM.min&&guard++<6){if(!ujRumMake())break;n++}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{ujRumFill()}catch(e){console.error(e)}return r},'493_handover');}
{const o=openDock;openDock=function(){try{const P=S&&S.player;if(P&&P.sector===WRACK.sid)ujRumFill()}catch(e){}return o.apply(this,arguments)}}
{JOBS_H.on(null,o=>function(c,P){const out=o.apply(this,arguments);try{if(c&&c.rum){const t=x=>/Rusty Tankard/.test(x.title||'')?0:1;out.sort((a,b)=>t(a)-t(b))}}catch(e){}return out},'493_handover');}
// ---- scavenged ships (user, 30 Nov 2026: "The unbound. Each ship when built gets a random +12% strength and random -12%
// weakness. This is because they are scavenged together ships."): every Unbound ship rolls one strength and one different
// weakness from the six a declared faction chooses from (hull, shields, reactor, weapons, speed, agility), +12% / -12%,
// when it's built. e.scav keeps the roll.
const UNB_SCAV={k:.12,st:{hull:['hull'],shield:['sCap'],energy:['eCap','eRegen'],dmg:['dmg'],speed:['maxSpd','thrust'],turn:['turn']}};
function unbScav(e,roll){if(!e||e.side!=='pirate'||(e.scav&&!roll)||!e.st)return e;const K=Object.keys(UNB_SCAV.st);let up=roll&&roll.up,dn=roll&&roll.down;
  if(!up){up=K[Math.floor(Math.random()*K.length)];dn=up;while(dn===up)dn=K[Math.floor(Math.random()*K.length)]}e.st={...e.st};
  for(const f of UNB_SCAV.st[up])if(typeof e.st[f]==='number')e.st[f]*=1+UNB_SCAV.k;for(const f of UNB_SCAV.st[dn])if(typeof e.st[f]==='number')e.st[f]*=1-UNB_SCAV.k;
  if(roll){e.scav={up,down:dn};return e}e.hull=e.st.hull;e.shield=e.st.sCap;e.energy=e.st.eCap;e.scav={up,down:dn};return e}
// a refit that rebuilds the stats (docFit) keeps the ship's scavenged roll
{const o=docFit;docFit=function(e){const r=e&&e.scav;const before=e&&e.st;const out=o.apply(this,arguments);try{if(r&&e.st!==before){const h=e.hull/e.st.hull,sh=e.st.sCap?e.shield/e.st.sCap:1;unbScav(e,r);e.hull=e.st.hull*h;e.shield=e.st.sCap*sh}}catch(err){}return out}}
{const o=makeNPC;makeNPC=function(role,side){const e=o.apply(this,arguments);try{if(side==='pirate')unbScav(e)}catch(err){}return e}}
