// ============================================================ STEP 8a: assassinations on foot (8 Dec 2026; Opus)
// The user's answers, 8 Dec 2026: on foot "When they're home"; "Freelance too"; framing: "Plant a rival's token"; the guard:
// "Elite, scaled by power"; the way out after the kill: "An escape hatch". Design: PLANETFALL_DESIGN.md "Walk around step 8a:
// assassinations on foot". UNTUNED: MAS.
//   HOME     a leader: the home station, while the flagship is there or not flying. A CEO: the works' host station, no shuttle out.
//   IN       the service door lists the throne room / the corporate office; a stealth run, the target in the last room.
//   GUARD    elite guards beside the target (more with the power's share of the galaxy); a CEO's: the maker's security.
//   KILL     shot, cut, or a knockout (a silent kill on the target); then only the maintenance shaft beside him takes you out.
//   AFTER    succession / a new CEO and the share knock; a held black-market contract paid; heat only if identified.
//   FRAME    a rival's agent token (black market) planted at the body: unidentified, the dead leader's power blames that rival.
const MAS={on:true,elite:{n0:2,per:8,hp:1.8,armor:1.6},ceo:3,token:2500,frame:25,hatch:{boom:3,noise:16},tierAdd:1};
function asPowHome(f){const L=leaderOf(f);if(!L)return null;const R=S.stations[FAC_HOME(f)];if(!R||R.owner!==f||R.hull<=0)return null;return(!L.ship||!L.ship.alive||L.ship.sid===FAC_HOME(f))?R:null}
function asCeoHome(m){const c=ceOf(m);if(!c||c.dead)return null;let R=null;try{R=mkAtHome(m)}catch(e){}if(!R||R.hull<=0)return null;return ceoShuttle(m)?null:R}
// the targets at a station R: [{k:'L',f} | {k:'C',m}]
function asTargets(R){const out=[];if(!MAS.on||!R)return out;for(const f of FAC_IDS)if(asPowHome(f)===R)out.push({k:'L',f});for(const m in MAKERS)if(asCeoHome(m)===R)out.push({k:'C',m});return out}
function asName(t){return t.k==='L'?lName(t.f):`${MAKERS[t.m].short} CEO ${ceoName(t.m)}`}
function asWho(t){return t.k==='L'?t.f:MAKERS[t.m].home}
function asContract(t,P){return bmoAll().find(x=>(t.k==='L'?x.k==='kill'&&x.tgt===t.f:x.k==='ceo'&&x.tgt===t.m)&&x.taker&&bmoKeyOk(x.taker,P))||null}
function asMay(t,P){if(P.sworn&&asWho(t)===P.sworn)return`Not your own side: you are sworn to ${sideName(P.sworn)}.`;if(t.k==='L'&&P.sworn&&P.sworn===t.f)return'Not your own leader.';return''}
// ---- the door: the throne room or the office, when they are home
{const o=sabDoorHtml;sabDoorHtml=function(H){let h=o.apply(this,arguments);try{if(NET.cl)return h;const P=S.player,L=asTargets(H.R).filter(t=>!asMay(t,P));if(!L.length)return h;
    const add=`<div class="lab" style="margin:10px 0 6px;text-align:left">${L.some(t=>t.k==='L')?'The throne room':'The corporate office'}</div><div style="text-align:left">${L.map(t=>{const c=asContract(t,P);return`<div style="display:flex;gap:10px;align-items:center;margin:0 0 8px"><div style="flex:1"><b>${esc(asName(t))}</b> is here${c?` <span style="color:#7fe3a0">· your contract: ${fmt(c.pay)} cr</span>`:''}<div class="note" style="margin:2px 0 0">${t.k==='L'?'the hardest room in the game: an elite guard, more for a bigger power':'the maker\'s own security beside the station\'s watch'} · the way out after is a maintenance shaft beside them · ${t.k==='L'?'Severe':'Heavy'} heat if you are seen</div></div><button class="btn pri" type="button" data-lr="asgo" data-arg="${t.k}:${t.k==='L'?t.f:t.m}">Go in</button></div>`}).join('')}</div>`;
    const i=h.lastIndexOf('<div class="note" style="margin:8px 0 0">');return i>0?h.slice(0,i)+add+h.slice(i):h+add}catch(e){lrErr(e)}return h}}
{const d=DR_SITE.def,o=d.panelAct;d.panelAct=function(H,a,arg){if(a==='asgo'){const m=asEnter(H.R,arg);if(m){dockErr=m;try{lrPanelDraw()}catch(e){}}return}return o.apply(this,arguments)}}
function asEnter(R,arg){const P=S.player,[k,id]=String(arg).split(':'),t={k,f:k==='L'?id:null,m:k==='C'?id:null};if(!asTargets(R).some(x=>x.k===t.k&&(x.f||x.m)===(t.f||t.m)))return'They are not here now.';
  const why=asMay(t,P)||sabMay(R,P);if(why)return why;if(!accIn(R,P))return'Pick a way through the door first.';if(S.training)return'Not during training.';if(CTX&&CTX!==NET.me)return'The walk is for the pilot at the dock.';
  const core=R.kind==='core',kind=core||R.pst?'station':'depot',lvl=core?5:R.pst?asbStaLvl(R):0;
  const mis={real:1,stealth:1,noBay:1,as:{t,sid:R.sid,owner:R.owner,stage:1},kind,lvl,owner:R.owner,name:R.name,tier:Math.min(3,sabTier(R)+MAS.tierAdd),A:0,G:sabGar(R),seed:prHash('as'+galSeed()+R.sid+(t.f||t.m))||1,
    alive:H=>S.player.docked==='station'&&S.player.sector===R.sid,done:o=>asDone(o,mis)};
  mis.lay=bdLayout(mis);{const L=mis.lay,O=L.obj,rm=O&&L.rooms.find(r=>r.id===O.room);if(rm)rm.name=t.k==='L'?'Before the throne room':'The executive floor';if(O){O.name=t.k==='L'?'The throne room doors':'The chair\'s office doors';O.sub='F: slip through';O.useTxt='Slip through'}}
  const fr=drFrame(R);if(LR)lrLeave(true);let m='x';try{m=iwEnter(BD_SHIP,{dk:'station',O:fr.O,q:fr.q,sid:R.sid,x:{mis},hello:`Through the service door of ${R.name}. ${asName(t)} is in the ${t.k==='L'?'throne room':'corporate office'} at the end. After the kill the way out is the maintenance shaft beside them. Unseen, nobody knows it was you.`})}catch(e){lrErr(e);LR=null}
  if(m!==''||!LR)return m||'The door would not open.';try{accRun(LR,P)}catch(e){lrErr(e)}return''}
// ---- (8 Dec 2026, the user: "Fable already did corporate office and throne rooms") stage 2 is Fable's concept room
// (16…x_concept.js, cnPlan: an antechamber, then the throne room or the chair's office; P.cn has the target's seat, the guard
// posts, the cover and the way in). Stage 1 (the back rooms) ends at its doors; F there takes you through, the same run.
function asStage2(H){const M=H.mis,A=M.as,X=M.stlOut||{};A.ident1=!!(A.ident1||X.ident||(H.bd&&H.bd.stl&&H.bd.stl.rec>0&&!H.bd.stl.wiped));const R=S.stations[A.sid],t=A.t;
  const mis=Object.assign({},M,{as:Object.assign({},A,{stage:2,set:0}),lay:null,G:.25,done:o=>asDone(o,mis)});delete mis.stlOut;M.asNext=1;bdEnd(H,'retreat');
  const fr=drFrame(R);let m='x';try{m=iwEnter(BD_SHIP,{dk:'station',O:fr.O,q:fr.q,sid:R.sid,x:{mis,cn:t.k==='L'?t.f:'ceo',cnM:t.m},hello:`Through the doors. ${asName(t)} is at the far end. After the kill: the maintenance shaft beside them.`})}catch(e){lrErr(e);LR=null}
  if(m!==''||!LR)feed(m||'The doors would not open.','warn')}
{const o=bdShipPlan;bdShipPlan=function(H){const M=H.mis;if(!M||!M.as||M.as.stage!==2)return o.apply(this,arguments);return asCnPlan(H)}}
function asCnPlan(H){const M=H.mis,P=cnPlan(H),R=P.rooms,ids=Object.keys(R);P.npc=[];P.st=P.st.filter(s=>!s.leave);const C=P.cn,sp=P.spawn||[0,-2.6];
  P.ord=['ante','hall'].filter(id=>R[id]);P.main=P.ord.slice();P.names=P.names||{};P.gk={};P.gw={};P.foes=[];P.posts={};P.keyRoom=null;
  const L={rooms:P.ord.map(id=>({id,name:P.names[id],x0:R[id].x0,x1:R[id].x1,z0:R[id].z0,z1:R[id].z1,y:R[id].y||0,h:R[id].h||4})),doors:[],crates:[],robots:[],posts:{},seed:M.seed,obj:{x:C.target.x,z:C.target.z+1.6,p:[C.target.x,C.target.z],name:'',room:'hall'},retreat:[sp[0],sp[1],0,0,'Back the way you came'],keyRoom:null};P.lay=L;M.lay=L;
  P.stn('retreat',sp[0],sp[1],0,sp[0],sp[1]+1,'Back the way you came','out through the back rooms',{retreat:1,ly:2.6});P.stn('helm',C.target.x,C.target.z+1.6,0,C.target.x,C.target.z,'','',{helm:1,ly:2.3});return P}
{const d=BD_SHIP.def,o=d.post;d.post=function(H,rel,t){const r=o?o.apply(this,arguments):undefined;try{if(H&&H.mis&&H.mis.as&&H.mis.as.stage===2)cnPost(H,rel,t)}catch(e){}return r}}
// ---- the scene: the target (does not fight), the elite detail, the maintenance shaft
function asSetup(H){const M=H.mis,A=M.as,B=H.bd,O=H.st.find(s=>s.helm);if(!O)return;if(A.stage!==2){A.set=1;return}const C=H.Pl.cn;const t=A.t,rm=bdRoomAt(H,O.a[0],O.a[1])||O.room||H.room;
  const spot=(r0,r1,k)=>{for(let i=0;i<24;i++){const a=i*2.4+k,r=r0+(r1-r0)*((i%4)/3),x=O.a[0]+Math.sin(a)*r,z=O.a[1]+Math.cos(a)*r;if(bdNavFree(H,x,z)&&bdRoomAt(H,x,z)===rm&&Math.hypot(x-O.x,z-O.z)>.9)return[x,z]}return null};
  const vp=C?[C.target.x,C.target.z]:spot(.8,2,0)||[O.a[0],O.a[1]],v=bdGuard(H,vp[0],vp[1],Math.atan2(O.x-vp[0],O.z-vp[1]),{room:rm});v.vip=1;v.vipStill=1;v.hp=v.hp*.6;v.armor=0;v.k='guard';if(v.n){v.n.name=asName(t);v.n.sub='the target';v.n.act='idle';if(C&&C.target.n){const tn=C.target.n;Object.assign(v.n,{role:tn.role||'officer',act:tn.act||'idle',sit:!!tn.sit,yaw:tn.yaw||0,y:C.target.y||0});v.yaw=tn.yaw||0;v.y=0;if(tn.sit)v.seat={y:C.target.y||0,act:tn.act||'sit'}}}
  const n=t.k==='L'?MAS.elite.n0+Math.round(MAS.elite.per*Math.max(0,sysCount(t.f))/Math.max(1,Object.keys(S.sectors||{}).length)):MAS.ceo;
  const posts=(C&&C.posts||[]).slice();for(let i=0;i<n;i++){const p=posts.length?posts.shift():spot(2,5,i*1.7+.5);if(!p)continue;const g=bdGuard(H,p[0],p[1],Math.atan2(p[0]-v.x,p[1]-v.z),{room:rm});g.elite=1;g.hp*=MAS.elite.hp;g.armor*=MAS.elite.armor;g.post={x:p[0],z:p[1],yaw:g.yaw}}
  const hp=spot(2.2,4.5,3.1)||spot(1.2,6,1);if(hp)H.st.push({id:'mash',x:hp[0],z:hp[1],y:(H.Pl.rooms[rm]&&H.Pl.rooms[rm].y)||0,a:[hp[0],hp[1]],name:'Maintenance shaft',sub:'after the kill: F hack it open · T blow it (loud)',perm:'all',room:rm,mash:1});
  if(C)for(const f of B.foes.slice()){if(f.vip||f.elite)continue;const i=B.foes.indexOf(f);B.foes.splice(i,1);const j=H.Pl.npc.indexOf(f.n);if(j>=0)H.Pl.npc.splice(j,1)}
  O.name='';O.sub='';A.set=1}
// (9 Dec 2026) the target stays in the seat: stealth's first frame stands every guard up ('ready') and the decks put every
// foe's figure on the floor under it, which left the ruler standing sunk in the throne. Put the seat back after both.
function asSeat(H){const B=H&&H.bd,v=B&&B.foes.find(f=>f.vip);if(!v||!v.seat||v.dead||v.ko||!v.n)return;v.n.y=v.seat.y;v.n.sit=true;v.n.act=v.seat.act;if(v.n.fig){v.n.fig.act=v.seat.act;v.n.fig.sit=true}}
{const o=stlInit;stlInit=function(H){const r=o.apply(this,arguments);try{asSeat(H)}catch(e){lrErr(e)}return r}}
{const o=bdDeckTick;bdDeckTick=function(H){const r=o.apply(this,arguments);try{asSeat(H)}catch(e){lrErr(e)}return r}}
// the target and the chase's runner stand still (no guard's thinking) but can be hit
{const o=bdFoeTick;bdFoeTick=function(H,f,dt){if(f&&(f.vipStill||f.flee)&&!f.dead)return;return o.apply(this,arguments)}}
// a knockout on the target is a silent kill
{const o=stlKO;stlKO=function(H,f,cause){const r=o.apply(this,arguments);try{if(f&&f.vip){f.ko=false;if(f.n)f.n.ko=0;H.mis.asSilent=1}}catch(e){}return r}}
{const d=BD_SHIP.def,o=d.bdTick;d.bdTick=function(H,dt){const r=o.apply(this,arguments);try{const M=H&&H.mis,A=M&&M.as,B=H&&H.bd;if(!A||!B||H.mirror)return r;if(!A.set){asSetup(H);return r}
    const v=B.foes.find(f=>f.vip);if(v&&v.dead&&!M.asKilled){M.asKilled=W.t;bdSay(B,`${asName(A.t)} is dead. Out through the maintenance shaft (F)`);bdSnd('fall',.6);
      H.st.push({id:'asbody',x:v.x,z:v.z,y:v.y||0,a:[v.x,v.z],name:'The body',sub:'F: plant a rival\'s token',perm:'all',room:v.room,asBody:1})}
    if(M.asBoom&&W.t>=M.asBoom){M.asBoom=0;try{stlHear(H,H.x,H.z,MAS.hatch.noise,true)}catch(e){}bdSnd('boom',1);M.asOut=1;bdEnd(H,'win')}}catch(e){lrErr(e)}return r}}
{const d=BD_SHIP.def,o=d.use;d.use=function(H,s){const M=H&&H.mis,A=M&&M.as;if(A&&s&&!H.mirror){const B=H.bd;
    if(s.helm&&A.stage===1){asStage2(H);return true}
    if(s.mash){if(!M.asKilled){bdSay(B,'Not before the job is done');return true}if(!H.hack||H.hack.what!=='mash')bdHackStart(H,'mash',Math.min(2,M.tier|0));else lrPanel('hack');return true}
    if(s.asBody){const P=S.player,tk=P.ftok||{},L=Object.keys(tk).filter(g=>tk[g]>0&&g!==A.t.f&&g!==A.owner);if(M.asFrame){bdSay(B,`${sideName(M.asFrame)}'s token is already on the body`);return true}if(!L.length){bdSay(B,'You carry no rival\'s token (black-market dealers sell them)');return true}
      const g=L[0];tk[g]--;M.asFrame=g;bdSnd('pickup',.5);bdSay(B,`${sideName(g)}'s agent token, left on the body`);return true}
    if(s.retreat&&M.asKilled){bdSay(B,'The way in is watched now: the maintenance shaft (F) beside the body');return true}}return o.apply(this,arguments)}}
{const o=bdGateOpen;bdGateOpen=function(H,id,why){if(id==='mash'&&H&&H.mis&&H.mis.as){H.mis.asOut=1;bdSay(H.bd,'The shaft is open');setTimeout(()=>{if(LR===H)bdEnd(H,'win')},400);return}return o.apply(this,arguments)}}
{const d=BD_SHIP.def,o=d.onKey;d.onKey=function(H,c){const M=H&&H.mis;if(c==='KeyT'&&M&&M.as&&!H.mirror&&H.bd&&!H.bd.down){const s=lrNear();if(s&&s.mash){if(!M.asKilled){bdSay(H.bd,'Not before the job is done');return}if(!M.asBoom){M.asBoom=W.t+MAS.hatch.boom;bdSay(H.bd,'Charge set on the shaft: stand back')}return}}return o.apply(this,arguments)}}
// ---- what follows
function asDone(o,M){if(M.asNext)return;const P=S.player,A=M.as,t=A.t,R=S.stations[A.sid],X=M.stlOut||{},caught=o.res==='down',killed=!!M.asKilled,ident=caught||!!X.ident||!!A.ident1,f=asWho(t);let line='';
  if(killed){const by=ident?null:M.asFrame||null;
    if(t.k==='L'){const L0=leaderOf(t.f),nm=L0?`${L0.title} ${L0.name}`:lName(t.f);try{if(by){relAdd(t.f,by,-MAS.frame,'an assassination');hurtAdd(t.f,by,REL.leader);const L=leaderOf(t.f);if(L){L.grudge=L.grudge||{};L.grudge[by]=(L.grudge[by]||0)+3}}
        else if(!ident){}succession(t.f,'killed',by);const N=leaderOf(t.f);if(N&&N.ship){N.ship.alive=false;N.ship.back=S.T+600}}catch(e){lrErr(e)}
      chron(`${nm} of ${FAC(t.f).name} was killed in the throne room of ${R?R.name:'the home station'}.${by?` The evidence points to ${FAC(by).name}.`:ident?` ${P.name||'A pilot'} was seen.`:' Nobody saw who did it.'}`,'big',[t.f])}
    else{const c=ceOf(t.m),nm=ceoName(t.m);if(c&&!c.dead){const old=c.ceo;c.ceo=pick(CE.ceos.filter(z=>z!==old));c.ceoT=S.T;c.ceoHit=S.T+3600;ceNews(t.m,`'s CEO ${nm} was killed in the corporate office. The board names a new CEO (${c.ceo}).`,true)}}
    const x=asContract(t,P);if(x){const got=bmoPay(x,pkeyOf(P),P);line+=` Contract done: ${bmoClientName(x.by)} pays +${fmt(got)} cr.`}
    try{stEv(P,'assn')}catch(e){}}
  if(ident){try{if(t.k==='L')smHeat(P,t.f,SM.heat.Severe,caught?'caught in the throne room':'an assassination');else bmoHeat(P,f,'Heavy','a CEO killed')}catch(e){}(P.known=P.known||{})[f]=S.T;if(P.xpdrNew)delete P.xpdrNew[f];
    line+=` ${caught?'Caught':'Seen'}: ${sideName(f)} knows your face (${t.k==='L'?'Severe':'Heavy'} heat).`}
  else if(killed)line+=M.asFrame?` Nobody saw you, and ${sideName(M.asFrame)}'s token is on the body.`:' Nobody saw who did it.';
  feed(`${killed?'🗡 '+asName(t)+' is dead.':'You came back out.'}${line}`,killed?'good':caught?'bad':'info');
  if(caught&&R)try{cellStart(P,R,M)}catch(e){lrErr(e)}
  else try{if(!LR&&R&&P.docked==='station'&&P.sector===R.sid){drEnter();const H=LR,s=H&&H.st.find(s=>s.sabDoor);if(s){H.x=s.x;H.z=s.z;H.y=s.y||0;H.room=s.room||H.room}}}catch(e){lrErr(e)}}
// ---- the agent token: a black-market dealer's (on-foot gear, sold from nothing under the vendor exception; the cash moves exactly)
{const o=vdStock;vdStock=function(pl,v){const out=o.apply(this,arguments);try{if(v&&v.kind==='black'&&MAS.on)for(const f of FAC_IDS)out.push({key:'ft:'+f,label:`${sideName(f)} agent's token (to frame them)`,grp:'Ways in',price:MAS.token,qty:-1})}catch(e){lrErr(e)}return out}}
{const o=vdBuy;vdBuy=function(arg){const key=String(arg).split('|')[2]||'',r=o.apply(this,arguments);try{if(/^ft:/.test(key)&&/^✓/.test(r||'')){const P=S.player,f=key.slice(3);P.ftok=P.ftok||{};P.ftok[f]=(P.ftok[f]|0)+1}}catch(e){lrErr(e)}return r}}
// ---- the storyline: Act V
(function(){if(typeof ACTS==='undefined')return;const a=ACTS.find(a=>a.n===5);if(a&&!a.steps.some(s=>s[0]==='v_assn'))a.steps.push(['v_assn','Kill a leader or a CEO on foot, and get out',900,P=>stCt(P,'assn')>=1])})();
// ---- the playtest menu
function ptAsPlace(){try{relInit()}catch(e){}for(const f of['varkesh','ostrova','halcyon']){const L=leaderOf(f);if(!L)continue;if(L.ship){L.ship.sid=FAC_HOME(f)}const R=asPowHome(f);if(R)return{R,f}}return null}
function ptAsIn(k,setup){S.player.sworn=null;let R=null,arg='';if(k==='L'){const q=ptAsPlace();if(!q)return'No leader at home.';R=q.R;arg='L:'+q.f}else{const m=Object.keys(MAKERS).find(m=>{const c=ceOf(m);if(!c||c.dead)return false;let h=null;try{h=mkAtHome(m)}catch(e){}return!!h});if(!m)return'No maker at home.';const t=ceoShuttle(m);if(t)S.traders=S.traders.filter(x=>x!==t);R=mkAtHome(m);arg='C:'+m}
  const e=ptWalk(R.sid);if(e)return e;S.player.accIn={sid:R.sid,until:S.T+1800,how:'stand'};const m2=asEnter(R,arg);if(m2)return m2;if(setup){try{if(!LR.bd)LR.site.def.tick(LR)}catch(err){}asStage2(LR)}try{if(!LR.bd)LR.site.def.tick(LR);LR.site.def.bdTick(LR,.02)}catch(err){lrErr(err)}if(setup)return setup(LR)||'';return''}
function ptAsAtTarget(H){const v=H.bd.foes.find(f=>f.vip);if(!v)return'No target placed.';for(const k in H.gates)H.gates[k].open=true;H.Pl._nav=null;for(const f of H.bd.foes)if(!f.vip&&!f.dead){f.off=true;f.x+=200}{let ok=null;for(const a of[0,Math.PI/2,-Math.PI/2,Math.PI])for(const d of[1.3,1.8,2.3,2.8,3.3,4]){const x=v.x+Math.sin(v.yaw+a)*d,z=v.z+Math.cos(v.yaw+a)*d,fl=!ok&&lrFloorAt(H.Pl,x,z,v.y||0);if(fl&&bdNavFree(H,x,z)&&lrFreeAt(H,x,z,fl.y))ok=[x,z]}H.x=ok?ok[0]:v.x;H.z=ok?ok[1]:v.z+1.4}H.room=v.room;H.y=v.y||0;ptFace(H,v.x,v.z);return''}
if(typeof PT_J!=='undefined'){PT_J.push(
  ['as_door','Assassination','A leader at home: the service door of a home station','the door lists the throne room; Go in',()=>{const q=ptAsPlace();if(!q)return'No leader at home.';S.player.sworn=null;const m=ptWalk(q.R.sid);if(m)return m;S.player.accIn={sid:q.R.sid,until:S.T+1800,how:'stand'};const s=LR.st.find(s=>s.sabDoor);if(!ptStand(s))return'No service door.';lrUseS(s);return''}],
  ['as_run','Assassination','A throne room run from the start','the garrison on watch, the elite detail at the end, then the maintenance shaft',()=>ptAsIn('L')],
  ['as_kill','Assassination','In the throne room, the target in front of you (the detail away)','J: a silent kill; F at the body plants a token; the shaft (F or T) takes you out',()=>ptAsIn('L',ptAsAtTarget)],
  ['as_ceo','Assassination','A CEO in the corporate office, in front of you','the maker\'s security away; the shaft out after',()=>ptAsIn('C',ptAsAtTarget)]);
  if(typeof PT_STORY!=='undefined')PT_STORY.push(['v_assn','as_kill'])}
