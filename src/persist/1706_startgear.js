// The persistent test copy only. A new hull's standard gear, and Legend perk 4's corvette (Matt, 15 Dec 2026).
// 1. "I selected in my legend to start with a corvette and three specific modules and it still had me join with a light fighter":
//    perk 4's module choice (1014_legperks.js) put three modules in the vault and left you in the starter. Now that choice starts
//    you in a Corvette with the three modules fitted in its sockets and its standard weapons and utilities (a new hull's standard
//    gear is made from nothing, the exception of 12 Dec 2026). A pilot of a galaxy under 4 hours old who took the choice before
//    this change, still flies a starter and has no corvette, is moved into one the next time they are docked (once).
// 2. "I took a light miner and now it doesn't start with a mining laser" / "It needs to start with drones and a mining laser":
//    a Light Miner taken at a yard got its mining laser, charge launcher and drone controller only if the station could build
//    them from plate, wire and coil, and its drones only if the station had drones or their makings and you paid; at a freeport
//    short of makings (the server's Meridian freeport at the start) it kept the old ship's guns and an empty drone bay. Now any
//    hull taken at a yard (bought, a free starter, or a fresh starter when you store a ship) comes with its standard parts and a
//    full drone bay: your own parts and drones first, the station's drones as before, and what is still missing is made by the
//    yard from nothing (booked through devLedger, so the ledger stays exact).
// See PLANETFALL_DESIGN.md, "A new hull comes with its standard gear, and perk 4's corvette".
function sgrMake(c,P,k){const id=PART[k];if(!id)return;const st=(c&&c.storage)||P.vault;if(partItems(k).some(x=>countIn(x,[P.cargo,st])>0))return;devLedger(()=>inv.add(P.cargo,id,1))}
function sgrFill(c,P){if(!c||!P||S.unb||!loadOn())return'';let t='';const D=slotsOf(P.cls,designOf(P.faction,P.cls)?P.faction:null),F=fitOf(P);
  // (15 Dec 2026, Matt: "verify all player hulls come with all standard gear") the old ship's parts move across into the first
  // slot that takes them, so a Courier's cargo slot took the fighter's landing kit and the hull had no cargo pod: a slot holding
  // a part other than its standard kind gives it up to your store, your own parts of the standard kinds go back in, and the
  // yard makes the rest
  {let moved=0;for(const g of['w','u']){const A=g==='w'?F.w:F.u;(D[g]||[]).forEach((k,i)=>{if(A[i]&&k&&PART[k]&&A[i]!==k){fitDo(c,P,`${g}:${i}:`);moved++}})}if(moved)t+=hullRefit(c,P)}
  if(blHull(P.cls)||drnHull(P.cls)){let n=0;
    if(blHull(P.cls))(D.w||[]).forEach(k=>{if((k==='mlaser'||k==='charge')&&!F.w.includes(k)){sgrMake(c,P,k);n++}});
    (D.u||[]).forEach((k,i)=>{if(k==='dronec'&&!F.u.includes('dronec')&&!F.u[i]){sgrMake(c,P,k);n++}});
    if(n)t+=mlTools(c,P)}
  BFT.std=1;try{t+=bftStdFill(c,P)}finally{BFT.std=0}
  const nd=drnHull(P.cls)?drnNeed(P):0;if(nd>0){devLedger(()=>inv.add(P.bay,'drone',nd));t+=` The yard filled your drone bay (${P.bay.drone}/${drnCap(P)}).`}
  return t}
DOCK_ACT.on(['hull','bstore'],o=>function(act,arg){const r=o.apply(this,arguments);
  if((act==='hull'||act==='bstore')&&S&&S.player&&!S.unb&&String(dockErr||'').startsWith('✓')){try{const t=sgrFill(dockCtx(),S.player);if(t)dockErr+=t}catch(e){console.error(e)}}return r},'1706_startgear');
// perk 4's corvette: the hull, its standard weapons and utilities, and the three modules in its sockets
function sgrCorvette(P,mods){const c='corvette',d=designOf(P.faction,c)?P.faction:null,D=slotsOf(c,d),F=fitBlank(c,d);
  P.cls=c;P.rack=rackCapC(c,(P.tiers&&P.tiers.weapon)||1);P.swarm=CLASSES[c].swarm||0;P.bay={drone:CLASSES[c].drones||0};P.hullInv={};P.hullPaid=0;P.cvm=cvFit(mods);
  (D.w||[]).forEach((k,i)=>{if(k&&PART[k]&&wpnOK(c,k,i))F.w[i]=k});(D.u||[]).forEach((k,i)=>{if(k&&PART[k]&&utilOK(c,k))F.u[i]=k});P.fit=F;
  try{cvRearm(P)}catch(e){}P.legCv=1;P.legCvChk=1}
function sgrPick(pk){return!!pk&&pk.g2Pick==='mods'&&(pk.pkg||[]).some(i=>LEGB_PERKS[i]&&LEGB_PERKS[i].k==='g2m')}
{const o=legendStart;legendStart=function(P,pk){const r=o.apply(this,arguments);
  try{if(!S||S.unb||S.training||!P||!sgrPick(pk)||!cvSockets(P.faction))return r;const mods=legpMods(pk.cvMods);P.vault=P.vault||{};for(const m of mods)inv.take(P.vault,cvId(m),1);sgrCorvette(P,mods)}catch(e){console.error(e)}return r}}
// a pilot who took the module choice before this change: into the corvette at their next dock, once
function sgrMods(P){const a=[];for(const k of CV_KEYS){let n=(P.vault&&P.vault[cvId(k)])||0;while(n-->0&&a.length<3)a.push(k)}return a}
function sgrMigrate(P){if(!P||P.legCvChk||S.unb||S.training)return;
  if(!(P.legPkg||[]).includes(4)||P.cls==='corvette'||!START_HULLS.includes(P.cls)||(P.ships||[]).some(s=>s&&s.cls==='corvette')||(S.T||0)>4*3600||!cvSockets(P.faction)||sgrMods(P).length<3){P.legCvChk=1;return}
  if(!P.docked)return;P.legCvChk=1;const mods=sgrMods(P);
  devLedger(()=>{for(const m of mods)inv.take(P.vault,cvId(m),1);P.vault=P.vault||{};fitPartsTo(P.vault,P.fit);if(P.bay&&P.bay.drone)inv.add(P.vault,'drone',P.bay.drone);sgrCorvette(P,mods)});
  try{const st=fitStats(P);P.hull=st.hull;P.shield=st.sCap;P.energy=st.eCap}catch(e){}
  try{runAs(P.pid,()=>{refreshPlayerStats();if(W&&W.player&&W.player.st&&W.player.cls===P.cls){W.player.hull=W.player.st.hull;W.player.shield=W.player.st.sCap}})}catch(e){}
  const nm=(FAC(P.faction)&&FAC(P.faction).hulls&&FAC(P.faction).hulls.corvette)||'Corvette';
  try{keyFeed(pkeyOf(P),`✦ Legend perk 4: you now fly a ${nm} with your three modules fitted (${mods.map(k=>cvMod(k)[1]).join(', ')}). Your old ship's parts are in your vault.`,'good')}catch(e){}}
TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&!S.training&&S.T>=(S.sgrT||0)){S.sgrT=S.T+3;for(const P of allPilots())sgrMigrate(P)}}catch(e){console.error(e)}return r},'1706_startgear');
// the start screen and the perk list say what the choice now gives
{const p=LEGB_PERKS.find(x=>x&&x.k==='g2m');if(p)p.name='Three grade 2 parts, or a Corvette with three modules of your choice fitted'}
{const o=legpChoiceHtml;legpChoiceHtml=function(){return String(o.apply(this,arguments)).replace('>Three corvette modules, in your vault<','>A Corvette, with three modules fitted<')}}
