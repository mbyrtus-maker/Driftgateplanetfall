// ==== No player brand parts (Matt, 12 Dec 2026: "Remove brand parts from players. Let's instead give them the ability to buy
// shares of other makers in the galaxy."; persistent test copy only). See "No brand parts: maker shares instead" in
// PLANETFALL_DESIGN.md.
// - Gone: building your own branded parts and systems at a Depot's or Station's workshop (Fabricate → Your brand), shaping their
//   traits (Company → Products), brand R&D, the overseer's brand restock and the Innovator's brand R&D. The Products section
//   becomes Shares (1154_shares.js).
// - Kept: the company record in S.brands (its name and colour, set on the Identity profile), every base's ordinary sell market
//   and the haulers' sales runs.
// - Existing galaxies, once: every brand part or system anywhere in the galaxy (stores, holds, vaults, hangars, fitted, debris)
//   becomes the standard part of the same kind and grade, which has the same recipe, so the ledger stays exact (a brand part
//   with no such twin is broken back into its recipe where it lies). A brand system's fit mark goes back to standard. A brand R&D
//   project in progress is closed: its prototype's components go back into its lab's store and its funding comes back from
//   the Compact to the company treasury.
function nbKind(I){return I?(I.part||(I.sys?'sys_'+I.sys:null)):null}
function nbSame(a,b){const x=invVec({[a]:1}),y=invVec({[b]:1});return RAWS.every(e=>Math.abs((x[e]||0)-(y[e]||0))<1e-9)}
// a brand item's standard twin: same kind and grade, no brand, no maker, same raw content
let NB_TWIN=null;
function nbTwin(id){if(!NB_TWIN){NB_TWIN={};const std={};for(const k in ITEMS){const I=ITEMS[k];if(!I||I.brand!=null||I.maker||I.mq)continue;const kk=nbKind(I);if(!kk)continue;(std[kk+'|'+(I.grade||1)]=std[kk+'|'+(I.grade||1)]||[]).push(k)}
  for(const k in ITEMS){const I=ITEMS[k];if(!I||I.brand==null)continue;const L=std[nbKind(I)+'|'+(I.grade||1)]||[];NB_TWIN[k]=L.find(s=>nbSame(s,k))||null}}
  return NB_TWIN[id]}
function nbIsBrand(k){return typeof k==='string'&&/^(sy_)?bp\d+_/.test(k)&&ITEMS[k]&&ITEMS[k].brand!=null}
const NB_SET=new Set(['sell','buy','mk','px','keep','prices','fees','want','order','orders']);
// one pass over an object tree: brand keys renamed (counts added), brand ids in lists replaced, brand fit marks cleared
function nbWalk(o,seen,stat,pk){if(!o||typeof o!=='object'||seen.has(o))return;seen.add(o);
  if(Array.isArray(o)){for(let i=0;i<o.length;i++){const v=o[i];if(nbIsBrand(v)){const t=nbTwin(v);if(t){o[i]=t;stat.list++}}else nbWalk(v,seen,stat,pk)}return}
  if(pk==='sysm'){for(const k in o)if(typeof o[k]==='string'&&/^bp\d+$/.test(o[k])){delete o[k];stat.mark++}return}
  for(const k of Object.keys(o)){if(k==='brands'||k==='brandOf')continue;const v=o[k];
    if(nbIsBrand(k)){const t=nbTwin(k);
      if(typeof v==='number'){if(NB_SET.has(pk)){if(t&&o[t]==null)o[t]=v;delete o[k];stat.set++;continue}
        if(t){o[t]=(o[t]||0)+v;delete o[k];stat.units+=v;continue}
        // no twin: the part goes back to its recipe, where it lies
        const rc=ITEMS[k].recipe||{};if(Object.keys(rc).length){for(const r in rc)o[r]=(o[r]||0)+rc[r]*v;delete o[k];stat.broke+=v}continue}
      if(t&&o[t]==null){o[t]=v;delete o[k];stat.other++}nbWalk(o[t]||v,seen,stat,k);continue}
    if(nbIsBrand(v)&&k!=='brand'){const t=nbTwin(v);if(t){o[k]=t;stat.str++}continue}
    nbWalk(v,seen,stat,k)}}
function nbRdClose(){let n=0;for(const N in S.brands||{}){const B=S.brands[N],P2=B&&B.rd;if(!P2)continue;
    const R=S.stations[P2.lab];if(P2.proto&&Object.keys(P2.proto).length){if(R&&R.stock)inv.addAll(R.stock,P2.proto);else{const s=S.sectors[P2.lab];if(s)toDebris(s,P2.proto)}}P2.proto={};
    const P=allPilots().find(p=>p&&pkeyOf(p)===P2.pid),w=P&&coWal(P),cost=(RD.cost&&RD.cost[P2.g])||0;if(w&&cost)transfer('neutral',w,cost);
    B.rd=null;n++}return n}
function nbMigrate(){if(!S||S.training||S.nbDone)return;S.nbDone=1;const stat={units:0,broke:0,set:0,list:0,str:0,mark:0,other:0};
  let rd=0;try{rd=nbRdClose()}catch(e){console.warn('nbRdClose',e)}
  try{nbWalk(S,new WeakSet(),stat,'')}catch(e){console.warn('nbWalk',e)}
  for(const N in S.brands||{}){const B=S.brands[N];if(B){delete B.pts;delete B.g;delete B.set}}
  if(stat.units||stat.broke||stat.list||stat.mark||rd)console.log('[nobrand] brand parts retired',JSON.stringify(stat),'R&D closed',rd)}
TICK_H.on(null,o=>function(){try{if(!NET.cl)nbMigrate()}catch(e){console.warn('nbMigrate',e)}return o.apply(this,arguments)},'1151_nobrand');
// ---- nothing new is branded
brRdTick=function(){};
brFabOn=function(){return false};
brRdStart=function(){return'Company brands are gone: buy shares in the galaxy\'s makers instead (Company → Shares).'};
brMake=function(){return'Your workshop builds standard parts now: company brands are gone.'};
brSave=function(){return'Company brands are gone: name your company on Identity → Profile.'};
DOCK_ACT.on(['make','brsave','brrd'],o=>function(act,arg){
  if(act==='brsave'||act==='brrd'){dockErr=act==='brrd'?brRdStart():brSave();return}
  if(act==='make'&&!S.unb){const k=String(arg).split(':')[0],I=ITEMS[k];if(I&&I.brand!=null){dockErr=brMake();return}
    // 193_brand.js turns a standard part made at your own base into your brand's: it stays standard now
    const P=S.player,R=P&&P.docked==='station'&&S.stations[P.sector],N=I&&I.part&&R&&R.owner==='player'?brSlot(P,true):null,bid=N!=null?`bp${N}_${I.part}`:null;
    if(bid&&ITEMS[bid]&&R.stock){const n0=R.stock[bid]||0,r=o.apply(this,arguments),made=(R.stock[bid]||0)-n0;if(made>0){inv.take(R.stock,bid,made);inv.add(R.stock,k,made);dockErr=`✓ Built ${made} ${I.name}.`}return r}}
  return o.apply(this,arguments)},'1151_nobrand');
// a new pilot's brand slot holds only the company's name and colour
{const o=brSlot;brSlot=function(P,make){const N=o.apply(this,arguments);try{const B=N!=null&&S.brands&&S.brands[N];if(B){delete B.pts;delete B.g}}catch(e){}return N}}
brBudget=function(){return 0};
// the overseer's Innovator no longer funds a brand (1040_overseer.js now invests through 1154_shares.js)
