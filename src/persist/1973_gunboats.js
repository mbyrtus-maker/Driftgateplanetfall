//@src persist/1973_gunboats.js
// ============================================================ the gunboats: one transforming hull per faction (Matt, 22 Dec 2026; persistent galaxy only)
// Matt: "Design two ships that have a normal look and then parts open up and they have a battle formation look" ... "Lets call these
// the gunboat classes for each faction" ... "Merge it all into game. No Ai Pilots yet and no maker parts for it other than standard
// loadout stuff." The agreed numbers are in PLANETFALL_DESIGN.md, "The gunboats in the game".
//  - Six classes: Halcyon Caltrop, Varkesh Windlass, Ostrova Lariat, Freeport Huckster, Unbound Jackdaw, Brood Thistle. Pilots and,
//    since 23 Dec 2026, the makers' CEOs (2054_ceoships.js); no other AI flies one. (The older hull id `gunboat` is the Heavy Bomber and is not one of these.)
//  - Each is sold at its own faction's yards for credits: the Caltrop, Windlass and Lariat at that power's stations, the Huckster at
//    the freeports and at a pilot's own base, the Jackdaw at Scrapheart Haven. The Thistle is not sold (developer panel only).
//  - The weapons are built in and can't be changed: the hull has no weapon slots, two utility slots, and its makers' parts come
//    later. Its weapon damage still grows with the Weapon system's grade.
//  - The stats below are exact at grade 1: no faction trait, design line or balance factor is applied on top.
// This file: the classes, their stats, prices, yards, slots and magazines. 1970_gbmodels.js holds the models, 1976_gbform.js opens and
// closes them and draws them, 1979_gbguns.js fires their weapons, 1982_gbstory.js is their storyline step.
const GBX={price:24000,rating:7,R:30,unit:1/1.45,openR:1.2,openSpd:.76,openT:3,closeT:2,
  // hull, shield, closed speed, reactor (cap, regen), hold; mg and las: damage a second with every gun firing; pods, missiles and
  // torpedoes carried; cannon: a heavy cannon. shut: the guns that work closed ([kind, muzzle numbers, share of the damage])
  k:{
  caltrop:{fac:'halcyon',name:'Caltrop',who:'Halcyon',hull:543,shield:301,spd:246,e:[110,22],hold:24,turn:2.15,acc:1.12,agile:.95,mg:95,las:84,pods:4,msl:4,torp:2,cannon:0,shOpen:1.5,shut:null,col:'#4fd8d0',
    desc:'Halcyon gunboat. The fastest of them closed. Opens into four wings with a twin machine gun in the nose and four linked lasers; its shield recharges half again as fast while open.'},
  windlass:{fac:'varkesh',name:'Windlass',who:'Varkesh',hull:840,shield:255,spd:209,e:[106.7,21.3],hold:40,turn:1.55,acc:.88,agile:.72,mg:93,las:59,pods:2,msl:4,torp:4,cannon:1,shut:{k:'m',i:[0,1],f:.5},col:'#ff7a3d',
    desc:'Varkesh gunboat. Heavy plate. Rolls open on its masts: four linked machine guns, four light lasers, a heavy cannon and four torpedoes. The two nose guns also fire closed.'},
  lariat:{fac:'ostrova',name:'Lariat',who:'Ostrova',hull:560,shield:325,spd:231,e:[110,22],hold:30,turn:1.95,acc:1.02,agile:.88,mg:98,las:101,pods:2,msl:4,torp:2,cannon:0,shut:{k:'m',i:[0,1,2],f:.5},col:'#b893ff',
    desc:'Ostrova gunboat. The strongest shield of them. Its halo stands up round the hull: three linked machine guns and four heavy lasers on the ring. The front guns also fire closed.'},
  huckster:{fac:'freeport',name:'Huckster',who:'Freeport',hull:560,shield:255,spd:197,e:[110,22],hold:90,turn:1.45,acc:.8,agile:.68,mg:139,las:84,pods:6,msl:8,torp:6,cannon:1,shut:{k:'l',i:[0,1,2,3],f:.5},sets:2,col:'#e8c878',
    desc:'Freeport gunboat. Closed, every other pilot reads it as a Medium Hauler; open, it is a gunboat with two sets of four machine guns, a heavy cannon and the most missiles, torpedoes and swarm pods of any. 90 t hold. The slowest of them. The nose lasers also fire closed.'},
  jackdaw:{fac:'pirate',name:'Jackdaw',who:'Unbound',hull:680,shield:240,spd:220,e:[110,22],hold:50,turn:1.75,acc:.95,agile:.8,mg:100,las:84,pods:3,msl:4,torp:3,cannon:1,shut:{k:'m',i:[0,1],f:.5},col:'#d8cd98',
    desc:'Unbound gunboat, welded together from pieces of the other four in their old paint. Two heavy machine guns, four linked lasers and a heavy cannon. The nose guns also fire closed.'},
  thistle:{fac:'brood',name:'Thistle',who:'Brood',hull:1221,shield:0,spd:221,e:[110,22],hold:30,turn:1.75,acc:.95,agile:.8,mg:122,las:0,pods:0,msl:4,torp:0,cannon:1,acid:1,shut:null,col:'#9be35a',
    desc:'Brood gunboat. No shield and the most hull. Its petals fold back round three acid spitters and a heavy acid cannon.'}}};
// no prototype: a ship of class 'constructor' found Object's own and stopped gbStep (30 Dec 2026)
const GB_CLS=Object.create(null);for(const k in GBX.k)GB_CLS['gb'+k]=k;
function gbKey(cls){return GB_CLS[cls]||null}
function gbSpec(cls){const k=GB_CLS[cls];return k?GBX.k[k]:null}
for(const cls in GB_CLS){const D=GBX.k[GB_CLS[cls]];
  CLASSES[cls]={name:D.who+' Gunboat',hull:D.hull/2,shield:D.shield/(172*SHK.k),speed:D.spd/(285*SPEED_K),turn:D.turn,weapon:1,cargo:D.hold,drill:0,radius:GBX.R,rack:D.msl/4,swarm:D.pods,boost:.95,agile:D.agile,acc:D.acc,bcost:1.05,desc:D.desc};
  for(const f of FAC_IDS)FACTIONS[f].hulls[cls]=D.name;for(const f of['freehold','brood'])if(FACTIONS[f])FACTIONS[f].hulls[cls]=D.name;PIRATE.hulls[cls]=D.name;
  HULL_COST[cls]={plate:22,wire:12,coil:6,lattice:2};HULL_SLOTS[cls]={w:[],u:['land','scanner']};CLS_POW[cls]=1.3;PX_BIG.add(cls);
  CK_CLS[cls]={...CK_CLS.heavy,panels:['vitals','speed','weapons']};
  // hullPrice multiplies the set price by HULL_K (601_paybal.js)
  HULL_PRICE_SET[cls]=GBX.price/HULL_K;
  if(D.fac!=='brood'){YARD_IDS.push(cls);HULL_RATING[cls]=GBX.rating}}
YARD_CAT.splice(2,0,['gunboats','Gunboats',Object.keys(GB_CLS)]);

// ---- the stats, exact at grade 1; the systems' grades raise them as any hull's
{const o=shipStatsBase;shipStatsBase=function(fac,cls,T){const D=gbSpec(cls);if(!D)return o.apply(this,arguments);const s=o.call(this,null,cls,T);
  s.eCap*=D.e[0]/110;s.eRegen*=D.e[1]/22;return s}}
// ---- the built-in weapons count as fitted (one of each kind, grade 1: their numbers are the ship's own)
function gbFit(P,k){const D=P&&gbSpec(P.cls);if(!D)return null;return k==='gun'?1:k==='laser'?(D.las?1:0):k==='missile'?1:0}
{const o=fitN;fitN=function(P,k){const n=gbFit(P,k);return n==null?o.apply(this,arguments):n}}
{const o=fitG;fitG=function(P,k){const n=gbFit(P,k);return n==null?o.apply(this,arguments):n}}
{const o=fitGs;fitGs=function(P,k){return gbFit(P,k)==null?o.apply(this,arguments):0}}
{const o=ammoCap;ammoCap=function(P){return P&&gbSpec(P.cls)?1200:o.apply(this,arguments)}}
// missiles carried: the ship's own count, two more a weapon grade per four as any hull, no faction perk on top
{const o=pRack;pRack=function(P){return P&&gbSpec(P.cls)?rackCapC(P.cls,P.tiers.weapon):o.apply(this,arguments)}}

// ---- where each is sold
function gbSoldHere(c,cls){const D=gbSpec(cls);if(!D||!c||c.kind!=='station')return false;
  if(D.fac==='freeport')return c.owner==='neutral'||c.owner==='player';if(D.fac==='pirate')return c.owner==='pirate';return D.fac===c.owner}
function gbSoldTxt(D){return D.fac==='freeport'?'the freeports and at your own base':D.fac==='pirate'?'Scrapheart Haven':D.fac==='brood'?'no yard':`${FAC(D.fac).name} stations`}
// Scrapheart sells a contractor one hull: the Jackdaw
function gbHaven(c){return!!c&&!S.unb&&c.kind==='station'&&c.owner==='pirate'&&!!S.player&&S.player.sector===WRACK.sid}
{const o=dockCtx;dockCtx=function(){const c=o.apply(this,arguments);try{if(gbHaven(c)&&!havenDown()&&!c.hulls){c.hulls=true;c.gbOnly=true}}catch(e){}return c}}
// the yard lists only what it sells (your current hull stays in its list)
function gbYardRun(fn){let c=null;try{c=S&&S.player&&S.player.docked==='station'?dockCtx():null}catch(e){}const keep=YARD_IDS.slice(),me=S&&S.player&&S.player.cls;
  const L=keep.filter(k=>k===me||(gbSpec(k)?gbSoldHere(c,k):!(c&&c.gbOnly)));YARD_IDS.length=0;YARD_IDS.push(...L);try{return fn()}finally{YARD_IDS.length=0;YARD_IDS.push(...keep)}}
{RDOCK_H.on(null,o=>function(){if(!S||S.unb||!S.player||dockTab!=='ship')return o.apply(this,arguments);return gbYardRun(()=>o.apply(this,arguments))},'1973_gunboats')}
{DOCK_ACT.on(['hull'],o=>function(act,arg){if(act==='hull'&&S&&S.player&&!S.unb){const c=dockCtx(),D=gbSpec(arg),P=S.player;
    if(D&&P.cls!==arg&&!gbSoldHere(c,arg)){dockErr=D.fac==='brood'?`The ${D.name} is not for sale.`:`The ${D.name} is sold only at ${gbSoldTxt(D)}.`;return}
    if(!D&&c&&c.gbOnly&&P.cls!==arg){dockErr=`Scrapheart Haven sells contractors one hull: the ${GBX.k.jackdaw.name}.`;return}}return o.apply(this,arguments)},'1973_gunboats')}
// a gunboat is the same ship whoever flies it: buying one never changes a pilot's design line
{const o=yardDesign;yardDesign=function(c,cls){return gbSpec(cls)?null:o.apply(this,arguments)}}
// no Legend start in one
{const o=legValidCls;legValidCls=function(c){return gbSpec(c)?false:o.apply(this,arguments)}}
// the yard's numbers: the built-in weapons in place of the count of weapon slots
{const o=yardInfo;yardInfo=function(c,P,k){let h=o.apply(this,arguments);const D=gbSpec(k);if(!D)return h;
  return h.replace(/<div class="kv"><span>Weapon slots<\/span>[\s\S]*?<\/div>/,'')+`<div class="note" style="margin-top:8px"><b>Built-in weapons.</b> ${gbWpnText(D)}</div>`}}
function gbWpnText(D){const n=(x,s)=>`${x} ${s}${x===1?'':'s'}`;const L=[D.acid?'3 acid spitters':D.sets?'2 sets of 4 linked machine guns':GBM_N[D.name].m===2?(D.name==='Caltrop'?'a twin machine gun':'2 linked heavy machine guns'):`${GBM_N[D.name].m} linked machine guns`];
  if(D.las)L.push(D.sets?'2 twin linked lasers':D.name==='Windlass'?'4 linked light lasers':'4 linked lasers');if(D.cannon)L.push(D.acid?'a heavy acid cannon':'a heavy cannon');
  if(D.pods)L.push(n(D.pods,'swarm pod'));L.push(n(D.msl,'missile'));if(D.torp)L.push(n(D.torp,'torpedo').replace('torpedos','torpedoes'));L.push('2 point-defense turrets');
  return`${L.join(', ')}. ${kb('stealth')} opens battle formation, which these need; the point defense always works${D.shut?', and the front guns fire at half strength closed':''}.`}
const GBM_N={};for(const k in GBX.k)GBM_N[GBX.k[k].name]={m:(GBM_IDX[k].g.m||[]).length,l:(GBM_IDX[k].g.l||[]).length};
// the loadout (Ship, Hangar) says what is built in, and counts the torpedoes among what a rearm fills
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const P=S&&S.player,D=P&&gbSpec(P.cls);if(!D||S.unb||dockTab!=='upg')return r;const b=$('dBody'),h=b&&b.querySelector('.ldhead');if(!h||b.querySelector('.gbwpn'))return r;
  const n=h.querySelector('.note');if(n)n.textContent=n.textContent.replace('0 weapon, ','built-in weapons, ');
  const d=document.createElement('div');d.className='gbwpn';d.innerHTML=`<p class="note" style="margin:4px 0 8px"><b>Built-in weapons:</b> ${gbWpnText(D)} They can't be swapped; their damage grows with your Weapon system's grade.</p>`;h.after(d);
  if(D.torp)for(const x of b.querySelectorAll('.note'))if(!x.children.length&&/Missiles \d+ \/ \d+/.test(x.textContent)){x.textContent=x.textContent.replace(/(Missiles \d+ \/ \d+)/,`$1 · Torpedoes ${gbTpLeft(P)} / ${D.torp}`);break}}catch(e){console.error(e)}return r},'1973_gunboats')}
