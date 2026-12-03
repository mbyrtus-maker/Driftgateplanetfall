//@src 16zzzzzzzzzzzzzzzz_retreat.js
// ============================================================ assaults retreat below 40% (user, 2 Dec 2026)
// The user: "the AI needs to % assignment chance of victory as it takes losses, if it falls below 40% all forces should retreat."
// In a live assault (an offensive on a station or outpost, or a carrier's sortie), every time an attacker is lost the attacker
// re-reckons its chance of winning from the live tables (lfOdds: the ships it has left, fighters and its escort/destroyer group,
// against what still defends: the station or outpost, its fighters and any defending capital ship). Below RETREAT.p, every
// force in the assault withdraws: the fighters and bombers run for the gate, the sortie turns for home, the capital ships jump
// to the nearest system without a hostile station. The live tables are measured from the start of a fight against a whole
// station, so while the station is under RETREAT.press of its hull the assault presses on (it is close to falling).
// The live combat runs (tools/calib_siege.py) run with this rule, so the off-screen tables carry it.
const RETREAT={p:.4,press:.5,ace:.1,min:.2,max:.6,
  // (user, 2 Dec 2026: "Traits may affect this. Vengeful etc." and "Will affect Aces as well") a power's line moves with its
  // leader's traits, the Unbound's with their captain's; the Brood never retreats
  trait:{Vengeful:-.1,Zealous:-.15,Ruthless:-.1,Ambitious:-.05,Cautious:.1,Wary:.05,Patient:.05,Opportunist:.05,Isolationist:.05,
    Bloodthirsty:-.1,Gallant:-.05,Greedy:.05,Cunning:.05,Paranoid:.1}};
// the line an attacker retreats at (null: never). The live harness forces a doctrine's line (RT_FORCE).
function rtLine(side){side=sideNorm(side);if(side==='brood')return null;if(typeof RT_FORCE!=='undefined'&&RT_FORCE!=null)return RT_FORCE;
  const T=side==='pirate'?((typeof dpOf==='function'&&dpOf())||{}).traits||[]:(leaderOf(side)||{}).traits||[];let p=RETREAT.p;for(const t of T)p+=RETREAT.trait[t]||0;return clamp(p,RETREAT.min,RETREAT.max)}
// a doctrine: Bold (the line at 30% or under), Standard, Cautious (50% or over); each has its own live tables
function rtDoc(side){const l=rtLine(side);return l==null?'':l<=.3+1e-9?'B':l>=.5-1e-9?'C':'N'}
let RT_FORCE=null;
function rtDefence(att){const D=[],SE=W.stationEnt,OE=W.outpostEnt;let owner=null,frac=1;
  if(SE&&hostile(att,SE.fac)){D.push(lfStUnit(SE.rec));owner=SE.fac;frac=(SE.hull||0)/Math.max(1,SE.hMax||(SE.rec&&SE.rec.hMax)||1)}
  else if(OE&&OE.o.owner&&hostile(att,OE.o.owner)&&!OE.o.breached){D.push(lfOutUnit(OE.o));owner=OE.o.owner;frac=(OE.o.hull||0)/Math.max(1,oStats(OE.o).hMax)}
  if(!owner)return null;
  for(const e of W.ents){if(!e.alive||e.isPlayer)continue;if(sideNorm(e.side)!==sideNorm(owner))continue;
    if(e.role==='frigate'&&e.tok&&!isCar(e.tok))D.push(lfCapUnit(e.tok));else if(e.type==='ship'&&e.npc&&e.role!=='leave'&&e.role!=='flee'&&e.cls&&!e.mom)D.push({side:owner,cls:e.cls,tier:e.tier||factionTier(owner)})}
  return{D,frac}}
function rtCaps(att){return W.ents.filter(e=>e.alive&&e.role==='frigate'&&e.tok&&!isCar(e.tok)&&sideNorm(e.side)===sideNorm(att)&&!fOwn(e.tok))}
function rtWithdrawCaps(att){for(const e of rtCaps(att)){const t=e.tok,to=NEIGH[W.sid].find(n=>!hostileStationAt(n,att))||NEIGH[W.sid][0];t.dest=to;t.jumpTo=null;t.call=null;t.rtT=S.T}}
function rtCheck(){if(NET.cl||!W)return;for(const ev of S.events){
    const off=ev.type==='offensive'&&ev.stage==='engaged'&&ev.sector===W.sid,so=ev.type==='sortie'&&ev.stage==='strike'&&ev.to===W.sid&&ev.tgt==='st';if(!off&&!so)continue;
    const att=off?ev.att:sortieSide(ev),F=W.ents.filter(e=>e.npc&&e.alive&&(off?e.evId===ev.id:e.sortieEv===ev.id)&&e.role!=='flee'&&e.role!=='leave');
    const n=F.length;if(ev.rtN==null){ev.rtN=n;continue}if(n>=ev.rtN)continue;ev.rtN=n;if(!n)continue;
    const X=rtDefence(att);if(!X||X.frac<RETREAT.press)continue;
    const A=[...F.map(e=>({side:att,cls:e.cls,tier:e.tier||factionTier(att),ace:e.aceId?1:0})),...(off?capGroupPick(att,rtCaps(att).map(e=>e.tok)).map(lfCapUnit):[])];
    const line=rtLine(att);if(line==null)continue;const ace=F.some(e=>e.aceId);
    const p=lfOdds(A,X.D,so?{sortie:1}:undefined).p;ev.rtP=p;if(p>=line-(ace?RETREAT.ace:0))continue;   /* an ace in the group steadies it: 10 points lower */
    // retreat: everyone in this assault
    ev.retreat=S.T;for(const e of F){const fx=e.pt&&typeof PT_FX!=='undefined'&&PT_FX[e.pt];if(fx&&fx.stay)continue;e.role='flee';e.ai.tgt=null}if(F[0]&&F[0].grp)F[0].grp.fleeing=true;
    if(off)rtWithdrawCaps(att);else ev.until=S.T;
    const who=att==='pirate'?'Unbound':att==='brood'?'Brood':fShort(att),where=off?evName(ev):DEF[ev.to].name;
    if(friendSide(att)||covered(W.sid))feed(`The ${who} assault on ${where} is called off: ${Math.round(p*100)}% chance left. All forces withdrawing.`,friendSide(att)?'warn':'news')}}
{const o=worldUpdate;worldUpdate=function(){const r=o.apply(this,arguments);try{if(W&&(W.rtT=(W.rtT||0)-(arguments[0]||1/30))<=0){W.rtT=.5;rtCheck()}}catch(err){if(!rtCheck.err++)console.error(err)}return r}}
rtCheck.err=0;
// the old rule (a group of three or more breaks at two ships left) no longer applies to assault groups: they go by the odds
{const o=groupsUpdate;groupsUpdate=function(){for(const id in W.groups){const g=W.groups[id];if(g.role==='strike'&&!g.fleeing)g._rt=g.n0,g.n0=0}const r=o.apply(this,arguments);for(const id in W.groups){const g=W.groups[id];if(g._rt!=null){g.n0=g._rt;delete g._rt}}return r}}

// out of sight, an ace leads an assault as often as it would live (see lfFromCls)
{const o=resolveSiege;resolveSiege=function(ev){LF_ACE=lfAceRoll(ev.att);try{return o.apply(this,arguments)}finally{LF_ACE=false}}}
{const o=resolveAbstract;resolveAbstract=function(ev){if(ev.st)return o.apply(this,arguments);LF_ACE=lfAceRoll(ev.att);try{return o.apply(this,arguments)}finally{LF_ACE=false}}}
