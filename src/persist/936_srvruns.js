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
      // a confrontation's end comes on a timer in the solo game (outside any run's turn on the server): ended here instead
      if(H.mis&&H.mis.mys&&H.mis.mysEnd){R.meT=R.meT||W.t;if(W.t-R.meT>1.3){bdEnd(H,H.mis.mysFled?'retreat':'win');if(LR===H)lrLeave(true);return}}
      H.site.refresh(H);if(LR===H){if(H.bd&&!H.bd.cut)H.bd.trig=false;if(H.panel)srvPanelSync(R);srvSnapOut(R)}})}}
function srvSnapOut(R){const H=R.H,B=H.bd,t=W.t;if(!B)return;
  for(const q of B.fx)if(!q.srvS){q.srvS=1;if(q.me)continue;const a=bdBeamFrom(H,q),b=q.b;if(!a||!b)continue;const c=q.c||[1,1,1];R.fxq.push([bdcR(a[0]),bdcR(a[1]),bdcR(a[2]),bdcR(b[0]),bdcR(b[1]),bdcR(b[2]),Math.round(c[0]*9),Math.round(c[1]*9),Math.round(c[2]*9),q.src&&q.src.k?(q.src.k==='robot'?2:1):0])}
  for(const N of B.nades)if(N.done&&!N.srvS){N.srvS=1;R.evq.push(['b',N.k,bdcR(N.x),bdcR(N.z)])}
  if(B.msg&&B.msgT!==R.msgT){R.msgT=B.msgT;R.evq.push(['m',B.msg])}
  if(t<(R.snapT||0))return;R.snapT=t+SRV.snap;
  const M={pid:R.pid,name:S.player.name,B,down:!!B.down,A:B.A||0,fxq:R.fxq,evq:R.evq,x:H.x,z:H.z,yaw:H.yaw,crouch:B.crouch>.5?1:0,c:R.c,st:H.mis&&H.mis.stealth?1:0};
  const out=bdcSnap(H,M);out.pl=out.pl.filter(r=>r[0]!==NET.me);out.srv=1;out.cut=B.cut?srvCutOut(B.cut):0;if(out.stl&&out.stl.s)out.stl.s.forEach((q,i)=>{const f=B.foes[i];if(f)q[2]=f.wit?1:0});try{send(R.c.L,out,true)}catch(e){}}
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
// (Matt, 12 Dec 2026: "I failed the hack, the alarm is off, I've pulled the torch out but cannot hack the door") the server sent
// only that a cut was going, so the leader's screen drew no marked line to trace and no progress bar, and holding fire fired the
// gun instead: the sealed door could not be got through. The snapshot now carries the cut itself (which door, how far along, which
// line, which side, cutting or not) and the leader's copy rebuilds it, so the line, the seam and the bar show as in a solo walk.
function srvCutOut(c){return[c.id,bdcR(c.d,100),c.on?1:0,c.sd,c.P===BRD.torch.frame?1:0]}
function srvCutIn(H,a){const B=H.bd;if(!Array.isArray(a)){B.cut=null;return}const[id,d,on,sd,fr]=a,D=H.Pl.doors.find(q=>q.gate===id);if(!D){B.cut=null;return}
  let c=B.cut;if(!c||c.id!==id||c.fr!==fr){const P=fr?BRD.torch.frame:BRD.torch.lock,L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
    const s=H.st.find(q=>q.gate===id),ns=D.ax==='n'||D.ax==='s';c=B.cut={id,fr,P,L,len:L[L.length-1],D,ns,x:s&&s.a?s.a[0]:D.x,z:s&&s.a?s.a[1]:D.z,t:0}}
  c.d=+d||0;c.on=!!on;c.sd=sd||1;c.t=c.d/c.len*BRD.torchT}
{const o=bdcApply;bdcApply=function(H,m){const r=o.apply(this,arguments);try{if(srvLead(H)){const on=!!m.cut;if(on!==!!H.cg.cut){H.cg.cut=on;if(!on)H.cg.trS=false}srvCutIn(H,m.cut)}}catch(e){lrErr(e)}return r}}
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
// ---- stage 4: boarding from a guest's own Assault Bay or Troop Bay. In co-op a guest could only join the host's boarding; here
// the guest picks at the hull as a solo pilot does: send the companies (the short fight, worked by the server for that pilot) or
// go with them (a boarding run on the server, the guest leading, others in reach can join it as in co-op).
const SASB={};
function srvBdTgt(m){if(m.sid){const E=W.stationEnt;return E&&E.rec&&E.rec.sid===m.sid&&E.rec.hull>0?E:null}return bdcTgtLocal({tok:m.tok})}
function srvBdT(e){if(!e)return null;if(e.rec)return{k:e.rec.kind==='core'?'core':'depot',e,name:e.name||e.rec.name,r:e.r||240};return{k:'frigate',e,name:e.name||'capital ship',r:e.st.radius}}
function srvBdReach(t,cv){const p=W.player;if(!p||!t)return false;if(cv&&t.k==='frigate')return typeof cvBoardable==='function'&&cvBoardable(p,t.e);return d3(t.e,p)-t.r<=Math.max(120,t.r*.6)+40}
function srvBoard(c,m){const pid=c.pid,P=S.pilots[pid],no=s=>{try{send(c.L,{t:'bdno',m:s})}catch(e){}};if(!P)return;
  if(SRUN[pid]||SASB[pid])return no('Your companies are already across.');if(P.docked)return no('Launch first.');
  if(m.k==='bd'&&Object.keys(SRUN).length>=SRV.max)return no('The galaxy server is running as many boardings and walks as it can just now: try again in a minute.');
  let R=null,msg='';const oL=LR;LR=null;
  try{runAs(pid,()=>{const oBd=W.bdOn,oAsb=W.asb;W.bdOn=null;W.asb=null;
      try{const t=srvBdT(srvBdTgt(m));if(!t||!asbTargets().concat(m.cv?[t]:[]).some(x=>x.e===t.e)){msg='Nothing in reach to board.';return}
        if(!srvBdReach(t,m.cv)){msg='Out of reach: close on her hull again.';return}if(!(P.troops>0)){msg='No companies aboard.';return}
        if(m.k==='asb'){const p=W.player,rv=hyp(p.vx-(t.e.vx||0),p.vy-(t.e.vy||0),p.vz-(t.e.vz||0));if(rv>ASB.relV){msg=`Too fast to board: match speed (${Math.round(rv)} m/s, under ${ASB.relV}).`;return}
          if((t.k==='core'||t.k==='depot')&&!P.sworn&&!(t.e.rec&&t.e.rec.was)){msg='An unsworn pilot can\'t hold a station: swear to a power first.';return}
          const n0=P.troops;P.troops=0;SASB[pid]={t,n:n0,t0:W.t,sid:P.sector};msg='ok:'+`Boarding ${t.name}: ${n0} compan${n0===1?'y':'ies'} away.`;return}
        if(!bdCanWalk(t)){msg=t.k==='frigate'?'She can\'t be boarded.':'An unsworn pilot can\'t hold a station: swear to a power first.';return}
        if(t.k==='frigate'&&m.cv&&typeof cvCapRoom==='function'){const why=cvCapRoom(t.e.tok);if(why){msg='Troops stand down: '+why;return}}
        const og=bdGrenPick,gs=BRD.gren.order.includes(m.gsel)?m.gsel:'frag';bdGrenPick=()=>gs;W.bdVia=m.cv?'cv':'asb';
        try{if(bdBoardGo(t)&&LR)R={pid,c,k:'bd',H:LR,wkOn:W.wkOn,bdOn:W.bdOn,lastU:W.t,fxq:[],evq:[]};else msg='The boarding tube would not seal: try again.'}finally{bdGrenPick=og}}
      finally{if(R&&LR===R.H){}W.bdOn=oBd;W.asb=oAsb}})}
  catch(e){lrErr(e);msg=msg||'The boarding would not start.'}finally{LR=oL}
  if(msg.startsWith('ok:')){srvSayFlash(c,msg.slice(3));return}
  if(!R)return no(msg||'The boarding would not start.');
  R.H.srv={pid};SRUN[pid]=R;const H=R.H,Mi=H.mis,st=R.bdOn.st;
  send(c.L,{t:'bdin',srv:1,M:{kind:Mi.kind,lvl:Mi.lvl||0,name:Mi.name,owner:Mi.owner,tier:Mi.tier||0,seed:Mi.seed!=null?Mi.seed:st.seed},tgt:{tok:st.tok,sid:st.sid},n:st.n,x:H.x,z:H.z,host:P.name||'you'})}
function srvSayFlash(c,s){try{send(c.L,{t:'srflash',m:s})}catch(e){}}
// the sent companies' short fight, for each pilot who sent one (the solo game's own fight, that pilot's world swapped in)
function srvAsbTick(){for(const pid of Object.keys(SASB)){const X=SASB[pid],P=S.pilots[pid];if(!P||P.sector!==X.sid){delete SASB[pid];continue}
    runAs(pid,()=>{const o=W.asb;W.asb=X;try{asbTick()}catch(e){lrErr(e)}finally{if(!W.asb)delete SASB[pid];W.asb=o}})}}
{const o=step;step=function(dt){const r=o.apply(this,arguments);try{if(srvOn()&&Object.keys(SASB).length)srvAsbTick()}catch(e){lrErr(e)}return r}}
// a boarding run on the server: the hull it rides (the target moves), the companies' count kept on the boarding, and its end when
// the target is gone (as the solo game's hold does); a leader who goes down pays the ransom as a co-op guest does
function srvBdHold(R){const X=W.bdOn,H=LR;if(!X||!H||!X.e)return;const e=X.e;if(H.O){H.O.x=e.x;H.O.y=e.y+BD_UP;H.O.z=e.z}if(H.bd){X.st.A=H.bd.A;X.st.G=H.bd.G}}
function srvBdAfter(R){const X=W.bdOn;if(X&&!X.fin&&!X.coop&&LR!==R.H){try{bdBoardDone({res:'retreat',A:X.st.A,G:X.st.G})}catch(e){lrErr(e)}}
  if(W.bdCell){try{bdRansom()}catch(e){lrErr(e)}}if(W.bdOn&&W.bdOn.fin)W.bdOn=null}
{const o=srvIn;srvIn=function(R,fn){if(R.k!=='bd')return o.apply(this,arguments);return o.call(this,R,()=>{let r;try{srvBdHold(R);r=fn()}finally{try{srvBdHold(R);srvBdAfter(R)}catch(e){lrErr(e)}}return r})}}
// neither ship is hurt while the companies are across (the solo hold)
{const o=damageShip;damageShip=function(e){if(srvOn()&&e)for(const R of Object.values(SRUN))if(R.bdOn&&R.bdOn.e===e&&!R.fin&&!R.bdOn.fin)return;return o.apply(this,arguments)}}
// the server's word for the board choice
{const o=hostRecv;hostRecv=function(L,m){if(srvOn()&&m&&m.t==='srbd'){const c=MP.cl[L.peer];if(c&&c.ready)try{srvBoard(c,m)}catch(e){lrErr(e)}return}
  // a pilot in reach joining a guest's boarding (the co-op join, on the run they join)
  if(srvOn()&&m&&m.t==='bdjoin'&&!m.st&&!m.wk){const c=MP.cl[L.peer];const F=c&&c.ready&&Object.values(SRUN).find(R=>!R.fin&&R.k==='bd'&&R.bdOn&&(m.sid?R.bdOn.st.sid===m.sid:R.bdOn.st.tok!=null&&R.bdOn.st.tok===m.tok));if(F){srvIn(F,()=>bdcJoin(c,m));return}}
  return o.apply(this,arguments)}}
// ---- the guest: the choice at the hull, as a solo pilot's, its pick sent to the server
// (a guest's capital ships come in the world copy's list of others' entities as well as its own)
function srvAsbNear(){const p=W.player,L=asbTargets(),P=S.player;if(P.cls!=='corvette')for(const e of Object.values(W.pup||{}))if(e&&e.role==='frigate'&&e.alive&&!L.some(t=>t.e===e)&&hostile('player',e.side)&&(e.shield||0)<=1&&e.st&&e.hull<e.st.hull*.5)L.push({k:'frigate',e,name:e.name||'capital ship',r:e.st.radius});
  let b=null,bd=1e9;for(const t of L){const d=d3(t.e,p)-t.r;if(d<bd){bd=d;b=t}}return b?{t:b,d:bd}:null}
function srvBdAskOK(){const p=W&&W.player,P=S&&S.player;return!!(srvCl0()&&p&&P&&!P.docked&&!W.dead&&!LR&&!W.bdOn&&!pfIn(p))}
{const o=asbKey;asbKey=function(){try{if(srvBdAskOK()){if(W.bdAsk&&W.bdAsk.srv)return bdAskPick('send');if(W.bdAsk||bdcCanJoin()||wkcJoinKey())return o.apply(this,arguments);
      const P=S.player,n=srvAsbNear();if(n&&n.d<=Math.max(120,n.t.r*.6)){if(!(P.troops>0))return o.apply(this,arguments);let walk=false;const oc=NET.cl;NET.cl=false;try{walk=bdCanWalk(n.t)}finally{NET.cl=oc}
        if(!walk){netSend({t:'srbd',k:'asb',tok:n.t.e.tok?n.t.e.tok.id:n.t.e.tokId,sid:n.t.e.rec?n.t.e.rec.sid:null});return true}
        W.bdAsk={e:n.t.e,t0:W.t,srv:1};SFX.ping&&SFX.ping();return true}}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
{const o=cvTroopHatch;cvTroopHatch=function(){if(!srvCl0())return o.apply(this,arguments);const oc=NET.cl;NET.cl=false;let r;try{r=o.apply(this,arguments)}finally{NET.cl=oc}if(r===''&&W.bdAsk)W.bdAsk.srv=1;return r}}
{const o=bdAskPick;bdAskPick=function(k){const A=W&&W.bdAsk;if(!A||!A.srv)return o.apply(this,arguments);W.bdAsk=null;if(k==='cancel'){flash('Boarding called off.');return true}
  const e=A.e,tgt={tok:e.tok?e.tok.id:e.tokId,sid:e.rec?e.rec.sid:null};W.bdVia=A.cv?'cv':'asb';
  netSend({t:'srbd',k:k==='go'?'bd':'asb',...tgt,cv:A.cv?1:0,gsel:bdGrenPick()});flash(k==='go'?'Going across…':'Companies away…');return true}}
{const o=clientRecv;clientRecv=function(m){try{if(m&&m.t==='srflash'){flash(String(m.m||''));return}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
{const o=bdAskTgt;bdAskTgt=function(A){if(A&&A.srv&&!A.cv&&srvCl0()){const n=srvAsbNear();return n&&n.t.e===A.e&&n.d<=Math.max(120,n.t.r*.6)?n.t:null}return o.apply(this,arguments)}}
// ---- stage 4b: a mystery's confrontation on foot (the culprit draws, runs for the hangar, or the captive in the storeroom) and the
// getaway in flight, for a guest. In co-op these were the host's only; here the server runs them for the guest who solved the case.
let SRV_IN=0;
{const o=srvIn;srvIn=function(){SRV_IN++;try{return o.apply(this,arguments)}finally{SRV_IN--}}}
// after a confrontation the solo game puts you back on the deck: on the server the guest's own screen does that
{const o=drEnter;drEnter=function(){if(srvOn()&&SRV_IN)return'';return o.apply(this,arguments)}}
{const o=cwEnter;cwEnter=function(){if(srvOn()&&SRV_IN)return'';return o.apply(this,arguments)}}
function srvStartMys(pid,aid,si,how){const c=srvCl(pid),P=S.pilots[pid];if(!c||!P)return;const no=s=>{try{send(c.L,{t:'srdoor',m:s})}catch(e){}};
  if(SRUN[pid])return no('You are already inside.');if(Object.keys(SRUN).length>=SRV.max)return no('The galaxy server is running as many on-foot runs as it can just now: try again in a minute.');
  let R=null,msg='';const oL=LR;LR=null;
  try{runAs(pid,()=>{const oC=CTX;CTX=NET.me;try{const a=mysA(P,String(aid));if(!a){msg='No such case.';return}msg=mysConfront(a,si|0,how)||'';
        if(!msg&&LR)R={pid,c,k:'mys',H:LR,wkOn:W.wkOn,bdOn:W.bdOn,lastU:W.t,fxq:[],evq:[]};else if(LR&&!R)lrLeave(true)}finally{CTX=oC}})}
  catch(e){lrErr(e);msg=msg||'The way is shut.'}finally{LR=oL}
  if(!R)return no(msg||'The way is shut.');
  R.H.srv={pid};SRUN[pid]=R;const H=R.H,Mi=H.mis,pk=Mi.mys.pk,col=String(pk).startsWith('col:')?+String(pk).slice(4):null;
  send(c.L,{t:'bdin',st:1,srv:1,M:{stealth:Mi.stealth?1:0,mys:Mi.mys.how,name:Mi.name,owner:Mi.owner,tier:Mi.tier||0,kind:Mi.kind,lvl:Mi.lvl||0,lay:Mi.lay,sid:H.sid,hs:null,sab:null,jail:0,col,militia:Mi.militia?1:0},n:0,x:H.x,z:H.z,host:P.name||'you'})}
// the accusation, worked on the server as the solo game's (a fight or a chase starts there, for this guest)
DOCK_ACT.on(['mysacc'],o=>function(act,arg){if(!(srvOn()&&CTX&&CTX!==NET.me))return o.apply(this,arguments);const pid=CTX,oC=CTX;let r;CTX=NET.me;try{r=o.apply(this,arguments)}finally{CTX=oC}
  try{const[id]=String(arg).split('|'),a=mysA(S.player,id),ms=a&&mysMs(a);if(ms&&ms.pend){const p=ms.pend;ms.pend=null;setTimeout(()=>{try{srvStartMys(pid,id,p.si,p.how)}catch(e){lrErr(e)}},0)}}catch(e){lrErr(e)}return r},'936_srvruns');
{const o=hostRecv;hostRecv=function(L,m){if(srvOn()&&m&&m.t==='srun'&&m.k==='mys'){const c=MP.cl[L.peer];if(c&&c.ready)srvStartMys(c.pid,m.aid,m.si,m.how==='free'?'free':'fight');return}return o.apply(this,arguments)}}
// the guest: cutting a captive loose goes to the server; a confrontation's copy is the stealth copy (no stealth on a fight or chase)
{const o=mysConfront;mysConfront=function(a,i,how){if(srvCl0()&&a){if(how==='free'){netSend({t:'srun',k:'mys',aid:a.id,si:i,how});return''}return''}return o.apply(this,arguments)}}
{const o=stcEnter;stcEnter=function(m){const r=o.apply(this,arguments);try{if(m&&m.M&&m.M.mys&&LR&&LR.mirror){LR.mis.mys={how:m.M.mys};if(!m.M.stealth)LR.mis.stealth=0;
      flash(m.M.mys==='chase'?'They are running for the hangar: catch them (close in, or drop them).':m.M.mys==='fight'?'In the back rooms: take them down.':'The storeroom: get to them quietly, cut them loose (F), and out the way you came.')}}catch(e){lrErr(e)}return r}}
// the getaway in flight, for a guest's case: launched when they undock in that system, caught or lost as the solo game's
function srvMysFlee(){for(const pid of Object.keys(S.pilots||{})){if(pid===NET.me)continue;const P=S.pilots[pid];if(!P||!srvCl(pid))continue;
    for(const a of mysCases(P)){const ms=mysMs(a),F=ms.flee;if(!F)continue;runAs(pid,()=>{const cs=a.tgt.cs,s=cs.sus[F.si];
        if(!F.on){if(S.T>F.until){mysFail(P,a,`${s.name} got clear while you sat at the dock.`);return}if(!P.docked&&P.sector===F.sid&&W&&W.sid===F.sid){mysLaunch(a);const e=mysShip(F);if(e)e.mysPid=pid}return}
        const e=mysShip(F);if(!e){if(!F.done)mysFail(P,a,`${s.name} got away.`);return}
        if(e.hull<e.st.hull*MYS.flee.give){e.mysCaught=1;F.done=1;feed(`✓ The ${s.ship} cuts its drive. ${s.name} gives up.`,'good');try{inW(worldOf(e),()=>despawn(e))}catch(err){try{despawn(e)}catch(e2){}}mysSolved(P,a,'caught in flight')}})}}}
{const o=step;step=function(dt){const r=o.apply(this,arguments);try{if(srvOn()&&W&&W.t>(SRV.mysT||0)){SRV.mysT=W.t+.5;srvMysFlee()}}catch(e){lrErr(e)}return r}}
// the getaway ship's end, for the guest whose case it is
{const o=killShip;killShip=function(e){if(srvOn()&&e&&e.mysPid&&S.pilots[e.mysPid])return runAs(e.mysPid,()=>o.apply(this,arguments));return o.apply(this,arguments)}}
{const o=despawn;despawn=function(e){if(srvOn()&&e&&e.mysPid&&S.pilots[e.mysPid]&&CTX!==e.mysPid)return runAs(e.mysPid,()=>o.apply(this,arguments));return o.apply(this,arguments)}}
// ---- stage 4c: a colony's ground war for a guest: F at the gate or a drop zone (storm the gate, a bombardment run, land troops and
// supplies) worked by the server for that pilot, and with nothing aboard, in on foot at the drop zone: a run on the server, the
// guest leading. (In co-op all of this was the host's: a guest's F did nothing.)
function srvPw(c){const pid=c.pid,P=S.pilots[pid];if(!P)return;const no=s=>{try{send(c.L,{t:'srdoor',m:s})}catch(e){}};let R=null,msg='',did=false;const oL=LR;LR=null;
  try{runAs(pid,()=>{const A=MCW.on&&cwarAt(),p=W.player,loaded=(P.troops||0)>0||(P.cargo.food||0)>0||(P.cargo.med||0)>0;
      if(A&&A.side&&!loaded){if(SRUN[pid]){msg='You are already in.';return}if(Object.keys(SRUN).length>=SRV.max){msg='The galaxy server is running as many on-foot runs as it can just now: try again in a minute.';return}
        if(!p.landed&&pfAgl(p)>80){msg='Set down at the drop zone to go in on foot.';return}
        const oC=CTX;CTX=NET.me;try{msg=cwarEnter(A.c,A.zi,A.side)||''}finally{CTX=oC}if(!msg&&LR)R={pid,c,k:'cw',H:LR,wkOn:W.wkOn,bdOn:W.bdOn,lastU:W.t,fxq:[],evq:[]};else if(LR&&!R)lrLeave(true);return}
      did=pwKey()})}
  catch(e){lrErr(e);msg=msg||'Not here.'}finally{LR=oL}
  if(!R){if(msg)no(msg);else if(!did)no('Nothing to do here.');return}
  R.H.srv={pid};SRUN[pid]=R;const H=R.H,Mi=H.mis,Y=Mi.cw;
  send(c.L,{t:'bdin',srv:1,cw:1,M:{cw:{cid:Y.cid,sid:Y.sid,zi:Y.zi,side:Y.side,dist:Y.dist,A0:Y.A0,G0:Y.G0},kind:Mi.kind,lvl:Mi.lvl||0,owner:Mi.owner,name:Mi.name,tier:Mi.tier||0,seed:Mi.seed,A:Mi.A,G:Mi.G},n:0,x:H.x,z:H.z,host:P.name||'you'})}
{const o=hostRecv;hostRecv=function(L,m){if(srvOn()&&m&&m.t==='srun'&&m.k==='pw'){const c=MP.cl[L.peer];if(c&&c.ready)try{srvPw(c)}catch(e){lrErr(e)}return}return o.apply(this,arguments)}}
// the guest: F (or the mine key) at a planet in a war goes to the server
function srvPwHere(){const p=W&&W.player,P=S&&S.player,sid=W&&W.sid;if(!srvCl0()||!p||!P||P.docked||W.dead||LR||!PLANETS[sid])return false;const w=S.pw&&S.pw[sid];
  if(pfIn(p))return!!(w&&w.war&&w.war.ph==='ground');const g=pfGeo(sid);if(!g||!g.ring)return false;const d=hyp(p.x-g.ring.x,p.y-g.ring.y,p.z-g.ring.z);return d<2500&&!!(w&&(w.war||(P.troops||0)>0&&d<1300))}
{const o=pwKey;pwKey=function(){try{if(srvPwHere()){netSend({t:'srun',k:'pw'});return true}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
{const o=actPress;actPress=function(){try{if(!LR&&!HT&&srvPwHere()&&pfIn(W.player)){const p=W.player;if(p.landed||(pfAgl(p)<=80&&hyp(p.vx,p.vy,p.vz)<=LAND_SPD)){netSend({t:'srun',k:'pw'});return}}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// the server's yes for a drop zone: the battle's copy on the colony's own streets, led by this guest
function srvCwEnter(m){const Y=m.M.cw,c=coById(Y.cid);if(!c||LR){netSend({t:'bdleave'});return}
  const mis={coop:1,noBay:1,cw:Object.assign({done:{}},Y),kind:m.M.kind,lvl:m.M.lvl,owner:m.M.owner,name:m.M.name,tier:m.M.tier,seed:m.M.seed,A:m.M.A,G:m.M.G,host:m.host,lead:1,alive:()=>!!(NET.cl&&MP.host&&W&&W.sid===c.sid),done:()=>{}};
  const fr=cwFrame(c,Y.dist,S.player);let r='x';try{r=iwEnter(BD_SHIP,{dk:'col',O:fr.O,q:fr.q,sid:c.sid,x:{mis,mirror:true,cg:{t:0,shots:[],fig:{},pl:{},start:[m.x,m.z]},c,cid:c.id,dist:Y.dist},hello:`Drop zone ${Y.zi+1}, ${c.name}: ${fmt1(m.M.A)} of your side's companies here, ${fmt1(m.M.G)} of theirs. You lead: take the objectives (F), clear the district, and the zone is yours. Your lander is behind you. The galaxy server runs the fight.`})}catch(e){lrErr(e);LR=null}
  if(r!==''||!LR){netSend({t:'bdleave'});return}LR.x=m.x;LR.z=m.z;LR.mis.host='you'}
{const o=clientRecv;clientRecv=function(m){try{if(m&&m.t==='bdin'&&m.cw&&m.srv){srvCwEnter(m);return}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// ---- stage 5: the galaxy going down (the server's shutdown, a restart or a reset): every run ends as a walk out does, first
function srvEndAll(){let n=0;for(const R of Object.values(SRUN)){if(R.fin)continue;n++;R.res='retreat';R.msg='The galaxy server is restarting: you are back aboard your ship.';
    srvIn(R,()=>{try{bdEnd(LR,'retreat')}catch(e){lrErr(e)}if(LR===R.H)lrLeave(true)});srvFinish(R)}
  for(const pid of Object.keys(SASB)){const X=SASB[pid],P=S.pilots[pid];if(P)P.troops=(P.troops||0)+X.n;delete SASB[pid]}return n}
