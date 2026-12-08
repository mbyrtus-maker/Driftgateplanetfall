// ============================================================ STEP 6: the looks of stealth, sabotage, heists and capture (graphics, 7 Dec 2026)
// Nothing here decides anything: it draws what the step 6 files (16…y_stealth to 16…yf_stcoop) hold, through their hooks.
//   CAMERAS   IW_ART.camDraw(H,rel,cam,t): a corner bracket and arm, a hooded housing on a knuckle that turns with cam.yaw, a lens,
//             a status lamp (green idle, amber suspicious, red recording, a slow blue pip looped, dark and drooping after an EMP), and
//             what it watches: a faint sector on the deck out to its range (cut at its compartment's walls), brighter along its two
//             edges, and a thin scan beam from the lens to the deck. The sector takes the lamp's colour.
//   THE SERVICE DOOR  where P.sabDoor stands on a public deck: a staff door in the owner's metal (frame, slab, a wired slit of
//             glass, a hazard band, STAFF ONLY, a lever), a keycard reader beside it with a red lamp. Not solid.
//   TARGETS   the objective console of a run is drawn as what it is (the plan's console prop is marked a.stx by kind): a reactor
//             core column, a slip control desk under a turning frame of the hull on the slip, a fire-control rack round a scope, the
//             store's blast door, a comms rack and mast, a bank vault's cog door that rolls aside when cracked, the archive's data
//             stacks, an R&D bench, a caged prototype rack whose bars drop when opened, the cell block's board and master lever,
//             and the barred way out. Each keeps inside the console's own footprint (or flat against the wall behind it).
//             IW_ART.sabFx: 'set' (charges on it, lamps quickening with the fuse), 'blow' (flash, fireball, sparks, smoke, soot,
//             fires that burn on), 'virus' (its screen breaks up, then stays wrong).
//   BODIES    a guard out cold (n.ko) folds at the knees and rolls onto his side, breathing slowly, where a dead man falls flat;
//             stars turn over his head a while (sparks first if he was stunned); waking, he comes up off his side. A guard whose
//             uniform was taken (n.stripped) lies in his grey undersuit.
//   THE MASK  bdFoot().mask on a run: the edge of the visor round the screen (under the HUD's own lettering).
//   TOUCHES   IW_ART.stlFx: 'spot' (a red ping and mark over whoever saw you, or at the camera), 'body' (amber rings on the deck),
//             'ko', 'wake', 'camOff' (sparks at the camera), 'obj' (a green pulse at the console); IW_ART.accFx: 'mask', 'uniform'.
// STX: every size and time in one place. UNTUNED.
const STX={recT:2.5,camPitch:.34,camFar:34,coneN:10,coneA:[.05,.085,.13],edgeA:.3,beamA:.16,fxKeep:6,starT:7,plantN:4,flashT:.14,fireT:.8,sparkT:1.5,smokeT:18,shakeT:1.1,shake:.05,glitchT:3,maskIn:.28,openT:2.2};
const _sxq={x:0,y:0,z:0,w:1},_sxq2={x:0,y:0,z:0,w:1},_sxq3={x:0,y:0,z:0,w:1},_sxq4={x:0,y:0,z:0,w:1},_sxc=new Float32Array(3),_sxv={x:0,y:0,z:0},_sxI={x:0,y:0,z:0,w:1},_sxO={x:0,y:0,z:0};
function stxC(r,g,b,k){k=k===undefined?1:k;_sxc[0]=r*k;_sxc[1]=g*k;_sxc[2]=b*k;return _sxc}
function stxFr(i,k){const v=Math.sin(i*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)}
function stxSm(k){k=clamp(k,0,1);return k*k*(3-2*k)}
function stxShell(S0){const k=S0.key;return k==='halcyon'?[.84,.87,.89]:k==='varkesh'?[.32,.28,.26]:k==='ostrova'?[.2,.19,.27]:k==='unbound'?[.4,.3,.22]:k==='freeport'?[.5,.47,.4]:[.5,.53,.58]}
function stxUnit(k){const key='stx_'+k;if(MESH[key])return MESH[key];const g=new GB(),Wt=[1,1,1];
  if(k==='cyl')g.set(0,0,0).cyl(1,1,1,12,Wt,1,true);
  else if(k==='wedge'){
    // a slice of the watched sector, flat on the deck: its point at the origin, out along +z to 1, paler with distance
    const hw=Math.tan(Math.acos(STL.cam.fov)/STX.coneN),B=[0,.12,.35,.65,1],C=[1,.8,.6,.42];
    for(let i=0;i<4;i++){const a=B[i],b=B[i+1],c=[C[i],C[i],C[i]],p1=[-hw*a,0,a],p2=[hw*a,0,a],p3=[hw*b,0,b],p4=[-hw*b,0,b];g.quad(p1,p2,p3,p4,c,1,[0,-9,0]);g.quad(p4,p3,p2,p1,c,1,[0,9,0])}}
  else if(k==='star'){for(let i=0;i<2;i++)g.set(0,0,0,qAxis(0,0,1,i*Math.PI/4,q0())).box(1,1,.3,Wt,1)}
  else if(k==='charge'){const B0=GB.prototype.box0||GB.prototype.box,bx=(x,y,z,w,h,d,c,em)=>B0.call(g.set(x,y,z),w,h,d,c,em);
    g.set(0,0,.04).cbox(.22,.14,.08,[.3,.33,.24],0,.015);bx(0,0,.085,.24,.03,.012,[.07,.075,.09]);bx(-.05,.04,.085,.08,.04,.012,[.9,.72,.1],.25);bx(.07,-.03,.09,.05,.05,.02,[.07,.075,.09]);bx(0,0,.005,.28,.18,.01,[.07,.075,.09])}
  else if(k==='vdoor'){
    // the bank vault's door, lying in the xy plane with its face to +z: a cog of a door (it rolls aside on its teeth)
    const B0=GB.prototype.box0||GB.prototype.box,rx=cvRx(Math.PI/2),ST=[.34,.35,.39],D=[.07,.075,.09],BR=[.75,.62,.3];
    g.set(0,0,0,rx).cyl(.74,.74,.16,24,ST);g.set(0,0,.08,rx).torus(.66,.05,24,4,D);g.set(0,0,.085,rx).cyl(.52,.52,.03,20,scaleC(ST,.8));
    for(let i=0;i<14;i++){const a=i/14*TAU;B0.call(g.set(Math.cos(a)*.76,Math.sin(a)*.76,-.01,qAxis(0,0,1,a,q0())),.12,.16,.12,scaleC(ST,.7))}
    for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;g.set(Math.cos(a)*.59,Math.sin(a)*.59,.1,rx).cyl(.04,.04,.05,6,BR)}
    g.set(0,0,.2,rx).torus(.27,.03,18,4,BR);for(let i=0;i<5;i++){const a=i*TAU/5;B0.call(g.set(Math.cos(a)*.135,Math.sin(a)*.135,.2,qAxis(0,0,1,a,q0())),.27,.035,.035,BR)}
    g.set(0,0,.16,rx).cyl(.07,.07,.14,8,D);g.set(.36,.34,.11,rx).cyl(.08,.08,.04,10,[.86,.84,.78]);B0.call(g.set(.36,.39,.135),.014,.07,.01,[.8,.2,.15])}
  g.T=null;return MESH[key]=g.upload()}
// ============================================================ the cameras
function stxCamMesh(part,S0){const k=S0.key,key='stx_cam_'+part+'_'+k;if(MESH[key])return MESH[key];const g=new GB(),B0=GB.prototype.box0||GB.prototype.box,bx=(x,y,z,w,h,d,c,em,q)=>{B0.call(g.set(x,y,z,q),w,h,d,c,em)},
    SH=stxShell(S0),D=[.07,.075,.09],rx=cvRx(Math.PI/2);
  if(part==='arm'){
    // the knuckle the head hangs from is at the origin; the corner of the room is .42 behind (-z), a wall leaf either side of it
    for(const s of[-1,1]){bx(s*.1,.1,-.32,.3,.34,.03,scaleC(SH,.6),0,cvRy(-s*Math.PI/4));for(const y of[0,.2])bx(s*.14,y,-.275,.03,.03,.03,[.5,.5,.52],0,cvRy(-s*Math.PI/4))}
    g.set(0,.14,-.2,rx).cyl(.03,.03,.4,6,scaleC(SH,.8));bx(0,.03,-.27,.03,.2,.2,D,0,cvRx(.75));g.set(0,.14,0).sphere(.055,5,8,D);g.set(0,.08,0).cyl(.022,.022,.1,6,D);bx(0,.2,-.38,.1,.08,.08,D);
    if(k==='varkesh')for(const s of[-1,1])bx(s*.05,.14,-.2,.02,.07,.36,D);if(k==='ostrova')g.set(0,.14,-.04,rx).torus(.045,.012,8,3,S0.trim)}
  else{
    // the head: the knuckle at the origin, +z the way it looks. A hooded housing, a lens barrel, a cable out of its back
    if(k==='halcyon'){g.set(0,-.03,.03,rx,1,1,.8).cyl(.095,.105,.38,10,SH);g.set(0,-.03,-.17,null,1,.8,.5).sphere(.105,5,10,SH)}else g.set(0,-.03,.03).cbox(.18,.15,.38,SH,0,.03);
    bx(0,.055,.1,.21,.018,.46,scaleC(SH,.7));for(const s of[-1,1])bx(s*.1,.02,.2,.012,.07,.26,scaleC(SH,.7));
    g.set(0,-.035,.24,rx).cyl(.062,.068,.07,10,D);g.set(0,-.035,.278,rx).cyl(.044,.044,.006,10,[.04,.09,.15],.3);g.set(0,-.035,.276,rx).torus(.054,.007,10,3,k==='ostrova'?S0.trim:[.22,.22,.25]);
    bx(0,-.035,-.18,.12,.1,.05,D);g.set(0,.02,-.2,cvRx(.9)).cyl(.014,.014,.16,5,D);bx(0,-.115,.17,.07,.022,.05,D);for(const s of[-1,1])bx(s*.092,-.03,.0,.004,.035,.22,S0.acc,.25);
    if(k==='varkesh')for(const z of[-.08,.1])bx(0,-.03,z,.2,.17,.025,D);if(k==='unbound'){bx(.03,-.03,.02,.19,.16,.04,[.75,.72,.62]);bx(-.06,.07,.2,.1,.02,.16,[.5,.52,.55],0,cvRz(.3))}}
  g.T=null;return MESH[key]=g.upload()}
// how far a look from the camera runs along a bearing before its compartment's wall
function stxReach(R,x,z,a,far){const dx=Math.sin(a),dz=Math.cos(a);if(!R)return far;let d=far;if(dx>1e-4)d=Math.min(d,(R.x1-x)/dx);else if(dx<-1e-4)d=Math.min(d,(R.x0-x)/dx);if(dz>1e-4)d=Math.min(d,(R.z1-z)/dz);else if(dz<-1e-4)d=Math.min(d,(R.z0-z)/dz);return Math.max(.2,d)}
IW_ART.camDraw=(H,rel,c,t)=>{const P=H.Pl,S0=P.S,R=P.rooms[c.room],fy=R?(R.y||0):c.y-3;if(Math.abs(fy-H.y)>7||Math.hypot(c.x-H.x,c.z-H.z)>STX.camFar*1.6)return;
  // it has just recorded you (one beat of the run's clock): the red holds a moment so it is seen
  if(c.st===2)c._sxR=t;const st=c.st>=0&&t-(c._sxR===undefined?-9:c._sxR)<STX.recT?2:c.st;
  const HS=1.3,cube=htUnit('cube'),emp=c.offT>t&&!c.off,loop=st<0&&!emp,cx=R?(R.x0+R.x1)/2:c.x+Math.sin(c.yaw0),cz=R?(R.z0+R.z1)/2:c.z+Math.cos(c.yaw0),sx=c.x<cx?-1:1,sz=c.z<cz?-1:1,ya=Math.atan2(-sx,-sz);
  // a camera knocked out by an EMP hangs its head and twitches; a looped one keeps turning nothing
  const pitch=emp?1.05+.03*Math.sin(t*23+c.i):STX.camPitch,yaw=c.yaw+(emp?.05*Math.sin(t*31+c.i):0);
  G.disable(G.BLEND);G.depthMask(true);qAxis(0,1,0,ya,_sxq);qMul(H.q,_sxq,_sxq2);rel(c.x,c.y,c.z,_sxq2,1);drawMesh(stxCamMesh('arm',S0),MM);
  qMul(qAxis(0,1,0,yaw,_sxq),qAxis(1,0,0,pitch,_sxq3),_sxq);qMul(H.q,_sxq,_sxq2);rel(c.x,c.y,c.z,_sxq2,HS);drawMesh(stxCamMesh('head',S0),MM);
  // the lamp under the lens
  const col=emp?[.06,.06,.07]:loop?[.3,.5,.9]:st===2?[1,.2,.15]:st===1?[1,.72,.2]:[.3,1,.45],bl=emp?0:loop?((t*.6+c.i*.37)%1<.5?.8:.12):st===2?((t*5)%1<.6?1:.25):st===1?.7+.3*Math.sin(t*9):1;
  qRot(_sxq,0,-.132*HS,.175*HS,_sxv);rel(c.x+_sxv.x,c.y+_sxv.y,c.z+_sxv.z,_sxq2,.05,.026,.05);stxC(col[0],col[1],col[2],.5*Math.max(bl,.15));drawMesh(cube,MM,_sxc,emp?ZERO3:_sxc);
  if(emp){const a=(c.offT-t)%2.3;if(a<.5&&typeof iwFxSparks==='function')iwFxSparks(H,rel,c.x,c.y-.05,c.z,a,4);return}
  if(loop)return;
  // what it watches: the sector on the deck, its two edges, the scan beam, a glint in the lens
  G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);
  const half=Math.acos(STL.cam.fov),N=STX.coneN,far=STL.cam.see,wm=stxUnit('wedge'),k=st===2?.75+.25*Math.sin(t*10):1,al=STX.coneA[st|0]||STX.coneA[0];
  for(let i=0;i<N;i++){const a=yaw-half+(i+.5)*2*half/N,d=stxReach(R,c.x,c.z,a,far);qMul(H.q,qAxis(0,1,0,a,_sxq3),_sxq4);rel(c.x,fy+.03,c.z,_sxq4,d,1,d);drawMesh(wm,MM,stxC(col[0],col[1],col[2]),ZERO3,al*k)}
  for(const s of[-1,1]){const a=yaw+s*half,d=stxReach(R,c.x,c.z,a,far);qMul(H.q,qAxis(0,1,0,a,_sxq3),_sxq4);rel(c.x+Math.sin(a)*d/2,fy+.035,c.z+Math.cos(a)*d/2,_sxq4,.035,.008,d);drawMesh(cube,MM,stxC(col[0],col[1],col[2]),ZERO3,STX.edgeA*k)}
  {const h=c.y-fy,d=Math.min(stxReach(R,c.x,c.z,yaw,far)-.3,h/Math.tan(STX.camPitch)),L=Math.hypot(d,h),sn=Math.sin(yaw),cs=Math.cos(yaw);qMul(qAxis(0,1,0,yaw,_sxq4),qAxis(1,0,0,Math.atan2(h,d),_sxq3),_sxq3);qMul(H.q,_sxq3,_sxq4);
    rel(c.x+sn*d/2,c.y-h/2,c.z+cs*d/2,_sxq4,.014,.014,L);drawMesh(cube,MM,stxC(col[0],col[1],col[2]),ZERO3,STX.beamA*k);
    const w=.16+.05*Math.sin(t*4+c.i);rel(c.x+sn*d,fy+.04,c.z+cs*d,H.q,w,.006,w);drawMesh(htUnit('disc'),MM,stxC(col[0],col[1],col[2]),ZERO3,.5*k)}
  qRot(_sxq,0,-.035*HS,.286*HS,_sxv);qMul(_sxq,qAxis(1,0,0,Math.PI/2,_sxq3),_sxq3);qMul(H.q,_sxq3,_sxq4);rel(c.x+_sxv.x,c.y+_sxv.y,c.z+_sxv.z,_sxq4,.04,1,.04);drawMesh(htUnit('disc'),MM,stxC(col[0],col[1],col[2]),ZERO3,.4);
  G.disable(G.BLEND);G.depthMask(true)};
// ============================================================ the service door on a public deck
function stxDoorBuild(P,g,glow,K){const D=P.sabDoor,R=P.rooms[D.room];if(!R)return;const S0=P.S,k=S0.key,y=R.y||0,sn=Math.sin(D.yaw),cs=Math.cos(D.yaw),q=cvRy(D.yaw),MT=S0.metal,DK=[.07,.075,.09],HZ=[.95,.72,.1],
    DZ=.23,at0=(a,v,n)=>[D.x+a*cs+n*sn,y+v,D.z-a*sn+n*cs],at=(a,v,n)=>at0(a,v,n+DZ),bx=(a,v,n,w,h,d,c,em)=>{const p=at(a,v,n);K.bx(p[0],p[1],p[2],w,h,d,c,em,q)},B0=GB.prototype.box0||GB.prototype.box,fl=(a,v,n,w,h,d,c,em)=>{const p=at(a,v,n);B0.call(g.set(p[0],p[1],p[2],q),w,h,d,c,em)},
    FR=k==='halcyon'?[.74,.78,.8]:k==='ostrova'?scaleC(S0.trim,.8):scaleC(MT,.62),SL=k==='halcyon'?[.86,.88,.9]:k==='ostrova'?[.24,.22,.3]:k==='unbound'?[.42,.33,.26]:scaleC(MT,.95),ST=k==='halcyon'?S0.acc:k==='ostrova'?[.75,.6,.28]:HZ;
  // the wall is .3 behind the point, and a rib of the wall may stand just here: the door's housing is built out past it (to
  // the point itself), the frame on its face, the slab set back in the frame
  bx(0,1.27,-.35,1.66,2.54,.36,scaleC(FR,.7));for(const s of[-1,1])bx(s*.66,1.16,-.16,.2,2.32,.22,FR);bx(0,2.36,-.16,1.52,.2,.22,FR);bx(0,.03,-.14,1.12,.06,.26,DK);
  bx(0,1.14,-.17,1.12,2.2,.1,SL);bx(0,.3,-.115,1.06,.5,.02,scaleC(SL,.72));for(const yy of[.62,1.86])fl(0,yy,-.115,1.08,.025,.012,scaleC(SL,.6));
  // the slit of wired glass, the band, the words, the lever
  fl(-.26,1.6,-.115,.2,.44,.014,DK);fl(-.26,1.6,-.106,.15,.39,.006,[.1,.16,.2],.35);for(let i=0;i<3;i++)fl(-.26,1.47+i*.13,-.102,.15,.008,.004,[.3,.32,.35]);
  for(let i=0;i<8;i++)fl(-.455+i*.13,1.02,-.112,.13,.1,.012,i%2?DK:ST,i%2?0:.3);
  iwText(g,'STAFF ONLY',...at(.16,1.6,-.108),cs,-sn,sn,cs,.085,.56,k==='halcyon'?[.1,.17,.2]:[.8,.77,.66]);iwText(g,'NO ENTRY',...at(.16,1.46,-.108),cs,-sn,sn,cs,.05,.5,scaleC(ST,.9));
  bx(.42,1.04,-.08,.07,.07,.08,DK);fl(.34,1.04,-.04,.22,.04,.035,[.6,.62,.66]);fl(.42,.86,-.11,.1,.14,.012,DK);
  if(k==='varkesh'||k==='company')for(const s of[-1,1])for(let i=0;i<6;i++)fl(s*.66,.3+i*.38,-.045,.05,.05,.02,[.45,.45,.48]);
  if(k==='ostrova')for(const s of[-1,1])fl(s*.52,1.14,-.115,.025,2.1,.014,[.75,.6,.28]);
  if(k==='unbound'||k==='freeport'){fl(.2,.6,-.112,.4,.3,.014,[.5,.52,.55]);fl(-.3,2.0,-.112,.3,.2,.014,scaleC(SL,.6))}
  for(const s of[-1,1])for(let i=0;i<5;i++)fl(s*.66,.12+i*.14,-.047,.2,.07,.012,i%2?DK:ST,i%2?0:.25);
  // the keycard reader on the wall beside it, a conduit up from it, a lamp over the frame
  bx(1.08,1.26,-.23-DZ,.2,.32,.1,DK);fl(1.08,1.2,-.175-DZ,.12,.016,.012,[.02,.02,.025]);for(let i=0;i<6;i++)fl(1.045+(i%2)*.07,1.27+((i/2)|0)*.045,-.175-DZ,.045,.028,.01,[.3,.32,.36]);fl(1.08,1.75,-.26-DZ,.03,.7,.03,DK);
  bx(0,2.52,-.2,.34,.1,.14,DK);fl(0,2.465,-.2,.26,.02,.1,IW_ART.lit(S0),.8);glow.push([...at(0,2.2,.5),IW_ART.lit(S0),.22,2.4]);g.T=null}
{const o=iwBuild;iwBuild=function(P){try{if(typeof IW_ART==='object'&&IW_ART.on&&P.sabDoor&&!P._sxD){P._sxD=1;const e0=P.extra;P.extra=function(g,gl,glow,fires,K){if(e0)e0.apply(this,arguments);try{stxDoorBuild(P,g,glow,K)}catch(e){lrErr(e)}}}}catch(e){}return o.apply(this,arguments)}}
// the reader's lamp: a slow red wink
{const d=DR_SITE.def,o=d.post;d.post=function(H,rel,t){const r=o?o.apply(this,arguments):undefined;try{const D=H.Pl&&H.Pl.sabDoor;if(D&&typeof IW_ART==='object'&&IW_ART.on&&D.room===H.room){const R=H.Pl.rooms[D.room],sn=Math.sin(D.yaw),cs=Math.cos(D.yaw),on=(t*.8)%1<.12;
      G.disable(G.BLEND);G.depthMask(true);qMul(H.q,qAxis(0,1,0,D.yaw,_sxq),_sxq2);rel(D.x+1.08*cs-.172*sn,(R.y||0)+1.37,D.z-1.08*sn-.172*cs,_sxq2,.04,.04,.012);stxC(1,.22,.16,on?1:.3);drawMesh(htUnit('cube'),MM,ZERO3,_sxc);G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false)}}catch(e){lrErr(e)}return r}}
// ============================================================ the targets
// which target a run's objective console stands for
function stxKind(M){if(!M)return null;if(M.sab&&M.sab.what)return M.sab.what;if(M.hs&&M.hs.what)return M.hs.what;if(M.jail)return'jail';if(M.cellEsc)return'cellesc';return null}
{const o=bdShipPlan;bdShipPlan=function(H){const P=o.apply(this,arguments);try{const k=stxKind(H&&H.mis),q=P&&P.obj;if(k&&q&&q.p&&STX_T[k]){const p=P.props.find(p=>p.k==='console'&&Math.abs(p.x-q.p[0])<.02&&Math.abs(p.z-q.p[1])<.02);if(p){p.a=Object.assign({},p.a,{stx:k});P.stxT={k,x:p.x,z:p.z,y:p.y,yaw:p.yaw}}}}catch(e){lrErr(e)}return P}}
// each: build(X,T) the fixed part, into the plan's mesh (X as a prop's art gets it; front is +z, the wall .8 behind);
// ch: where charges go on it; ctr: the middle of it (the blast); scr: its screen [x,y,z,w,h] (the glitch)
const STX_T={};
function stxTools(X){const{f,S0,v,g}=X,B0=GB.prototype.box0||GB.prototype.box;return X.K=X.K||{f,g,S0,v,MT:S0.metal,DK:S0.dark,ACC:S0.acc,BLK:[.05,.055,.065],HZ:[.95,.72,.1],LIT:IW_ART.lit(S0),rx:cvRx,ry:cvRy,rz:cvRz,
    fl:(x,y,z,w,h,d,c,em,q)=>B0.call(f(x,y,z,q),w,h,d,c,em),
    txt:(s,x,y,z,hgt,mw,col)=>{const p=X.p,sn=Math.sin(p.yaw),cs=Math.cos(p.yaw),w=X.W(x,y,z);iwText(g,s,w[0],w[1],w[2],cs,-sn,sn,cs,hgt,mw,col)},
    haz:(x,y,z,w,n,h)=>{const B=[.05,.055,.065],HZ=[.95,.72,.1];for(let i=0;i<n;i++)B0.call(f(x-w/2+(i+.5)*w/n,y,z),w/n,h||.1,.012,i%2?B:HZ,i%2?0:.25)}}}
STX_T.reactor={ch:[[-.3,.42,.36],[.3,.42,.36],[-.24,1.98,.3],[.24,1.98,.3]],ctr:[0,1.2,-.1],build:X=>{const{f,v,MT,DK,BLK,HZ,LIT,rx,rz,fl}=stxTools(X),z=-.12;
  f(0,.09,z).cyl(.64,.7,.18,12,DK);f(0,.21,z).cyl(.52,.58,.06,12,scaleC(MT,.8));f(0,.4,z).cyl(.42,.48,.32,12,v(MT));f(0,.575,z).cyl(.36,.42,.03,12,DK);
  f(0,1.2,z).cyl(.05,.05,1.3,6,BLK);for(let i=0;i<4;i++){const a=i*TAU/4+TAU/8;f(Math.cos(a)*.37,1.2,z+Math.sin(a)*.37,cvRy(-a)).cbox(.07,1.26,.05,scaleC(MT,.9),0,.012)}for(const y of[.86,1.2,1.54])f(0,y,z).torus(.38,.022,12,4,DK);
  f(0,1.98,z).cyl(.48,.42,.3,12,v(MT));f(0,1.825,z).cyl(.42,.36,.03,12,DK);f(0,2.2,z).cyl(.3,.46,.14,12,DK);f(0,2.4,z).cyl(.16,.2,.26,8,scaleC(MT,.8));
  for(const s of[-1,1]){f(s*.24,2.22,-.5,rx(Math.PI/2)).cyl(.06,.06,.6,6,scaleC(MT,.75));f(s*.76,.62,-.44).cyl(.15,.15,1.04,8,scaleC(MT,.8));f(s*.76,1.17,-.44).cyl(.09,.15,.07,8,DK);f(s*.76,.08,-.44).cyl(.17,.17,.06,8,DK);f(s*.52,.42,-.32,rz(Math.PI/2)).cyl(.04,.04,.5,6,DK);fl(s*.76,.75,-.285,.1,.3,.012,BLK);fl(s*.76,.68,-.278,.05,.12,.006,LIT,.7)}
  // the glass round the core (the light inside is drawn each frame), and the lectern
  {const w=X.W(0,1.2,z);X.gl.set(w[0],w[1],w[2]).cyl(.33,.33,1.26,12,scaleC(LIT,1.4),1,false);X.gl.T=null}
  f(0,.42,.36).cbox(.14,.84,.1,DK);f(0,.9,.34,rx(.5)).cbox(.6,.05,.3,BLK);for(let i=0;i<6;i++)fl(-.2+i*.08,.94,.36,.05,.012,.05,i===5?[1,.3,.2]:[.2,.22,.26],i===5?.8:0,rx(.5));fl(0,.99,.27,.4,.012,.08,LIT,.6,rx(.5));
  for(let i=0;i<10;i++)fl(-.675+i*.15,.012,.52,.15,.02,.1,i%2?BLK:HZ,i%2?0:.25);X.GL(0,1.3,.5,LIT,.5,3.2)}};
STX_T.slip={ch:[[-.55,.45,.23],[0,.45,.23],[.55,.45,.23],[.55,1.5,-.55]],ctr:[0,1.1,-.1],build:X=>{const{f,v,MT,DK,BLK,HZ,LIT,rx,fl}=stxTools(X);
  f(0,.05,-.1).cbox(1.78,.1,.68,DK);f(0,.44,-.12).cbox(1.7,.72,.58,v(MT));f(0,.86,.0,rx(.34)).cbox(1.76,.07,.8,DK);for(const s of[-1,1])fl(s*.6,.42,.175,.36,.4,.012,scaleC(MT,.7));fl(0,.42,.175,.5,.4,.012,BLK);for(let i=0;i<4;i++)fl(0,.3+i*.08,.183,.42,.02,.006,scaleC(MT,.6));
  // two throw levers in their slots, the plate the frame of the hull turns over, a row of keys
  for(const[x,a]of[[-.66,-.35],[-.46,.3]]){fl(x,.955,.1,.09,.02,.36,BLK,0,rx(.34));f(x,1.1,.1+a*.3,rx(a)).cbox(.04,.32,.04,scaleC(MT,1.2),0,.01);f(x,1.25,.1+a*.45).sphere(.05,5,8,x<-.5?HZ:[.8,.2,.15])}
  f(.2,.93,-.04,rx(.34)).cyl(.34,.34,.03,14,BLK);f(.2,.945,-.035,rx(.34)).torus(.3,.012,16,3,LIT,.8);for(let i=0;i<5;i++)fl(-.2+i*.1,.895,.3,.07,.014,.06,i===0?HZ:[.2,.22,.26],i===0?.5:0,rx(.34));
  // the slip board behind: a hull on its cradle in lit line, the gantry lamps
  f(0,1.78,-.48).cbox(1.74,.94,.08,BLK);for(const s of[-1,1])f(s*.82,1.2,-.48).cbox(.08,.4,.08,DK);fl(0,1.45,-.435,1.3,.015,.006,LIT,.7);for(const s of[-1,1]){fl(s*.5,1.58,-.435,.015,.26,.006,LIT,.7);fl(s*.36,1.6,-.435,.3,.015,.006,LIT,.6,cvRz(s*.5))}
  fl(0,1.86,-.435,.9,.02,.006,HZ,.7);fl(.32,1.96,-.435,.26,.02,.006,HZ,.7);fl(-.44,1.8,-.435,.02,.14,.006,HZ,.7,cvRz(.7));fl(.44,1.8,-.435,.02,.14,.006,HZ,.7,cvRz(-.7));
  for(let i=0;i<4;i++)fl(-.75+i*.09,1.38,-.435,.05,.05,.008,i<3?[.3,1,.5]:[1,.7,.2],.9);X.K.txt('SLIP',.6,1.38,-.434,.06,.4,scaleC(LIT,.9));X.GL(0,1.5,.5,LIT,.4,2.8)}};
STX_T.array={scr:[0,1.47,.035,.5,.5],ctr:[0,1.3,-.1],build:X=>{const{f,v,MT,DK,BLK,HZ,rx,fl}=stxTools(X),RD=[1,.25,.18];
  f(0,.05,-.2).cbox(1.84,.1,.62,DK);f(0,1.1,-.26).cbox(.74,2.0,.52,v(MT));
  // the side bays turned in toward whoever stands at the scope, ladders of lamps down them
  for(const s of[-1,1]){const a=-s*.36,ca=Math.cos(a),sa=Math.sin(a),F=(dx,y,dz)=>f(s*.64+dx*ca+dz*sa,y,-.2-dx*sa+dz*ca,cvRy(a));F(0,1.0,0).cbox(.52,1.8,.44,scaleC(MT,.85));F(0,1.93,0).cbox(.56,.06,.48,DK);
    for(let r=0;r<7;r++){F(0,.42+r*.2,.222).box(.42,.15,.012,r%2?BLK:scaleC(MT,.6));for(let i=0;i<4;i++){const hot=stxFr(r*4+i,s+3)<.3;F(-.14+i*.09,.42+r*.2,.23).box(.05,.03,.008,hot?RD:[1,.7,.2],hot?.9:.5)}}}
  // the scope's bezel (its face is drawn each frame), the firing keys under their red covers, a grab bar
  f(0,1.47,-.0,rx(Math.PI/2)).cyl(.3,.3,.05,16,BLK);f(0,1.47,.022,rx(Math.PI/2)).torus(.28,.022,16,4,scaleC(MT,1.2));for(let i=0;i<8;i++){const a=i*TAU/8;fl(Math.cos(a)*.3,1.47+Math.sin(a)*.3,.03,.03,.012,.02,HZ,.5,cvRz(a))}
  f(0,.98,.06,rx(.3)).cbox(.7,.05,.3,DK);for(let i=0;i<3;i++){f(-.2+i*.2,1.03,.1,rx(.3)).cbox(.13,.06,.12,[.7,.12,.1],0,.012);fl(-.2+i*.2,1.0,.2,.04,.03,.03,[.9,.9,.85],.3)}fl(0,.84,.02,.5,.04,.012,BLK);X.K.haz(0,.7,.005,.7,8,.08);
  f(0,2.16,-.26).cbox(.5,.12,.4,DK);f(0,2.32,-.2).cbox(.3,.2,.3,scaleC(MT,.9));f(0,2.32,-.04,rx(Math.PI/2)).cyl(.07,.08,.06,10,BLK);fl(0,2.32,-.008,.06,.06,.006,RD,.9);X.K.txt('FIRE CONTROL',0,1.88,.004,.05,.62,[.8,.77,.66]);X.GL(0,1.5,.5,RD,.3,2.6)}};
STX_T.store={ch:[[-.46,.66,-.34],[.46,.66,-.34],[-.46,1.62,-.34],[.46,1.62,-.34]],ctr:[0,1.2,-.3],build:X=>{const{f,v,MT,DK,BLK,HZ,rx,fl}=stxTools(X);
  f(0,1.24,-.62).cbox(1.84,2.48,.36,scaleC(MT,.55));f(0,1.16,-.46).cbox(1.52,2.14,.16,v(MT));for(let i=0;i<4;i++)f(0,.44+i*.5,-.37).cbox(1.52,.09,.06,DK,0,.015);for(const s of[-1,1])f(s*.8,1.16,-.42).cbox(.1,2.2,.16,DK);
  X.K.haz(0,.16,-.375,1.5,10,.18);X.K.haz(0,2.14,-.375,1.5,10,.12);
  // the lock: a wheel on a hub, four bars thrown into the frame
  f(0,1.2,-.3,rx(Math.PI/2)).torus(.25,.032,14,4,DK);for(let i=0;i<4;i++)fl(0,1.2,-.3,.5,.035,.035,scaleC(MT,1.25),0,cvRz(i*Math.PI/4));f(0,1.2,-.3,rx(Math.PI/2)).cyl(.07,.07,.12,8,BLK);
  for(const s of[-1,1]){f(s*.52,1.2,-.36).cbox(.5,.08,.05,scaleC(MT,1.2),0,.012);f(s*.76,1.2,-.35).cbox(.08,.16,.1,BLK)}for(const s of[-1,1])f(0,1.2+s*.72,-.36).cbox(.08,.66,.05,scaleC(MT,1.2),0,.012);
  X.K.txt('STORE',-.42,1.9,-.376,.1,.5,[.8,.77,.66]);fl(.45,1.9,-.376,.4,.16,.008,BLK);fl(.45,1.9,-.37,.34,.1,.004,[1,.7,.2],.7);
  // the tally post in front
  f(.66,.5,.26).cbox(.24,1.0,.2,scaleC(MT,.85));f(.66,1.04,.26,rx(.4)).cbox(.28,.04,.24,BLK);fl(.66,1.06,.27,.2,.006,.14,[.3,.9,.5],.7,rx(.4));X.GL(0,1.4,.5,[1,.75,.3],.3,2.8)}};
STX_T.relay={scr:[-.3,1.68,.04,.72,.24],ctr:[-.1,1.2,-.1],build:X=>{const{f,v,MT,DK,BLK,HZ,LIT,rx,fl}=stxTools(X);
  f(-.3,.05,-.24).cbox(1.1,.1,.6,DK);f(-.3,1.02,-.26).cbox(1.04,1.86,.5,v(MT));f(-.3,1.98,-.26).cbox(1.1,.08,.56,DK);
  for(let i=0;i<4;i++){f(-.3,.3+i*.32,.0).cbox(.9,.26,.03,i%2?scaleC(MT,.7):BLK,0,.008);for(const s of[-1,1])fl(-.3+s*.4,.3+i*.32,.02,.02,.14,.012,[.5,.5,.52]);for(let j=0;j<5;j++)fl(-.56+j*.045,.36+i*.32,.02,.02,.02,.008,BLK)}
  f(-.3,1.68,.005).cbox(.84,.34,.04,BLK,0,.01);
  // patch leads looped across the front
  for(let i=0;i<5;i++){const c=[[.9,.6,.1],[.2,.6,.9],[.8,.2,.2],[.3,.8,.4],[.85,.85,.8]][i],x=-.1+i*.09;fl(x,.78-i*.03,.035,.016,.5+i*.05,.016,c);fl(x+.045,.52-i*.045,.035,.1,.016,.016,c)}
  // the mast: a dish on a yoke, a cross-arm of whips, a lamp at the top
  f(.62,.1,-.26).cyl(.2,.26,.2,8,DK);f(.62,1.22,-.26).cyl(.04,.055,2.1,6,scaleC(MT,.9));f(.62,1.72,-.26).cbox(.56,.035,.035,DK);for(const dx of[-.26,0,.26])f(.62+dx,1.92,-.26).cyl(.008,.012,.4,4,[.6,.62,.66]);
  f(.62,2.2,-.1,rx(1.05)).cyl(.34,.07,.14,12,scaleC(MT,1.2));f(.62,2.2,-.1,rx(1.05)).cyl(.07,.07,.2,6,DK);f(.62,2.25,-.02,rx(1.05)).cyl(.012,.012,.26,4,DK);f(.62,2.1,-.2).cbox(.1,.14,.14,DK);f(.62,2.32,-.26).sphere(.04,4,6,[1,.25,.2],1);
  for(const y of[.5,.9,1.3])fl(.62,y,-.2,.1,.04,.06,DK);fl(.25,.3,-.2,.74,.05,.05,DK);X.K.txt('RELAY',-.3,1.92,.004,.075,.6,[.8,.77,.66]);X.GL(-.2,1.5,.5,LIT,.4,2.8)}};
STX_T.vault={dyn:1,ctr:[0,1.25,-.3],build:X=>{const{f,v,MT,DK,BLK,HZ,rx,fl}=stxTools(X),BR=[.75,.62,.3];
  // the vault's face, the round mouth, the pocket the door rolls into, its rack below and rail above
  f(0,1.28,-.62).cbox(1.84,2.56,.36,scaleC(MT,.55));f(0,1.25,-.42,rx(Math.PI/2)).cyl(.84,.84,.05,24,DK);f(0,1.25,-.405,rx(Math.PI/2)).cyl(.68,.68,.03,20,[.02,.02,.025]);
  f(-1.62,1.25,-.71).cbox(1.4,1.9,.14,scaleC(MT,.5));f(-.8,.42,-.34).cbox(3.3,.1,.14,DK);for(let i=0;i<22;i++)fl(-2.38+i*.15,.485,-.3,.07,.05,.1,scaleC(MT,.8));f(-.8,2.07,-.34).cbox(3.3,.07,.12,DK);
  for(const[x,y]of[[-.78,.3],[.78,.3],[-.78,2.36],[.78,2.36]])f(x,y,-.43,rx(Math.PI/2)).cyl(.06,.06,.04,8,BR);
  // the keypad post
  f(.68,.52,.26).cbox(.22,1.04,.18,scaleC(MT,.85));f(.68,1.08,.26,rx(.45)).cbox(.26,.04,.24,BLK);for(let i=0;i<9;i++)fl(.62+(i%3)*.06,1.085+((i/3)|0)*.022,.31-((i/3)|0)*.05,.04,.012,.035,[.3,.32,.36],0,rx(.45));X.GL(0,1.4,.5,[1,.8,.4],.3,2.8)}};
STX_T.intel={dyn:1,ctr:[0,1.2,-.2],build:X=>{const{f,v,MT,DK,BLK,LIT,rx,fl}=stxTools(X);
  f(0,.1,-.2).cbox(1.78,.2,.82,DK);f(0,2.2,-.22).cbox(1.78,.1,.6,DK);f(0,1.15,-.47).cbox(1.7,2.0,.06,scaleC(MT,.5));
  // three stacks of cores, a lit seam between each pair
  for(const x of[-.56,0,.56]){for(let i=0;i<6;i++){f(x,.36+i*.3,-.22).cyl(.21,.21,.22,10,i%2?scaleC(MT,.8):v(MT));if(i<5)f(x,.51+i*.3,-.22).cyl(.17,.17,.08,10,LIT,.75);fl(x,.36+i*.3,-.045,.1,.05,.012,BLK);fl(x-.02,.36+i*.3,-.04,.03,.02,.006,stxFr(i,x*9+4)<.5?[.3,1,.5]:LIT,.9)}
    f(x,2.08,-.22).cyl(.12,.21,.14,10,DK)}
  // the reader on its rail, the tray where a copy is cut
  f(0,1.02,.02).cbox(1.7,.05,.06,DK);f(.56,1.02,.06).cbox(.18,.2,.12,scaleC(MT,.9));fl(.56,1.02,.125,.08,.08,.006,LIT,.9);
  f(0,.5,.3).cbox(.5,.6,.16,scaleC(MT,.85));f(0,.84,.3,rx(.4)).cbox(.62,.05,.3,BLK);fl(-.12,.865,.31,.3,.006,.16,LIT,.6,rx(.4));fl(.2,.86,.32,.14,.012,.1,[.2,.22,.26],0,rx(.4));X.GL(0,1.3,.5,LIT,.45,3)}};
STX_T.rd={dyn:1,ctr:[0,1.1,-.1],build:X=>{const{f,v,MT,DK,BLK,HZ,ACC,LIT,rx,ry,rz,fl}=stxTools(X),BP=[.25,.55,1];
  f(0,.87,-.06).cbox(1.82,.08,.82,v(MT));for(const s of[-1,1]){f(s*.66,.42,-.06).cbox(.42,.82,.72,scaleC(MT,.8));for(let i=0;i<3;i++)fl(s*.66,.22+i*.24,.305,.34,.18,.012,i%2?BLK:scaleC(MT,.6))}f(0,.3,-.3).cbox(.9,.04,.3,DK);
  // the light table with a drawing on it
  f(-.42,.93,.06).cbox(.84,.04,.52,BLK);fl(-.42,.953,.06,.76,.006,.44,scaleC(BP,.5),.7);for(let i=0;i<5;i++)fl(-.72+i*.15,.958,.06,.006,.004,.44,BP,.9);for(let i=0;i<3;i++)fl(-.42,.958,-.08+i*.14,.76,.004,.006,BP,.9);
  fl(-.5,.96,.04,.34,.004,.012,[.9,.95,1],1);fl(-.5,.96,.16,.34,.004,.012,[.9,.95,1],1);for(const s of[-1,1])fl(-.5+s*.17,.96,.1,.012,.004,.13,[.9,.95,1],1);f(-.22,.958,.1).torus(.07,.006,10,3,[.9,.95,1],1);
  // the piece in its jig under the scanner's arm
  f(.5,.94,-.08).cbox(.44,.06,.44,DK);for(const s of[-1,1])f(.5+s*.17,1.02,-.08).cbox(.05,.12,.16,scaleC(MT,1.2));f(.5,1.07,-.08,ry(.5)).cbox(.2,.12,.3,scaleC(ACC,.8),.12);f(.5,1.16,-.08,ry(.5)).cyl(.05,.07,.08,6,scaleC(MT,1.3));f(.44,1.07,.06,ry(.5)).cbox(.06,.05,.12,LIT,.5);
  f(.84,1.32,-.36).cbox(.07,.84,.07,scaleC(MT,.9));f(.67,1.72,-.22,ry(-.68)).cbox(.5,.05,.07,scaleC(MT,.9));f(.5,1.64,-.08).cyl(.09,.06,.14,8,DK);
  // the board behind: tools, rolled plans, a lens on a stalk
  f(0,1.62,-.47).cbox(1.74,1.06,.06,scaleC(MT,.55));for(let i=0;i<5;i++)fl(-.7+i*.16,1.7,-.425,.035,.3+.08*(i%3),.03,i%2?[.6,.62,.66]:HZ);for(let i=0;i<3;i++)f(.1+i*.13,1.45,-.4,rz(Math.PI/2+.0)).cyl(.045,.045,.6,6,[.82,.8,.72]);
  f(-.72,1.03,-.3).cyl(.08,.1,.22,8,DK);f(-.72,1.25,-.26,rx(.5)).cyl(.035,.035,.3,6,scaleC(MT,1.2));f(-.72,1.38,-.19,rx(.5)).cyl(.06,.05,.06,8,BLK);X.K.txt('R&D',-.5,1.98,-.437,.07,.4,[.8,.77,.66]);X.GL(0,1.4,.5,BP,.4,2.8)}};
STX_T.proto={dyn:1,ctr:[0,1.2,-.3],build:X=>{const{f,v,MT,DK,BLK,HZ,ACC,LIT,rx,ry,rz,fl}=stxTools(X);
  // a caged rack: posts, three shelves, a header; the bars across its front are drawn each frame (they drop when it is opened)
  f(0,.07,-.38).cbox(1.84,.14,.76,DK);for(const s of[-1,1])for(const z of[-.06,-.7])f(s*.87,1.16,z).cbox(.08,2.2,.08,DK);f(0,2.26,-.38).cbox(1.84,.14,.76,DK);f(0,1.16,-.46).cbox(1.7,2.1,.04,scaleC(MT,.5));
  for(const y of[.16,.86,1.56])f(0,y,-.26).cbox(1.68,.05,.38,scaleC(MT,.85));for(const y of[.84,1.54,2.17])fl(0,y,-.1,1.6,.02,.03,LIT,.8);
  // what is on the shelves: no two alike
  f(-.5,.42,-.26,rx(Math.PI/2)).torus(.18,.05,14,5,scaleC(ACC,.8),.25);f(-.5,.24,-.26).cbox(.3,.08,.2,BLK);f(.3,.4,-.26).cbox(.5,.36,.3,scaleC(MT,1.1));for(let i=0;i<6;i++)fl(.09+i*.085,.4,-.1,.02,.3,.04,BLK);fl(.3,.6,-.26,.3,.02,.1,LIT,.8);
  f(-.45,1.12,-.26).sphere(.2,6,10,scaleC(MT,1.2));f(-.45,1.12,-.26).torus(.205,.02,14,3,LIT,.9);f(-.45,.93,-.26).cyl(.16,.2,.08,8,BLK);f(.35,1.02,-.26,rz(Math.PI/2)).cyl(.07,.09,.8,8,scaleC(MT,.75));f(.72,1.02,-.26,rz(Math.PI/2)).cyl(.1,.1,.06,8,scaleC(ACC,.8),.3);for(const dx of[.1,.5])f(dx,.94,-.26).cbox(.06,.12,.2,BLK);
  f(-.4,1.78,-.26,qMul(ry(.6),rx(.62),q0())).cbox(.24,.24,.24,LIT,.55,.02);f(-.4,1.62,-.26).cyl(.1,.14,.06,6,BLK);f(.35,1.74,-.26).cbox(.44,.26,.34,[.2,.22,.26]);for(let i=0;i<5;i++)fl(.17+i*.09,1.9,-.26,.03,.08,.3,scaleC(MT,1.2));fl(.35,1.74,-.085,.2,.08,.008,[1,.7,.2],.8);
  for(const y of[.38,1.08,1.78])fl(-.82,y+.2,-.1,.1,.07,.012,[.86,.84,.78]);X.K.txt('PROTOTYPES',0,.07,.004,.055,1.2,HZ);X.GL(0,1.3,.5,LIT,.45,3)}};
STX_T.jail={dyn:1,ctr:[0,1.2,-.2],build:X=>{const{f,v,MT,DK,BLK,HZ,rx,fl}=stxTools(X),BR=[.75,.62,.3];
  f(0,1.36,-.62).cbox(1.84,1.9,.36,scaleC(MT,.6));f(0,.5,-.12).cbox(1.34,1.0,.5,v(MT));f(0,.05,-.12).cbox(1.4,.1,.56,DK);f(0,1.03,-.04,rx(.4)).cbox(1.38,.05,.58,DK);
  // the board: six cells in a row, each a barred frame over its lamp (the lamps are drawn each frame)
  f(0,1.72,-.44).cbox(1.6,.8,.03,BLK);for(let i=0;i<6;i++){const x=-.625+i*.25;fl(x,1.78,-.42,.19,.34,.008,[.16,.17,.2]);for(let j=0;j<4;j++)fl(x-.066+j*.044,1.78,-.412,.012,.3,.008,[.6,.62,.66]);fl(x,1.955,-.412,.19,.02,.008,[.6,.62,.66]);X.K.txt(String(i+1),x,2.03,-.422,.045,.1,[.8,.77,.66])}
  X.K.haz(0,1.38,-.42,1.56,12,.06);
  // keys on their hooks, the desk's own keys, the slot the master lever runs in
  for(let i=0;i<4;i++){fl(-.78+i*.09,1.0,-.43,.012,.05,.03,[.6,.62,.66]);fl(-.78+i*.09,.93,-.425,.04,.1,.012,i%2?BR:[.6,.62,.66])}
  for(let r=0;r<2;r++)for(let i=0;i<6;i++)fl(-.5+i*.11,1.035+r*.03,.12-r*.075,.08,.012,.05,[.2,.22,.26],0,rx(.4));fl(.48,1.06,.02,.1,.012,.36,BLK,0,rx(.4));for(let i=0;i<5;i++)fl(.57,1.01+i*.034,.14-i*.08,.03,.012,.012,HZ,.5,rx(.4));X.GL(0,1.5,.5,[1,.5,.3],.3,2.6)}};
STX_T.cellesc={dyn:1,ctr:[0,1.2,-.3],build:X=>{const{f,v,MT,DK,BLK,HZ,rx,fl}=stxTools(X),GR=[.3,1,.5];
  // the way out: a barred gate in a heavy frame, the dark beyond it, a release box, the word over it
  f(0,1.28,-.62).cbox(1.84,2.56,.36,scaleC(MT,.55));fl(0,1.12,-.435,1.34,2.16,.012,[.015,.015,.02]);for(const s of[-1,1])f(s*.72,1.12,-.42).cbox(.12,2.24,.14,DK);f(0,2.26,-.42).cbox(1.56,.12,.14,DK);f(0,.04,-.42).cbox(1.56,.08,.14,DK);
  for(let i=0;i<7;i++)f(-.54+i*.18,1.14,-.4).cyl(.024,.024,2.16,6,scaleC(MT,1.15));for(const y of[.5,1.14,1.78])f(0,y,-.4).cbox(1.34,.06,.04,DK,0,.01);f(.5,1.14,-.36).cbox(.2,.3,.08,BLK);fl(.5,1.14,-.315,.05,.1,.01,[.6,.62,.66]);
  fl(0,2.26,-.345,1.1,.05,.01,GR,.8);f(.72,.52,.24).cbox(.2,1.04,.18,scaleC(MT,.85));f(.72,1.08,.24,rx(.45)).cbox(.24,.04,.22,BLK);
  for(let i=0;i<3;i++)for(const s of[-1,1])fl(s*.09,.012,.44-i*.22,.26,.016,.05,GR,.5,cvRy(s*.7));X.GL(0,1.6,.4,GR,.3,2.6)}};
{const o=IW_ART.draw.console;IW_ART.draw.console=function(X){const T=X&&X.a&&X.a.stx&&STX_T[X.a.stx];if(!T)return o.apply(this,arguments);try{T.build(X)}catch(e){lrErr(e)}X.g.T=null}}
// ---- what has happened at the target, from the run's own records and the times the hooks gave
function stxSt(H){return H._sx||(H._sx={fx:[],t:{}})}
IW_ART.sabFx=(H,ev,info)=>{if(!H)return;const X=stxSt(H);X.t[ev]=W.t;if(ev==='blow')X.t.blowAt=W.t};
IW_ART.stlFx=(H,ev,info)=>{if(!H)return;const X=stxSt(H),t=W.t;info=info||{};
  if(ev==='camOff'){for(const c of H.cams||[])if(info.all||c===info.c)X.fx.push({k:'camOff',x:c.x,y:c.y,z:c.z,t})}
  else if(ev==='spot'){if(info.cam)X.fx.push({k:'spot',x:info.cam.x,y:info.cam.y-.1,z:info.cam.z,t,cam:1});else if(info.f)X.fx.push({k:'spot',f:info.f,t})}
  else if(ev==='body'&&info.b)X.fx.push({k:'body',x:info.b.x,y:info.b.y||0,z:info.b.z,t});
  else if(ev==='ko'&&info.f){info.f._sxKo={t,stun:info.cause!=='melee'}}
  else if(ev==='wake'&&info.f)X.fx.push({k:'wake',f:info.f,t});
  else if(ev==='obj'){const s=(H.st||[]).find(s=>s.helm);if(s)X.fx.push({k:'obj',x:s.a[0],y:(s.y||0)+1.1,z:s.a[1],t})}
  if(X.fx.length>24)X.fx.splice(0,X.fx.length-24)};
IW_ART.accFx=(H,ev,info)=>{const t=W?W.t:0;info=info||{};if(ev==='mask'){STX.maskT=t;return}if(!H)return;const X=stxSt(H);if(ev==='uniform'&&info.f)X.fx.push({k:'uni',x:info.f.x,y:info.f.y||0,z:info.f.z,t})};
// ---- each frame at the target: its own moving parts, the charges, the blast and what burns after, the glitch
function stxTargetDraw(H,rel,t){const T0=H.Pl&&H.Pl.stxT;if(!T0)return;const T=STX_T[T0.k],B=H.bd||{},X=stxSt(H),S0=H.Pl.S,cube=htUnit('cube'),LIT=IW_ART.lit(S0),sn=Math.sin(T0.yaw),cs=Math.cos(T0.yaw),y0=T0.y||0,
    at=(a,v,n)=>[T0.x+a*cs+n*sn,y0+v,T0.z-a*sn+n*cs];if(Math.abs(y0-H.y)>7||Math.hypot(T0.x-H.x,T0.z-H.z)>70)return;
  qAxis(0,1,0,T0.yaw,_sxq);qMul(H.q,_sxq,_sxq2);const QF=_sxq2,
    put=(m,a,v,n,sx,sy,sz,c,em,al,q)=>{const p=at(a,v,n);rel(p[0],p[1],p[2],q||QF,sx,sy,sz);drawMesh(m,MM,em===_sxc?ZERO3:c,em||ZERO3,al)},
    lq=(lq0)=>{qMul(_sxq,lq0,_sxq3);return qMul(H.q,_sxq3,_sxq4)},solid=()=>{G.disable(G.BLEND);G.depthMask(true)},add=()=>{G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false)};
  const sab=B.sab||{},hs=B.hs||{},M=H.mis||{};if(sab.set&&X.t.set==null)X.t.set=t-99;if(sab.blown&&X.t.blowAt==null)X.t.blowAt=t-999;if(sab.done&&X.t.virus==null)X.t.virus=t-999;
  const opened=!!(hs.open||((M.jail||M.cellEsc)&&B.stl&&B.stl.obj));if(opened&&X.t.open==null)X.t.open=t;if(!opened)X.t.open=null;
  const ub=X.t.blowAt==null?-1:t-X.t.blowAt,blown=ub>=0,uv=X.t.virus==null?-1:t-X.t.virus,uo=X.t.open==null?-1:t-X.t.open,ko=stxSm(uo/STX.openT),k=T0.k;
  solid();
  // ---- the moving parts of each
  if(k==='reactor'&&!blown){add();const pu=.75+.25*Math.sin(t*3.1),z=-.12,cy=stxUnit('cyl');put(cy,0,1.2,z,.1,1.26,.1,stxC(LIT[0],LIT[1],LIT[2],pu),null,.9);put(cy,0,1.2,z,.2,1.26,.2,stxC(LIT[0],LIT[1],LIT[2]),null,.16*pu);
    for(let i=0;i<3;i++){const u=(t*.45+i/3)%1;put(htUnit('ring'),0,.6+u*1.2,z,.3,1,.3,stxC(LIT[0],LIT[1],LIT[2]),null,.8*Math.sin(u*Math.PI))}solid()}
  else if(k==='slip'&&!blown){
    // the frame of the hull on the slip, in light, turning over the plate
    add();const a=t*.35,c=stxC(LIT[0],LIT[1],LIT[2]),R1=qAxis(0,1,0,a,_sxq3),P0=[.2,1.42,-.04],HS=1.5,pt=(x,y,z,w,h,d,al)=>{x*=HS;y*=HS;z*=HS;w*=HS;h*=HS;d*=HS;qRot(R1,x,y,z,_sxv);const p=at(P0[0]+_sxv.x,P0[1]+_sxv.y,P0[2]+_sxv.z);qMul(_sxq,R1,_sxq4);qMul(H.q,_sxq4,_sxq4);rel(p[0],p[1],p[2],_sxq4,w,h,d);drawMesh(cube,MM,c,ZERO3,al)};
    pt(0,-.1,0,.012,.012,.62,.8);for(let i=0;i<6;i++){const z=-.26+i*.105,w=.2*Math.sin((i+.7)/6.4*Math.PI)+.04;pt(0,-.1,z,w,.008,.008,.6);for(const s of[-1,1])pt(s*w/2,-.1+w*.35,z,.008,w*.7,.008,.6)}pt(0,.06,-.02,.012,.012,.5,.35);
    {const u=(t*.25)%1;put(htUnit('ring'),.2,.99+u*.5,-.04,.3*(1-u*.4),1,.3*(1-u*.4),c,null,.5*(1-u))}solid()}
  else if(k==='array'){const s=T.scr,bad=uv>=0,rxq=lq(qAxis(1,0,0,Math.PI/2,_sxq3));put(htUnit('disc'),s[0],s[1],s[2]-.008,.25,1,.25,bad?[.14,.02,.02]:[.02,.11,.05],bad?[.14,.02,.02]:[.02,.11,.05],1,rxq);
    add();if(!bad){const a=-t*1.6,c=stxC(.3,1,.5);for(const r of[.09,.17,.245])put(htUnit('ring'),s[0],s[1],s[2],r,1,r,c,null,.5,rxq);const q2=lq(qAxis(0,0,1,a,_sxq3));put(cube,s[0]+Math.cos(a)*.12,s[1]+Math.sin(a)*.12,s[2],.24,.012,.004,c,null,.9,q2);
      for(let i=0;i<4;i++){const ba=stxFr(i,7)*TAU,br=.06+stxFr(i,9)*.16,ph=((a-ba)%TAU+TAU)%TAU/TAU;put(cube,s[0]+Math.cos(ba)*br,s[1]+Math.sin(ba)*br,s[2]+.002,.022,.022,.004,stxC(1,.5,.3),null,ph*ph)}}solid()}
  else if(k==='relay'){const s=T.scr,bad=uv>=0;add();if(!bad){for(let i=0;i<9;i++){const h=.03+.16*Math.abs(Math.sin(t*(1.3+i*.37)+i*1.9))*(.6+.4*Math.sin(t*.5+i));put(cube,s[0]-s[3]/2+.04+i*(s[3]-.08)/8,s[1]-s[4]/2+.02+h/2,s[2],.05,h,.004,stxC(LIT[0],LIT[1],LIT[2]),null,.9)}
      // the dish talks: arcs off it now and then
      for(let i=0;i<3;i++){const u=(t*.5+i/3)%1,rq=lq(qAxis(1,0,0,1.05,_sxq3)),r=.1+u*.5;put(htUnit('ring'),.62,2.2+Math.cos(1.05)*(.2+u*.7),-.1+Math.sin(1.05)*(.2+u*.7),r,1,r,stxC(LIT[0],LIT[1],LIT[2]),null,.35*(1-u),rq)}}
    else put(cube,s[0],s[1],s[2],s[3]-.1,.01,.004,stxC(1,.2,.15),null,.5+.3*Math.sin(t*7));
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){const on=bad?(t*2+i)%1<.5:stxFr(Math.floor(t*(2+j))+i*7,j)<.6;put(cube,-.06+j*.05,.36+i*.32,.03,.02,.02,.006,bad?stxC(1,.2,.15):j?stxC(.3,1,.5):stxC(1,.7,.2),null,on?.95:.1)}solid()}
  else if(k==='vault'){
    // the door rolls aside on its teeth once it is cracked; the light of what is inside
    const dx=-1.56*ko,rq=lq(qAxis(0,0,1,-dx/.76,_sxq3));put(stxUnit('vdoor'),dx,1.25,-.3,1,1,1,ONE3,null,1,rq);const ok=uo>=0;put(cube,.68,1.15,.2,.05,.03,.03,ok?stxC(.3,1,.5):stxC(1,.25,.2,(t*1.2)%1<.5?1:.25),ok?stxC(.3,1,.5):_sxc);
    if(ko>.05){add();put(htUnit('disc'),0,1.25,-.385,.66,1,.66,stxC(1,.8,.4),null,.3*ko*(.9+.1*Math.sin(t*2)),lq(qAxis(1,0,0,Math.PI/2,_sxq3)));for(let i=0;i<5;i++)put(cube,-.36+i*.18,.86+(i%2)*.06,-.37,.14,.07,.02,stxC(1,.8,.4),null,.8*ko);solid()}}
  else if(k==='intel'){add();const done=uo>=0,c=done?[.3,1,.5]:LIT;for(let j=0;j<3;j++){const x=-.56+j*.56,u=(t*(done?.25:.6)+j*.31)%1;put(htUnit('ring'),x,.4+u*1.5,-.22,.23,1,.23,stxC(c[0],c[1],c[2]),null,.9*Math.sin(u*Math.PI))}
    if(done){const kk=stxSm(uo/1.2);put(cube,.2,.885+.03*kk,.33,.1,.014,.07,stxC(.3,1,.5),null,.9*kk)}else{const u=(t*.4)%1;put(cube,-.27+u*.3,.872,.31,.012,.006,.16,stxC(1,1,1),null,.5,lq(qAxis(1,0,0,.4,_sxq3)))}solid()}
  else if(k==='rd'){add();const done=uo>=0;if(!done){const a=Math.sin(t*1.7)*.16;put(cube,.5+a,1.33,-.08,.006,.5,.3,stxC(.3,.7,1),null,.22);put(cube,.5+a,1.1,-.08,.012,.012,.32,stxC(.5,.85,1),null,.9)}
    else{const fk=(Math.sin(t*23)*Math.sin(t*7.3)>-.2)?1:.3;put(cube,-.42,.962,.06,.76,.004,.44,stxC(.3,1,.5),null,.25*fk);put(cube,.5,1.5,-.08,.03,.03,.03,stxC(.3,1,.5),null,.9)}solid()}
  else if(k==='proto'){const up=1-ko,hh=Math.max(.02,2.06*up),MT=scaleC(S0.metal,1.1);
    // the bars run down into the sill when it is opened
    if(up>.02){for(let i=0;i<9;i++)put(cube,-.72+i*.18,.17+hh/2,-.06,.035,hh,.035,MT);for(const y of[.6,1.2,1.8])put(cube,0,.17+(y-.17)*up,-.06,1.66,.05,.03,[.07,.075,.09]);put(cube,0,.17+1.03*up,-.03,.22,.26*up+.02,.05,[.07,.075,.09])}
    const ok=uo>=0;put(cube,.8,2.26,.012,.06,.06,.012,ok?stxC(.3,1,.5):stxC(1,.25,.2,(t*1.2)%1<.5?1:.25),_sxc)}
  else if(k==='jail'){const ok=uo>=0;for(let i=0;i<6;i++){const on=ok&&uo>i*.22;put(cube,-.625+i*.25,1.55,-.415,.08,.05,.012,on?stxC(.3,1,.5):stxC(1,.22,.16,.8),_sxc)}
    // the master lever: up until the cells are opened
    const a=-.75+1.5*stxSm(uo/.5),q2=lq(qAxis(1,0,0,.4+a,_sxq3));qRot(qAxis(1,0,0,.4+a,_sxq3),0,.17,0,_sxv);put(cube,.48,1.06+_sxv.y,.02+_sxv.z,.04,.34,.04,scaleC(S0.metal,1.3),null,1,q2);qRot(_sxq3,0,.36,0,_sxv);put(cube,.48,1.06+_sxv.y,.02+_sxv.z,.09,.09,.09,ok?[.3,.8,.4]:[.8,.2,.15],null,1,q2)}
  else if(k==='cellesc'){const b=(t*1.1)%1<.55?1:.3;put(cube,.72,1.16,.2,.06,.03,.03,stxC(.3,1,.5,b),_sxc);add();for(let i=0;i<3;i++){const u=((t*.9-i*.18)%1+1)%1;for(const s of[-1,1])put(cube,s*.09,.02,.44-i*.22,.26,.012,.05,stxC(.3,1,.5),null,.5*(1-u),lq(qAxis(0,1,0,s*.7,_sxq3)))}solid()}
  // ---- the charges: going on one at a time while you plant them, then winking faster as the fuse runs down
  const ch=T.ch;if(ch&&!blown&&(sab.plant||sab.set)){const n=sab.set?ch.length:Math.min(ch.length,Math.floor((t-sab.plant.t0)/SAB.plant*ch.length+.6)),left=sab.set?sab.set.t-t:99,rate=left>30?1:left>10?2.2:left>3?5:9,cm=stxUnit('charge');
    for(let i=0;i<n;i++){const p=ch[i];put(cm,p[0],p[1],p[2],1,1,1,ONE3);const on=sab.set?((t*rate+i/ch.length)%1)<.3:false;put(cube,p[0]+.07,p[1]-.03,p[2]+.105,.035,.035,.014,on?stxC(1,.25,.15):stxC(.25,.05,.04),on?_sxc:ZERO3);
      if(i>0){const q=ch[i-1],ddx=p[0]-q[0],ddy=p[1]-q[1],l=Math.hypot(ddx,ddy);if(l<1.4)put(cube,(p[0]+q[0])/2,(p[1]+q[1])/2-.02,Math.max(p[2],q[2])+.02,l,.016,.016,[.95,.55,.1],null,1,lq(qAxis(0,0,1,Math.atan2(ddy,ddx),_sxq3)))}}}
  // ---- the glitch: bars of wrong colour over the screen, thick at first, then now and again
  if(uv>=0&&T.scr){const s=T.scr,hot=uv<STX.glitchT,tk=Math.floor(t*(hot?16:3));add();const n=hot?8:stxFr(tk,1)<.55?3:0;for(let i=0;i<n;i++){const w=s[3]*(.2+.8*stxFr(tk+i,2)),h=s[4]*(.04+.16*stxFr(tk+i,3)),c=[[1,.15,.5],[.2,1,1],[1,1,1],[1,.2,.15]][(tk+i)%4];
      put(cube,s[0]+(stxFr(tk+i,4)-.5)*(s[3]-w),s[1]+(stxFr(tk+i,5)-.5)*(s[4]-h),s[2]+.006,w,h,.004,stxC(c[0],c[1],c[2]),null,hot?.9:.6)}
    if(hot&&typeof iwFxSparks==='function'&&uv<1.2){const p=at(s[0],s[1],s[2]+.1);iwFxSparks(H,rel,p[0],p[1],p[2],uv,5)}solid()}
  // ---- the pulse when an objective is done (a plain console's 'obj', a lab copied, the cells opened)
  {const u=uo>=0&&uo<1.2?uo:-1;if(u>=0){add();for(let i=0;i<2;i++){const v=u-i*.25;if(v<0)continue;const r=.3+v*1.6;put(htUnit('ring'),0,1.1+i*.3,0,r,1,r,stxC(.3,1,.5),null,.9*(1-v/1.2))}solid()}}
  if(!blown){solid();return}
  // ---- blown: soot over it, fires that burn on, then the blast itself over the top
  const C=T.ctr||[0,1.2,0],pm=brxPuff();G.enable(G.BLEND);G.depthMask(false);G.blendFunc(G.ONE,G.ONE_MINUS_SRC_ALPHA);
  // soot: a soft darkening over the face of it and on the deck in front
  {const soot=(a,v,n,sx,sy,sz)=>{for(let l=0;l<3;l++){const kk=[1,.72,.46][l];put(pm,a,v,n,sx*kk,sy*kk,sz,stxC(.02,.02,.02),null,[.34,.42,.5][l])}};
    for(let i=0;i<7;i++){const p=i<(ch?ch.length:0)?ch[i]:[C[0]+(stxFr(i,1)-.5)*1.1,C[1]+(stxFr(i,2)-.5)*1.3,(ch?ch[0][2]:.2)];soot(p[0],p[1],p[2]+.04,.5+stxFr(i,3)*.35,.45+stxFr(i,4)*.35,.05)}soot(C[0],.03,.55,1.9,.02,1.3)}
  {const puff=(p,sz,sq,kk,gr,warm)=>{for(let l=0;l<3;l++){rel(p[0],p[1],p[2],H.q,sz*[1,.72,.46][l],sz*sq*[1,.72,.46][l],sz*[1,.72,.46][l]);drawMesh(pm,MM,stxC(gr+warm,gr+warm*.5,gr),ZERO3,kk*[.3,.42,.55][l])}};
    if(ub<STX.smokeT+4)for(let i=0;i<12;i++){const a=ub-stxFr(i,21)*1.1;if(a<0)continue;const thin=1-Math.exp(-a/(STX.smokeT*.4)),kk=.24*(1-thin)*Math.min(1,a*5);if(kk<.012)continue;puff(at(C[0]+(stxFr(i,22)-.5)*1.6+Math.sin(a*.4+i)*.3,Math.min(C[1]+.4+.8*a,3.6+stxFr(i,23)),C[2]+.3+(stxFr(i,24)-.3)*1.6*(1-Math.exp(-a*.8))),.6+Math.min(1.1,a*.3),.75,kk,.3+.3*thin,.12*(1-thin))}
    // a thread of smoke that keeps rising off it
    for(let i=0;i<4;i++){const u=(t*.16+i/4)%1;puff(at(C[0]+Math.sin(u*5+i)*.12,C[1]+.5+u*1.8,C[2]+.15),.3+u*.5,.9,.1*Math.sin(u*Math.PI),.2,0)}}
  G.blendFunc(G.ONE,G.ONE);
  {const fl=htUnit('flame'),F=ch||[[C[0]-.4,C[1]-.6,.2],[C[0]+.4,C[1]-.3,.2]],fade=Math.max(.35,Math.exp(-ub/40));for(let i=0;i<F.length;i++){if(i%2&&ub>60)continue;const p=F[i],hh=(.22+.16*(.5+.5*Math.sin(t*3.3+i*1.7))+.05*Math.sin(t*9.7+i*2.3))*fade;
      put(fl,p[0],p[1]-.05,p[2]+.08,.16,hh,.16,stxC(1,.45,.12),null,.5,H.q);put(fl,p[0],p[1]-.05,p[2]+.08,.08,hh*.7,.08,stxC(1,.85,.5),null,.6,H.q)}
    if(typeof iwFxSparks==='function'&&ub>STX.sparkT){const a=(t+T0.x)%4.5;if(a<.7){const p=at(C[0]+(stxFr(Math.floor((t+T0.x)/4.5),6)-.5)*1.2,C[1]+.3,C[2]+.25);iwFxSparks(H,rel,p[0],p[1],p[2],a,5);G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false)}}}
  if(ub<STX.sparkT)for(let i=0;i<30;i++){const vn=1+stxFr(i,51)*9,va=(stxFr(i,52)-.5)*9,vy=(stxFr(i,53)-.2)*7,p=at(C[0]+va*ub,Math.max(.03,C[1]+vy*ub-4.9*ub*ub),C[2]+.3+vn*ub*(1-ub*.3));rel(p[0],p[1],p[2],H.q,.05*(1-ub/STX.sparkT)+.012);drawMesh(cube,MM,stxC(1,.75,.35),ZERO3,1-ub/STX.sparkT)}
  if(ub<STX.fireT){const kk=ub/STX.fireT;for(let i=0;i<10;i++){const p=at(C[0]+(stxFr(i,62)-.5)*1.5*(.4+kk),C[1]+(stxFr(i,63)-.4)*1.6*(.4+kk)+kk*.5,C[2]+.2+stxFr(i,61)*2.4*Math.sqrt(kk)),sz=(.5+stxFr(i,64)*.8)*(.4+kk);qAxis(0,1,0,i*1.3+ub*3,_sxq3);qMul(H.q,_sxq3,_sxq4);rel(p[0],p[1],p[2],_sxq4,sz);drawMesh(cube,MM,stxC(1,.55-.35*kk,.12*(1-kk)),ZERO3,(1-kk)*(1-kk)*.9)}}
  if(ub<STX.flashT)put(cube,C[0],C[1],C[2]+.4,3.2,2.8,.8,ONE3,null,1-ub/STX.flashT);
  solid()}
// ---- the touches about the run: pings, rings, sparks, the stars over a man out cold
function stxFxDraw(H,rel,t){const X=H._sx,B=H.bd,cube=htUnit('cube'),ring=htUnit('ring');G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);
  if(X&&X.fx.length){X.fx=X.fx.filter(e=>t-e.t<STX.fxKeep&&t>=e.t-1);for(const e of X.fx){const u=t-e.t;
      if(e.k==='spot'){if(u>1.3)continue;const f=e.f,x=f?f.x:e.x,z=f?f.z:e.z,y=f?(f.y||0)+(f.k==='robot'?1.9:2.15):e.y+.35,k=1-u/1.3;
        // a red mark over whoever has you, and a ring thrown out from them
        const pop=1+.6*Math.max(0,1-u/.15);rel(x,y+.17,z,H.q,.05*pop,.2*pop,.05*pop);drawMesh(cube,MM,stxC(1,.2,.15),ZERO3,Math.min(1,k*2));rel(x,y,z,H.q,.055*pop);drawMesh(cube,MM,stxC(1,.2,.15),ZERO3,Math.min(1,k*2));
        for(let i=0;i<2;i++){const v=u-i*.18;if(v<0||v>.8)continue;const r=.25+v*2.2;rel(x,y-(e.cam?.2:.9),z,H.q,r,1,r);drawMesh(ring,MM,stxC(1,.2,.15),ZERO3,(1-v/.8)*.9)}}
      else if(e.k==='body'){if(u>1.8)continue;for(let i=0;i<3;i++){const v=u-i*.3;if(v<0||v>1)continue;const r=.4+v*1.5;rel(e.x,e.y+.05,e.z,H.q,r,1,r);drawMesh(ring,MM,stxC(1,.72,.2),ZERO3,(1-v)*.8)}}
      else if(e.k==='wake'){if(u>1.1||!e.f)continue;const v=u/1.1;rel(e.f.x,(e.f.y||0)+.1+v*1.7,e.f.z,H.q,.5-.2*v,1,.5-.2*v);drawMesh(ring,MM,stxC(.9,.95,1),ZERO3,(1-v)*.8)}
      else if(e.k==='uni'){if(u>.8)continue;const v=u/.8,A=H.Pl.S.acc;rel(e.x,e.y+.25,e.z,H.q,.5+v*.7,1,.5+v*.7);drawMesh(ring,MM,stxC(A[0],A[1],A[2]),ZERO3,(1-v)*.7)}
      else if(e.k==='obj'){if(u>1.2)continue;for(let i=0;i<2;i++){const v=u-i*.25;if(v<0)continue;const r=.3+v*1.6;rel(e.x,e.y+i*.3,e.z,H.q,r,1,r);drawMesh(ring,MM,stxC(.3,1,.5),ZERO3,.9*(1-v/1.2))}}
      else if(e.k==='camOff'){if(u<1.3&&typeof iwFxSparks==='function'){iwFxSparks(H,rel,e.x,e.y-.05,e.z,u,7);G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false)}}}}
  // out cold: three stars turning over his head a while (sparks first if it was a stun shot), then only his breathing
  if(B&&B.foes)for(const f of B.foes){const K=f._sxKo;if(!K)continue;if(!f.ko){f._sxKo=null;continue}const u=t-K.t;if(u>STX.starT||u<.9||Math.hypot(f.x-H.x,f.z-H.z)>26)continue;const D=f.n&&f.n.fig&&f.n.fig.die,hx=f.x+(D&&D._hx||0),hz=f.z+(D&&D._hz||0),y=(f.y||0)+.62,fade=Math.min(1,(u-.9)*3)*Math.min(1,(STX.starT-u)/1.5),sm=stxUnit('star');
      for(let i=0;i<3;i++){const a=t*2.6+i*TAU/3;qMul(H.q,qMul(qAxis(0,1,0,-a,_sxq),qAxis(0,0,1,t*3+i,_sxq3),_sxq3),_sxq4);rel(hx+Math.cos(a)*.26,y+.04*Math.sin(t*5+i*2),hz+Math.sin(a)*.26,_sxq4,.07,.07,.07);drawMesh(sm,MM,stxC(1,.85,.3),ZERO3,.7*fade)}
      if(K.stun&&u<2.4&&typeof iwFxSparks==='function'){iwFxSparks(H,rel,f.x,(f.y||0)+.3,f.z,u,5);G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false)}}
  G.disable(G.BLEND);G.depthMask(true)}
// (drawn with the room's own things, before the first-person view clears the depth for the weapon in your hands)
{const d=BD_SHIP.def,o=d.live;d.live=function(H,rel,t){const r=o.apply(this,arguments);try{if(typeof IW_ART==='object'&&IW_ART.on){stxTargetDraw(H,rel,t);stxFxDraw(H,rel,t)}}catch(e){lrErr(e)}try{G.disable(G.BLEND);G.depthMask(true)}catch(e){}return r}}
// the blast lights the compartment and shakes the eye
{const o=BD_SHIP.light;BD_SHIP.light=function(H,fl){if(o)o.apply(this,arguments);try{const X=H._sx;if(X&&X.t.blowAt!=null&&typeof IW_ART==='object'&&IW_ART.on){const u=W.t-X.t.blowAt;if(u>=0&&u<.6){const k=1-u/.6;G.uniform3f(PM.u.uAmb,.78*fl+2.4*k*k,.77*fl+1.6*k*k,.76*fl+.8*k*k)}}}catch(e){}}}
{const o=updateCamera;updateCamera=function(dt){const r=o.apply(this,arguments);try{const H=LR,X=H&&H._sx,T=H&&H.Pl&&H.Pl.stxT;if(X&&T&&X.t.blowAt!=null&&typeof IW_ART==='object'&&IW_ART.on){const u=W.t-X.t.blowAt;if(u>=0&&u<STX.shakeT){const d=Math.hypot(H.x-T.x,H.z-T.z),a=STX.shake*Math.exp(-u/.3)/(1+d/8),t=W.t;
        qMul(cam.q,qAxis(1,0,0,a*Math.sin(t*61),_sxq),cam.q);qMul(cam.q,qAxis(0,0,1,a*1.3*Math.sin(t*47+1),_sxq),cam.q);cam.y+=a*.5*Math.sin(t*71)}}}catch(e){}return r}}
// ============================================================ bodies: out cold is not dead
// The fall: he folds at the knees as a man does who is put down by hand, then tips onto his side and lies there breathing.
// P.roll (a new field of a pose, radians): the whole body turned about its own fore-and-aft line through the hips.
const STX_SIDE={dy:-.34,lean:.2,sway:0,hy:.25,hp:.3,sL:.75,sR:1.1,aL:.12,aR:.05,eL:1.2,eR:.5,hL:1.15,hR:.5,kL:1.5,kR:.9,tw:0,bp:0,lift:0,seat:0};
function stxSidePose(sg,u){const P=Object.assign({},STX_SIDE);if(sg<0){for(const[a,b]of[['sL','sR'],['aL','aR'],['eL','eR'],['hL','hR'],['kL','kR']]){const v=P[a];P[a]=P[b];P[b]=v}P.hy=-P.hy}
  // breathing: slow, the chest and the upper arm rising with it
  const br=Math.sin(u*1.25);P.lean+=.025*br;P.sway=-sg*(.3+.03*br);if(sg>0)P.sL+=.05*br;else P.sR+=.05*br;P.hp+=.02*br;P.roll=sg*Math.PI/2;return P}
{const o=iwDieInit;iwDieInit=function(H,n,F,o1,t){const D=o.apply(this,arguments);try{if(typeof IW_ART==='object'&&IW_ART.on&&n&&n.ko&&D){D.ko=1;D.v='ko';D.bp=0;D.dx=0;D.dz=0;D.yaw0=D.yawF=o1.yaw;
      // which way he comes down: where there is room for his head one way and his legs the other (he may turn as he drops); where
      // his head ends up (for the stars)
      const ok=(x,z)=>{try{const f=lrFloorAt(H.Pl,x,z,o1.y);return!!f&&Math.abs(f.y-o1.y)<.4&&lrFreeAt(H,x,z,f.y)}catch(e){return true}},
        fits=(yw,s)=>(ok(o1.x-s*Math.cos(yw)*.85,o1.z+s*Math.sin(yw)*.85)?2:0)+(ok(o1.x+s*Math.cos(yw)*.7,o1.z-s*Math.sin(yw)*.7)?1:0);
      let best=-1;for(const[dy,s]of[[0,D.sg],[0,-D.sg],[Math.PI/2,D.sg],[Math.PI/2,-D.sg],[Math.PI/4,D.sg],[-Math.PI/4,D.sg]]){const v=fits(o1.yaw+dy,s);if(v>best){best=v;D.sg=s;D.yawF=o1.yaw+dy;if(v===3)break}}
      D._hx=-D.sg*Math.cos(D.yawF)*.62;D._hz=D.sg*Math.sin(D.yawF)*.62}}catch(e){}return D}}
{const o=iwDiePose;iwDiePose=function(D,u){if(!D||D.v!=='ko')return o.apply(this,arguments);D.v='crumple';let P;try{P=o.call(this,D,Math.min(u,.62))}finally{D.v='ko'}const k=stxSm((u-.5)/.75);if(k<=0){P.roll=0;return P}
  const S1=stxSidePose(D.sg,u),Q={};for(const f in S1)if(f!=='seat'&&f!=='roll')Q[f]=(P[f]||0)+(S1[f]-(P[f]||0))*k;Q.seat=0;Q.roll=S1.roll*k;
  // he lands: a small bounce of the shoulder
  if(u>1.2&&u<1.7)Q.lift=.03*Math.abs(Math.sin((u-1.2)*14))*Math.exp(-(u-1.2)*7);return Q}}
{const o=iwJoints;iwJoints=function(o1,P,sc,qy,bw){if(!P||!P.roll)return o.apply(this,arguments);const bp=P.bp,lf=P.lift||0;P.bp=0;P.lift=0;let J;try{_sxO.x=_sxO.y=_sxO.z=0;J=o.call(this,_sxO,P,sc,_sxI,bw)}finally{P.bp=bp;P.lift=lf}
  const py=J[0].y,k=Math.min(1,Math.abs(P.roll)/(Math.PI/2)),hL=.27*sc*(bw||1),Q=qMul(qy,qAxis(0,0,1,P.roll,_sxq3),_sxq4),by=o1.y+py*(1-k)+hL*k+lf;
  for(let i=0;i<11;i++){const j=J[i];qRot(Q,j.x,j.y-py,j.z,_sxv);j.x=o1.x+_sxv.x;j.y=by+_sxv.y;j.z=o1.z+_sxv.z;qMul(Q,j.q,j.q)}return J}}
// waking: up off his side onto a knee, then the old getting up takes it from there
{const o=iwAnim;iwAnim=function(n,F,o1,t){const P=o.apply(this,arguments);try{const D=F&&F.die;if(D&&D.ko){if(F.act==='getup'&&F.an){const tt=t-F.an.t0;if(tt<.95){const s=stxSm(tt/.95),A=stxSidePose(D.sg,0),K=iwPose('getup',.975,0),Q={};for(const f of _iwPF)Q[f]=(A[f]||0)+((K[f]||0)-(A[f]||0))*s;Q.bp=0;Q.seat=0;Q.roll=A.roll*(1-s);return Q}}
      else if(F.act!=='die'&&!n.fall)F.die=null}}catch(e){}return P}}
// ---- the man whose uniform you took: his grey undersuit, bare head, no kit
function stxUnder(L0){const L=iwLivery('company','civ',4,L0.C);L.style='under';L.A=[.6,.61,.58];L.B=[.3,.31,.34];L.C=L0.C;L.S=L0.S||L.S;L.Hh=L0.Hh||L.Hh;L.mis=null;L.kit='under';return L}
{const o=IW_ART.kit;IW_ART.kit=function(k,L,B,SP){if(L.kit!=='under')return o?o.apply(this,arguments):undefined;const C=scaleC(L.C,.55),G2=[.42,.43,.42];
  // seams in the side's colour, ribbed cuffs and collar, a maker's tab
  if(k==='torso'){for(const s of[-1,1])B(s*.215,.3,.0,.012,.44,.05,C);B(0,.54,0,.2,.04,.2,G2);B(.1,.4,.13,.07,.03,.01,C,.3)}else if(k==='farm')B(0,-.24,0,.105,.05,.115,G2);else if(k==='shin')B(0,-.3,0,.135,.05,.155,G2);else if(k==='thigh')B(.078,-.2,0,.012,.38,.04,C)}}
function stxStrip(H){const B=H.bd;if(!B||!B.foes)return;for(const f of B.foes){const n=f.n,F=n&&n.fig;if(!F||!n.stripped||F._sxU||!F.L)continue;F._sxU=1;F.L0=F.L;F.L=stxUnder(F.L);}}
{const d=BD_SHIP.def,o=d.live;d.live=function(H,rel,t){try{if(typeof IW_ART==='object'&&IW_ART.on)stxStrip(H)}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// ============================================================ the mask: the visor's edge round what you see
function stxMaskHud(H,c){let on=false;try{on=!!bdFoot().mask}catch(e){}const now=performance.now()/1000,dt=clamp(now-(STX._mT||now),0,.1);STX._mT=now;STX._mK=clamp((STX._mK||0)+(on?1:-1)*dt/STX.maskIn,0,1);const e=stxSm(STX._mK);if(e<=.003)return;
  const w=VW,h=VH,sx=w*(.04*e-.12*(1-e)),ty=h*(.062*e-.2*(1-e)),by=h*(.05*e-.2*(1-e)),r=Math.min(w,h)*.16,x0=sx,x1=w-sx,y0=ty,y1=h-by,cx=w/2,
    path=()=>{c.moveTo(x0+r,y0);c.quadraticCurveTo(cx,y0+h*.035,x1-r,y0);c.quadraticCurveTo(x1,y0,x1,y0+r);c.lineTo(x1,y1-r*1.15);c.quadraticCurveTo(x1,y1,x1-r*1.2,y1);
      c.lineTo(cx+w*.1,y1);c.bezierCurveTo(cx+w*.045,y1,cx+w*.04,y1-h*.075,cx,y1-h*.075);c.bezierCurveTo(cx-w*.04,y1-h*.075,cx-w*.045,y1,cx-w*.1,y1);
      c.lineTo(x0+r*1.2,y1);c.quadraticCurveTo(x0,y1,x0,y1-r*1.15);c.lineTo(x0,y0+r);c.quadraticCurveTo(x0,y0,x0+r,y0);c.closePath()};
  c.save();
  // the shell of the mask: everything outside the opening
  c.beginPath();c.rect(-2,-2,w+4,h+4);path();c.fillStyle='rgba(7,9,13,.9)';c.fill('evenodd');
  // its inner lip, soft; the seal's lit line; a faint cast over the glass
  c.beginPath();path();c.save();c.clip();c.lineJoin='round';for(const[lw,a]of[[70,.05],[40,.08],[20,.13],[8,.2]]){c.lineWidth=lw;c.strokeStyle=`rgba(4,6,10,${a})`;c.beginPath();path();c.stroke()}c.fillStyle='rgba(120,190,255,.022)';c.fillRect(0,0,w,h);c.restore();
  const fl=STX.maskT!=null&&W?clamp(1-(W.t-STX.maskT)/.5,0,1):0;c.lineWidth=1.5;c.strokeStyle=`rgba(127,200,235,${.32+.5*fl})`;c.beginPath();path();c.stroke();
  // marks along the brow and at the cheeks
  c.fillStyle='rgba(127,200,235,.4)';for(let i=-4;i<=4;i++){if(!i)continue;const x=cx+i*w*.035,q=(x-cx)/Math.max(1,(x1-x0)/2-r),yy=y0+h*.0175*(1-q*q);c.fillRect(x-.5,yy+4,1,i%2?5:9)}
  c.font='600 9px "Saira Semi Condensed",sans-serif';c.textAlign='left';c.fillStyle='rgba(127,200,235,.55)';c.fillText('MASK SEALED',x0+r*.9,y0-7>10?y0-7:12);c.textAlign='right';c.fillText('FACE HIDDEN',x1-r*.9,y0-7>10?y0-7:12);c.restore()}
{const d=BD_SHIP.def,o=d.hud;d.hud=function(H,c,SF,near){try{if(typeof IW_ART==='object'&&IW_ART.on&&H&&H.bd&&LR===H){stxMaskHud(H,c);c.setTransform(DPR,0,0,DPR,0,0);c.textAlign='center'}}catch(e){}return o.apply(this,arguments)}}
// ============================================================ the colonists' militia (graphics, 8 Dec 2026)
// A colony's service-door run (H.mis.militia) is watched by colonists, not a power's garrison: work clothes in worn civilian
// colours, a padded vest with whatever plate could be strapped to it, a hard hat, a cloth cap, goggles on a work cap or an
// open steel pot (never the trooper's sealed helmet), work gloves and boots, a tool belt, and the colony's colour only as an
// armband and a daub of paint. Eight outfits, dealt out so neighbours differ; the one in charge (the plan's officer) wears a
// peaked cap and a second armband. Looks only: the figure stays a guard to everything else (L.role is still 'guard'; the
// parts are built as a civilian's, then MIL_ART's kit goes on top). A man stripped of his uniform is drawn as before.
const MIL_ART={cloth:[[.4,.4,.29],[.5,.37,.27],[.31,.37,.43],[.47,.45,.4],[.36,.3,.34]],legs:[[.2,.19,.17],[.17,.2,.24],[.25,.22,.16],[.22,.2,.2]],
  vest:[[.52,.45,.3],[.3,.34,.28],[.44,.34,.25],[.37,.38,.41]],plate:[[.46,.47,.5],[.5,.35,.2],[.34,.37,.33],[.55,.53,.46]],hat:[[.8,.6,.14],[.3,.28,.26],[.36,.3,.22],[.5,.52,.55]],
  leather:[.36,.26,.16],glove:[.62,.5,.28],boot:[.24,.17,.11],tape:[.75,.72,.62]};
function milIs(H,n){return!!(typeof IW_ART==='object'&&IW_ART.on&&H&&H.mis&&H.mis.militia&&H.bd&&H.bd.foes&&n&&H.bd.foes.some(f=>f.n===n))}
function milLivery(L0,H,n){const M=MIL_ART,fi=Math.max(0,H.bd.foes.findIndex(f=>f.n===n)),k=(prHash('mil'+(H.Pl&&H.Pl.seed||0))+fi*3)%8,boss=L0.role==='officer'||n.role==='officer',v=boss?1:k%4,L=iwLivery('company','civ',v,L0.C);
  L.style='militia';L.role='guard';L.kit=boss?'milF':'mil'+k;L.mk=k;L.mv=v;L.boss=boss;L.A=M.cloth[boss?4:k%5];L.B=M.legs[(k*3+1)%4];L.S=IW_SKIN[(k+(k>>1))%4];L.Hh=IW_HAIR[(k*3+(k>>2))%4];L.mis=null;
  L.vest=M.vest[boss?1:(k+(k>>2))%4];L.plate=M.plate[(k+(k>>1))%4];L.hat=M.hat[v];return L}
{const o=iwCast;iwCast=function(H,n,i){const F=o.apply(this,arguments);try{if(F&&F.L&&!F._mil&&milIs(H,n)){F._mil=1;F.L=milLivery(F.L,H,n)}}catch(e){lrErr(e)}return F}}
// the body under the kit is a civilian's (no trooper's block, pauldrons or sealed helmet)
{const o=iwPart;iwPart=function(g,k,L,o1){if(L&&typeof L.kit==='string'&&L.kit.slice(0,3)==='mil'&&L.style==='militia'){const L2=Object.create(L);L2.role='civ';return o.call(this,g,k,L2,o1)}return o.apply(this,arguments)}}
{const o=IW_ART.kit;IW_ART.kit=function(k,L,B,SP){if(typeof L.kit!=='string'||L.kit.slice(0,3)!=='mil'||L.style!=='militia')return o?o.apply(this,arguments):undefined;
  const M=MIL_ART,v=L.mv,boss=L.boss,V=L.vest,V2=scaleC(V,.62),PL=L.plate,C=L.C,D=L.D,HT=L.hat,plated=boss||v===0||v===3;
  if(k==='torso'){   // the padded vest: quilted front and back, straps over the shoulders; a plate strapped on, or loops of shells
    B(0,.3,.005,.455,.34,.29,V);for(const y of[.2,.3,.4]){B(0,y,.155,.34,.012,.01,V2);B(0,y,-.148,.34,.012,.01,V2)}for(const sx of[-1,1]){B(sx*.13,.49,.005,.075,.05,.27,V2);B(sx*.228,.3,.005,.012,.3,.1,V2)}
    if(plated){B(0,.33,.165,.25,.21,.025,PL);B(0,.41,.18,.29,.025,.012,M.tape);B(0,.26,.18,.29,.025,.012,M.tape);B(-.06,.335,.18,.09,.03,.008,C,.35);if(v===3)B(.07,.3,.18,.05,.09,.008,scaleC(PL,.6))}
    else{for(let i=0;i<4;i++)B(-.12+i*.08,.37,.162,.05,.085,.03,i===2?M.leather:V2);B(.13,.22,.158,.09,.03,.01,C,.35);B(-.1,.22,.162,.12,.09,.03,M.leather)}
    if(v===0||v===2)B(0,.47,-.2,.36,.11,.11,[.47,.42,.33]);else B(0,.3,-.185,.27,.26,.1,scaleC(L.A,.75));
    if(boss){B(-.17,.5,.11,.05,.05,.14,D);B(-.17,.42,.17,.05,.12,.05,D)}}
  else if(k==='pelvis'){B(0,.1,0,.375,.055,.26,M.leather);B(0,.1,.132,.07,.05,.012,[.6,.55,.4]);B(-.14,.02,.115,.09,.11,.05,scaleC(M.leather,1.15));B(.12,.03,.115,.07,.09,.045,V2);B(.195,-.03,.02,.02,.2,.035,[.5,.52,.55]);B(.195,.07,.02,.03,.04,.07,[.5,.52,.55])}
  else if(k==='head'){
    if(boss){B(0,.325,-.005,.25,.07,.26,scaleC(L.A,.7));B(0,.295,.135,.2,.018,.09,D);B(0,.3,0,.255,.025,.265,C,.3)}
    else if(v===0){SP(0,.3,-.01,.15,.09,.162,HT);B(0,.272,.015,.31,.02,.36,HT);B(0,.39,-.01,.04,.02,.2,scaleC(HT,.8));B(0,.3,.158,.06,.04,.01,C,.4)}
    else if(v===1){SP(0,.275,-.02,.125,.092,.137,HT);B(0,.262,.125,.17,.018,.09,HT);B(0,.07,0,.2,.07,.2,[.5,.3,.22]);B(.05,.02,.09,.09,.1,.03,[.5,.3,.22])}
    else if(v===2){SP(0,.265,-.02,.122,.085,.132,scaleC(L.B,1.2));B(0,.335,.128,.18,.045,.02,D);for(const sx of[-1,1])SP(sx*.045,.335,.14,.036,.03,.02,[.5,.72,.76],.15);for(const sx of[-1,1])B(sx*.112,.33,0,.01,.03,.24,D)}
    else{SP(0,.285,-.015,.142,.105,.152,HT);B(0,.238,-.015,.3,.022,.32,scaleC(HT,.8));for(const sx of[-1,1])B(sx*.108,.15,.03,.01,.15,.03,D);B(-.07,.33,.132,.07,.03,.01,C,.4)}}
  else if(k==='uarmL'){B(0,-.13,0,.137,.06,.147,C,.35);B(0,-.13,.076,.05,.06,.006,[.9,.88,.8],.2)}
  else if(k==='uarmR'){if(boss)B(0,-.13,0,.137,.06,.147,C,.35);else if(v===0||v===3){B(-.025,-.03,0,.17,.1,.185,PL);B(-.025,-.1,0,.15,.02,.16,M.tape)}else if(v===1)B(0,-.2,0,.135,.08,.145,scaleC(L.A,.7))}
  else if(k==='farm'){B(0,-.25,0,.122,.05,.132,scaleC(M.glove,.75));SP(0,-.32,.005,.07,.072,.075,M.glove);if(v===2||v===3)B(0,-.12,0,.118,.13,.128,M.leather)}
  else if(k==='thigh'){B(.083,-.22,0,.03,.13,.11,scaleC(L.B,1.7));B(.1,-.17,0,.012,.02,.11,D);if(v===1||boss)B(-.08,-.16,.02,.035,.16,.07,D)}
  else if(k==='shin'){B(0,-.36,0,.166,.13,.19,M.boot);SP(0,-.44,.06,.092,.06,.152,M.boot);B(0,-.27,0,.148,.025,.168,M.tape);if(v===1||v===3)SP(0,0,.05,.082,.082,.07,PL);else if(v===0)B(0,-.14,.078,.11,.18,.02,scaleC(V,.8))}}}
