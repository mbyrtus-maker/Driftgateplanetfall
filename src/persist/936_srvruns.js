// Server-run on-foot runs (PLANETFALL_DESIGN.md, "Guests and every listed feature, through the server"; Matt, 9 Dec 2026: "Server
// runs many at once"). In co-op a guest only follows a host pilot into an on-foot run; the galaxy server's own pilot never goes in,
// so here the server runs a run FOR a guest, as many at once as pilots start. Stage 1: wreck and ruin walks (vault hunt ships too).
// - The server keeps a list of runs (SRUN, by the leading guest's pilot id). Each is an ordinary run object (what LR holds),
//   started inside runAs(pid) so its pilot, world and rewards are that guest's: the solo game's own code makes it.
// - Every step each run is swapped in (LR = that run, inside runAs, the world's wreck marker its own) and stepped with no screen
//   work; its snapshot goes to the leader (and the co-op code sends one to anyone who followed them in). Then it is swapped out.
// - The leader's body is the run's main body: their place, aim, shots, medkits and grenades arrive as co-op input ('bdu') and are
//   applied to it. What only the host did in co-op (doors, consoles, the way out, a cache) comes from the leader as a request.
// - The leader's screen is the co-op guest copy (the mirror), with the leader's own controls.
const SRV={max:10,snap:.12,useR:4.5};
const SRUN={};
function srvOn(){return!!(MP.server&&NET.host)}
// the run swapped in: LR, the pilot (runAs), and the per-world markers a run keeps (W.wkOn for a walk, W.bdOn for a boarding)
function srvIn(R,fn){let r;runAs(R.pid,()=>{const oL=LR,oWk=W.wkOn,oBd=W.bdOn;LR=R.H;W.wkOn=R.wkOn;W.bdOn=R.bdOn;
    try{r=fn()}catch(e){lrErr(e)}finally{if(LR!==R.H)R.ended=true;R.wkOn=W.wkOn;R.bdOn=W.bdOn;LR=oL;W.wkOn=oWk;W.bdOn=oBd}});
  if(R.ended)srvFinish(R);return r}
function srvFinish(R){if(R.fin)return;R.fin=1;delete SRUN[R.pid];
  try{send(R.c.L,{t:'bdend',res:R.res||'win',left:0,msg:R.msg||'You are back aboard your ship.'})}catch(e){}}
function srvCl(pid){return Object.values(MP.cl).find(c=>c.pid===pid&&c.ready)}
// ---- a guest asks to go in
function srvStart(c,m){const pid=c.pid,P=S.pilots[pid],no=s=>{try{send(c.L,m.k==='wk'?{t:'bdno',m:s}:{t:'srdoor',m:s})}catch(e){}};if(!P)return;
  if(SRUN[pid])return no('You are already inside.');
  if(Object.keys(SRUN).length>=SRV.max)return no('The galaxy server is running as many walks as it can just now: try again in a minute.');
  if(m.k==='wk'){if(P.docked)return no('Launch first.');const t0=m.tgt||{},t={};if(t0.ru!=null)t.ru=t0.ru;if(t0.wr!=null){t.wr=t0.wr;t.sid=String(t0.sid||'')}
    const sid=t.ru!=null?(ruById(t.ru)||{}).sid:t.sid;if(!sid||sid!==P.sector)return no('Come alongside first.');
    // somebody already walking it: follow them in instead (the co-op join)
    for(const R of Object.values(SRUN))if(R.H&&R.H.mis&&R.H.mis.wreck&&wkTgtKey(R.H.mis.tgt)===wkTgtKey(t)){srvIn(R,()=>wkcJoin(c,{wk:wkTgtKey(t),gsel:m.gsel}));return}
    let R=null;const oL=LR;LR=null;
    try{runAs(pid,()=>{const oWk=W.wkOn;W.wkOn=null;const og=bdGrenPick,gs=BRD.gren.order.includes(m.gsel)?m.gsel:'frag';bdGrenPick=()=>gs;
        try{if(wkWreckEnter(t)&&LR)R={pid,c,k:'wk',H:LR,wkOn:W.wkOn,lastU:W.t,fxq:[],evq:[]}}finally{bdGrenPick=og;W.wkOn=oWk}})}
    catch(e){lrErr(e)}finally{LR=oL}
    if(!R)return no('The site would not open.');
    R.H.srv={pid};SRUN[pid]=R;const H=R.H,Mi=H.mis;
    send(c.L,{t:'bdin',wk:1,srv:1,M:{wreck:1,name:Mi.name,owner:Mi.owner,tier:Mi.tier||0,lay:Mi.lay,tgt:Mi.tgt},n:0,x:H.x,z:H.z,host:P.name||'you'});return}
  if(m.k==='door'){const go=SRV_DOOR[m.a];if(!go)return no('Not that door.');
    const R0=P.docked==='station'?S.stations[P.sector]:null,col=P.docked==='col'?coById(P.colId):null;if(!R0&&!col)return no('Dock or land there first.');
    let R=null,msg='';const oL=LR;LR=null;
    try{runAs(pid,()=>{const oC=CTX;CTX=NET.me;const og=bdGrenPick,gs=BRD.gren.order.includes(m.gsel)?m.gsel:'frag';bdGrenPick=()=>gs;
        try{msg=go(R0,col,String(m.arg==null?'':m.arg))||''}finally{CTX=oC;bdGrenPick=og}
        if(!msg&&LR)R={pid,c,k:'door',H:LR,wkOn:W.wkOn,bdOn:W.bdOn,lastU:W.t,fxq:[],evq:[]};else if(LR&&!R)lrLeave(true)})}
    catch(e){lrErr(e);msg=msg||'The door would not open.'}finally{LR=oL}
    if(!R)return send(c.L,{t:'srdoor',m:msg||'The door would not open.'});
    R.H.srv={pid};SRUN[pid]=R;const H=R.H,Mi=H.mis;
    send(c.L,{t:'bdin',st:1,srv:1,M:{stealth:1,name:Mi.name,owner:Mi.owner,tier:Mi.tier||0,kind:Mi.kind,lvl:Mi.lvl||0,lay:Mi.lay,sid:H.sid,hs:Mi.hs?{what:Mi.hs.what}:null,sab:Mi.sab?{what:Mi.sab.what}:null,jail:Mi.jail?1:0,col:stcCol(H),militia:Mi.militia?1:0},n:0,x:H.x,z:H.z,host:P.name||'you'});return}
  // the way through a service door (a pass, a bribe, a uniform, standing): the guest's own record, on the server
  if(m.k==='acc'){const R0=P.docked==='station'?S.stations[P.sector]:null;if(!R0)return send(c.L,{t:'srdoor',m:'Dock there first.'});let r='';
    runAs(pid,()=>{const oC=CTX;CTX=NET.me;try{r=accWay(R0,String(m.arg||''))||''}finally{CTX=oC}});return send(c.L,{t:'srdoor',m:r,ok:r?0:1})}
  no('Not yet: the galaxy server runs this on-foot run for nobody yet.')}
// the service door's ways in, each the solo game's own start (sabotage, a heist, an assassination, a jailbreak, a colony's door)
const SRV_DOOR={sabgo:(R,c,a)=>R?sabEnter(R,a):'Not here.',hsgo:(R,c,a)=>R?hsEnter(R,a):'Not here.',asgo:(R,c,a)=>R?asEnter(R,a):'Not here.',jbgo:(R,c,a)=>cellJail(c||R,a),csgo:(R,c,a)=>c?csEnter(c,a):'Not here.'};
// ---- the leader's input: their body is the run's own
function srvInput(R,m){const H=R.H,B=H&&H.bd;if(!B)return;R.lastU=W.t;if(B.down)return;
  if(typeof m.x==='number'&&typeof m.z==='number'&&isFinite(m.x)&&isFinite(m.z)){const y=typeof bdFY==='function'?bdFY(H,m.x,m.z,H.y||0):H.y||0,f=lrFloorAt(H.Pl,m.x,m.z,y);if(f){H.x=m.x;H.z=m.z;H.y=y;H.room=f.room||bdRoomAt(H,m.x,m.z)||H.room}}
  if(typeof m.yaw==='number')H.yaw=m.yaw;if(typeof m.pitch==='number')H.pitch=clamp(m.pitch,-1.5,1.5);
  const ln=clamp(+m.ln||0,-1,1);H.keys={KeyC:!!m.cr,KeyE:ln>.3,KeyQ:ln<-.3};B.hol=!!m.hol;
  const W0=bdW(B),t=W.t;for(const s of(Array.isArray(m.s)?m.s:[]).slice(0,6)){R.tok=Math.min(3,(R.tok==null?2:R.tok)+(t-(R.tokT||t))*W0.rof*1.4);R.tokT=t;if(R.tok<1)continue;R.tok--;
    H.yaw=+s[0]||H.yaw;H.pitch=+s[1]||H.pitch;bdcQuiet(()=>{B.heat=0;B.lock=0;bdShoot(H)});B.heat=0;B.lock=0}
  if(m.med)bdcQuiet(()=>bdMed(H));
  if(m.nade&&BRD.gren.order.includes(m.nade.k)&&B.gren[m.nade.k]>0){H.yaw=+m.nade.yaw||H.yaw;H.pitch=+m.nade.pitch||H.pitch;B.gsel=m.nade.k;B.cook=clamp(+m.nade.cook||0,0,BRD.gren.fuse-.05);bdcQuiet(()=>bdThrow(H))}}
// the leader at a door, a console, a cache or the way out: what the host would have done there, done by the server for them
function srvUse(R,m){const H=R.H,i=m.i|0,s=H&&H.st&&H.st[i],B=H&&H.bd;if(!s||(m.id!=null&&s.id!==m.id)||!B||B.down)return;
  if(Math.hypot(s.x-H.x,s.z-H.z)>SRV.useR){srvSay(R,'Too far from it.');return}
  dockErr='';const m0=B.msgT;H.site.use(H,s);srvPanelSync(R)
  if(dockErr)srvSay(R,dockErr);else if(B.msgT===m0&&!R.ended)srvSay(R,'')}
// a screen the run opens on the server (a lock's puzzle, the prize, a plan) is drawn there and shown on the leader's screen; their
// clicks and number keys on it come back and are worked there (stage 2)
const SRV_NOP=['dock','co','news','menu'];
function srvPanelSync(R){const H=R.H,k=H.panel;if(k&&!SRV_NOP.includes(k)){let html='';try{html=H.site.panelHtml(H,k)}catch(e){lrErr(e)}R.panel=k;H.panel=null;try{send(R.c.L,{t:'srpanel',k,html})}catch(e){}return}
  if(k)H.panel=null}
function srvPanelAct(R,m){const H=R.H;if(!R.panel||!H)return;H.panel=R.panel;dockErr='';
  try{if(m.n!=null)H.site.panelKey(H,m.n|0);else H.site.panelAct(H,String(m.a||''),String(m.arg==null?'':m.arg))}catch(e){lrErr(e)}
  if(LR===H&&H.panel){srvPanelSync(R);return}R.panel=null;H.panel=null;try{send(R.c.L,{t:'srpanel',k:null})}catch(e){}if(dockErr)srvSay(R,dockErr)}
// the leader's keys that were the host's in co-op (squad orders, the torch, the drone, a call for the next company)
const SRV_KEYS=['Tab','KeyG','KeyN','KeyT','KeyZ','KeyB','KeyU'];
function srvKey(R,m){const H=R.H,c=String(m.c||'');if(!(SRV_KEYS.includes(c)||/^(Digit|Numpad)[1-7]$/.test(c)))return;if(!H.bd||H.bd.down)return;try{H.site.def.onKey(H,c)}catch(e){lrErr(e)}srvPanelSync(R)}
function srvSay(R,m){try{send(R.c.L,{t:'srmsg',m:String(m||'')})}catch(e){}}
// ---- the server's step: every run, swapped in, stepped, its snapshot out
function srvTickAll(dt){for(const R of Object.values(SRUN)){if(R.fin)continue;const c=srvCl(R.pid);
    if(!c||!S.pilots[R.pid]){srvIn(R,()=>{try{bdEnd(LR,'retreat')}catch(e){lrErr(e)}if(LR===R.H)lrLeave(true)});srvFinish(R);continue}R.c=c;
    srvIn(R,()=>{const H=LR;if(W.t-R.lastU>BDC.drop){R.res='retreat';R.msg='Lost the link: you are back aboard your ship.';bdEnd(H,'retreat');if(LR===H)lrLeave(true);return}
      if(!W.player||W.dead||!H.site.alive(H)){lrLeave(true);return}
      if(H.bd&&H.mis&&H.mis.stealth)try{H.bd.stun=!!bdFoot().stun}catch(e){}
      H.site.refresh(H);if(LR===H){if(H.bd&&!H.bd.cut)H.bd.trig=false;if(H.panel)srvPanelSync(R);srvSnapOut(R)}})}}
function srvSnapOut(R){const H=R.H,B=H.bd,t=W.t;if(!B)return;
  for(const q of B.fx)if(!q.srvS){q.srvS=1;if(q.me)continue;const a=bdBeamFrom(H,q),b=q.b;if(!a||!b)continue;const c=q.c||[1,1,1];R.fxq.push([bdcR(a[0]),bdcR(a[1]),bdcR(a[2]),bdcR(b[0]),bdcR(b[1]),bdcR(b[2]),Math.round(c[0]*9),Math.round(c[1]*9),Math.round(c[2]*9),q.src&&q.src.k?(q.src.k==='robot'?2:1):0])}
  for(const N of B.nades)if(N.done&&!N.srvS){N.srvS=1;R.evq.push(['b',N.k,bdcR(N.x),bdcR(N.z)])}
  if(B.msg&&B.msgT!==R.msgT){R.msgT=B.msgT;R.evq.push(['m',B.msg])}
  if(t<(R.snapT||0))return;R.snapT=t+SRV.snap;
  const M={pid:R.pid,name:S.player.name,B,down:!!B.down,A:B.A||0,fxq:R.fxq,evq:R.evq,x:H.x,z:H.z,yaw:H.yaw,crouch:B.crouch>.5?1:0,c:R.c,st:H.mis&&H.mis.stealth?1:0};
  const out=bdcSnap(H,M);out.pl=out.pl.filter(r=>r[0]!==NET.me);out.srv=1;out.cut=B.cut?1:0;if(out.stl&&out.stl.s)out.stl.s.forEach((q,i)=>{const f=B.foes[i];if(f)q[2]=f.wit?1:0});try{send(R.c.L,out,true)}catch(e){}}
{const o=step;step=function(dt){const r=o.apply(this,arguments);try{if(srvOn()&&Object.keys(SRUN).length)srvTickAll(dt)}catch(e){lrErr(e)}return r}}
// what pilots in a run send: the leader's to their run; a follower's to the run they followed into
function srvRunOfMate(pid){return Object.values(SRUN).find(R=>R.H&&R.H.bd&&R.H.bd.mates&&R.H.bd.mates[pid])}
{const o=hostRecv;hostRecv=function(L,m){if(!srvOn()||!m||typeof m.t!=='string')return o.apply(this,arguments);
  const c=MP.cl[L.peer];
  try{if(m.t==='srun'){if(c&&c.ready)srvStart(c,m);return}
    if(c&&c.ready&&(m.t==='bdu'||m.t==='bdleave'||m.t==='wkt'||m.t==='sruse'||m.t==='srpact'||m.t==='srkey'||m.t==='srtr'||m.t==='stko'||m.t==='sthst')){const R=SRUN[c.pid];
      if(R&&!R.fin){R.c=c;
        if(m.t==='bdu'){srvIn(R,()=>srvInput(R,m));return}
        if(m.t==='bdleave'){srvIn(R,()=>{R.res='retreat';bdEnd(LR,'retreat');if(LR===R.H)lrLeave(true)});return}
        if(m.t==='sruse'){srvIn(R,()=>srvUse(R,m));return}
        if(m.t==='srpact'){srvIn(R,()=>srvPanelAct(R,m));return}
        if(m.t==='srkey'){srvIn(R,()=>srvKey(R,m));return}
        if(m.t==='stko'){srvIn(R,()=>{const H=LR;if(H.bd&&!H.bd.down&&H.mis&&H.mis.stealth){H.bd.swing=H.bd.swing||-9;bdcQuiet(()=>stlStrike(H))}});return}
        if(m.t==='srtr'){srvIn(R,()=>{const B=LR.bd;if(B)B.trig=!!m.on&&!!B.cut});return}
        if(m.t==='wkt'){srvIn(R,()=>{const H=LR,ci=+m.ci,C=H.mis&&H.mis.lay.caches[ci];if(!C)return;const st=H.st.find(q=>q.wkCache===ci||(C.last&&q.helm));
          if(st&&Math.hypot(st.x-H.x,st.z-H.z)>SRV.useR){send(c.L,{t:'wkmsg',m:'Too far from the cache.'});return}
          if(H.bd.foes.some(f=>f.room===C.room&&!f.dead&&!f.off&&f.k!=='robot')){send(c.L,{t:'wkmsg',m:'Not with them still here.'});return}
          send(c.L,{t:'wkmsg',m:wkTakeP(S.player,H.mis,ci,String(m.a||''),wkCap(S.player,H.bd))})});return}}
      const F=srvRunOfMate(c.pid);if(F&&!F.fin){srvIn(F,()=>o.call(this,L,m));return}}
    if(m.t==='bdjoin'&&m.st&&c&&c.ready){const P=S.pilots[c.pid],F=Object.values(SRUN).find(R=>!R.fin&&R.H&&R.H.mis&&R.H.mis.stealth&&R.H.sid===m.sid&&(stcCol(R.H)==null?P&&P.docked==='station':P&&P.docked==='col'&&P.colId===stcCol(R.H)));if(F){srvIn(F,()=>stcJoin(c,m));return}}
    if(m.t==='bdjoin'&&m.wk&&c&&c.ready){const F=Object.values(SRUN).find(R=>!R.fin&&R.H&&R.H.mis&&R.H.mis.wreck&&wkTgtKey(R.H.mis.tgt)===m.wk);if(F){srvIn(F,()=>wkcJoin(c,m));return}}}
  catch(e){lrErr(e)}return o.apply(this,arguments)}}
// a leader's ship waits outside, unhurt, as a solo pilot's does
{const o=damageShip;damageShip=function(e){if(e&&e.rp&&SRUN[e.rp]&&srvOn())return;return o.apply(this,arguments)}}
// a pilot leaving the galaxy while inside: the run ends (their finds go home as from the way out)
{const o=pilotLeft;pilotLeft=function(c){try{const R=c&&SRUN[c.pid];if(R&&!R.fin&&srvOn()){srvIn(R,()=>{R.res='retreat';bdEnd(LR,'retreat');if(LR===R.H)lrLeave(true)});srvFinish(R)}}catch(e){lrErr(e)}return o.apply(this,arguments)}}

// ============================================================ the guest: the server leads nothing, so the guest goes in themselves
function srvCl0(){return!!(NET.cl&&MP.host&&typeof PERSIST==='object')}
{const o=wkWreckEnter;wkWreckEnter=function(t){if(srvCl0()){if(LR)return false;if(wkcJoinKey())return true;
    netSend({t:'srun',k:'wk',tgt:t,gsel:bdGrenPick()});flash('Going in…');return true}return o.apply(this,arguments)}}
// the server's yes: the co-op copy, led by this guest
{const o=bdcEnter;bdcEnter=function(m){const r=o.apply(this,arguments);try{if(m&&m.srv&&LR&&LR.mirror){LR.mis.lead=1;LR.mis.host='you';
      flash(m.st?`Through the service door of ${m.M.name}. You lead: stay unseen, F works the doors and consoles, the way out is the door behind you. The galaxy server runs the place.`:`Inside ${m.M.name}, on foot. You lead: W A S D walk, F uses doors, consoles and caches, the way out is behind you. The galaxy server runs the place.`)}}catch(e){lrErr(e)}return r}}
// the leader's F: what the host did in co-op goes to the server
{const d=BD_WRK.def,o=d.use;d.use=function(H,s){if(H&&H.mirror&&H.mis&&H.mis.lead&&s&&!s.retreat&&s.wkCache===undefined&&!s.helm){netSend({t:'sruse',i:H.st.indexOf(s),id:s.id});return true}return o.apply(this,arguments)}}
{const o=clientRecv;clientRecv=function(m){try{if(m&&m.t==='srmsg'){if(LR&&LR.mirror&&m.m)bdSay(LR.bd,m.m);return}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// the server's screens on the leader's: shown as sent; a click or a number key on one goes back to the server
function srvLead(H){return!!(H&&H.mirror&&H.mis&&H.mis.lead)}
{const o=clientRecv;clientRecv=function(m){try{if(m&&m.t==='srpanel'){const H=LR;if(!srvLead(H))return;
      if(m.k){H.srvP={k:m.k,html:String(m.html||'')};if(H.panel===m.k)lrPanelDraw();else lrPanel(m.k)}else{const k=H.srvP&&H.srvP.k;H.srvP=null;if(k&&H.panel===k)lrPanel(null)}return}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
for(const D of[BD_SHIP.def,BD_WRK.def]){
  {const o=D.panelHtml;D.panelHtml=function(H,k){if(srvLead(H)&&H.srvP&&H.srvP.k===k)return H.srvP.html;return o?o.apply(this,arguments):''}}
  {const o=D.panelAct;D.panelAct=function(H,a,arg){if(srvLead(H)&&H.srvP&&H.panel===H.srvP.k&&a!=='x'){netSend({t:'srpact',a,arg});return}return o?o.apply(this,arguments):undefined}}
  {const o=D.panelKey;D.panelKey=function(H,n){if(srvLead(H)&&H.srvP&&H.panel===H.srvP.k){netSend({t:'srpact',n});return}return o?o.apply(this,arguments):undefined}}
  {const o=D.onKey;D.onKey=function(H,c){if(srvLead(H)&&(SRV_KEYS.includes(c)||/^(Digit|Numpad)[1-7]$/.test(c))&&!(H.panel&&/^(Digit|Numpad)/.test(c))){netSend({t:'srkey',c});return}return o?o.apply(this,arguments):undefined}}}
// the torch: while the server says a cut is going, the leader's trigger goes to it (the trace is worked there)
{const o=bdcApply;bdcApply=function(H,m){const r=o.apply(this,arguments);try{if(srvLead(H)){const on=!!m.cut;if(on!==!!H.cg.cut){H.cg.cut=on;if(!on)H.cg.trS=false}}}catch(e){lrErr(e)}return r}}
{const o=bdcMirrorTick;bdcMirrorTick=function(H,dt){const r=o.apply(this,arguments);try{if(srvLead(H)){const on=!!(H.cg.cut&&H.bd.trig);if(on!==!!H.cg.trS){H.cg.trS=on;netSend({t:'srtr',on:on?1:0})}}}catch(e){lrErr(e)}return r}}
// ---- stage 3: service doors. The guest's door shows the solo choices (no host to wait for), and its picks go to the server
function srvDoorSolo(fn,self,args,join){if(!srvCl0()||join)return fn.apply(self,args);const o=NET.cl;NET.cl=false;try{return fn.apply(self,args)}finally{NET.cl=o}}
{const o=sabDoorHtml;sabDoorHtml=function(H){return srvDoorSolo(o,this,arguments,H&&stcCanJoin(H.R))}}
{const o=csDoorHtml;csDoorHtml=function(H){return srvDoorSolo(o,this,arguments,H&&H.c&&s6ColJoin(H.c))}}
const SRV_DOOR_A=['sabgo','hsgo','asgo','jbgo','csgo','accway'];
for(const D of[DR_SITE.def,CW_SITE.def]){const o=D.panelAct;D.panelAct=function(H,a,arg){if(srvCl0()&&SRV_DOOR_A.includes(a)){netSend({t:'srun',k:a==='accway'?'acc':'door',a,arg,gsel:bdGrenPick()});dockErr='…';try{lrPanelDraw()}catch(e){}return}return o?o.apply(this,arguments):undefined}}
{const o=clientRecv;clientRecv=function(m){try{if(m&&m.t==='srdoor'){dockErr=String(m.m||'');try{if(LR)lrPanelDraw()}catch(e){}if(m.m&&!m.ok)flash(m.m,true);return}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// the leader's F inside a stealth run or a boarding: what the host did goes to the server (the way out stays the co-op one)
{const d=BD_SHIP.def,o=d.use;d.use=function(H,s){if(srvLead(H)&&s&&!s.retreat){netSend({t:'sruse',i:H.st.indexOf(s),id:s.id});return true}return o.apply(this,arguments)}}
// the leader's HUD on a stealth run: the stealth HUD, without "with the host"
{const d=BD_SHIP.def,o=d.bdHud;d.bdHud=function(H,c,SF){if(srvLead(H)&&H.mis.stealth&&H.bd&&H.bd.stl){try{stlHud(H,c,SF)}catch(e){lrErr(e)}return}return o.apply(this,arguments)}}
