// Varkesh self-repair waits 30 s out of combat (Matt, 11 Dec 2026; 103_factions.js VK_REGEN), out of view and live.
// usage: node tools/tests/vkregen.js [page]
const {load}=require(require('path').join(__dirname,'..','nodegame.js'));
const g=load({quiet:true,file:process.argv[2]||require('path').join(__dirname,'..','..','index.html')});
setTimeout(()=>{g.ev("selFac='halcyon';document.getElementById('bLaunch').click()");setTimeout(()=>{
const r=JSON.parse(g.ev(`(()=>{const out={};
 // the 103_factions layers alone: an out-of-view tick (TICK_H) and a live frame (WORLD_H)
 const tl=TICK_H.layers.filter(l=>l.file==='103_factions').map(l=>l.mk(()=>0)),wl=WORLD_H.layers.filter(l=>l.file==='103_factions').map(l=>l.mk(()=>0));
 const sid=Object.keys(DEF).find(k=>!WORLDS[k]);const t=makeEscort('varkesh',sid,{});const mx=capHullMax(t);
 t.hull=mx*.5;t.fightT=S.T;const T0=S.T;
 S.T=T0+20;tl.forEach(f=>f());out.off20=t.hull===mx*.5;
 S.T=T0+31;tl.forEach(f=>f());out.off31=t.hull>mx*.5;
 S.T=T0;
 // live: a Varkesh fighter in the player's world
 const e=W.ents.find(x=>x.type==='ship'&&x.alive&&!x.isPlayer&&x.st);if(!e)return JSON.stringify({...out,live:'no ship'});
 const f0=e.fac,s0=e.side;e.fac='varkesh';e.side='varkesh';e.hull=e.st.hull*.5;e.lastHit=W.t;
 wl.forEach(f=>f(1));out.live0=e.hull===e.st.hull*.5;
 e.lastHit=W.t-20;wl.forEach(f=>f(1));out.live20=e.hull===e.st.hull*.5;
 e.lastHit=W.t-31;wl.forEach(f=>f(1));out.live31=e.hull>e.st.hull*.5;
 e.fac=f0;e.side=s0;return JSON.stringify(out)})()`));
console.log(JSON.stringify(r));const ok=r.off20&&r.off31&&r.live0&&r.live20&&r.live31;console.log(ok?'ALL OK':'FAIL');process.exit(ok?0:1)},1500)},500);
