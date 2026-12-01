//@src 16j_designs.js
// ============================================================ faction hull designs (Beyond stage 6, first wave: the fighters)
// Each power builds each fighter class its own way, with its own model (generated in code: tools/previews/beyond_hulls.py,
// packed by tools/build_models.py as dz_*) and its own stats in more than one number. A design replaces the faction's flat
// trait for that class; classes without a design yet keep the shared model and the trait. AI fleets fly their power's designs.
// A pilot's design line (P.faction) follows the hull it last bought: a power's yard builds that power's designs, and each
// freeport's yard builds a mix of designs rolled when the galaxy is made.
// m: model; multipliers on hull, shield, energy (capacity), regen, speed, acc (thrust), turn, radius, dmg; lock: lock-time
// factor; w/u: weapon and utility slots when they differ from the class's
// 30 Nov 2026 (user): "All ships should have baseline 1.0 values" - a design is a look, a name and its parts (weapon
// slots, utilities); the only stat differences between the powers' ships are their traits (FACTIONS[f].trait: +12% / -12%)
const DESIGN={
  halcyon:{interceptor:{m:'dz_swift',name:'Swift',txt:'A light swept interceptor with a glass canopy'},
    striker:{m:'dz_kite',name:'Kite',txt:'A swept, bird-like striker'},
    heavy:{m:'dz_osprey',name:'Osprey',u:['land','scanner'],txt:'A gun platform on twin booms'}},
  varkesh:{interceptor:{m:'dz_fang',name:'Fang',w:['gun','gun','laser','missile'],txt:'A blocky armoured slab with exposed guns, an extra weapon slot'},
    striker:{m:'dz_talon',name:'Talon',txt:'An armoured pincer'},
    heavy:{m:'dz_halberd',name:'Halberd',w:['gun','gun','gun','laser','missile','missile'],txt:'A blocky brawler with six weapon slots'}},
  ostrova:{interceptor:{m:'dz_mote',name:'Mote',txt:'A slender spire with a reactor halo'},
    striker:{m:'dz_wisp',name:'Wisp',txt:'A crescent around a reactor halo'},
    heavy:{m:'dz_vigil',name:'Vigil',txt:'A spire focus platform with sensor masts'}}};
function designOf(fac,cls){return(DESIGN[fac]||{})[cls]||null}
{const o=shipStatsBase;shipStatsBase=function(fac,cls,T){const d=designOf(fac,cls);if(!d)return o.apply(this,arguments);const B=o.call(this,fac,cls,T),k=x=>d[x]||1;   // the faction's trait applies to its designs too (30 Nov 2026: it was skipped)
  B.hull*=k('hull');B.sCap*=k('shield');B.eCap*=k('energy');B.eRegen*=d.regen||k('energy');B.maxSpd*=k('speed');B.thrust*=k('acc');B.turn*=k('turn');B.radius*=k('radius');B.dmg*=k('dmg');B.design=d.name;return B}}
{const o=vK;vK=function(P,key){const v=o.apply(this,arguments);if(key==='lockK'&&P){const d=designOf(P.faction,P.cls);if(d&&d.lock)return v*d.lock}return v}}
// the design a dock's yard builds for a class: a power's yard its own, a freeport's the one rolled for it
// (Beyond, 3 Nov 2026, the user: each freeport a random mix of hulls) every hull a freeport's yard builds is rolled to one
// power's line, work ships and scouts too, so each freeport offers a mix; older saves fill in the classes they lack
// (user) favouring the nearest power: its line half the time, the other two a quarter each
function yardNear(id){let best=null,bd=1e9;for(const f of FAC_IDS){const h=HOP[id]&&HOP[id][FAC_HOME(f)];if(h!=null&&h<bd){bd=h;best=f}}return best}
function yardPick(id){const n=yardNear(id);if(!n)return pick(FAC_IDS);if(Math.random()<.5)return n;return pick(FAC_IDS.filter(f=>f!==n))}
function yardRoll(){S.yardRoll=S.yardRoll||{};for(const id in S.stations||{}){const R=S.stations[id];if(!R||R.owner!=='neutral')continue;const o=S.yardRoll[id]=S.yardRoll[id]||{};for(const k of YARD_IDS)if(!o[k])o[k]=yardPick(id)}}
function yardDesign(c,cls){if(!c||c.kind!=='station')return null;if(c.owner==='neutral'){yardRoll();const r=(S.yardRoll||{})[S.player.sector];return r&&r[cls]||null}if(!designOf('halcyon',cls))return null;if(FAC_IDS.includes(c.owner))return c.owner;return null}
{const o=newGame;newGame=function(){const r=o.apply(this,arguments);if(S)yardRoll();return r}}
// buying a fighter takes this yard's design: your design line becomes that power's (it goes back if the purchase fails)
{const o=dockAction;dockAction=function(act,arg){if(act==='hull'&&!S.unb){const c=dockCtx(),P=S.player,f=yardDesign(c,arg);if(f&&f!==P.faction){const f0=P.faction;P.faction=f;dockErr='';o.apply(this,arguments);
      if(!String(dockErr).startsWith('✓')){P.faction=f0;return}fitOf(P);if(W&&W.player){refreshPlayerStats();W.player.fac=f}dockErr+=` It's ${/^[AEIOU]/.test(FACTIONS[f].short)?'an':'a'} ${FACTIONS[f].short} design: the ${designOf(f,arg)?designOf(f,arg).name:FAC(f).hulls[arg]}.`;return}}return o.apply(this,arguments)}}
// every freeport has a yard (Beyond): it builds the faction designs rolled for it, for anyone who can dock
{const o=dockCtx;dockCtx=function(){const c=o.apply(this,arguments);if(c&&c.kind==='station'&&c.owner==='neutral'&&!S.unb)c.hulls=true;return c}}
// ---- the powers' work ships (miners and haulers): their own approved models (tools/previews/beyond_work.py, packed as dz_*).
// Models only for now: the classes keep Driftgate 1's stats and slots, so no design line or stat changes come with them.
const WORK_MDL={halcyon:{skiff:'dz_wren',prospector:'dz_plover',dredger:'dz_heron',courier:'dz_tern',freighter:'dz_albatross',bulker:'dz_pelican'},
  varkesh:{skiff:'dz_pick',prospector:'dz_gouge',dredger:'dz_sledge',courier:'dz_runner',freighter:'dz_bulwark',bulker:'dz_rampart'},
  ostrova:{skiff:'dz_glim',prospector:'dz_lumen',dredger:'dz_delve',courier:'dz_drift',freighter:'dz_cairn',bulker:'dz_monolith'}};
{const o=shipMesh;shipMesh=function(fac,cls){const m=WORK_MDL[fac]&&WORK_MDL[fac][cls];if(m&&mdlHas(m)){const key='wk'+fac+cls;if(MESH[key])return MESH[key];const L=new GB();L.seg([0,0,0],[0,0,0],[0,0,0]);
  return MESH[key]={hull:mdlMesh(m,fac,1),rim:L.upload(true),eng:engFix(m).map(e=>e.slice()),mdl:true}}return o.apply(this,arguments)}}

