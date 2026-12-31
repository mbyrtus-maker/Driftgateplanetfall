//@src persist/2168_capbeyond.js
// ==== Any faction builds capitals beyond its limits, and capitals can be decommissioned (Matt, 30 Dec 2026)
// "I meant any faction. And yes need to have a decommission option. Easy on the loyalty one… I wanted it to be strain."
// The cost is in 1547_caplimits.js (CAPX), 912_overreach.js (the powers' strain, the Brood's upkeep) and 1557_pflead.js. Here:
//  1. A power at war whose fleet is full (every class at its limit, afloat or in the slip) goes on to CAPB.plan: 2 Escorts, a
//     Destroyer and a Carrier over, in that order, before station works, as long as its treasury holds CAPB.hours hours of all the
//     garrison pay it would then owe. It is a project like any other: the same yard, slip, kit, funding and supply orders.
//  2. The Brood does the same from the ore left over after all its other steps, while its biomass covers its runway.
//  3. Decommission: a capital of your own lying at one of your Stations with an Orbital Shipyard is broken up; every part it holds
//     (hull, upgrades, craft, stores) goes into that Station's store. Its strain ends at once. Two presses. A power that can no
//     longer pay CAPB.shed hours of its garrisons breaks up a ship over the limit the same way, at one of its stations.
// Parts only move, so the ledger stays exact.
const CAPB={hours:24,shed:2,calm:60,every:60,plan:[['esc',1],['esc',2],['dst',1],['car',1]]};
const CAPB_EV={esc:'escbuild',dst:'dstbuild',car:'frigbuild'},CAPB_N={esc:'an Escort',dst:'a Destroyer',car:'a Carrier'};
function capbOn(){return!!(S&&!S.training&&!NET.cl&&S.glen==='persist')}
function capbSlip(f,k){return(S.events||[]).some(e=>e.type===CAPB_EV[k]&&e.att===f&&e.stage!=='done')}
// the class faction f would build next beyond its limits: null while any class still has room, or its slip is busy
function capbNext(f){const cap={esc:ESC_CAP[f]||0,dst:DST.cap,car:1},n={esc:facEsc(f).length,dst:facDst(f).length,car:facCar(f).length},sl={};
  for(const k in n){sl[k]=capbSlip(f,k);if(sl[k])n[k]++;if(n[k]<cap[k])return null}
  for(const[k,m]of CAPB.plan)if(n[k]-cap[k]<m)return sl[k]?null:k;return null}
// a power's garrison pay an hour with x systems' worth of strain more
function capbPay(f,x){const n=controlCounts();let s=0;for(const sid in S.stations){const R=S.stations[sid];if(R&&R.owner===f&&!R.rebel)s+=ovrStrain(f,sid,n)+(x||0)*ovrPer(f,sid)}return s*OVR.pay}
function capbWar(f){return!!(S.ai&&S.ai[f]&&S.ai[f].war>S.T)}
function capbCan(f,k){return(S.econ.treasury[f]||0)>=CAPB.hours*capbPay(f,CAPX.w[k])}
{const o=resWant;resWant=function(f){const w=o.apply(this,arguments);try{if(w&&w.k!=='dev'||!capbOn()||!S.yards[f]||!capbWar(f))return w;const k=capbNext(f);
    if(k&&capbCan(f,k))return{k,cost:k==='esc'?escCostF(f):k==='dst'?dstCost(f):carCostF(f),over:1}}catch(e){console.error(e)}return w}}
// one being funded is kept until it can't be paid for or a class falls below its limit
{const o=resStillWanted;resStillWanted=function(f,P){if(!P||!P.over)return o.apply(this,arguments);return capbOn()&&!!S.yards[f]&&capbNext(f)===P.k&&capbCan(f,P.k)}}
{const o=resStart;resStart=function(f,P){const r=o.apply(this,arguments);if(r&&P&&P.over&&!STRAT_SIM())allFeed(`${FACTIONS[f].short} is building ${CAPB_N[P.k]} beyond its capital limit, and its garrisons will pay for it.`,'news');return r}}
// ---- the Brood: grown at a node from what is left over
function capbBrood(){const f='brood',T=S.T;if(T<BAL.brLevT||!bloomNodes().length||bioFill()<1)return;const k=capbNext(f);if(!k)return;
  const M=bloomMass(k==='esc'?escCost(f):k==='dst'?dstCost(f):withSeal(CARRIER_COST,f,CAP_SEAL.carrier));if(bioMass()-M<bioRunway())return;
  const L=bloomNodes(),fr=L.filter(bloomFront);for(const R of(fr.length?fr:L).slice().sort((a,b)=>invMass(dStore(b))-invMass(dStore(a)))){const kit=bloomPay(R,M,'swarm');if(!kit)continue;
    S.events.push({id:S.nextId++,type:CAPB_EV[k],t0:T,yard:f,att:f,sector:R.sid,force:kit,until:T+(k==='esc'?ESCORT_TIME:k==='dst'?ESCORT_TIME*DST.timeK:FRIGATE_TIME),stage:'building',bloom:1});
    sidFeed(R.sid,`⚠ ${R.name} in ${DEF[R.sid].name} is swelling: the Brood is growing one more capital than its Bloom can easily feed.`,'warn');return}}
// ---- breaking a ship up
function capbBreak(t,to){const w=WORLDS[t.sector];if(w){const e=w.ents.find(x=>x.alive&&x.tok===t);if(e)inW(w,()=>despawnFrigate(e))}
  for(const k of['load','store','upMat'])if(t[k]){inv.addAll(to,t[k]);t[k]={}}
  if(t.fab){inv.addAll(to,t.fab.kit||{});t.fab=null}S.frigates=S.frigates.filter(x=>x!==t)}
// why your ship can't be decommissioned now ('' when it can)
function capbWhy(P,t){if(!t||!cuqMine(t,P)||t.cmd)return'That isn\'t one of your capital ships.';const R=S.stations[t.sector],at=DEF[t.sector]?DEF[t.sector].name:'?';
  if(!R||!pqOwnR(P,R)||!isPSta(R)||!hasB(R,'yard'))return`Bring ${cuqName(t)} to one of your Stations with an Orbital Shipyard to decommission it (it is at ${at}).`;
  if(t.dest&&t.dest!==t.sector||t.jumpTo)return`${cuqName(t)} is under way: let it arrive first.`;
  if(t.fightT!=null&&S.T-t.fightT<CAPB.calm)return`${cuqName(t)} is in a fight.`;
  if(sortiesOf(t).length)return`${cuqName(t)}'s craft are out on a strike: wait for them.`;
  for(const pid in S.pilots||{}){const Q=S.pilots[pid];if(Q&&Q.docked==='bridge'&&String(Q.bridgeId)===String(t.id))return`A pilot is aboard ${cuqName(t)}.`}
  return''}
function capbDecom(P,id){const t=(S.frigates||[]).find(x=>String(x.id)===String(id)),why=capbWhy(P,t);if(why)return why;const R=S.stations[t.sector],n=cuqName(t),b=capxSys(capxFac(P));
  capbBreak(t,R.stock);if(P.cuq)P.cuq=P.cuq.filter(x=>x.t!==t.id);const a=capxSys(capxFac(P));
  return`✓ ${n} is decommissioned at ${R.name}. Its parts are in the Station's store${b>a?`, and your faction carries the strain of ${b-a} fewer systems`:''}.`}
let CAPB_ASK=null;
{DOCK_ACT.on(['capdecom'],o=>function(act,arg){if(act!=='capdecom')return o.apply(this,arguments);if(NET.cl){netSend({t:'act',act,arg});return}dockErr=capbDecom(S.player,arg);try{renderDock()}catch(e){}return},'2168_capbeyond');
 DOCK_ACT.on(['capdecask'],o=>function(act,arg){if(act!=='capdecask')return o.apply(this,arguments);CAPB_ASK=arg||null;dockErr='';try{renderDock()}catch(e){}return},'2168_capbeyond');}
try{CO_REMOTE.add('capdecom')}catch(e){}
{const o=coClick;coClick=function(act,arg){if(act==='capdecask'){CAPB_ASK=arg||null;coErr='';renderCompany();return}
  if(act==='capdecom'){CAPB_ASK=null;if(NET.cl){netSend({t:'act',act,arg});coErr='Working…';renderCompany();return}dockErr='';dockAction(act,arg);coErr=dockErr;renderCompany();return}return o.apply(this,arguments)}}
// each ship's row in Capital ships: Decommission, then a second press to confirm
{const o=cuqHtml;cuqHtml=function(P,R){let h=o.apply(this,arguments);try{for(const t of cuqShips(P)){const b=(a,x,s)=>`<button class="btn sm" type="button" data-co="${a}" data-act="${a}" data-arg="${x}">${s}</button>`,why=capbWhy(P,t),
      mk=`<b>${esc(cuqName(t))}</b><br>`,i=h.indexOf(mk);if(i<0)continue;const j=h.indexOf('</td>',i);if(j<0)continue;
      const x=why?(/^Bring/.test(why)?'':`<br><span class="note" style="margin:0">${esc(why)}</span>`):CAPB_ASK===String(t.id)?`<div class="note" style="margin:4px 0">Break it up for good? Its parts go into ${esc(S.stations[t.sector].name)}'s store.</div>${b('capdecom',t.id,'Yes, break it up')} ${b('capdecask','','Keep it')}`:`<div style="margin:4px 0 0">${b('capdecask',t.id,'Decommission')}</div>`;
      h=h.slice(0,j)+x+h.slice(j)}}catch(e){console.error(e)}return h}}
// ---- a power that can't pay its garrisons sheds a ship over the limit
function capbShed(f){const o=capxOver(f),k=['car','dst','esc'].find(x=>o[x]>0);if(!k||(S.econ.treasury[f]||0)>=CAPB.shed*capbPay(f,0))return;
  const t=S.frigates.find(x=>x.side===f&&!x.owner&&!x.cmd&&clIs(k,x)&&!x.live&&!(x.dest&&x.dest!==x.sector)&&!(S.T-(x.fightT==null?-1e9:x.fightT)<CAPB.calm)&&!sortiesOf(x).length&&S.stations[x.sector]&&S.stations[x.sector].owner===f);if(!t)return;
  capbBreak(t,S.econ.stock[f]);if(!STRAT_SIM())allFeed(`${FACTIONS[f].short} has broken up ${capName(t)} ${t.name}: it could not pay for a fleet beyond its limit.`,'news')}
function capbTick(){if(!capbOn())return;if(S.capbT!=null&&S.T-S.capbT<CAPB.every)return;S.capbT=S.T;for(const f of FAC_IDS)capbShed(f);if(BIO.on)capbBrood()}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{capbTick()}catch(e){console.error(e)}return r},'2168_capbeyond');}
