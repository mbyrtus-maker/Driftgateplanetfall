// Co-op ruin and wreck walks on the galaxy server, per pilot (Matt, 13 Dec 2026: "This should be per pilot. Only the leader works
// the doors, consoles, hacks, the torch, the drone and squad keys. When the leader walks out, or loses the link, the follower comes
// out too [...] And it shouldn't be the 'mining key' it should be F"). PLANETFALL_DESIGN.md, "Co-op walks on the server: per pilot".
// - Every pilot in a walk the server runs works it: a follower's F at a door or console, a lock's puzzle, a downed robot's port, the
//   torch (T, then trace the line), their own drone (Z, B; shown on their screen as the leader's is) and their utility (U) go to the server as the leader's do, and the server
//   works them as that pilot: their body (place, aim, torch, drone, kit, health) is swapped into the run's for the moment it takes,
//   inside runAs(their pid), and swapped back out. A follower's torch and drone tick every step the same way.
// - Each pilot leaves on their own: the way out, a lost link, or going down (their drone drags them out after BRD.downT) ends that
//   pilot's walk only. When the leader leaves and someone is still inside, the first follower still standing becomes the run's
//   leader (their body becomes the run's own); the run ends when the last pilot leaves.
// - A follower's ship waits unhurt outside, as the leader's does.
// - F goes in and F follows (the mining key no longer does either); the follow notice says F.
const SRM_B=['hol','holA','shield','hp','armor','heat','lock','cells','swap','med','medT','lastShot','lastHurt','fireT','trig','lean','crouch','hit','hurt','kick','down','downT','kills','shots','msg','msgT','drone','flash','frag','gren','gsel','cook','wpn','upg','side','swing','takedowns','dst','util','arm','armorMax','abs','aspd','shieldMax','charges','turrets','turret','blown','kit0','cut','charge','kvx','kvz','shoveT','shoveK','shoveDir','stumT','blind','dragK','vented','hide'];
const SRM_H=['hack','rbhI','rbhSec','wkCi','ex','ez','ey','roll','spd'];
const SRM_T=['sruse','srpact','srkey','srtr','srrbh','wkt'];
let SRM_ALL=false;
function srmPut(dst,src,k){if(Object.prototype.hasOwnProperty.call(src,k))dst[k]=src[k];else delete dst[k]}
function srmWalk(H){return!!(H&&!H.mirror&&H.srv&&H.mis&&H.mis.wreck&&H.bd)}
// a follower's stand-in for the server's per-run calls (srvUse, srvPanelSync, srvSay): their own link and their own open screen
function srmR(R,M){const X=M.srvR||(M.srvR={panel:null,mate:1});X.H=R.H;X.c=M.c;X.pid=M.pid;return X}
// a follower's body in the run's place, for fn, as that pilot; then back out
function srmIn(R,M,fn){const H=R.H,B=H&&H.bd;if(!B||M.done)return;const sB={},sH={x:H.x,z:H.z,y:H.y,yaw:H.yaw,pitch:H.pitch,room:H.room,keys:H.keys},hs=M.hs||(M.hs={});
  for(const k of SRM_B)srmPut(sB,B,k);for(const k of SRM_H)srmPut(sH,H,k);
  for(const k of SRM_B)srmPut(B,M.B,k);for(const k of SRM_H)srmPut(H,hs,k);
  H.x=M.x;H.z=M.z;H.y=bdFY(H,M.x,M.z,M.y||H.y||0);H.yaw=M.yaw;H.pitch=M.pitch;H.room=bdRoomAt(H,M.x,M.z)||H.room;H.keys={KeyC:!!M.crouch};
  const o=R.swapM,m0=B.msgT;R.swapM=M;let r;
  try{runAs(M.pid,()=>{r=fn()})}catch(e){lrErr(e)}
  finally{R.swapM=o;const said=B.msgT!==m0&&B.msg?String(B.msg):'';
    for(const k of SRM_B)srmPut(M.B,B,k);for(const k of SRM_H)srmPut(hs,H,k);M.x=H.x;M.z=H.z;M.y=H.y;
    for(const k of SRM_B)srmPut(B,sB,k);for(const k of SRM_H)srmPut(H,sH,k);H.x=sH.x;H.z=sH.z;H.y=sH.y;H.yaw=sH.yaw;H.pitch=sH.pitch;H.room=sH.room;H.keys=sH.keys;
    if(said)M.evq.push(['m',said])}
  try{if(M.B.down&&!M.down){M.down=true;M.dead=true;M.deadT=W.t;try{bdDie(M,H)}catch(e){}bdSay(B,`${M.name} is down`)}
    if(R.swapEnd&&R.swapEnd.M===M){const E=R.swapEnd;R.swapEnd=null;srmOut(R,M,E.res)}}catch(e){lrErr(e)}
  return r}
// a follower's own way out (the way out is the co-op one, 'bdleave'; this is going down, as that pilot)
function srmOut(R,M,res){const H=R.H;if(M.done)return;if(res==='down')M.down=true;wkcSettle(H,M,res);bdcRemove(H,M);
  bdSay(H.bd,res==='down'?`${M.name} went down: their drone dragged them out`:`${M.name} headed out`)}
// what a follower's body does every step on its own: the torch, a breaching charge, their drone and turret, a scout drone's
// eye for traps, and going down (the run's own tick does all of this for the leader's body)
function srmBodyTick(H,dt){const B=H.bd,t=W.t,K=BRD.torch;
  if(B.cut){const c=B.cut,g=H.gates[c.id];c.on=false;if(!g||g.open||B.down||Math.hypot(c.x-H.x,c.z-H.z)>BRD.torchR){B.cut=null;if(g&&!g.open&&!B.down)bdSay(B,'Too far from the door: the torch is out')}
    else if(B.trig){const a=bdCutAim(H,c);let ok=false;if(a)for(const dd of[0,.12,.24]){const p=bdCutAt(c,c.d+dd);if(Math.hypot(a[0]-p[0],a[1]-p[1])<K.tol){ok=true;break}}
      if(ok){c.on=true;c.d+=K.spd*dt*(bdHas(B,'torch')?BRD.util.torch.k:1);c.t=c.d/c.len*BRD.torchT;
        if(c.d>=c.len){B.cut=null;bdGateOpen(H,c.id,'Cut through: the panel drops');const D=c.D;for(const f of B.foes)if(!f.dead&&!f.off&&Math.hypot(f.x-D.x,f.z-D.z)<16){f.seen=true;f.alertT=Math.min(f.alertT,t+.3)}}}
      else if(t>(c.offS||0)){c.offS=t+1.2;bdSay(B,'Off the line: bring the torch back to the bright mark')}}}
  if(!B.cut)B.trig=false;
  if(B.charge&&t>=B.charge.t){const C=B.charge;B.charge=null;B.blown=true;bdGateOpen(H,C.id,'The door is blown');for(const f of B.foes)if(!f.dead&&!f.off&&Math.hypot(f.x-C.x,f.z-C.z)<BRD.util.breach.hear){f.seen=true;f.alertT=Math.min(f.alertT,t+.4)}if(Math.hypot(H.x-C.x,H.z-C.z)<2.2)bdHurtMe(H,30)}
  if(B.drone){bdDroneTick(H,dt);const D=B.drone;if(D&&D.k==='scout'&&!D.dead&&!(D.offT>t))for(const x of H.traps||[])if(x.armed&&!x.seen&&Math.hypot(x.x-H.x,x.z-H.z)<9){x.seen=1;bdSay(B,'Your drone marks a trap ahead')}}
  if(B.turret)bdTurretTick(H);
  if(B.down&&t-B.downT>BRD.downT)bdEnd(H,'down')}
// the first follower still standing, with a live link
function srmNext(R){return bdMates(R.H.bd).find(M=>!M.done&&!M.down&&srvCl(M.pid))||null}
// the leader leaves while someone is still inside: they come out as a follower would, and that follower leads the run from here
function srmPromote(R,M,res){const H=R.H,B=H.bd,old=R.pid,P0=S.pilots[old];
  try{wkcSettle(H,{pid:old,B,down:res==='down'||!!B.down,c:R.c||{L:null},done:0},res)}catch(e){lrErr(e)}
  for(const k of SRM_B)srmPut(B,M.B,k);const hs=M.hs||{};for(const k of SRM_H)srmPut(H,hs,k);
  H.x=M.x;H.z=M.z;H.y=bdFY(H,M.x,M.z,M.y||H.y||0);H.yaw=M.yaw;H.pitch=M.pitch;H.room=bdRoomAt(H,M.x,M.z)||H.room;H.keys={};
  const pan=M.srvR&&M.srvR.panel;bdcRemove(H,M);
  delete SRUN[old];R.pid=M.pid;R.c=M.c;R.lastU=W.t;R.res=null;R.msg=null;R.panel=pan||null;R.tok=M.tok;R.tokT=M.tokT;SRUN[M.pid]=R;H.srv={pid:M.pid};
  R.promoted=true;H.srvKeep=true;
  try{const e=W.ents.find(e=>e.rp===M.pid&&e.alive);if(e&&W.wkOn){W.wkOn.x=e.x;W.wkOn.y=e.y;W.wkOn.z=e.z}}catch(e){}
  bdSay(B,`${(P0&&P0.name)||'Your mate'} ${res==='down'?'went down and was dragged out':'headed out'}: the walk goes on`)}
// ---- the server: a walk's end is one pilot's end while anyone else is inside
{const o=bdEnd;bdEnd=function(H,res,keep){try{if(srvOn()&&!SRM_ALL&&srmWalk(H)){const R=SRUN[H.srv.pid];if(R&&R.H===H&&!R.fin){
      if(R.swapM){R.swapEnd={M:R.swapM,res};return}
      const nx=srmNext(R);if(nx){srmPromote(R,nx,res);return}}}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
{const o=lrLeave;lrLeave=function(){const H=LR;if(H&&H.srvKeep&&srvOn())return;return o.apply(this,arguments)}}
{const o=srvIn;srvIn=function(R,fn){if(R)R.promoted=false;try{return o.apply(this,arguments)}finally{if(R&&R.H)delete R.H.srvKeep}}}
{const o=srvFinish;srvFinish=function(R){if(R&&R.promoted&&!R.ended&&SRUN[R.pid]===R){R.promoted=false;return}return o.apply(this,arguments)}}
{const o=srvEndAll;srvEndAll=function(){SRM_ALL=true;try{return o.apply(this,arguments)}finally{SRM_ALL=false}}}
// ---- the server: what a follower sends, worked as them
function srmAct(R,M,m){const H=LR,X=srmR(R,M),c=M.c;
  if(m.t==='sruse')return srvUse(X,m);
  if(m.t==='srpact')return srvPanelAct(X,m);
  if(m.t==='srkey')return srvKey(X,m);
  if(m.t==='srtr'){const B=H.bd;B.trig=!!m.on&&!!B.cut;return}
  if(m.t==='srrbh'){rbhStart(H,m.i|0);return srvPanelSync(X)}
  if(m.t==='wkt'){const ci=+m.ci,C=H.mis.lay.caches[ci];if(!C)return;const st=H.st.find(q=>q.wkCache===ci||(C.last&&q.helm));
    if(st&&Math.hypot(st.x-H.x,st.z-H.z)>SRV.useR){send(c.L,{t:'wkmsg',m:'Too far from the cache.'});return}
    if(H.bd.foes.some(f=>f.room===C.room&&!f.dead&&!f.off&&f.k!=='robot')){send(c.L,{t:'wkmsg',m:'Not with them still here.'});return}
    send(c.L,{t:'wkmsg',m:wkTakeP(S.player,H.mis,ci,String(m.a||''),wkCap(S.player,H.bd))})}}
{const o=hostRecv;hostRecv=function(L,m){try{if(srvOn()&&m&&SRM_T.includes(m.t)){const c=MP.cl[L.peer];if(c&&c.ready&&!SRUN[c.pid]){const R=srvRunOfMate(c.pid);
      if(R&&!R.fin&&srmWalk(R.H)){const M=R.H.bd.mates[c.pid];if(M&&!M.done&&!M.down){M.c=c;M.lastU=W.t;srvIn(R,()=>srmIn(R,M,()=>srmAct(R,M,m)))}return}}}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// every step: each follower's own torch, charge, drone and turret, as them
{const d=BD_WRK.def,o=d.bdTick;d.bdTick=function(H,dt){const r=o.apply(this,arguments);try{if(srvOn()&&srmWalk(H)&&H.bd.mates){const R=SRUN[H.srv.pid];
      if(R&&R.H===H&&!R.swapM)for(const M of bdMates(H.bd))if(!M.done)srmIn(R,M,()=>bdcQuiet(()=>srmBodyTick(H,dt)))}}catch(e){lrErr(e)}return r}}
// a follower keeps their own drone and drone stash (the co-op join left them at the ship), so their kit counts true when they leave
{const o=wkcJoin;wkcJoin=function(c,m){if(!srvOn()||!srmWalk(LR))return o.apply(this,arguments);const ob=bdNew;let cap=null;
  bdNew=function(){const B=ob.apply(this,arguments);cap={B,d:B.drone,s:B.dst};return B};try{o.apply(this,arguments)}finally{bdNew=ob}
  try{const M=LR&&LR.bd&&LR.bd.mates&&LR.bd.mates[c.pid];if(cap&&M&&M.B===cap.B){M.B.drone=cap.d;M.B.dst=cap.s||[];if(cap.d){cap.d.x=M.x;cap.d.z=M.z}}}catch(e){lrErr(e)}}}
// what each pilot is sent: the leader under their own id (so a new leader keeps their figure), never yourself; a follower's own
// torch cut, their own drone (1415_srvdrone.js draws it) and what they can carry with it
{const o=bdcSnap;bdcSnap=function(H,M){const out=o.apply(this,arguments);try{if(srvOn()&&srmWalk(H)&&out&&Array.isArray(out.pl)){if(out.pl[0])out.pl[0][0]=H.srv.pid;out.pl=out.pl.filter(r=>r[0]!==M.pid);
      if(M.mate){out.srv=1;out.cut=M.B.cut?srvCutOut(M.B.cut):0;if(typeof sdrOut==='function')out.dr=M.B.drone?sdrOut(M.B.drone,M.B):0;if(out.wk)runAs(M.pid,()=>{out.wk.cap=wkCap(S.player,M.B)})}}}catch(e){lrErr(e)}return out}}
// a follower's ship waits unhurt outside, as the leader's does
{const o=damageShip;damageShip=function(e){try{if(srvOn()&&e&&e.rp){const R=srvRunOfMate(e.rp);if(R&&!R.fin&&srmWalk(R.H)){const M=R.H.bd.mates[e.rp];if(M&&!M.done)return}}}catch(x){}return o.apply(this,arguments)}}
// a walk ending clears its own follow notice, not everyone's
{const o=wkcAnnounce;wkcAnnounce=function(H,on){if(!on&&srvOn()&&H&&H.mis&&H.mis.tgt){const m={t:'wkco',on:0,wk:wkTgtKey(H.mis.tgt)};for(const c of readyCl())try{send(c.L,m)}catch(e){}return}return o.apply(this,arguments)}}
// a follower's personal-goods bag works inside the run they followed into (drop back into the site, rearrange)
{const o=pgRunM;pgRunM=function(pid){try{if(pid&&srvOn()&&!SRUN[pid]){const R=srvRunOfMate(pid);if(R&&!R.fin&&R.H&&R.H.mis)return R.H.mis}}catch(e){}return o.apply(this,arguments)}}
// ---- the guest
// a follower on the galaxy server works the place as the leader does: their F, keys, screens and torch go to the server
{const o=bdcEnter;bdcEnter=function(m){const r=o.apply(this,arguments);try{if(m&&m.wk&&!m.srv&&srvCl0()&&LR&&LR.mirror&&LR.mis&&LR.mis.wreck){LR.mis.lead=1;
      flash(`Inside ${m.M.name} with ${m.host}. Doors, consoles, hacks, the torch and your drone work for you as for them; F at a cache fills your own bag. The way out is behind you: you leave when you choose.`)}}catch(e){lrErr(e)}return r}}
// the follow notice: F, and only the walk that ended clears it
{const o=clientRecv;clientRecv=function(m){try{if(m&&m.t==='wkco'){if(!m.on){if(!m.wk||!MP.wkco||MP.wkco.wk===m.wk)MP.wkco=null;return}MP.wkco=m;
      if(!(MP.wkcoT>performance.now())&&S&&S.player&&!S.player.docked&&!LR){MP.wkcoT=performance.now()+60000;feed(`⌖ ${m.host} has gone into ${m.name} on foot: come within 1.5 km and press ${kb('act')} to follow them in.`,'warn')}return}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// F goes in, not the mining key: the mining key's chain (surveys, rigs, a planet's war, the Assault Bay) no longer finds a walk
{const o=prKey;prKey=function(){const a=wkNearWreck,b=wkcCanJoin;wkNearWreck=function(){return null};wkcCanJoin=function(){return null};try{return o.apply(this,arguments)}finally{wkNearWreck=a;wkcCanJoin=b}}}
// the storyline's how-to lines name F
A2_HOW.ii_walk=P=>[`Land beside a ruin you have found and press ${kb('act')} to go in on foot. Pick up a find and carry it out to your ship. With a friend: whoever goes in first, the other comes within 1.5 km and presses ${kb('act')} to follow.`,''];
A2_HOW.iii_board=P=>[`Beside a wreck you have found, press ${kb('act')} to go aboard on foot, pick up its salvage and carry it out to your ship. Counts when you bring it out.`,''];
