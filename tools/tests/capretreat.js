// Capitals retreat at 40% unless their odds are above 50% (Matt, 11 Dec 2026; 939_capretreat.js). usage: node tools/tests/capretreat.js [page]
const {load}=require(require('path').join(__dirname,'..','nodegame.js'));
const g=load({quiet:true,file:process.argv[2]||require('path').join(__dirname,'..','..','index.html')});
setTimeout(()=>{g.ev("selFac='halcyon';document.getElementById('bLaunch').click()");setTimeout(()=>{
const r=JSON.parse(g.ev(`(()=>{const out={};const f='varkesh',foe='ostrova';
 const sid=Object.keys(DEF).find(k=>!WORLDS[k]&&!S.stations[k]&&!frigatesIn(k).length&&DEF[k].kind!=='hive'&&DEF[k].kind!=='core');
 const clear=()=>{for(const o of S.frigates)if(o.sector===sid)o.hull=0;S.frigates=S.frigates.filter(o=>o.hull>0)};
 // 1. alone at 35% against two enemy destroyers: retreats to a friendly base
 const a=makeDestroyer(f,sid,{});const b1=makeDestroyer(foe,sid,{}),b2=makeDestroyer(foe,sid,{});a.dest=null;a.hull=capHullMax(a)*.35;
 crtTick();out.lose={crt:a.crt,dest:a.dest,p:a.crtP,friendly:!!(S.stations[a.crt]&&S.stations[a.crt].owner===f)};clear();
 // 2. at 35% with three friends against one enemy escort: fights on
 const c=makeDestroyer(f,sid,{});[0,1,2].forEach(()=>makeDestroyer(f,sid,{}));const e1=makeEscort(foe,sid,{});c.dest=null;c.hull=capHullMax(c)*.35;
 crtTick();out.win={crt:c.crt||null,p:c.crtP};clear();
 // 3. at 45%: no check
 const d=makeDestroyer(f,sid,{});makeDestroyer(foe,sid,{});makeDestroyer(foe,sid,{});d.dest=null;d.hull=capHullMax(d)*.45;crtTick();out.above={crt:d.crt||null};clear();
 // 4. the Brood never retreats
 const br=makeEscort('brood',sid,{});makeDestroyer(foe,sid,{});makeDestroyer(foe,sid,{});br.dest=null;br.hull=capHullMax(br)*.1;crtTick();out.brood={crt:br.crt||null};clear();
 // 5. frigOrders sends a retreating capital home; repaired to 90% at home it rejoins
 const h=makeDestroyer(f,sid,{});h.hull=capHullMax(h)*.2;crtTick();out.orders=frigOrders(h)===h.crt;h.sector=h.crt;h.hull=capHullMax(h)*.95;crtTick();out.rejoin=!h.crt;h.hull=0;S.frigates=S.frigates.filter(o=>o.hull>0);
 return JSON.stringify(out)})()`));
console.log(JSON.stringify(r));const ok=r.lose.crt&&r.lose.friendly&&r.lose.dest===r.lose.crt&&!r.win.crt&&r.win.p>.5&&!r.above.crt&&!r.brood.crt&&r.orders&&r.rejoin;
console.log(ok?'ALL OK':'FAIL');process.exit(ok?0:1)},1500)},500);
