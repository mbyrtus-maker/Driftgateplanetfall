// ============================================================ Convoy Escort: the powers' parts convoys (user, 4 Dec 2026)
// The powers' refits now buy freeport parts and haul them home in their own convoys (334_rd.js, t.cfit), and the user
// chose "raid or protect the parts convoys": they are raided like any convoy (pilots and the Unbound), and each one en route
// is a Convoy Escort job on the Jobs board (stations within CVE.near jumps of it), for any combat hull:
//   Fly with it: each jump it makes with you in the system it leaves or the one it enters counts. When it docks at the
//   power's home, if you were with it for at least half its jumps, the power pays CVE.share of the cargo's value (at least
//   CVE.min) and you get standing for the work. Lost on the way, or you fell behind: no pay. One convoy escort at a time.
const CVE={near:3,share:.12,min:300,xp:120};
JOB_TY.cvesc='Escort';
function cveVal(t){let v=0;for(const k in t.load||{})v+=baseValue(k)*(t.load[k]||0);return v}
function cvePay(t){return Math.max(CVE.min,Math.round(cveVal(t)*CVE.share))}
function cveCombat(P){return!!P&&!LEG_HAUL.has(P.cls)&&!LEG_MINE.has(P.cls)&&!LEG_CAPITAL.has(P.cls)}
function cveConvoys(){return(S.traders||[]).filter(t=>t.kind==='haul'&&t.cfit&&FAC_IDS.includes(t.side))}
function cveMine(P){const k=pkeyOf(P);return cveConvoys().find(t=>t.esc&&sameK(t.esc.k,k))||null}
// the Jobs board
{JOBS_H.on(null,o=>function(c,P,srcs){const out=o.apply(this,arguments);try{if(S.unb||S.training||!c||c.kind!=='station'||!P)return out;const me=pkeyOf(P),hop=sid=>HOP[P.sector]&&HOP[P.sector][sid]!=null?HOP[P.sector][sid]:9;
  for(const t of cveConvoys()){const mine=t.esc&&sameK(t.esc.k,me);if(t.esc&&!mine)continue;const j=hop(t.sector);if(j>CVE.near&&!mine)continue;if(!mine&&!cveCombat(P))continue;
    const to=t.path[t.path.length-1],left=Math.max(0,t.path.length-1-t.leg),pay=cvePay(t);
    out.push({id:'cve:'+t.id,by:t.side,sid:t.sector,ty:'cvesc',title:`Convoy Escort: ${esc(FACTIONS[t.side].short)} refit parts to ${esc(DEF[to].name)}`,
      sub:mine?`your job · with it ${t.esc.w} of ${t.esc.h} jumps · now in ${esc(DEF[t.sector].name)}`:`now in ${esc(DEF[t.sector].name)} · ${left} jump${left===1?'':'s'} to go · ${fmt(Math.round(cveVal(t)))} cr of parts`,
      hops:j,where:j?`${j} jump${j>1?'s':''}`:'here',payN:pay,pay:`${fmt(pay)} cr on arrival`,
      btn:mine?(t.sector!==P.sector?['croute',t.sector,'Set course']:null):['cvetake',t.id,'Take the job'],
      detail:()=>`<p class="note" style="margin:0">${esc(FACTIONS[t.side].name)} is bringing ${fmt(Math.round(cveVal(t)))} cr of refit parts home from a freeport. Fly with the convoy: each jump it makes with you in the system it leaves or the one it enters counts. If you were with it for at least half its jumps when it docks at ${esc(DEF[to].name)}, ${esc(FACTIONS[t.side].short)} pays ${Math.round(CVE.share*100)}% of the cargo's value (${fmt(pay)} cr). Raiders and the Unbound go after these convoys.</p>`})}}catch(e){console.error(e)}return out},'652_landbays');}
function cveTake(P,id){const t=cveConvoys().find(x=>String(x.id)===String(id));if(!t)return'That convoy has docked or is gone.';if(t.esc)return'Another pilot is escorting it.';if(cveMine(P))return'You are escorting a convoy already.';
  if(!cveCombat(P))return'A Convoy Escort takes a combat hull.';if(typeof pilotHostile==='function'&&pilotHostile(P,t.side))return`${FACTIONS[t.side].short} won't hire you.`;
  t.esc={k:pkeyOf(P),w:0,h:0,T:S.T};return`✓ Convoy Escort taken: ${FACTIONS[t.side].short}'s parts convoy, now in ${DEF[t.sector].name}, bound for ${DEF[t.path[t.path.length-1]].name}. Fly with it.`}
{DOCK_ACT.on(["cvetake"],o=>function(act,arg){if(act!=='cvetake')return o.apply(this,arguments);if(NET.cl){netSend({t:'act',act,arg});return}dockErr=cveTake(S.player,arg);try{renderDock()}catch(e){}},'652_landbays');}
try{CO_REMOTE.add('cvetake')}catch(e){}
// each jump: were you there?
{const o=cvStep;cvStep=function(t,prev){try{if(t&&t.cfit&&t.esc){const P=xPilotOfKey(t.esc.k);t.esc.h++;if(P&&!P.dead&&(P.sector===prev||P.sector===t.sector))t.esc.w++}}catch(e){}return o.apply(this,arguments)}}
// docked at home: paid if you were with it for at least half its jumps
{const o=haulArrive;haulArrive=function(t){try{if(t&&t.cfit&&t.esc){const E=t.esc,P=xPilotOfKey(E.k),pay=cvePay(t);t.esc=null;
    if(P&&E.h>0&&E.w*2>=E.h){const got=payKey(E.k,t.side,pay)||0;try{xpAdd(P,CVE.xp,'Convoy Escort','job')}catch(e){}try{standWork(P,t.side,2,'a convoy escort')}catch(e){}keyFeed(E.k,`✓ Convoy Escort: ${FACTIONS[t.side].short}'s parts convoy docked at ${DEF[t.sector].name}. +${fmt(got)} cr.`,'good')}
    else if(P)keyFeed(E.k,`Convoy Escort: the convoy docked, but you were with it for only ${E.w} of ${E.h} jumps: no pay.`,'warn')}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// lost on the way: the job ends
{const o=tradersTick;tradersTick=function(){const before=new Map(cveConvoys().filter(t=>t.esc).map(t=>[t.id,t]));const r=o.apply(this,arguments);
  try{for(const[id,t]of before)if(!S.traders.includes(t)&&t.esc){keyFeed(t.esc.k,`Convoy Escort: ${FACTIONS[t.side].short}'s parts convoy was lost in ${DEF[t.sector].name}.`,'bad');t.esc=null}}catch(e){}return r}}
