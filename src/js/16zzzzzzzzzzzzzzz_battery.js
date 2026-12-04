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
const BATT={dmg:300,cd:7,range:2600,spd:900,n:{escort:2,frigate:3},side:{pirate:{carrier:3}}};
// (3 Dec 2026, the user: the Ravager's batteries "should be armed it's an exception ship") the Unbound's Ravager is a carrier token
// but carries three working main batteries, like a destroyer
// (3 Dec 2026, user: "Ravager weapons should not out range depots and stations") the Ravager's batteries reach 1,150 m, inside
// every station's guns (forward depot 1,200, depot 1,300, capital station and freeport 1,500)
BATT.ravR=1150;function battRng(e){return e&&sideNorm(e.side)==='pirate'&&e.tok&&e.tok.cls==='carrier'?BATT.ravR:BATT.range}
function battCnt(side,cls){const x=BATT.side[side];return(x&&x[cls])||BATT.n[cls]||0}
DST.gun.dmg=3000;DST.gun.cd=12;DST.maw.dmg=4500;DST.maw.cd=14;
CLASSES.frigate.desc='Capital ship: the line ship, built round the Annihilator, a charged siege cannon, with three main batteries.';
function battTarget(e,R){const T=e.lanceT,ok=x=>x&&(x.type==='station'?W.stationEnt===x&&hostile(e.side,x.fac):x.type==='works'?W.works.includes(x)&&hostile(e.side,x.fac):x.type==='outpost'?W.outpostEnt===x&&!x.o.breached&&x.o.owner&&hostile(e.side,x.o.owner):x.role==='frigate'&&x.alive&&W.ents.includes(x)&&hostE(e.side,x));
  if(ok(T)&&d3(T,e)<R)return T;let best=null,bd=R;for(const o of W.ents)if(o.role==='frigate'&&o!==e&&ok(o)){const d=d3(o,e);if(d<bd){bd=d;best=o}}if(best)return best;
  const SE=W.stationEnt;if(ok(SE)&&d3(SE,e)<R)return SE;const OE=W.outpostEnt;if(ok(OE)&&d3(OE,e)<R)return OE;return null}
function battShot(e,from,T){const lp=T.type==='ship'?leadPoint({x:from.x,y:from.y,z:from.z,vx:0,vy:0,vz:0},T,BATT.spd):T;let dx=lp.x-from.x,dy=lp.y-from.y,dz=lp.z-from.z;const l=hyp(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;
  W.shots.push(gfxShot(e,{x:from.x,y:from.y,z:from.z,vx:dx*BATT.spd,vy:dy*BATT.spd,vz:dz*BATT.spd,dmg:BATT.dmg,side:e.side,src:e,ttl:3.4,col:sideCol(e.side),sty:'capital',cap:true,mg:1}));
  if(!MUTE){fxSpark(from,'#ffe2b0',4);const v=vAt(e);if(v>.05)SFX.kinetic(Math.min(1,v*1.2))}}
function battTick(e,dt){const t=e.tok,n=t?battCnt(e.side,t.cls):0;if(!n||jamDark(e))return;const C=t&&fOwn(t)?fctl(t):null;if(C&&C.lanceMode==='hold')return;
  if(!e.batt||e.batt.length!==n)e.batt=Array.from({length:n},(_,i)=>({cd:BATT.cd*i/n+rnd(.3)}));
  for(let i=0;i<n;i++){const b=e.batt[i];b.cd-=dt;if(b.cd>0)continue;const st=battState(t,i);if(!st){b.cd=1;continue}const T=battTarget(e,battRng(e));if(!T){b.cd=.5;continue}
    const tp=e.turrets&&e.turrets.length?e.turrets[i%e.turrets.length]:null;let from=e;if(tp&&tp.p){qRot(e.q,0,0,1,_f);qRot(e.q,1,0,0,_r);qRot(e.q,0,1,0,_u);const r=e.st.radius,p=tp.p;from={x:e.x+(_r.x*p[0]+_u.x*p[1]+_f.x*p[2])*r,y:e.y+(_r.y*p[0]+_u.y*p[1]+_f.y*p[2])*r,z:e.z+(_r.z*p[0]+_u.z*p[1]+_f.z*p[2])*r}}
    {const M=typeof battMounts==='function'?battMounts(e):null;if(M&&M[i])from=M[i]}
    battShot(e,from,T);b.cd=BATT.cd/st}}
{const o=frigateThink;frigateThink=function(e,dt){const r=o.apply(this,arguments);try{if(!NET.cl&&e.alive&&e.role==='frigate'&&e.tok&&S.frigates.includes(e.tok)&&!e.tok.dummy)battTick(e,dt)}catch(err){if(!battTick.err++)console.error(err)}return r}}
battTick.err=0;
// the corvette's Weapons Bay: a main battery
CVM.opt.weapons.push(['mbc','Main battery']);
{const o=cvGun;cvGun=function(e,i,S0,G,dt){const k=cvOpt(e.isPlayer?S.player:e,i,'weapons');if(k!=='mbc')return o.apply(this,arguments);G.cd-=dt;if(G.cd>0)return;
  const T=battTarget(e,battRng(e));if(!T){G.cd=.5;return}const M=typeof battMounts==='function'?battMounts(e):null,m=M&&M.find(p=>p.sock===i);battShot(e,m||S0,T);G.cd=BATT.cd}}
// the bridge console names the destroyer's gun
{const o=renderConsole;renderConsole=function(full){const r=o.apply(this,arguments);try{const B=W&&W.bridge,t=B&&B.f&&B.f.tok;if(B&&B.panel==='wpn'&&isDst(t)){const h=[...$('fcBody').querySelectorAll('.h3')].find(x=>x.textContent==='Main gun');if(h)h.textContent='Annihilator'}}catch(e){}return r}}
// ---- stations' main batteries (user, 2 Dec 2026: "Depots and stations can build weapons platforms, they should include main
// batteries as well"): one per Defence platform level on a depot, capital station or player base (up to three), two on a
// player station with its Defence platform. The same gun as a ship's (300 a hit, 7 s, 2.6 km, firing in turn), at hostile
// capital ships only; silent while the station is offline, or while its works are starved (as its platform turrets are).
function stBattN(SE){const R=SE&&SE.rec;if(!R||SE.fac==='brood'||SE.kind==='hive')return 0;let n=0;try{n=(devOf(R).def||0)}catch(e){}if(typeof hasB==='function'&&hasB(R,'defence'))n=Math.max(n,2);return Math.min(3,n)}
function stBattTick(dt){const SE=W.stationEnt;if(!SE||SE.offline)return;const n=stBattN(SE);if(!n){SE.batt=null;return}
  if(SE.rec&&typeof starving==='function'&&starving(SE.rec))return;
  if(!SE.batt||SE.batt.length!==n)SE.batt=Array.from({length:n},(_,i)=>({cd:BATT.cd*i/n+rnd(.3)}));
  for(let i=0;i<n;i++){const b=SE.batt[i];b.cd-=dt;if(b.cd>0)continue;const sst=battState(SE.rec,i);if(!sst){b.cd=1;continue}let T=null,bd=BATT.range;for(const o of W.ents)if(o.role==='frigate'&&o.alive&&hostE(SE.fac,o)){const d=d3(o,SE);if(d<bd){bd=d;T=o}}
    if(!T){b.cd=.5;continue}const M=typeof stBattMounts==='function'?stBattMounts(SE):null;battShot(SE,M&&M[i]?M[i]:SE,T);b.cd=BATT.cd/sst}}
{const o=worldUpdate;worldUpdate=function(dt){const r=o.apply(this,arguments);try{if(!NET.cl&&W)stBattTick(dt||1/30)}catch(err){if(!stBattTick.err++)console.error(err)}return r}}
stBattTick.err=0;
// ---- main batteries as sub-targets (user, 2 Dec 2026: "These should also be a subtarget type for fighters and small craft"):
// each battery its own target once the shield is down, like a point-defence turret (900 on a ship, 1,200 on a station); below
// half it fires at half rate, at zero it is silent until repaired. Destroyers join the sub-target system for it (point defence,
// engines, shield generator and batteries; they have no launch bay; the Brood Gullet has no shield generator).
SUBT.cap.batt=900;SUBT.st.batt=1200;SUBT.nm.batt='Main battery';SUBT.bnm.batt='Spine cannon';SUBT.hit.batt=1.1;
function stBattNRec(R){if(!R||R.owner==='brood'||R.kind==='hive')return 0;let n=0;try{n=devOf(R).def||0}catch(e){}if(typeof hasB==='function'&&hasB(R,'defence'))n=Math.max(n,2);return Math.min(3,n)}
function battN(rec){return!rec?0:subCapOf(rec)?battCnt(rec.side,rec.cls):stBattNRec(rec)}
function battState(rec,i){if(!rec||!rec.sub||!rec.sub.batt)return 1;const v=Array.isArray(rec.sub.batt)?rec.sub.batt[i]:rec.sub.batt;if(v===undefined)return 1;const mx=subMax(rec,'batt');return v<=0?0:v<mx*.5?.5:1}
{const o=subIsCap;subIsCap=function(t){return o.apply(this,arguments)||(!!t&&isDst(t)&&!t.dummy)}}
{const o=subKeys;subKeys=function(rec){let K=o.apply(this,arguments);if(subCapOf(rec)&&isDst(rec))K=rec.side==='brood'?['pd','eng']:['pd','eng','shd'];if(battN(rec)>0&&!K.includes('batt'))K=[...K,'batt'];return K}}
function battArr(rec){if(rec.sub&&battN(rec)>0&&!Array.isArray(rec.sub.batt)){const mx=subMax(rec,'batt'),v=rec.sub.batt;rec.sub.batt=Array.from({length:battN(rec)},()=>v===undefined?mx:v)}}
{const o=subInit;subInit=function(rec){const r=o.apply(this,arguments);battArr(rec);return r}}
{const o=subDamage;subDamage=function(E,s){const rec=subRecOf(E);if(rec&&s&&s.k==='batt'){subInit(rec);battArr(rec)}return o.apply(this,arguments)}}
{const o=subName;subName=function(rec,k,i){if(k==='batt'){const br=subCapOf(rec)?rec.side==='brood':rec.owner==='brood';return`${(br?SUBT.bnm:SUBT.nm).batt} ${(i||0)+1}`}return o.apply(this,arguments)}}
// where each battery sits on the model (the design's mounts when it gives them, else the ship's turret positions)
{const o=subLocal;subLocal=function(E){const a=o.apply(this,arguments);try{const rec=subRecOf(E),n=battN(rec);if(n&&!a.some(s=>s.k==='batt')){
    const L=E.type==='station'?(typeof stBattMountsLocal==='function'?stBattMountsLocal(E):null):(typeof battMountsLocal==='function'?battMountsLocal(E):null);
    for(let i=0;i<n;i++){let p=L&&L[i];if(!p){if(E.type==='station'){const T=(E.turrets||[]).filter(t=>t.mod);p=T.length?T[i%T.length].p.slice():[0,0,0]}else{const tu=E.turrets&&E.turrets[i%Math.max(1,E.turrets.length)];p=tu&&tu.p?tu.p.map(x=>x*E.st.radius):[0,0,0]}}
      a.push({k:'batt',i,p,r:Math.max(14,(E.st&&E.st.radius||100)*.15)*SUBT.hit.batt})}}}catch(e){}return a}}
// the panel counts batteries like turrets
{const o=subPanel;subPanel=function(T){let h=o.apply(this,arguments);try{const rec=subRecOf(T),n=battN(rec);if(n&&h){let up=0;for(let i=0;i<n;i++)if(battState(rec,i)>0)up++;const nm=subName(rec,'batt',0).replace(/ 1$/,'');const re=new RegExp(nm.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+' (out|\\d+%)');h=h.replace(re,`${nm}s ${up}/${n}`)}}catch(e){}return h}}
// ---- the Annihilator is a spinal gun (user, 2 Dec 2026: "Escorts should be faster and more maneuverable (slightly) than destroyers
// it should be hard to line up the annihilator cannon on one"): it starts its charge only with the target inside ANNI.cone of the
// bow, and fires straight along the bow when the charge ends (no free aim, no lead): the destroyer must swing its whole hull
// (turn .32 against an escort's .62). Live, an escort that finds a destroyer's bow on it while it charges jinks out of the line.
const ANNI={cone:.97,jink:.9};
{const o=mgTick;mgTick=function(e,G,dt,manual,C){const t=e.tok;if(!(t&&isDst(t))||e.side==='brood'||manual)return o.apply(this,arguments);
  const m=e.mg;const T=e.lanceT;
  // before a charge starts, hold it until the bow is on the target
  if(m&&m.ch<=0&&m.cd<=0&&T){qRot(e.q,0,0,1,_f);const dx=T.x-e.x,dy=T.y-e.y,dz=T.z-e.z,l=hyp(dx,dy,dz)||1;if((dx*_f.x+dy*_f.y+dz*_f.z)/l<ANNI.cone)return}
  return o.apply(this,arguments)}}
{const o=mgShot;mgShot=function(e,G,T){const t=e.tok;if(t&&isDst(t)&&e.side!=='brood'){qRot(e.q,0,0,1,_f);const n=mgNose(e),R=2600;return o.call(this,e,G,{x:n.x+_f.x*R,y:n.y+_f.y*R,z:n.z+_f.z*R})}return o.apply(this,arguments)}}
// escorts dodge a charging bow
function escJink(e,dt){const t=e.tok;if(!t||!isEsc(t)||!e.alive)return;for(const d of W.ents){if(d.role!=='frigate'||!d.alive||!d.tok||!isDst(d.tok)||!d.mg||!(d.mg.ch>0)||!hostE(e.side,d))continue;
    qRot(d.q,0,0,1,_f);const dx=e.x-d.x,dy=e.y-d.y,dz=e.z-d.z,l=hyp(dx,dy,dz)||1;if(l>DST.range+400||(dx*_f.x+dy*_f.y+dz*_f.z)/l<.9)continue;
    // sideways, away from the line of the bow
    let px=dx/l-_f.x,py=dy/l-_f.y,pz=dz/l-_f.z;const pl=hyp(px,py,pz);if(pl<1e-3){px=_f.y;py=-_f.x;pz=0}else{px/=pl;py/=pl;pz/=pl}
    const a=(e.st.speed||300)*ANNI.jink*dt;e.vx+=px*a;e.vy+=py*a;e.vz+=pz*a;e.thrusting=true;return}}
{const o=frigateThink;frigateThink=function(e,dt){const r=o.apply(this,arguments);try{if(!NET.cl&&e.tok&&!fOwn(e.tok))escJink(e,dt)}catch(err){}return r}}
// ---- faction traits on capital ships (user, 2 Dec 2026): a power's capitals carry its trait as its fighters do. Shields already
// came from shipStats (trait and the faction's shield tech); now the hull does too (Halcyon -12%, Varkesh +12%), the destroyer's
// shield (a fixed 2,000 before) follows the trait and tech the same way, and the capitals' weapons (main batteries, the
// Annihilator, torpedoes) carry the damage trait (Ostrova +12%). Live, Halcyon's escort beat Varkesh's 87% of the time with its
// shield bonus and no hull penalty; this puts both sides of every trait on every capital.
function capTrait(side,k){const f=FACTIONS[sideNorm(side)];return(f&&f.trait&&f.trait[k])||1}
{const o=capHullMax;capHullMax=function(t){return o.apply(this,arguments)*(t?capTrait(t.side,'hull'):1)}}
{const o=spawnFrigate;spawnFrigate=function(t,arrive){const e=o.apply(this,arguments);try{if(e&&isDst(t)&&t.side!=='brood'){const f=sideNorm(t.side),tier=e.tier||factionTier(f);
    const k=shipStatsBase(f,'frigate',tier).sCap/shipStatsBase('neutral','frigate',1).sCap,sc=DST.shield*k,was=e.st.sCap||1;e.st={...e.st,sCap:sc};e.shield=Math.min(sc,(e.shield||0)*sc/was)}}catch(err){}return e}}
function capDmgScale(e,fn,args){const n0=W.shots.length,m0=W.missiles?W.missiles.length:0;const r=fn.apply(null,args);const k=capTrait(e.side,'dmg');
  if(k!==1){for(let i=n0;i<W.shots.length;i++)if(W.shots[i].src===e&&W.shots[i].dmg)W.shots[i].dmg*=k;if(W.missiles)for(let i=m0;i<W.missiles.length;i++){const m=W.missiles[i];if(m&&(m.src===e||m.owner===e)&&m.dmg)m.dmg*=k}}return r}
{const o=battShot;battShot=function(e){return e&&e.role==='frigate'?capDmgScale(e,o,arguments):o.apply(this,arguments)}}
{const o=mgShot;mgShot=function(e){return e&&e.role==='frigate'?capDmgScale(e,o,arguments):o.apply(this,arguments)}}
{const o=fireLance;fireLance=function(e){return e&&e.role==='frigate'?capDmgScale(e,o,arguments):o.apply(this,arguments)}}
// ---- (user, 2 Dec 2026: "allow shields to stay up while an annihilator cannon is firing it was good lore but terrible for balance")
// the Annihilator's charge no longer drops the destroyer's shield: whatever the gun does, the shield is left as it was (it regenerates
// and takes hits as usual). The Brood Gullet has no shield either way.
{const o=mgTick;mgTick=function(e){const sh=e.shield,br=e.side==='brood';const r=o.apply(this,arguments);if(!br&&e.tok&&isDst(e.tok))e.shield=sh;return r}}
// (3 Dec 2026, user: "Corvette main battery module limit 1") one main battery per corvette: a second Weapons Bay can't take it,
// and on an older fit with two only the first counts (the other falls back to the bay's default gun)
{const o=cvOpt;cvOpt=function(x,i,k){const v=o.apply(this,arguments);if(v!=='mbc'||k!=='weapons')return v;let F=null;try{F=cvFit(x&&x.cvm)}catch(e){}
  if(F)for(let j=0;j<i;j++)if(F[j]==='weapons'&&o.call(this,x,j,'weapons')==='mbc')return CVM.opt.weapons[0][0];return v}}
{const o=dockAction;dockAction=function(act,arg){if(act==='cvopt'&&S&&S.player){const P=S.player,[a,v]=String(arg).split(':'),i=+a;
  if(v==='mbc'){let F=null;try{F=cvFit(P.cvm)}catch(e){}if(F&&F.some((k,j)=>j!==i&&k==='weapons'&&cvOpt(P,j,'weapons')==='mbc')){dockErr='One main battery per corvette: another Weapons Bay already carries it.';return}}}
  return o.apply(this,arguments)}}
