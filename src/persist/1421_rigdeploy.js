// ==== Rig Kits deploy on a deposit a Scout has found, from a low hover, and the refusal says exactly why (Matt, 13 Dec 2026:
// "Trying to deploy a rig kit within 340m of a sample but it just tells me I can't" / "A scout just needs to discover it, not core
// sample it. If it sees a rig kit there it can have one deployed."; persistent test copy only)
// What stopped him (442_planetres.js prKey, run by the server for a guest through 1088_storyhow.js):
//  - a site needed a core sample (s.smp); now a site a Scout has surveyed or probed (s.rev) is enough. A core sample still tells
//    you the tonnage, nothing more;
//  - on a solid world the ship had to be landed, but the Heavy Hauler (the only hull that carries a 180 t kit) has no Landing
//    kit in its standard fit (two cargo bays), so it could never land and the refusal was "Land beside the deposit" for ever. Now
//    it only has to be close (Matt: "It shouldn't need to land just get close and deploy"): within PR.rigR (340 m) of the deposit
//    in a straight line, at any speed, landed or not. A gas well keeps its rule (between the cloud tops and 600 m above them);
//  - a guest's own screen never knew which sites were found (the sites' flags lived only on the server), so the HUD's markers
//    and "deploy the Rig Kit here" never showed for a pilot on the server. The server now sends them to each guest on the world.
// Every refusal names the rule and the numbers (distance, height, speed, who holds the rig).
const RGD={every:2000};
function rgdFound(s){return!!(s&&(s.rev||s.smp))}
function rgdWhy(P,p,sid){const sites=prSites(sid),d=s=>hyp(s.x-p.x,s.z-p.z),gas=pfGas(sid),dep=gas?'gas well':'deposit',R=PR.rigR;
  if(P.cls!=='bulker')return{why:`Only a Heavy Hauler can deploy a Rig Kit (you are in ${(()=>{const n=hullName(P.sworn||P.faction,P.cls)||P.cls;return(/^[aeiou]/i.test(n)?'an ':'a ')+n})()}).`};
  const by=sites.slice().sort((a,b)=>d(a)-d(b)),ok=by.find(s=>rgdFound(s)&&!s.rig);
  if(!ok||d(ok)>R){const taken=by.find(s=>d(s)<=R&&rgdFound(s)&&s.rig),hid=by.find(s=>d(s)<=R&&!rgdFound(s));
    if(taken){const Rg=prRig(taken.rig);return{why:`The ${prWhat(taken)} here already has a rig (${Rg?prRigName(Rg).toLowerCase():'a rig'}).${ok?` The nearest found ${dep} with no rig is ${rgdDist(d(ok))} away.`:''}`}}
    if(hid)return{why:`No Scout has found the ${dep} here yet. ${gas?'A Scout\'s probe dropped into its band':'A Scout flying under '+PR.survAgl+' m over it'} charts it; then a Rig Kit can go down.`};
    if(ok)return{why:`The nearest found ${dep} with no rig (${prWhat(ok)}) is ${rgdDist(d(ok))} away: get within ${R} m of it.`};
    return{why:`No ${dep} on ${PLANETS[sid].name} has been found by a Scout${sites.some(rgdFound)?' that has no rig yet':''}. ${gas?'A Scout\'s probe charts gas wells':'A Scout flying under '+PR.survAgl+' m surveys deposits'}; then bring the Rig Kit within ${R} m.`}}
  if(gas){const a=pfAgl(p);if(a<-60||a>600)return{why:`Hold between the cloud tops and 600 m above them to deploy the rig (you are ${a<0?Math.round(-a)+' m under':Math.round(a)+' m above'} them).`,s:ok}}
  else{const dd=rgd3(p,ok,sid);if(dd>R)return{why:`You are ${rgdDist(dd)} from the ${prWhat(ok)} (${Math.round(pfAgl(p))} m up): come within ${R} m of it.`,s:ok}}
  return{s:ok}}
// straight-line distance to a deposit's spot on the ground
function rgd3(p,s,sid){return hyp(s.x-p.x,PF.Y+pfH(sid,s.x,s.z)-p.y,s.z-p.z)}
function rgdDist(m){return m>=1000?(m/1000).toFixed(1)+' km':Math.round(m)+' m'}
// the deploy itself, as 442 does it, on the site rgdWhy chose
function rgdDeploy(P,sid,s){inv.take(P.cargo,'rigkit',1);const R=prMakeRig('player',sid,s);const ld={};for(const k of['hy','plate'])if((P.cargo[k]||0)>0)ld[k]=inv.take(P.cargo,k,Math.min(P.cargo[k],k==='hy'?40:8));inv.addAll(R.silo,ld);
  SFX.clunk&&SFX.clunk();flash(`Rig deployed on the ${prWhat(s)}. ${Object.keys(ld).length?'Fuel and plate from your hold went into its silo.':(s.m?'It runs on the gas it pumps; dock with it to store Alloy Plate for upkeep.':'It needs gas to run (Hydrane first) and Alloy Plate for upkeep: dock with it to load them.')}`);
  feed(`Your rig on ${PLANETS[sid].name} claims the ${prWhat(s)} (${fmt(prAmt(s))} t).`,'good');save();return R}
// the key: a guest's press still goes to the server (1088); on the server (and a host's own game) a pilot with a kit takes this path
{const o=prKey;prKey=function(){try{const p=W&&W.player,P=S.player;if(!NET.cl&&p&&!W.dead&&!P.docked&&pfIn(p)&&pfSurf(W.sid)&&(P.cargo.rigkit||0)>0){
  const r=rgdWhy(P,p,W.sid);if(r.why){flash(r.why,true);return true}rgdDeploy(P,W.sid,r.s);return true}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// server: the found / sampled / rigged flags of the world's sites, to each guest flying over it
{WORLD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(NET.host&&!NET.cl&&W&&W.sid&&PLANETS[W.sid]&&S.pres){const now=performance.now();
  if(!W.rgdAt||now-W.rgdAt>=RGD.every){W.rgdAt=now;let m=null;
    for(const c of readyCl()){const P=S.pilots&&S.pilots[c.pid];if(!P||P.sector!==W.sid||P.docked)continue;
      if(!m)m={t:'prsf',sid:W.sid,f:prSites(W.sid).map(s=>[s.rev?1:0,s.smp?1:0,s.rig||0])};send(c.L,m)}}}}catch(e){console.error(e)}return r},'1421_rigdeploy')}
// guest: take them (the HUD's markers and its "deploy the Rig Kit here" read them)
{const o=clientRecv;clientRecv=function(m){if(m&&m.t==='prsf'){try{if(S){const L=prSites(m.sid);(m.f||[]).forEach((f,i)=>{const s=L[i];if(!s)return;s.rev=f[0]?1:s.rev;s.smp=f[1]?1:s.smp;s.rig=f[2]||null;if(f[0])s.kn.player=1})}}catch(e){console.error(e)}return}return o.apply(this,arguments)}}
// HUD: 442's own "deploy here" line read sampled sites and flat distance, so it is hidden while 442 draws (the kit count is put
// back at once) and this one draws instead: "deploy here" when the key would work, else why not, near any found site
{const o=pfHud;pfHud=function(){const P=S&&S.player,n=P&&P.cargo&&P.cargo.rigkit;let r;if(n>0)P.cargo.rigkit=0;try{r=o.apply(this,arguments)}finally{if(n>0)P.cargo.rigkit=n}
  try{const c=octx,p=W&&W.player;if(!(n>0)||!p||P.docked||W.dead||W.bridge||!pfIn(p)||!pfSurf(W.sid))return r;
  const s=prSites(W.sid).find(s=>rgdFound(s)&&!s.rig&&hyp(s.x-p.x,s.z-p.z)<=PR.rigR*3);if(!s)return r;
  const w=rgdWhy(P,p,W.sid);c.save();c.font='600 12px "JetBrains Mono",monospace';c.textAlign='left';
  if(w.why){c.fillStyle='rgba(240,178,74,.95)';c.fillText(`Rig Kit: ${w.why.length>96?w.why.slice(0,94)+'…':w.why}`,VW/2+150,VH/2+62)}
  else{c.fillStyle='rgba(127,227,160,.95)';c.fillText(`${kb('mine')}: deploy the Rig Kit here`,VW/2+150,VH/2+62)}
  c.restore()}catch(e){console.error(e)}return r}}
