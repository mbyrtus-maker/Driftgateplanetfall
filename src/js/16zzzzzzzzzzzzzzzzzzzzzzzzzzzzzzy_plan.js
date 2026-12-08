//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzy_plan.js
// ============================================================ the boarding planning screen (the user, 7 Dec 2026)
// P during a boarding opens it (P, E or Esc closes it). The fight goes on at full speed behind it (the user: "keeps running at full
// speed (because of co-op)"): you can be shot while it is open, and the map's edge flashes red and says so when you are.
// - A map of the layout, every deck, in plain polygons (Fable styles it: IW_ART.planDraw). Fog of war: only compartments you, your
//   soldiers or your drone have seen are drawn; doors, alarm panels and locks in them as they are; guards where last seen (a
//   fading mark); your squads where they are.
// - Orders per team (Alpha, Bravo, Charlie when called), chained: move to, clear the room, defend a position (facing set by a second
//   click), cover a door or an angle (the same, facing the door), stack on a door, breach it (flash, frag or plain), cut a door, hack
//   a lock or an alarm panel, and wait for a go. A step can carry a go code (A, B, C or all): the team waits at that step until it is
//   given ("Go A", "Go B", "Go all", or G in the fight). A breach's code holds the throw, not the stacking, so two teams stack on two
//   doors and go in together on one go. The plan runs while you are busy (cutting, hacking): teams take their places and wait.
// - It drives the existing order system (each step issues the same order 1 to 7 would); a manual order (1 to 7) to a team drops its
//   plan. Edit at any time: changing the step a team is on reissues it.
// - Co-op: the host plans; guests see the host's plan, map and fog (P), read only.
// Soldiers cut and hack slowly (UNTUNED: BPL). A key door's lock takes them longer; a bulkhead can only be cut.
const BPL={cutT:14,hackT:9,keyHackT:16,panelT:7,seeR:46,seeEvery:.4,ghostT:45,go:['A','B','C','all']};
function bdPlan(H){const B=H.bd;if(!B.plan)B.plan={seen:{},guards:{},go:{},sel:0,pick:null,face:null,code:null,rot:0,seeT:0};return B.plan}
function bdTeamOf(H,ti){const B=H.bd,T=B.teams[ti];if(T&&!T.plan){T.plan=[];T.pi=0;T.rev=0}return T}
function bdTeamName(ti){return(BRD.ord.teams[ti]||('TEAM '+(ti+1)))}
function bdTeamCode(ti){return['A','B','C'][ti]||'all'}
// ---- what you know: compartments seen (you, your soldiers or your drone in them, or a clear look into them), guards last seen
function bdPlanSee(H){const B=H.bd,Q=bdPlan(H),Pl=H.Pl,t=W.t;if(t<Q.seeT)return;Q.seeT=t+BPL.seeEvery;const eyes=[[H.x,(H.y||0)+1.6,H.z]];
  if(B.drone&&!B.drone.offT&&!B.drone.dead)eyes.push([B.drone.x,B.drone.y||1.8,B.drone.z]);for(const a of B.allies)if(!a.dead)eyes.push([a.x,(a.y||0)+1.5,a.z]);for(const M of bdMates(B))eyes.push([M.x,(M.y||0)+1.6,M.z]);
  for(const e of eyes){const r=bdRoomAt(H,e[0],e[2]);if(r)Q.seen[r]=1}
  for(const id in Pl.rooms){if(Q.seen[id]||id==='bay')continue;const R=Pl.rooms[id],y=(R.y||0)+1.2,pts=[[(R.x0+R.x1)/2,(R.z0+R.z1)/2],[R.x0+1,R.z0+1],[R.x1-1,R.z0+1],[R.x0+1,R.z1-1],[R.x1-1,R.z1-1]];
    look:for(const e of eyes.slice(0,2))for(const p of pts){if(Math.hypot(p[0]-e[0],p[1]-e[2])>BPL.seeR)continue;if(bdLOS(H,e,[p[0],bdFY(H,p[0],p[1],y-1.2)+1.2,p[1]])){Q.seen[id]=1;break look}}}
  B.foes.forEach((f,i)=>{if(!f)return;for(const e of eyes){if(Math.hypot(f.x-e[0],f.z-e[2])>BPL.seeR)continue;if(bdLOS(H,e,[f.x,(f.y||0)+1.3,f.z])){Q.guards[i]=[f.x,f.z,f.y||0,t,f.dead?1:0,f.k==='robot'?1:0];break}}})}
function bdPlanKnown(H,id){const Q=bdPlan(H);return id==='bay'||!!Q.seen[id]}
// ---- the steps: [{k, x, z, y, room, di (door), panel (room), nade, face:[x,z], go}]
const BPL_K={move:'Move to',clear:'Clear the room',defend:'Defend here',cover:'Cover',stack:'Stack on the door',breach:'Breach',cut:'Cut the door',hack:'Hack',wait:'Wait for go'};
function bdPlanText(H,s){const Pl=H.Pl,D=s.di!=null?Pl.doors[s.di]:null,nm=r=>((Pl.names&&Pl.names[r])||r||'').toLowerCase();let t=BPL_K[s.k]||s.k;
  if(s.k==='breach')t+=' ('+(s.nade||'plain')+')';if(D)t+=' · '+(D.la||'door').toLowerCase();else if(s.panel)t+=' · '+nm(s.panel)+' alarm panel';else if(s.room)t+=' · '+nm(s.room);if(s.go)t+=' · waits for GO '+(s.go==='all'?'ALL':s.go);return t}
function bdPlanAdd(H,ti,s){const T=bdTeamOf(H,ti);if(!T)return;T.plan.push(s);T.rev++;if(T.pi>=T.plan.length-1&&T.ps&&T.ps.done)T.ps=null}
function bdPlanDel(H,ti,i){const T=bdTeamOf(H,ti);if(!T||i<0||i>=T.plan.length)return;T.plan.splice(i,1);if(i<T.pi)T.pi--;else if(i===T.pi)T.ps=null;T.rev++}
function bdPlanClear(H,ti){const T=bdTeamOf(H,ti);if(!T)return;T.plan=[];T.pi=0;T.ps=null;T.rev++}
function bdPlanGo(H,code){const Q=bdPlan(H);Q.go[code]=W.t;bdSnd('order');bdSay(H.bd,code==='all'?'GO (all teams)':'GO '+code)}
// ---- running a plan: each team's current step, issued as the order it stands for; on to the next when it is done
function bdPlanTeam(H,ti){const B=H.bd;return B.allies.filter(a=>!a.dead&&!a.pid&&(a.team||0)===ti)}
function bdPlanIssue(H,ti,O){const B=H.bd;B.teams[ti].order=Object.assign({n:++B.ordN,t:W.t,plan:1},O)}
function bdPlanDoorO(H,D,me){const ns=D.ax==='n'||D.ax==='s',idOf=R=>{for(const id in H.Pl.rooms)if(H.Pl.rooms[id]===R)return id;return''};
  // the near side: the side the team is on (its first live soldier), so the room beyond is the one to clear
  const sd=ns?Math.sign(me.z-D.z)||1:Math.sign(me.x-D.x)||1,ca=ns?(D.A.z0+D.A.z1)/2-D.z:(D.A.x0+D.A.x1)/2-D.x,far=Math.sign(ca)===sd?D.B:D.A;
  return{door:{x:D.x,z:D.z,w:D.w,ns,sd},room:idOf(far),x:ns?D.x:D.x-sd*BRD.breach.in,z:ns?D.z-sd*BRD.breach.in:D.z,go:false}}
function bdPlanTick(H,dt){const B=H.bd,Q=bdPlan(H),t=W.t;bdPlanSee(H);
  B.teams.forEach((T,ti)=>{if(!T.plan||!T.plan.length||T.pi>=T.plan.length)return;const s=T.plan[T.pi],men=bdPlanTeam(H,ti);if(!men.length)return;
    if(!T.ps||T.ps.i!==T.pi||T.ps.rev!==T.rev){const keep=T.ps&&T.ps.i===T.pi&&T.ps.started;T.ps={i:T.pi,rev:T.rev,ready:t,started:false};if(keep)T.ps.ready=t}
    const P=T.ps,goOK=c=>!c||(Q.go[c]||-1)>P.ready||(Q.go.all||-1)>P.ready;
    // a go code holds the step's start (a breach's holds its throw instead)
    if(s.k!=='breach'&&!goOK(s.go)){T.state='waiting for GO '+(s.go==='all'?'ALL':s.go);return}
    const D=s.di!=null?H.Pl.doors[s.di]:null,g=D&&D.gate&&H.gates[D.gate];
    if(!P.started){P.started=true;P.t0=t;
      if(s.k==='move'||s.k==='defend'||s.k==='cover')bdPlanIssue(H,ti,{k:'move',x:s.x,z:s.z,room:s.room});
      else if(s.k==='clear')bdPlanIssue(H,ti,{k:'clear',room:s.room,x:s.x,z:s.z});
      else if(s.k==='wait')bdPlanIssue(H,ti,{k:'hold',x:men[0].x,z:men[0].z});
      else if(D&&(s.k==='stack'||s.k==='breach'||s.k==='cut'||s.k==='hack'))bdPlanIssue(H,ti,Object.assign({k:s.k==='breach'&&s.nade!=='plain'?s.nade:'stack'},bdPlanDoorO(H,D,men[0])));
      else if(s.k==='hack'&&s.panel){const q=(H.Pl.alarmPanels||[]).find(p=>p.room===s.panel),st=H.st.find(x=>x.alrPanel===s.panel);bdPlanIssue(H,ti,{k:'move',x:st?st.x:q.x,z:st?st.z:q.z,room:s.panel})}}
    const O=T.order,arr=men.every(a=>a.arr),stk=men.every(a=>a.stk||a.arr);let done=false;
    if(s.k==='move'||s.k==='defend'||s.k==='cover'){if(arr){done=true;T.face=s.face||null}}
    else if(s.k==='clear')done=!!B.clear[s.room]||arr&&!B.foes.some(f=>f.room===s.room&&!f.dead&&!f.off);
    else if(s.k==='wait')done=true;
    else if(s.k==='stack')done=!!D&&stk;
    else if(s.k==='breach'&&D){if(g&&!g.open){T.state='at a shut door: open it first';return}
      if(!O.go){if(!stk){T.state='stacking';return}if(!goOK(s.go)){T.state='stacked, waiting for GO '+(s.go==='all'?'ALL':s.go);return}
        const nk=O.k;if((nk==='flash'||nk==='frag')&&B[nk]>0){B[nk]--;bdSnd('nade');B.nades.push({k:nk,x:O.x,z:O.z,t:t+BRD.breach.fuse,from:[O.door.x,O.door.z]})}O.go=true;O.goT=t;bdSay(B,bdTeamName(ti)+': in')}
      else done=t>O.goT+BRD.breach.fuse+.5&&(arr||t>O.goT+8)}
    else if((s.k==='cut'||s.k==='hack')&&D){if(!g||g.open)done=true;else if(stk){P.w=(P.w||0)+dt;const need=s.k==='cut'?BPL.cutT:bdGK(H,D.gate)==='key'?BPL.keyHackT:BPL.hackT;T.state=(s.k==='cut'?'cutting':'hacking')+' '+Math.round(100*P.w/need)+'%';
        if(P.w>=need){if(s.k==='cut'){bdGateOpen(H,D.gate,'Cut through: the panel drops');for(const f of B.foes)if(!f.dead&&!f.off&&Math.hypot(f.x-D.x,f.z-D.z)<16){f.seen=true;f.alertT=Math.min(f.alertT,t+.3)}}else bdGateOpen(H,D.gate,'Lock open');done=true}}}
    else if(s.k==='hack'&&s.panel){if(arr){P.w=(P.w||0)+dt;T.state='hacking the panel '+Math.round(100*P.w/BPL.panelT)+'%';if(P.w>=BPL.panelT){bdGateOpen(H,'ap:'+s.panel);done=true}}}
    else done=true;
    if(done){T.pi++;T.ps=null;T.state='';if(T.pi>=T.plan.length&&!s.k.match(/defend|cover|wait/))T.state='plan done'}
    else if(!T.state||!/waiting|stack|cut|hack|shut/.test(T.state))T.state=BPL_K[s.k]||s.k});
  // a team defending or covering keeps its facing while it holds there
  B.teams.forEach((T,ti)=>{if(!T.face)return;if(T.order&&!T.order.plan){T.face=null;return}for(const a of bdPlanTeam(H,ti))if(a.arr&&!(a.tg&&!a.tg.dead)){const want=Math.atan2(T.face[0]-a.x,T.face[1]-a.z);a.yaw=want;if(a.n)a.n.yaw=want}})}
{const d=BD_SHIP.def,o=d.bdTick;d.bdTick=function(H,dt){const r=o.apply(this,arguments);try{if(H.bd&&!H.mirror&&H.bd.teams)bdPlanTick(H,dt)}catch(e){lrErr(e)}return r}}
// a manual order (1 to 7) to a team drops its plan; G in the fight is also "go" for the plan (the team picked, or all)
{const o=bdOrder;bdOrder=function(H,k){const B=H.bd;try{const tm=B.sel<0?B.teams.map((T,i)=>i):[B.sel];for(const i of tm)if(B.teams[i]&&B.teams[i].plan&&B.teams[i].plan.length){bdPlanClear(H,i);B.teams[i].face=null}}catch(e){}return o.apply(this,arguments)}}
{const o=bdGo;bdGo=function(H){const B=H.bd;try{const Q=bdPlan(H),waiting=B.teams.some(T=>T.plan&&T.pi<T.plan.length);if(waiting){Q.go[B.sel<0?'all':bdTeamCode(B.sel)]=W.t}}catch(e){}return o.apply(this,arguments)}}
// ---- the screen: a panel (the fight goes on), the map drawn on its canvas every frame
function bdPlanHtml(H){const B=H.bd,Q=bdPlan(H),ro=!!H.mirror,sel=Q.sel;const tabs=B.teams.map((T,i)=>`<button class="btn sm${i===sel?' pri':''}" type="button" data-lr="pl" data-arg="sel|${i}">${bdTeamName(i)}</button>`).join('');
  const P=Q.pick,tgt=!P?'Click the map: a compartment (a point in it), a door, or an alarm panel.':P.k==='door'?`Door: ${esc((H.Pl.doors[P.di].la||'door'))}`:P.k==='panel'?`Alarm panel: ${esc((H.Pl.names[P.room]||P.room))}`:`${esc((H.Pl.names[P.room]||P.room||'').toString())} (a point)`;
  const ob=(a,lab,key,off)=>`<button class="btn sm" type="button" data-lr="pl" data-arg="${a}"${off?' disabled':''}>${lab}${key?` <kbd>${key}</kbd>`:''}</button>`;
  let acts='';if(!ro){if(Q.face)acts=`<div class="note">Click where they should face.</div>`;else if(!P)acts='';else if(P.k==='door'){const D=H.Pl.doors[P.di],g=D.gate&&H.gates[D.gate],shut=g&&!g.open,bulk=D.gate&&bdGK(H,D.gate)==='bulk';
      acts=ob('add|stack','Stack','1')+ob('add|breach|flash','Breach: flash','2',shut)+ob('add|breach|frag','Breach: frag','3',shut)+ob('add|breach|plain','Breach','4',shut)+ob('add|cover','Cover this door','5')+ob('add|cut','Cut it','6',!shut)+ob('add|hack','Hack its lock','7',!shut||bulk)}
    else if(P.k==='panel')acts=ob('add|hack','Hack the panel','1')+ob('add|defend','Defend here','2');
    else acts=ob('add|move','Move here','1')+ob('add|clear','Clear the room','2')+ob('add|defend','Defend here (then click a facing)','3')+ob('add|cover','Cover an angle (then click a facing)','4')}
  const code=Q.code;const codes=!ro?`<span class="note" style="margin:0 6px 0 0">Next step waits for:</span>${['none',...BPL.go].map(c=>`<button class="btn sm${(c==='none'?!code:code===c)?' pri':''}" type="button" data-lr="pl" data-arg="code|${c}">${c==='none'?'no go':'GO '+(c==='all'?'ALL':c)}</button>`).join('')}`:'';
  const lists=B.teams.map((T,i)=>{const pl=T.plan||[];return`<div style="text-align:left;margin:4px 0"><b>${bdTeamName(i)}</b> <span class="note" style="margin:0">${esc(T.state||'')}</span>${pl.map((s,j)=>`<div style="font-size:12px;margin:1px 0 1px 10px;opacity:${j<T.pi?.45:1}">${j===T.pi?'▸ ':''}${j+1}. ${esc(bdPlanText(H,s))}${ro?'':` <button class="btn sm" type="button" data-lr="pl" data-arg="del|${i}|${j}">✕</button>`}</div>`).join('')||'<div class="note" style="margin:0 0 0 10px">no plan (orders 1 to 7 as usual)</div>'}</div>`}).join('');
  const go=ro?'':BPL.go.map(c=>`<button class="btn${c==='all'?' pri':''}" type="button" data-lr="pl" data-arg="go|${c}">GO ${c==='all'?'ALL':c}</button>`).join('');
  return`<div class="c-title" style="font-size:18px">Plan${ro?` · ${esc(H.mis.host||'the host')}'s`:''}</div><div class="note" style="margin:2px 0 6px">The fight goes on while you plan. ${ro?'Read only: the host plans.':'P, E or Esc closes · Backspace drops the last step'}</div>
<canvas id="bdPlanCv" width="900" height="470" style="width:100%;max-width:900px;background:rgba(0,0,0,.35);border-radius:6px;cursor:crosshair"></canvas>
${ro?'':`<div style="margin:6px 0">${tabs} <span class="note" style="margin:0 0 0 8px">${tgt}</span></div><div class="act" style="justify-content:center;gap:6px;flex-wrap:wrap;margin:4px 0">${acts}</div><div class="act" style="justify-content:center;gap:4px;flex-wrap:wrap;margin:4px 0">${codes}</div>`}
<div style="max-height:22vh;overflow:auto;margin:6px 0">${lists}</div><div class="act" style="justify-content:center;gap:8px;flex-wrap:wrap">${go}${ro?'':`<button class="btn" type="button" data-lr="pl" data-arg="clr">Clear ${bdTeamName(sel).toLowerCase()}'s plan</button>`}<button class="btn" type="button" data-lr="x">Close <kbd>P</kbd></button></div>`}
function bdPlanAct(H,arg){const B=H.bd,Q=bdPlan(H),a=String(arg).split('|');if(H.mirror&&a[0]!=='x')return;
  if(a[0]==='sel'){Q.sel=clamp(+a[1]||0,0,B.teams.length-1);Q.face=null}
  else if(a[0]==='code')Q.code=a[1]==='none'?null:a[1];
  else if(a[0]==='go')bdPlanGo(H,a[1]);
  else if(a[0]==='clr')bdPlanClear(H,Q.sel);
  else if(a[0]==='del')bdPlanDel(H,+a[1],+a[2]);
  else if(a[0]==='add'&&Q.pick){const P=Q.pick,k=a[1],s={k,go:Q.code||null};if(P.k==='door'){s.di=P.di;const D=H.Pl.doors[P.di];s.x=D.x;s.z=D.z;s.y=D.y;if(k==='breach')s.nade=a[2]||'plain';if(k==='cover'){s.k='cover';const ns=D.ax==='n'||D.ax==='s',me=bdPlanTeam(H,Q.sel)[0]||H,sd=ns?Math.sign(me.z-D.z)||1:Math.sign(me.x-D.x)||1;s.x=ns?D.x+D.w/2+1.6:D.x+sd*3.2;s.z=ns?D.z+sd*3.2:D.z+D.w/2+1.6;s.room=bdRoomAt(H,s.x,s.z);s.face=[D.x,D.z]}}
    else if(P.k==='panel'){s.panel=P.room;s.room=P.room;if(k==='defend'){const st=H.st.find(x=>x.alrPanel===P.room);s.x=st.x;s.z=st.z}}else{s.x=P.x;s.z=P.z;s.y=P.y;s.room=P.room}
    if((k==='defend'||k==='cover')&&!s.face){Q.face={ti:Q.sel,s};Q.code=null;return}
    bdPlanAdd(H,Q.sel,s);Q.code=null;bdSnd('order')}
  lrPanelDraw()}
// ---- the map: plain polygons (IW_ART.planDraw(H,ctx,data) draws it instead, if Fable's art is on and returns true)
function bdPlanView(H,w,h){const Q=bdPlan(H),Pl=H.Pl,a=Q.rot*Math.PI/2,ca=Math.cos(a),sa=Math.sin(a),pr=(x,y,z,s,ox,oy)=>{const u=x*ca-z*sa,v=x*sa+z*ca;return[ox+(u-v)*s*.866,oy+(u+v)*s*.5-y*s*.9]};
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const id in Pl.rooms){const R=Pl.rooms[id];for(const[x,z]of[[R.x0,R.z0],[R.x1,R.z0],[R.x0,R.z1],[R.x1,R.z1]])for(const yy of[R.y||0,(R.y||0)+3]){const p=pr(x,yy,z,1,0,0);x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}}
  const s=Math.min((w-30)/(x1-x0),(h-30)/(y1-y0)),ox=w/2-(x0+x1)/2*s,oy=h/2-(y0+y1)/2*s;
  return{s,ox,oy,a,P:(x,y,z)=>pr(x,y,z,s,ox,oy),inv:(X,Y,y)=>{const p=(X-ox)/(s*.866),q=(Y-oy+y*s*.9)/(s*.5),u=(p+q)/2,v=(q-p)/2;return[u*ca+v*sa,-u*sa+v*ca]}}}
// what the map shows (the same for Fable's renderer): compartments known or fogged, doors, panels, guards last seen, squads, the plan
function bdPlanData(H){const B=H.bd,Pl=H.Pl,Q=bdPlan(H),mir=H.mirror&&H.cg&&H.cg.pln,seen=mir?mir.seen:Q.seen,t=W.t;
  const rooms=Object.keys(Pl.rooms).map(id=>{const R=Pl.rooms[id];return{id,name:Pl.names&&Pl.names[id]||id,x0:R.x0,x1:R.x1,z0:R.z0,z1:R.z1,y:R.y||0,h:R.h||3,known:id==='bay'||!!seen[id],deck:typeof bdDeckOf==='function'?bdDeckOf(H,R.y||0):1}});
  const kn=id=>id==='bay'||!!seen[id];
  const doors=Pl.doors.map((D,i)=>{const g=D.gate&&H.gates&&H.gates[D.gate];return{i,x:D.x,z:D.z,y:D.y,w:D.w,ns:D.ax==='n'||D.ax==='s',known:kn(D.A.id)||kn(D.B.id),state:!g?'open':g.open?(g.jam?'jammed':'open'):g.sealed?'sealed':'shut',kind:D.gate?bdGK(H,D.gate):'open'}});
  const panels=(Pl.alarmPanels||[]).filter(q=>kn(q.room)).map(q=>({room:q.room,x:q.x,z:q.z,y:(Pl.rooms[q.room]&&Pl.rooms[q.room].y)||0,dead:!!(H.alr&&H.alr.rooms[q.room]&&H.alr.rooms[q.room].dead)}));
  const gsrc=mir?mir.guards:Object.entries(Q.guards).map(([i,g])=>g);const guards=gsrc.filter(g=>t-g[3]<BPL.ghostT||mir).map(g=>({x:g[0],z:g[1],y:g[2],age:mir?0:t-g[3],dead:!!g[4],robot:!!g[5]}));
  const men=B.allies.filter(a=>!a.dead).map(a=>({x:a.x,z:a.z,y:a.y||0,team:a.team||0,mine:!a.pid}));
  const plans=mir?mir.teams:B.teams.map((T,i)=>({pi:T.pi||0,state:T.state||'',steps:(T.plan||[]).map(s=>({k:s.k,x:s.x,z:s.z,y:s.y||(s.room&&Pl.rooms[s.room]?Pl.rooms[s.room].y||0:0),go:s.go||null,face:s.face||null,nade:s.nade||null}))}));
  return{rooms,doors,panels,guards,men,me:{x:H.x,z:H.z,y:H.y||0,yaw:H.yaw},plans,hurt:t-(B.hurt||-9)<.7,go:Q.go,sel:Q.sel,pick:Q.pick}}
const BPL_COL=['#59c7ff','#ffb347','#9be37a'];
function bdPlanDraw(H){const cv=document.getElementById('bdPlanCv');if(!cv)return;const c=cv.getContext('2d'),w=cv.width,h=cv.height,V=bdPlanView(H,w,h),Dt=bdPlanData(H);H.planV=V;c.clearRect(0,0,w,h);
  if(typeof IW_ART==='object'&&IW_ART&&IW_ART.on&&IW_ART.planDraw){try{if(IW_ART.planDraw(H,c,Dt,V))return}catch(e){lrErr(e)}}
  const poly=(pts,fill,stroke)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.stroke()}};
  const rs=Dt.rooms.slice().sort((a,b)=>a.y-b.y);c.lineWidth=1;
  for(const R of rs){const f=[[R.x0,R.z0],[R.x1,R.z0],[R.x1,R.z1],[R.x0,R.z1]].map(([x,z])=>V.P(x,R.y,z));
    if(!R.known){poly(f,'rgba(60,70,90,.18)',null);continue}poly(f,'rgba(70,170,220,.16)','rgba(120,210,255,.75)');const top=[[R.x0,R.z0],[R.x1,R.z0],[R.x1,R.z1],[R.x0,R.z1]].map(([x,z])=>V.P(x,R.y+Math.min(R.h,3),z));c.strokeStyle='rgba(120,210,255,.25)';for(let i=0;i<4;i++){c.beginPath();c.moveTo(f[i][0],f[i][1]);c.lineTo(top[i][0],top[i][1]);c.stroke()}
    const m=V.P((R.x0+R.x1)/2,R.y,(R.z0+R.z1)/2);c.fillStyle='rgba(200,230,255,.7)';c.font='10px sans-serif';c.textAlign='center';c.fillText(R.name,m[0],m[1])}
  for(const D of Dt.doors){if(!D.known)continue;const p=V.P(D.x,D.y+.2,D.z);c.fillStyle=D.state==='open'?'#7fe3a0':D.state==='jammed'?'#ffe066':D.state==='sealed'?'#ff5d4f':'#f0b24a';c.fillRect(p[0]-3,p[1]-3,6,6)}
  for(const q of Dt.panels){const p=V.P(q.x,q.y+1,q.z);c.fillStyle=q.dead?'#666':'#ff8f6b';c.beginPath();c.arc(p[0],p[1],3,0,TAU);c.fill()}
  for(const g of Dt.guards){const p=V.P(g.x,g.y,g.z),al=g.dead?.3:clamp(1-g.age/BPL.ghostT,.25,1);c.fillStyle=`rgba(255,80,70,${al})`;c.beginPath();c.arc(p[0],p[1],g.robot?5:3.5,0,TAU);c.fill()}
  for(const m of Dt.men){const p=V.P(m.x,m.y,m.z);c.fillStyle=BPL_COL[m.team]||'#ccc';c.beginPath();c.arc(p[0],p[1],3.5,0,TAU);c.fill()}
  {const p=V.P(Dt.me.x,Dt.me.y,Dt.me.z);c.fillStyle='#fff';c.beginPath();c.arc(p[0],p[1],4.5,0,TAU);c.fill()}
  Dt.plans.forEach((T,ti)=>{let prev=null;T.steps.forEach((s,j)=>{if(s.x==null)return;const p=V.P(s.x,s.y,s.z);c.strokeStyle=BPL_COL[ti]||'#ccc';c.fillStyle=c.strokeStyle;if(prev){c.setLineDash([4,3]);c.beginPath();c.moveTo(prev[0],prev[1]);c.lineTo(p[0],p[1]);c.stroke();c.setLineDash([])}
    c.beginPath();c.arc(p[0],p[1],j===T.pi?7:5,0,TAU);c.stroke();c.font='bold 10px sans-serif';c.textAlign='center';c.fillText(String(j+1)+(s.go?' '+(s.go==='all'?'ALL':s.go):''),p[0],p[1]-8);
    if(s.face){const f=V.P(s.face[0],s.y,s.face[1]);c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[0]+(f[0]-p[0])*.25,p[1]+(f[1]-p[1])*.25);c.stroke()}prev=p})});
  if(Dt.pick&&Dt.pick.x!=null){const p=V.P(Dt.pick.x,Dt.pick.y||0,Dt.pick.z);c.strokeStyle='#fff';c.beginPath();c.arc(p[0],p[1],9,0,TAU);c.stroke()}
  // shot while planning: the edge flashes and says so
  if(Dt.hurt){c.strokeStyle='rgba(255,60,50,.9)';c.lineWidth=8;c.strokeRect(4,4,w-8,h-8);c.lineWidth=1;c.fillStyle='#ff5d4f';c.font='bold 14px sans-serif';c.textAlign='center';c.fillText('UNDER FIRE',w/2,22)}}
// a click on the map: a door, an alarm panel, else a point in a known compartment (the nearest deck under the cursor)
function bdPlanPick(H,X,Y){const Q=bdPlan(H),V=H.planV;if(!V)return null;const Dt=bdPlanData(H);let best=null,bd=14;
  for(const D of Dt.doors){if(!D.known)continue;const p=V.P(D.x,D.y+.2,D.z),d=Math.hypot(p[0]-X,p[1]-Y);if(d<bd){bd=d;best={k:'door',di:D.i,x:D.x,z:D.z,y:D.y}}}
  for(const q of Dt.panels){const p=V.P(q.x,q.y+1,q.z),d=Math.hypot(p[0]-X,p[1]-Y);if(d<bd){bd=d;best={k:'panel',room:q.room,x:q.x,z:q.z,y:q.y}}}
  if(best)return best;const rs=Dt.rooms.filter(R=>R.known).sort((a,b)=>b.y-a.y);for(const R of rs){const[x,z]=V.inv(X,Y,R.y);if(x>R.x0+.6&&x<R.x1-.6&&z>R.z0+.6&&z<R.z1-.6)return{k:'pt',x,z,y:R.y,room:R.id}}return null}
function bdPlanClick(H,X,Y){const Q=bdPlan(H);if(H.mirror)return;const p=bdPlanPick(H,X,Y);if(Q.face){if(p){const F=Q.face;F.s.face=[p.x,p.z];bdPlanAdd(H,F.ti,F.s);bdSnd('order')}Q.face=null;lrPanelDraw();return}Q.pick=p;lrPanelDraw()}
addEventListener('mousedown',ev=>{try{const H=LR;if(!H||H.panel!=='bdplan'||!ev.target||ev.target.id!=='bdPlanCv')return;const r=ev.target.getBoundingClientRect(),X=(ev.clientX-r.left)*ev.target.width/r.width,Y=(ev.clientY-r.top)*ev.target.height/r.height;bdPlanClick(H,X,Y);ev.preventDefault()}catch(e){lrErr(e)}},true);
// the keys while it is open (the panel's own: digits pick an order for the target, P/E/Esc close)
addEventListener('keydown',ev=>{try{const H=LR;if(!H||H.panel!=='bdplan'||ev.repeat)return;const c=ev.code,Q=bdPlan(H);
    if(c==='KeyP'){lrPanel(null);ev.preventDefault();ev.stopImmediatePropagation();return}
    if(H.mirror)return;if(c==='Tab'){Q.sel=(Q.sel+1)%H.bd.teams.length;lrPanelDraw();ev.preventDefault();ev.stopImmediatePropagation();return}
    if(c==='Backspace'){const T=bdTeamOf(H,Q.sel);if(T&&T.plan.length)bdPlanDel(H,Q.sel,T.plan.length-1);lrPanelDraw();ev.preventDefault();ev.stopImmediatePropagation();return}
    if(c==='KeyG'){bdPlanGo(H,'all');lrPanelDraw();ev.preventDefault();ev.stopImmediatePropagation();return}
    if(c==='KeyR'){Q.rot=(Q.rot+1)%4;ev.preventDefault();ev.stopImmediatePropagation();return}}catch(e){lrErr(e)}},true);
{const d=BD_SHIP.def,o=d.panelHtml;d.panelHtml=function(H,k){if(k==='bdplan')return bdPlanHtml(H);return o.apply(this,arguments)}}
{const d=BD_SHIP.def,o=d.panelAct;d.panelAct=function(H,a,arg){if(a==='pl'){bdPlanAct(H,arg);return}return o.apply(this,arguments)}}
{const d=BD_SHIP.def,o=d.panelKey;d.panelKey=function(H,n){if(H.panel==='bdplan'){if(H.mirror)return;const el=document.getElementById('lrMenu'),b=el&&[...el.querySelectorAll('[data-arg^="add|"]')][n-1];if(b&&!b.disabled)bdPlanAct(H,b.getAttribute('data-arg'));return}return o.apply(this,arguments)}}
{const d=BD_SHIP.def,o=d.onKey;d.onKey=function(H,c){if(c==='KeyP'&&H.bd&&!H.bd.down){lrPanel('bdplan');return}return o.apply(this,arguments)}}
// the panel is wide (a map), and its canvas is drawn every frame
{const o=lrPanelDraw;lrPanelDraw=function(){const r=o.apply(this,arguments);try{const H=LR;if(H&&H.panel==='bdplan'){const el=document.getElementById('lrMenu');if(el){el.style.maxWidth='min(960px,96vw)';el.style.width='min(960px,96vw)';el.style.top='50%';el.style.padding='10px 14px'}}}catch(e){}return r}}
{const d=BD_SHIP.def,o=d.bdHud;d.bdHud=function(H,c,SF){const r=o.apply(this,arguments);try{if(H.panel==='bdplan')bdPlanDraw(H)}catch(e){lrErr(e)}return r}}
// ---- co-op: the host's plan, fog and guards go to the guests (they see it, read only)
{const o=bdcSnap;bdcSnap=function(H,M){const m=o.apply(this,arguments);try{const Q=bdPlan(H),B=H.bd;if(W.t>=(Q.snapT||0)){Q.snapT=W.t+1;m.pln={seen:Object.keys(Q.seen),guards:Object.values(Q.guards).filter(g=>W.t-g[3]<BPL.ghostT).map(g=>g.map(v=>typeof v==='number'?bdcR(v,10):v)),
        teams:B.teams.map(T=>({pi:T.pi||0,state:T.state||'',steps:(T.plan||[]).map(s=>({k:s.k,x:s.x!=null?bdcR(s.x,10):null,z:s.z!=null?bdcR(s.z,10):null,y:s.y||0,go:s.go||null,face:s.face||null,nade:s.nade||null}))}))}}}catch(e){}return m}}
{const o=bdcApply;bdcApply=function(H,m){const r=o.apply(this,arguments);try{if(m.pln){const S0={};for(const id of m.pln.seen)S0[id]=1;H.cg.pln={seen:S0,guards:m.pln.guards,teams:m.pln.teams}}}catch(e){lrErr(e)}return r}}
// ---- the playtest menu: the planning screen on a carrier, past the breach
if(typeof PT_J!=='undefined')PT_J.push(['plan','Boarding','The planning screen (a carrier, past the breach)','P opens it: click a door or a compartment, pick an order; chain steps per team (Tab); give a step a GO code; GO ALL',()=>ptEx('carrier',H=>{const Q=bdPlan(H);Q.seen.breach=1;try{bdPlanSee(H)}catch(e){}lrPanel('bdplan')})]);
