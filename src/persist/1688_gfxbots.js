// ==== Graphics polish: robots and drones (Matt, 15 Dec 2026: "do a pass on all the people figures and robots please")
// Looks only, the persistent copy only. Where each machine is, where it goes, what it does and what it hits are unchanged.
//  - the small machines about a place (682_interior.js iwBots: drones overhead, low robots on the floor): three kinds of each
//    in place of one, by the job each already has. Drones: a watcher (a ball with one big eye between two fans), a courier
//    (four ducted fans, clamps for its parcel), a surveyor (three fans, a scanner head hanging under it that swings).
//    Floor robots: a cleaner (a puck with a turning sensor and brushes), a flatbed cart on tracks, a maintenance robot with
//    an arm that works while it stands and a head that looks about. Fans, brushes and sensors turn; eyes and light bars
//    glow and pulse (they bloom on Medium and High); a beacon blinks; each in its owner's colours as before.
//    Their paths, stops, swerve round you, parcels, scan fans and shadows are the game's own, step for step.
//  - the security robot (691_boarding.js, 706_propart.js): the same heavy four-legged walker, now in parts: its legs step
//    with its walk (hip and knee, diagonal pairs), its head turns as it searches and fixes on what it has seen, the eye bar
//    glows, the guns sit in shoulder pods. Down or switched off it stands still and dark as before.
//  - your own combat drone: more shape on the shell (panels, skids, a sensor cluster, a gun pod with a barrel), and an
//    eye that looks about. The other drone kinds keep their approved shapes.
//  - the deployed turret: a tripod with feet, a shielded twin gun, an ammunition box and a lit sensor.
// PBX.on=false puts the old machines back. Every Graphics setting gets the models; only the bloom differs.
const PBX={on:true,n:0,parts:0,err:0};
try{if(/[?&]bots2=0/.test(location.search))PBX.on=false}catch(e){}
function pbCols(S0){const k=S0.key,scr=k==='unbound';return{k,scr,D:[.1,.1,.12],MD:[.3,.32,.36],
  BD:k==='halcyon'?[.9,.92,.94]:k==='varkesh'?[.36,.33,.31]:k==='ostrova'?[.22,.2,.3]:scr?[.45,.32,.22]:k==='freeport'?[.8,.78,.72]:[.78,.8,.83],
  A2:k==='halcyon'?[.2,.66,.66]:k==='varkesh'?[.9,.48,.15]:k==='ostrova'?[.52,.34,.86]:scr?[.3,.5,.45]:k==='freeport'?[.9,.52,.15]:S0.acc,
  LT:k==='varkesh'?[1,.55,.2]:k==='ostrova'?[.7,.5,1]:k==='halcyon'?[.4,1,.95]:scr?[1,.7,.3]:[.4,.9,1]}}
function pbKey(S0){return S0.key+'|'+S0.acc.map(v=>Math.round(v*15)).join('')}
function pbUp(g){g.T=null;const m=g.upload();m._wlT=1;return m}
const PB_RZ=a=>qAxis(0,0,1,a,q0());
// a ducted fan's ring and hub at (x,y,z)
function pbDuct(g,x,y,z,r,C,lit){g.set(x,y,z).torus(r,.02,10,4,C.BD);g.set(x,y-.022,z).torus(r-.006,.006,10,3,C.LT,lit||.7);g.set(x,y,z).cyl(.024,.024,.05,6,C.D);for(let i=0;i<3;i++)g.set(x,y-.012,z,cvRy(i*TAU/3+.5)).box(.012,.008,r*2-.03,C.D)}
// the body of each machine; M.rot: where its fans turn, M.eye: where its eye is (and its size), M.sp: other turning parts
function pbBotMesh(type,S0){const key='pbbot|'+type+'|'+pbKey(S0);if(MESH[key])return MESH[key];const g=new GB(),C=pbCols(S0),{D,MD,BD,A2,LT,scr}=C,rx=cvRx(Math.PI/2);let rot=[],eye=null,sp={};
  if(type==='dr0'){
    // the watcher: a ball with one big eye between two fans
    g.set(0,0,0,null,1,.86,1).sphere(.15,6,10,BD);g.set(0,.0,0).torus(.152,.014,12,4,A2);g.set(0,.115,-.02).cyl(.05,.09,.035,8,MD);g.set(0,.14,-.02).cyl(.03,.03,.02,8,D);
    g.set(0,0,.12,rx).cyl(.085,.1,.07,12,D);g.set(0,0,.158,rx).cyl(.07,.07,.008,12,[.04,.05,.07]);
    for(const s of[-1,1]){g.set(s*.185,.02,0,PB_RZ(Math.PI/2)).cyl(.028,.036,.09,6,MD);pbDuct(g,s*.3,.03,0,.105,C);g.set(s*.3,-.03,0).cyl(.012,.012,.07,5,D)}
    g.set(0,.17,-.09,cvRx(-.35)).cyl(.006,.006,.16,4,D);g.set(0,-.125,.03).cbox(.07,.04,.09,D,0,.012);g.set(0,-.13,.08,rx).cyl(.016,.016,.03,6,MD);
    if(scr)g.set(.09,.09,-.06).cbox(.1,.04,.1,[.5,.52,.55],0,.01);
    rot=[[-.3,.03,0,.095],[.3,.03,0,.095]];eye=[0,0,.163,.05]}
  else if(type==='dr1'){
    // the courier: four ducted fans, a light bar, clamps under it for the parcel
    bdExt(g,[[-.19,-.035],[.15,-.045],[.23,-.005],[.16,.05],[-.13,.065],[-.21,.02]],.21,.035,BD);g.set(0,.068,-.02).cbox(.13,.02,.2,A2,0,.006);g.set(0,.082,-.06).cbox(.07,.02,.08,D,0,.006);
    for(const s of[-1,1]){g.set(s*.108,.01,.02).cbox(.012,.05,.26,scaleC(BD,.8),0,.004);g.set(s*.07,.06,.1).box(.03,.004,.06,MD)}
    g.set(0,.005,.228).cbox(.15,.028,.016,LT,1,.004);g.set(0,-.02,.2,rx).cyl(.022,.022,.03,8,D);
    for(const sx of[-1,1])for(const sz of[-1,1]){const x=sx*.26,z=sz*.21;g.set(sx*.135,.012,sz*.115,cvRy(Math.atan2(sx,sz*.85))).cbox(.04,.026,.21,D,0,.008);pbDuct(g,x,.03,z,.115,C);
      g.set(sx*.1,-.09,sz*.11,PB_RZ(sx*.25)).cbox(.016,.13,.02,MD,0,.004);g.set(sx*.085,-.155,sz*.11).cbox(.05,.014,.03,D,0,.004)}
    g.set(0,-.05,0).cbox(.17,.03,.2,scr?[.3,.3,.3]:scaleC(A2,.7),0,.01);g.set(0,.085,-.16).box(.02,.02,.02,[1,.25,.2],1);
    rot=[[-.26,.03,-.21,.105],[.26,.03,-.21,.105],[-.26,.03,.21,.105],[.26,.03,.21,.105]];eye=[0,-.02,.217,.018]}
  else if(type==='dr2'){
    // the surveyor: three fans round a flat body, a scanner head hanging under it
    g.set(0,.01,0,cvRy(Math.PI/6)).cyl(.17,.2,.06,6,BD);g.set(0,.05,0,cvRy(Math.PI/6)).cyl(.11,.16,.025,6,A2);g.set(0,.075,0).cyl(.05,.06,.03,8,D);g.set(0,.094,0).cyl(.025,.025,.012,8,LT,.8);
    for(let i=0;i<3;i++){const a=i*TAU/3,x=Math.sin(a)*.3,z=Math.cos(a)*.3;g.set(Math.sin(a)*.2,.012,Math.cos(a)*.2,cvRy(a)).cbox(.045,.028,.14,D,0,.008);pbDuct(g,x,.03,z,.105,C);g.set(Math.sin(a+1.05)*.17,.0,Math.cos(a+1.05)*.17,cvRy(a+1.05)).box(.1,.03,.008,LT,i?.0:.9)}
    g.set(0,-.045,0).cyl(.05,.07,.04,8,MD);if(scr)g.set(-.1,.05,.06).cbox(.08,.04,.1,[.3,.3,.3],0,.01);
    rot=[0,1,2].map(i=>[Math.sin(i*TAU/3)*.3,.03,Math.cos(i*TAU/3)*.3,.095]);sp.gim=[0,-.075,0]}
  else if(type==='rc0'){
    // the cleaner: a low puck with a bumper, a lid, a sensor that turns and two brushes
    g.set(0,.12,0).cyl(.3,.3,.13,14,BD);g.set(0,.065,0).cyl(.27,.31,.03,14,D);g.set(0,.19,0).cyl(.3,.25,.03,14,BD);g.set(0,.208,0).cyl(.2,.2,.008,14,A2);
    g.set(0,.12,.0).torus(.305,.012,14,4,MD);for(let i=-2;i<=2;i++)g.set(Math.sin(i*.2)*.305,.13,Math.cos(i*.2)*.305,cvRy(i*.2)).box(.045,.03,.012,LT,1);
    g.set(0,.215,-.02).cyl(.07,.085,.02,10,D);for(const s of[-1,1]){g.set(s*.2,.21,-.16).box(.05,.006,.03,[.3,1,.5],.9);g.set(s*.31,.06,0,PB_RZ(Math.PI/2)).cyl(.055,.055,.03,8,D)}
    if(scr)g.set(.1,.22,.1).cbox(.14,.05,.12,[.3,.3,.3],0,.012);
    sp.lid=[0,.245,-.02];sp.br=[[-.2,.03,.2],[.2,.03,.2]];eye=[0,.135,.31,.02]}
  else if(type==='rc1'){
    // the cart: a flatbed on tracks, rails fore and aft, a beacon on a mast
    const w=.44,l=.66;g.set(0,.2,0).cbox(w,.13,l,BD,0,.035);g.set(0,.275,0).cbox(w-.04,.02,l-.04,MD,0,.006);for(let i=-2;i<=2;i++)g.set(0,.288,i*.12).box(w-.1,.006,.012,D);
    for(const sz of[-1,1]){g.set(0,.31,sz*(l/2-.02)).cbox(w-.06,.05,.02,A2,0,.006)}
    for(const sx of[-1,1]){g.set(sx*(w/2+.035),.1,0).cbox(.1,.16,l+.08,D,0,.045);g.set(sx*(w/2+.035),.185,0).cbox(.12,.02,l+.02,scaleC(BD,.85),0,.006);for(let i=0;i<4;i++)g.set(sx*(w/2+.09),.09,-l*.36+i*l*.24,PB_RZ(Math.PI/2)).cyl(.06,.06,.02,8,MD);for(let i=0;i<4;i++)g.set(sx*(w/2+.102),.09,-l*.36+i*l*.24,PB_RZ(Math.PI/2)).cyl(.022,.022,.01,6,A2)}
    g.set(0,.2,l/2+.008).cbox(w*.62,.04,.016,LT,1,.004);g.set(0,.14,l/2+.006).cbox(w*.5,.03,.012,D,0,.003);g.set(0,.2,-l/2-.006).box(w*.5,.03,.01,[1,.2,.15],.8);
    g.set(-w/2+.05,.38,-l/2+.06).cyl(.012,.012,.2,5,D);if(scr)g.set(.12,.24,-.2).cbox(.12,.08,.14,[.3,.3,.3],0,.014);
    sp.bcn=[-w/2+.05,.49,-l/2+.06];eye=[0,.2,l/2+.018,.02]}
  else{
    // the maintenance robot: a tracked base, a column with an arm, a head on a mast
    const w=.42,l=.6;g.set(0,.2,0).cbox(w,.15,l,BD,0,.04);g.set(0,.29,-.04).cbox(w*.8,.05,l*.62,scr?[.5,.52,.55]:A2,0,.018);
    for(const sx of[-1,1]){g.set(sx*(w/2+.03),.1,0).cbox(.1,.17,l+.06,D,0,.045);for(let i=0;i<3;i++)g.set(sx*(w/2+.085),.1,-l*.32+i*l*.32,PB_RZ(Math.PI/2)).cyl(.065,.065,.02,8,MD);g.set(sx*(w*.3),.25,l*.3).cbox(.08,.06,.1,MD,0,.014)}
    g.set(0,.21,l/2+.006).cbox(w*.6,.036,.014,LT,1,.004);g.set(0,.33,.08).cyl(.07,.08,.05,10,D);g.set(0,.4,-.14).cyl(.016,.016,.2,5,D);
    for(let i=0;i<3;i++)g.set(-.12+i*.05,.318,-.2).box(.03,.006,.03,[[.3,1,.5],[1,.7,.2],[.4,.7,1]][i],.9);if(scr)g.set(.1,.34,-.1).cbox(.12,.08,.12,[.3,.3,.3],0,.014);
    sp.arm=[0,.36,.08];sp.head=[0,.52,-.14]}
  const m=pbUp(g);m._rot=rot;m._eye=eye;m._sp=sp;return MESH[key]=m}
function pbPart(name,S0){const key='pbpart|'+name+'|'+pbKey(S0);if(MESH[key])return MESH[key];const g=new GB(),C=pbCols(S0),{D,MD,BD,A2,LT}=C,rx=cvRx(Math.PI/2);
  if(name==='blade'){for(let i=0;i<3;i++)g.set(0,0,0,cvRy(i*TAU/3)).box(.02,.004,1.9,[.2,.22,.25]);g.set(0,0,0).cyl(.18,.18,.03,6,D)}
  else if(name==='eye'){g.set(0,0,0,rx).cyl(1,1,.12,12,LT,1);g.set(0,0,.07,rx).cyl(.45,.45,.06,10,[.02,.03,.04])}
  else if(name==='gim'){g.set(0,0,0).cyl(.014,.014,.05,5,D);g.set(0,-.05,0).sphere(.045,5,8,MD);g.set(0,-.05,.035,rx).cyl(.026,.03,.03,8,D);g.set(0,-.05,.052,rx).cyl(.02,.02,.006,8,LT,1);g.set(.045,-.05,0).box(.012,.03,.04,A2)}
  else if(name==='lid'){g.set(0,0,0).cyl(.05,.06,.04,8,MD);g.set(0,.005,.045).box(.05,.025,.014,LT,1);g.set(0,.028,0).cyl(.03,.03,.012,8,D)}
  else if(name==='brush'){for(let i=0;i<4;i++)g.set(0,0,0,cvRy(i*TAU/8)).box(.2,.012,.02,i%2?[.55,.5,.2]:[.25,.25,.28]);g.set(0,.012,0).cyl(.03,.03,.02,6,D)}
  else if(name==='bcn'){g.set(0,0,0).cyl(.022,.022,.03,6,[1,.6,.15],1);g.set(0,.02,0).cyl(.012,.018,.012,6,D)}
  else if(name==='arm1'){g.set(0,0,0).sphere(.05,5,8,D);g.set(0,.13,0).cbox(.05,.26,.06,BD,0,.014);g.set(.03,.13,0).box(.006,.2,.03,A2);g.set(0,.26,0,PB_RZ(Math.PI/2)).cyl(.04,.04,.08,8,D)}
  else if(name==='arm2'){g.set(0,.1,0).cbox(.04,.22,.045,MD,0,.012);g.set(0,.22,0).cbox(.07,.03,.05,D,0,.008);for(const s of[-1,1])g.set(s*.026,.26,0).cbox(.012,.07,.03,D,0,.003);g.set(0,.235,.03).box(.02,.012,.012,LT,1)}
  else if(name==='head'){g.set(0,0,0).cbox(.11,.075,.1,BD,0,.018);g.set(0,.045,0).cbox(.07,.02,.07,A2,0,.006);g.set(0,0,.052).cbox(.09,.04,.012,[.03,.04,.05],0,.003);for(const s of[-1,1])g.set(s*.022,0,.06,rx).cyl(.014,.014,.006,8,LT,1);g.set(.062,.01,0).box(.012,.04,.04,D);g.set(-.04,.07,-.02).cyl(.004,.004,.07,4,D)}
  return MESH[key]=pbUp(g)}
// ---- the small machines about a place: the game's own motion (682_interior.js iwBots), with the new models and their parts
const _pbq={x:0,y:0,z:0,w:1},_pbq2={x:0,y:0,z:0,w:1},_pbq3={x:0,y:0,z:0,w:1},_pbq4={x:0,y:0,z:0,w:1},_pbv={x:0,y:0,z:0},_pbc=new Float32Array([.3,.8,1]),_pbE=new Float32Array(3);
{const o=iwBots;iwBots=function(H,rel,t){if(!PBX.on)return o.apply(this,arguments);
  const key=(H.key||'')+'|'+(H.Pl.key||'');if(H.botK!==key||!H.bots){H.botK=key;try{H.bots=iwBotsMake(H)}catch(e){lrErr(e);H.bots=[]}}const S0=H.site?H.Pl.S:Object.assign({},IW_SETS.company,{key:'company',acc:[.95,.64,.1]});let n=0,np=0;const beams=[],C=pbCols(S0),sc0=S0.key==='varkesh'?1.14:1;
  G.uniform3f(PM.u.uSun,.34,.32,.3);G.uniform3f(PM.u.uAmb,.62,.62,.63);
  for(const b of H.bots){const u=((t+b.ph)%b.T+b.T)%b.T;let j=b.seg.length-1;for(let i=0;i<b.seg.length;i++)if(u<b.seg[i][0]+b.seg[i][1]+b.seg[i][2]){j=i;break}const sg=b.seg[j],a=b.pts[j],c=b.pts[(j+1)%b.pts.length],k0=clamp((u-sg[0])/sg[1],0,1),k=k0*k0*(3-2*k0),still=k0>=1;
    let x=a[0]+(c[0]-a[0])*k,z=a[1]+(c[1]-a[1])*k,y=b.y+a[2]+(c[2]-a[2])*k;const yaw=Math.atan2(c[0]-a[0],c[1]-a[1])+(still&&!b.kind?Math.sin(t*.7+b.ph)*1.2:0);
    if(Math.abs(b.y-H.y)>9)continue;const dx=x-H.x,dz=z-H.z,d=hyp(dx,dz);if(d>IW_BOT.far)continue;
    if(d<1.3&&Math.abs(b.y-H.y)<1){if(b.kind){const f=(1.3-d)/Math.max(d,.05);x+=dx*f;z+=dz*f}else y=Math.max(y,H.y+2.3)}
    if(!b.kind)y+=.08*Math.sin(t*2.1+b.ph);{const dy0=b._yw===undefined||Math.abs(t-(b._yt||0))>.5?0:Math.atan2(Math.sin(yaw-b._yw),Math.cos(yaw-b._yw));if(b._yw===undefined||Math.abs(t-(b._yt||0))>.5)b._yw=yaw;else b._yw+=dy0*Math.min(1,Math.abs(t-b._yt)*(b.kind?5:3.5));b._yt=t;b._bk=dy0}
    // the turn of the machine itself (q), then with the place's (q2)
    const q=qAxis(0,1,0,b._yw,_pbq);if(!b.kind){if(!still)qMul(q,qAxis(1,0,0,.16*Math.sin(Math.PI*k0),_pbq3),q);qMul(q,qAxis(0,0,1,clamp(-b._bk*.6,-.35,.35)+.03*Math.sin(t*1.7+b.ph*3),_pbq3),q)}qMul(H.q,q,_pbq2);
    b._sx=x;b._sy=y;b._sz=z;b._st=W.t;const type=(b.kind?'rc':'dr')+((b.job|0)%3),sc=b.kind?sc0:1,M=pbBotMesh(type,S0);rel(x,y,z,_pbq2,sc);drawMesh(M,MM);n++;
    if(d<42){const at=(p,lq,s,sy,sz)=>{qRot(q,p[0]*sc,p[1]*sc,p[2]*sc,_pbv);if(lq)qMul(_pbq2,lq,_pbq4);rel(x+_pbv.x,y+_pbv.y,z+_pbv.z,lq?_pbq4:_pbq2,(s||1)*sc,(sy===undefined?(s||1):sy)*sc,(sz===undefined?(s||1):sz)*sc);np++},ph=b.ph*3.1,
        pulse=.55+.45*Math.sin(t*2.3+ph),glow=(m,p,g)=>{if(!p){drawMesh(m,MM);return}_pbE[0]=C.LT[0]*g;_pbE[1]=C.LT[1]*g;_pbE[2]=C.LT[2]*g;drawMesh(m,MM,ONE3,_pbE)};
      // fans
      M._rot.forEach((r,i)=>{at(r,qAxis(0,1,0,t*(41+i*3)*(i%2?1:-1)+ph,_pbq3),r[3]);drawMesh(pbPart('blade',S0),MM)});
      // the eye: it glows, and brightens as the machine stops to look
      if(M._eye){at(M._eye,null,M._eye[3]);glow(pbPart('eye',S0),1,.04+.14*pulse+(still?.12:0))}
      const S=M._sp;
      if(S.gim){at(S.gim,qMul(qAxis(0,1,0,Math.sin(t*.9+ph)*1.1,_pbq3),qAxis(1,0,0,.35+.25*Math.sin(t*.6+ph),_pbq4),_pbq3));glow(pbPart('gim',S0),0,.2+.4*pulse)}
      if(S.lid){at(S.lid,qAxis(0,1,0,t*2.4+ph,_pbq3));glow(pbPart('lid',S0),0,.3)}
      if(S.br)S.br.forEach((p,i)=>{at(p,qAxis(0,1,0,(still?0:t*9)*(i?1:-1)+ph,_pbq3));drawMesh(pbPart('brush',S0),MM)});
      if(S.bcn){const on=((t*1.1+b.ph)%1)<.28?1:0;at(S.bcn,null);_pbE[0]=on;_pbE[1]=.55*on;_pbE[2]=.1*on;drawMesh(pbPart('bcn',S0),MM,on?ONE3:[.35,.3,.25],_pbE)}
      if(S.arm){
    // the arm folds along the back while it drives and works over the bow when it stops
        const w=still?1:0;b._aw=b._aw===undefined?w:b._aw+(w-b._aw)*.06;const e=b._aw,sy=Math.sin(t*.8+ph)*.5*e,a1=-1.9*(1-e)+(.55+.25*Math.sin(t*1.3+ph))*e,a2=(1.5+.5*Math.sin(t*1.9+ph*2))*e+2.4*(1-e);
        const q1=qMul(qAxis(0,1,0,sy,_pbq3),qAxis(1,0,0,a1,_pbq4),{x:0,y:0,z:0,w:1});at(S.arm,q1);drawMesh(pbPart('arm1',S0),MM);
        const v1={x:0,y:0,z:0};qRot(q1,0,.26,0,v1);const q2b=qMul(q1,qAxis(1,0,0,a2,_pbq4),{x:0,y:0,z:0,w:1});at([S.arm[0]+v1.x,S.arm[1]+v1.y,S.arm[2]+v1.z],q2b);glow(pbPart('arm2',S0),0,still?.5*pulse:0)}
      if(S.head){at(S.head,qMul(qAxis(0,1,0,Math.sin(t*.7+ph)*(still?.9:.35),_pbq3),qAxis(1,0,0,still?.3+.12*Math.sin(t*1.1+ph):.05,_pbq4),_pbq3));glow(pbPart('head',S0),0,.3+.4*pulse)}}
    if(b.job===1&&d<35){if(b.kind){rel(x,y+.44*sc,z,_pbq2,.3,.22,.34);drawMesh(iwUnitCrate(),MM,DR_CT[n%5])}else{rel(x,y-.27,z,_pbq2,.2,.18,.2);drawMesh(iwUnitCrate(),MM,DR_CT[n%5])}}
    if(!b.kind&&b.job===2&&still&&d<35)beams.push([x,y,z,yaw])}
  if(beams.length){G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);try{const cube=htUnit('cube');for(const q of beams){qMul(H.q,qAxis(0,1,0,q[3]+Math.sin(t*1.3)*.5,_pbq),_pbq2);rel(q[0],q[1]-1.2,q[2],_pbq2,.9,2.2,.03);drawMesh(cube,MM,_pbc,ZERO3,.12)}}finally{G.disable(G.BLEND);G.depthMask(true)}}
  // leave no glow set for whatever the walk draws next by hand (a lamp's halo took a machine eye's glow)
  G.uniform3fv(PM.u.uEm,ZERO3);G.uniform3fv(PM.u.uTint,ONE3);
  IW_BOT.n=n;PBX.n=n;PBX.parts=np}}
// ---- the security robot, in parts
function pbRobotMesh(part){const key='pb_robot_'+part;if(MESH[key])return MESH[key];const g=new GB(),SH=[.76,.78,.81],JT=[.1,.1,.12],MD=[.3,.32,.36],R=[1,.2,.15],AM=[.92,.6,.14],rx=cvRx,rz=PB_RZ;
  if(part==='body'){
    // the carapace: a wedge hull over a dark belly, armour plates, a spine, shoulder pods with the guns
    bdExt(g,[[-.58,1.02],[.5,1.0],[.62,1.2],[.56,1.46],[.2,1.58],[-.5,1.52],[-.62,1.3]],.84,.09,SH);g.set(0,1.0,0).cbox(.6,.12,.86,JT,0,.04);
    g.set(0,1.585,-.12).cbox(.36,.06,.62,MD,0,.02);for(let i=0;i<4;i++)g.set(0,1.62,-.38+i*.17).cbox(.2,.03,.1,JT,0,.01);
    for(const sx of[-1,1]){g.set(sx*.425,1.3,-.05).cbox(.03,.3,.8,scaleC(SH,.82),0,.012);g.set(sx*.44,1.38,-.3).box(.012,.1,.22,AM);for(let i=0;i<3;i++)g.set(sx*.441,1.22,-.36+i*.1).box(.012,.06,.05,JT)}
    // shoulder pods and guns
    for(const sx of[-1,1]){g.set(sx*.56,1.38,.28).cbox(.2,.22,.62,MD,0,.05);g.set(sx*.56,1.5,.2).cbox(.14,.04,.36,SH,0,.012);g.set(sx*.56,1.36,.74,rx(Math.PI/2)).cyl(.045,.05,.36,8,JT);g.set(sx*.56,1.36,.9,rx(Math.PI/2)).cyl(.062,.062,.06,8,MD);g.set(sx*.56,1.36,.935,rx(Math.PI/2)).cyl(.03,.03,.012,8,R,.8);
      g.set(sx*.56,1.27,.5).cbox(.1,.06,.2,JT,0,.012);g.set(sx*.67,1.38,.1).box(.01,.1,.16,AM)}
    // the stern: a radiator, a power pack, a mast
    g.set(0,1.28,-.6).cbox(.52,.32,.08,MD,0,.02);for(let i=0;i<5;i++)g.set(-.2+i*.1,1.28,-.645).box(.06,.24,.012,JT);g.set(0,1.5,-.5).cbox(.3,.1,.16,JT,0,.02);g.set(.22,1.74,-.36).cyl(.012,.012,.4,5,JT);g.set(.22,1.95,-.36).box(.03,.03,.03,R,1);
    // hip sockets
    for(const sx of[-1,1])for(const sz of[-1,1])g.set(sx*.5,1.2,sz*.42,rz(Math.PI/2)).cyl(.15,.15,.14,10,JT);
    // the neck ring
    g.set(0,1.42,.56).cyl(.17,.2,.08,10,JT)}
  else if(part==='head'){
    // the head: an armoured hood over a sensor bar
    g.set(0,.06,.08).cbox(.5,.26,.3,MD,0,.07);g.set(0,.2,.04).cbox(.4,.06,.3,SH,0,.02);g.set(0,.06,.236).cbox(.44,.1,.02,[.03,.03,.04],0,.004);
    for(const s of[-1,1]){g.set(s*.27,.06,.06).cbox(.05,.2,.24,SH,0,.014);g.set(s*.2,-.06,.22).cbox(.07,.05,.05,JT,0,.01)}
    g.set(0,-.07,.21).box(.14,.03,.012,AM,.8);g.set(-.16,.26,-.06).cyl(.008,.008,.2,4,JT)}
  else if(part==='eye'){g.set(0,0,0).box(.4,.045,.012,R,1);for(const s of[-1,1])g.set(s*.12,0,.004).box(.05,.06,.012,[1,.5,.4],1)}
  else if(part==='legU'){
    // hip to knee: +x is outward
    g.set(0,0,0).sphere(.13,5,8,JT);g.set(.13,-.28,0,rz(.38)).cbox(.2,.6,.24,SH,0,.05);g.set(.235,-.3,0,rz(.38)).box(.012,.36,.12,AM);g.set(.25,-.56,0).sphere(.115,5,8,JT);for(const s of[-1,1])g.set(.1,-.2,s*.135,rz(.38)).cyl(.022,.022,.36,5,MD)}
  else if(part==='legL'){
    // knee to foot
    g.set(-.01,-.28,0,rz(-.08)).cbox(.15,.56,.18,MD,0,.04);g.set(.07,-.3,0,rz(-.08)).cbox(.03,.36,.11,SH,0,.008);g.set(-.03,-.56,0).cbox(.3,.08,.38,JT,0,.03);g.set(-.03,-.5,0).cbox(.18,.06,.22,MD,0,.02);for(const s of[-1,1])g.set(-.03,-.57,s*.2).cbox(.2,.05,.06,JT,0,.012)}
  return MESH[key]=pbUp(g)}
let _pbRQ=null,_pbRI=0;const _pbM=new Float32Array(16),_pbL=new Float32Array(16),_pbB=new Float32Array(16);
// which robot a body is: the walk draws every robot of the run in the run's order, each frame, taking its mesh just before it draws it
let _pbRB=null,_pbRF=null;
{const o=bdRobotMesh;bdRobotMesh=function(){const B=typeof LR==='object'&&LR&&LR.bd;if(PBX.on&&B&&typeof IW_ART==='object'&&IW_ART.on){if(!_pbRQ||_pbRB!==B||_pbRI>=_pbRQ.length){_pbRQ=B.foes.filter(f=>f.k==='robot'&&!f.emp);_pbRI=0;_pbRB=B}_pbRF=_pbRQ[_pbRI++]||null;const m=pbRobotMesh('body');m._pbR=1;return m}return o.apply(this,arguments)}}
function pbLocal(o,x,y,z,q){mModel(o,x,y,z,q||q0(),1,1,1);return o}
function pbRobotParts(base,f,B,tint){const t=W.t||0,live=!(f.dead||f.off),ph=f.wph||0,put=(m,L,em)=>{wpM(_pbM,B,L);base(m,_pbM,tint,em)};
  // the legs: diagonal pairs, the hip swinging fore and aft and the knee lifting the foot on the way forward
  let i=0;for(const sx of[-1,1])for(const sz of[-1,1]){const p=ph+((sx*sz>0)?0:Math.PI),sw=live?.26*Math.sin(p):0,lift=live?Math.max(0,Math.cos(p)):0,my=sx<0?qAxis(0,1,0,Math.PI,_pbq):null;
    // the left side's legs are the right side's turned about: their swing turns with them
    const s2=sx<0?-1:1,qh=qAxis(1,0,0,-(sw+.1*lift)*s2*(sz>0?1:1),_pbq3),qU=my?qMul(my,qh,_pbq4):qh,zz=sz*.42+(sx<0?-.1:0)*0;
    pbLocal(_pbL,sx*.5,1.2,zz,qU);put(pbRobotMesh('legU'),_pbL);
    qRot(qU,.25,-.56,0,_pbv);const qk=qAxis(1,0,0,(sw*.9+.55*lift)*s2,_pbq3),qL=qMul(qU,qk,{x:0,y:0,z:0,w:1});pbLocal(_pbL,sx*.5+_pbv.x,1.2+_pbv.y,zz+_pbv.z,qL);put(pbRobotMesh('legL'),_pbL);i++}
  // the head: it sweeps while it searches and fixes ahead on what it has seen
  const seen=live&&(f.seen||f.tg),hy=live?(seen?.1*Math.sin(t*3.1+ph):.65*Math.sin(t*.6+(f.x||0)*.7)):.25,hp=live?(seen?0:.06*Math.sin(t*.43)):.3;
  pbLocal(_pbL,0,1.46,.56,qMul(qAxis(0,1,0,hy,_pbq3),qAxis(1,0,0,hp,_pbq4),{x:0,y:0,z:0,w:1}));put(pbRobotMesh('head'),_pbL);
  if(live){wpM(_pbM,B,_pbL);pbLocal(_pbB,0,.06,.25,null);wpM(_pbL,_pbM,_pbB);const g=seen?.55+.45*Math.sin(t*9):.25+.2*Math.sin(t*2.2);_pbE[0]=g;_pbE[1]=.12*g;_pbE[2]=.08*g;base(pbRobotMesh('eye'),_pbL,ONE3,_pbE)}}
// ---- your own drone and the turret
function pbDroneBody(){const key='pb_drone_body';if(MESH[key])return MESH[key];const g=new GB(),SH=[.56,.59,.64],DK=[.1,.11,.13],MD=[.3,.32,.36],C=[.3,.9,1],rx=cvRx(Math.PI/2);
  bdExt(g,[[-.2,-.03],[.16,-.05],[.25,-.01],[.2,.05],[-.12,.07],[-.22,.03]],.2,.035,SH);g.set(0,.075,-.04).cbox(.12,.03,.16,DK,0,.01);g.set(0,.094,-.04).cbox(.06,.012,.1,MD,0,.004);
  for(const s of[-1,1]){g.set(s*.103,.012,.0).cbox(.012,.05,.3,scaleC(SH,.78),0,.004);g.set(s*.06,.058,.12).box(.035,.004,.07,MD);g.set(s*.085,.03,-.17).cbox(.03,.03,.05,DK,0,.008);g.set(s*.085,.03,-.2).box(.02,.02,.006,[1,.5,.2],.9)}
  g.set(0,.0,.245).cbox(.1,.04,.02,C,1,.006);g.set(0,.035,.21).cbox(.13,.02,.05,DK,0,.006);
  // the gun pod: a cradle, a barrel with a shroud and a muzzle
  g.set(0,-.085,.06).cbox(.075,.07,.2,DK,0,.02);g.set(0,-.085,.2,rx).cyl(.017,.017,.12,6,MD);g.set(0,-.085,.17,rx).cyl(.026,.026,.05,8,DK);g.set(0,-.085,.262,rx).cyl(.022,.022,.016,8,DK);g.set(0,-.125,.02).cbox(.05,.02,.1,MD,0,.006);
  // skids
  for(const s of[-1,1]){g.set(s*.12,-.11,0).cbox(.014,.014,.3,DK,0,.004);for(const z of[-.1,.1])g.set(s*.11,-.07,z,PB_RZ(s*.25)).cbox(.012,.09,.014,DK,0,.003)}
  g.set(0,.09,-.16).box(.02,.02,.02,[1,.25,.2],1);g.set(.05,.1,-.1,cvRx(-.3)).cyl(.004,.004,.12,4,DK);
  for(const sx of[-1,1])for(const sz of[-1,1]){const x=sx*.27,z=sz*.2;g.set(sx*.14,.01,sz*.12,cvRy(Math.atan2(sx,sz*.7))).cbox(.05,.03,.2,DK,0,.01);g.set(x,.03,z).torus(.125,.02,10,4,[.2,.22,.25]);g.set(x,.008,z).torus(.118,.006,10,3,C,.7);g.set(x,.03,z).cyl(.025,.025,.05,6,DK);for(let i=0;i<3;i++)g.set(x,.018,z,cvRy(i*TAU/3+.4)).box(.01,.008,.22,DK)}
  const m=pbUp(g);m._pbD=1;return MESH[key]=m}
function pbDroneEye(){const key='pb_drone_eye';if(MESH[key])return MESH[key];const g=new GB(),rx=cvRx(Math.PI/2);g.set(0,0,0).sphere(.034,5,8,[.12,.13,.15]);g.set(0,0,.026,rx).cyl(.02,.024,.02,8,[.05,.05,.06]);g.set(0,0,.038,rx).cyl(.015,.015,.004,8,[1,1,1],1);return MESH[key]=pbUp(g)}
{const o=bdDroneMesh2;bdDroneMesh2=function(part,kind){const m=o.apply(this,arguments);if(!PBX.on||part!=='body'||!m)return m;let k=kind;try{if(!k)k=LR&&LR.bd&&LR.bd.drone&&LR.bd.drone.k}catch(e){}
  if((!k||k==='combat')&&m===MESH.bd_drone2_body)return pbDroneBody();m._pbD=2;return m}}
function pbTurretMesh(){const key='pb_turret';if(MESH[key])return MESH[key];const g=new GB(),D=[.1,.11,.13],M=[.5,.53,.58],MD=[.3,.32,.36],C=[.3,.9,1],rx=cvRx(Math.PI/2);
  for(let i=0;i<3;i++){const a=i/3*TAU+.5,q=qMul(cvRy(a),cvRx(-.67),q0());g.set(Math.sin(a)*.185,.235,Math.cos(a)*.185,q).cbox(.045,.6,.05,MD,0,.012);g.set(Math.sin(a)*.37,.025,Math.cos(a)*.37,cvRy(a)).cbox(.1,.05,.16,D,0,.014)}
  g.set(0,.47,0).cyl(.09,.11,.1,10,D);g.set(0,.56,0).cyl(.12,.12,.05,10,M);g.set(0,.68,-.02).cbox(.2,.2,.3,M,0,.04);g.set(0,.8,-.04).cbox(.14,.05,.2,MD,0,.014);
  // the shield and the twin guns
  g.set(0,.68,.15,cvRx(-.12)).cbox(.34,.26,.03,MD,0,.01);for(const s of[-1,1]){g.set(s*.06,.68,.34,rx).cyl(.02,.02,.4,6,D);g.set(s*.06,.68,.24,rx).cyl(.032,.032,.1,8,MD);g.set(s*.06,.68,.545,rx).cyl(.028,.028,.03,8,D)}
  // the ammunition box, the sensor
  g.set(-.17,.66,-.04).cbox(.12,.16,.2,[.3,.36,.28],0,.02);g.set(-.17,.75,-.04).cbox(.1,.02,.16,D,0,.006);g.set(.13,.76,.05).cbox(.06,.06,.08,D,0,.012);g.set(.13,.76,.092).box(.04,.04,.006,C,1);g.set(0,.835,-.1).box(.02,.02,.02,[.3,1,.5],1);
  return MESH[key]=pbUp(g)}
{const o=bdTurretMesh;bdTurretMesh=function(){if(PBX.on&&typeof IW_ART==='object'&&IW_ART.on)return pbTurretMesh();return o.apply(this,arguments)}}
// the parts that ride on a body: drawn straight after it, in its frame
{const o=drawMesh;drawMesh=function(m,M,c){const r=o.apply(this,arguments);
  if(m&&PBX.on&&M)try{if(m._pbR&&_pbRF){const f=_pbRF;_pbRF=null;if(f){_pbB.set(M);pbRobotParts(o,f,new Float32Array(_pbB),c)}}
    else if(m._pbD&&LR&&LR.bd&&LR.bd.drone&&!LR.bd.drone.offT&&c===BD_DRC){const t=W.t||0,D=LR.bd.drone;_pbB.set(M);const B=new Float32Array(_pbB),own=m._pbD===1;
      pbLocal(_pbL,0,own?-.03:-.02,own?.17:.2,qMul(qAxis(0,1,0,Math.sin(t*1.1)*.7,_pbq3),qAxis(1,0,0,.25+.15*Math.sin(t*.7),_pbq4),{x:0,y:0,z:0,w:1}));wpM(_pbM,B,_pbL);
      const g=.5+.4*Math.sin(t*3.3);_pbE[0]=c[0]*g;_pbE[1]=c[1]*g;_pbE[2]=c[2]*g;if(own)o.call(this,pbDroneEye(),_pbM,c,_pbE)}
    // the body's own tint and glow stay set, as if only it had been drawn
    if(m._pbR||m._pbD){G.uniform3fv(PM.u.uTint,c||ONE3);G.uniform3fv(PM.u.uEm,arguments[3]||ZERO3)}}catch(e){PBX.err++}
  return r}}
function pbSet(on){PBX.on=!!on;return PBX.on}
