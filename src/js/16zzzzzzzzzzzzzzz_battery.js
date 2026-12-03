//@src 16zzzzzzzzzzzzzzz_battery.js
// ============================================================ main batteries and the Annihilator (user, 2 Dec 2026)
// The user: "for destroyers and escorts we need to add main battle cannons. They can look different for each race but they need
// to do the same damage and timing. The Escort will get two and the destroyer will get 3, the corvette need a module that gives
// it 1." And: "The destroyer has an annihilator cannon that should do massive damage, these are just main batteries."
//  - A main battery: 300 a hit, one shot every 7 s, range 2.6 km; a ship's batteries fire in turn (7 s / their number apart), so
//    one battery leaves a station a second of shield regen each cycle (it regenerates 6 s after the last hit) and two or more
//    keep it down. They fire at the ship's capital target (station, its works, a capital ship, an outpost), never at fighters.
//    Every race the same; only the colour of the shot is the side's.
//  - The Annihilator (the destroyer's charged main gun, 16y_capitals.js DST.gun): 3,000 a hit, 3 s charge with the shields down,
//    12 s to reload (was 600 and 6 s). The Brood Gullet's maw scales the same way (900 -> 4,500, 7 s -> 14 s).
//  - A corvette's Weapons Bay can mount a main battery (Gun: Main battery).
const BATT={dmg:300,cd:7,range:2600,spd:900,n:{escort:2,frigate:3}};
DST.gun.dmg=3000;DST.gun.cd=12;DST.maw.dmg=4500;DST.maw.cd=14;
CLASSES.frigate.desc='Capital ship: the line ship, built round the Annihilator, a charged siege cannon, with three main batteries.';
function battTarget(e,R){const T=e.lanceT,ok=x=>x&&(x.type==='station'?W.stationEnt===x&&hostile(e.side,x.fac):x.type==='works'?W.works.includes(x)&&hostile(e.side,x.fac):x.type==='outpost'?W.outpostEnt===x&&!x.o.breached&&x.o.owner&&hostile(e.side,x.o.owner):x.role==='frigate'&&x.alive&&W.ents.includes(x)&&hostE(e.side,x));
  if(ok(T)&&d3(T,e)<R)return T;let best=null,bd=R;for(const o of W.ents)if(o.role==='frigate'&&o!==e&&ok(o)){const d=d3(o,e);if(d<bd){bd=d;best=o}}if(best)return best;
  const SE=W.stationEnt;if(ok(SE)&&d3(SE,e)<R)return SE;const OE=W.outpostEnt;if(ok(OE)&&d3(OE,e)<R)return OE;return null}
function battShot(e,from,T){const lp=T.type==='ship'?leadPoint({x:from.x,y:from.y,z:from.z,vx:0,vy:0,vz:0},T,BATT.spd):T;let dx=lp.x-from.x,dy=lp.y-from.y,dz=lp.z-from.z;const l=hyp(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;
  W.shots.push(gfxShot(e,{x:from.x,y:from.y,z:from.z,vx:dx*BATT.spd,vy:dy*BATT.spd,vz:dz*BATT.spd,dmg:BATT.dmg,side:e.side,src:e,ttl:3.4,col:sideCol(e.side),sty:'capital',cap:true,mg:1}));
  if(!MUTE){fxSpark(from,'#ffe2b0',4);const v=vAt(e);if(v>.05)SFX.kinetic(Math.min(1,v*1.2))}}
function battTick(e,dt){const t=e.tok,n=BATT.n[t&&t.cls];if(!n||jamDark(e))return;const C=t&&fOwn(t)?fctl(t):null;if(C&&C.lanceMode==='hold')return;
  if(!e.batt||e.batt.length!==n)e.batt=Array.from({length:n},(_,i)=>({cd:BATT.cd*i/n+rnd(.3)}));
  for(let i=0;i<n;i++){const b=e.batt[i];b.cd-=dt;if(b.cd>0)continue;const T=battTarget(e,BATT.range);if(!T){b.cd=.5;continue}
    const tp=e.turrets&&e.turrets.length?e.turrets[i%e.turrets.length]:null;let from=e;if(tp&&tp.p){qRot(e.q,0,0,1,_f);qRot(e.q,1,0,0,_r);qRot(e.q,0,1,0,_u);const r=e.st.radius,p=tp.p;from={x:e.x+(_r.x*p[0]+_u.x*p[1]+_f.x*p[2])*r,y:e.y+(_r.y*p[0]+_u.y*p[1]+_f.y*p[2])*r,z:e.z+(_r.z*p[0]+_u.z*p[1]+_f.z*p[2])*r}}
    {const M=typeof battMounts==='function'?battMounts(e):null;if(M&&M[i])from=M[i]}
    battShot(e,from,T);b.cd=BATT.cd}}
{const o=frigateThink;frigateThink=function(e,dt){const r=o.apply(this,arguments);try{if(!NET.cl&&e.alive&&e.role==='frigate'&&e.tok&&S.frigates.includes(e.tok)&&!e.tok.dummy)battTick(e,dt)}catch(err){if(!battTick.err++)console.error(err)}return r}}
battTick.err=0;
// the corvette's Weapons Bay: a main battery
CVM.opt.weapons.push(['mbc','Main battery']);
{const o=cvGun;cvGun=function(e,i,S0,G,dt){const k=cvOpt(e.isPlayer?S.player:e,i,'weapons');if(k!=='mbc')return o.apply(this,arguments);G.cd-=dt;if(G.cd>0)return;
  const T=battTarget(e,BATT.range);if(!T){G.cd=.5;return}const M=typeof battMounts==='function'?battMounts(e):null,m=M&&M.find(p=>p.sock===i);battShot(e,m||S0,T);G.cd=BATT.cd}}
// the bridge console names the destroyer's gun
{const o=renderConsole;renderConsole=function(full){const r=o.apply(this,arguments);try{const B=W&&W.bridge,t=B&&B.f&&B.f.tok;if(B&&B.panel==='wpn'&&isDst(t)){const h=[...$('fcBody').querySelectorAll('.h3')].find(x=>x.textContent==='Main gun');if(h)h.textContent='Annihilator'}}catch(e){}return r}}
