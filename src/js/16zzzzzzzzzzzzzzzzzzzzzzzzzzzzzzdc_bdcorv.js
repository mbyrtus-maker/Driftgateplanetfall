//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzdc_bdcorv.js
// ============================================================ STEP 4 STAGE 4: boarding from a corvette's troop bay (6 Dec 2026)
// A corvette with a Troop Bay boards from inside: stand up from the helm (the bridge walk), go aft to the troop bay's hatch (the
// troop module's socket on the bridge, for now: its own compartment is a graphics job) and press E there. With a target in
// reach the same choice comes up as at an Assault Bay's hull: [1] send the companies (a capital ship: the troop bay's own
// landings, as today; a station or depot: the eight-second fight), [2] go with them on foot. The companies are the troop bay's
// (P.troops, three a Troop Bay); what is left of them comes back to it.
// In reach: a hostile capital ship the troop bay could land on (shields down, hull under 30%, within 700 m: cvBoardable), else a
// hostile station or depot within an Assault Bay's reach of its hull. The Brood's living ships can't be boarded.
function cvTroopTarget(){const p=W&&W.player,P=S.player;if(!p)return null;const T=W.tgt&&W.tgt.kind==='ship'?W.tgt.ref:null;if(T&&cvBoardable(p,T))return{k:'frigate',e:T,cv:1};
  let b=null,bd=1e9;for(const e of W.ents)if(e.role==='frigate'&&cvBoardable(p,e)){const d=d3(e,p);if(d<bd){bd=d;b=e}}if(b)return{k:'frigate',e:b,cv:1};
  const n=asbNear();if(n&&n.d<=Math.max(120,n.t.r*.6)&&(n.t.k==='core'||n.t.k==='depot'))return{k:n.t.k,e:n.t.e,cv:1};return null}
function cvTroopHatch(){const P=S.player;if(!cvHas(P,'troops'))return'No Troop Bay fitted.';if(P.docked||W.dead)return'Not while docked.';if(NET.cl)return'In a shared galaxy the host boards; join their boarding at the hull (F).';
  if(!(P.troops>0))return'No companies aboard: a station or depot replaces them.';const t=cvTroopTarget();if(!t)return'Nothing in reach to board: a hostile capital ship with its shields down and its hull under 30% within 700 m, or a station or depot with its shields down at its hull.';
  if(t.k==='frigate'){const why=cvCapRoom(t.e.tok);if(why)return'Troops stand down: '+why}if(t.k!=='frigate'&&!bdCanWalk(t))return'An unsworn pilot can\'t hold a station: swear to a power first.';
  if(t.k==='frigate'&&!bdCanWalk(t))return'She can\'t be boarded.';
  // to the hatch: the bridge walk ends there and the choice comes up
  cvBrLeave(true);W.bdAsk={e:t.e,t0:W.t,cv:1};try{SFX.ping&&SFX.ping()}catch(e){}return''}
{const o=cvBrStations;cvBrStations=function(P){const L=o.apply(this,arguments);for(const s of L)if(s.k==='troops'){s.name='Troop bay hatch';s.sub=`board from here · ${P.troops==null?cvTroopMax(P):P.troops} compan${(P.troops==null?cvTroopMax(P):P.troops)===1?'y':'ies'} aboard`;s.hatch=1}return L}}
{const o=cvBrUse;cvBrUse=function(){const s=W&&W.cvBr&&cvBrNear();if(s&&s.hatch){const m=cvTroopHatch();if(m)flash(m,true);return}return o.apply(this,arguments)}}
