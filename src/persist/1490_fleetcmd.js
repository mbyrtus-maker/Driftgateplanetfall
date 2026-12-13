// ==== Command: fleet groups of your crews and capital ships (Matt, 13 Dec 2026; persistent test copy only)
// Matt: "From command consoles on ships with a helm need to add a screen called Command. ON that tab we need to be able to form
// fleet groups. Hired pilots + capital ships that can be deployed or told to follow to a system given orders to defend, attack,
// attack my target, or spread out and fire at will. They can also be told to guard a friendly (which includes escorting them)."
// and "Include a command table in the office of station commanders as well".
// Where: the Command tab on a capital ship's bridge consoles (your own capital), the Command tab of a corvette's console (it
// opens the Command screen), and a Command table in the office of your own Depot or Station (the owner and officers).
// What: up to FG.max groups a pilot (Alpha to Foxtrot). A group holds your company's crews (hired pilots, any base or colony)
// and your capital ships. A crew in a group leaves its job (job 'fleet', its old job kept to go back to) and flies with the
// group; wages and running costs go on as before. Where the group goes: Follow me (your system, jump for jump), Deploy to a
// system, or Guard a friendly (you, another pilot, one of your capital ships, or a friendly ship near you: they escort it from
// system to system). Orders: Defend (hold round the group's point and fight what comes within FG.defR or goes for it), Attack
// (every hostile in the system), Attack my target (your locked target; Defend while you have none), Spread out and fire at will
// (fan out on a ring and fight anything within FG.fireR of each ship).
// All on the server and saved (S.fgrp; the crew's own fields), so orders hold while you are away. Hostile is judged as the
// group's owner (runAs), so a sworn pilot's crews fight that power's enemies; their damage is the owner's (standing, bounties).
// Crews travel a jump every FG.hop s (off screen as on), coming in at the gate they jumped through; capital ships use their
// own jump drives (t.dest). Off screen, capitals fight as capitals always have; crews fight only in an open system (on the
// server, any system a pilot is in). A capital whose bridge a pilot is standing on is that pilot's to fly: the group leaves it be.
// Faction flags are left alone: crews fly side 'player', capitals keep their side (a declared faction's 'player', 1343).
// Nothing is made or moved: crews carry nothing. The ledger is untouched.
const FG={max:6,memMax:12,hop:40,scan:.5,defR:2600,guardR:1800,spreadR:2400,fireR:3200,slot:240,cslot:650,names:['Alpha','Bravo','Charlie','Delta','Echo','Foxtrot']};
const FG_ORD={defend:['Defend','Hold round the group\'s point and fight anything that comes within 2.6 km or goes for them.'],
  attack:['Attack','Go after every hostile ship in the system, nearest first.'],
  tgt:['Attack my target','Go after the ship you have locked. With no lock they defend.'],
  spread:['Spread out, fire at will','Fan out on a ring round the point and fight anything within 3.2 km of each ship.'],
  guard:['Guard','Stay with the friendly you pick, from system to system, and fight what goes for it.']};
let FG_SCAN=0;
// ---- the groups and their members (host)
function fgAll(){S.fgrp=S.fgrp||{};return S.fgrp}
function fgK(k){return!k||isMe(k)?'me':k}
function fgOf(k){const A=fgAll(),K=fgK(k);return A[K]||(A[K]=[])}
function fgPilot(k){return lairOwner({pid:fgK(k)})}
function fgCapMine(t,k){if(!t||t.dummy||t.cmd||!(t.hull>0))return false;if(t.owner)return fgK(t.owner)===fgK(k);return fgK(k)==='me'&&t.side==='player'}
function fgCaps(k){return(S.frigates||[]).filter(t=>fgCapMine(t,k))}
// a crew's base: a depot or station in S.stations, or a colony ('C<id>')
function fgBase(r){r=String(r);if(/^C\d+$/.test(r)){const c=coById(+r.slice(1));return c&&c.owner==='player'?{key:r,crew:c.crew||(c.crew=[]),pid:c.pid||'me',sid:c.sid,name:c.name,col:c}:null}
  const R=S.stations&&S.stations[r];return R&&R.owner==='player'?{key:r,crew:R.crew||(R.crew=[]),pid:R.pid||'me',sid:R.sid,name:R.name,R}:null}
function fgBases(k){const L=[];for(const id in S.stations||{}){const R=S.stations[id];if(R&&R.owner==='player'&&R.kind==='depot'&&fgK(R.pid||'me')===fgK(k))L.push(fgBase(id))}
  for(const c of S.cols||[])if(c&&c.owner==='player'&&fgK(c.pid||'me')===fgK(k))L.push(fgBase('C'+c.id));return L.filter(Boolean)}
function fgCrews(k){const L=[];for(const B of fgBases(k))for(const c of B.crew)L.push({B,c,ref:'w:'+B.key+':'+c.id});return L}
function fgFind(ref){ref=String(ref||'');if(ref.startsWith('c:')){const t=(S.frigates||[]).find(x=>String(x.id)===ref.slice(2));return t?{t}:null}
  const m=ref.match(/^w:([^:]+):(\d+)$/);if(!m)return null;const B=fgBase(m[1]),c=B&&B.crew.find(x=>String(x.id)===m[2]);return c?{B,c}:null}
function fgGroup(k,gid){return fgOf(k).find(g=>g.id===gid)||null}
function fgName(k){const used=new Set(fgOf(k).map(g=>g.name));return FG.names.find(n=>!used.has(n))||'Group'}
function fgCrewRet(c){if(c.job==='fleet'){c.job=c.fjob&&c.fjob!=='fleet'?c.fjob:'idle'}delete c.fg;delete c.fjob;delete c.fgT;delete c.fgFrom;delete c.fgRet}
// take a member out of its group: a crew heads back to its base, a capital stops where it is
function fgDrop(k,ref,quiet){for(const g of fgOf(k)){const i=g.mem.indexOf(ref);if(i<0)continue;g.mem.splice(i,1);const F=fgFind(ref);
    if(F&&F.c){F.c.fg=null;if(F.c.fgAt&&F.c.fgAt!==F.B.sid){F.c.fgRet=1;F.c.fgT=0}else{fgCrewRet(F.c);delete F.c.fgAt}}
    if(F&&F.t){if(F.t.dest&&F.t.dest!==F.t.sector)F.t.dest=null;F.t.jumpTo=null;const C=F.t.ctl;if(C&&C.fgSet){C.movePt=null;if(C.lanceMode==='target')C.lanceMode='auto';C.tgt=null;delete C.fgSet}}
    return true}return false}
function fgMemName(ref){const F=fgFind(ref);return!F?'(gone)':F.t?F.t.name:F.c.name}
// the system a group wants to be in
function fgPilotSid(k){const P=fgPilot(k);return P?P.sector:null}
function fgWant(g,k){const G=g.gd;if(g.ord==='guard'&&G){if(G.k==='p')return fgPilotSid(G.pid)||g.sys||fgPilotSid(k);if(G.k==='c'){const t=(S.frigates||[]).find(x=>String(x.id)===String(G.id)&&x.hull>0);return t?t.sector:g.sys||fgPilotSid(k)}return G.sid||g.sys}
  if(g.where==='follow')return fgPilotSid(k)||g.sys;return g.sys||fgPilotSid(k)}
function fgNext(from,to){if(!from||!to||from===to||!HOP[to])return null;let best=null,bh=99;for(const n of NEIGH[from]||[]){const h=HOP[to][n];if(h!=null&&h<bh){bh=h;best=n}}return best}
// ---- the actions, run as the pilot (a guest's through {t:'fcm'})
function fgAct(a,arg){const P=S.player,k=fgK(pkey());arg=String(arg||'');if(!P||S.unb||S.training)return'Not here.';const L=fgOf(k),A=arg.split(':');
  if(a==='view')return'';
  if(a==='new'){if(L.length>=FG.max)return`You can command ${FG.max} groups.`;const g={id:'g'+(S.nextId++),name:fgName(k),mem:[],where:'follow',sys:P.sector,ord:'defend',gd:null};L.push(g);return`✓ ${g.name} group formed. Add crews and capital ships to it.`}
  const g=fgGroup(k,A[0]);if(!g)return'That group is gone.';
  if(a==='add'){const ref=A.slice(1).join(':'),F=fgFind(ref);if(!F)return'That ship is gone.';if(F.t&&!fgCapMine(F.t,k))return'Not your capital ship.';if(F.c&&fgK(F.B.pid)!==k)return'Not your crew.';
    if(g.mem.includes(ref))return'';if(g.mem.length>=FG.memMax)return`A group takes ${FG.memMax} ships.`;fgDrop(k,ref,true);g.mem.push(ref);
    if(F.c){const c=F.c;if(c.job!=='fleet')c.fjob=c.job||'idle';c.job='fleet';c.fg=g.id;delete c.fgRet;if(!c.fgAt)c.fgAt=F.B.sid;c.fgT=0}
    if(F.t){F.t.patrol=null;F.t.escort=null}return`✓ ${F.t?F.t.name:F.c.name} joins ${g.name}.`}
  if(a==='rm'){const ref=A.slice(1).join(':');const nm=fgMemName(ref);fgDrop(k,ref);return`✓ ${nm} leaves ${g.name}${/^w:/.test(ref)?' and heads back to base':''}.`}
  if(a==='dis'){for(const ref of g.mem.slice())fgDrop(k,ref,true);L.splice(L.indexOf(g),1);return`✓ ${g.name} stood down: crews head back to their bases.`}
  if(a==='fol'){g.where='follow';if(g.ord==='guard'){g.ord='defend';g.gd=null}return`✓ ${g.name} follows you.`}
  if(a==='dep'||a==='here'){const sid=a==='here'?P.sector:A[1];if(!DEF[sid])return'No such system.';g.where='deploy';g.sys=sid;if(g.ord==='guard'){g.ord='defend';g.gd=null}return`✓ ${g.name} deploys to ${DEF[sid].name}.`}
  if(a==='ord'){const o=A[1];if(!FG_ORD[o]||o==='guard')return'';g.ord=o;if(o!=='guard')g.gd=null;return`✓ ${g.name}: ${FG_ORD[o][0].toLowerCase()}.`}
  if(a==='gd'){const v=A.slice(1);let G=null,nm='';
    if(v[0]==='me'){G={k:'p',pid:k};nm='you'}
    else if(v[0]==='p'&&S.pilots&&S.pilots[v[1]]){G={k:'p',pid:v[1]};nm=S.pilots[v[1]].name||'a pilot'}
    else if(v[0]==='c'){const t=(S.frigates||[]).find(x=>String(x.id)===v[1]&&x.hull>0);if(t){G={k:'c',id:t.id};nm=t.name}}
    else if(v[0]==='e'){const w=WORLDS[v[2]],e=w&&w.ents.find(x=>String(x.id)===v[1]&&x.alive);if(e){G={k:'e',id:e.id,sid:v[2],nm:shipLabel(e)};nm=G.nm}}
    if(!G)return'That ship is gone.';if(G.k==='c'&&g.mem.includes('c:'+G.id))return'A group cannot guard one of its own ships.';g.ord='guard';g.gd=G;g.where='guard';return`✓ ${g.name} guards ${nm}.`}
  return''}
// ---- every strategic tick (host): members join, leave and travel
function fgTick(){if(NET.cl||!S||S.unb||S.training)return;const A=fgAll();
  for(const k in A){const L=A[k];if(!Array.isArray(L)){delete A[k];continue}
    for(const g of L){g.mem=g.mem.filter(ref=>{const F=fgFind(ref);if(!F)return false;if(F.t)return fgCapMine(F.t,k);if(F.c.job!=='fleet'||F.c.fg!==g.id){if(F.c.fg===g.id)fgCrewRet(F.c);return false}return true});
      if(g.ord==='guard'&&g.gd&&g.gd.k==='e'){const w=WORLDS[g.gd.sid];if(!w||!w.ents.some(x=>x.id===g.gd.id&&x.alive)){keyFeed(k,`${g.name}: ${g.gd.nm||'the ship you set them to guard'} is gone. They hold in ${DEF[g.gd.sid]?DEF[g.gd.sid].name:'that system'} and defend.`,'info');g.where='deploy';g.sys=g.gd.sid||g.sys;g.ord='defend';g.gd=null}}
      if(g.ord==='guard'&&g.gd&&g.gd.k==='c'&&!(S.frigates||[]).some(t=>t.id===g.gd.id&&t.hull>0)){keyFeed(k,`${g.name}: the capital ship they guarded is lost. They defend where they are.`,'warn');g.where='deploy';g.ord='defend';g.gd=null}
      const want=fgWant(g,k);if(!want)continue;if(g.where==='deploy'||g.where==='guard')g.sys=g.sys||want;
      for(const ref of g.mem){const F=fgFind(ref);if(!F)continue;
        if(F.t){const t=F.t;t.patrol=null;t.escort=null;if(t.sector!==want){if(t.dest!==want){t.dest=want;t.jumpTo=null}}else if(t.dest&&t.dest!==want)t.dest=null}
        else fgTravel(F.c,want)}}}
  // crews let go of a group fly home
  for(const B of [...Object.keys(S.stations||{}).map(fgBase),...(S.cols||[]).map(c=>fgBase('C'+c.id))])if(B)for(const c of B.crew){
    if(c.job==='fleet'&&!c.fg&&!c.fgRet){c.fgRet=1}
    if(c.fgRet){if(c.fgAt&&c.fgAt!==B.sid)fgTravel(c,B.sid);if(!c.fgAt||c.fgAt===B.sid){fgCrewRet(c);delete c.fgAt}}}}
function fgTravel(c,want){if(c.laid||!c.fgAt)return;if(c.fgAt===want){c.fgT=0;return}if(!c.fgT){c.fgT=S.T+FG.hop;return}if(S.T<c.fgT)return;
  const n=fgNext(c.fgAt,want);if(!n){c.fgAt=want;c.fgT=0;return}c.fgFrom=c.fgAt;c.fgAt=n;c.fgT=n===want?0:S.T+FG.hop}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{fgTick()}catch(e){console.error(e)}return r},'1490_fleetcmd')}
// ---- in an open system (host): fleet crews fly here, foes are judged, capitals are steered
// the live crew code leaves fleet crews to this file
{const o=crewEnts;crewEnts=function(){return o.apply(this,arguments).filter(e=>!e.fleet)}}
{const o=crewSpawn;crewSpawn=function(R,id,c){if(c&&(c.job==='fleet'||c.fgRet))return null;return o.apply(this,arguments)}}
function fgCrewEnt(c){return W.ents.find(e=>e.crewId===c.id&&e.alive)}
function fgSpawn(B,c){const R=B.R||ccRec(B.col),P=lairOwner({pid:B.pid})||S.player;const e=makeNPC('crew',P.faction||'halcyon',c.cls,1,{},null);e.side='player';e.crewId=c.id;e.crewR=B.key;e.job='fleet';e.pname=c.name;e.fleet=1;
  // in at the gate it jumped through, else beside its base, else by the system's first gate
  const gs=GATES[W.sid]||[],gi=c.fgFrom&&gs.find(x=>x.to===c.fgFrom),at=gi?{x:gi.x*.92,y:gi.y,z:gi.z*.92}:B.sid===W.sid?{x:R.x||0,y:R.y||0,z:R.z||0}:gs[0]?{x:gs[0].x*.92,y:gs[0].y,z:gs[0].z*.92}:{x:0,y:0,z:0},o=rdir(1);
  e.x=at.x+o.x*160;e.y=at.y+o.y*80;e.z=at.z+o.z*160;faceInstant(e,-at.x||1,0,-at.z||1);W.ents.push(e);fxWarp(e,PLAYER_COL);return e}
function fgSyncWorld(){const here=new Set();
  for(const B of [...Object.keys(S.stations||{}).map(fgBase),...(S.cols||[]).map(c=>fgBase('C'+c.id))]){if(!B)continue;for(const c of B.crew){if(!(c.job==='fleet'||c.fgRet)||c.laid||c.fgAt!==W.sid)continue;here.add(c.id);if(!fgCrewEnt(c))fgSpawn(B,c)}}
  for(const e of W.ents.slice())if(e.fleet&&e.alive&&!here.has(e.crewId)){fxWarp(e,PLAYER_COL);despawn(e)}
  // a crew sent home that came back to its base's system flies as an ordinary crew again: the base's own sync takes it
}
// hostile, as the owner sees it
function fgFoesFor(k){const S0=new Set();runAs(k==='me'?null:k,()=>{const me=pilotEntIn(W,k);FG_SCAN=1;try{for(const o of W.ents){if(o.type!=='ship'||!o.alive||o.isPlayer||o.rp||o.side==='player'||o.crewId||o.yielded)continue;if(o.tok&&fgCapMine(o.tok,k))continue;
      let h=false;try{h=hostE('player',o)}catch(e){}if(!h&&o.ai&&me&&(o.ai.tgt===me||o.ai.hunt===me))h=true;if(!h&&o.ai&&o.ai.tgt&&(o.ai.tgt.fleet||o.ai.tgt.tok)&&fgOwnerOfEnt(o.ai.tgt)===k)h=true;if(h)S0.add(o)}}finally{FG_SCAN=0}});return S0}
function fgOwnerOfEnt(e){if(!e)return null;if(e.fleet){const B=fgBase(e.crewR);return B?fgK(B.pid):null}if(e.tok){const t=e.tok;return t.owner?fgK(t.owner):t.side==='player'?'me':null}return null}
// the owner's locked target in this world
function fgLock(k){try{if(k==='me'&&!NET.cl){const T=W===LW&&W.tgt;return T&&T.ref&&(T.ref.alive||T.ref.type!=='ship')?T.ref:null}const P=fgPilot(k);
  if(P&&P.docked==='bridge'){const t=(S.frigates||[]).find(x=>x.id===P.bridgeId),C=t&&t.ctl;if(C&&C.tgt&&C.tgt.alive&&W.ents.includes(C.tgt))return C.tgt}
  const id=MP.fglk&&MP.fglk[k];if(!id)return null;if(id==='S')return W.stationEnt||null;if(id==='O')return W.outpostEnt||null;return W.ents.find(x=>x.id===id&&x.alive)||null}catch(e){return null}}
// the point a group holds in this world
function fgcAnchor(g,k){const G=g.gd;let e=null;
  if(g.ord==='guard'&&G){if(G.k==='p')e=pilotEntIn(W,fgK(G.pid));else if(G.k==='c')e=W.ents.find(x=>x.alive&&x.tok&&x.tok.id===G.id);else e=W.ents.find(x=>x.id===G.id&&x.alive)}
  else if(g.where==='follow')e=pilotEntIn(W,k);
  if(e){const a={x:e.x,y:e.y,z:e.z,vx:e.vx||0,vy:e.vy||0,vz:e.vz||0,e};(W.fgLast=W.fgLast||{})[g.id]=a;return a}
  const last=W.fgLast&&W.fgLast[g.id];if(last&&(g.where==='follow'||g.ord==='guard'))return{x:last.x,y:last.y,z:last.z,vx:0,vy:0,vz:0};
  // deployed: your base here, else a friendly station, else the system's first gate, in a little
  for(const B of fgBases(k))if(B.sid===W.sid&&B.R)return{x:B.R.x||0,y:B.R.y||0,z:B.R.z||0,vx:0,vy:0,vz:0};
  const SE=W.stationEnt;if(SE&&!runAs(k==='me'?null:k,()=>{try{return hostile('player',SE.fac)}catch(x){return true}}))return{x:SE.x+700,y:SE.y,z:SE.z+700,vx:0,vy:0,vz:0};
  const g0=(GATES[W.sid]||[])[0];return g0?{x:g0.x*.6,y:g0.y*.6,z:g0.z*.6,vx:0,vy:0,vz:0}:{x:600,y:0,z:600,vx:0,vy:0,vz:0}}
function fgScan(){const w=W;w.fgFoes=null;w.fgPlan=null;const A=fgAll(),plan={},all=new Set();
  for(const k in A){const L=A[k];if(!Array.isArray(L))continue;let foes=null;
    for(const g of L){const ents=[];for(const ref of g.mem){const F=fgFind(ref);if(!F)continue;if(F.t){const e=w.ents.find(x=>x.alive&&x.tok===F.t);if(e)ents.push(e)}else{const e=w.ents.find(x=>x.alive&&x.fleet&&x.crewId===F.c.id);if(e)ents.push(e)}}
      if(!ents.length)continue;if(!foes)foes=fgFoesFor(k);const lk=g.ord==='tgt'?fgLock(k):null;if(lk&&lk.type==='ship')foes.add(lk);const anc=fgcAnchor(g,k);
      plan[g.id]={g,k,ents,anc,foes,lk};ents.forEach((e,i)=>{e.fgId=g.id;e.fgSlot=i;e.fgN=ents.length})}
    if(foes)for(const f of foes)all.add(f)}
  w.fgPlan=plan;if(all.size)w.fgFoes=all;
  for(const id in plan)try{fgCaps1(plan[id])}catch(e){console.error(e)}}
// the foe a ship of the group should take, or null
function fgPick(Pn,e){const{g,anc,foes,lk}=Pn;if(!foes||!foes.size)return lk&&lk.alive?lk:null;let best=null,bd=1e12;const ok=f=>f.alive&&W.ents.includes(f)&&!mHid(f,e);
  if(g.ord==='tgt'&&lk&&(lk.type!=='ship'||ok(lk)))return lk;
  const near=(R,from)=>{for(const f of foes){if(!ok(f))continue;const atk=f.ai&&(f.ai.tgt===e||(anc.e&&f.ai.tgt===anc.e)||Pn.ents.includes(f.ai.tgt));const d=d3(f,from);if(!atk&&d>R)continue;const s=atk?d*.5:d;if(s<bd){bd=s;best=f}}return best};
  if(g.ord==='attack')return near(1e12,e);
  if(g.ord==='spread')return near(FG.fireR,e);
  return near(g.ord==='guard'?FG.guardR:FG.defR,anc)}
// where in the group's shape a ship sits
function fgSlot(Pn,e,cap){const{g,anc}=Pn,i=e.fgSlot||0,n=Math.max(1,e.fgN||1);
  if(g.ord==='spread'){const a=i/n*TAU+(g.id.length%7);return{x:anc.x+Math.cos(a)*FG.spreadR,y:anc.y+((i%3)-1)*160,z:anc.z+Math.sin(a)*FG.spreadR}}
  const r=cap?FG.cslot+380*Math.floor(i/4):FG.slot+90*Math.floor(i/6),a=i*(TAU/Math.min(n,cap?4:6))+.6;return{x:anc.x+Math.cos(a)*r,y:anc.y+(cap?120:40)*((i%3)-1),z:anc.z+Math.sin(a)*r}}
// a capital ship of a group: the move point and battery target its owner would set at the consoles (none while a pilot is on its bridge)
function fgCaps1(Pn){for(const e of Pn.ents){if(!e.tok)continue;const t=e.tok;if(Object.values(S.pilots||{}).some(P=>P&&P.docked==='bridge'&&P.bridgeId===t.id)||(W.bridge&&W.bridge.f===e))continue;const C=fctl(t);if(C.helm==='manual')continue;C.fgSet=1;
    if(t.dest&&t.dest!==t.sector)continue;const f=fgPick(Pn,e);
    if(f){C.tgt=f;C.lanceMode='target';if(isCar(t))C.flights='attack';const d=d3(f,e),R=isEsc(t)?TORP_RANGE*.8:2200;if(d>R){const k=(d-R*.8)/d;C.movePt={x:e.x+(f.x-e.x)*k,y:e.y+(f.y-e.y)*k,z:e.z+(f.z-e.z)*k}}else C.movePt=null}
    else{if(C.lanceMode==='target')C.lanceMode='auto';C.tgt=null;if(isCar(t))C.flights='escort';const s=fgSlot(Pn,e,true);C.movePt=d3(s,e)>450?s:null}}}
// a crew of a group
function fgThink(e,dt){const ai=e.ai;e.mining=null;e.thrusting=false;e.boosting=false;ai.t-=dt;e.life+=dt;const B=fgBase(e.crewR),c=B&&B.crew.find(x=>x.id===e.crewId);if(!c){despawn(e);return}
  // on the way out: to the gate for the next jump
  const k=fgK(B.pid),g=c.fg&&fgGroup(k,c.fg),want=g?fgWant(g,k):B.sid;
  if(c.fgAt!==want){const n=fgNext(c.fgAt,want),gt=n&&(GATES[W.sid]||[]).find(x=>x.to===n);if(gt){const hurt=W.t-e.lastHit<2;if(hurt&&ai.tgt&&ai.tgt.alive&&W.ents.includes(ai.tgt)&&W.fgFoes&&W.fgFoes.has(ai.tgt)){fight(e,ai.tgt,dt);return}
      const d=steer(e,gt.x,gt.y,gt.z,dt,true);faceTo(e,gt,dt);e.boosting=d>1500;return}}
  const Pn=g&&W.fgPlan&&W.fgPlan[g.id];if(!Pn){brake(e,dt);return}
  if(ai.t<=0||!(ai.tgt&&ai.tgt.alive&&W.ents.includes(ai.tgt))){ai.t=.5;ai.tgt=fgPick(Pn,e)}
  if(ai.tgt&&(ai.tgt.type!=='ship'||ai.tgt.alive)){fight(e,ai.tgt,dt);return}
  const s=fgSlot(Pn,e,false),M=Pn.anc;holdSlot(e,M,s.x,s.y,s.z,dt,.8);const v=hyp(e.vx,e.vy,e.vz);if(v>15)faceDir(e,e.vx,e.vy,e.vz,dt);else faceTo(e,{x:s.x*2-M.x,y:s.y,z:s.z*2-M.z},dt)}
{const o=crewThink;crewThink=function(e,dt){if(e&&e.fleet){try{fgThink(e,dt)}catch(err){console.error(err)}return}return o.apply(this,arguments)}}
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{if(W&&!NET.cl&&S&&!S.training&&!S.unb){W.fgT=(W.fgT||0)-dt;if(W.fgT<=0){W.fgT=FG.scan;fgSyncWorld();fgScan()}}}catch(err){console.error(err)}return r},'1490_fleetcmd');}
// a group's foes can be hit by the 'player' side's guns in this system (not while judging foes)
{const o=hostE;hostE=function(a,e){if(!FG_SCAN&&a==='player'&&e&&W&&W.fgFoes&&W.fgFoes.has(e))return true;return o.apply(this,arguments)}}
// what a group's ships do to a foe is the owner's
{const o=dmgRec;dmgRec=function(e,src,at,d){try{if(e&&W&&W.fgFoes&&W.fgFoes.has(e)&&at&&typeof at==='object'&&!at.gk&&at.src&&!at.src.isPlayer&&!at.src.rp){const k=fgOwnerOfEnt(at.src);if(k&&!isMe(k))at.gk=k}}catch(err){}return o.apply(this,arguments)}}
{const o=shipLabel;shipLabel=function(e){if(e&&e.fleet){try{const B=fgBase(e.crewR),c=B&&B.crew.find(x=>x.id===e.crewId),g=c&&c.fg&&fgGroup(fgK(B.pid),c.fg);return`${e.pname} · ${g?g.name+' group':'heading home'} (${CLASSES[e.cls].name})`}catch(x){}}return o.apply(this,arguments)}}
// ---- what the Command screen shows (host computes it, as the pilot)
function fgWhere(g,k){const w=fgWant(g,k),n=w&&DEF[w]?DEF[w].name:'?';if(g.ord==='guard'&&g.gd){const G=g.gd;const nm=G.k==='p'?(fgK(G.pid)===k?'you':(S.pilots[G.pid]||{}).name||'a pilot'):G.k==='c'?((S.frigates||[]).find(t=>t.id===G.id)||{}).name||'a capital ship':G.nm||'a ship';return`Guarding ${nm} · ${n}`}
  return g.where==='follow'?`Following you · ${n}`:`Deployed to ${n}`}
function fgView(){const k=fgK(pkey()),P=S.player,L=fgOf(k),used=new Set();for(const g of L)for(const r of g.mem)used.add(r);
  const memV=(ref,g)=>{const F=fgFind(ref),want=fgWant(g,k);if(!F)return{ref,name:'(gone)',sub:''};
    if(F.t){const t=F.t,on=t.sector===want;return{ref,name:t.name,sub:`${capName(t)} · hull ${Math.round(t.hull/capHullMax(t)*100)}% · ${DEF[t.sector].name}${on?'':' → '+DEF[want].name}`,cap:1}}
    const c=F.c,on=c.fgAt===want;return{ref,name:c.name,sub:`${CLASSES[c.cls]?CLASSES[c.cls].name:c.cls} from ${F.B.name} · ${c.laid?'laid up (no Alloy Plate at its base)':DEF[c.fgAt]?DEF[c.fgAt].name+(on?'':' → '+DEF[want].name):''}`}};
  const groups=L.map(g=>({id:g.id,name:g.name,where:g.where,sys:g.sys,ord:g.ord,gd:g.gd?(g.gd.k==='p'?(fgK(g.gd.pid)===k?'me':'p:'+g.gd.pid):g.gd.k==='c'?'c:'+g.gd.id:'e:'+g.gd.id+':'+g.gd.sid):'',line:fgWhere(g,k),mem:g.mem.map(r=>memV(r,g))}));
  const free=[];for(const t of fgCaps(k))if(!used.has('c:'+t.id))free.push({ref:'c:'+t.id,name:t.name,sub:`${capName(t)} · ${DEF[t.sector].name} · hull ${Math.round(t.hull/capHullMax(t)*100)}%`,cap:1});
  for(const x of fgCrews(k))if(!used.has(x.ref))free.push({ref:x.ref,name:x.c.name,sub:`${CLASSES[x.c.cls]?CLASSES[x.c.cls].name:x.c.cls} · ${x.c.fgRet?'heading back to '+x.B.name:(x.c.job||'idle')+' at '+x.B.name}${x.c.laid?' · laid up':''}`});
  // friendlies to guard: you, pilots online, your capital ships, friendly ships near you
  const fr=[{v:'me',name:'You'}];try{const on=new Set(Object.values(MP.cl||{}).filter(c=>c.ready).map(c=>c.pid));for(const pid in S.pilots||{})if(pid!==k&&on.has(pid))fr.push({v:'p:'+pid,name:(S.pilots[pid].name||'pilot')+' (pilot)'})}catch(e){}
  for(const t of fgCaps(k))fr.push({v:'c:'+t.id,name:t.name+' (your '+capName(t)+')'});
  try{const w=WORLDS[P.sector],me=w&&pilotEntIn(w,k);if(me)inW(w,()=>{const near=W.ents.filter(o=>o.type==='ship'&&o.alive&&o!==me&&!o.isPlayer&&!o.rp&&!o.fleet&&!o.tok&&o.role!=='drone'&&o.role!=='limpet'&&o.role!=='flight'&&d3(o,me)<6000&&!hostE('player',o)).sort((a,b)=>d3(a,me)-d3(b,me)).slice(0,8);
      for(const o of near)fr.push({v:'e:'+o.id+':'+P.sector,name:shipLabel(o)+' · '+fmt(Math.round(d3(o,me)))+' m'})})}catch(e){}
  return{groups,free,fr,here:P.sector,max:FG.max,mmax:FG.memMax}}
// ---- the screen (every pilot's page)
const FGV={v:null,at:0,req:0,msg:''};
function fgSysOpts(sel){const L=Object.keys(DEF).filter(s=>DEF[s]&&!(S.sectors&&S.sectors[s]&&S.sectors[s].hidden)).sort((a,b)=>DEF[a].name.localeCompare(DEF[b].name));return L.map(s=>`<option value="${s}"${s===sel?' selected':''}>${esc(DEF[s].name)}</option>`).join('')}
function fgHtml(v){if(!v)return`<p class="note">Reading your command…</p>`;const ord=Object.keys(FG_ORD).filter(o=>o!=='guard');
  let h=`<div class="fgcmd"><p class="note" style="margin-top:0">Form groups of your crews and capital ships. Tell a group to follow you, deploy it to a system or set it to guard a friendly, then give it its orders. They keep them while you are away.</p>`;
  h+=`<div class="fgbar"><button class="btn sm pri" type="button" data-fcm="new"${v.groups.length>=v.max?' disabled':''}>New group</button><span class="note" style="margin:0">${v.groups.length} of ${v.max} groups</span>${FGV.msg?`<span class="note fgmsg" style="margin:0;color:${/^✓/.test(FGV.msg)?'var(--good,#7fe3a0)':'var(--amber)'}">${esc(FGV.msg)}</span>`:''}</div>`;
  if(!v.groups.length)h+=`<p class="note">No groups yet.</p>`;
  for(const g of v.groups){h+=`<div class="opr fggrp" style="display:block"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>${esc(g.name)} group</b><span>${esc(g.line)} · ${esc(FG_ORD[g.ord]?FG_ORD[g.ord][0]:g.ord)} · ${g.mem.length} ship${g.mem.length===1?'':'s'}</span></div>`;
    h+=`<div class="fbtns" style="margin-top:6px"><span class="note" style="margin:0">Where:</span><button class="btn sm" type="button" data-fcm="fol" data-arg="${g.id}" aria-pressed="${g.where==='follow'}">Follow me</button><button class="btn sm" type="button" data-fcm="here" data-arg="${g.id}">Deploy here</button><select class="fgsel" data-fcm="dep" data-arg="${g.id}" aria-label="Deploy to a system"><option value="">Deploy to…</option>${fgSysOpts(g.where==='deploy'?g.sys:'')}</select>
      <select class="fgsel" data-fcm="gd" data-arg="${g.id}" aria-label="Guard a friendly"><option value="">Guard…</option>${v.fr.map(f=>`<option value="${esc(f.v)}"${g.ord==='guard'&&g.gd===f.v?' selected':''}>${esc(f.name)}</option>`).join('')}</select></div>`;
    h+=`<div class="fbtns" style="margin-top:4px"><span class="note" style="margin:0">Orders:</span>${ord.map(o=>`<button class="btn sm" type="button" data-fcm="ord" data-arg="${g.id}:${o}" aria-pressed="${g.ord===o}" title="${esc(FG_ORD[o][1])}">${FG_ORD[o][0]}</button>`).join('')}<button class="btn sm bad" type="button" data-fcm="dis" data-arg="${g.id}">Stand down</button></div>`;
    h+=g.mem.length?g.mem.map(m=>`<div class="kv fgmem"><span>${m.cap?'⬢':'▲'} ${esc(m.name)}</span><b>${esc(m.sub)}</b><button class="btn sm" type="button" data-fcm="rm" data-arg="${g.id}:${m.ref}" aria-label="Take ${esc(m.name)} out of ${esc(g.name)}">✕</button></div>`).join(''):`<p class="note" style="margin:4px 0 0">Empty: add ships from the list below.</p>`;h+=`</div>`}
  h+=`<div class="h3" style="margin-top:12px">Unassigned</div>`;
  h+=v.free.length?v.free.map(f=>`<div class="kv fgmem"><span>${f.cap?'⬢':'▲'} ${esc(f.name)}</span><b>${esc(f.sub)}</b>${v.groups.map(g=>`<button class="btn sm" type="button" data-fcm="add" data-arg="${g.id}:${f.ref}"${g.mem.length>=v.mmax?' disabled':''}>+ ${esc(g.name)}</button>`).join('')}</div>`).join(''):`<p class="note">Every crew and capital ship you have is in a group. Hire crews at your bases; build capital ships at a Station's slip.</p>`;
  h+=`<p class="note" style="margin-top:10px">⬢ capital ship · ▲ crew. A crew in a group leaves its job (taken out, it flies home and goes back to it) and jumps a system every ${FG.hop} s. Capital ships jump on their own drives. A capital whose bridge you are standing on is yours to fly. Crews fight in systems a pilot has open; capital ships fight anywhere.</p></div>`;
  return h}
function fgSend(a,arg){if(NET.cl){netSend({t:'fcm',a,arg:String(arg||'')});FGV.req=0;return}const r=fgAct(a,arg);FGV.msg=r||'';FGV.v=fgView();fgPaintAll()}
function fgOpen(){return!!((W&&W.bridge&&W.bridge.panel==='cmd')||(typeof LR!=='undefined'&&LR&&LR.panel==='cmd')||(document.getElementById('fcmPanel')&&!document.getElementById('fcmPanel').hidden)||(typeof cvConTab!=='undefined'&&cvConTab==='cmd'&&cvConOpen()))}
function fgPaint(el){if(!el)return;const ae=document.activeElement;if(ae&&ae.tagName==='SELECT'&&el.contains(ae))return;const h=fgHtml(FGV.v);if(el._h!==h){el.innerHTML=h;el._h=h}}
function fgPaintAll(){try{fgPaint(document.getElementById('fcmHost'));const p=document.getElementById('fcmPanel');if(p&&!p.hidden)fgPaint(p.querySelector('.fgbody'));if(typeof LR!=='undefined'&&LR&&LR.panel==='cmd')lrPanelDraw()}catch(e){console.error(e)}}
function fgRefresh(force){if(!S||!S.player)return;if(NET.cl){const now=performance.now();if(force||now-FGV.req>1500){FGV.req=now;netSend({t:'fcm',a:'view',arg:''})}}else FGV.v=fgView();fgPaintAll()}
document.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('[data-fcm]');if(!b||b.tagName==='SELECT'||b.disabled)return;ev.preventDefault();const a=b.dataset.fcm;
  if(a==='close'){fgPanel(false);return}if(a==='open'){fgPanel(true);return}try{SFX.clunk&&SFX.clunk()}catch(e){}fgSend(a,b.dataset.arg)});
document.addEventListener('change',ev=>{const s=ev.target;if(!s||s.tagName!=='SELECT'||!s.dataset||!s.dataset.fcm||!s.value)return;const a=s.dataset.fcm,v=s.value;s.blur();fgSend(a,s.dataset.arg+':'+v)});
setInterval(()=>{try{if(running&&fgOpen())fgRefresh(false)}catch(e){}},1000);
// the stand-alone screen (a corvette's console, or anywhere without a console of its own)
function fgPanel(on){let el=document.getElementById('fcmPanel');if(!el){el=document.createElement('div');el.id='fcmPanel';el.className='fcmpanel';el.hidden=true;
    el.innerHTML=`<div class="fgh"><b>Command · fleet groups</b><button class="btn sm" type="button" data-fcm="close" aria-label="Close the Command screen">✕</button></div><div class="fgbody"></div>`;document.body.appendChild(el)}
  el.hidden=!on;if(on){try{freeLook()}catch(e){}fgRefresh(true)}return el}
(()=>{const s=document.createElement('style');s.textContent=`.fcmpanel{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(900px,94vw);max-height:84vh;overflow:auto;z-index:60;background:rgba(10,13,18,.95);border:1px solid rgba(240,178,74,.5);border-radius:10px;padding:12px 16px;color:#dfe5ee;font-size:13px}
.fcmpanel[hidden]{display:none}.fcmpanel .fgh{display:flex;align-items:center;gap:8px;margin-bottom:6px}.fcmpanel .fgh b{flex:1;font-family:var(--f-display,inherit);letter-spacing:.06em;text-transform:uppercase}
.fgcmd .fgbar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:4px 0 8px}.fgcmd .fggrp{margin:6px 0}.fgcmd .fgmem{display:flex;gap:8px;align-items:center;margin:3px 0;flex-wrap:wrap}.fgcmd .fgmem span{min-width:150px}.fgcmd .fgmem b{flex:1;font-weight:500;opacity:.85}
.fgcmd .fgsel{background:rgba(20,26,34,.95);color:#dfe5ee;border:1px solid rgba(255,255,255,.2);border-radius:6px;padding:3px 6px;font-size:12px;max-width:220px}.fgcmd .fbtns{display:flex;gap:4px;flex-wrap:wrap;align-items:center}`;document.head.appendChild(s)})();
// ---- the guest asks the server; the server answers with its view
{const o=hostRecv;hostRecv=function(L,m){if(m&&(m.t==='fcm'||m.t==='fglk')&&NET.host){try{const c=MP.cl[L.peer],pid=c&&c.ready&&c.pid,P=pid&&S.pilots[pid];if(!P)return;
      if(m.t==='fglk'){MP.fglk=MP.fglk||{};MP.fglk[pid]=m.tg?String(m.tg).slice(0,64):null;return}
      const a=String(m.a||'').slice(0,8),arg=String(m.arg||'').slice(0,80);const r=runAs(pid,()=>fgAct(a,arg));const v=runAs(pid,()=>fgView());send(c.L,{t:'fcmv',v,msg:r||''})}catch(err){console.error(err)}return}
  return o.apply(this,arguments)}}
{const o=clientRecv;clientRecv=function(m){if(m&&m.t==='fcmv'){try{FGV.v=m.v;if(m.msg)FGV.msg=m.msg;FGV.at=performance.now();fgPaintAll();if(m.msg)flash(m.msg,!/^✓/.test(m.msg))}catch(e){console.error(e)}return}return o.apply(this,arguments)}}
// a guest's locked target reaches the server (for Attack my target), when it changes and every few seconds
const FGL={tg:0,at:0};
setInterval(()=>{try{if(!NET.cl||!S||!S.player||!W||!running)return;const T=W.tgt&&W.tgt.ref&&['ship','station','works','outpost'].includes(W.tgt.kind)?netTid(W.tgt.ref):0,now=performance.now();
  if(T!==FGL.tg||now-FGL.at>5000){FGL.tg=T;FGL.at=now;netSend({t:'fglk',tg:T||0})}}catch(e){}},700);
// ---- the bridge: a Command tab on your own capital's consoles
function fgCanCmd(t){if(!t||t.cmd)return false;try{if(fGuest(t))return false}catch(e){}return t.owner?t.owner===(curPid()||'me'):t.side==='player'}
{const o=fcTabs;fcTabs=function(t){const T=o.apply(this,arguments);try{if(fgCanCmd(t)&&!T.some(x=>x[0]==='cmd'))return T.concat([['cmd','Command']])}catch(e){}return T}}
{const o=renderConsole;renderConsole=function(full){const B=W&&W.bridge;if(!B||B.panel!=='cmd')return o.apply(this,arguments);try{const t=B.f.tok;if(!fgCanCmd(t)){B.panel='strat';return o.call(this,true)}
    $('fcTitle').textContent=`${t.name} · Command`;$('fcSub').textContent=`${DEF[W.sid].name} · fleet groups`;
    if(full||!$('fcmHost')){$('fcTabs').innerHTML=fcTabs(t).map(([k,n])=>`<button class="tab" type="button" data-fc="tab:${k}" aria-selected="${k==='cmd'}">${n}</button>`).join('');$('fcBody').innerHTML='<div id="fcmHost"></div>';FGV.msg='';fgRefresh(true)}
    else fgPaint($('fcmHost'))}catch(e){console.error(e)}}}
// ---- a corvette: a Command tab on its console (opens the Command screen); the console opens with no modules too
{const o=cvConTabs;cvConTabs=function(P){const T=o.apply(this,arguments);if(P&&P.cls==='corvette'&&!T.some(x=>x[0]==='cmd'))T.push(['cmd','Command']);return T}}
{const o=cvConRender;cvConRender=function(){if(cvConTab!=='cmd')return o.apply(this,arguments);const el=$('cvCon');if(!el||el.hidden)return;const save=cvConTab;cvConTab='__';o.apply(this,arguments);cvConTab=save;
  const body=el.querySelector('.cvc-body');if(!body)return;for(const b of el.querySelectorAll('[data-cv=tab]')){const on=b.dataset.arg==='cmd';b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}
  const v=FGV.v,h=`<p class="note" style="margin-top:0">Fleet groups of your crews and capital ships.</p>${v?v.groups.map(g=>`<div class="kv"><span>${esc(g.name)}</span><b>${esc(g.line)} · ${esc(FG_ORD[g.ord]?FG_ORD[g.ord][0]:g.ord)} · ${g.mem.length}</b></div>`).join('')||'<p class="note">No groups yet.</p>':''}<div class="cvc-row"><button class="btn sm pri" type="button" data-fcm="open">Open the Command screen</button></div>`;
  if(body._h!==h){body.innerHTML=h;body._h=h}if(!v)fgRefresh(false)}}
{const o=cvConToggle;cvConToggle=function(on){try{const P=S.player;if(on&&P&&P.cls==='corvette'&&!P.docked&&!['hangar','tender','intel','prospector','stealth','troops','mining'].some(k=>cvHas(P,k))){
      let el=$('cvCon');if(!el){el=document.createElement('div');el.id='cvCon';el.className='cvcon';el.hidden=true;document.body.appendChild(el);el.addEventListener('click',cvConClick)}cvConTab='cmd';el.hidden=false;cvConRender();return true}}catch(e){console.error(e)}
  return o.apply(this,arguments)}}
// ---- the office of your own Depot or Station: a Command table
const FG_OFF={x:12.6,dz:-3.4};
{const o=DR_SITE.def.plan;DR_SITE.def.plan=function(H){const P=o.apply(this,arguments);try{const R=H.R;if(R&&R.owner==='player'&&P&&P.rooms&&P.rooms.office){const of=P.rooms.office,F=of.y||IW.F,x=FG_OFF.x,z=of.z1+FG_OFF.dz;
      P.prop('maptable',x,z,F,0,{});P.stn('cmdt',x,z-1.2,F,x,z,'Command table','fleet groups: your crews and capital ships',{panel:'cmd',perm:'off',ly:2.2})}}catch(e){lrErr(e)}return P}}
{const o=DR_SITE.def.panelHtml;DR_SITE.def.panelHtml=function(H,k){if(k!=='cmd')return o.apply(this,arguments);if(!FGV.v)fgRefresh(true);
  return`<div class="c-title" style="font-size:19px">Command table</div><div class="c-sub" style="margin:4px 0 8px">Your fleet groups, from ${esc(H.R.name)}</div><div style="text-align:left">${fgHtml(FGV.v)}</div><div class="act" style="justify-content:center;margin-top:8px"><button class="btn" type="button" data-lr="x">Close <kbd>F</kbd></button></div>`}}
{const o=lrPanelDraw;lrPanelDraw=function(){const r=o.apply(this,arguments);try{if(LR&&LR.panel==='cmd'){const el=document.getElementById('lrMenu');if(el){el.style.maxWidth='min(920px,94vw)';el.style.width='min(920px,94vw)';el.style.maxHeight='82vh';el.style.overflow='auto';el.style.top='50%'}}}catch(e){}return r}}
{const o=lrPanel;lrPanel=function(k){if(k==='cmd'){FGV.msg='';FGV.req=0}return o.apply(this,arguments)}}
