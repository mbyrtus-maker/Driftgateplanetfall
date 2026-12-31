//@src persist/1557_pflead.js
// A declared player faction that leads is treated as a leading power (Matt, 14 Dec 2026: "Are the ai powers even attempting to
// worsen relations with me or take any of my systems? It's like they don't recognize my ascendancy" / "Also am I hit with strain?").
// Before this, on the galaxy server:
// - the truce against a leader (coalTick, at ASC.truceAt = 20) counted only the powers and the Brood (controlCounts);
// - a power fights a 'player' base only if hostile(power,'player'), which on the server reads the server's own pilot (neutral
//   with everyone), so no power ever sieged a player's Depot or Station, whatever the owner's standing;
// - the Brood's "hunt the leader" (966_menace2.js) knew only the powers;
// - overreach strain (912_overreach.js) charged only the powers.
// Here, with the same numbers as the powers':
// 1. The truce: when a declared faction holds ASC.truceAt (20) systems by the Ascendancy count (ascpPfCounts) and more than any
//    power, the three powers call a truce against it (S.pfCoal = {k, since}) and go to war with it: its bases are their war
//    targets (weighted x3, as a focus), its pilots read War on the boards (pilotHostile), and their ships fight its bases and
//    crews in its systems. It ends when the faction falls to ASC.truceAt - 2, and is held off while the Devouring lasts.
// 2. Standing war: a power the faction is hostile with anyway (pilotHostile on its head: standing below -50 or a fresh aggro)
//    also sieges its bases, as it would a power it is at war with.
// 3. The Brood hunts it: while a declared faction holds more systems than any power, the Brood's offensives weigh player bases x3
//    (its focus), instead of the leading power's.
// 4. Strain: a faction past OVR.from (6) systems pays garrison pay for every base but its capital (it has no home systems) from the base
//    owner's company treasury (or credits before it opens) to the Compact, its colonies lose loyalty, and a base whose colonies
//    riot declares for the Freeport Compact (the powers then court it; it never goes back to the faction).
//    Capital ships beyond the faction's limits (1547_caplimits.js; Matt, 30 Dec 2026) add to it: each strains every base, the
//    capital included and at any size, as CAPX.w more systems would; colonies feel only CAPX.loy of it, within OVR.cap.
// Persistent copy only; everything is a wrapper here. On the server only the host decides (NET.cl never sieges or pays).
const PFL={every:2,focus:3};
let PFL_FIGHT=null,PFL_SID=null;
function pflOn(){return!!(S&&!S.training&&S.glen==='persist'&&typeof ascpPfCounts==='function')}
// the head pilot of faction key k ('pf:<pid>')
function pflHead(k){return k?(S.pilots||{})[String(k).slice(3)]||(S.player&&pkeyOf(S.player)===String(k).slice(3)?S.player:null):null}
// the faction leading the galaxy, if any: [k, count] when it holds more than every power
function pflLeader(){const pc=ascpPfCounts(),cc=controlCounts();let k=null,b=0;for(const x in pc)if(pc[x]>b){b=pc[x];k=x}
  if(!k)return null;const mx=Math.max(0,...FAC_IDS.map(f=>cc[f]||0));return b>mx?[k,b]:null}
// is power f at war with the faction that owns pilot pid's bases?
// cached for a second of game time: hostile() asks this for every shot
let PFL_C={t:-1,m:{}};
function pflWar(f,pid){if(!FAC_IDS.includes(f)||!pid)return false;const t=Math.floor(S.T);if(PFL_C.t!==t)PFL_C={t,m:{}};const key=f+'|'+pid;
  if(key in PFL_C.m)return PFL_C.m[key];return PFL_C.m[key]=pflWar0(f,pid)}
function pflWar0(f,pid){const k=ascpPfOf(pid);if(!k)return false;
  if(S.pfCoal&&S.pfCoal.k===k&&!S.dev)return true;const H=pflHead(k);try{return!!(H&&pilotHostile(H,f))}catch(e){return false}}
// the faction (key) at war with f whose base is station R
function pflWarR(f,R){return!!(R&&R.owner==='player'&&R.pid&&pflWar(f,R.pid))}
// ---- 1. the truce: formed and ended on the host
function pflTruce(){if(NET.cl||!pflOn())return;const L=pflLeader(),C=S.pfCoal,on=ASC.truceAt;
  if(C){const n=ascpPfCounts()[C.k]||0,H=pflHead(C.k);if(n<=on-2||!H||!H.decl){S.pfCoal=null;if(!STRAT_SIM())allFeed(`The truce against ${ascpName(C.k)} has collapsed: ${ascpNum(n)} systems is no longer a threat. Halcyon, Varkesh and Ostrova go back to their own wars.`,'news')}return}
  if(!L||L[1]<on||S.dev)return;S.pfCoal={k:L[0],since:S.T};
  if(!STRAT_SIM())allFeed(`⚔ A truce against ${ascpName(L[0])}: it holds ${ascpNum(L[1])} systems, more than any power. Halcyon, Varkesh and Ostrova set their own wars aside and go to war with it until it falls below ${on-1}.`,'warn')}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{pflTruce()}catch(e){console.error(e)}return r},'1557_pflead');
// its pilots are at war with the powers in the truce (boards, locks, the stand-in's diplomacy)
{const o=pilotHostile;pilotHostile=function(P,x){if(pflOn()&&P&&S.pfCoal&&!S.dev&&FAC_IDS.includes(x)){try{if(ascpPfOf(pkeyOf(P))===S.pfCoal.k)return true}catch(e){}}return o.apply(this,arguments)}}
// ---- 2. war: a power's fightsAt/hostile against 'player' asks which faction owns the base in question
function pflCtxR(){if(PFL_SID)return S.stations[PFL_SID];if(W&&W.sid)return S.stations[W.sid];return null}
function pflPair(a,b){if(a==='player'&&FAC_IDS.includes(b))return b;if(b==='player'&&FAC_IDS.includes(a))return a;return null}
{const o=fightsAt;fightsAt=function(a,b){const r=o.apply(this,arguments);if(r||NET.cl||!pflOn())return r;const f=pflPair(a,b);if(!f)return r;
  if(PFL_FIGHT===f)return true;if(CTX)return r;return pflWarR(f,pflCtxR())}}
// in a system where a faction at war with the power has its base, the power's ships and guns fight that base and its crews
// (server only, outside any pilot's context: there 'player' is the owner of crews and bases, not a pilot)
{const o=hostile;hostile=function(a,b){const r=o.apply(this,arguments);if(r||!MP.server||CTX||!pflOn())return r;const f=pflPair(a,b);if(!f)return r;
  if(PFL_FIGHT===f)return true;return pflWarR(f,pflCtxR())}}
// a siege resolved out of view checks its target's owner again
{const o=resolveSiege;resolveSiege=function(ev){const p=PFL_SID;PFL_SID=ev&&ev.st||null;try{return o.apply(this,arguments)}finally{PFL_SID=p}}}
// a captured player base leaves its owner
{const o=captureDepot;captureDepot=function(sid,side){const R=S.stations[sid],prev=R&&R.owner,pid=R&&R.pid;const r=o.apply(this,arguments);
  try{const R2=S.stations[sid];if(pflOn()&&prev==='player'&&R2&&R2.owner!=='player'){delete R2.pid;delete R2.pst;if(!STRAT_SIM()){const k=ascpPfOf(pid);allFeed(`⚔ ${sideName(R2.owner)} has taken ${k?ascpName(k)+"'s":'a pilot\'s'} base in ${DEF[sid].name}.`,'warn')}}}catch(e){console.error(e)}return r}}
// planning: a power at war with a faction lists that faction's bases (and no other pilot's) among its targets, weighted x3 in a
// truce; the Brood weighs the leading faction's bases x3. Other bases are kept off the list for the one call by a moment's grace.
{const o=planOffensive;planOffensive=function(f){if(NET.cl||!pflOn())return o.apply(this,arguments);
  const hide=[],A=S.ai&&S.ai[f],F0=A?A.focus:undefined;let setF=false,fight=false;
  try{
    if(FAC_IDS.includes(f)){let any=false;
      for(const sid in S.stations){const R=S.stations[sid];if(!R||R.owner!=='player')continue;if(pflWarR(f,R))any=true;else hide.push([R,R.grace])}
      if(!any){hide.length=0;return o.apply(this,arguments)}
      fight=true;PFL_FIGHT=f;
      if(S.pfCoal&&!S.dev&&A&&!(F0&&S.T<F0.until)){A.focus={on:sideNorm('player'),until:S.T+1,k:PFL.focus};setF=true}}
    else if(f==='brood'){const L=pflLeader();if(L&&A&&!(F0&&S.T<F0.until&&F0.on!==sideNorm('player'))){
        for(const sid in S.stations){const R=S.stations[sid];if(R&&R.owner==='neutral')hide.push([R,R.grace])}
        A.focus={on:sideNorm('player'),until:S.T+60,k:PFL.focus};setF=true}}
    for(const [R] of hide)R.grace=S.T+1;
    return o.apply(this,arguments)}
  finally{for(const [R,g] of hide){if(g==null)delete R.grace;else R.grace=g}if(fight)PFL_FIGHT=null;if(setF&&FAC_IDS.includes(f)&&A)A.focus=F0}}}
// ---- 4. strain on a faction past OVR.from systems (912_overreach.js's numbers)
// the faction's capital: its head's first Station, else its head's first base
function pflCap(k){let st=null,any=null;for(const sid in S.stations){const R=S.stations[sid];if(!R||R.owner!=='player'||ascpPfOf(R.pid)!==k)continue;if(R.pid===String(k).slice(3)){if(R.pst&&!st)st=sid;if(!any)any=sid}}return st||any}
// the strain one system over puts on this base
function pflPer(k,sid,cap){const h=cap&&HOP[cap]?Math.min(6,HOP[cap][sid]||0):0,R=S.stations[sid];let s=OVR.k*(1+OVR.far*h/6);
  if(R&&R.built&&S.T-R.built<OVR.freshT)s*=OVR.fresh;if(S.hegemon===k)s*=OVR.heg;return s}
// the part of a base's strain that comes from capital ships beyond the limits
function pflShips(k,sid){const n=capxSys(k);return n>0?n*pflPer(k,sid,pflCap(k)):0}
function pflStrain(k,sid,pc){pc=pc||ascpPfCounts();const cap=pflCap(k),over=sid===cap?0:Math.max(0,(pc[k]||0)-OVR.from),n=over+capxSys(k);
  return n>0?n*pflPer(k,sid,cap):0}
// garrison pay from the base owner's company treasury (or their credits before it opens) to the Compact
function pflPay(P,n){n=Math.floor(n);if(!P||n<=0)return 0;const tr=typeof coFunded==='function'&&coFunded(P);
  const have=tr?(S.econ.treasury[P.co.w]||0):(P.credits||0),m=Math.max(0,Math.min(n,have));if(!m)return 0;
  if(tr)S.econ.treasury[P.co.w]-=m;else P.credits-=m;S.econ.treasury.neutral=(S.econ.treasury.neutral||0)+m;return m}
function pflRebel(R,k){const pid=R.pid;R.owner='neutral';delete R.pid;R.rebel={from:'player',pfk:k,pid,T:S.T,fav:{}};try{sectorOwnerReset()}catch(e){}
  S.rebN=(S.rebN||0)+1;(S.rebLog=S.rebLog||[]).push([Math.round(S.T),R.sid,k,'colonies']);if(S.rebLog.length>60)S.rebLog.shift();
  if(!STRAT_SIM())allFeed(`⚑ Rebellion: the garrison of ${R.name} (${DEF[R.sid].name}) has declared for the Freeport Compact: its colonies are rioting. ${ascpName(k)} has overreached.`,'warn')}
function pflOvrHour(h){const pc=ascpPfCounts();
  for(const sid in S.stations){const R=S.stations[sid];if(!R||R.owner!=='player'||R.rebel)continue;const k=ascpPfOf(R.pid);if(!k)continue;
    const st=pflStrain(k,sid,pc),O=(S.ovr=S.ovr||{})[k]=S.ovr[k]||{sys:0,strain:0,pay:0};O.sys++;O.strain+=st;
    if(st>0)O.pay+=pflPay(lairOwner({pid:R.pid}),OVR.pay*st*h);
    const cols=(S.cols||[]).filter(c=>c.sid===sid&&c.owner==='player'&&ascpPfOf(c.pid)===k),riot=cols.filter(c=>loyState(c)>=3).length;
    if(cols.length&&riot*2>cols.length)pflRebel(R,k)}}
{const o=ovrHour;ovrHour=function(h){const r=o.apply(this,arguments);try{if(pflOn())pflOvrHour(h)}catch(e){console.error(e)}return r}}
// a faction's colonies in a strained system lose loyalty, capped as the powers' are
{const o=coTick;coTick=function(c){const r=o.apply(this,arguments);try{if(pflOn()&&!NET.cl&&c&&c.owner==='player'&&c.pid){const k=ascpPfOf(c.pid),R=S.stations[c.sid];
    if(k&&R&&R.owner==='player'&&ascpPfOf(R.pid)===k){const st=pflStrain(k,c.sid),sh=pflShips(k,c.sid);if(st>0)loyAdd(c,-Math.min(st-sh*(1-CAPX.loy),OVR.cap)*coH())}}}catch(e){console.error(e)}return r}}
