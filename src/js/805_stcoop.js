// ============================================================ STEP 6: co-op on stealth runs (the user, 7 Dec 2026: "Yup")
// Sabotage, heists and jailbreaks with co-op pilots, on the co-op boarding (16…dd_bdcoop.js) as the wreck walks do (16…m_wkcoop.js).
// Host-authoritative: the host's game runs every guard, camera and door; each guest walks their own body in a copy of the same back
// rooms (the layout goes with the join) and sends their place, aim and shots. What stealth adds:
//   JOINING   the host's run is announced to pilots docked at the same station ('stco'); a guest's service door there offers
//             "Follow <host> in". The host's way through the door covers them. No companies (as on every stealth run).
//   SEEN      guards, robots and cameras see guests by the same rules as the host (the cone, the fill, the mask, a uniform).
//             Each pilot has their own witnesses (f.witM[pid]) and their own recordings: identified or not is per pilot.
//   NOISE     a guest's footsteps are heard as the host's are (by the floor; running loud, crouched quiet); their shots too.
//   NON-LETHAL  a guest's X (stun) and right-click (a knockout from behind) and O (the mask) reach the host and work as the host's do.
//   LOOT      each pilot their own: a vault's credits are shared between the pilots inside when it is cracked; a copied design or war
//             picture is copied for each; at a prototype lab a guest's F takes what is left, up to what they carry, into their own bag.
//   OUT       a guest who leaves by the way in, or is inside when the run ends, comes out: their armour worn, supplies spent, goods
//             to their own stash, and their own heat, standing and known face if identified. A guest down inside when it ends is
//             caught: their own cell at that station (stage 4). The host down: the guests still inside are caught too.
// UNTUNED: STC.
const STC={co:3};
// the colony a run is at (colony service doors, 8 Dec 2026), else null
function stcCol(H){const M=H&&H.mis;return M&&M.sab&&M.sab.col!=null?M.sab.col:M&&M.colJail!=null?M.colJail:null}
function stcRun(H){return!!(H&&H.mis&&H.mis.stealth&&H.mis.real&&!H.mirror)}
// ---- the host: announce the run to pilots docked here
function stcAnnounce(H,on){if(!NET.host)return;const m=on&&H&&H.mis?{t:'stco',on:1,sid:H.sid,name:H.mis.name,host:S.player.name||MP.name,what:(H.mis.sab&&H.mis.sab.what)||(H.mis.hs&&H.mis.hs.what)||(H.mis.jail?'jail':''),col:stcCol(H)}:{t:'stco',on:0};
  for(const c of readyCl()){const P=S.pilots[c.pid];if(!on||P&&P.sector===H.sid&&P.docked)send(c.L,m)}}
function stcJoin(c,m){const H=LR,pid=c.pid,P=bdcFrom(c),no=s=>send(c.L,{t:'bdno',m:s});if(!P)return;
  if(!stcRun(H)||!H.bd||H.bd.down)return no('The host is not inside anywhere just now.');if(m.sid!==H.sid)return no('The host is inside somewhere else.');{const col=stcCol(H);if(col!=null){if(P.docked!=='col'||P.colId!==col)return no('Land at that colony first.')}else if(P.sector!==H.sid||P.docked!=='station')return no('Dock at that station first.')}
  H.bd.mates=H.bd.mates||{};if(H.bd.mates[pid])return;
  const gs=BRD.gren.order.includes(m.gsel)?m.gsel:'frag',og=bdGrenPick;let B2=null;bdGrenPick=()=>gs;try{const Hm=Object.create(H);runAs(pid,()=>{B2=bdNew(Hm);B2.stun=!!bdFoot().stun})}finally{bdGrenPick=og}B2.drone=null;B2.dst=[];B2.stl=Object.create(H.bd.stl);Object.assign(B2.stl,{spd:0,ko:0,kill:0,rec:0,noise:0});
  const sp=H.Pl.spawn,k=Object.keys(H.bd.mates).length+1,x=sp[0]+(k%2?1.4:-1.4),z=sp[1]+.2;let col=[.6,.7,.8];try{col=hexRGB(coCol(pid))}catch(e){}
  const L=iwLivery('ally','pilot',1,col);L.A=mixC(col,[.45,.47,.52],.3);L.B=scaleC(col,.6);
  const nn={x,z,y:0,yaw:Math.PI,name:String(P.name||'pilot'),sub:'with you',sp:1,ph:k*2.1,fig:{L,act:'ready',sc:1,bw:1,tint:new Float32Array([1,1,1]),ph:k,sit:false}};
  const M={pid,mate:1,name:nn.name,x,z,y:0,yaw:Math.PI,pitch:0,crouch:0,ex:0,ez:0,ey:0,B:B2,A:0,n0:0,dead:false,down:false,nn,n:nn,lastU:W.t,lastShot:-9,fxq:[],evq:[],seen:{},coT:0,c,st:1,stepD:0,sx:x,sz:z,cash:0};
  H.bd.mates[pid]=M;H.guests=(H.guests||[]).concat([nn]);const Mi=H.mis;
  send(c.L,{t:'bdin',st:1,M:{stealth:1,name:Mi.name,owner:Mi.owner,tier:Mi.tier||0,kind:Mi.kind,lvl:Mi.lvl||0,lay:Mi.lay,sid:H.sid,hs:Mi.hs?{what:Mi.hs.what}:null,sab:Mi.sab?{what:Mi.sab.what}:null,jail:Mi.jail?1:0,col:stcCol(H),militia:Mi.militia?1:0},n:0,x,z,host:S.player.name||MP.name});
  bdSay(H.bd,`${nn.name} is inside with you`);bdSnd('order')}
{const o=bdcJoin;bdcJoin=function(c,m){if(m&&m.st){stcJoin(c,m);return}return o.apply(this,arguments)}}
// ---- what the guards see of a guest, and what a guest's feet sound like
function stcPerceive(H,f){const B=H.bd;if(!B.mates)return;const rb=f.k==='robot',K=rb?STL.r:STL.g,up=[f.x,(f.y||0)+(rb?1.5:1.45),f.z],t=W.t;
  for(const M of bdMates(B)){if(M.down||!M.st)continue;const Hm=bdcProxy(H,M);M.B.crouch=M.crouch;let s=null,g=0;runAs(M.pid,()=>{s=stlSees(Hm,f,K,up);if(s)g=stlFill(Hm,f,K,s,.15,rb)});
    if(!s)continue;f.sus=Math.min(1,f.sus+g);f.saw=t;f.lx=M.x;f.lz=M.z;if(f.sus>=1){stcSpot(H,f,M);return}
    if(f.sus>=STL.sus.susp){if(f.st<1){f.st=1;f.stT=t;f.atInv=0;f.path=null;stlNote(H,f,'?')}if(f.st===1)f.inv={x:M.x,z:M.z,until:t+30}}}}
function stcSpot(H,f,M){const B=H.bd,t=W.t,rb=f.k==='robot',G0=rb?BRD.r:BRD.g,Hm=bdcProxy(H,M);f.seen=true;f.alertT=Math.min(f.alertT,t+G0.react);f.burst=G0.burst;f.lost=t;f.thr=bdEye(Hm);f.st=3;f.sus=1;f.inv=null;f.srch=null;f.beat=null;f.path=null;
  if(!rb&&!f.called&&!f.callT)f.callT=t+BRD.stir.call;B.stl.spots++;let masked=false;runAs(M.pid,()=>{masked=accMask()});if(!masked){if(rb)M.B.stl.rec++;else(f.witM=f.witM||{})[M.pid]=1}
  bdSnd(rb?'robotSee':'hackBad',rb?bdVol(f.x,f.z):.35);bdSay(B,`${M.name} has been spotted`);stlFx(H,'spot',{f,mate:M.pid})}
{const o=stlPerceive;stlPerceive=function(H,f){const r=o.apply(this,arguments);try{if(!f.seen&&H.bd&&H.bd.mates&&!H.mirror)stcPerceive(H,f)}catch(e){lrErr(e)}return r}}
// cameras: a guest in a camera's cone is recorded (their own recording) and guards are sent
{const o=stlCams;stlCams=function(H,dt){const r=o.apply(this,arguments);try{const B=H.bd;if(!B||!B.mates||H.mirror)return r;const t=W.t,K=STL.cam;
  for(const c of H.cams||[]){if(c.off||c.offT>t||B.alarm)continue;c.susM=c.susM||{};const from=[c.x,c.y,c.z],f={x:c.x,y:c.y-1.45,z:c.z,yaw:c.yaw,st:0},C={fov:K.fov,see:K.see,near:0};
    for(const M of bdMates(B)){if(M.down)continue;const Hm=bdcProxy(H,M);M.B.crouch=M.crouch;let s=null,g=0;runAs(M.pid,()=>{s=stlSees(Hm,f,C,from);if(s)g=stlFill(Hm,f,C,s,dt,true)*K.rate/STL.sus.robot});
      const v=c.susM[M.pid]=s&&t>c.cool?Math.min(1,(c.susM[M.pid]||0)+g):Math.max(0,(c.susM[M.pid]||0)-STL.sus.decay*dt);if(v>=1){c.susM[M.pid]=.5;c.cool=t+K.cool;let masked=false;runAs(M.pid,()=>{masked=accMask()});if(!masked)M.B.stl.rec++;bdSnd('hackBad',.35);bdSay(B,`A camera has ${M.name}: guards are coming to look`);stlDispatch(H,M.x,M.z,K.send,null,false)}c.sus=Math.max(c.sus,v*.999)}}}catch(e){lrErr(e)}return r}}
// the host's run tick: tell the station, the guests' steps, their stun setting, the guests who are down when it all ends
{const d=BD_SHIP.def,o=d.bdTick;d.bdTick=function(H,dt){const r=o.apply(this,arguments);try{if(NET.host&&stcRun(H)){if(W.t>(H.stcCo||0)){H.stcCo=W.t+STC.co;stcAnnounce(H,true)}const B=H.bd,N=STL.noise;
    for(const M of bdMates(B)){if(!M.st)continue;runAs(M.pid,()=>{M.B.stun=!!bdFoot().stun});const dd=Math.hypot(M.x-M.sx,M.z-M.sz);M.sx=M.x;M.sz=M.z;if(dt>0)M.B.stl.spd=(M.B.stl.spd||0)+(clamp(dd/dt,0,12)-(M.B.stl.spd||0))*Math.min(1,dt*8);if(M.down||dd>3)continue;M.stepD+=dd;
      if(M.stepD>BRD.stepLen*.5){M.stepD=0;const R=H.Pl.rooms[bdRoomAt(H,M.x,M.z)],nz=B.stl.noise,nt=B.stl.noiseT;stlHear(H,M.x,M.z,N.floor[stlFloor(R)]*(M.crouch?N.crouch:M.B.stl.spd>4?N.run:1),false,!M.crouch&&M.B.stl.spd>4?N.runSus:1);B.stl.noise=nz;B.stl.noiseT=nt}}}}catch(e){lrErr(e)}return r}}
// guests' J, F at a lab, and the end of their part (they leave by the way in)
{const o=hostRecv;hostRecv=function(L,m){try{if(m&&(m.t==='stko'||m.t==='sthst')){const c=MP.cl[L.peer];if(!c||!c.ready)return;const H=LR,M=H&&H.bd&&H.bd.mates&&H.bd.mates[c.pid];if(!M||M.down||!stcRun(H))return;
      if(m.t==='stko'){const Hm=bdcProxy(H,M);Hm.bd.swing=Hm.bd.swing||-9;bdcQuiet(()=>stlStrike(Hm));return}
      if(m.t==='sthst'){const Y=H.mis.hs,s=H.st.find(q=>q.helm);if(!Y||Y.what!=='proto'||!(H.bd.hs&&H.bd.hs.open)){send(c.L,{t:'wkmsg',m:'The lab is shut: the host opens it.'});return}if(s&&Math.hypot(s.x-M.x,s.z-M.z)>4){send(c.L,{t:'wkmsg',m:'Too far from the lab.'});return}
        const R=S.stations[Y.sid];let got=0;runAs(c.pid,()=>{const P=S.player,bag=wkBag(P);for(const x of hsProtoInv(Y.m,R)){const cap=wkCap(P,null),left=cap-invMass(bag);if(left<=.01)break;const w=Math.max(.01,invMass({[x.k]:1})),n=Math.floor(Math.min(x.n,left/w)*100)/100;if(n<=0)continue;inv.take(x.src==='proto'?ceOf(Y.m).rd.proto:mkStock(R),x.k,n);inv.add(bag,x.k,n);(M.took=M.took||[]).push({src:x.src,k:x.k,n});got+=n}});
        send(c.L,{t:'wkmsg',m:got?`You take ${fmt(Math.round(got*10)/10)} units: they go to your stash when you are out.`:'You can carry no more.'});return}}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// a guest's mask and stun setting (their own kit, on the host's record of them)
{DOCK_ACT.on(["stmask","ststun"],o=>function(act,arg){if(act==='stmask'){bdFoot().mask=arg==='1';dockErr='';return}if(act==='ststun'){bdFoot().stun=arg==='1';dockErr='';return}return o.apply(this,arguments)},'799_travart');}
// loot for the guests: a vault shared between the pilots inside; a copy for each
{const o=hsCrack;hsCrack=function(H){const r=o.apply(this,arguments);try{const B=H.bd,Y=H.mis.hs,L=bdMates(B).filter(M=>M.st&&!M.down);if(!L.length||H.mirror)return r;
    if(Y.what==='vault'&&Y.took.cr>0){const share=Math.floor(Y.took.cr/(L.length+1));for(const M of L)M.cash=(M.cash||0)+share
      // the host hands each guest their share (player to player: the host's credits to the guest's)
      for(const M of L){const P=S.pilots[M.pid];if(!P||!M.cash)continue;const n=Math.min(M.cash,Math.floor(S.player.credits));S.player.credits-=n;P.credits+=n;Y.took.cr-=n;M.cashGot=(M.cashGot||0)+n;M.cash=0}bdSay(B,'The vault is split between you')}
    if(Y.took.data)for(const M of L)M.data=Object.assign({},Y.took.data)}catch(e){lrErr(e)}return r}}
// ---- a guest comes out (by the way in, a lost link, or the run's end): their own reckoning
function stcSettle(H,M,how){const P=S.pilots[M.pid];if(!P||M.done)return;M.done=1;const R=S.stations[H.sid],f=H.mis.owner,X=H.bd.stl,caught=M.down||how==='caught';let msg='';
  runAs(M.pid,()=>{const Q=S.player;try{const F=bdFoot();if(M.B.armorMax)F.ac[M.B.arm]=clamp(M.B.armor/M.B.armorMax,0,1);bdSpent(M.B)}catch(e){lrErr(e)}
    const wit=H.bd.foes.some(g=>g.witM&&g.witM[M.pid]&&(!g.dead||g.ko)),ident=caught||wit||(M.B.stl.rec>0&&!X.wiped),kill=M.B.stl.kill|0,ko=M.B.stl.ko|0;
    if(caught){if(M.cashGot){const n=Math.min(M.cashGot,Math.floor(Q.credits)),o2=hsPurse(R)||'neutral';transfer('player',o2,n)}const bag=wkBag(Q);for(const g of M.took||[]){const n=Math.min(g.n,bag[g.k]||0);if(n<=0)continue;inv.take(bag,g.k,n);const c=H.mis.hs&&ceOf(H.mis.hs.m);inv.add(g.src==='proto'&&c&&c.rd?c.rd.proto:mkStock(R),g.k,n)}}
    else{if(M.data){Q.hsData=Q.hsData||[];Q.hsData.push(M.data)}if((M.took||[]).length)try{wkDeliver(Q,{tgt:{sid:H.sid}})}catch(e){lrErr(e)}}
    if(ident){const H0=SAB.heat,S0=SAB.stand,heat=(caught?H0.caught:0)+H0.ident+kill*H0.kill+ko*H0.ko,st=(caught?S0.caught:0)+S0.ident+kill*S0.kill+ko*S0.ko;try{smHeat(Q,f,heat,caught?'caught on a run':'seen on a run')}catch(e){}try{standAdd(f,-st,'identified on a run',Q)}catch(e){}(Q.known=Q.known||{})[f]=S.T;if(Q.xpdrNew)delete Q.xpdrNew[f]}
    {const cR=stcCol(H)!=null?coById(stcCol(H)):R;if(caught&&cR)try{cellStart(Q,cR,H.mis)}catch(e){lrErr(e)}}
    msg=`${caught?`✕ Caught inside ${H.mis.name}: you wake in a cell.`:`You are back out of ${H.mis.name}.`} ${ident?`${sideName(f)} knows your face.`:'Nobody knows it was you.'}${M.cashGot?` Your share: ${fmt(M.cashGot)} cr.`:''}`});
  try{send(M.c.L,{t:'bdend',res:caught?'down':'win',left:0,msg})}catch(e){}}
{const o=bdcSettle;bdcSettle=function(H,M,lost,how){if(H&&H.mis&&H.mis.stealth&&M&&M.st){stcSettle(H,M,how);return}return o.apply(this,arguments)}}
// the host's run ends: every guest inside comes out with it (caught if they are down, or the host was caught)
{const o=bdEnd;bdEnd=function(H,res,keep){const run=stcRun(H),mates=run&&H.bd&&H.bd.mates?bdMates(H.bd):[];const r=o.apply(this,arguments);
  if(run&&mates.length){try{if(BDC_END&&BDC_END.H===H)BDC_END=null;for(const M of mates){if(res==='down')M.down=true;stcSettle(H,M,res==='down'?'caught':'end')}}catch(e){lrErr(e)}}return r}}
{const o=lrLeave;lrLeave=function(){const H=LR;try{if(NET.host&&stcRun(H))stcAnnounce(H,false)}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// what a guest is sent beside the boarding's snapshot: the ladder, each guard's state, the cameras, their own standing in it
{const o=bdcSnap;bdcSnap=function(H,M){const out=o.apply(this,arguments);try{if(stcRun(H)&&M.st){const B=H.bd,X=B.stl;
    out.stl={lvl:X.lvl,obj:X.obj?1:0,wiped:X.wiped?1:0,rec:M.B.stl.rec|0,ko:M.B.stl.ko|0,kill:M.B.stl.kill|0,bodies:X.bodies|0,stun:M.B.stun?1:0,s:B.foes.map(f=>[f.st|0,Math.round((f.sus||0)*20),f.witM&&f.witM[M.pid]?1:0,f.ko?1:0]),cams:(H.cams||[]).map(c=>[bdcR(c.x),bdcR(c.y),bdcR(c.z),bdcR(c.yaw,100),c.off||c.offT>W.t?-1:c.st|0,c.room])}}}catch(e){lrErr(e)}return out}}
// ---- the guest: following the host in from the service door
function stcCanJoin(R){const on=MP.stco,P=S&&S.player;return!!(NET.cl&&on&&on.on&&on.col==null&&R&&on.sid===R.sid&&P&&P.docked==='station'&&P.sector===R.sid&&!(LR&&LR.mis))}
{const o=sabDoorHtml;sabDoorHtml=function(H){let h=o.apply(this,arguments);try{if(stcCanJoin(H.R)){const on=MP.stco;h=`<div style="display:flex;gap:10px;align-items:center;margin:0 0 12px;padding:8px;border:1px solid #9fe8ff"><div style="flex:1;text-align:left"><b>${esc(on.host)} is inside</b><div class="note" style="margin:2px 0 0">Follow them in: their way through covers you. Each of you has your own witnesses and your own loot.</div></div><button class="btn pri" type="button" data-lr="stcgo" data-arg="1">Follow ${esc(on.host)} in</button></div>`+h}}catch(e){lrErr(e)}return h}}
{const d=DR_SITE.def,o=d.panelAct;d.panelAct=function(H,a,arg){if(a==='stcgo'){if(stcCanJoin(H.R)){netSend({t:'bdjoin',st:1,sid:H.R.sid,gsel:bdGrenPick()});dockErr='Following…'}else dockErr='The host is not inside here now.';try{lrPanelDraw()}catch(e){}return}return o.apply(this,arguments)}}
// in a shared galaxy a guest does not go through a door alone (the host leads, as on wreck walks)
{const o=sabDoorHtml;sabDoorHtml=function(H){const h=o.apply(this,arguments);if(NET.cl&&!stcCanJoin(H.R))return`<div class="c-title" style="font-size:19px">Service door · ${esc(H.R.name)}</div><div class="c-sub" style="margin:4px 0 12px">In a shared galaxy the host goes in first: when ${esc((MP.roster&&MP.roster[0]&&MP.roster[0][1])||'the host')} is inside, follow them from here.</div>`;return h}}
{const o=clientRecv;clientRecv=function(m){try{if(m&&m.t==='stco'){MP.stco=m.on?m:null;if(m.on&&!(MP.stcoT>performance.now())&&S&&S.player&&S.player.docked&&S.player.sector===m.sid){MP.stcoT=performance.now()+60000;feed(`🕶 ${m.host} has slipped through a service door at ${m.name}: follow them in from the door.`,'warn')}return}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
{const o=bdcEnter;bdcEnter=function(m){if(m&&m.st){stcEnter(m);return}return o.apply(this,arguments)}}
function stcEnter(m){const col=m.M.col!=null?coById(m.M.col):null,R=S.stations[m.M.sid];if(!R&&!col){netSend({t:'bdleave'});return}if(LR)try{lrLeave(true)}catch(e){}
  const mis={coop:1,stealth:1,kind:m.M.kind,lvl:m.M.lvl,owner:m.M.owner,name:m.M.name,tier:m.M.tier,lay:m.M.lay,hs:m.M.hs,sab:m.M.sab,jail:m.M.jail,militia:m.M.militia?1:0,A:0,G:0,host:m.host,noBay:1,alive:()=>!!(NET.cl&&MP.host&&(col?S.player.docked==='col':S.player.docked==='station')),done:()=>{}};
  const fr=col?cwFrame(col,'port',S.player):drFrame(R);let r='x';try{r=iwEnter(BD_SHIP,{dk:col?'col':'station',O:fr.O,q:fr.q,sid:m.M.sid,x:{mis,mirror:true,cg:{t:0,shots:[],fig:{},pl:{},start:[m.x,m.z]}},hello:`Through the service door after ${m.host}. Stay unseen: every face they see is a name. ${m.host} works the doors and consoles.`})}catch(err){lrErr(err);LR=null}
  if(r!==''||!LR){netSend({t:'bdleave'});return}LR.x=m.x;LR.z=m.z}
// the guest's copy: the host's word on the ladder, the guards' states, the cameras, their own tally (for the stealth HUD)
{const o=bdcApply;bdcApply=function(H,m){const r=o.apply(this,arguments);try{if(m.stl&&H.mis&&H.mis.stealth){const B=H.bd,X=m.stl;B.stl=Object.assign(B.stl||{noise:0,noiseT:0,spd:0},{lvl:X.lvl,obj:X.obj,wiped:!!X.wiped,rec:X.rec,ko:X.ko,kill:X.kill,bodies:X.bodies});B.stun=!!X.stun;
    X.s.forEach((q,i)=>{const f=B.foes[i];if(!f)return;f.st=q[0];f.sus=q[1]/20;f.wit=q[2];f.ko=q[3]});H.cams=X.cams.map((c,i)=>({i,x:c[0],y:c[1],z:c[2],yaw:c[3],st:c[4]<0?0:c[4],off:c[4]<0,offT:0,room:c[5],kn:1,sus:c[4]>0?.5:0}))}}catch(e){lrErr(e)}return r}}
// the guest's HUD on a stealth run: the stealth HUD from the host's word, and who leads
{const d=BD_SHIP.def,o=d.bdHud;d.bdHud=function(H,c,SF){if(H.mirror&&H.mis&&H.mis.stealth&&H.bd&&H.bd.stl){try{stlHud(H,c,SF);c.textAlign='center';c.font=`600 12px ${SF}`;c.fillStyle='#9fe8ff';c.fillText(`WITH ${String(H.mis.host||'the host').toUpperCase()} · they work the doors and consoles`,VW/2,146)}catch(e){lrErr(e)}return}return o.apply(this,arguments)}}
// the guest's keys on a stealth run: X (stun), O (the mask) go to the host; the right mouse button (a knockout) too, below; F at a prototype lab takes your share
{const d=BD_SHIP.def,o=d.onKey;d.onKey=function(H,c){if(H&&H.mirror&&H.mis&&H.mis.stealth&&H.bd&&!H.bd.down){const B=H.bd;
    if(c==='KeyX'){B.stun=!B.stun;try{bdFoot().stun=B.stun}catch(e){}netSend({t:'act',act:'ststun',arg:B.stun?'1':'0'});bdSay(B,B.stun?'Weapon on STUN':'Weapon on LETHAL');return}
    if(c==='KeyO'){accMaskToggle(H);netSend({t:'act',act:'stmask',arg:accMask()?'1':'0'});return}}return o.apply(this,arguments)}}
// (Matt, 9 Dec 2026) the knockout is the right mouse button (J is the journal): a guest's goes to the host
{const d=BD_SHIP.def,o=d.onMouse;d.onMouse=function(H,b,dn){if(b===2&&H&&H.mirror&&H.mis&&H.mis.stealth&&H.bd&&!H.bd.down){netSend({t:'stko'});bdSnd('sword',.5);return}return o.apply(this,arguments)}}
{const d=BD_SHIP.def,o=d.use;d.use=function(H,s){if(H&&H.mirror&&H.mis&&H.mis.stealth&&s&&s.helm&&H.mis.hs&&H.mis.hs.what==='proto'){netSend({t:'sthst'});dockErr='…';return true}return o.apply(this,arguments)}}
// the playtest menu: co-op is two players (the test is tools/tests/mp_stealth.py)
if(typeof PT_J!=='undefined')PT_J.push(['s_coop','Stealth','Co-op on a stealth run','not in one tab: run tools/tests/mp_stealth.py (host and guest pages over a faked link), or two players docked at one station',()=>'A co-op run needs two players: run tools/tests/mp_stealth.py, or host a shared galaxy, both dock at one station, the host goes through the service door and the guest follows from it.']);
