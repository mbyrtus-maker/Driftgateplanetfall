// ============================================================ the corvette's upper deck: crew bunks and the captain's quarters (13 Dec 2026; persistent galaxy only)
// Matt: "Add a ladder in the corvette that goes up into a crew bunk room with a door at the end that is private quarters for the
// captain (make it a small console desk comfy quarters on the ship." and "And a window that sees outside".
// On the bridge walk (583_cvbridge.js), a ladder stands aft of the starboard gunner's station, up through a hatch in the
// deckhead. F at its foot climbs it (you turn and step off at the top); F at the top climbs back down. Upstairs:
//   the crew bunk room: five two-tier bunks (ten berths) with lockers, reading lamps and curtains, the hatch behind a rail;
//   at its forward end a door into the captain's quarters: a bed, a console desk with two screens (F opens the corvette's
//   console, every tab), an armchair by a side table, a rug, a shelf, a plant, a warm lamp, and a wide window forward with a
//   cushioned seat under it, looking out over the bridge's roof and the bow to space.
// Every line (Halcyon, Varkesh, Ostrova, Freehold, the Brigand, the Matron) builds it in its own bridge colours and lamps.
// Graphics and the walk only: nothing here touches the server or the save (the bridge walk is the pilot's own screen, a guest's
// too). The deck sits on the bridge's deckhead in the same frame; the hull drawn round you while you walk is cut clear of it
// (cvDeckMesh's box is raised), so no plate comes through the upper rooms and the window shows the ship and space.
const CVUP={y:3.4,h:2.45,x:3.5,z0:-6.3,z1:6.3,pz:1.7,door:.55,hx:2.05,hz:-3.2,hw:.45,lz:-3.55,climb:1.5,
  // upstairs furniture you walk round (x, z, half-width, half-depth), as CVBR.solid
  solid:[[-3.05,-5.15,.45,1.05],[-3.05,-2.95,.45,1.05],[-3.05,-.75,.45,1.05],[3.05,-5.15,.45,1.05],[3.05,-.75,.45,1.05],[-3.2,1.05,.3,.5],[3.25,-2.95,.25,.75],
    [2.05,-3.2,.5,.5],[-2.85,3.35,.65,1.1],[3.1,4.0,.4,.8],[-2.55,5.35,.42,.42],[0,5.95,1.55,.32],[3.1,2.25,.4,.42]]};
function cvUpOn(){return!!(W&&W.cvBr)}
// ---- the bridge's deckhead opened at the hatch: every triangle up there is cut back to the hatch's edge
function cvUpCut(d){const H=CVBR.room.h,x0=CVUP.hx-CVUP.hw,x1=CVUP.hx+CVUP.hw,z0=CVUP.hz-CVUP.hw,z1=CVUP.hz+CVUP.hw,out=[];
  const inB=(x,y,z)=>x>x0&&x<x1&&z>z0&&z<z1&&y>H-.5;
  const cut=(v,dep)=>{let lx=1e9,hx=-1e9,lz=1e9,hz=-1e9,ly=1e9;for(let j=0;j<3;j++){const x=v[j*10],y=v[j*10+1],z=v[j*10+2];lx=Math.min(lx,x);hx=Math.max(hx,x);lz=Math.min(lz,z);hz=Math.max(hz,z);ly=Math.min(ly,y)}
    if(ly<=H-.5||hx<=x0||lx>=x1||hz<=z0||lz>=z1){for(const q of v)out.push(q);return}
    if(inB(v[0],v[1],v[2])&&inB(v[10],v[11],v[12])&&inB(v[20],v[21],v[22]))return;
    if(dep>=7){if(!inB((v[0]+v[10]+v[20])/3,(v[1]+v[11]+v[21])/3,(v[2]+v[12]+v[22])/3))for(const q of v)out.push(q);return}
    const V=j=>v.slice(j*10,j*10+10),M=(a,b)=>a.map((x,i)=>i<3?(x+b[i])/2:x),A=V(0),B=V(1),C=V(2),ab=M(A,B),bc=M(B,C),ca=M(C,A);
    for(const t of[[A,ab,ca],[ab,B,bc],[ca,bc,C],[ab,bc,ca]])cut([].concat(...t),dep+1)};
  for(let i=0;i<d.length;i+=30)cut(d.slice(i,i+30),0);return out}
// ---- baked light upstairs: the corners and the deckhead fall away, the lamps spill their colour (as cvBrLight below)
function cvUpLight(d,s0,glow){const U=CVUP,sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
  for(let i=s0;i<d.length;i+=10){if(d[i+9]>.3)continue;const x=d[i],y=d[i+1]-U.y,z=d[i+2],za=z<U.pz?U.z0:U.pz,zb=z<U.pz?U.pz:U.z1,dw=Math.min(U.x-Math.abs(x),z-za,zb-z);
    const f=(1-.28*(1-sm(0,1.2,dw)))*(1-.2*(1-sm(0,.6,y))*(1-sm(0,1.4,dw)))*(1-.22*sm(1.7,2.45,y));
    let r=0,gg=0,b=0;for(const[gx,gy,gz,c,k,rad]of glow){const q=k*Math.exp(-((x-gx)**2+(d[i+1]-gy)**2+(z-gz)**2)/(rad*rad));r+=c[0]*q;gg+=c[1]*q;b+=c[2]*q}
    const l=(d[i+6]+d[i+7]+d[i+8])/3+.08;d[i+6]=d[i+6]*f+l*r;d[i+7]=d[i+7]*f+l*gg;d[i+8]=d[i+8]*f+l*b}}
// ---- the ladder and the hatch's shaft, on the bridge (lit with the bridge's own light)
function cvUpLadder(g,T){const U=CVUP,H=CVBR.room.h,o=T.org,bx=(x,y,z,w,h,d,col,em,q)=>g.set(x,y,z,q).box(w,h,d,col,em),RL=o?T.RB:T.MT,x0=U.hx-U.hw,x1=U.hx+U.hw,z0=U.hz-U.hw,z1=U.hz+U.hw;
  // the shaft through the deckhead, and its coaming (the shaft stops 1 cm under the upper deck's plates, 14 Dec 2026, so its
  // top never shares their plane: see 1628_cvzfight.js)
  for(const s of[-1,1]){bx(U.hx+s*(U.hw+.04),(H+U.y)/2-.04,U.hz,.08,U.y-H+.04,U.hw*2+.16,T.TR);bx(U.hx,(H+U.y)/2-.04,U.hz+s*(U.hw+.04),U.hw*2,U.y-H+.04,.08,T.TR)}
  for(const s of[-1,1]){bx(U.hx+s*(U.hw+.06),H-.04,U.hz,.12,.08,U.hw*2+.24,o?T.RB:T.TR);bx(U.hx,H-.04,U.hz+s*(U.hw+.06),U.hw*2+.24,.08,.12,o?T.RB:T.TR)}
  if(!o)for(const s of[-1,1])bx(U.hx,H-.085,U.hz+s*(U.hw+.02),U.hw*2,.012,.03,T.AC,.7);
  // the ladder: two rails from the deck up past the upper floor (grab rails at the top), rungs every 0.3 m
  const top=U.y+1.05,lz=U.lz;
  if(o){for(const s of[-1,1])g.set(U.hx+s*.25,top/2,lz,cvRz(s*.02)).cyl(.05,.035,top,6,RL);for(let y=.3;y<U.y+.1;y+=.3)g.set(U.hx,y,lz+.02,cvRz(Math.PI/2)).cyl(.03,.03,.5,5,scaleC(T.RB,.85))}
  else{for(const s of[-1,1]){bx(U.hx+s*.25,top/2,lz,.05,top,.07,RL);bx(U.hx+s*.25,.02,lz,.14,.04,.16,T.DK);bx(U.hx+s*.25,U.y+.02,lz-.05,.1,.04,.14,T.DK)}
    for(let y=.3;y<U.y+.1;y+=.3)bx(U.hx,y,lz+.008,.46,.035,.046,scaleC(RL,.9));for(const s of[-1,1])bx(U.hx+s*.25,top-.06,lz+.05,.05,.12,.12,RL);
    bx(U.hx,1.5,lz-.06,.012,2.4,.02,T.AC,.45)}
  // a little sign at the foot: the hatch's lamp
  bx(U.hx+.38,1.9,lz-.04,.16,.08,.03,T.DK);bx(U.hx+.38,1.9,lz-.025,.12,.05,.012,T.GR,.9);
  return[[U.hx,H-.3,U.hz,T.LT,.25,1.6]]}
// ---- the upper rooms
function cvUpBuild(g,T,rn){const U=CVUP,Y=U.y,Hh=U.h,X=U.x,o=T.org,L=T.line,v=(c,a)=>scaleC(c,1-(a||T.v)+rn()*(a||T.v)*2),PZ=U.pz;
  const bx=(x,y,z,w,h,d,col,em,q)=>g.set(x,Y+y,z,q).box(w,h,d,col,em),cy=(x,y,z,r1,r2,h,n,col,em,q)=>g.set(x,Y+y,z,q).cyl(r1,r2,h,n,col,em),sp=(x,y,z,r,col,em,q,sx,sy,sz)=>g.set(x,Y+y,z,q,sx,sy,sz).sphere(r,5,8,col,em);
  const top=(x,y,z,w,d,col,em)=>{g.T=null;g.quad([x-w/2,Y+y,z-d/2],[x+w/2,Y+y,z-d/2],[x+w/2,Y+y,z+d/2],[x-w/2,Y+y,z+d/2],col,em,[x,-50,z])};
  const TR=o?T.RB:T.TR,glow=[],warm=L==='varkesh'?[1,.62,.36]:[1,.78,.5],FAB=o?mixC(T.PN,T.GL,.25):mixC(T.AC,[.32,.3,.3],.45),PIL=o?scaleC(T.LE,1.3):[.78,.77,.74],CUR=o?scaleC(T.PN,.8):mixC(T.PN,[.22,.25,.3],.55);
  // floor: four plates round the hatch, a deck pattern, a runner down the aisle, a rug in the quarters
  const x0=U.hx-U.hw,x1=U.hx+U.hw,z0=U.hz-U.hw,z1=U.hz+U.hw,Z0=U.z0,Z1=U.z1;
  for(const[a,b,c,e]of[[-X-.14,x0,Z0-.14,Z1+.14],[x1,X+.14,Z0-.14,Z1+.14],[x0,x1,Z0-.14,z0],[x0,x1,z1,Z1+.14]])bx((a+b)/2,-.06,(c+e)/2,b-a,.12,e-c,T.DK);
  for(let i=0;i<7;i++)for(let j=0;j<12;j++){const w=X*2/7,d=(Z1-Z0)/12,cx=-X+w*(i+.5),cz=Z0+d*(j+.5);if(cx+w/2>x0&&cx-w/2<x1&&cz+d/2>z0&&cz-d/2<z1)continue;top(cx,.004,cz,w-(o?0:.03),d-(o?0:.03),v(T.FL))}
  top(-.5,.012,(Z0+PZ)/2,1.5,PZ-Z0-.6,o?scaleC(T.WK,1.1):mixC(T.WK,T.AC,.18));
  if(!o)for(const s of[-1,1])top(-.5+s*.78,.016,(Z0+PZ)/2,.04,PZ-Z0-.6,T.AC,.55);
  {const rx=-.3,rz=3.9;top(rx,.014,rz,3.0,2.2,mixC(T.AC,[.35,.22,.16],.55));top(rx,.017,rz,2.7,1.9,mixC(T.AC,[.55,.42,.3],.35));top(rx,.02,rz,2.2,1.4,mixC(T.AC,[.3,.2,.15],.6))}
  // walls: panels below and above a rail, ribs, the deckhead with its beams
  const wall=(x,z,w,d,y0,y1)=>{bx(x,(y0+y1)/2,z,w,y1-y0,d,y1<=1?T.LO:v(T.PN,.03))};
  for(const s of[-1,1]){const xw=s*(X+.07);wall(xw,(Z0+Z1)/2,.14,Z1-Z0+.28,0,1);wall(xw,(Z0+Z1)/2,.14,Z1-Z0+.28,1,Hh);
    if(!o){bx(s*(X-.02),1.0,(Z0+Z1)/2,.05,.06,Z1-Z0,TR);bx(s*(X-.035),.96,(Z0+Z1)/2,.012,.02,Z1-Z0,T.AC,.5)}}
  wall(0,Z0-.07,X*2+.28,.14,0,1);wall(0,Z0-.07,X*2+.28,.14,1,Hh);
  // the forward wall: a wide window, a sill and a frame, the bow and space beyond it
  const wy0=.85,wy1=1.95,ww=1.7;wall(0,Z1+.07,X*2+.28,.14,0,wy0);wall(0,Z1+.07,X*2+.28,.14,wy1,Hh);for(const s of[-1,1])wall(s*(ww+X+.14)/2,Z1+.07,X+.14-ww,.14,wy0,wy1);
  bx(0,wy0-.03,Z1-.06,ww*2+.2,.06,.3,TR);bx(0,wy1+.03,Z1-.04,ww*2+.2,.06,.2,TR);for(const s of[-1,1])bx(s*(ww+.04),(wy0+wy1)/2,Z1-.04,.08,wy1-wy0+.12,.2,TR);
  if(L==='varkesh')for(const s of[-1,1])bx(s*.6,(wy0+wy1)/2,Z1+.02,.14,wy1-wy0,.12,T.RB);else if(L==='ostrova'){for(let i=0;i<4;i++)bx(-1.27+i*.85,(wy0+wy1)/2,Z1+.02,.05,1.2,.08,T.RB,0,cvRz(i%2?.45:-.45))}
  else if(o)for(const s of[-1,1])bx(s*.8,(wy0+wy1)/2,Z1+.02,.08,1.2,.1,T.RB,0,cvRz(s*.3));else bx(0,(wy0+wy1)/2,Z1+.02,.07,wy1-wy0,.1,TR);
  if(!o)bx(0,wy1+.1,Z1-.1,ww*2,.02,.04,T.AC,.6);
  // the window seat: a cushioned bench along the forward wall
  bx(0,.22,Z1-.32,3.1,.44,.62,T.MD);bx(0,.48,Z1-.32,3.0,.1,.58,FAB);for(let i=0;i<3;i++)bx(-1+i,.62,Z1-.12,.9,.3,.12,scaleC(FAB,.9+i*.06),0,cvRx(-.25));
  sp(-1.25,.62,Z1-.45,.14,PIL,0,null,1.2,.55,1);sp(1.2,.6,Z1-.42,.13,mixC(PIL,T.AC,.3),0,null,1.2,.55,1);
  // the deckhead: plates and beams; the hatch rail upstairs
  bx(0,Hh+.06,(Z0+Z1)/2,X*2+.28,.12,Z1-Z0+.28,T.CE);
  for(const z of[-4.1,-1.85,PZ,3.95])bx(0,Hh-.06,z,X*2,.12,T.rib[0],T.RB);
  for(const z of[-4.1,-1.85,3.95])for(const s of[-1,1])bx(s*(X-.05),Hh/2,z,.12,Hh,T.rib[0],T.RB);
  // the partition and its door: an open sliding door, a lit frame, a nameplate
  const dw=U.door,dh=2.08;for(const s of[-1,1])bx(s*(dw+X)/2,Hh/2,PZ,X-dw,Hh,.14,v(T.PN,.03));bx(0,(dh+Hh)/2,PZ,dw*2,Hh-dh,.14,v(T.PN,.03));
  for(const s of[-1,1]){bx(s*(dw+.05),dh/2,PZ,.1,dh,.24,TR);bx(s*(dw+.11),dh/2,PZ,.012,dh-.1,.18,T.AC,o?.3:.75)}bx(0,dh+.05,PZ,dw*2+.2,.1,.24,TR);
  bx(dw+.62,dh/2,PZ-.1,1.1,dh-.04,.05,v(T.MD,.03));bx(dw+.2,1.05,PZ-.13,.04,.3,.03,T.MT);
  for(const s of[-1,1])bx(0,dh+.28,PZ+s*.08,.7,.16,.02,T.DK),bx(0,dh+.28,PZ+s*.092,.56,.06,.012,L==='varkesh'||L==='pirate'?T.AM:T.GL,.9);
  // the hatch upstairs: its rail on three sides, open to the aisle; the ladder's rails stand through it
  {const hx=U.hx,hz=U.hz,hw=U.hw+.1;for(const[a,b,c,d]of[[hx-hw,hz-hw,hx+hw,hz-hw],[hx+hw,hz-hw,hx+hw,hz+hw],[hx-hw,hz+hw,hx+hw,hz+hw]]){const l=Math.hypot(c-a,d-b),cx=(a+c)/2,cz=(b+d)/2,q=cvRy(Math.atan2(c-a,d-b));
      bx(cx,1.0,cz,.05,.05,l,T.MT,0,q);bx(cx,.55,cz,.03,.03,l,T.MT,0,q)}for(const[a,b]of[[hx-hw,hz-hw],[hx+hw,hz-hw],[hx+hw,hz+hw],[hx-hw,hz+hw]])bx(a,.5,b,.06,1,.06,T.MT);
    if(!o)for(let i=0;i<6;i++)top(hx-hw+.08+i*.16,.024,hz+hw+.12,.08,.14,i%2?[.07,.07,.07]:T.AM,i%2?0:.45);glow.push([hx,Y+1.4,hz+.6,T.LT,.12,1.5])}
  // ---- the crew's bunks: two tiers, frames, mattresses, blankets in the line's colour, pillows, curtains, reading lamps
  const bunk=(s,z)=>{const x=s*(X-.45),f=cvFr(g,[x,Y,z],cvRy(s>0?-Math.PI/2:Math.PI/2)),L2=2.1,D=.9;
    // the frame faces the aisle: local +z is towards it, x along the bunk
    if(o){f(0,1.15,-.05).box(L2,2.3,.08,T.RB);for(const e of[-1,1])f(e*(L2/2-.05),1.15,.05,cvRz(e*.04)).box(.14,2.3,D*.9,T.RB)}
    else{for(const e of[-1,1])for(const k of[-1,1])f(e*(L2/2-.03),1.15,k*(D/2-.03)).box(.06,2.3,.06,T.MT);f(0,2.28,0).box(L2,.05,D,TR);f(0,1.15,-D/2+.02).box(L2,2.2,.03,v(T.PN,.04))}
    for(const[t,y]of[[0,.32],[1,1.4]]){f(0,y-.05,0).box(L2-.06,.1,D-.06,TR);f(0,y+.06,0).box(L2-.14,.14,D-.14,o?scaleC(T.LE,1.1):[.62,.62,.6]);
      f(.3,y+.15,.02).box(L2-.75,.07,D-.12,scaleC(FAB,.85+rn()*.3));f(.3-(L2-.75)/2,y+.17,.02).box(.12,.05,D-.12,scaleC(FAB,.65));
      f(-L2/2+.32,y+.19,-.02,cvRz(.1)).box(.38,.09,.5,PIL);
      // a reading lamp at the head, a small shelf, the curtain half drawn
      f(-L2/2+.12,y+.55,-D/2+.06).box(.12,.08,.06,T.DK);f(-L2/2+.12,y+.52,-D/2+.1).box(.08,.012,.04,warm,.95);
      f(.2,y+.42,-D/2+.06).box(.6,.03,.12,TR);f(.05,y+.48,-D/2+.08).box(.1,.1,.06,v(T.MD,.1));f(.32,y+.47,-D/2+.08).box(.14,.08,.05,scaleC(T.AC,.8));
      if(!o){f(0,y+.92,D/2-.02).box(L2,.025,.025,T.MT);const cw=.55+rn()*.35;f(L2/2-cw/2-.02,y+.5,D/2-.03).box(cw,.84,.02,CUR);for(let i=1;i<4;i++)f(L2/2-.02-cw*i/4,y+.5,D/2-.045).box(.012,.84,.012,scaleC(CUR,.7))}
      glow.push([x-s*.1,Y+y+.4,z-(s>0?-1:1)*(L2/2-.2)*0,warm,.12,.9])}
    // the ladder up to the top berth
    if(!o){for(const k of[-1,1])f(L2/2-.25+k*.18,.9,D/2+.02).box(.03,1.15,.03,T.MT);for(let i=0;i<3;i++)f(L2/2-.25,.55+i*.3,D/2+.02).box(.36,.03,.03,T.MT)}};
  for(const z of[-5.15,-2.95,-.75])bunk(-1,z);for(const z of[-5.15,-.75])bunk(1,z);
  // lockers: by the door to port, by the hatch to starboard
  const locker=(x,z,s,n)=>{for(let i=0;i<n;i++){const lz=z+(i-(n-1)/2)*.5,f=cvFr(g,[x,Y,lz],cvRy(s>0?-Math.PI/2:Math.PI/2));f(0,1.0,0).box(.48,2.0,.5,T.MD);f(0,1.0,.255).box(.42,1.9,.012,v(T.PN,.05));
      for(let j=0;j<3;j++)f(0,1.7-j*.06,.264).box(.26,.02,.012,T.DK);f(.15,1.0,.27).box(.03,.16,.03,T.MT);f(-.12,1.86,.265).box(.08,.03,.012,i%2?T.AM:T.AC,.7)}};
  if(!o){locker(-X+.25,1.05,-1,2);locker(X-.25,-2.95,1,3)}else{for(const[x,z]of[[-X+.3,1.05],[X-.3,-2.95]])for(let i=0;i<4;i++)sp(x+(rn()-.5)*.2,.3+rn()*1.4,z+(rn()-.5)*.8,.18+rn()*.1,mixC(T.PN,T.GL,.35+rn()*.3),.45)}
  // a crew notice board and a clock over the starboard lockers
  if(!o)cvBrScreen(cvFr(g,[X-.04,Y+2.15,-2.95],cvRy(Math.PI/2)),.9,.36,T,T.GL,1,rn);
  // lamps in the bunk room
  cvUpLamps(g,T,rn,bx,cy,sp,Z0+.6,PZ-.4,glow);
  // ---- the captain's quarters
  // the bed to port: a frame with drawers, a thick mattress, a turned-down cover, pillows, a headboard with a lamp, a nightstand
  {const f=cvFr(g,[-X+.65,Y,3.35],cvRy(0)),W2=1.3,L3=2.2;f(0,.2,0).box(W2,.4,L3,TR);for(const s of[-1])for(let i=0;i<2;i++)f(s*0+.66,.2,-.5+i*1).box(.02,.26,.8,v(T.MD,.05));
    f(0,.5,0).box(W2-.08,.2,L3-.08,o?scaleC(T.LE,1.15):[.7,.7,.68]);f(0,.62,.25).box(W2-.04,.07,L3-.6,FAB);f(0,.65,-.25).box(W2-.04,.06,.2,scaleC(FAB,.7));
    for(const s of[-1,1])f(s*.3,.68,-.82,cvRx(-.2)).box(.5,.13,.32,PIL);
    f(0,.75,-L3/2-.04).box(W2+.1,1.1,.1,o?T.RB:T.MD);f(0,.95,-L3/2+.02).box(W2-.1,.5,.03,o?T.LE:mixC(T.LE,FAB,.3));if(!o)f(0,1.27,-L3/2+.01).box(W2,.03,.04,T.AC,.6);
    f(.95,.28,-.85).box(.5,.56,.5,T.MD);f(.95,.57,-.85).box(.54,.03,.54,TR);f(.95,.45,-.6).box(.3,.03,.012,T.MT);
    f(.95,.62,-.95).cyl(.07,.1,.06,8,T.DK);f(.95,.78,-.95).cyl(.012,.012,.3,4,T.MT);f(.95,.96,-.95).cyl(.06,.11,.14,8,warm,.95);
    f(.85,.61,-.72).box(.14,.03,.2,scaleC(T.AC,.7));glow.push([-X+1.6,Y+1.1,3.35-.95,warm,.42,1.5])}
  // the console desk to starboard, facing the wall: two screens, a keyboard, a lamp, a chair
  {const f=cvFr(g,[X-.4,Y,4.0],cvRy(-Math.PI/2)),DW=1.6;
    // local +z points away from the wall, towards the chair
    f(0,.76,.0).box(DW,.05,.8,TR);f(0,.78,.0).box(DW-.1,.012,.7,v(T.MD,.04));for(const s of[-1,1])f(s*(DW/2-.2),.37,0).box(.36,.74,.74,T.MD);
    for(const s of[-1,1])for(let i=0;i<3;i++)f(s*(DW/2-.2),.6-i*.2,.375).box(.3,.16,.012,v(T.PN,.04)),f(s*(DW/2-.2),.6-i*.2,.385).box(.1,.02,.012,T.MT);
    const sc=f.sub(-.38,1.3,-.3,cvRy(Math.PI));cvBrScreen(sc,.74,.48,T,T.GL,1,rn);const sc2=f.sub(.42,1.3,-.27,qMul(cvRy(Math.PI),cvRy(.25),q0()));cvBrScreen(sc2,.66,.46,T,L==='varkesh'?T.AM:T.GR,1,rn);
    for(const s of[-1,1])f(s*.02+(s<0?-.38:.42),1.02,-.31).box(.06,.1,.06,T.MT);
    const kb=f.sub(0,.8,.12,cvRx(-.12));kb(0,0,0).box(.6,.025,.22,T.DK);for(let r=0;r<3;r++)for(let i=0;i<9;i++)kb(-.26+i*.065,.016,-.06+r*.06).box(.05,.008,.045,(r*9+i)%7===3?T.GL:[.3,.33,.38],(r*9+i)%7===3?.85:.2);
    f(.45,.8,.15).box(.1,.02,.14,T.DK);f(-.62,.79,.1).box(.24,.01,.32,[.86,.84,.78]);f(-.6,.82,.22).cyl(.04,.035,.09,8,T.AC);
    f(.66,.8,-.2).cyl(.06,.08,.04,8,T.DK);f(.66,1.0,-.2,cvRz(.3)).cyl(.01,.01,.4,4,T.MT);f(.6,1.18,-.18).cyl(.04,.08,.08,8,warm,.95);
    cvBrChair(cvFr(g,[X-1.25,Y,4.0],cvRy(Math.PI/2)),T,rn);glow.push([X-.6,Y+1.3,4.0,T.GL,.28,1.6],[X-.5,Y+1.1,3.6,warm,.2,1.2])}
  // a wardrobe by the door, starboard
  {const f=cvFr(g,[X-.4,Y,2.25],cvRy(-Math.PI/2));f(0,1.05,0).box(.8,2.1,.72,T.MD);for(const s of[-1,1])f(s*.2,1.05,.365).box(.38,1.98,.012,v(T.PN,.05));for(const s of[-1,1])f(s*.04,1.1,.38).box(.03,.2,.03,T.MT)}
  // the armchair and a side table by the window, to port
  {const f=cvFr(g,[-X+.95,Y,5.35],cvRy(Math.PI*.75)),C=o?T.LE:mixC(T.LE,FAB,.35);f(0,.2,0).box(.78,.4,.74,TR);f(0,.45,.04).box(.66,.14,.62,C);f(0,.78,-.33,cvRx(-.15)).box(.74,.66,.16,C);
    for(const s of[-1,1])f(s*.36,.58,0).box(.14,.32,.72,C);f(0,.56,.06).box(.58,.03,.5,scaleC(C,1.12));
    // its cushion, in the chair's own frame (15 Dec 2026: sp() placed it in the deck's, so it hung over the bunk room's aisle)
    {const q=cvRy(Math.PI*.75);qRot(q,.1,.62,-.2,_u);g.set(-X+.95+_u.x,Y+_u.y,5.35+_u.z,q,1.3,.6,1).sphere(.12,5,8,PIL,0)}}
  {const tx=-1.75,tz=5.6;cy(tx,.03,tz,.2,.24,.06,10,T.DK);cy(tx,.3,tz,.04,.04,.5,6,T.MT);cy(tx,.56,tz,.3,.3,.04,14,TR);cy(tx+.08,.62,tz,.045,.04,.1,8,[.85,.84,.8]);cy(tx-.1,.65,tz+.06,.03,.03,.14,6,mixC(T.AC,[.4,.25,.15],.5))}
  // a shelf on the partition: books, a model of the ship, a framed picture; a plant in the corner
  {const z=PZ+.17;bx(-1.9,1.55,z,1.9,.04,.26,TR);bx(-1.9,1.15,z,1.9,.04,.26,TR);for(let i=0;i<9;i++){const h=.18+rn()*.1;bx(-2.75+i*.11,1.17+h/2+.02,z,.08,h,.2,v(i%3?FAB:[.5,.3,.2],.2))}
    bx(-1.45,1.62,z,.3,.08,.1,T.MT);bx(-1.45,1.68,z,.06,.06,.25,T.AC);bx(-2.2,1.65,z,.14,.14,.14,mixC(T.GL,[1,1,1],.2),.3);
    bx(-1.9,1.95,PZ+.08,.7,.45,.03,TR);bx(-1.9,1.95,PZ+.095,.6,.35,.012,mixC(T.SC,[.4,.5,.6],.4),.2);bx(-1.75,1.9,PZ+.102,.25,.12,.012,mixC(T.AC,[1,1,1],.3),.3)}
  {const px=X-.35,pz=5.85;cy(px,.22,pz,.2,.15,.44,8,o?T.RB:[.42,.28,.2]);for(let i=0;i<7;i++){const a=i/7*TAU,r=.1+rn()*.14;sp(px+Math.cos(a)*r,.6+rn()*.45,pz+Math.sin(a)*r,.12+rn()*.06,o?mixC(T.GL,[.2,.5,.3],.5):[.18+rn()*.1,.42+rn()*.15,.2],0,null,1,1.4,1)}}
  // a warm lamp over the bed and the quarters' own deckhead lamps
  cvUpLamps(g,T,rn,bx,cy,sp,PZ+.7,Z1-.7,glow,1);
  glow.push([0,Y+1.4,Z1-.3,[.5,.6,.85],.22,2.2],[-.3,Y+1.8,3.9,warm,.22,2.4]);
  return glow}
// the lamps in the deckhead, in each line's style (the bridge's own, cvBrLamps, scaled to the low deckhead)
function cvUpLamps(g,T,rn,bx,cy,sp,za,zb,glow,cap){const Hh=CVUP.h,L=T.line,Y=CVUP.y,n=Math.max(2,Math.round((zb-za)/2.2)),LT=cap?mixC(T.LT,[1,.8,.55],.35):T.LT;
  for(let i=0;i<n;i++){const z=za+(zb-za)*(i+.5)/n;
    if(L==='halcyon'){g.set(-.5,Y+Hh-.04,z).torus(.42,.05,20,3,T.RB);g.set(-.5,Y+Hh-.08,z).torus(.42,.025,20,3,LT,1)}
    else if(L==='ostrova'){cy(-.5,Hh-.05,z,.18,.22,.08,6,T.TR,0,cvRy(.5));cy(-.5,Hh-.24,z,0,.12,.34,6,LT,.95,cvRy(.5))}
    else if(L==='pirate'){const d=.15+rn()*.2;bx(-.5+rn()*.4,Hh-d/2,z,.02,d,.02,T.DK);sp(-.5,Hh-d-.06,z,.08,LT,1)}
    else if(L==='brood'){sp(-.5+(rn()-.5)*.6,Hh-.1,z,.15+rn()*.06,LT,.95)}
    else{bx(-.5,Hh-.04,z,.5,.08,1.3,T.TR);bx(-.5,Hh-.09,z,.32,.02,1.1,LT,.95)}
    glow.push([-.5,Y+Hh-.4,z,LT,cap?.22:.28,2.2])}}
// ---- the bridge mesh carries both decks
{const o=cvBrBuild;cvBrBuild=function(g,line,pal,K){const T=o.apply(this,arguments);try{if(!CVUP.off){g.d=cvUpCut(g.d);const a=g.d.length,rn=cvBrRng(5531+line.charCodeAt(0)*13);
    const lg=cvUpLadder(g,T),b=g.d.length;{const sub=g.d.slice(a,b);cvBrLight(sub,T,lg);for(let i=0;i<sub.length;i++)g.d[a+i]=sub[i]}
    const glow=cvUpBuild(g,T,rn);cvUpLight(g.d,b,glow)}}catch(e){if(!cvConErr.n++)console.error(e)}return T}}
// ---- the hull round you is cut clear of the upper rooms too (cvDeckMesh's box reaches over them)
{const o=cvDeckMesh;cvDeckMesh=function(){const R=CVBR.room,h=R.h;if(!CVUP.off)R.h=CVUP.y+CVUP.h+.6-1.5;try{return o.apply(this,arguments)}finally{R.h=h}}}
// ---- walking upstairs: its own walls (the partition's door), its own furniture
function cvUpOK(x,z){const U=CVUP,m=.45;if(Math.abs(x)>U.x-m||z<U.z0+m||z>U.z1-m)return false;if(Math.abs(z-U.pz)<.07+.38&&Math.abs(x)>U.door-.25)return false;return true}
{const o=cvBrWalkOK;cvBrWalkOK=function(B,nx,nz){if(B&&B.climb)return[B.x,B.z];if(B&&B.lv){if(cvUpOK(nx,nz))return[nx,nz];if(cvUpOK(nx,B.z))return[nx,B.z];if(cvUpOK(B.x,nz))return[B.x,nz];return[B.x,B.z]}
  const r=o.apply(this,arguments);try{if(!CVUP.off){const U=CVUP,hw=.25+CVBR.body,hd=.08+CVBR.body;if(Math.abs(r[0]-U.hx)<hw&&Math.abs(r[1]-U.lz)<hd){if(Math.abs(B.x-U.hx)>=hw)return[B.x,r[1]];return[r[0],B.z]}}}catch(e){}return r}}
{const o=cvBrSolids;cvBrSolids=function(fac){const B=W&&W.cvBr;if(B&&B.lv)return CVUP.solid;return o.apply(this,arguments)}}
// ---- the stations: the ladder's foot on the bridge; upstairs the ladder's top, the captain's desk, the bed, the window seat
// (only the room you stand in: the bunk room's, or the quarters')
{const o=cvBrStations;cvBrStations=function(P){const B=W&&W.cvBr;if(B&&B.lv)return B.z<CVUP.pz?[{id:'up_dn',x:CVUP.hx,z:-2.3,name:'Ladder',sub:'climb down to the bridge'},{id:'up_bunk',x:-1.6,z:-2.95,name:'Crew bunks',sub:'ten berths for the crew'}]
    :[{id:'up_desk',x:2.2,z:4.0,name:'Captain\'s desk',sub:'your corvette\'s console, every tab'},{id:'up_bed',x:-1.7,z:3.0,name:'Captain\'s bed',sub:'your own berth'},{id:'up_win',x:0,z:5.2,name:'Window seat',sub:'the view over the bow'}];
  const L=o.apply(this,arguments);if(!CVUP.off&&B)L.push({id:'up_lad',x:CVUP.hx,z:-2.85,name:'Ladder',sub:'up to the crew bunks and the captain\'s quarters'});return L}}
function cvUpClimb(up){const B=W&&W.cvBr;if(!B||B.climb)return;B.climb={up,t:0,x:B.x,z:B.z,yaw:B.yaw};try{SFX.clunk()}catch(e){}}
{const o=cvBrUse;cvBrUse=function(){const B=W&&W.cvBr,s=B&&!B.climb&&cvBrNear();if(B&&B.climb)return;if(s&&String(s.id).startsWith('up_')){
    if(s.id==='up_lad')cvUpClimb(1);else if(s.id==='up_dn')cvUpClimb(0);else if(s.id==='up_desk')cvConToggle(true);
    else if(s.id==='up_bed')flash('Your own berth, made up and quiet. The ship keeps flying on the autopilot while you rest your eyes a moment.');
    else if(s.id==='up_win')flash('You sit on the window seat. The bow runs out below you, and the stars wheel slowly past.');
    else if(s.id==='up_bunk')flash('The crew\'s bunks: ten berths, two to a frame, with lockers by the hatch and the door.');return}
  return o.apply(this,arguments)}}
// the climb: to the ladder, up (or down) the rungs, then a turn and a step off
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{const B=W&&W.cvBr;if(B&&B.climb){const C=B.climb,U=CVUP,sm=t=>t*t*(3-2*t),ld=[U.hx,U.hz+.15],top=[U.hx,-2.15],bot=[U.hx,-2.55];
    C.t=Math.min(1,C.t+dt/U.climb);const t=C.t,a=sm(clamp(t/.18,0,1)),b=sm(clamp((t-.18)/.64,0,1)),c=sm(clamp((t-.82)/.18,0,1)),turn=(y0,y1,k)=>{let d=((y1-y0)%TAU+TAU*1.5)%TAU-Math.PI;return y0+d*k};
    if(C.up){B.x=t<.82?C.x+(ld[0]-C.x)*a:ld[0]+(top[0]-ld[0])*c;B.z=t<.82?C.z+(ld[1]-C.z)*a:ld[1]+(top[1]-ld[1])*c;B.cy=U.y*b;B.yaw=t<.82?turn(C.yaw,Math.PI,a):turn(Math.PI,0,c)}
    else{B.x=t<.82?C.x+(ld[0]-C.x)*a:ld[0]+(bot[0]-ld[0])*c;B.z=t<.82?C.z+(ld[1]-C.z)*a:ld[1]+(bot[1]-ld[1])*c;B.cy=U.y*(1-b);B.yaw=t<.82?turn(C.yaw,Math.PI,a):Math.PI;}
    B.pitch=(B.pitch||0)*(1-Math.min(1,dt*4));if(t>=1){B.lv=C.up?1:0;B.cy=C.up?U.y:0;B.climb=null;flash(C.up?'The crew deck. The bunks run aft, the captain\'s quarters are through the door forward. F at the ladder climbs down.':'Back on the bridge.')}}}catch(err){console.error(err)}return r},'1450_cvupdeck');}
// the camera rides up with you; station labels upstairs stand at the upper deck's height
{const o=updateCamera;updateCamera=function(dt){const r=o.apply(this,arguments);try{const B=W&&W.cvBr,p=W&&W.player;if(B&&p&&B.cy){qRot(p.q,0,B.cy,0,_u);cam.x+=_u.x;cam.y+=_u.y;cam.z+=_u.z}}catch(e){}return r}}
{const o=cvBrOff;cvBrOff=function(){const r=o.apply(this,arguments);try{if(CVUP._ov&&W&&W.cvBr&&W.cvBr.cy)return[r[0],r[1]+W.cvBr.cy,r[2],r[3]]}catch(e){}return r}}
{const o=drawOverlay;drawOverlay=function(){CVUP._ov=1;try{return o.apply(this,arguments)}finally{CVUP._ov=0}}}
