// Walk around step 8c, the vault drone (the user, 8 Dec 2026): the rare vault holds a Builder drone as well as its unique gear. Its job is drawn at
// random when the vault opens ("One of these random per discovery"; rare vault only): a gate-phase scout, a shield warden, a Builder's key or a
// lance turret. Each is built on an ordinary drone (base), so everything that drone does still works: B.drone.k is the base and B.drone.vk the
// vault drone. Fable draws their looks (B.drone.vk tells the drawing which one it is). The numbers are untuned.
const MVD={kinds:['vphase','vward','vkey','vlance']};
BRD.drones.vphase={name:'GHOSTLIGHT',kind:'Builder scout drone',base:'scout',unique:1,col:[.75,.9,1],sub:'Z: phases through walls and doors to where you look; marks everyone it sees, through any wall',mul:{see:1.4,scoutT:2},phase:26};
BRD.drones.vward={name:'HALO',kind:'Builder ward drone',base:'shield',unique:1,col:[1,.85,.45],sub:'Z: a ward around you that soaks their fire',wardT:8,pool:140,wcd:16};
BRD.drones.vkey={name:'KEYSTONE',kind:'Builder key drone',base:'hacker',unique:1,col:[.6,1,.85],sub:'the first three locks or consoles you hack each run open at once; Z hacks from range',keys:3};
BRD.drones.vlance={name:'SPINDLE',kind:'Builder lance drone',base:'combat',unique:1,col:[1,.7,.35],sub:'a lance beam: slow, hard-hitting, rarely misses',mul:{dmg:5,rof:.4,see:1.3},set:{acc:.95}};
for(const k of MVD.kinds){const T=BRD.drones[k],B=BRD.drones[T.base];T.store=B.store;T.up=B.up;if(!BRD.drones.order.includes(k))BRD.drones.order.push(k)}
function vdIs(k){const T=BRD.drones[k];return!!(T&&T.base)}
// its numbers: the base drone's (with your upgrades), then the vault drone's own
{const o=bdDK;bdDK=function(k,u){const T=BRD.drones[k];if(!T||!T.base)return o.apply(this,arguments);const K=o(T.base,u);for(const n in T.mul||{})if(K[n]!==undefined)K[n]*=T.mul[n];Object.assign(K,T.set||{});
  for(const n of['name','kind','col','sub','phase','wardT','pool','wcd','keys'])if(T[n]!==undefined)K[n]=T[n];if(k==='vphase')K.xray=K.see;if(k==='vward')K.pool=T.pool;K.k=T.base;K.vk=k;return K}}
{const o=bdDKof;bdDKof=function(B){const D=B&&B.drone;if(D&&D.vk)return bdDK(D.vk,(bdFoot().dup||{})[D.vk]);return o.apply(this,arguments)}}
{const o=bdNew;bdNew=function(H){const B=o.apply(this,arguments);try{const F=bdFoot(),D=B.drone;if(D&&vdIs(D.k)){const vk=D.k,K=bdDK(vk,F.dup[vk]);D.k=BRD.drones[vk].base;D.vk=vk;D.free=D.k==='combat';D.keys=K.keys||0;D.pool=D.k==='medic'?K.pool:0}}catch(e){lrErr(e)}return B}}
// the black markets never sell the vault's things (they are one of a kind)
{const o=vdStock;vdStock=function(){const L=o.apply(this,arguments);return L.filter(x=>{const m=/^(w|a|d):(.+)$/.exec(x.key||'');if(!m)return true;const T=m[1]==='w'?BRD.wpn[m[2]]:m[1]==='a'?BRD.armorT[m[2]]:BRD.drones[m[2]];return!(T&&T.unique)})}}
// Z: the phase scout flies straight through walls to where you look; the warden raises its ward
{const o=bdDroneKey;bdDroneKey=function(H,c){const B=H&&H.bd,D=B&&B.drone;if(c==='KeyZ'&&D&&D.vk&&!B.down&&!D.offT&&!H.mirror){const K=bdDKof(B),t=W.t;
    if(D.vk==='vphase'){if(D.scout){D.scout=null;bdSnd('droneWhir');bdSay(B,`${K.name}: back to you`);return}
      const fx=Math.sin(H.yaw),fz=Math.cos(H.yaw);let p=null;for(let d=K.phase;d>=2;d-=.5){const x=H.x+fx*d,z=H.z+fz*d;if(lrFloorAt(H.Pl,x,z,H.y)){p={x,z};break}}
      if(!p){bdSay(B,`${K.name}: nowhere to go that way`);return}D.scout={x:p.x,z:p.z,until:t+K.scoutT,phase:1};bdSnd('droneWhir');bdSay(B,`${K.name}: phasing through, ${Math.round(Math.hypot(p.x-H.x,p.z-H.z))} m out`);return}
    if(D.vk==='vward'){if(B.ward&&t<B.ward.until){B.ward=null;B.wardCd=t+K.wcd*.5;bdSnd('droneWhir');bdSay(B,`${K.name}: ward down`);return}
      if(t<(B.wardCd||0)){bdSay(B,`${K.name}: recharging, ${Math.ceil(B.wardCd-t)} s`);return}
      B.ward={until:t+K.wardT,pool:K.pool,max:K.pool};B.wardCd=t+K.wardT+K.wcd;bdSnd('door',.4);bdSay(B,`${K.name}: the ward is up (${Math.round(K.wardT)} s)`);return}}
  return o.apply(this,arguments)}}
// the ward soaks what hits you until its pool runs dry
{const o=bdHurtMe;bdHurtMe=function(H,dmg){const B=H&&H.bd,W0=B&&B.ward;if(W0&&!B.down){if(W.t>=W0.until)B.ward=null;else{const a=Math.min(W0.pool,dmg);W0.pool-=a;dmg-=a;W0.hitT=W.t;if(W0.pool<=0){B.ward=null;bdSay(B,'The ward breaks')}if(dmg<=0){bdSnd('armor',.5);return}}}return o.call(this,H,dmg)}}
// the key: the first locks or consoles you hack each run open at once
{const o=bdHackStart;bdHackStart=function(H,what){const r=o.apply(this,arguments);try{const B=H&&H.bd,D=B&&B.drone;if(D&&D.vk==='vkey'&&!H.mirror&&!D.offT&&D.keys>0&&H.hack&&H.hack.what===what){D.keys--;const K=bdDKof(B);for(const d of H.hack.code.slice())bdHackKey(H,d);bdSay(B,`${K.name} turns the lock (${D.keys} left this run)`)}}catch(e){lrErr(e)}return r}}
// the lance drone's shots are a beam (Fable colours it; here it only marks them)
{const o=bdDroneTick;bdDroneTick=function(H,dt){const B=H&&H.bd,n=B&&B.fx?B.fx.length:0;const r=o.apply(this,arguments);try{const D=B&&B.drone;if(D&&D.vk==='vlance')for(let i=n;i<B.fx.length;i++)if(B.fx[i].src===D){B.fx[i].lance=1;B.fx[i].w=.03;B.fx[i].c=[1,.72,.35]}}catch(e){}return r}}
// the rare vault: the drone, its job drawn now
function vdPick(){return MVD.kinds[Math.floor(Math.random()*MVD.kinds.length)]}
{const o=huOpen;huOpen=function(H,h,how){const first=h&&h.kind==='rare'&&!h.vdGiven;const r=o.apply(this,arguments);try{if(first){const k=vdPick(),T=BRD.drones[k],F=bdFoot(),P=S.player;F.own.d[k]=1;h.vdGiven=pkeyOf(P);h.vd=k;const U=h.ug&&MHU_UG[h.ug];
    const msg=`The vault is open. Inside: ${U?U.name+', and ':''}a Builder drone, ${T.name} (${T.kind}): ${T.sub}. ${U?'Both are':'It is'} yours (your locker).`;bdSay(H.bd,msg);try{keyFeed(pkeyOf(P),'⌖ '+T.name+': a Builder drone, yours','good')}catch(e){}}}catch(e){lrErr(e)}return r}}
if(typeof PT_J!=='undefined'){PT_J.push(
  ['hu_rare','Ancient vault','At the sealed vault of the rare ship, the fragments in hand','F opens it: the unique gear and a Builder drone',()=>ptHuShip('rare',true)],
  ['vd_try','Ancient vault','The stealth exercise with a Builder drone (each jump draws one at random)','its job is on the drone panel',()=>{const F=bdFoot(),k=vdPick();F.own.d[k]=1;F.drone=k;return ptStl('depot',0)||''}])}
