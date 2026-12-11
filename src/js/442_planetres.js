//@src 442_planetres.js
// ============================================================ Planetfall stage 2: gases, deposits, surveys and rigs (23 Nov 2026)
// The user: "Scout only for surveys. Prospecting and core sampling is good. Gas giant the scout has to dive into bands and
// launch a probe to find the gases. Gases will be a new resource ... build extractors of gases based on the levels probed.
// No skimming. Rig kit would also be deployed in a gas giant. Rigs should need alloy for maintenance and gases for running."
// And for the AI: "the miners are on screen now, so their rigs should be on screen as well. But yes everyone runs their own."
//
// How it fits together:
//  - Five gases are raw resources (RAWS in 01_core.js): Hydrane, Nitrel, Kryon, Solvene, Helion. They exist only in the wells
//    of the six gas giants, each well in one of three bands under the cloud tops (deeper bands hold the rarer gases).
//  - Every solid world has six ore deposits. Both are finite and counted in the ledger ('Planets'). Gas burned as rig fuel or
//    by the powers' fleets goes to the drift and settles back into the gas giants' wells, so the economy stays closed.
//  - A Scout flying low over a solid world surveys the deposits it passes; landed within 300 m of one, F takes a core sample.
//    In a gas giant a Scout dives into a band and presses F to launch a probe, which reads the wells of that band nearby.
//    Sampled and probed sites are survey data: any power's station buys the sites it doesn't know.
//  - A Rig Kit (180 t, so only a Heavy Hauler carries one) is deployed with F on a sampled or probed site that has no rig:
//    that claims it. A gas rig runs on the gas it pumps, an ore rig on gas brought to it (Hydrane first); both take an Alloy Plate every two minutes for upkeep (without, half rate), and
//    fills its 300 t silo. Fly in and dock (the dock key) to load fuel and plate and take the output. Anyone's rig can be raided
//    the same way, or sabotaged; the owner takes it as an attack.
//  - The three powers run their own rigs (two each) at planets near home: a convoy carries the kit out and builds it, more
//    convoys bring fuel and plate and take the output home. Their rigs stand on the surface and in the clouds like yours.
//  - Grade 2 and up upgrades take gas components (01_core.js upgRecipe, 109_loadout.js partUpg). A power whose stores hold no
//    gas components fields only grade 1 ships, and its fleets burn components as they fly.
const PR={dep:6,well:5,depAmt:[1500,3500],wellAmt:[4000,7000],bands:[[0,160],[160,330],[330,500]],bandN:['Upper','Middle','Deep'],
  survR:1800,survAgl:600,sampR:300,probeR:2600,rigR:340,dockR:420,silo:300,ore:.4,gas:.5,fuel:1/12,plateEvery:12,
  aiMax:2,aiHops:2,aiKnow:.1,aiBuild:.12,pay:{dep:350,well:450},raidP:.003,aiFull:300,tierNeed:3,burn:.1,keep:{hy:24,plate:4},outMin:200,
  seedFac:{fcell:30,cpack:30,pcell:20,catal:6,fcore:2,hy:60,nt:60},seedUp:{fcell:10,cpack:12,pcell:6},seedFp:{fcell:10,cpack:10,pcell:8,catal:4,hy:40,nt:40,kr:20}};
// what each world holds: ore by type, gas by band
const PR_ORE={rock:{fe:4,cu:3,ir:2},jungle:{cu:3,ir:2,nu:2},ocean:{ir:3,xc:2,cu:1},ice:{ir:2,xc:3,au:1}};
const PR_BAND=[{hy:5,nt:3},{nt:3,kr:3,sv:2},{sv:3,kr:2,hl:3}];
const PR_SCOUT=new Set(['scout','scout2']);
function prRng(seed){let s=(seed>>>0)||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function prHash(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function prWp(r,w){let t=0;for(const k in w)t+=w[k];let x=r()*t;for(const k in w){x-=w[k];if(x<=0)return k}return Object.keys(w)[0]}
// the sites of one world, made once (when a galaxy starts, or when an older save first loads this version)
function prMake(sid){const pl=PLANETS[sid],r=prRng(prHash('pr'+sid)),L=[],gas=pl.type==='gas',n=gas?PR.well:PR.dep;
  for(let i=0;i<n;i++){let x,z,k=0;do{x=(r()*2-1)*PF.EDGE*.8;z=(r()*2-1)*PF.EDGE*.8;k++}while(k<40&&(hyp(x,z)<1600||L.some(s=>hyp(s.x-x,s.z-z)<1800)));
    if(gas){const b=i%3,mix={},tot=Math.round(PR.wellAmt[0]+r()*(PR.wellAmt[1]-PR.wellAmt[0]));const W0=PR_BAND[b];let left=tot;const ks=Object.keys(W0);
      ks.forEach((g,j)=>{const q=j===ks.length-1?left:Math.round(tot*W0[g]/Object.values(W0).reduce((a,v)=>a+v,0)*(.7+r()*.6));const m=Math.max(0,Math.min(left,q));mix[g]=m;left-=m});
      L.push({i,x:Math.round(x),z:Math.round(z),b,m:mix,rev:0,smp:0,kn:{},rig:null})}
    else{const k2=prWp(r,PR_ORE[pl.type]||PR_ORE.rock);L.push({i,x:Math.round(x),z:Math.round(z),k:k2,amt:Math.round(PR.depAmt[0]+r()*(PR.depAmt[1]-PR.depAmt[0])),rev:0,smp:0,kn:{},rig:null})}}
  return L}
function prInit(){S.pres=S.pres||{};for(const sid in PLANETS)if(!S.pres[sid])S.pres[sid]=prMake(sid);S.rigs=S.rigs||[];S.rigN=S.rigN||1}
function prSites(sid){return(S.pres&&S.pres[sid])||[]}
function prAmt(s){return s.m?Object.values(s.m).reduce((a,v)=>a+v,0):s.amt}
function prWhat(s){return s.m?`${PR.bandN[s.b]} band well (${Object.keys(s.m).filter(g=>s.m[g]>0).map(g=>ITEMS[g].name).join(', ')})`:`${ITEMS[s.k].name} deposit`}
function prRig(id){return(S.rigs||[]).find(R=>R.id===id)||null}
function prSiteOf(R){return prSites(R.sid)[R.i]||null}
function prRigName(R){return R.owner==='player'?'Your rig':`${sideName(R.owner)} rig`}
// where a rig stands: on the ground (or afloat on an ocean), or above the cloud tops of a gas giant
function prRigPos(R){const s=prSiteOf(R)||{x:0,z:0};let h=0;try{h=pfH(R.sid,s.x,s.z)}catch(e){}if(pfGas(R.sid))h=Math.max(h,0)+30;else if(PLANETS[R.sid].type==='ocean')h=Math.max(h,0);return{x:s.x,y:PF.Y+h,z:s.z}}
// ---- the ledger: what's in the ground and the clouds, and on every rig
{LEDGER_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const L=r.L['Planets']=rawZ();for(const sid in S.pres||{})for(const s of S.pres[sid]){if(s.m){for(const g in s.m)L[g]+=s.m[g]}else L[s.k]+=s.amt}
  for(const R of S.rigs||[]){invVec(R.kit||{},L);invVec(R.silo||{},L)}for(const e of RAWS)r.tot[e]+=L[e]}catch(e){console.error(e)}return r},'442_planetres');}
// ---- seeding: enough gas components in the powers' stores, their upgrade stocks and the freeports for grade 2
// every power starts with one Rig Kit and knows the Hydrane wells of its nearest gas giant, so each can get its first gas rig up
// early (balance, 24 Nov: whether a power got a gas rig at all came down to whether it happened to have spare Depot Frames, and the
// one that didn't ran out of gas components and fell back to grade 1 ships: Ostrova, most often)
function prSeedRig(f){const st=S.econ.stock[f];if(!st)return;inv.add(st,'rigkit',1);const home=FAC_HOME(f),G=Object.keys(PLANETS).filter(s=>pfGas(s)&&HOP[home]&&HOP[home][s]!=null).sort((a,b)=>HOP[home][a]-HOP[home][b])[0];
  if(G)for(const w of prSites(G))if((w.m.hy||0)>300)w.kn[f]=1}
function prSeedStocks(){for(const f of FAC_IDS){const st=S.econ.stock[f];if(st)inv.addAll(st,PR.seedFac);prSeedRig(f);const R=S.stations[FAC_HOME(f)];if(R&&R.kind==='core'&&R.ustock)inv.addAll(R.ustock,PR.seedUp)}
  try{for(const st of fpStores())inv.addAll(st,PR.seedFp)}catch(e){}}
{const o=ustockOf;ustockOf=function(R){const fresh=!R.ustock,u=o.apply(this,arguments);if(fresh&&S.gasV&&S.T<120){inv.addAll(u,PR.seedUp);if(S.ledger0){const v=invVec(PR.seedUp);for(const e of RAWS)S.ledger0.tot[e]=(S.ledger0.tot[e]||0)+v[e]}}return u}}
{const o=newGame;newGame=function(){const r=o.apply(this,arguments);try{if(S){prInit();if(!S.training)prSeedStocks();S.gasV=1;const l=ledger();S.ledger0={tot:l.tot,credits:l.credits}}}catch(e){console.error(e)}return r}}
// an older save: every store that keeps raw amounts by key gets the gas keys first (adding to a missing key would make NaN),
// then the worlds' sites and the seed stocks, and the baseline is taken again (the upgrade recipes changed underneath it)
function prFill(o){if(o&&typeof o==='object')for(const e of RAWS)if(typeof o[e]!=='number')o[e]=0}
{const o=migrate;migrate=function(st){try{if(st){for(const id in st.sectors||{})prFill(st.sectors[id].debris);if(st.drift)prFill(st.drift);for(const id in st.outposts||{})if(st.outposts[id].fort)prFill(st.outposts[id].fort);if(st.ledger0)prFill(st.ledger0.tot)}}catch(e){console.error(e)}
  const r=o.apply(this,arguments);try{if(S&&!S.gasV){prInit();if(!S.training)prSeedStocks();S.gasV=1;const l=ledger();S.ledger0={tot:l.tot,credits:l.credits}}else if(S)prInit()}catch(e){console.error(e)}return r}}
// ---- gas back to the wells: gas in the drift or adrift in any system settles into the gas giants' wells
function prSettle(){const D=S.drift=S.drift||{};const wells=[];for(const sid in S.pres||{})if(pfGas(sid))for(const s of S.pres[sid])wells.push(s);if(!wells.length)return;
  for(const id in S.sectors){const d=S.sectors[id].debris;if(!d)continue;for(const g of GASES)if(d[g]>0){D[g]=(D[g]||0)+d[g];d[g]=0}}
  for(const g of GASES){let n=Math.floor(D[g]||0);if(n<=0)continue;const C=wells.filter(s=>PR_BAND[s.b][g]);if(!C.length)continue;while(n>0){const q=Math.min(n,ri(20,60)),s=pick(C);s.m[g]=(s.m[g]||0)+q;D[g]-=q;n-=q}}}
// a power's fleets burn gas components as they fly grade 2 and better ships; what burns goes to the drift
function prBurn(f){const st=S.econ.stock[f];if(!st||Math.random()>PR.burn||1+Math.min(2,forgesOwned(f))<2)return;const k=['fcell','cpack','pcell'].filter(x=>(st[x]||0)>0).sort((a,b)=>st[b]-st[a])[0];if(!k)return;
  inv.take(st,k,1);const v=invVec({[k]:1}),D=S.drift=S.drift||{};for(const e of RAWS)D[e]=(D[e]||0)+v[e]}
function prGasOk(f){if(!FAC_IDS.includes(f)||!S||!S.gasV)return true;const st=S.econ.stock[f]||{};return(st.fcell||0)+(st.cpack||0)+(st.pcell||0)>=PR.tierNeed}
{const o=factionTier;factionTier=function(f){const t=o.apply(this,arguments);return t>=2&&!prGasOk(f)?1:t}}
{const o=factionIndustry;factionIndustry=function(f){const r=o.apply(this,arguments);try{if(FAC_IDS.includes(f)&&S.gasV){const st=S.econ.stock[f];if((st.hy||0)>=46)craftAbstract(st,'fcell',2,40);craftAbstract(st,'cpack',2,40);craftAbstract(st,'pcell',1,24);craftAbstract(st,'catal',1,10);if(S.T>600)craftAbstract(st,'fcore',1,4);prBurn(f)}}catch(e){console.error(e)}return r}}
{const o=neutralIndustry;neutralIndustry=function(){const r=o.apply(this,arguments);try{if(S.gasV)for(const st of fpStores()){craftAbstract(st,'fcell',1,16);craftAbstract(st,'cpack',1,16);craftAbstract(st,'pcell',1,10);craftAbstract(st,'catal',1,6)}}catch(e){console.error(e)}return r}}
// ---- the rigs at work (every strategic tick, on screen or off)
function prRigWork(R){const s=prSiteOf(R);if(!s){R.st='site lost';return}const si=R.silo=R.silo||{},D=S.drift=S.drift||{};
  const burn=k=>{inv.take(si,k,1);const v=invVec({[k]:1});for(const e of RAWS)D[e]=(D[e]||0)+v[e]};
  // fuel: a gas rig runs on the gas it pumps (Hydrane first); an ore rig burns gas from its silo (Hydrane first, any gas will do)
  R.fa=(R.fa||0)+PR.fuel;if(R.fa>=1){if(s.m){const g=(s.m.hy||0)>=1?'hy':GASES.filter(x=>(s.m[x]||0)>=1).sort((a,b)=>s.m[b]-s.m[a])[0];if(g){s.m[g]--;D[g]=(D[g]||0)+1;R.fa-=1}else{R.st='site worked out';return}}
    else{const g=(si.hy||0)>=1?'hy':GASES.filter(x=>(si[x]||0)>=1).sort((a,b)=>si[b]-si[a])[0];if(g){burn(g);R.fa-=1}else{R.st='out of fuel (gas)';R.fa=1;return}}}
  R.pa=(R.pa||0)+1;if(R.pa>=PR.plateEvery){if((si.plate||0)>=1){burn('plate');R.pa=0;R.worn=0}else{R.worn=1;R.pa=PR.plateEvery}}
  const room=PR.silo-invMass(si);if(room<1){R.st='silo full';return}
  // a power's rig idles while its warehouse is well stocked with what the rig makes (balance, 24 Nov: gas piled up by the thousand)
  if(FAC_IDS.includes(R.owner)){const st=S.econ.stock[R.owner]||{},ks=s.m?Object.keys(s.m).filter(g=>s.m[g]>0):[s.k];if(ks.length&&ks.reduce((t,k)=>t+(st[k]||0),0)>=PR.aiFull*ks.length){R.st='idle: stores full';return}}
  R.acc=(R.acc||0)+(s.m?PR.gas:PR.ore)*(R.worn?.5:1);let n=Math.min(Math.floor(R.acc),Math.floor(room));R.acc-=Math.floor(R.acc);let got=0;
  while(n-->0){let k;if(s.m){const w={};for(const g in s.m)if(s.m[g]>0)w[g]=s.m[g];if(!Object.keys(w).length)break;k=wpick(w);s.m[k]--}else{if(s.amt<=0)break;k=s.k;s.amt--}inv.add(si,k,1);got++}
  R.st=prAmt(s)<=0?'site worked out':R.worn?'needs Alloy Plate (half rate)':got?'running':'idle'}
// a power's rig: the output goes home by convoy, fuel and plate come out by convoy
function prHome(f){return FAC_HOME(f)}
function prAiLogistics(R){const f=R.owner,home=prHome(f),si=R.silo=R.silo||{};if(!home||!trPath(home,R.sid))return;
  R.dry=/^out of fuel/.test(R.st||'')?(R.dry||0)+1:0;
  {const s=prSiteOf(R);if(s&&(prAmt(s)<=0||R.dry>120)&&!haulBusy('rig:'+R.id)&&!haulBusy('rkit:'+R.id)){const load={...R.kit};inv.addAll(load,si);const t=haulSend(f,R.sid,home,load,'rig:'+R.id,'rig kit home');if(t){R.kit={};R.silo={};s.rig=null;S.rigs=S.rigs.filter(x=>x!==R)}return}}
  const keyO='rig:'+R.id;if(!haulBusy(keyO)){const load={},oR=!(prSiteOf(R)||{}).m;let m=0;for(const k in si){const n=(si[k]||0)-(k==='plate'||oR&&k==='hy'?(PR.keep[k]||0):0);if(n>0){load[k]=n;m+=mass(k)*n}}
    if(m>=PR.outMin){for(const k in load)inv.take(si,k,load[k]);const t=haulSend(f,R.sid,home,load,keyO,'rig output');if(!t)inv.addAll(si,load)}}
  const gasIn=GASES.reduce((a,g)=>a+(si[g]||0),0),oreRig=!(prSiteOf(R)||{}).m;
  const keyI='rkit:'+R.id;if(!haulBusy(keyI)&&((oreRig&&gasIn<PR.keep.hy/2)||(si.plate||0)<3)){const st=S.econ.stock[f]||{},load={};const fg=(st.hy||0)>=5?'hy':GASES.filter(g=>(st[g]||0)>=5).sort((a,b)=>st[b]-st[a])[0],hy=fg?Math.min(60,st[fg]):0,pl=Math.min(20,st.plate||0);
    if(oreRig&&hy>=5&&gasIn<PR.keep.hy/2)load[fg]=inv.take(st,fg,hy);if(pl>=1&&(si.plate||0)<3)load.plate=inv.take(st,'plate',pl);if(Object.keys(load).length){const t=haulSend(f,home,R.sid,load,keyI,'rig supplies');if(t)t.rigId=R.id;else inv.addAll(st,load)}}}
// the planets a power works: its own systems and unclaimed ones within three jumps of home
function prAiPlanets(f){const home=prHome(f),T=territory(f),L=[];for(const sid in PLANETS){if(!DEF[sid]||!HOP[home])continue;const B=S.stations[sid],own=B&&B.owner;
  if(T.has(sid)||((!own||own===f||own==='neutral')&&!DEF[sid].home&&HOP[home][sid]<=PR.aiHops))L.push(sid)}return L}
function prAiTick(f){const st=S.econ.stock[f];if(!st)return;const P=prAiPlanets(f);
  if(Math.random()<PR.aiKnow&&S.T>240){const C=[];for(const sid of P)for(const s of prSites(sid))if(!s.kn[f])C.push(s);if(C.length){const g=C.filter(s=>s.m);pick(g.length&&Math.random()<.6?g:C).kn[f]=1}}
  if(Math.random()>PR.aiBuild||haulBusy('rb:'+f))return;const mine=(S.rigs||[]).filter(R=>R.owner===f);if(mine.length>=PR.aiMax)return;
  const hasGas=mine.some(R=>pfGas(R.sid)),C=[];for(const sid of P)prSites(sid).forEach(s=>{if(s.kn[f]&&!s.rig&&prAmt(s)>200)C.push({sid,s})});if(!C.length)return;
  let pref=C.filter(x=>!hasGas===!!x.s.m);if(!hasGas&&!pref.length)return;if(!hasGas){const hy=pref.filter(x=>(x.s.m.hy||0)>300);if(hy.length)pref=hy}const c=pick(pref.length?pref:C);if(!(st.rigkit>0)&&(st.frame||0)>=3&&(st.plate||0)>=120&&(st.coil||0)>=20&&(hasGas?S.T>3600:true))craftAbstract(st,'rigkit',1,1);const fg=c.s.m?null:((st.hy||0)>=20?'hy':GASES.filter(g=>(st[g]||0)>=20).sort((a,b)=>st[b]-st[a])[0]);if(!(st.rigkit>0)||(!c.s.m&&!fg)||(st.plate||0)<6)return;
  if(!trPath(prHome(f),c.sid))return;const load={rigkit:inv.take(st,'rigkit',1),plate:inv.take(st,'plate',6)};if(fg)load[fg]=inv.take(st,fg,20);const t=haulSend(f,prHome(f),c.sid,load,'rb:'+f,'rig kit');if(t)t.rbuild={sid:c.sid,i:c.s.i};else inv.addAll(st,load)}
// a convoy for a rig: supplies into the silo, a kit builds the rig. A rig that's gone, or a site taken, sends it home as before
{const o=haulArrive;haulArrive=function(t){try{if(t&&t.rigId){const R=prRig(t.rigId);if(R&&R.owner===t.side){cvEnd(t,true);inv.addAll(R.silo=R.silo||{},t.load);t.load={};return}}
  if(t&&t.rbuild&&(t.load||{}).rigkit>0){const s=prSites(t.rbuild.sid)[t.rbuild.i];if(s&&!s.rig){cvEnd(t,true);inv.take(t.load,'rigkit',1);const R=prMakeRig(t.side,t.rbuild.sid,s);inv.addAll(R.silo,t.load);t.load={};
    if(t.side!=='player'&&(S.player.sector===t.rbuild.sid||covered(t.rbuild.sid)))feed(`${sideName(t.side)} set up a rig on ${PLANETS[t.rbuild.sid].name}: ${prWhat(s)}.`,'info');return}}}catch(e){console.error(e)}return o.apply(this,arguments)}}
function prMakeRig(owner,sid,s){const R={id:S.rigN=(S.rigN||1)+1,owner,sid,i:s.i,kit:{rigkit:1},silo:{},t:S.T,st:'running'};s.rig=R.id;s.kn[owner]=1;(S.rigs=S.rigs||[]).push(R);return R}
function prKill(R,why){const s=prSiteOf(R),sec=S.sectors[R.sid];if(s)s.rig=null;if(sec){toDebris(sec,R.kit||{});toDebris(sec,R.silo||{})}R.kit={};R.silo={};S.rigs=S.rigs.filter(x=>x!==R);if(S.player.docked==='rig'&&S.player.rigId===R.id)S.player.rigId=null}
// the Unbound raid player rigs nobody is watching: only an Unbound party actually waiting in that system (a rig has no guns,
// so there is no fight to decide; the powers' rigs keep guards)
function prRaids(){for(const R of S.rigs||[]){if(R.owner!=='player'||Math.random()>PR.raidP||invMass(R.silo)<40)continue;if(!(S.raids||[]).some(r=>r.side==='pirate'&&r.sector===R.sid&&!r.live&&r.state==='wait'))continue;if(R.owner==='player'?S.player.sector===R.sid:covOf(R.owner,true).has(R.sid))continue;
  const got=raidGrab(R.silo,120,.5);if(!Object.keys(got).length)continue;pirLootTo(got,R.sid);if(R.owner==='player')feed(`☠ The Unbound raided your rig on ${PLANETS[R.sid].name}: ${invMass(got)} t taken from the silo.`,'bad')}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&S.gasV){prInit();for(const R of(S.rigs||[]).slice())prRigWork(R);for(const R of(S.rigs||[]).slice())if(FAC_IDS.includes(R.owner))prAiLogistics(R);
  for(const f of FAC_IDS)prAiTick(f);prSettle();prRaids()}}catch(e){console.error(e)}return r},'442_planetres');}
// ---- the player's Scout: surveys, core samples and probes; a Heavy Hauler deploys a Rig Kit
function prBand(p){const d=-pfAgl(p);for(let b=0;b<3;b++)if(d>=PR.bands[b][0]&&d<PR.bands[b][1])return b;return -1}
function prScout(){return PR_SCOUT.has(S.player.cls)}
function prData(s,sid){const P=S.player;P.svd=P.svd||[];if(!P.svd.some(x=>x.sid===sid&&x.i===s.i))P.svd.push({sid,i:s.i})}
function prSurveyTick(){const p=W&&W.player;if(!p||NET.cl||!pfIn(p)||!pfSolid(W.sid)||!prScout()||S.player.docked||W.dead)return;if(pfAgl(p)>PR.survAgl)return;
  for(const s of prSites(W.sid)){if(s.rev||hyp(s.x-p.x,s.z-p.z)>PR.survR)continue;s.rev=1;s.kn.player=1;prData(s,W.sid);SFX.ping&&SFX.ping();
    flash(`Survey: ${ITEMS[s.k].name} deposit ${(hyp(s.x-p.x,s.z-p.z)/1000).toFixed(1)} km away. Land within ${PR.sampR} m and press ${kb('mine')} for a core sample.`);feed(`Survey of ${PLANETS[W.sid].name}: a ${ITEMS[s.k].name} deposit (marked on your HUD).`,'info')}}
// F on a planet: deploy, sample or probe (true when it was handled here, so the key does nothing else)
function prKey(){const p=W&&W.player;if(!p||!W||W.dead||S.player.docked||!pfIn(p)||!pfSurf(W.sid))return false;if(NET.cl){flash('Surveys and rigs are run from the host\'s game.',true);return true}
  const P=S.player,sid=W.sid,sites=prSites(sid),near=r=>sites.filter(s=>hyp(s.x-p.x,s.z-p.z)<=r).sort((a,b)=>hyp(a.x-p.x,a.z-p.z)-hyp(b.x-p.x,b.z-p.z));
  if((P.cargo.rigkit||0)>0){const s=near(PR.rigR).find(s=>s.smp&&!s.rig);if(!s){flash(`Deploy a Rig Kit within ${PR.rigR} m of a sampled deposit or probed well that has no rig.`,true);return true}
    if(P.cls!=='bulker'){flash('Only a Heavy Hauler can deploy a Rig Kit.',true);return true}
    if(pfSolid(sid)&&!p.landed){flash('Land beside the deposit to deploy the rig.',true);return true}
    if(pfGas(sid)){const a=pfAgl(p);if(a<-60||a>600){flash('Hold between the cloud tops and 600 m above them to deploy the rig.',true);return true}}
    inv.take(P.cargo,'rigkit',1);const R=prMakeRig('player',sid,s);const ld={};for(const k of['hy','plate'])if((P.cargo[k]||0)>0)ld[k]=inv.take(P.cargo,k,Math.min(P.cargo[k],k==='hy'?40:8));inv.addAll(R.silo,ld);
    SFX.clunk&&SFX.clunk();flash(`Rig deployed on the ${prWhat(s)}. ${Object.keys(ld).length?'Fuel and plate from your hold went into its silo.':(s.m?'It runs on the gas it pumps; dock with it to store Alloy Plate for upkeep.':'It needs gas to run (Hydrane first) and Alloy Plate for upkeep: dock with it to load them.')}`);feed(`Your rig on ${PLANETS[sid].name} claims the ${prWhat(s)} (${fmt(prAmt(s))} t).`,'good');save();return true}
  if(!prScout())return false;
  if(pfSolid(sid)){const s=near(PR.sampR).find(s=>s.rev&&!s.smp);if(!s)return false;if(!p.landed){flash(`Land within ${PR.sampR} m of the deposit to take a core sample.`,true);return true}
    s.smp=1;prData(s,sid);flash(`Core sample: ${fmt(s.amt)} t of ${ITEMS[s.k].name}${s.rig?' (already claimed by '+prRigName(prRig(s.rig)).toLowerCase()+')':'. A Rig Kit can work it'}.`);feed(`Core sample on ${PLANETS[sid].name}: ${fmt(s.amt)} t of ${ITEMS[s.k].name}.`,'good');return true}
  const b=prBand(p);if(b<0){flash(`Dive into a band under the cloud tops to launch a probe: Upper 0–160 m, Middle 160–330 m, Deep 330–500 m.`,true);return true}
  if(W.prProbe&&W.t-W.prProbe.t<4){flash('A probe is still falling.');return true}
  W.prProbe={t:W.t,x:p.x,y:p.y,z:p.z,b,sid};SFX.launch&&SFX.launch();flash(`Probe away into the ${PR.bandN[b]} band…`);return true}
function prProbeTick(){const Q=W&&W.prProbe;if(!Q||W.t-Q.t<3||Q.done||W.sid!==Q.sid)return;Q.done=1;const p=W.player,L=prSites(Q.sid).filter(s=>s.b===Q.b&&hyp(s.x-Q.x,s.z-Q.z)<=PR.probeR);
  if(!L.length){flash(`Probe: no well worth rigging in the ${PR.bandN[Q.b]} band within ${(PR.probeR/1000).toFixed(1)} km.`);return}
  for(const s of L){const nw=!s.smp;s.rev=1;s.smp=1;s.kn.player=1;prData(s,Q.sid);if(nw)feed(`Probe in ${PLANETS[Q.sid].name}: ${PR.bandN[s.b]} band well, ${Object.keys(s.m).filter(g=>s.m[g]>0).map(g=>`${fmt(s.m[g])} t ${ITEMS[g].name}`).join(', ')}.`,'good')}
  flash(`Probe: ${L.length} well${L.length>1?'s':''} found in the ${PR.bandN[Q.b]} band (marked on your HUD).`)}
addEventListener('keydown',e=>{try{if(e.repeat||!S||!W||!W.player)return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;if(!$('dock').hidden)return;
  if(e.code!==keyPh('mine'))return;if(!pfIn(W.player)||!pfSurf(W.sid))return;if(prKey()){e.preventDefault();e.stopImmediatePropagation()}}catch(err){console.error(err)}},true);
{const o=playerUpdate;playerUpdate=function(dt){const r=o.apply(this,arguments);try{if(W&&W.player&&pfSurf(W.sid)){W.prSv=(W.prSv||0)+dt;if(W.prSv>.5){W.prSv=0;prSurveyTick()}prProbeTick()}}catch(e){console.error(e)}return r}}
// ---- docking at a rig: the dock key within 420 m (any speed below 260 m/s: the rig's crane takes the ship)
function prRigNear(){const p=W&&W.player;if(!p||!pfIn(p)||!pfSurf(W.sid))return null;let b=null,bd=1e9;for(const R of S.rigs||[]){if(R.sid!==W.sid)continue;const q=prRigPos(R),d=hyp(q.x-p.x,q.y-p.y,q.z-p.z);if(d<bd){bd=d;b=R}}return b&&bd<=PR.dockR?{R:b,d:bd}:null}
{const o=dockChoice;dockChoice=function(){const r=o.apply(this,arguments);try{if(!r||r.k==='land'||!r.e){const n=prRigNear();if(n&&!S.player.docked)return{k:'rig',e:n.R,d:n.d}}}catch(e){}return r}}
{const o=tryDock;tryDock=function(){try{if(!(W&&W.docking)){const ch=dockChoice();if(ch&&ch.k==='rig')return prDock(ch.e)}}catch(e){console.error(e)}return o.apply(this,arguments)}}
function prDock(R){const P=S.player,p=W.player;if(NET.cl){flash('Rigs are run from the host\'s game.',true);return false}if(hyp(p.vx,p.vy,p.vz)>260){flash('Too fast for the rig\'s crane. Slow below 260 m/s.',true);return false}
  if(p.stealth){p.stealth=false;p.masked=false;p.maskR=0}if(p.landed)p.landed=null;recallPlayerDrones();W.tgt=null;const q=prRigPos(R);p.x=q.x;p.y=q.y+40;p.z=q.z;p.vx=p.vy=p.vz=0;
  P.docked='rig';P.rigId=R.id;SFX.clunk&&SFX.clunk();openDock(R.owner==='player'?'storage':'home');return true}
{const o=dockCtx;dockCtx=function(){const P=S.player;if(P.docked!=='rig')return o.apply(this,arguments);const R=prRig(P.rigId),d=DEF[P.sector];
  if(!R)return{kind:'rig',name:'Lost rig',sub:'This rig is gone',owner:'neutral',market:null,wallet:null,fee:false,forge:false,fab:false,storage:P.vault,storageName:'Vault',hulls:false,contracts:false,fortify:false,works:false,rig:null};
  const s=prSiteOf(R),mine=R.owner==='player';return{kind:'rig',name:prRigName(R),sub:`${PLANETS[R.sid].name} · ${s?prWhat(s):''} · silo ${invMass(R.silo)}/${PR.silo} t`,owner:R.owner,market:null,wallet:null,fee:false,forge:false,fab:false,storage:R.silo,storageName:'Rig silo',hulls:false,contracts:false,fortify:false,works:false,rig:R,rigMine:mine}}}
{const o=undock;undock=function(){const P=S.player;if(P.docked!=='rig')return o.apply(this,arguments);const R=prRig(P.rigId);P.docked=null;P.rigId=null;$('dock').hidden=true;const p=W.player;p.alive=true;
  const q=R?prRigPos(R):{x:p.x,y:p.y,z:p.z},a=Math.random()*TAU,cx=Math.cos(a),cz=Math.sin(a),sp=(pfAero(p.cls,p.st).stall||80)*1.5;p.x=q.x+cx*120;p.y=q.y+260;p.z=q.z+cz*120;faceInstant(p,cx,.05,cz);p.pfSpd=sp;p.vx=cx*sp;p.vy=0;p.vz=cz*sp;
  setTimeout(launchPlayerDrones,0);cam.snap=true;save()}}
{const o=mpDockedNow;mpDockedNow=function(P){return P&&P.docked==='rig'?true:o.apply(this,arguments)}}
// resuming at a rig (a load): the ship sits on the rig's crane pad and the dock opens
{const o=dockResume;dockResume=function(mp){const P=S.player;if(P.docked!=='rig')return o.apply(this,arguments);const R=prRig(P.rigId),p=W.player;
  if(!R||R.sid!==W.sid||!p)return false;const q=prRigPos(R);p.x=q.x;p.y=q.y+40;p.z=q.z;p.vx=p.vy=p.vz=0;P.x=p.x;P.y=p.y;P.z=p.z;return true}}
function prRigHtml(c,P){const R=c.rig;if(!R)return`<div class="empty">This rig is gone.</div>`;const s=prSiteOf(R),si=R.silo||{},mine=c.rigMine;
  let h=`<div class="rcard"><div class="rt"><span>${esc(prRigName(R))} · ${esc(PLANETS[R.sid].name)}</span><span class="rv">${esc(R.st||'running')}</span></div><div class="note" style="margin:6px 0">`;
  h+=s?`${esc(prWhat(s))}: ${fmt(prAmt(s))} t left. `:'';h+=`Silo ${invMass(si)}/${PR.silo} t. Fuel: ${prSiteOf(R)&&prSiteOf(R).m?'the gas it pumps':`${GASES.reduce((a,g)=>a+(si[g]||0),0)} t of gas in the silo`} (one every 2 min, Hydrane first). Upkeep: ${si.plate||0} Alloy Plate (one every 2 min; without, half rate).`;
  h+=`</div><div class="note" style="margin:0 0 6px">${mine?(prSiteOf(R)&&prSiteOf(R).m?'It runs on the gas it pumps. Store Alloy Plate in the silo for upkeep':'Store gas (Hydrane is best) and Alloy Plate in the silo to keep it running')+'; load the output into your hold (Storage).':'Not your rig. Taking from its silo, or sabotaging it, is an attack on '+esc(sideName(R.owner))+'.'}</div><div class="act">`;
  if(mine)h+=`<button class="btn sm" data-act="prig" data-arg="pack" ${invMass(si)>0||P.cls!=='bulker'?'disabled':''} title="Empty silo, Heavy Hauler with 180 t free">Pack up the rig</button>`;
  else h+=`<button class="btn sm" data-act="prig" data-arg="sab">Sabotage the rig</button>`;
  return h+`</div></div>`}
{const o=homeHtml;homeHtml=function(c,P,srcs,p){if(c&&c.kind==='rig')return prRigHtml(c,P);let h=o.apply(this,arguments);try{h+=prDataHtml(c,P)}catch(e){console.error(e)}return h}}
// survey data: a power's station buys the sites it doesn't know (paid from its treasury)
function prSellable(f,P){return(P.svd||[]).map(x=>({x,s:prSites(x.sid)[x.i]})).filter(o=>o.s&&o.s.smp&&!o.s.kn[f])}
function prDataPay(L){return L.reduce((a,o)=>a+(o.s.m?PR.pay.well:PR.pay.dep),0)}
function prDataHtml(c,P){if(!c||c.kind!=='station'||!FAC_IDS.includes(c.owner))return'';const L=prSellable(c.owner,P);if(!L.length)return'';const pay=prDataPay(L);
  return`<div class="rcard"><div class="rt"><span>Survey data</span><span class="rv">${L.length} site${L.length>1?'s':''}</span></div><div class="note" style="margin:6px 0">${esc(sideName(c.owner))} doesn't know ${L.length} of the deposits and wells you have sampled or probed. It pays ${fmt(pay)} cr and may set up its own rigs there.</div><div class="act"><button class="btn sm pri" data-act="prig" data-arg="sell" ${(S.econ.treasury[c.owner]||0)>=pay?'':'disabled'}>Sell survey data · ${fmt(pay)} cr</button></div></div>`}
{DOCK_ACT.on(["mv","prig"],o=>function(act,arg){const P=S.player;try{if(act==='prig'){prAct(arg);try{renderDock()}catch(e){}return}
  if(act==='mv'&&P.docked==='rig'){const R=prRig(P.rigId);const[k,dir]=String(arg).split(':');if(R&&dir==='out'&&R.owner!=='player'){standHit(P,R.owner,8,'rig');heatAdd(R.owner,6,'rig');if(!P.raided||P.raided!==R.id){P.raided=R.id;feed(`You raided the ${sideName(R.owner)} rig on ${PLANETS[R.sid].name}.`,'bad')}}
    if(R&&dir==='in'&&R.owner==='player'){const p=W.player,n=String(arg).split(':')[2],q=n==='all'?(P.cargo[k]||0):1;if(invMass(R.silo)+mass(k)*q>PR.silo){dockErr=`The silo holds ${PR.silo} t.`;try{renderDock()}catch(e){}return}}}}catch(e){console.error(e)}return o.apply(this,arguments)},'442_planetres');}
function prAct(a){const P=S.player,c=dockCtx();if(a==='sell'){if(!c||c.kind!=='station')return;const f=c.owner,L=prSellable(f,P),pay=Math.min(prDataPay(L),S.econ.treasury[f]||0);if(!L.length||pay<=0)return;
    for(const o of L)o.s.kn[f]=1;S.econ.treasury[f]-=pay;P.credits+=pay;dockErr=`✓ Sold ${L.length} survey site${L.length>1?'s':''} to ${sideName(f)} for ${fmt(pay)} cr.`;return}
  const R=c.rig;if(!R)return;if(a==='sab'&&R.owner!=='player'){standHit(P,R.owner,40,'rig');heatAdd(R.owner,25,'rig');const sid=R.sid;prKill(R);feed(`You sabotaged the ${sideName(R.owner)} rig on ${PLANETS[sid].name}. Its kit and silo are wreckage now.`,'bad');undock();return}
  if(a==='pack'&&R.owner==='player'){if(invMass(R.silo)>0){dockErr='Empty the silo first.';return}if(P.cls!=='bulker'){dockErr='Only a Heavy Hauler can carry the Rig Kit.';return}const p=W.player;if(p.st.cargo-invMass(P.cargo)<mass('rigkit')){dockErr=`The Rig Kit needs ${mass('rigkit')} t of hold.`;return}
    const s=prSiteOf(R);if(s)s.rig=null;inv.addAll(P.cargo,R.kit);R.kit={};S.rigs=S.rigs.filter(x=>x!==R);feed(`Rig packed up on ${PLANETS[R.sid].name}: the Rig Kit is in your hold.`,'info');undock()}}
// the storage note: this silo, not an outpost's store
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(S.player.docked==='rig'){const R=prRig(S.player.rigId),n=document.querySelector('#dock .note');if(n&&R&&dockTab==='storage')n.textContent=`${prRigName(R)}'s silo: ${invMass(R.silo)}/${PR.silo} t. ${R.owner==='player'?'Store gas fuel (ore rigs) and Alloy Plate (upkeep) here; load the output into your hold.':'Not your rig: whatever you load is taken from '+sideName(R.owner)+'.'} Hold space: ${W.player.st.cargo-invMass(S.player.cargo)} t free.`}}catch(e){}return r},'442_planetres');}
// ---- on screen: the rigs, standing on the ground or afloat over the cloud tops
function prRigMesh(gas,fac){const key='prig'+(gas?'g':'s')+fac;if(MESH[key])return MESH[key];const g=new GB(),H=[.42,.43,.46],D=[.22,.22,.25],Y=[.86,.68,.3],fc=rgb(sideCol(fac)||'#8c91a5'),L=[1,.85,.5];
  if(!gas){g.set(0,6,0);g.box(70,12,70,D,0,1);for(const[x,z]of[[-22,-22],[22,-22],[-22,22]]){g.set(x,30,z);g.cyl(10,10,40,12,H,0);g.set(x,52,z);g.cyl(10,4,6,12,fc,.2)}
    for(let i=0;i<5;i++){const y=14+i*18,w=26-i*4;for(const[x,z]of[[1,1],[1,-1],[-1,1],[-1,-1]]){g.set(18+x*w/2,y+9,18+z*w/2);g.box(2.5,18,2.5,Y)}g.set(18,y,18);g.box(w,2,w,Y)}
    g.set(18,104,18);g.box(8,8,8,L,1);g.set(-28,14,28);g.box(16,4,16,fc,.3)}
  else{g.set(0,0,0);g.cyl(46,46,8,20,D,0);g.set(0,6,0);g.cyl(40,36,6,20,H,0);for(let i=0;i<3;i++){const a=i/3*TAU;g.set(Math.cos(a)*24,56,Math.sin(a)*24);g.sphere(22,8,12,i?H:fc,i?0:.15);g.set(Math.cos(a)*24,24,Math.sin(a)*24);g.box(2,40,2,Y)}
    g.set(0,-160,0);g.cyl(4,6,320,8,D,0);g.set(0,-322,0);g.cyl(14,8,10,10,Y,.3);g.set(0,10,0);g.box(14,10,14,L,1)}
  return MESH[key]=g.upload()}
{const o=pfScene;pfScene=function(){const r=o.apply(this,arguments);try{if(W&&pfSurf(W.sid)&&cam.y<PF.Y/2&&(S.rigs||[]).length){useMesh();for(const R of S.rigs){if(R.sid!==W.sid)continue;const q=prRigPos(R);if(!inView(q.x,q.y,q.z,400))continue;
  mModel(MM,q.x,q.y,q.z,qAxis(0,1,0,(R.id*1.7)%TAU+(pfGas(R.sid)?W.t*.03:0),_prq),1.6,1.6,1.6);drawMesh(prRigMesh(pfGas(R.sid),R.owner),MM)}}}catch(e){console.error(e)}return r}}
const _prq={x:0,y:0,z:0,w:1};
// ---- HUD: sites you know, rigs, the band you're in, a falling probe
function prMark(c,x,y,z,col,label,r0){const P=proj(x,y,z);if(P.behind||P.d>14000)return;const r=r0||7;c.strokeStyle=col;c.lineWidth=1.5;c.beginPath();c.moveTo(P.x,P.y-r);c.lineTo(P.x+r,P.y);c.lineTo(P.x,P.y+r);c.lineTo(P.x-r,P.y);c.closePath();c.stroke();
  c.font='600 11px "Saira Semi Condensed",sans-serif';c.textAlign='center';c.fillStyle=col;c.fillText(`${label} · ${P.d>1000?(P.d/1000).toFixed(1)+' km':Math.round(P.d)+' m'}`,P.x,P.y-r-5)}
{const o=pfHud;pfHud=function(){const r=o.apply(this,arguments);try{const c=octx,p=W&&W.player;if(!p||!W||S.player.docked||W.dead||W.bridge||!pfIn(p)||!pfSurf(W.sid))return r;c.save();
  for(const s of prSites(W.sid)){if(!s.rev||s.rig)continue;const y=PF.Y+(pfGas(W.sid)?-(PR.bands[s.b][0]+PR.bands[s.b][1])/2:pfH(W.sid,s.x,s.z)+20);prMark(c,s.x,y,s.z,s.smp?'rgba(143,216,255,.9)':'rgba(236,228,207,.75)',s.m?`${PR.bandN[s.b]} well${s.smp?' · '+fmt(prAmt(s))+' t':''}`:`${ITEMS[s.k].name}${s.smp?' · '+fmt(s.amt)+' t':' · sample it'}`)}
  for(const R of S.rigs||[]){if(R.sid!==W.sid)continue;const q=prRigPos(R);prMark(c,q.x,q.y+60,q.z,R.owner==='player'?'rgba(127,227,160,.95)':'rgba(240,178,74,.9)',`${prRigName(R)}${R.owner==='player'?' · '+(R.st||''):''}`,9)}
  const Q=W.prProbe;if(Q&&!Q.done){const k=W.t-Q.t,P=proj(Q.x,Q.y-k*k*30,Q.z);if(!P.behind){c.fillStyle='rgba(255,240,154,.95)';c.beginPath();c.arc(P.x,P.y,3,0,TAU);c.fill()}}
  if(pfGas(W.sid)){const b=prBand(p);if(b>=0){c.font='600 12px "JetBrains Mono",monospace';c.textAlign='left';c.fillStyle='rgba(143,216,255,.95)';c.fillText(`${PR.bandN[b].toUpperCase()} BAND · ${Object.keys(PR_BAND[b]).map(g=>ITEMS[g].name).join(' · ')}${prScout()?` · ${kb('mine')}: probe`:''}`,VW/2+150,VH/2+46)}}
  else if(prScout()&&pfAgl(p)<=PR.survAgl){c.font='600 12px "JetBrains Mono",monospace';c.textAlign='left';c.fillStyle='rgba(143,216,255,.95)';c.fillText('SURVEY SWEEP · low enough to read the ground',VW/2+150,VH/2+46)}
  if((S.player.cargo.rigkit||0)>0){const n=prSites(W.sid).find(s=>s.smp&&!s.rig&&hyp(s.x-p.x,s.z-p.z)<=PR.rigR);if(n){c.font='600 12px "JetBrains Mono",monospace';c.textAlign='left';c.fillStyle='rgba(127,227,160,.95)';c.fillText(`${kb('mine')}: deploy the Rig Kit here`,VW/2+150,VH/2+62)}}
  {const n=prRigNear();if(n){c.font='600 12px "JetBrains Mono",monospace';c.textAlign='left';c.fillStyle='rgba(236,228,207,.9)';c.fillText(`${kb('act')}: dock at ${prRigName(n.R).toLowerCase()}`,VW/2+150,VH/2+78)}}
  c.restore()}catch(e){console.error(e)}return r}}
// ---- the galaxy map: what's known of a world's resources
{const o=renderMapSide;renderMapSide=function(){const r=o.apply(this,arguments);try{const pl=PLANETS[mapSel],el=$('mapSide');if(pl&&el&&S.pres){const L=prSites(mapSel),kn=L.filter(s=>s.rev).length,sm=L.filter(s=>s.smp).length,rg=(S.rigs||[]).filter(R=>R.sid===mapSel);
  const by={};for(const R of rg)by[R.owner]=(by[R.owner]||0)+1;const t=`${pl.type==='gas'?'Gas wells':'Ore deposits'}: ${kn} of ${L.length} found, ${sm} ${pl.type==='gas'?'probed':'sampled'}${rg.length?' · rigs: '+Object.keys(by).map(f=>`${sideName(f)} ${by[f]}`).join(', '):''}`;
  const nt=[...el.querySelectorAll('.note')].find(n=>/^Planet:/.test(n.textContent));if(nt)nt.insertAdjacentHTML('afterend',`<div class="note" style="margin:0 0 8px">${esc(t)}</div>`)}}catch(e){}return r}}
// the Brood's raiders leave rig convoys alone (war checks: Brood raids on the powers' gas and rig-kit convoys fed it ~7 points
// of extra wins). Pirates and you can still take them.
function prRigCv(t){return/^(rig|rkit|rb):/.test(String(t&&t.key))}
{const o=raidPick;raidPick=function(side){if(side!=='brood')return o.apply(this,arguments);const all=S.traders||[];S.traders=all.filter(t=>!prRigCv(t));try{return o.apply(this,arguments)}finally{const keep=new Set(S.traders);S.traders=all.filter(t=>keep.has(t)||prRigCv(t))}}}
// the gas components lost their metal (24 Nov): an older save's stores hold the old ones, so its ledger baseline is taken again once
{const o=migrate;migrate=function(st){const r=o.apply(this,arguments);try{if(S&&!S.gasR2){S.gasR2=1;const l=ledger();S.ledger0={tot:l.tot,credits:l.credits}}}catch(e){console.error(e)}return r}}
{const o=newGame;newGame=function(){const r=o.apply(this,arguments);try{if(S)S.gasR2=1}catch(e){}return r}}
// the main stations' upgrade stock restocks gas components too, like plate, conduit and coil (user, 24 Nov)
Object.assign(UPGS.cap,{fcell:10,cpack:12,pcell:6});Object.assign(UPGS.every,{fcell:150,cpack:130,pcell:240});
// ---- graded maker parts (R&D, 334_rd.js): their recipes are taken again here, late, from the final grade 1 recipes (later
// modules changed some of those: a laser's Flux Coil became an Accumulator Cell), so a fitted graded part is counted right
for(const id in ITEMS){const G=ITEMS[id];if(!G||!G.base||!G.grade||!ITEMS[G.base])continue;const rc={...ITEMS[G.base].recipe};for(let t=2;t<=G.grade;t++)for(const[q,n]of Object.entries(partUpg(t)))rc[q]=(rc[q]||0)+n;G.recipe=rc;if(typeof COMP!=='undefined')delete COMP[id]}
// R&D labs make their own basic components from ore in the host market when its shelves are short (balance, 24 Nov: colonies,
// rigs and their convoys now draw on Alloy Plate and Conduit, the markets ran short, and half the makers' R&D projects stalled in
// "materials" for hours; none reached grade 3 in twelve hours, where the build before planets had two)
for(const k of['plate','wire','coil','vplate'])if(ITEMS[k])RD_CRAFT.add(k);
// a lab short of components after making what it can from ore sends for them, to whichever power's warehouse or freeport has the most to
// spare (balance, 24 Nov: neutral hosts often hold no copper ore at all, so even making Conduit stalled)
function rdSupply(R,rc,m){if(!R)return;if(!m){m=Object.keys(MAKERS).find(x=>mkAtHome(x)===R&&ceOf(x)&&ceOf(x).rd&&ceOf(x).rd.stage==='materials');if(!m)return}
  if(mfjAll().some(j=>j.m===m&&j.rds)||(S.traders||[]).some(t=>t.syf&&t.syf.m===m&&t.syf.rds))return;
  const st=mkStock(R),need={};for(const k in rc){const n=rc[k]-(st[k]||0);if(n>0)need[k]=Math.ceil(n)}if(!Object.keys(need).length)return;
  let best=null;for(const R2 of Object.values(S.stations)){if(!syfSrcOk(R,R2))continue;const ss=mkStock(R2),buy={};let n=0;for(const k in need){const q=Math.min(need[k],Math.floor((ss[k]||0)-SYF.res));if(q>0){buy[k]=q;n+=q}}
    if(!n)continue;const h=HOP[R.sid][R2.sid],sc=n*10-h;if(!best||sc>best.sc)best={R2,buy,sc}}
  if(!best)return;const j=mfjPost(m,'in',best.R2.sid,R.sid,best.buy,true,{rds:1});if(mfjCost(j)+j.pay>ceT(m)-ceReserve(m))mfjDrop(j)}
{const o=rdCanMake;rdCanMake=function(st,rc,R){if(o.apply(this,arguments))return true;try{if(R&&S.T>=(R._rdSup||0)){R._rdSup=S.T+120;const tmp={...st};rdCraftFor(tmp,rc,R);const miss={};for(const k in rc)if((tmp[k]||0)<rc[k])miss[k]=rc[k];rdSupply(R,miss)}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// R&D materials that no single station can supply (the freight job needs one source with the whole recipe) used to park the project
// for good; a job nobody delivers held it too. Now, after 25 minutes waiting (or straight away when no source exists), the lab sends
// for the pieces itself (rdSupply) and, once they're on its host's shelf, takes them and moves on to trials. Otherwise it retries in
// 10 minutes. (Balance, 24 Nov: the user wants a few lines at grade 3 within 4 to 6 hours.)
function rdUnstick(){if(!rdOn()||NET.cl)return;for(const m in MAKERS){const c=ceOf(m);if(!c||c.dead||!c.rd)continue;const P=c.rd;if(P.stage!=='materials'||P.got)continue;
  const parked=!P.mj&&(P.mjT||0)>S.T+1e5,old=P.mj&&S.T-(P.mjAt=P.mjAt||S.T)>900;if(!parked&&!old)continue;const R=mkAtHome(m);if(!R)continue;const gid=rdGid(P.id,P.g),I=ITEMS[gid];if(!I)continue;
  const st=mkStock(R),rc=I.recipe;rdCraftFor(st,rc,R);rdSupply(R,rc,m);
  if(haveIn(rc,[st])){takeFrom(rc,[st]);inv.addAll(P.proto=P.proto||{},rc);P.got=1;if(P.mj){try{const j=mfjAll().find(x=>x.id===P.mj);if(j)j.st='done'}catch(e){}}P.mj=null;P.mjAt=0;P.stage='trials';P.until=S.T+rnd(...RD.trial)}
  else if(parked)P.mjT=S.T+600}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(S&&!S.training)rdUnstick()}catch(e){console.error(e)}return r},'442_planetres');}
// a test flight that never comes home no longer holds a project in trials for good: after 30 minutes the trials are called done
// ambition: a maker with money to spare takes its best line up a grade once it has held its grade a while (grade 1 lines from
// 40 minutes in, a grade 2 line after 50 minutes at grade 2), not only when the line is losing (the user wants grade 3 lines
// within 4 to 6 hours)
// (user, 24 Nov: faster, with lines at grade 3 by the 4 hour mark at the latest, now that labs' parts come by freighter)
const RD_AMB={g1:1500,g2:7200,g3:18000,g4:28800,hold:1800,every:300};   // grade 3 projects from 2 h in, so the first land at about 3 h and more by 4 hRD.design[2]=600;RD.design[3]=1200;
{const o=rdLaunch;rdLaunch=function(m){const c=ceOf(m),id=c&&c.rd&&c.rd.id;const r=o.apply(this,arguments);try{if(id){(c.gAt=c.gAt||{})[id]=S.T}}catch(e){}return r}}
function rdAmbition(){if(!rdOn()||NET.cl)return;if(S.T<(S.rdAmbT||0))return;S.rdAmbT=S.T+RD_AMB.every;
  for(const m in MAKERS){const c=ceOf(m);if(!c||c.dead||c.rd)continue;const P=c.rd;
    if(P&&P.stage==='trials'&&P.until>S.T+1e5){if(S.T-(P.flyAt=P.flyAt||S.T)>1800)rdLaunch(m);continue}
    const lines=(MK_LINE[m]||[]).filter(id=>ITEMS[id]&&(ITEMS[id].part||ITEMS[id].sys)&&ITEMS[id].part!=='land'&&ITEMS[id].part!=='claim');if(!lines.length)continue;
    const cand=lines.map(id=>({id,g:rdLineG(m,id),t:(c.gAt&&c.gAt[id])||0})).filter(x=>x.g<5&&(x.g===1?S.T>=RD_AMB.g1:S.T-x.t>=RD_AMB.hold&&(x.g!==2||S.T>=RD_AMB.g2)&&(x.g!==3||S.T>=RD_AMB.g3)&&(x.g!==4||S.T>=RD_AMB.g4))).sort((a,b)=>b.g-a.g||a.t-b.t);
    for(const x of cand){if(!rdCan(m,x.g+1))rdGrant(m,x.g+1);if(rdCan(m,x.g+1)&&rdStart(m,x.id,'ambition'))break}}}
// a maker short of cash for its next grade gets a development grant from its home power (the Compact for a freeport maker), at most
// once every 30 minutes, while the patron has well over the grant to spare. Credits only: the parts still come by freighter.
// (balance, 24 Nov: with parts bought and hauled, not conjured, most makers were too poor to start a grade 3 project by 2 h)
const RD_GR={every:1800,keep:15000,k:5,pad:300};
function rdGrant(m,g){const c=ceOf(m);if(!c||!RD.cost[g]||S.T<(c.grT||0))return 0;const sp=c.ceo==='Innovator'?1:c.ceo==='Cautious'?6:RD.spare,need=Math.ceil(RD.cost[g]+sp*ceUpkeep(m)+ceResBase(m)-ceT(m)+RD_GR.pad);if(need<=0)return 0;
  const pat=ceHomeWallet(m),T=S.econ.treasury[pat]||0;if(T<RD_GR.keep+need*RD_GR.k)return 0;c.grT=S.T+RD_GR.every;const n=transfer(pat,ceW(m),need);c.grant=(c.grant||0)+n;return n}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(S&&!S.training){rdAmbition();for(const m in MAKERS){const c=ceOf(m),P=c&&c.rd;if(P&&P.stage==='trials'&&P.until>S.T+1e5&&S.T-(P.flyAt=P.flyAt||S.T)>1800)rdLaunch(m)}}}catch(e){console.error(e)}return r},'442_planetres');}
