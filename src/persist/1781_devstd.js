//@src persist/1781_devstd.js
// The persistent test copy only. A hull summoned from the dev menu comes Standard (Matt, 16 Dec 2026: "These are all supposed to
// be Standard G0. (I did summon it from the DevMenu)"). 550_devload.js filled every slot and system of a summoned hull at the top
// grade, so a Heavy Hauler from the menu showed Unbranded G5 lasers, systems and utilities. Now a hull flown from the menu (and
// the corvette's own wrapper of it) gets what a bought hull gets: each slot's Standard part at grade 0, every system the
// Standard grade 1 with no maker. Rounds, missiles, charges, drones, swarm pods, hull, shields and reactor are still full.
// "Load it" (the button that fully loads the ship you fly now) still loads the top grade. Booked through devLedger.
// See PLANETFALL_DESIGN.md, "Dev menu hulls come Standard".
const DVS={on:0};
function dvsStd(P){if(!P)return;devLedger(()=>{for(const k in P.tiers)P.tiers[k]=1;if(P.sysm)for(const k in P.sysm)P.sysm[k]=null;
  if(loadOn()){const F=fitOf(P);F.g=(F.w||[]).map(()=>1);F.ug=(F.u||[]).map(()=>1);F.wi=(F.w||[]).map(()=>null);F.ui=(F.u||[]).map(()=>null);if(P.tune&&typeof P.tune==='object')FIT_T.set(P.tune,F)}
  if(W&&W.player&&P===S.player)refreshPlayerStats();
  P.ammo=ammoCap(P);P.rack=pRack(P);P.mslT=0;P.blN=blCap(P);P.swarm=CLASSES[P.cls].swarm||0;P.swT=0;P.bay=P.bay||{};P.bay.drone=CLASSES[P.cls].drones||0});
  if(W&&W.player&&P===S.player){const p=W.player;p.hull=p.st.hull;p.shield=p.st.sCap;if(p.st.eCap!==undefined)p.energy=p.st.eCap;else if(p.st.energy!==undefined)p.energy=p.st.energy}}
{const o=devLoad;devLoad=function(P){const r=o.apply(this,arguments);if(DVS.on){try{dvsStd(P||S.player)}catch(e){console.error(e)}return'Standard gear, fully stocked.'}return r}}
{const o=devHullAs;devHullAs=function(){DVS.on++;let r;try{r=o.apply(this,arguments)}finally{DVS.on--}return typeof r==='string'?r.replace(/ Fully loaded\.$/,' Standard (grade 0) parts and grade 1 systems, fully stocked.'):r}}
// ---- (Matt, 23 Dec 2026: "why do I still have unbranded grade 5s?") On the galaxy server a guest's Fly it was loaded a second time
// at the top grade (550_devload.js's own hostRecv layer, outside the wrapper above), and the corvette button (devCvMe) loads by
// itself after its hull change, so both still gave grade 5. The whole request now runs as a Standard summon, and a request that
// leaves you in the hull you already fly (new modules on your corvette) keeps its own parts and systems and only fills it up.
// See PLANETFALL_DESIGN.md, "Dev menu hulls come Standard on the galaxy server too".
function dvsSnap(P){if(!P)return null;const F=loadOn()?fitOf(P):null;return JSON.parse(JSON.stringify({pid:P.pid,cls:P.cls,fac:P.faction,tiers:P.tiers||{},sysm:P.sysm||null,F}))}
function dvsRun(P,fn){const k0=DVS.keep;if(!DVS.on)DVS.keep=dvsSnap(P);DVS.on++;try{return fn()}finally{DVS.on--;if(!DVS.on)DVS.keep=null;else DVS.keep=k0||DVS.keep}}
function dvsFill(P){P.ammo=ammoCap(P);P.rack=pRack(P);P.blN=blCap(P);if(P.cls==='corvette'){cvRearm(P);P.cvTp=cvtCap(P);P.cvs=CVI.ten.max;P.troops=cvTroopMax(P);P.bay=P.bay||{};
  const out=(MP.rp&&P.pid&&MP.rp[P.pid]?(MP.rp[P.pid].drones||[]).filter(d=>d.alive).length:0);P.bay.drone=Math.max(0,cvDroneCap(P)-out)}}
{const o=dvsStd;dvsStd=function(P){const r=o.apply(this,arguments),K=DVS.keep;if(!P)return r;
  devLedger(()=>{if(K&&K.pid===P.pid&&K.cls===P.cls&&K.fac===P.faction){P.tiers={...P.tiers,...K.tiers};if(K.sysm)P.sysm={...K.sysm};if(K.F&&loadOn()){const F=fitOf(P);for(const k of['w','u','g','ug','wi','ui'])if(K.F[k])F[k]=K.F[k].slice()}
      if(W&&W.player&&P===S.player)refreshPlayerStats()}
    dvsFill(P)});
  if(W&&W.player&&P===S.player){const p=W.player;p.hull=p.st.hull;p.shield=p.st.sCap;if(p.st.eCap!==undefined)p.energy=p.st.eCap}
  return r}}
{const o=devHullAs;devHullAs=function(){return dvsRun(S.player,()=>o.apply(this,arguments))}}
{const o=devCvMe;devCvMe=function(){return dvsRun(S.player,()=>o.apply(this,arguments))}}
{const o=hostRecv;hostRecv=function(L,m){if(!(m&&m.t==='dev'&&(m.k==='hull'||m.k==='cvMe')&&NET.host))return o.apply(this,arguments);
  const c=MP.cl[L&&L.peer],P=c&&c.pid&&S.pilots&&S.pilots[c.pid];return P?dvsRun(P,()=>o.apply(this,arguments)):o.apply(this,arguments)}}
// once in each galaxy: the grade 5 parts and systems with no maker that the menu had put on a developer pilot's ships (flown and
// stored) become Standard. Maker systems stay as they are, except the Foundry armour the menu raised from grade 2 on Matt's
// corvette, known by its exact set of systems. What was fitted is kept in S.dvg5[pilot]. "Reload it" still gives the top grade.
function dvsReset(R,P){let ch=0;const F=R.fit,b=JSON.parse(JSON.stringify({cls:R.cls,tiers:R.tiers,sysm:R.sysm||null,fit:F||null})),T=R.tiers||{},m=R.sysm||{};
  if(F)for(const[A,G,I]of[[F.w,F.g,F.wi],[F.u,F.ug,F.ui]])(A||[]).forEach((k,i)=>{if(k&&G&&G[i]===MK_TOP&&!(I&&I[i])){G[i]=1;ch=1}});
  if(R===P&&R.cls==='corvette'&&SLOTS.every(s=>T[s.id]===MK_TOP)&&m.power==='ad'&&m.armor==='hf'&&m.cargo==='hf'){T.armor=2;ch=1}
  for(const k in T)if(T[k]===MK_TOP&&!m[k]){T[k]=1;ch=1}
  return ch?b:null}
function dvsMigrate(){if(!S||S.training||S.dvg5||!S.pilots||!loadOn())return;S.dvg5={};
  for(const pid in PERSIST.srv.dev||{}){const P=S.pilots[pid];if(!P)continue;const was=[];
    devLedger(()=>{for(const R of[P,...(P.ships||[])]){const b=dvsReset(R,P);if(b){b.flown=R===P;was.push(b)}}});
    if(!was.length)continue;S.dvg5[pid]=was;
    P.ammo=Math.min(P.ammo||0,ammoCap(P));devLedger(()=>{P.rack=Math.min(P.rack||0,pRack(P))});P.blN=Math.min(P.blN||0,blCap(P));
    const e=MP.rp&&MP.rp[pid];if(e){e.st=shipStats(P.faction,P.cls,P.tiers,P.tune);if(P.cls==='corvette')e.st=cvStats(e.st,P.cvm);e.hull=Math.min(e.hull,e.st.hull);e.shield=Math.min(e.shield,e.st.sCap)}
    const c=Object.values(MP.cl||{}).find(x=>x&&x.pid===pid);if(c)try{sendPR(c,true,true)}catch(x){}
    console.log('[devstd] developer grade 5 parts reset for',P.name,was.length,'ships')}}
TICK_H.on(null,o=>function(){try{if(NET.host&&!NET.cl&&PERSIST.srv)dvsMigrate()}catch(e){console.warn('dvsMigrate',e)}return o.apply(this,arguments)},'1781_devstd');
