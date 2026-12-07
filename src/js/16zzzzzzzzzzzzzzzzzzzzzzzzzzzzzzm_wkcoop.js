// ============================================================ STEP 5b: co-op guests in a ruin or wreck walk (7 Dec 2026)
// The coordinator's brief: guests join the host's walk of the same site; each pilot their own bag; the host runs the fight.
// Built on the co-op boarding (16…dd_bdcoop.js): the host's game runs the robots, scavengers, rivals, traps and doors; a guest
// walks their own body in a copy of the same interior (the layout is sent with the join) and sends their place, aim and shots
// (the boarding's own messages). What differs:
//  - The host's walk is announced to pilots in the same system ('wkco'); a guest close to the host's ship (WKC.joinR) presses the
//    mining key to go in. In a shared galaxy a guest never walks a site alone: the host leads the way in.
//  - Loot: a guest opens a cache with F; the host takes for them, under their own name (runAs), into THEIR bag (P.wkBag on their
//    pilot record, counted by the ledger), up to what THEY can carry; their own salvage record and their own data core. The
//    caches' contents and the guest's bag come back with the host's snapshot.
//  - Leaving: a guest's way out (the tube, a lost link, or the host's walk ending) sends their finds by freighter to THEIR base,
//    or (down) drops them back into the site; their armour wears and their supplies are spent, as on a boarding. No companies.
//  - Traps fire for a guest's step too.
const WKC={co:3,joinR:1500};
// ---- the host
function wkcAnnounce(H,on){if(!NET.host)return;const X=W.wkOn,m=on&&X&&H&&H.mis?{t:'wkco',on:1,wk:wkTgtKey(H.mis.tgt),sec:W.sid,name:H.mis.name,host:S.player.name||MP.name,x:X.x,y:X.y,z:X.z}:{t:'wkco',on:0};
  for(const c of readyCl()){const P=S.pilots[c.pid];if(!on||P&&P.sector===W.sid)send(c.L,m)}}
function wkcJoin(c,m){const H=LR,pid=c.pid,P=bdcFrom(c),no=s=>send(c.L,{t:'bdno',m:s});if(!P)return;
  if(!H||!H.bd||!H.mis||!H.mis.wreck||H.mirror||H.bd.down)return no('The host is not inside anything just now.');if(m.wk!==wkTgtKey(H.mis.tgt))return no('The host is inside somewhere else.');
  if(P.sector!==W.sid||P.docked)return no('Come alongside first.');const X=W.wkOn,ge=W.ents.find(e=>e.rp===pid&&e.alive);if(X&&ge&&hyp(ge.x-X.x,ge.y-X.y,ge.z-X.z)>WKC.joinR)return no('Come closer to the site first.');
  H.bd.mates=H.bd.mates||{};if(H.bd.mates[pid])return;
  const gs=BRD.gren.order.includes(m.gsel)?m.gsel:'frag',og=bdGrenPick;let B2=null;bdGrenPick=()=>gs;try{const Hm=Object.create(H);runAs(pid,()=>{B2=bdNew(Hm)})}finally{bdGrenPick=og}B2.drone=null;B2.dst=[];
  const sp=H.Pl.spawn,k=Object.keys(H.bd.mates).length+1,x=sp[0]+(k%2?1.4:-1.4),z=sp[1]+.2;let col=[.6,.7,.8];try{col=hexRGB(coCol(pid))}catch(e){}
  const L=iwLivery('ally','pilot',1,col);L.A=mixC(col,[.45,.47,.52],.3);L.B=scaleC(col,.6);
  const nn={x,z,y:0,yaw:Math.PI,name:String(P.name||'pilot'),sub:'with you',sp:1,ph:k*2.1,fig:{L,act:'ready',sc:1,bw:1,tint:new Float32Array([1,1,1]),ph:k,sit:false}};
  const M={pid,mate:1,name:nn.name,x,z,y:0,yaw:Math.PI,pitch:0,crouch:0,ex:0,ez:0,ey:0,B:B2,A:0,n0:0,dead:false,down:false,nn,n:nn,lastU:W.t,lastShot:-9,fxq:[],evq:[],seen:{},coT:0,c,wk:1};
  H.bd.mates[pid]=M;H.guests=(H.guests||[]).concat([nn]);const Mi=H.mis;
  send(c.L,{t:'bdin',wk:1,M:{wreck:1,name:Mi.name,owner:Mi.owner,tier:Mi.tier||0,lay:Mi.lay,tgt:Mi.tgt},n:0,x,z,host:S.player.name||MP.name});bdSay(H.bd,`${nn.name} is inside with you`);bdSnd('order')}
{const o=bdcJoin;bdcJoin=function(c,m){if(m&&m.wk){wkcJoin(c,m);return}return o.apply(this,arguments)}}
// a guest's way out: their finds, their kit, their message
function wkcSettle(H,M,how){const P=S.pilots[M.pid];if(!P||M.done)return;M.done=1;let msg='';const ship=W.ents.find(e=>e.rp===M.pid);
  runAs(M.pid,()=>{try{const F=bdFoot();if(M.B.armorMax)F.ac[M.B.arm]=clamp(M.B.armor/M.B.armorMax,0,1);bdSpent(M.B)}catch(e){lrErr(e)}try{msg=wkFinish(S.player,H.mis,M.down?'down':'out',ship)}catch(e){lrErr(e)}});
  try{send(M.c.L,{t:'bdend',res:M.down?'down':'win',left:0,msg:msg||`You are back aboard your ship from ${H.mis.name}.`})}catch(e){}}
{const o=bdcSettle;bdcSettle=function(H,M,lost,how){if(H&&H.mis&&H.mis.wreck){wkcSettle(H,M,how);return}return o.apply(this,arguments)}}
function wkSiteTidy(M){const t=M.tgt;if(t.ru){const s=ruById(t.ru);if(s)s.spent=Object.keys(s.loot||{}).some(k=>s.loot[k]>0)?0:1}else{const w=wkWreckOf(t.sid,t.wr);if(w&&!w.pts.some(p=>oreTotal(p)>0))try{wreckGone(S.sectors[t.sid],w,'empty')}catch(e){}}}
// the host's walk ends: every guest comes out with it
{const o=bdEnd;bdEnd=function(H,res,keep){const wr=!!(H&&H.mis&&H.mis.wreck&&!H.mirror),mates=wr&&H.bd&&H.bd.mates?bdMates(H.bd):[];const r=o.apply(this,arguments);
  if(wr){try{if(BDC_END&&BDC_END.H===H)BDC_END=null;for(const M of mates)wkcSettle(H,M,res);if(mates.length)wkSiteTidy(H.mis)}catch(e){lrErr(e)}}return r}}
{const o=lrLeave;lrLeave=function(){const H=LR;try{if(NET.host&&H&&H.mis&&H.mis.wreck&&!H.mirror)wkcAnnounce(H,false)}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// the host's tick: tell the system, run the guests (the boarding's own), traps under a guest's feet
{const d=BD_WRK.def,o=d.bdTick;d.bdTick=function(H,dt){if(H.mirror)return;const r=o.apply(this,arguments);try{if(NET.host&&H.mis&&H.mis.wreck){if(W.t>(H.wkcCo||0)){H.wkcCo=W.t+WKC.co;wkcAnnounce(H,true)}
    for(const M of bdMates(H.bd)){if(M.down)continue;for(const x of H.traps||[])if(x.armed&&Math.hypot(x.x-M.x,x.z-M.z)<WKW.trapR){x.armed=0;if(x.kind==='mine'){bdSnd('frag',bdVol(x.x,x.z));bdBlast(H,x.x,x.z,WKW.mine.R,WKW.mine.dmg);bdSay(H.bd,`${M.name} stepped on a mine!`)}else{bdSay(H.bd,`${M.name} hit a tripwire: the doors slam shut`);bdAlarm(H)}}}
    bdcHostTick(H,dt)}}catch(e){lrErr(e)}return r}}
// what a guest is sent: the boarding's snapshot, and the caches, their bag, their record, their core, the marked traps
{const o=bdcSnap;bdcSnap=function(H,M){const out=o.apply(this,arguments);try{if(H.mis&&H.mis.wreck){const P=S.pilots[M.pid];let cap=WKW.carry.me,tok=null,core=false;runAs(M.pid,()=>{cap=wkCap(S.player,null);const a=wkTokFor(S.player,H.mis);tok=a?(a.what||'record'):null;core=wkCoreFor(S.player,H.mis)});
    out.wk={c:H.mis.lay.caches.map((c,i)=>wkCacheInv(H.mis.src[i]).map(x=>[x[1],x[2]])),bag:(P&&P.wkBag)||{},cap,tok,core,tr:(H.traps||[]).filter(x=>x.armed&&x.seen).map(x=>[bdcR(x.x),bdcR(x.z)])}}}catch(e){lrErr(e)}return out}}
// a guest takes from a cache: the host does it for them, in their name, if they stand at it
{const o=hostRecv;hostRecv=function(L,m){try{if(m&&m.t==='wkt'){const c=MP.cl[L.peer];if(!c||!c.ready)return;const H=LR,M=H&&H.bd&&H.bd.mates&&H.bd.mates[c.pid];if(!M||M.down||!H.mis||!H.mis.wreck)return;
      const ci=+m.ci,C=H.mis.lay.caches[ci];if(!C)return;const st=H.st.find(q=>q.wkCache===ci||(C.last&&q.helm));if(st&&Math.hypot(st.x-M.x,st.z-M.z)>4){send(c.L,{t:'wkmsg',m:'Too far from the cache.'});return}
      if(H.bd.foes.some(f=>f.room===C.room&&!f.dead&&!f.off&&f.k!=='robot')){send(c.L,{t:'wkmsg',m:'Not with them still here.'});return}
      let r='';runAs(c.pid,()=>{r=wkTakeP(S.player,H.mis,ci,String(m.a||''),wkCap(S.player,null))});send(c.L,{t:'wkmsg',m:r});return}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// ---- the guest
function wkcCanJoin(){const on=MP.wkco,p=W&&W.player,P=S&&S.player;if(!NET.cl||!on||!on.on||!p||!P||P.docked||W.dead||LR||on.sec!==W.sid)return null;return hyp(p.x-on.x,p.y-on.y,p.z-on.z)<WKC.joinR?on:null}
function wkcJoinKey(){const on=wkcCanJoin();if(on){netSend({t:'bdjoin',wk:on.wk,gsel:bdGrenPick()});flash('Going in after '+on.host+'…');return true}return false}
// in a shared galaxy a guest goes in only with the host
{const o=wkWreckEnter;wkWreckEnter=function(t){if(NET.cl){if(!wkcJoinKey())flash('In a shared galaxy the host leads the way in: they go first, you follow.',true);return true}return o.apply(this,arguments)}}
{const o=asbKey;asbKey=function(){try{if(NET.cl&&W&&!LR&&!W.bdAsk&&wkcJoinKey())return true}catch(e){lrErr(e)}return o.apply(this,arguments)}}
addEventListener('keydown',e=>{try{if(e.repeat||!NET.cl||!S||!W||!W.player||LR)return;const tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'||tg.isContentEditable))return;if(!$('dock').hidden)return;if(e.code!==(KEYB.mine||KEY_DEF.mine))return;if(wkcJoinKey()){e.preventDefault();e.stopImmediatePropagation()}}catch(err){lrErr(err)}},true);
{const o=clientRecv;clientRecv=function(m){try{if(m&&m.t==='wkco'){MP.wkco=m.on?m:null;if(m.on&&!(MP.wkcoT>performance.now())&&S&&S.player&&!S.player.docked&&!LR){MP.wkcoT=performance.now()+60000;feed(`⌖ ${m.host} has gone into ${m.name}: come alongside and press ${kb('mine')} to follow.`,'warn')}return}
    if(m&&m.t==='wkmsg'){if(LR&&LR.mirror){dockErr=m.m||'';try{lrPanelDraw()}catch(e){}}return}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
{const o=bdcEnter;bdcEnter=function(m){if(m&&m.wk){wkcEnter(m);return}return o.apply(this,arguments)}}
function wkcEnter(m){const p=W&&W.player;if(!p||LR){netSend({t:'bdleave'});return}W.wkOn={x:p.x,y:p.y,z:p.z,sid:W.sid,coop:1};p.vx=p.vy=p.vz=0;
  const mis={coop:1,wreck:1,tgt:m.M.tgt,lay:m.M.lay,src:[],kind:'wreck',lvl:0,owner:m.M.owner,name:m.M.name,tier:m.M.tier,A:0,G:0,host:m.host,keys:[],alive:()=>!!(W&&W.wkOn&&NET.cl&&MP.host),done:()=>{}};let r='x';
  try{r=iwEnter(BD_WRK,{dk:'board',O:{x:p.x,y:p.y+BD_UP,z:p.z},q:{x:0,y:0,z:0,w:1},sid:W.sid,x:{mis,mirror:true,cg:{t:0,shots:[],fig:{},pl:{},start:[m.x,m.z]}},hello:`Inside ${m.M.name} with ${m.host}. ${m.host} works the doors and consoles; you fight and carry your own finds (F at a cache).`})}catch(err){lrErr(err);LR=null}
  if(r!==''||!LR){W.wkOn=null;netSend({t:'bdleave'});return}LR.x=m.x;LR.z=m.z}
// the guest's copy: nobody in it thinks; the host's word moves them
{const d=BD_WRK.def,o=d.tick;d.tick=function(H){if(!H.mirror)return o.apply(this,arguments);if(!H.bd){const M=H.mis,B=H.bd=bdNew(H);B.A=0;B.G=B.G0=1;B.clear={};B.trail=[];B.allies=[];B.drone=null;B.dst=[];B.sq=0;H.gates={};for(const D of H.Pl.doors)if(D.gate)H.gates[D.gate]={};H.guests=[];H.traps=[]}bdTick(H)}}
{const d=BD_WRK.def,o=d.use;d.use=function(H,s){if(H.mirror){if(s.retreat){netSend({t:'bdleave'});bdSay(H.bd,'Heading out…');return true}
    if(s.wkCache!==undefined||s.helm){H.wkCi=s.helm?H.mis.lay.caches.findIndex(c=>c.last):s.wkCache;dockErr='';lrPanel('wkloot');return true}bdSay(H.bd,`${H.mis.host} works the doors and consoles`);return true}return o.apply(this,arguments)}}
{const d=BD_WRK.def,o=d.panelAct;d.panelAct=function(H,a,arg){if(H.mirror){if(a==='wkt'){netSend({t:'wkt',ci:H.wkCi,a:String(arg)});dockErr='…';lrPanelDraw()}return}return o.apply(this,arguments)}}
{const o=bdcApply;bdcApply=function(H,m){const r=o.apply(this,arguments);try{if(m.wk&&H.mis&&H.mis.wreck){H.cg.wk=m.wk;H.traps=(m.wk.tr||[]).map(([x,z])=>({x,z,armed:1,seen:1}));if(H.panel==='wkloot'&&!(H.cg.wkDrawT>W.t)){H.cg.wkDrawT=W.t+.5;lrPanelDraw()}}}catch(e){lrErr(e)}return r}}
