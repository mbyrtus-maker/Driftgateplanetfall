//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_planart.js
// ============================================================ the planning map, drawn (graphics, 7 Dec 2026)
// IW_ART.planDraw(H,ctx,data,view) for 16…y_plan.js: the boarding's layout as a glowing wireframe on black, every deck in 3D
// over a grid plane. Known compartments in the owner's tint (your own bay green), fogged ones a faint dotted outline; doors
// as little frames coloured by state with a padlock when shut or sealed; alarm panels as bells; guards as red last-known
// marks that fade and ripple with age (robots square); your teams as coloured chevrons with dashed paths and numbered
// waypoints; a breach (a step with a grenade) a burst, a door step a stack mark, a hold/defend/cover step a facing cone; GO
// codes as boxed tags; UNDER FIRE a red edge. The look only: a thin-line wireframe; no one's characters or emblems.
// Controls (this file's): the wheel zooms; right-drag (or [ and ]) orbits, up and down tilts; PageUp/PageDown or , and .
// isolate a deck (the others ghosted); 0 or Home resets. R still turns it a quarter (the screen's own).
// The projection stays the screen's kind (an axonometric with an exact inverse), so its click picking works: H.planV is set
// to this view each frame. PLW: every size and colour in one place.
const PLW={ang:0,tilt:.5,zoom:1,deck:0,a:null,vy:1.25,tint:{varkesh:[255,150,70],halcyon:[90,235,225],ostrova:[190,140,255],unbound:[255,180,90],freeport:[110,215,255]},team:['#59c7ff','#ffb347','#9be37a'],drag:null};
function plwView(H,w,h){const Q=bdPlan(H),Pl=H.Pl,want=Q.rot*Math.PI/2+PLW.ang;if(PLW.a==null||Math.abs(PLW.a-want)>7)PLW.a=want;PLW.a+=(want-PLW.a)*.2;const a=PLW.a+Math.PI/4,ca=Math.cos(a),sa=Math.sin(a),ky=clamp(PLW.tilt,.25,.85),kv=Math.sqrt(1-ky*ky)*PLW.vy;
  const pr=(x,y,z,s,ox,oy)=>{const u=x*ca-z*sa,v=x*sa+z*ca;return[ox+u*s,oy+v*s*ky-y*s*kv]};let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,cx=0,cz=0,n=0;
  for(const id in Pl.rooms){const R=Pl.rooms[id];cx+=(R.x0+R.x1)/2;cz+=(R.z0+R.z1)/2;n++}cx/=n||1;cz/=n||1;
  // fitted for the widest turn (so it does not breathe as it orbits): the layout's radius about its middle
  let rad=1,ylo=1e9,yhi=-1e9;for(const id in Pl.rooms){const R=Pl.rooms[id];for(const[x,z]of[[R.x0,R.z0],[R.x1,R.z0],[R.x0,R.z1],[R.x1,R.z1]])rad=Math.max(rad,Math.hypot(x-cx,z-cz));ylo=Math.min(ylo,R.y||0);yhi=Math.max(yhi,(R.y||0)+3)}
  // fitted to what this turn and tilt show, eased so it does not jump as it orbits
  let bx0=1e9,bx1=-1e9,by0=1e9,by1=-1e9;for(const id in Pl.rooms){const R=Pl.rooms[id];for(const[x,z]of[[R.x0,R.z0],[R.x1,R.z0],[R.x0,R.z1],[R.x1,R.z1]])for(const yy of[R.y||0,(R.y||0)+3]){const q=pr(x,yy,z,1,0,0);bx0=Math.min(bx0,q[0]);bx1=Math.max(bx1,q[0]);by0=Math.min(by0,q[1]);by1=Math.max(by1,q[1])}}
  const fit=Math.min((w-50)/(bx1-bx0),(h-70)/(by1-by0));PLW.fit=PLW.fit&&Math.abs(PLW.fit-fit)<fit?PLW.fit+(fit-PLW.fit)*.2:fit;const s=PLW.fit*PLW.zoom,ox=w/2-(bx0+bx1)/2*s,oy=h/2-(by0+by1)/2*s+6;
  return{s,ox,oy,a,ky,kv,ylo,yhi,cx,cz,rad,P:(x,y,z)=>pr(x,y,z,s,ox,oy),inv:(X,Y,y)=>{const u=(X-ox)/s,v=(Y-oy+y*s*kv)/(s*ky);return[u*ca+v*sa,-u*sa+v*ca]}}}
IW_ART.planDraw=(H,c,Dt,V0)=>{const cv=c.canvas,w=cv.width,h=cv.height,V=plwView(H,w,h),t=performance.now()/1000,P=V.P,key=(H.Pl.S&&H.Pl.S.key)||'freeport',T=PLW.tint[key]||PLW.tint.freeport,decks=[...new Set(Dt.rooms.map(r=>r.deck))].sort((a,b)=>a-b);
  H.planV=V;if(PLW.deck&&!decks.includes(PLW.deck))PLW.deck=0;const iso=PLW.deck,dk=y=>{let b=null,bd=1e9;for(const r of Dt.rooms){const e=Math.abs(r.y-y);if(e<bd){bd=e;b=r.deck}}return b},vis=d=>!iso||d===iso?1:.18;
  const rgba=(C,a)=>`rgba(${C[0]},${C[1]},${C[2]},${a})`,line=(pts,col,wd,close)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));if(close)c.closePath();c.strokeStyle=col;c.lineWidth=wd;c.stroke()},
    glow=(pts,C,a,close)=>{line(pts,rgba(C,a*.16),5,close);line(pts,rgba(C,a*.3),2.6,close);line(pts,rgba(C,a),1,close)},seg=(p,q,C,a)=>glow([p,q],C,a);
  c.save();c.globalCompositeOperation='source-over';c.fillStyle='#02040a';c.fillRect(0,0,w,h);c.globalCompositeOperation='lighter';c.lineCap='round';c.lineJoin='round';
  // the grid plane under the lowest deck, fading to the edges
  {const gy=V.ylo-1.2,R=V.rad*1.5,st=Math.max(4,Math.round(V.rad/9)*2),G=[40,150,190];for(let u=-R;u<=R+.1;u+=st){const k=.5*(1-Math.abs(u)/R)+.06;line([P(V.cx+u,gy,V.cz-R),P(V.cx+u,gy,V.cz+R)],rgba(G,.22*k),1);line([P(V.cx-R,gy,V.cz+u),P(V.cx+R,gy,V.cz+u)],rgba(G,.22*k),1)}}
  // compartments, the lowest deck first
  const rs=Dt.rooms.slice().sort((a,b)=>a.y-b.y||P(0,0,a.z0)[1]-P(0,0,b.z0)[1]);
  for(const R of rs){const al=vis(R.deck),C=R.id==='bay'?[110,255,170]:T,hh=Math.min(R.h,3),fl=[[R.x0,R.z0],[R.x1,R.z0],[R.x1,R.z1],[R.x0,R.z1]].map(([x,z])=>P(x,R.y,z)),tp=[[R.x0,R.z0],[R.x1,R.z0],[R.x1,R.z1],[R.x0,R.z1]].map(([x,z])=>P(x,R.y+hh,z));
    if(!R.known){c.setLineDash([2,5]);line(fl,rgba([120,140,170],.3*al),1,true);c.setLineDash([]);c.fillStyle=rgba([60,70,95],.05*al);c.beginPath();fl.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.fill();
      if(al===1){const m=P((R.x0+R.x1)/2,R.y,(R.z0+R.z1)/2);c.fillStyle='rgba(130,150,180,.35)';c.font='600 10px "Saira Semi Condensed",sans-serif';c.textAlign='center';c.fillText('?',m[0],m[1]+3)}continue}
    c.fillStyle=rgba(C,.07*al);c.beginPath();fl.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.fill();glow(fl,C,.95*al,true);line(tp,rgba(C,.3*al),1,true);for(let i=0;i<4;i++)line([fl[i],tp[i]],rgba(C,.3*al),1);
    // a floor grid inside, so the deck reads as a plane
    {const st=Math.max(2,(R.x1-R.x0)/4);for(let x=R.x0+st;x<R.x1-.1;x+=st)line([P(x,R.y,R.z0),P(x,R.y,R.z1)],rgba(C,.1*al),1);const sz=Math.max(2,(R.z1-R.z0)/Math.max(2,Math.round((R.z1-R.z0)/st)));for(let z=R.z0+sz;z<R.z1-.1;z+=sz)line([P(R.x0,R.y,z),P(R.x1,R.y,z)],rgba(C,.1*al),1)}
    if(al===1&&V.s*(R.x1-R.x0)>34){const m=P((R.x0+R.x1)/2,R.y,(R.z0+R.z1)/2);c.fillStyle=rgba(C.map(v=>Math.min(255,v+70)),.8);c.font='600 9px "Saira Semi Condensed",sans-serif';c.textAlign='center';c.fillText(String(R.name).toUpperCase().slice(0,18),m[0],m[1]+3)}}
  // deck tags down the left of the stack
  if(decks.length>1){c.font='700 10px "Saira Semi Condensed",sans-serif';c.textAlign='left';decks.forEach((d,i)=>{const on=!iso||iso===d;c.fillStyle=on?'rgba(200,235,255,.9)':'rgba(120,140,170,.4)';c.fillText((iso===d?'▸ ':'')+'DECK '+d,12,h-14-i*13)})}
  // doors: a frame, coloured by state; a padlock when shut or sealed
  for(const D of Dt.doors){if(!D.known)continue;const al=vis(dk(D.y));if(al<1&&al<.2&&false)continue;const C=D.state==='open'?[110,255,160]:D.state==='jammed'?[255,220,90]:D.state==='sealed'?[255,80,70]:[255,180,70],hw=(D.w||2.4)/2,e=D.ns?[1,0]:[0,1],
      a0=P(D.x-e[0]*hw,D.y,D.z-e[1]*hw),a1=P(D.x-e[0]*hw,D.y+2.4,D.z-e[1]*hw),b1=P(D.x+e[0]*hw,D.y+2.4,D.z+e[1]*hw),b0=P(D.x+e[0]*hw,D.y,D.z+e[1]*hw),bl=D.state==='jammed'||D.state==='sealed'?.6+.4*Math.sin(t*6):1;glow([a0,a1,b1,b0],C,.95*al*bl);
    if(D.state==='shut'||D.state==='sealed'){line([a0,b1],rgba(C,.5*al),1);line([a1,b0],rgba(C,.5*al),1);if(al===1){const m=P(D.x,D.y+3.3,D.z);c.strokeStyle=rgba(C,.95);c.lineWidth=1.2;c.strokeRect(m[0]-3.5,m[1]-1,7,5.5);c.beginPath();c.arc(m[0],m[1]-1,2.4,Math.PI,0);c.stroke()}}}
  // alarm panels: a bell
  for(const q of Dt.panels){const al=vis(dk(q.y));if(al<1)continue;const m=P(q.x,q.y+1.6,q.z),C=q.dead?[120,150,190]:[255,120,90];c.strokeStyle=rgba(C,.95);c.lineWidth=1.2;c.beginPath();c.moveTo(m[0]-4,m[1]+3);c.lineTo(m[0]-2.5,m[1]-2);c.arc(m[0],m[1]-2,2.5,Math.PI,0);c.lineTo(m[0]+4,m[1]+3);c.closePath();c.stroke();c.fillStyle=rgba(C,.9);c.fillRect(m[0]-1,m[1]+3.5,2,1.6);if(q.dead)line([[m[0]-5,m[1]+5],[m[0]+5,m[1]-5]],rgba(C,.9),1.2)}
  // guards: last known, fading; a ripple while fresh
  for(const g of Dt.guards){const al=vis(dk(g.y));if(al<1)continue;const m=P(g.x,g.y+.2,g.z),gt=(typeof BPL==='object'&&BPL.ghostT)||30,k=g.dead?.25:clamp(1-g.age/gt,.2,1),C=[255,70,60],r=g.robot?5:4;
    if(g.robot)glow([[m[0]-r,m[1]-r],[m[0]+r,m[1]-r],[m[0]+r,m[1]+r],[m[0]-r,m[1]+r]],C,k,true);else glow([[m[0],m[1]-r-1],[m[0]+r,m[1]],[m[0],m[1]+r+1],[m[0]-r,m[1]]],C,k,true);if(g.dead){line([[m[0]-4,m[1]-4],[m[0]+4,m[1]+4]],rgba(C,.5),1)}
    else{line([m,P(g.x,g.y+1.8,g.z)],rgba(C,.5*k),1);if(g.age<6){const u=(t*.8+g.x)%1;c.strokeStyle=rgba(C,(1-u)*.6*k);c.lineWidth=1;c.beginPath();c.ellipse(m[0],m[1],4+u*12,(4+u*12)*V.ky,0,0,TAU);c.stroke()}else{c.fillStyle=rgba(C,.6*k);c.font='600 8px "Saira Semi Condensed",sans-serif';c.textAlign='center';c.fillText(Math.round(g.age)+'s',m[0],m[1]-9)}}}
  // the plans: from where each team stands, through its steps
  const cen={};for(const m of Dt.men){if(!m.mine)continue;const q=cen[m.team]||(cen[m.team]=[0,0,0,0]);q[0]+=m.x;q[1]+=m.y;q[2]+=m.z;q[3]++}
  const hex=s=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)];
  Dt.plans.forEach((Tm,ti)=>{const C=hex(PLW.team[ti]||'#cccccc'),sel=Dt.sel===ti,q=cen[ti];let prev=q&&q[3]?P(q[0]/q[3],q[1]/q[3]+.2,q[2]/q[3]):null;
    Tm.steps.forEach((s,j)=>{if(s.x==null)return;const done=j<Tm.pi,cur=j===Tm.pi,k=(done?.3:1)*vis(dk(s.y))*(sel?1:.75),p=P(s.x,s.y+.2,s.z);
      if(prev&&!done){c.setLineDash([5,4]);c.lineDashOffset=-t*14;glow([prev,p],C,.8*k);c.setLineDash([]);const a=Math.atan2(p[1]-prev[1],p[0]-prev[0]),mx=(prev[0]+p[0])/2,my=(prev[1]+p[1])/2;line([[mx-5*Math.cos(a-.5),my-5*Math.sin(a-.5)],[mx,my],[mx-5*Math.cos(a+.5),my-5*Math.sin(a+.5)]],rgba(C,.9*k),1.3)}
      // the facing cone (hold, defend, cover)
      if(s.face){const an=Math.atan2(s.face[0]-s.x,s.face[1]-s.z),L=5,sp=.45,e1=P(s.x+Math.sin(an-sp)*L,s.y+.2,s.z+Math.cos(an-sp)*L),e2=P(s.x+Math.sin(an+sp)*L,s.y+.2,s.z+Math.cos(an+sp)*L);c.fillStyle=rgba(C,.12*k);c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(e1[0],e1[1]);c.lineTo(e2[0],e2[1]);c.closePath();c.fill();line([e1,p,e2],rgba(C,.7*k),1)}
      // the waypoint: a ring on the deck (by its kind), its number
      const r=cur?8:6;c.strokeStyle=rgba(C,.95*k);c.lineWidth=cur?1.8:1.2;c.beginPath();c.ellipse(p[0],p[1],r,r*V.ky+1.5,0,0,TAU);c.stroke();if(cur){const u=(t*1.2)%1;c.strokeStyle=rgba(C,(1-u)*.7*k);c.beginPath();c.ellipse(p[0],p[1],r+u*9,(r+u*9)*V.ky+1.5,0,0,TAU);c.stroke()}
      if(s.nade){for(let i=0;i<8;i++){const a=i/8*TAU+.2;line([[p[0]+Math.cos(a)*(r+2),p[1]+Math.sin(a)*(r+2)],[p[0]+Math.cos(a)*(r+7),p[1]+Math.sin(a)*(r+7)]],rgba([255,220,120],.95*k),1.3)}}
      else if(s.k==='door'){for(const o of[-1,1])line([[p[0]+o*(r+3),p[1]-5],[p[0]+o*(r+3),p[1]+5]],rgba(C,.95*k),1.6)}
      else if(s.k==='hold'||s.k==='defend'||s.k==='cover'){line([[p[0]-4,p[1]-4],[p[0]+4,p[1]-4],[p[0]+4,p[1]+4],[p[0]-4,p[1]+4]],rgba(C,.9*k),1.2,true)}
      else if(s.k==='clear'){line([[p[0]-4,p[1]-4],[p[0]+4,p[1]+4]],rgba(C,.9*k),1.2);line([[p[0]+4,p[1]-4],[p[0]-4,p[1]+4]],rgba(C,.9*k),1.2)}
      c.fillStyle=rgba(C.map(v=>Math.min(255,v+60)),k);c.font='700 10px "Saira Semi Condensed",sans-serif';c.textAlign='center';c.fillText(String(j+1),p[0],p[1]-r-5);
      if(s.go){const tx=s.go==='all'?'ALL':String(s.go).toUpperCase(),tw=c.measureText(tx).width+8,gx=p[0]+r+5,gy=p[1]-r-14,lit=Dt.go&&(Dt.go[s.go]||Dt.go.all);c.fillStyle=lit?rgba([110,255,160],.25):'rgba(0,0,0,.6)';c.globalCompositeOperation='source-over';c.fillRect(gx,gy,tw,13);c.globalCompositeOperation='lighter';c.strokeStyle=rgba(lit?[110,255,160]:[255,220,120],.95*k);c.lineWidth=1;c.strokeRect(gx+.5,gy+.5,tw-1,12);c.fillStyle=rgba(lit?[110,255,160]:[255,220,120],k);c.textAlign='left';c.fillText(tx,gx+4,gy+10)}
      prev=p})});
  // your people: a chevron each, in their team's colour; co-op pilots violet; you white, an arrow the way you face
  for(const m of Dt.men){const al=vis(dk(m.y));if(al<1)continue;const p=P(m.x,m.y+.2,m.z),C=m.mine?hex(PLW.team[m.team]||'#cccccc'):[200,160,255];glow([[p[0]-4.5,p[1]+3],[p[0],p[1]-4],[p[0]+4.5,p[1]+3]],C,1);line([[p[0]-4.5,p[1]+6],[p[0],p[1]-1],[p[0]+4.5,p[1]+6]],rgba(C,.6),1)}
  {const m=Dt.me,p=P(m.x,m.y+.2,m.z),f=P(m.x+Math.sin(m.yaw)*2.2,m.y+.2,m.z+Math.cos(m.yaw)*2.2),a=Math.atan2(f[1]-p[1],f[0]-p[0]),al=vis(dk(m.y));const W1=[255,255,255];glow([[p[0]+Math.cos(a)*9,p[1]+Math.sin(a)*9],[p[0]+Math.cos(a+2.5)*6,p[1]+Math.sin(a+2.5)*6],[p[0]-Math.cos(a)*2,p[1]-Math.sin(a)*2],[p[0]+Math.cos(a-2.5)*6,p[1]+Math.sin(a-2.5)*6]],W1,Math.max(.4,al),true)}
  // what you have picked
  if(Dt.pick&&Dt.pick.x!=null){const p=P(Dt.pick.x,(Dt.pick.y||0)+.2,Dt.pick.z),r=10+2*Math.sin(t*5);c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=1.2;c.beginPath();c.ellipse(p[0],p[1],r,r*V.ky+2,0,0,TAU);c.stroke();for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1]])line([[p[0]+a*(r+2),p[1]+b*(r+2)],[p[0]+a*(r+7),p[1]+b*(r+7)]],'rgba(255,255,255,.8)',1)}
  // scan line, corner ticks, the hint; under fire: the edge
  c.fillStyle='rgba(120,220,255,.035)';c.fillRect(0,(t*40)%h,w,2);for(const[x,y,sx,sy]of[[6,6,1,1],[w-6,6,-1,1],[6,h-6,1,-1],[w-6,h-6,-1,-1]])line([[x+sx*14,y],[x,y],[x,y+sy*14]],'rgba(120,220,255,.5)',1);
  c.globalCompositeOperation='source-over';c.font='500 10px "Saira Semi Condensed",sans-serif';c.textAlign='right';c.fillStyle='rgba(150,190,220,.6)';c.fillText('wheel zoom · right-drag or [ ] orbit · PgUp/PgDn deck'+(iso?' (DECK '+iso+')':'')+' · 0 reset',w-12,h-10);
  if(Dt.hurt){const k=.6+.4*Math.sin(t*30);c.strokeStyle=`rgba(255,60,50,${k})`;c.lineWidth=8;c.strokeRect(4,4,w-8,h-8);c.strokeStyle=`rgba(255,60,50,${k*.35})`;c.lineWidth=22;c.strokeRect(11,11,w-22,h-22);c.fillStyle='#ff5d4f';c.font='700 15px "Saira Semi Condensed",sans-serif';c.textAlign='center';c.fillText('UNDER FIRE',w/2,24)}
  c.restore();return true};
// ---- controls: zoom, orbit, tilt, deck isolate (the left button stays the screen's own click)
{const on=()=>{const H=LR;return H&&H.panel==='bdplan'&&typeof IW_ART==='object'&&IW_ART.on?H:null},isCv=ev=>ev.target&&ev.target.id==='bdPlanCv';
  addEventListener('wheel',ev=>{if(!on()||!isCv(ev))return;PLW.zoom=clamp(PLW.zoom*(ev.deltaY<0?1.12:1/1.12),.6,4);ev.preventDefault();ev.stopPropagation()},{capture:true,passive:false});
  addEventListener('mousedown',ev=>{if(!on()||!isCv(ev)||ev.button===0)return;PLW.drag=[ev.clientX,ev.clientY];ev.preventDefault()},true);
  addEventListener('mousemove',ev=>{if(!PLW.drag||!on())return;PLW.ang+=(ev.clientX-PLW.drag[0])*.008;PLW.tilt=clamp(PLW.tilt+(ev.clientY-PLW.drag[1])*.004,.25,.85);PLW.drag=[ev.clientX,ev.clientY]},true);
  addEventListener('mouseup',()=>{PLW.drag=null},true);addEventListener('contextmenu',ev=>{if(on()&&isCv(ev))ev.preventDefault()},true);
  addEventListener('keydown',ev=>{const H=on();if(!H)return;const c=ev.code,decks=[...new Set(Object.values(H.Pl.rooms).map(R=>typeof bdDeckOf==='function'?bdDeckOf(H,R.y||0):1))].sort((a,b)=>a-b);let hit=true;
    if(c==='BracketLeft')PLW.ang-=.2;else if(c==='BracketRight')PLW.ang+=.2;else if(c==='PageUp'||c==='Period'){const i=decks.indexOf(PLW.deck);PLW.deck=i<0?decks[0]:i+1<decks.length?decks[i+1]:0}else if(c==='PageDown'||c==='Comma'){const i=decks.indexOf(PLW.deck);PLW.deck=i<0?decks[decks.length-1]:i>0?decks[i-1]:0}
    else if(c==='Digit0'||c==='Home'){PLW.ang=0;PLW.tilt=.5;PLW.zoom=1;PLW.deck=0}else if(c==='Equal')PLW.zoom=clamp(PLW.zoom*1.12,.6,4);else if(c==='Minus')PLW.zoom=clamp(PLW.zoom/1.12,.6,4);else hit=false;if(hit){ev.preventDefault();ev.stopImmediatePropagation()}},true)}
// a right or middle button is this file's orbit, not a click on the map
{const o=bdPlanClick;bdPlanClick=function(){try{const e=window.event;if(e&&e.type==='mousedown'&&e.button!==0)return}catch(x){}return o.apply(this,arguments)}}
