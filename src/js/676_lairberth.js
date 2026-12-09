// ============================================================ the Lair's second berth (user, 4 Dec 2026)
// The user, for a level 2 Lair: "graphics showing the berthed second ship or an empty berth if nothing there." A level 2 Lair
// has one berth beside the bay deck: a whole ship (the Hangar's own record, shipRec), kept at the Lair.
//   Swap: docked at the Lair, fly the berthed ship and leave the one you came in on in its place (as the Hangar's "fly", bfly).
//   Fill an empty berth: order one of your ships stored in a Hangar elsewhere; a Compact freighter brings it (LBERTH.fee0 cr plus
//   LBERTH.jump cr a jump, LBERTH.secs seconds a jump; it arrives in the berth). One ship in the berth or on its way at a time.
//   Lost with the Lair: a destroyed Lair takes its berthed ship with it.
// For the Lair's walk-around interior: lairBerthRec(L) is the berthed ship's record (or null), lairBerthCls(L) its class.
const LBERTH={fee0:120,jump:60,secs:60};
function lairBerthRec(L){return L&&L.berth||null}
function lairBerthCls(L){return L&&L.berth?L.berth.cls:null}
function lbLair(P){return P&&P.docked==='lair'?(S.lairs||[]).find(x=>x.id===P.lairId)||null:null}
function lbSwap(P,L){if(!L||(L.lvl||1)<2)return'A berth needs a level 2 Lair.';const r=L.berth;if(!r)return'The berth is empty: order one of your stored ships brought here.';
  if(r.cls==='corvette'&&typeof cvPlvOK==='function'&&!cvPlvOK(P))return'A corvette takes a higher Pilot level.';
  const room=shipStats(P.faction,r.cls,r.tiers,r.tune).cargo;if(invMass(P.cargo)>room){inv.addAll(L.stash,P.cargo);P.cargo={}}
  const cur=shipRec(P);shipLoad(P,r);L.berth=cur;refreshPlayerStats();const p=W&&W.player;if(p&&p.st)p.hull=p.st.hull;
  return`✓ You're flying your ${FAC(P.faction).hulls[r.cls]}. Your ${FAC(P.faction).hulls[cur.cls]} is in the berth.`}
function lbQuote(P,L,i){const r=(P.ships||[])[i];if(!r||r.cvBerth||r.cvOut)return null;const from=typeof vaultSid==='function'&&r.at?vaultSid(r.at):null;const j=from&&HOP[from]&&HOP[from][L.sid]!=null?HOP[from][L.sid]:3;return{r,j,fee:LBERTH.fee0+LBERTH.jump*j,secs:LBERTH.secs*Math.max(1,j)}}
function lbOrder(P,L,i){if(!L||(L.lvl||1)<2)return'A berth needs a level 2 Lair.';if(L.berth||L.berthIn)return'The berth is taken.';const q=lbQuote(P,L,i);if(!q)return'No such ship.';
  if(P.credits<q.fee)return`Bringing it costs ${fmt(q.fee)} cr.`;payFrom(P,'neutral',q.fee);P.ships.splice(i,1);L.berthIn={rec:q.r,eta:S.T+q.secs};
  return`✓ A Compact freighter is bringing your ${FAC(P.faction).hulls[q.r.cls]} to your Lair (${q.j} jump${q.j===1?'':'s'}, about ${Math.ceil(q.secs/60)} min) for ${fmt(q.fee)} cr.`}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{for(const L of S.lairs||[])if(L.berthIn&&S.T>=L.berthIn.eta){L.berth=L.berthIn.rec;L.berthIn=null;
    keyFeed(L.pid,`Your ${CLASSES[L.berth.cls].name} is in the berth at your Lair in ${DEF[L.sid].name}.`,'good')}}catch(e){console.error(e)}return r},'652_landbays');}
// the dock's Overview at your Lair: the berth
{const o=homeHtml;homeHtml=function(c,P){let h=o.apply(this,arguments);try{const L=c&&c.lairRec;if(!L||S.unb)return h;const HN=k=>esc(FAC(P.faction).hulls[k]||CLASSES[k].name);
  let d=`<div class="rcard"><div class="rt"><span>Berth</span><span class="rv">${(L.lvl||1)>=2?(L.berth?HN(L.berth.cls):L.berthIn?'on its way':'empty'):'level 2'}</span></div>`;
  if((L.lvl||1)<2)d+=`<div class="note" style="margin:6px 0">A level 2 Lair has a berth for a second ship.</div>`;
  else if(L.berth)d+=`<div class="note" style="margin:6px 0">Your ${HN(L.berth.cls)} is berthed here.</div><button class="btn" data-act="lbswap" data-arg="${L.id}">Fly the ${HN(L.berth.cls)} (berth the ${HN(P.cls)})</button>`;
  else if(L.berthIn)d+=`<div class="note" style="margin:6px 0">Your ${HN(L.berthIn.rec.cls)} arrives in about ${Math.max(1,Math.ceil((L.berthIn.eta-S.T)/60))} min.</div>`;
  else{const list=(P.ships||[]).map((r,i)=>({r,i,q:lbQuote(P,L,i)})).filter(x=>x.q);d+=list.length?`<div class="note" style="margin:6px 0">Have one of your stored ships brought here:</div>`+list.map(x=>`<div class="act" style="margin:3px 0"><button class="btn sm" data-act="lborder" data-arg="${x.i}">${HN(x.r.cls)} from ${esc(x.r.at&&typeof vaultName==='function'?vaultName(x.r.at):'a hangar')} · ${fmt(x.q.fee)} cr</button></div>`).join(''):`<div class="note" style="margin:6px 0">Empty. Store a ship in a Hangar, then have it brought here.</div>`}
  h+=d+`</div>`}catch(e){console.error(e)}return h}}
{DOCK_ACT.on(["lborder","lbswap"],o=>function(act,arg){if(act!=='lbswap'&&act!=='lborder')return o.apply(this,arguments);if(NET.cl){netSend({t:'act',act,arg});return}const P=S.player,L=lbLair(P);
  dockErr=act==='lbswap'?lbSwap(P,L):lbOrder(P,L,+arg);try{renderDock()}catch(e){}},'652_landbays');}
try{CO_REMOTE.add('lbswap');CO_REMOTE.add('lborder')}catch(e){}
// the ledger: a berthed ship (and one on its way) holds what a Hangar's ship holds: its hold, drone bay, upgrade components, tuning
function lbRecs(){const o=[];for(const L of S.lairs||[]){if(L.berth)o.push(L.berth);if(L.berthIn&&L.berthIn.rec)o.push(L.berthIn.rec)}return o}
function lbInv(R){const o={};const a=x=>{for(const k in x||{})o[k]=(o[k]||0)+x[k]};a(R.hullInv);a(R.bay);for(const sl of SLOTS){a(compInv(sl.id,(R.tiers||{})[sl.id]||1));const t=tuneItems((R.tune||{})[sl.id]||0);if(t)o.tune=(o.tune||0)+t}try{a(vrInv(R))}catch(e){}return o}
{LEDGER_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const L=r.L['Fleets in muster']||(r.L['Fleets in muster']=rawZ());for(const R of lbRecs()){const v=invVec(lbInv(R));for(const e of RAWS){L[e]+=v[e];r.tot[e]+=v[e]}}}catch(e){console.error(e)}return r},'652_landbays');}
// a destroyed Lair: the berthed ship goes with it, its materials drifting as salvage
{const o=lairWorldB;lairWorldB=function(dt){const before=(S.lairs||[]).filter(L=>L.berth||L.berthIn);const r=o.apply(this,arguments);
  try{for(const L of before)if(!(S.lairs||[]).includes(L)){const s=S.sectors[L.sid];for(const R of[L.berth,L.berthIn&&L.berthIn.rec])if(R){toDebris(s,lbInv(R));keyFeed(L.pid,`✕ Your ${CLASSES[R.cls].name} went down with the Lair.`,'bad')}L.berth=null;L.berthIn=null}}catch(e){console.error(e)}return r}}
// for the Lair's crew bunk room (level 2): the crews you employ at your depots, by name, hull and job
function lairCrews(P){const k=pkeyOf(P),o=[];for(const sid in S.stations||{}){const R=S.stations[sid];if(!R||R.owner!=='player'||R.kind!=='depot'||(R.pid||'me')!==k)continue;for(const c of R.crew||[])o.push({name:c.name,cls:c.cls,job:c.job,at:DEF[sid]?DEF[sid].name:sid})}return o}
