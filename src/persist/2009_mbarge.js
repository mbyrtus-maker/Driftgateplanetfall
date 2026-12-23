//@src persist/2009_mbarge.js
// ============================================================ the Mining barge at work (Matt, 23 Dec 2026; persistent galaxy only)
// Matt: "Mining barge allows miners to drop off ore and the mining barge has 2 sets of drones. 1 set of drones also mines ... the
// other set of drones hauls the ore back to the nearest friendly depot or station (will jump 1 system if needed) ... It can also
// fabricate alloy plate and conduit." / "Mining barges will need external landing pads and a transfer screen."
// The agreed numbers are in PLANETFALL_DESIGN.md, "Economy ships in the game: the Mining barge".
//  - Two pads: a ship up to a Heavy Miner or Medium Hauler lands on one (F within 300 m), rides with the barge, and moves goods on
//    the Transfer screen. The owner's company moves them free; anyone else may sell ore there, at MB.pct of the local price,
//    paid from the owner's credits. The owner and their company's Officers and up set it all on the Barge tab (key 9).
//  - 4 mining drones cut rock (0.40 t a second together) into the hold; 4 unarmed cargo drones (40 t each) fly ore, plate and
//    conduit to the nearest base: your company's into its store, anyone else's friendly to you sold at its market. This system, or one jump, never
//    further. Each is a real ship (S.mbRuns while it flies): it can be shot, jammed and hooked. If the barge leaves, a cargo
//    drone finishes its delivery and waits at that base until the barge is near again.
//  - The refinery: a plate line and a conduit line, each one unit every 6 s from 3 Ferrite or 3 Cuprite in the hold.
//  - Mining drones and pads work below 30 m/s.
//  - Crews can be hired for one (it works the rocks near its base), your crews' and base miners unload on a company barge that is
//    nearer than home, the overseer runs them, and a power's core station builds one from its warehouse as one of its miners.
// All of its drones are drones from its bay (12: 4 guards, 4 mining, 4 cargo), refilled at docks as any drone bay.
const MB={slow:30,settle:20,padR:300,padN:2,pct:.8,rng:3000,rate:.1,hop:6,load:40,least:8,wait:90,line:6,xfer:20,hopT:70,park:260,ovK:4,want:200,crew:18,
  dr:{m:{hull:70,shield:60,spd:140},c:{hull:160,shield:80,spd:150}},pads:new Set(['dredger','freighter'])};
const MBG={view:null,on:false,tab:'xfer',t:0,err:0,pin:null};
function mbErr(e){if(MBG.err++<5)console.error(e)}
const MB_ORE=k=>ORES.includes(k),MB_REF=new Set(['plate','wire']);
CREW_HULLS.push('mbarge');DEP.mine.mbarge=MB.crew;MR_W.mbarge=1;CLASSES.mbarge.drones=12;

// ---- the two kinds of drone, each with its faction's model
for(const t of['m','c']){const D=MB.dr[t],cls=t==='m'?'mdrone':'cdrone',K=ECX.k.mbarge;
  CLASSES[cls]={...CLASSES.drone,name:t==='m'?'Mining drone':'Cargo drone',hull:D.hull/2,shield:D.shield/(172*SHK.k),speed:D.spd/(285*SPEED_K),cargo:t==='c'?MB.load:MB.hop,radius:t==='c'?14:9,rack:0,drones:0,desc:''};
  for(const f in K.mdl){FACTIONS[f].hulls[cls]=CLASSES[cls].name;if(FAC_MDL[f])FAC_MDL[f][cls]='dz_'+K.mdl[f]+'~'+t}
  FH.mdl[cls]='dz_'+K.mdl.freehold+'~'+t;PIRATE.hulls[cls]=CLASSES[cls].name;FAC_MDL.pirate[cls]='dz_'+K.mdl.freehold+'~'+t;CZ_CLS.add(cls);if(HULL_COST.drone)HULL_COST[cls]=HULL_COST.drone}
function mbDrone(e,t,home,kit){const cls=t==='m'?'mdrone':'cdrone',side=e.rp?(S.pilots[e.rp]||{}).sworn||'neutral':e.isPlayer?'player':e.side,d=makeNPC(t==='m'?'drone':'crew',side,cls,1,kit,home),K=ecIdx(e),q=K&&K.p.find(p=>p.n===t+'0');
  d.side=side;d.fac=e.isPlayer?S.player.faction:e.fac;d.st=shipStats(null,cls,1);if(q)d.st.radius=q.s*ECX.k.mbarge.R;d.hull=d.st.hull;d.shield=d.st.sCap;d.wpn='laser';d.mom=e;d.cargo={};d.mineAcc=0;return d}
// where drone number i of a kind leaves the hull
function mbBay(e,t,i,o){const X=ecIdx(e),p=X&&X.p.find(q=>q.n===t+i);return ecPt(e,p?p.to||p.v:[0,.4,0],o)}

// ---- one barge, whoever flies it: a pilot, a hired crew, or a power's core station
function mbIs(e){return!!e&&e.type==='ship'&&e.cls==='mbarge'&&e.alive}
function mbP(e){return e.isPlayer?S.player:e.rp?S.pilots[e.rp]:null}
function mbPid(e){if(e.isPlayer)return NET.on?NET.me:'me';if(e.rp)return e.rp;if(e.crewR!=null){const R=S.stations[e.crewR];return R?R.pid||'me':null}const st=e.mrKey&&mrSite(e.mrKey);return st&&st.owner==='player'&&st.R?st.R.pid||'me':null}
function mbKeyE(e){return e.isPlayer||e.rp?'p:'+mbPid(e):e.crewId!=null?'c:'+e.crewR+':'+e.crewId:e.mrKey?'m:'+e.mrKey+':'+e.mrId:null}
function mbHold(e){const P=mbP(e);return P?P.cargo:e.cargo}
function mbBayOf(e){const P=mbP(e);return P?(P.bay=P.bay||{}):e.crewId!=null?null:e.load}
function mbDef(auto){return{mOn:1,ore:'',cg:'sys',haul:'all',pl:0,co:0,buy:1,pct:80,auto:auto?1:0}}
function mbCrewOf(e){const R=e.crewR!=null&&S.stations[e.crewR];return R?(R.crew||[]).find(c=>c.id===e.crewId):null}
function mbSet(e){const P=mbP(e);if(P)return mbOfP(P);const c=mbCrewOf(e);if(c)return c.mb||(c.mb={...mbDef(1),buy:0});return e.mbS||(e.mbS={...mbDef(1),buy:0})}
function mbOfP(P){const M=P.mb||(P.mb=mbDef(0));if(!M.r)M.r={m:0,c:0};return M}
function mbRackOf(e){const P=mbP(e);return P?mbOfP(P).r:e.mbR||(e.mbR={m:4,c:4})}
function mbSpd(e){return hyp(e.vx,e.vy,e.vz)}
function mbRoom(e){return(e.st.cargo||500)-invMass(mbHold(e))}
function mbRuns(){return S.mbRuns=S.mbRuns||[]}
function mbRunsOf(k){return mbRuns().filter(r=>r.o===k)}
function mbMinersOf(e){return W.ents.filter(d=>d.mbm&&d.alive&&d.mom===e)}
// a company: the pilot who owns it and its members
function mbCo(pid){return pid==null?null:cmMemberOf(pid)||String(pid)}
function mbSame(a,b){return a!=null&&b!=null&&(String(a)===String(b)||mbCo(a)===mbCo(b))}
function mbCtl(e,pid){const o=mbPid(e);if(o==null)return false;if(String(o)===String(pid))return true;return mbSame(o,pid)&&cmRankIn(mbCo(o),pid)>=3}

// ---- the bay: which of its drones are racked for what
function mbFill(P,key,g){if(P.cls!=='mbarge'){if(P.mb)P.mb.r={m:0,c:0};return}const r=mbOfP(P).r,B=(P.bay&&P.bay.drone)||0,m=g&&g.m||0,c=mbRunsOf(key).length;r.m=clamp(r.m,0,Math.max(0,4-m));r.c=clamp(r.c,0,Math.max(0,4-c));
  if(r.m+r.c>B){r.c=Math.max(0,B-r.m);r.m=Math.min(r.m,B)}let f=B-r.m-r.c-Math.max(0,4-(g&&g.g||0));if(f>0){const a=Math.min(f,4-m-r.m);r.m+=a;f-=a;r.c+=Math.min(f,4-c-r.c)}}
function mbOut(P){const k=pkeyOf(P),e=W&&W.player,g={g:0,m:0};if(!P.docked&&e&&W.ents)for(const d of W.ents)if(d.alive&&d.role==='drone'&&d.mom===e){if(d.mbm)g.m++;else g.g++}g.c=mbRunsOf(k).length;return g}
{const o=drnNeed;drnNeed=function(P){const n=o.apply(this,arguments);if(!P||P.cls!=='mbarge')return n;const g=mbOut(P);return Math.max(0,n-g.g-g.m-g.c)}}
// only the guards launch as guards
function mbGuardOnly(P,key,fn){mbFill(P,key,null);const r=mbOfP(P).r,k=Math.min((P.bay&&P.bay.drone)||0,r.m+r.c);P.bay=P.bay||{};P.bay.drone=(P.bay.drone||0)-k;try{return fn()}finally{P.bay.drone=(P.bay.drone||0)+k}}
{const o=launchPlayerDrones;launchPlayerDrones=function(){const P=S&&S.player;if(!P||P.cls!=='mbarge'||NET.cl||P.docked)return o.apply(this,arguments);const g=mbOut(P);mbFill(P,pkeyOf(P),g);const r=P.mb.r,k=Math.min((P.bay&&P.bay.drone)||0,r.m+r.c);P.bay=P.bay||{};P.bay.drone=(P.bay.drone||0)-k;try{return o.apply(this,arguments)}finally{P.bay.drone=(P.bay.drone||0)+k}}}
{const o=spawnRP;spawnRP=function(pid){const P=S.pilots&&S.pilots[pid],a=arguments,t=this;if(!P||P.cls!=='mbarge'||!NET.host)return o.apply(t,a);if(MP.rp[pid])despawnRP(pid,true);return mbGuardOnly(P,'p:'+pid,()=>o.apply(t,a))}}
{const o=deployDrones;deployDrones=function(e){if(!e||e.cls!=='mbarge')return o.apply(this,arguments);const n=e.load.drone||0,g=Math.min(4,n),m=Math.min(4,n-g),c=Math.min(4,n-g-m);e.mbR={m,c};if(m+c)inv.take(e.load,'drone',m+c);try{return o.apply(this,arguments)}finally{if(m+c)inv.add(e.load,'drone',m+c)}}}
{const o=ecBayN;ecBayN=function(e){return e&&e.cls==='mbarge'?4:o.apply(this,arguments)}}
// which are drawn on their racks: those not flying (ecOut's own count is for guards)
{const o=ecOut;ecOut=function(e,t){if(e.cls!=='mbarge'||t==='g')return o.apply(this,arguments);let n=0;const c=t==='m'?'mdrone':'cdrone';for(const d of W.ents)if(d.cls===c&&d.alive&&d.mom===e)n++;return n}}

// ---- the mining drones
function mbLaunchM(e){const r=mbRackOf(e),B=mbBayOf(e),o={x:0,y:0,z:0};while(r.m>0){if(B&&!(B.drone>0)){r.m=0;break}const i=4-r.m;r.m--;if(B)inv.take(B,'drone',1);
    const d=mbDrone(e,'m',e.rp?'pbay:'+e.rp:e.isPlayer?'pbay':e.home,B?{drone:1}:{});d.mbm=1;mbBay(e,'m',i,o);d.x=o.x;d.y=o.y;d.z=o.z;qCopy(d.q,e.q);d.vx=e.vx;d.vy=e.vy;d.vz=e.vz;d.ai.orb=i/4*TAU;(e.drones=e.drones||[]).push(d);W.ents.push(d)}}
function mbUnloadD(d,e){const H=mbHold(e);let room=mbRoom(e);for(const k of Object.keys(d.cargo)){const m=mass(k),n=Math.min(d.cargo[k],Math.floor((room+1e-9)/m));if(n>0){inv.take(d.cargo,k,n);inv.add(H,k,n);room-=n*m;mbGot(e,k,n)}}return invMass(d.cargo)}
function mbGot(e,k,n){const P=mbP(e);if(P){const M=mbOfP(P);M.got=(M.got||0)+n}}
// home on its rack, its hopper in the hold (a dock, a jump or a recall racks them at once)
function mbRackM(d){const e=d.mom;if(e&&e.cls==='mbarge'){if(invMass(d.cargo)>0){mbUnloadD(d,e);const s=S.sectors[W.sid];if(s&&invMass(d.cargo)>0)toDebris(s,d.cargo);d.cargo={}}const B=mbBayOf(e);if(B)inv.addAll(B,d.load);d.load={};mbRackOf(e).m++}}
{const o=despawn;despawn=function(e){if(e&&e.mbm&&e.mom&&!NET.cl)try{mbRackM(e)}catch(x){mbErr(x)}return o.apply(this,arguments)}}
{const o=despawnRP;despawnRP=function(pid){const e=MP.rp[pid],w=e&&e.cls==='mbarge'&&worldOf(e);if(w)inW(w,()=>{for(const d of W.ents.slice())if(d.mbm&&d.mom===e&&d.alive)despawn(d)});return o.apply(this,arguments)}}
function mbPick(d,e,want,s){const taken=new Map();for(const x of mbMinersOf(e))if(x!==d&&x.ai.ast)taken.set(x.ai.ast,(taken.get(x.ai.ast)||0)+1);let b=null,bs=1e18;for(const a of s.ast){if(a.wpt||a.comet||a.rift||oreTotal(a)<=0||want&&!(a.ore[want]>0))continue;if(d3(a,e)>MB.rng)continue;const sc=d3(a,d)+(taken.get(a)||0)*1500;if(sc<bs){bs=sc;b=a}}return b}
function mbMineThink(d,dt){const e=d.mom,ai=d.ai,s=S.sectors[W.sid];if(!e||!e.alive||!W.ents.includes(e)||!s){d.role='leave';d.mom=null;return}if(jamDark(d))return;
  const Q=mbSet(e),want=Q.ore||null,home=e.st.radius*1.25+30,load=invMass(d.cargo);let bad=!Q.mOn||mbSpd(e)>MB.slow||jamDark(e);
  if(!bad)for(const o of W.ents)if(o.type==='ship'&&o.alive&&o.role!=='drone'&&hostE(d.side,o)&&d3(o,d)<900){bad=true;break}
  if(ai.ast&&(!s.ast.includes(ai.ast)||oreTotal(ai.ast)<=0||want&&!(ai.ast.ore[want]>0)))ai.ast=null;
  if(bad||load>=MB.hop-1e-6||ai.home){ai.home=1;if(d3(d,e)>home){steer(d,e.x,e.y,e.z,dt,true,1.2);faceTo(d,e,dt);d.thrusting=true;return}const left=load>0?mbUnloadD(d,e):0;
    if(bad||left>0){if(left<=0){despawn(d);e.drones=(e.drones||[]).filter(x=>x!==d)}else{const a=ai.orb+W.t*.2;steer(d,e.x+Math.cos(a)*home,e.y+50,e.z+Math.sin(a)*home,dt,true)}return}ai.home=0}
  if(!ai.ast||ai.t<=0){ai.t=3+rnd(1);ai.ast=mbPick(d,e,want,s)}const a=ai.ast;if(!a){ai.none=1;if(load>0)ai.home=1;const o=ai.orb+W.t*.2;steer(d,e.x+Math.cos(o)*home,e.y+50,e.z+Math.sin(o)*home,dt,true);return}ai.none=0;
  if(d3(d,a)>astR(a)+60){steer(d,a.x,a.y,a.z,dt,true);faceTo(d,a,dt);d.thrusting=true;return}brake(d,dt);
  if(faceTo(d,a,dt)<.4){d.mining=a;d.mineAcc+=MB.rate*(e.mbK||1)*dt;while(d.mineAcc>=1){d.mineAcc-=1;const k=want||mainOre(a);if(!k||!(a.ore[k]>0)||invMass(d.cargo)+mass(k)>MB.hop+1e-6)break;oreLift(a,k,d.cargo);if(oreTotal(a)<=0){removeAst(s,a);ai.ast=null;break}}}}
{const o=droneThink;droneThink=function(e,dt){if(e&&e.mbm){if(NET.cl)return;e.ai.t-=dt;e.mining=null;e.thrusting=false;const pid=e.mom&&e.mom.rp;return pid&&S.pilots[pid]?runAs(pid,()=>mbMineThink(e,dt)):mbMineThink(e,dt)}return o.apply(this,arguments)}}

// ---- the cargo drones: where they go, and each flight
function mbFriend(e,R){if(!R||R.hull<=0)return false;const pid=mbPid(e),P=mbP(e)||pid!=null&&lairOwner({pid});if(R.owner==='player')return mbSame(R.pid||'me',pid);if(!P)return false;return(R.owner==='neutral'||FAC_IDS.includes(R.owner))&&tradeOK(P,R.owner)}
function mbDest(e,sid){if(e.crewId!=null)return S.stations[e.crewR]?e.crewR:null;if(e.mrKey){const st=mrSite(e.mrKey);return st&&st.R?st.R.sid:null}
  const Q=mbSet(e),at=s=>{const L=Object.keys(S.stations).filter(id=>S.stations[id].sid===s&&mbFriend(e,S.stations[id]));return L.find(id=>S.stations[id].owner==='player')||L[0]||null};const h=at(sid);if(h||Q.cg!=='one')return h;const N=(NEIGH[sid]||[]).map(at).filter(Boolean);return N.find(id=>S.stations[id].owner==='player')||N[0]||null}
function mbWhat(e){const Q=mbSet(e),H=mbHold(e),o={},keep={};if(Q.haul!=='ref'){if(Q.pl)keep.fe=60;if(Q.co)keep.cu=60;}for(const k in H){const ore=MB_ORE(k);if(!(ore&&Q.haul!=='ref'||MB_REF.has(k)&&Q.haul!=='ore'))continue;const n=Math.floor(H[k]-(keep[k]||0));if(n>0)o[k]=n}return o}
function mbLoadUp(e){const Q=mbSet(e),r=mbRackOf(e),B=mbBayOf(e);if(Q.cg==='off'||r.c<=0||mbSpd(e)>MB.slow||jamDark(e)||e.inJump||(e.mbCg||0)>W.t)return;if(B&&!(B.drone>0)){r.c=0;return}
  const L=mbWhat(e),t=invMass(L);if(t<MB.load&&!(t>=MB.least&&W.t-(e.mbLast||-1e9)>MB.wait)){if(e.mbLast==null)e.mbLast=W.t;return}const base=mbDest(e,W.sid);e.mbNo=base?0:1;if(!base)return;
  const H=mbHold(e),load={};let room=MB.load;for(const k of Object.keys(L).sort((a,b)=>L[b]*mass(b)-L[a]*mass(a))){const n=Math.min(L[k],Math.floor(room/mass(k)));if(n>0){load[k]=inv.take(H,k,n);room-=n*mass(k)}if(room<1)break}
  const i=4-r.c;r.c--;if(B)inv.take(B,'drone',1);e.mbLast=W.t;e.mbCg=W.t+4;const x={id:S.nextId++,o:mbKeyE(e),pid:mbPid(e),side:e.side,base,sector:W.sid,next:S.T+MB.hopT,load,kit:B?{drone:1}:{},st:'go',live:false};mbRuns().push(x);mbrSpawn(x,e,i)}
function mbEntOf(k){for(const id in WORLDS)for(const e of WORLDS[id].ents)if(mbIs(e)&&mbKeyE(e)===k)return{e,w:WORLDS[id]};const p=LW&&LW.player;if(p&&mbIs(p)&&!S.player.docked&&mbKeyE(p)===k)return{e:p,w:LW};return null}
// where the barge is: its system, and whether it's docked; null when there is none any more
function mbAt(k){const F=mbEntOf(k);if(F)return{sid:F.w.sid,e:F.e};if(k.startsWith('p:')){const P=xPilotOfKey(k.slice(2));return P&&P.cls==='mbarge'?{sid:P.sector,dock:1,P}:null}return null}
function mbrSpawn(r,e,i){if(r.live||!W)return null;const A=e?{e}:mbAt(r.o),P=xPilotOfKey(r.pid),like=A&&A.e||{cls:'mbarge',st:{radius:90},side:r.side,fac:P&&r.pid!=null?P.faction:r.side};const d=mbDrone(like,'c','mbr:'+r.id,{});if(!like.type)d.mom=null;d.side=e&&!e.rp&&!e.isPlayer?e.side:P&&r.o[0]==='p'?(isMe(r.pid)&&!NET.host?'player':P.sworn||'neutral'):r.side;d.mbRun=r.id;d.cargo=r.load;r.load={};r.live=true;if(r.hull>0)d.hull=Math.min(d.st.hull,r.hull);
  const o={x:0,y:0,z:0},SE=W.stationEnt,gin=r.from&&(GATES[W.sid]||[]).find(g=>g.to===r.from);if(e){mbBay(e,'c',i||0,o);d.vx=e.vx;d.vy=e.vy;d.vz=e.vz;qCopy(d.q,e.q)}else if(gin){o.x=gin.x*.93;o.y=gin.y*.93;o.z=gin.z*.93}else if(SE){const v=rdir(.5);o.x=SE.x+v.x*300;o.y=SE.y+v.y*300;o.z=SE.z+v.z*300}d.x=o.x;d.y=o.y;d.z=o.z;W.ents.push(d);if(!e)cclPlace(d);return d}
{const o=cclShip;cclShip=function(e){return o.apply(this,arguments)||!!(CCL.on&&e&&e.mbRun)}}
function mbrDrop(r){const L=mbRuns(),i=L.indexOf(r);if(i>=0)L.splice(i,1)}
// delivered: your company's store takes it; any other base buys it at its market, and pays the pilot
function mbrGive(r,L){const R=S.stations[r.base];if(!R||R.hull<=0)return false;const t=invMass(L);if(!(t>0))return true;const own=r.o[0]==='m'?true:R.owner==='player';
  if(own){inv.addAll(storeOf(R)||R.stock,L);for(const k in L)delete L[k];if(r.pid!=null&&mbSame(r.pid,R.pid||'me'))mbTell(r,`Cargo drone: ${fmt(t)} t into ${R.name}'s store.`,t,0);return true}
  const O=xPilotOfKey(r.pid);if(!O||!tradeOK(O,R.owner))return false;const mk=mkStock(R),f=R.owner;let got=0;for(const k of Object.keys(L)){const pr=Math.max(1,Math.floor(price(mk,k)*.95)),n=Math.min(L[k],Math.floor(((S.econ.treasury[f]==null?1e9:S.econ.treasury[f])||0)/pr));if(n<=0)continue;inv.take(L,k,n);inv.add(mk,k,n);got+=payTo(O,f,n*pr)}
  if(got)mbTell(r,`Cargo drone: sold ${fmt(t-invMass(L))} t at ${R.name} for ${fmt(got)} cr.`,t,got);return true}
function mbTell(r,m,t,cr){const P=r.o[0]==='p'&&xPilotOfKey(r.pid);if(!P)return;const M=mbOfP(P);M.del=(M.del||0)+t;M.cr=(M.cr||0)+cr;if(!M.told||S.T-M.told>60||cr){M.told=S.T;keyFeed(r.pid,m,'good')}}
// its last leg: onto the rack (or, with no barge to go to, into the base it is at)
function mbrRack(r,A){const e=A.e;if(e){const B=mbBayOf(e);if(B)inv.addAll(B,r.kit);mbRackOf(e).c++;const H=mbHold(e);inv.addAll(H,r.load)}else{const P=A.P;inv.addAll(P.bay=P.bay||{},r.kit);mbOfP(P).r.c++;inv.addAll(P.cargo,r.load)}r.kit={};r.load={};mbrDrop(r)}
function mbrOrphan(r){const R=S.stations[r.base];const L={...r.load};inv.addAll(L,r.kit);const st=R&&(R.owner==='player'?R.stock:storeOf(R));if(st)inv.addAll(st,L);else toDebris(S.sectors[r.sector],L);r.load={};r.kit={};mbrDrop(r)}
function mbNear(A,r){if(!A)return false;const Q=A.e?mbSet(A.e):mbOfP(A.P),b=(S.stations[r.base]||{}).sid||r.sector;return A.sid===b||(NEIGH[b]||[]).includes(A.sid)&&(Q.cg==='one'||r.sector!==b)}
// in an open system: the drone flies itself
function mbrThink(d,dt){const r=mbRuns().find(x=>x.id===d.mbRun);if(!r){d.mbRun=null;d.role='leave';return}d.ai.t-=dt;d.life+=dt;d.mining=null;d.thrusting=false;if(jamDark(d))return;const A=mbAt(r.o);d.mom=A&&A.e&&W.ents.includes(A.e)?A.e:null;
  const bs=(S.stations[r.base]||{}).sid||r.sector;if(r.st==='go'&&!S.stations[r.base])r.st='back';const to=r.st==='go'?bs:mbNear(A,r)?A.sid:bs;
  if(to!==W.sid){const p=trPath(W.sid,to),g=p&&W.ents.find(x=>x.type==='gate'&&x.to===p[1]);if(!g){r.at=1;despawn(d);return}r.hop=p[1];npcGateJump(d,g,dt,.9);return}
  const SE=W.stationEnt;
  if(r.st!=='go'&&A&&A.e&&d.mom){const e=A.e,R=e.st.radius*1.25+45;if(d3(d,e)>R){steer(d,e.x,e.y,e.z,dt,true,1.1);faceTo(d,e,dt);d.thrusting=true;return}inv.addAll(r.load,d.cargo);d.cargo={};mbrRack(r,A);d.mbRun=null;d.role='leave';d.load={};despawn(d);return}
  if(!SE){r.at=1;despawn(d);return}const q=steer(d,SE.x,SE.y,SE.z,dt,true);faceTo(d,SE,dt);d.thrusting=true;if(q>140)return;
  if(r.st==='go'){if(d.ai.dk==null){d.ai.dk=3;return}d.ai.dk-=dt;if(d.ai.dk>0)return;mbrGive(r,d.cargo);r.st='back';d.ai.dk=null;return}
  // back at the base with the barge docked here, or gone too far: aboard, or it waits
  r.hull=d.hull;r.at=1;despawn(d)}
{const o=npcThink;npcThink=function(e,dt){if(e&&e.mbRun){if(!NET.cl)mbrThink(e,dt);return}return o.apply(this,arguments)}}
{const o=returnHome;returnHome=function(e){if(e&&e.mbRun){const r=mbRuns().find(x=>x.id===e.mbRun);e.load={};if(r){inv.addAll(r.load,e.cargo);e.cargo={};r.live=false;r.hull=e.hull;
      if(e.gj&&r.hop){r.from=W.sid;r.sector=r.hop;r.hop=null;r.next=S.T+MB.hopT;if(WORLDS[r.sector])inW(WORLDS[r.sector],()=>mbrSpawn(r))}
      else if(r.at){r.at=0;mbrBase(r)}
      else if(r.o[0]!=='p'){mbrGive(r,r.load);const m=r.o[0]==='m'&&mrEntry(r.o.slice(2,r.o.lastIndexOf(':')),r.o.slice(r.o.lastIndexOf(':')+1));if(m){inv.addAll(m.load,r.kit);r.kit={}}mbrOrphan(r)}
      else r.next=S.T+MB.hopT}return}return o.apply(this,arguments)}}
// at its base with nothing left to fly: aboard a barge docked there, given up if there is no barge, else waiting
function mbrBase(r){const A=mbAt(r.o);if(r.st==='go'){mbrGive(r,r.load);r.st='back'}if(!A){mbrOrphan(r);return}if(A.dock&&A.sid===r.sector){mbrRack(r,A);return}r.st='wait';r.from=null}
{const o=holderIn;holderIn=function(st,path){if(typeof path==='string'&&path.startsWith('mbr:')){const r=(st.mbRuns||[]).find(x=>String(x.id)===path.slice(4));return r?(r.load=r.load||{}):(st.econ.stock.neutral||(st.player.vault=st.player.vault||{}))}return o.apply(this,arguments)}}
{const o=killShip;killShip=function(e){if(e&&e.mbRun&&!NET.cl){const r=mbRuns().find(x=>x.id===e.mbRun);if(r){inv.addAll(e.load,r.kit);r.kit={};mbrDrop(r);if(r.o[0]==='p')keyFeed(r.pid,`✕ One of your cargo drones was destroyed in ${DEF[W.sid].name}${invMass(e.cargo)>0?` with ${fmt(invMass(e.cargo))} t aboard`:''}.`,'bad')}e.mbRun=null}
  if(e&&e.mbm&&e.mom&&!NET.cl)e.mom=null;return o.apply(this,arguments)}}
{const o=openWorld;openWorld=function(sid){const w=o.apply(this,arguments);try{if(!NET.cl&&S)inW(w,()=>{for(const r of mbRuns().slice())if(r.sector===sid&&r.st!=='wait'){r.live=false;mbrSpawn(r)}})}catch(e){mbErr(e)}return w}}
{LEDGER_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const L=r.L['Your ship, hold, vault'];for(const x of S.mbRuns||[])for(const q of[x.load,x.kit]){const v=invVec(q||{});for(const e of RAWS){L[e]+=v[e];r.tot[e]+=v[e]}}}catch(e){}return r},'2009_mbarge');}
{const o=shipLabel;shipLabel=function(e){if(e&&(e.cls==='cdrone'||e.cls==='mdrone'))return CLASSES[e.cls].name;return o.apply(this,arguments)}}
{const o=hullName;hullName=function(side,cls){return cls==='cdrone'||cls==='mdrone'?CLASSES[cls].name:o.apply(this,arguments)}}
// out of view, and those that wait
function mbrTick(){for(const r of mbRuns().slice()){if(r.live){let on=false;for(const k in WORLDS)if(WORLDS[k].ents.some(e=>e.mbRun===r.id&&e.alive)){on=true;break}if(on)continue;r.live=false}
    if(r.o[0]!=='p'&&!mbAt(r.o)){mbrOrphan(r);continue}const A=mbAt(r.o),bs=(S.stations[r.base]||{}).sid||r.sector;
    if(r.st==='wait'){if(!A){mbrOrphan(r);continue}if(A.dock&&A.sid===r.sector){mbrRack(r,A);continue}if(mbNear(A,r)&&(A.sid===bs||A.e&&mbSet(A.e).cg==='one')){r.st='back';r.from=null;r.next=S.T+MB.hopT;if(WORLDS[r.sector])inW(WORLDS[r.sector],()=>mbrSpawn(r))}continue}
    if(WORLDS[r.sector]){inW(WORLDS[r.sector],()=>mbrSpawn(r));continue}if(S.T<r.next)continue;const to=r.st==='go'?bs:mbNear(A,r)?A.sid:bs;if(to===r.sector){mbrBase(r);continue}
    const p=trPath(r.sector,to);if(!p||!p[1]){mbrBase(r);continue}r.from=r.sector;r.sector=p[1];r.next=S.T+MB.hopT;if(WORLDS[r.sector])inW(WORLDS[r.sector],()=>mbrSpawn(r))}}
{TICK_H.on(null,o=>function(){const x=o.apply(this,arguments);try{if(!NET.cl&&S&&!S.unb&&!S.training){mbrTick();for(const P of allPilots()){if(P&&P.bay)for(const k in P.bay)if(MB_ORE(k)){inv.add(P.cargo,k,P.bay[k]);delete P.bay[k]}if(P&&P.mb&&(P.cls!=='mbarge'||P.docked))mbFill(P,'p:'+pkeyOf(P),null)}}}catch(e){mbErr(e)}return x},'2009_mbarge');}

// ---- the refinery, and each barge's own work every frame
function mbRefine(e,dt){const Q=mbSet(e),H=mbHold(e),T=e.mbT||(e.mbT=[0,0]);if(Q.auto){const st=mbAutoStore(e);Q.pl=st&&(st.plate||0)<MB.want?1:0;Q.co=st&&(st.wire||0)<MB.want?1:0}if(jamDark(e))return;
  [['pl','fe','plate'],['co','cu','wire']].forEach(([k,a,b],i)=>{if(!Q[k]||(H[a]||0)<3){T[i]=0;return}T[i]+=dt;while(T[i]>=MB.line&&(H[a]||0)>=3){T[i]-=MB.line;inv.take(H,a,3);inv.add(H,b,1)}})}
function mbAutoStore(e){if(e.crewR!=null){const R=S.stations[e.crewR];return R&&R.stock}const st=e.mrKey&&mrSite(e.mrKey);return st&&st.R?storeOf(st.R):null}
function mbTickE(e,dt){if(e.inJump)return;const Q=mbSet(e),P=mbP(e);if(P){e.mbF=(e.mbF||0)-dt;if(e.mbF<=0){e.mbF=1;const g={g:0,m:0};for(const d of W.ents)if(d.alive&&d.role==='drone'&&d.mom===e){if(d.mbm)g.m++;else g.g++}mbFill(P,mbKeyE(e),g)}}
  if(Q.mOn&&mbSpd(e)<MB.slow&&!jamDark(e)&&W.t-(e.lastHit||-99)>6&&(e.mbMt||0)<W.t){e.mbMt=W.t+5;const s=S.sectors[W.sid];if(s&&mbRackOf(e).m>0&&mbRoom(e)>=1&&s.ast.some(a=>!a.comet&&!a.rift&&oreTotal(a)>0&&(!Q.ore||a.ore[Q.ore]>0)&&d3(a,e)<MB.rng)&&!W.ents.some(o=>o.type==='ship'&&o.alive&&o.role!=='drone'&&hostE(e.side,o)&&d3(o,e)<1200))mbLaunchM(e)}
  mbRefine(e,dt);mbLoadUp(e)}
function mbLoc(e){const pid=e.rp;return pid?fn=>runAs(pid,fn):fn=>fn()}

// ---- the pads
function mbPadPt(e,i,r,o){const X=ecIdx(e),p=X&&X.pa&&X.pa[i]||[i?-.3:.3,.1,0];ecPt(e,p,o);qRot(e.q,0,1,0,_mbu);const h=(r||15)*.55;o.x+=_mbu.x*h;o.y+=_mbu.y*h;o.z+=_mbu.z*h;return o}
const _mbu={x:0,y:0,z:0},_mbp={x:0,y:0,z:0};
function mbFits(cls){const C=CLASSES[cls];return!!C&&!isCap(cls)&&!ecBig(cls)&&cls!=='corvette'&&C.radius<=CLASSES.dredger.radius}
function isCap(cls){return cls==='frigate'||cls==='escort'||cls==='carrier'||cls==='destroyer'}
function mbPadUse(e,not){const u=[null,null];if(NET.host||!NET.on){const k=String(cvgnId(e));const L=NET.host?Object.entries(S.pilots||{}):[];L.push([NET.on?NET.me:'me',S.player]);for(const[pid,P]of L)if(P&&P.mbPad&&P.mbPad.id===k&&!P.docked&&pid!==not)u[P.mbPad.i]=P}for(const x of W.ents)if(x.mbL&&x.mbL.e===e&&x.alive)u[x.mbL.i]=x;return u}
function mbFree(e,not){const u=mbPadUse(e,not);return u[0]?u[1]?-1:1:0}
function mbFind(id){if(!W)return null;for(const e of W.ents)if(e.cls==='mbarge'&&e.alive&&String(cvgnId(e))===id)return e;return W.pup&&W.pup[id]&&W.pup[id].alive!==false?W.pup[id]:null}
function mbNearB(){const p=W&&W.player,P=S.player;if(!p||P.docked||W.dead||pfIn(p)||P.cls==='mbarge')return null;let b=null,bd=1e9;for(const e of W.ents)if(mbIs(e)&&e!==p&&!e.inJump){const d=d3(e,p)-e.st.radius*1.25;if(d<MB.padR&&d<bd&&!hostE('player',e)){b=e;bd=d}}return b?{e:b,d:bd}:null}
// the pilot's ship on its pad: it goes where the barge goes
function mbPin(p,e,i){mbPadPt(e,i,p.st.radius,_mbp);p.x=_mbp.x;p.y=_mbp.y;p.z=_mbp.z;p.vx=e.vx;p.vy=e.vy;p.vz=e.vz;qCopy(p.q,e.q);p.wx=p.wy=p.wz=0;p.thrusting=p.boosting=false}
function mbLift(p,e){if(!e)return;qRot(e.q,0,1,0,_mbu);const k=p.st.radius+30;p.x+=_mbu.x*k;p.y+=_mbu.y*k;p.z+=_mbu.z*k;p.vx=e.vx+_mbu.x*45;p.vy=e.vy+_mbu.y*45;p.vz=e.vz+_mbu.z*45}
// on the host: every order about a barge, as the pilot who gives it
function mbAct(a,arg){const P=S.player,p=W.player,pid=NET.on?curPid():'me';arg=String(arg==null?'':arg);
  if(a==='pad'){const e=mbFind(arg);if(!e||P.docked||!p)return'No Mining barge there.';if(!mbFits(P.cls))return`The pads take ships up to a Heavy Miner or Medium Hauler. The ${CLASSES[P.cls].name} is too big.`;if(d3(e,p)-e.st.radius*1.25>MB.padR*1.4)return`Come within ${MB.padR} m of the barge to land.`;if(mbSpd(e)>MB.slow)return'The barge is moving: its pads take ships below 30 m/s.';if(hyp(p.vx-e.vx,p.vy-e.vy,p.vz-e.vz)>140)return'Too fast to land: slow below 140 m/s.';if(hostE('player',e))return'That barge is hostile to you.';
    const i=mbFree(e,pid);if(i<0)return'Both pads are taken.';P.mbPad={id:arg,i};mbPin(p,e,i);p.mining=null;return''}
  if(a==='off'){const L=P.mbPad;P.mbPad=null;const e=L&&mbFind(L.id);if(e&&p&&!NET.host)mbLift(p,e);return''}
  if(a==='set'){const e=mbFind(arg.split('|')[0]);const[,k,v]=arg.split('|');if(!e||!mbCtl(e,pid))return'Only the owner and their company\'s Officers set this barge.';const Q=mbSet(e);
    if(k==='ore')Q.ore=MB_ORE(v)?v:'';else if(k==='cg'&&['off','sys','one'].includes(v))Q.cg=v;else if(k==='haul'&&['all','ore','ref'].includes(v))Q.haul=v;else if(k==='pct')Q.pct=clamp(Math.round(+v)||80,50,100);else if(['mOn','pl','co','buy'].includes(k)){Q[k]=v==='1'?1:0;if(k==='pl'||k==='co')Q.auto=0}else return'';if(k==='ore')for(const d of mbMinersOf(e))d.ai.ast=null;return''}
  if(a==='mv'){const[dir,id,k,n0]=arg.split('|'),e=mbFind(id);if(!e||!P.mbPad||P.mbPad.id!==id)return'Land on the barge to move goods.';if(mbSpd(e)>MB.slow)return'The barge is moving: it takes and gives goods below 30 m/s.';const H=mbHold(e),mine=mbSame(mbPid(e),pid);
    if(dir==='all'){let t=0,cr=0,why='';for(const g of Object.keys(P.cargo))if(MB_ORE(g)){const r=mbPut(e,P,H,g,P.cargo[g],mine);t+=r.t;cr+=r.cr;why=why||r.why}return t?`✓ ${fmt(t)} t of ore to the barge${cr?` for ${fmt(cr)} cr`:''}.`:why||'No ore in your hold.'}
    if(dir==='fill'){if(!mine)return'Only the owner\'s company takes goods from it.';let room=p.st.cargo-invMass(P.cargo),t=0;for(const g of['plate','wire']){const n=Math.min(Math.floor(H[g]||0),Math.floor(room/mass(g)));if(n>0){inv.take(H,g,n);inv.add(P.cargo,g,n);room-=n*mass(g);t+=n*mass(g)}}return t?`✓ ${fmt(t)} t of plate and conduit aboard.`:'No plate or conduit to take, or no room.'}
    if(!ITEMS[k])return'';const n=Math.max(0,Math.floor(+n0||0));if(!(n>0))return'Choose how many to move.';
    if(dir==='to'){const r=mbPut(e,P,H,k,n,mine);return r.n?`✓ ${fmt(r.n)} ${ITEMS[k].name} to the barge${r.cr?` for ${fmt(r.cr)} cr`:''}.`:r.why}
    if(dir==='from'){if(!mine)return'Only the owner\'s company takes goods from it.';const m=Math.min(n,Math.floor(H[k]||0),Math.floor((p.st.cargo-invMass(P.cargo)+1e-9)/Math.max(1e-9,mass(k))));if(m<=0)return'No room in your hold.';inv.take(H,k,m);inv.add(P.cargo,k,m);return`✓ ${fmt(m)} ${ITEMS[k].name} aboard.`}}
  return''}
// the price a barge pays another company's miner: a share of the nearest market's
function mbPrice(k,Q){let b=null,bh=99;for(const id in S.stations){const R=S.stations[id];if(!R||R.owner==='brood'||R.owner==='pirate'||R.owner==='player')continue;const h=HOP[W.sid]&&HOP[W.sid][R.sid];if(h!=null&&h<bh){bh=h;b=R}}return b?Math.max(1,Math.floor(price(mkStock(b),k)*(Q.pct||80)/100)):1}
function mbPut(e,P,H,k,n,mine){const r={n:0,t:0,cr:0,why:''},Q=mbSet(e);n=Math.min(Math.floor(n),Math.floor(P.cargo[k]||0));if(n<=0){r.why='You have none of that.';return r}const m=mass(k);if(m>0)n=Math.min(n,Math.floor((mbRoom(e)+1e-9)/m));if(n<=0){r.why='The barge\'s hold is full.';return r}
  if(!mine){if(!MB_ORE(k)){r.why='This barge buys ore only.';return r}const own=mbPid(e),O=own!=null&&xPilotOfKey(own);if(!Q.buy||!O||O===P){r.why='This barge isn\'t buying ore.';return r}const pr=mbPrice(k,Q);n=Math.min(n,Math.floor((O.credits||0)/pr));if(n<=0){r.why='Its owner can\'t pay for any more ore.';return r}const got=payFrom(O,'neutral',n*pr);payTo(P,'neutral',got);r.cr=got;const M=mbOfP(O);M.paid=(M.paid||0)+got}
  inv.take(P.cargo,k,n);inv.add(H,k,n);r.n=n;r.t=n*m;return r}

// ---- on the host each frame: the barges' work, pilots on pads held there, and let go when the barge leaves
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{if(W&&!NET.cl&&S&&!S.unb){for(const e of W.ents.slice())if(mbIs(e)&&!(e.isPlayer&&(S.player.docked||W.dead)))mbLoc(e)(()=>mbTickE(e,dt));const p=W.player;if(p&&mbIs(p)&&!W.ents.includes(p)&&!S.player.docked&&!W.dead)mbTickE(p,dt);
    if(NET.host)for(const pid in MP.rp){const P=S.pilots[pid],q=MP.rp[pid];if(!P||!P.mbPad||!W.ents.includes(q))continue;const e=mbFind(P.mbPad.id);if(!e||e.inJump||e.gj||P.docked){P.mbPad=null;continue}mbPin(q,e,P.mbPad.i)}
    if(NET.host){MBG.t-=dt;if(MBG.t<=0){MBG.t=.25;mbViews()}}}}catch(err){mbErr(err)}return r},'2009_mbarge')}
// what a pilot sees of a barge (on its pad, or flying it)
function mbView(e,pid){const Q=mbSet(e),k=mbKeyE(e),R=mbRunsOf(k),M=mbMinersOf(e),mine=mbSame(mbPid(e),pid),D=ecSpec('mbarge'),O=xPilotOfKey(mbPid(e)),pr={};if(!mine)for(const x of ORES)pr[x]=mbPrice(x,Q);const H={},h0=mbHold(e);for(const x in h0)if(h0[x]>0)H[x]=Math.floor(h0[x]);
  const b=mbDest(e,W.sid),st={m:0,h:0,n:0};for(const d of M)if(d.ai.home)st.h++;else if(d.ai.none)st.n++;else st.m++;
  return{id:String(cvgnId(e)),nm:D.names[ecLineOf(e)]||D.name,by:e.crewId!=null?e.pname:O&&O.name||'',mine,ctl:mbCtl(e,pid),hold:H,cap:e.st.cargo,sp:Math.round(mbSpd(e)),q:{...Q,r:0},m:[M.length,mbRackOf(e).m,st.m,st.h,st.n],c:[R.length,mbRackOf(e).c,R.filter(x=>x.st==='wait').length],to:b?S.stations[b].name:'',sell:!!b&&S.stations[b].owner!=='player',pads:mbPadUse(e).map(x=>x?x.name||x.pname||'miner':''),pr,buy:!!Q.buy&&!!O&&!mine}}
function mbViews(){MBG.n=(MBG.n||0)+1;for(const c of readyCl()){const P=S.pilots[c.pid],q=MP.rp[c.pid];if(!P||!q||P.docked||!W.ents.includes(q))continue;const e=P.mbPad?mbFind(P.mbPad.id):P.cls==='mbarge'?q:null;if(!e||!P.mbPad&&MBG.n%4)continue;const v=mbView(e,c.pid),s=JSON.stringify(v);if(s===c.mbv&&MBG.n%8)continue;c.mbv=s;send(c.L,{t:'mbv',v})}}
function mbSend(a,arg){if(NET.cl){netSend({t:'mb',a,arg});return}const m=mbAct(a,arg);if(m)flash(m)}
{const o=hostRecv;hostRecv=function(L,m){if(m&&m.t==='mb'&&NET.host){try{const c=MP.cl[L.peer],pid=c&&c.ready&&c.pid,P=pid&&S.pilots[pid];if(!P)return;const r=runAs(pid,()=>mbAct(String(m.a),String(m.arg||'').slice(0,120)));if(m.a==='pad'&&r)P.mbPad=null;if(r)netMsg(pid,'flash',r,!r.startsWith('✓'));sendPR(c,m.a==='pad'||m.a==='off'?false:false,true);if(P.mbPad||P.cls==='mbarge'){c.mbv='';const w=MP.rp[pid]&&worldOf(MP.rp[pid]);if(w)inW(w,mbViews)}}catch(err){mbErr(err)}return}return o.apply(this,arguments)}}
{const o=clientRecv;clientRecv=function(m){if(m&&m.t==='mbv'){MBG.view=m.v;MBG.vt=performance.now();mbDraw();return}return o.apply(this,arguments)}}
{const o=hDock;hDock=function(c){const P=c&&S.pilots[c.pid];if(P)P.mbPad=null;return o.apply(this,arguments)}}
{const o=playerDeath;playerDeath=function(){if(S&&S.player)S.player.mbPad=null;return o.apply(this,arguments)}}

// ---- the pilot's side: F lands and lifts off, the ship stays on the pad, key 9 opens the barge's screen
{const o=tryDock;tryDock=function(){try{const P=S&&S.player,p=W&&W.player;if(P&&p&&!P.docked&&!W.dead){if(P.mbPad){const e=mbFind(P.mbPad.id);mbSend('off');if(NET.cl)mbLift(p,e);P.mbPad=null;MBG.off=performance.now();mbShow(false);SFX.clunk&&SFX.clunk();return true}
    const n=!(W.docking)&&!dockTarget()&&mbNearB();if(n){if(!mbFits(P.cls)){flash(`The pads take ships up to a Heavy Miner or Medium Hauler. The ${CLASSES[P.cls].name} is too big.`,true);return false}apOn=false;mbSend('pad',String(cvgnId(n.e)));SFX.clunk&&SFX.clunk();return true}}}catch(e){mbErr(e)}return o.apply(this,arguments)}}
{const o=playerUpdate;playerUpdate=function(dt){try{const P=S.player,p=W&&W.player;if(p&&P.mbPad&&!P.docked&&!W.dead){if(NET.cl&&MBG.off&&performance.now()-MBG.off<1200){P.mbPad=null;return o.apply(this,arguments)}const e=mbFind(P.mbPad.id);if(e&&!e.inJump&&!W.jump){if(!MBG.pin){MBG.pin=P.mbPad.id;MBG.tab='xfer';mbShow(true);flash(`On the pad. ${kb('act')} lifts off, ${kb('cvcon')} opens the transfer screen.`);try{mbStep(P)}catch(x){}}p.mining=null;apOn=false;W.gc=null;mbPin(p,e,P.mbPad.i);return}if(!NET.cl)P.mbPad=null}
    if(MBG.pin&&!P.mbPad){MBG.pin=null;mbShow(false)}}catch(e){mbErr(e)}return o.apply(this,arguments)}}
function mbStep(P){}
{const o=cvConToggle;cvConToggle=function(on){const P=S&&S.player;if(P&&!P.docked&&(P.cls==='mbarge'||P.mbPad)){if(P.cls==='mbarge'&&!P.mbPad&&!MBG.on)MBG.tab='barge';mbShow(on===undefined?!MBG.on:on);return true}return o.apply(this,arguments)}}
{HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const P=S.player,h=$('hPrompt');if(W&&W.player&&!P.docked&&!W.dead&&h&&!LR){let t='';if(P.mbPad)t=`${actKey()} — lift off · ${kb('cvcon')} — transfer screen`;else if(!h.textContent&&!dockTarget()){const n=mbNearB();if(n)t=mbFits(P.cls)?`${actKey()} — land on the Mining barge`:'';else if(P.cls==='mbarge')t=`${kb('cvcon')} — barge controls`}if(t)h.innerHTML=`<span>${esc(t)}</span>`}
  if(MBG.on&&(P.docked||W.dead||!(P.mbPad||P.cls==='mbarge')))mbShow(false);if(MBG.on&&!NET.cl&&W.t-(MBG.dt||-9)>.5){MBG.dt=W.t;const e=P.mbPad?mbFind(P.mbPad.id):W.player;if(e){MBG.view=mbView(e,NET.on?NET.me:'me');mbDraw()}}}catch(e){mbErr(e)}return r},'2009_mbarge')}

// ---- the screen: Transfer and Barge
function mbShow(on){let el=$('mbPan');if(!el){if(!on)return;el=document.createElement('div');el.id='mbPan';el.className='mbpan';document.body.appendChild(el);el.addEventListener('click',mbClick);el.addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.key==='Enter'&&ev.target.dataset&&ev.target.dataset.mq){const b=el.querySelector(`[data-mb="to"][data-k="${ev.target.dataset.mq}"]:not([disabled])`)||el.querySelector(`[data-mb="from"][data-k="${ev.target.dataset.mq}"]`);if(b)b.click()}});el.addEventListener('change',ev=>{const s=ev.target.closest('select[data-ms]');if(s&&MBG.view)mbSend('set',MBG.view.id+'|'+s.dataset.ms+'|'+s.value)})}
  MBG.on=!!on;el.hidden=!on;if(on){el.dataset.h='';mbDraw()}}
function mbTon(k,v,a,b){return`<button class="btn sm${v?' pri':''}" type="button" data-mb="set" data-k="${k}" data-v="${v?0:1}" aria-pressed="${!!v}">${v?a:b}</button>`}
function mbPickB(k,cur,L){return`<span class="mbseg">${L.map(([v,n])=>`<button class="btn sm${String(cur)===String(v)?' pri':''}" type="button" data-mb="set" data-k="${k}" data-v="${v}" aria-pressed="${String(cur)===String(v)}">${n}</button>`).join('')}</span>`}
function mbXferHtml(V,P,base){const H=V.hold,ship=P.cargo,ks=[...new Set([...Object.keys(H),...Object.keys(ship).filter(k=>ship[k]>0)])].filter(k=>ITEMS[k]&&(V.mine||ship[k]>0&&MB_ORE(k))).sort((a,b)=>(MB_ORE(b)-MB_ORE(a))||ITEM_ORDER.indexOf(a)-ITEM_ORDER.indexOf(b)),ht=Math.round(invMass(H)),st=Math.round(invMass(ship)),sc=Math.round(W.player.st.cargo);
  let h=`<div class="mbbars"><div><span>Barge hold</span><b>${fmt(ht)} / ${fmt(V.cap)} t</b><i><u style="width:${Math.min(100,ht/V.cap*100)}%"></u></i></div><div><span>Your hold</span><b>${fmt(st)} / ${fmt(sc)} t</b><i><u style="width:${Math.min(100,st/Math.max(1,sc)*100)}%"></u></i></div></div>`;
  if(!V.mine)h+=`<p class="note">${V.buy?`${esc(V.by||'The owner')} buys ore here at ${V.q.pct}% of the local price.`:'This barge isn\'t buying ore from other companies.'}</p>`;if(V.sp>MB.slow)h+=`<p class="note" style="color:#ffb070">The barge is moving at ${V.sp} m/s. Goods move below ${MB.slow} m/s.</p>`;
  if(!ks.length)h+=`<p class="note">${V.mine?'Both holds are empty.':'You have no ore to sell.'}</p>`;else{h+=`<div class="mbtab"><table class="t"><thead><tr><th>Good</th><th class="r">${V.mine?'Barge':'Pays'}</th><th class="r">Ship</th><th>Move</th></tr></thead><tbody>`;
    for(const k of ks){const a=Math.floor(H[k]||0),b=Math.floor(ship[k]||0);h+=`<tr><td>${gIcon(k,16)} ${esc(ITEMS[k].name)}</td><td class="r num">${V.mine?fmt(a):fmt(V.pr[k]||0)+' cr'}</td><td class="r num">${fmt(b)}</td><td class="mbmv"><input type="number" class="fabq" data-mq="${k}" min="1" value="${Math.max(1,b||a)}" aria-label="How many ${esc(ITEMS[k].name)}"><button class="btn sm" type="button" data-mb="to" data-k="${k}" ${b&&(V.mine||V.buy)?'':'disabled'}>${V.mine?'To barge':'Sell'}</button>${V.mine?`<button class="btn sm" type="button" data-mb="from" data-k="${k}" ${a?'':'disabled'}>To ship</button>`:''}</td></tr>`}h+='</tbody></table></div>'}
  return h+`<div class="mbrow"><button class="btn pri" type="button" data-mb="all" ${Object.keys(ship).some(k=>ship[k]>0&&MB_ORE(k))&&(V.mine||V.buy)?'':'disabled'}>${V.mine?'Unload all ore':'Sell all ore'}</button>${V.mine?`<button class="btn" type="button" data-mb="fill" ${(H.plate||0)+(H.wire||0)>0?'':'disabled'}>Fill my hold with plate and conduit</button>`:''}</div>`}
function mbBargeHtml(V){const Q=V.q,ore={},s=S.sectors[W.sid];for(const a of s&&s.ast||[])if(!a.comet&&!a.wpt)for(const k in a.ore)if(MB_ORE(k))ore[k]=(ore[k]||0)+a.ore[k];
  const kv=(n,b,x)=>`<div class="mbkv"><span>${n}</span><div>${b}${x?`<em>${x}</em>`:''}</div></div>`,m=V.m,c=V.c,H=V.hold;
  return`<div class="h3">Mining drones</div>`+kv('Mining',mbTon('mOn',Q.mOn,'On','Off'),m[0]?[m[2]&&`${m[2]} mining`,m[3]&&`${m[3]} bringing ore in`,m[4]&&`${m[4]} with no rock within ${MB.rng/1000} km`].filter(Boolean).join(', '):V.sp>MB.slow?`racked: they work below ${MB.slow} m/s`:`${m[1]} of 4 on their racks`)+
    kv('Ore',`<select data-ms="ore" aria-label="Ore to mine"><option value="">Any ore</option>${ORES.filter(k=>ore[k]>0||Q.ore===k).map(k=>`<option value="${k}"${Q.ore===k?' selected':''}>${esc(ITEMS[k].name)} (${fmt(ore[k]||0)} t here)</option>`).join('')}</select>`)+
    `<div class="h3">Cargo drones</div>`+kv('Deliver',mbPickB('cg',Q.cg,[['off','Off'],['sys','This system'],['one','Up to 1 away']]),Q.cg==='off'?'':V.to?`to ${esc(V.to)}${V.sell?', sold at its market':''}`:'no friendly base in reach')+kv('Haul',mbPickB('haul',Q.haul,[['all','Everything'],['ore','Ore only'],['ref','Plate and conduit only']]))+kv('Flying',`<b>${c[0]-c[2]}</b>`,`${c[1]} on their racks${c[2]?`, ${c[2]} waiting at a base`:''}`)+
    `<div class="h3">Refinery</div>`+kv('Alloy Plate line',mbTon('pl',Q.pl,'On','Off'),`3 Ferrite to 1 plate every ${MB.line} s · ${fmt(H.fe||0)} Ferrite, ${fmt(H.plate||0)} plate aboard`)+kv('Conduit line',mbTon('co',Q.co,'On','Off'),`3 Cuprite to 1 conduit every ${MB.line} s · ${fmt(H.cu||0)} Cuprite, ${fmt(H.wire||0)} conduit aboard`)+
    `<div class="h3">Landing pads</div>`+kv('On the pads',`<b>${V.pads.filter(Boolean).map(esc).join(', ')||'Empty'}</b>`)+kv('Buy ore from others',mbTon('buy',Q.buy,'On','Off'),`${mbPickB('pct',Q.pct,[[60,'60%'],[70,'70%'],[80,'80%'],[90,'90%']])}of the local price, paid by you. Your company unloads free.`)}
function mbHtml(V,P){const T=[];if(P.mbPad)T.push(['xfer','Transfer']);if(V.ctl)T.push(['barge','Barge']);if(!T.some(t=>t[0]===MBG.tab))MBG.tab=(T[0]||['xfer'])[0];
  return`<div class="mbh"><b>${esc(V.nm)}</b><span>Mining barge${V.by?' · '+esc(V.by):''}</span><button class="btn sm" type="button" data-mb="close" aria-label="Close">✕</button></div>${T.length>1?`<div class="mbseg" style="margin:0 0 10px">${T.map(([k,n])=>`<button class="btn sm${k===MBG.tab?' pri':''}" type="button" data-mb="tab" data-k="${k}" aria-pressed="${k===MBG.tab}">${n}</button>`).join('')}</div>`:''}${MBG.tab==='barge'?mbBargeHtml(V):mbXferHtml(V,P)}`}
function mbDraw(){const el=$('mbPan'),V=MBG.view,P=S&&S.player;if(!el||el.hidden||!P||!W||!W.player)return;const a=document.activeElement;if(MBG.dn||a&&el.contains(a)&&a.tagName==='SELECT')return;const h=V?mbHtml(V,P):'<p class="note">Opening…</p>';if(el.dataset.h===h)return;const q={};el.querySelectorAll('input[data-mq]').forEach(i=>{if(i.value!==i.defaultValue)q[i.dataset.mq]=i.value});const f=a&&el.contains(a)&&a.dataset.mq;const y=el.scrollTop;el.innerHTML=h;el.dataset.h=h;for(const k in q){const i=el.querySelector(`input[data-mq="${k}"]`);if(i)i.value=q[k]}if(f){const i=el.querySelector(`input[data-mq="${f}"]`);if(i)i.focus()}el.scrollTop=y}
addEventListener('pointerdown',e=>{if(e.target&&e.target.closest&&e.target.closest('#mbPan'))MBG.dn=1},true);addEventListener('pointerup',()=>{setTimeout(()=>{MBG.dn=0},30)},true);
function mbClick(ev){const b=ev.target.closest('[data-mb]');if(!b||b.disabled)return;const a=b.dataset.mb,k=b.dataset.k,V=MBG.view,el=$('mbPan');MBG.dn=0;if(a==='close'){mbShow(false);return}if(a==='tab'){MBG.tab=k;mbDraw();return}if(!V)return;SFX.clunk&&SFX.clunk();
  if(a==='set'){mbSend('set',V.id+'|'+k+'|'+b.dataset.v);if(k!=='pct'||1){V.q[k]=['cg','haul','ore'].includes(k)?b.dataset.v:+b.dataset.v;mbDraw()}return}
  if(a==='all'||a==='fill'){mbSend('mv',a+'|'+V.id);return}const i=el.querySelector(`input[data-mq="${k}"]`),n=Math.max(1,parseInt(i&&i.value,10)||1);if(i)i.value=i.defaultValue;mbSend('mv',`${a}|${V.id}|${k}|${n}`)}
(()=>{const s=document.createElement('style');s.textContent=`.mbpan{position:fixed;right:16px;top:50%;transform:translateY(-50%);width:min(480px,calc(100vw - 32px));max-height:calc(100vh - 110px);overflow:auto;z-index:45;background:rgba(10,13,18,.94);border:1px solid rgba(255,255,255,.16);border-radius:10px;padding:14px 16px;font-size:14px;color:#dfe5ee}.mbpan[hidden]{display:none}
.mbh{display:flex;gap:10px;align-items:baseline;margin:0 0 10px}.mbh b{font-family:var(--f-display,inherit);font-size:19px;letter-spacing:.05em;text-transform:uppercase}.mbh span{flex:1;opacity:.7;font-size:13px}.mbseg{display:flex;gap:4px;flex-wrap:wrap}.mbpan .h3{margin:11px 0 4px}.mbkv{display:flex;gap:10px;margin:5px 0;align-items:flex-start}.mbkv>span{flex:0 0 118px;opacity:.75;padding-top:4px}.mbkv>div{flex:1;min-width:0}.mbkv em{display:block;font-style:normal;font-size:12.5px;opacity:.75;margin-top:4px}
.mbpan select{background:rgba(0,0,0,.4);color:inherit;border:1px solid rgba(255,255,255,.25);border-radius:4px;padding:5px 6px;font:inherit;max-width:100%}.mbbars{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:0 0 10px}.mbbars span{opacity:.7;margin-right:8px}.mbbars i{display:block;height:4px;background:rgba(255,255,255,.12);border-radius:2px;margin-top:4px}.mbbars u{display:block;height:100%;background:#e8b45a;border-radius:2px}
.mbmv{white-space:nowrap}.mbmv input{width:58px;padding:3px 4px;margin-right:4px;background:rgba(0,0,0,.35);color:inherit;border:1px solid rgba(255,255,255,.25);border-radius:4px;font:inherit}.mbmv .btn{margin-right:4px}.mbrow{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.mbtab .t{width:100%}`;document.head.appendChild(s)})();

// ---- docked at your own base: the same screen's goods, between its hold and the base's store
function mbBaseOK(P){if(!P||P.cls!=='mbarge'||P.docked!=='station')return null;const R=S.stations[P.sector];return R&&R.owner==='player'&&mbSame(R.pid||'me',pkeyOf(P))?R:null}
{const g=DOCK_TOP.find(x=>x[0]==='trade');if(g&&!g[2].includes('mbx'))g[2].push('mbx')}
{const o=dockTabsX;dockTabsX=function(tabs,c,P){const r=o.apply(this,arguments);try{if(mbBaseOK(P)&&!tabs.some(t=>t[0]==='mbx'))tabs.push(['mbx','Barge transfer'])}catch(e){mbErr(e)}return r}}
function mbBaseHtml(P,R){const H=P.cargo,B=R.stock||{},ks=[...new Set([...Object.keys(H),...Object.keys(B)])].filter(k=>ITEMS[k]&&((H[k]||0)>0||(B[k]||0)>0)).sort((a,b)=>(MB_ORE(b)-MB_ORE(a))||ITEM_ORDER.indexOf(a)-ITEM_ORDER.indexOf(b));
  let h=`<p class="note" style="margin:0 0 10px">Barge hold ${fmt(invMass(H))} / ${fmt(W.player.st.cargo)} t. Goods move between it and ${esc(R.name)}'s store.</p><div class="act" style="margin:0 0 10px"><button class="btn pri" type="button" data-act="mbx" data-arg="all::0" ${Object.keys(H).some(k=>H[k]>0&&MB_ORE(k))?'':'disabled'}>Unload all ore</button><button class="btn" type="button" data-act="mbx" data-arg="ref::0" ${(H.plate||0)+(H.wire||0)>0?'':'disabled'}>Unload plate and conduit</button></div>`;
  if(!ks.length)return h+'<p class="note">Both are empty.</p>';h+=`<div class="tblw"><table class="t"><thead><tr><th>Good</th><th class="r">Barge</th><th class="r">${esc(R.name)}</th><th>Move</th></tr></thead><tbody>`;
  for(const k of ks){const a=Math.floor(H[k]||0),b=Math.floor(B[k]||0);h+=`<tr><td class="iname">${gIcon(k,16)} ${esc(ITEMS[k].name)}</td><td class="r num">${fmt(a)}</td><td class="r num">${fmt(b)}</td><td style="white-space:nowrap"><input type="number" class="fabq" data-bq="${k}" min="1" value="${Math.max(1,a||b)}" style="${CX_INP}" aria-label="How many ${esc(ITEMS[k].name)}"><button class="btn sm" type="button" data-act="mbx" data-arg="out:${k}" ${a?'':'disabled'}>To base</button> <button class="btn sm" type="button" data-act="mbx" data-arg="in:${k}" ${b?'':'disabled'}>To barge</button></td></tr>`}return h+'</tbody></table></div>'}
RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(dockTab==='mbx'&&S&&S.player){const R=mbBaseOK(S.player),B=$('dBody');if(B)B.innerHTML=R?mbBaseHtml(S.player,R):'<p class="note">Dock a Mining barge at your own base to use this.</p>'}}catch(e){mbErr(e)}return r},'2009_mbarge');
DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='mbx'){const p=String(arg||'').split(':');if(p[1]){const i=document.querySelector(`#dBody input[data-bq="${p[1]}"]`);arg=p[0]+':'+p[1]+':'+Math.max(1,parseInt(i&&i.value,10)||1)}}return o.call(this,act,arg)},'2009_mbarge');
DOCK_ACT.on(['mbx'],o=>function(act,arg){if(act!=='mbx')return o.apply(this,arguments);const P=S.player,R=mbBaseOK(P);if(!R){dockErr='Dock a Mining barge at your own base to use this.';return}const[d,k,n0]=String(arg||'').split(':'),H=P.cargo,B=R.stock=R.stock||{};
  if(d==='all'||d==='ref'){let t=0;for(const g of Object.keys(H))if(d==='all'?MB_ORE(g):MB_REF.has(g)){t+=H[g]*mass(g);inv.add(B,g,inv.take(H,g,H[g]))}dockErr=t?`✓ ${fmt(t)} t into the store.`:'Nothing to unload.';return}
  if(!ITEMS[k])return;let n=Math.max(0,Math.floor(+n0||0));if(d==='out'){n=Math.min(n,Math.floor(H[k]||0));inv.add(B,k,inv.take(H,k,n))}else{const m=mass(k);n=Math.min(n,Math.floor(B[k]||0),m>0?Math.floor((fitStats(P).cargo-invMass(H)+1e-9)/m):1e9);if(n>0)inv.add(H,k,inv.take(B,k,n))}dockErr=n>0?`✓ Moved ${fmt(n)} ${ITEMS[k].name}.`:'No room, or nothing to move.'},'2009_mbarge');

// ---- miners that aren't pilots: they unload on a barge of theirs that is nearer than home
function mbForMiner(e){const mine=e.crewId!=null||e.mrKey&&e.side==='player',pid=mine?mbPid(e):null;let b=null,bd=1e9;for(const x of W.ents){if(!mbIs(x)||x===e||x.inJump||mbSpd(x)>MB.slow||jamDark(x)||mbRoom(x)<20)continue;if(mine?!mbSame(mbPid(x),pid):!(x.mrKey&&x.side===e.side&&x.side!=='player'))continue;const d=d3(x,e);if(d<bd){bd=d;b=x}}return b?{e:b,d:bd}:null}
function mbMinerPad(e,dt,full,home){const L=e.mbL;if(L){const b=L.e;if(!mbIs(b)||!W.ents.includes(b)||b.inJump||mbSpd(b)>MB.slow*1.5){e.mbL=null;return false}mbPin(e,b,L.i);const H=mbHold(b);L.a=(L.a||0)+MB.xfer*dt;let room=mbRoom(b);
    for(const k of Object.keys(e.cargo)){const m=mass(k)||1;while((e.cargo[k]||0)>0&&L.a>=m&&room>=m){inv.take(e.cargo,k,1);inv.add(H,k,1);L.a-=m;room-=m}}if(invMass(e.cargo)<=0||room<1){e.mbL=null;mbLift(e,b);e.ai.state='mine';e.ai.ast=null;e.mbNo=W.t+(room<1?30:0)}return true}
  if(!full||(e.mbNo||0)>W.t||!mbFits(e.cls)||W.t-e.lastHit<4)return false;const F=mbForMiner(e);if(!F||home&&d3(home,e)-(home.r||0)<F.d-F.e.st.radius)return false;const u=mbPadUse(F.e),i=u[0]?u[1]?-1:1:0;if(i<0){if(F.d>500)return false;brake(e,dt);return true}
  mbPadPt(F.e,i,e.st.radius,_mbp);const d=hyp(_mbp.x-e.x,_mbp.y-e.y,_mbp.z-e.z);if(d<38){e.mbL={e:F.e,i};return true}steer(e,_mbp.x,_mbp.y,_mbp.z,dt,true);faceTo(e,F.e,dt);return true}
{const o=crewThink;crewThink=function(e,dt){try{if(e.cls==='mbarge'){mbAiThink(e,dt);return}if(e.job==='mine'&&DEP.mine[e.cls]){const c=invMass(e.cargo);if((e.mbL||c>0)&&mbMinerPad(e,dt,c>=Math.min(e.st.cargo||40,DEP.mine[e.cls]*4),W.stationEnt)){e.mining=null;e.life+=dt;return}}}catch(x){mbErr(x)}return o.apply(this,arguments)}}
{const o=npcThink;npcThink=function(e,dt){try{if(e&&e.role==='miner'&&e.mrKey&&!NET.cl&&e.alive){if(e.cls==='mbarge'){mbAiThink(e,dt);return}if(e.mbL||e.ai.state==='return'&&invMass(e.cargo)>=e.st.cargo*.9){if(mbMinerPad(e,dt,true,W.stationEnt)){e.mining=null;e.life+=dt;return}}}}catch(x){mbErr(x)}return o.apply(this,arguments)}}

// ---- a barge without a pilot: it holds by the rocks nearest its base and lets its drones work; hurt, it goes home
function mbAiThink(e,dt){const ai=e.ai,SE=W.stationEnt,b=SE||{x:0,y:0,z:0,r:0};e.mining=null;e.thrusting=false;e.boosting=false;ai.t-=dt;e.life+=dt;if(jamDark(e))return;
  if(W.t-e.lastHit<8||e.job==='guard'||e.job==='idle'){steer(e,b.x,b.y,b.z,dt,true,1.1);faceTo(e,b,dt);if(e.mrKey&&W.t-e.lastHit<8&&e.hull<e.st.hull*.6&&d3(e,b)<(b.r||150)+200)despawn(e);return}
  const s=S.sectors[W.sid],ok=a=>a&&s.ast.includes(a)&&!a.comet&&!a.rift&&oreTotal(a)>0;if(!ok(ai.ast)||(ai.mbN||0)<W.t){ai.mbN=W.t+60;if(!ok(ai.ast)||!s.ast.some(a=>ok(a)&&d3(a,e)<MB.rng*.8)){let q=null,bd=1e12;for(const a of s.ast)if(ok(a)){const d=d3(a,b);if(d<bd){bd=d;q=a}}ai.ast=q}}
  const a=ai.ast;if(!a){steer(e,b.x,b.y,b.z,dt,true,.7);return}
  if(ai.pa!==a||!ai.pp){ai.pa=a;ai.pp=mbParkPt(e,a,s,b);ai.pk=0;ai.pt=0}
  const p=ai.pp,d=d3(p,e);if(d<=(ai.pk?260:60)){ai.pk=1;ai.pt=0;brake(e,dt);return}
  // a rock or a ship in the way can hold it off the spot for good: near enough to mine, it stops where it is
  if(d<900&&(ai.pt=(ai.pt||0)+dt)>MB.settle&&d3(e,b)>(b.r||0)+400){ai.pp={x:e.x,y:e.y,z:e.z};ai.pk=1;ai.pt=0;brake(e,dt);return}
  ai.pk=0;steer(e,p.x,p.y,p.z,dt,true);faceTo(e,p,dt)}
// where to stop by rock `a`: of a dozen spots round it, the one with the most room to the other rocks and the base
function mbParkPt(e,a,s,b){const r=astR(a)+MB.park+e.st.radius;let best=null,bv=-1e9;for(let i=0;i<12;i++){const o=rdir(.4),q={x:a.x+o.x*r,y:a.y+o.y*r,z:a.z+o.z*r};let v=Math.min(400,d3(q,b)-(b.r||0)-300);for(const x of s.ast)if(x!==a)v=Math.min(v,d3(q,x)-astR(x)-e.st.radius);v-=d3(q,e)*.02;if(v>bv){bv=v;best=q}}return best}
{const o=cclShip;cclShip=function(e){return o.apply(this,arguments)||!!(CCL.on&&e&&e.cls==='mbarge'&&e.npc)}}
{const o=crewSpawn;crewSpawn=function(R,id,c){const e=o.apply(this,arguments);if(e&&c&&c.cls==='mbarge'){e.mbR={m:4,c:4-mbRunsOf(mbKeyE(e)).length};e.drones=[];for(let i=0;i<4;i++){const d=makeNPC('drone',e.side,'drone',1,{},null);d.fac=e.fac;d.wpn='kinetic';d.mom=e;d.ai.orb=i/4*TAU;const q=rdir();d.x=e.x+q.x*150;d.y=e.y+q.y*150;d.z=e.z+q.z*150;e.drones.push(d);W.ents.push(d)}}return e}}
{const o=crewHire;crewHire=function(R,P,cls){const n=(R.crew||[]).length,m=o.apply(this,arguments);if(cls==='mbarge'&&(R.crew||[]).length>n)R.crew[R.crew.length-1].job='mine';return m}}
// out of view a hired barge refines what its base is short of, at the lines' rate
{const o=crewTick;crewTick=function(){const r=o.apply(this,arguments);try{for(const R of Object.values(S.stations||{})){if(!R||R.owner!=='player'||!(R.crew||[]).length||WORLDS[R.sid]||!R.stock)continue;for(const c of R.crew)if(c.cls==='mbarge'&&c.job==='mine'&&!c.laid)for(const[k,a,b]of[['pl','fe','plate'],['co','cu','wire']]){const Q=c.mb||(c.mb={...mbDef(1),buy:0});if(!(Q.auto?(R.stock[b]||0)<MB.want:Q[k]))continue;const n=Math.min(Math.floor(DEP.crewT/MB.line),Math.floor(((R.stock[a]||0)-30)/3));if(n>0){inv.take(R.stock,a,3*n);inv.add(R.stock,b,n)}}}}catch(e){mbErr(e)}return r}}
{const o=ovHireCls;ovHireCls=function(P,R){try{const rock=S.sectors[R.sid]&&S.sectors[R.sid].ast.filter(a=>!a.rift&&!a.comet&&oreTotal(a)>0).length>2;if(rock&&!(R.crew||[]).some(c=>c.cls==='mbarge')&&(S.econ.treasury[P.co&&P.co.w]||0)>=hullPrice('mbarge')*MB.ovK&&hullRatingOK(P,'mbarge'))return'mbarge'}catch(e){}return o.apply(this,arguments)}}

// ---- the two big hulls never land: no landing kit fits, on rock or ground
{const o=landCandidate;landCandidate=function(){return S&&S.player&&ecBig(S.player.cls)?null:o.apply(this,arguments)}}
{const o=fitDo;fitDo=function(c,P,arg){const[g,,k]=String(arg).split(':'),I=k&&ITEMS[k];if(g==='u'&&ecBig(P.cls)&&(k==='land'||I&&I.part==='land'))return`A ${CLASSES[P.cls].name} is too big to land: no Landing kit fits it.`;return o.apply(this,arguments)}}

// ---- the powers: a core station flies the one from its slip (2015_ecslip.js) as one of its miners
{const o=loadout;loadout=function(role,t,cls){return cls==='mbarge'?{...HULL_COST.mbarge,drone:12}:o.apply(this,arguments)}}
{const o=mrKit;mrKit=function(st){try{if(st&&st.kind==='core'&&FAC_IDS.includes(st.owner)&&!(mrRoster(st.key)||{m:[]}).m.some(m=>m.c==='mbarge')){const h=S.econ.stock[st.owner],Q=ecsOf(st.owner);if(h&&Q.barge&&takeFrom({drone:12},[h])){const L={...Q.barge,drone:12};Q.barge=null;return{c:'mbarge',load:L}}}}catch(e){mbErr(e)}return o.apply(this,arguments)}}
// (a full roster lets a docked miner go: its kit comes back to the store it was built from)
function mbCoreTick(){for(const key in S.mrs||{}){const st=mrSite(key),ro=S.mrs[key];if(!st||st.kind!=='core'||ro.m.length<mrTarget(st)||ro.m.some(m=>m.c==='mbarge'))continue;const m=ro.m.find(x=>!x.live);if(!m)continue;const i=ro.m.indexOf(m);ro.m.splice(i,1);const k=mrKit(st);if(k&&k.c==='mbarge'){inv.addAll(S.econ.stock[st.owner],m.load);ro.m.push({id:ro.nid++,c:k.c,load:k.load,live:false,next:S.T+MR.build})}else{if(k)inv.addAll(S.econ.stock[st.owner],k.load);ro.m.splice(i,0,m)}}}
{TICK_H.on(null,o=>function(){const x=o.apply(this,arguments);try{if(!NET.cl&&S&&!S.unb&&!S.training&&S.T>=(S.mbCT||0)){S.mbCT=S.T+300;mbCoreTick()}}catch(e){mbErr(e)}return x},'2009_mbarge');}
{const o=mrSpawn;mrSpawn=function(st,ro,m,initial){const e=o.apply(this,arguments);if(e&&m.c==='mbarge'){e.mbK=Math.min(1,mrBase(st)/mrTarget(st)/10/(MB.rate*4));if(!e.mbR)e.mbR={m:0,c:0}}return e}}
