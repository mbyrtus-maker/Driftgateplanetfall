//@src 16zzzzzzf_capbridge.js
// ============================================================ the capitals' bridges, each line's own (29 Nov 2026)
// The user, after the corvette's interiors: "do the bridge for all capitals in a similar fashion."
// One plan (BRIDGE.cons and BR_SOLID in 08_world never move: the consoles, the table, the dais and chair, the seats, the reactor,
// the hatch, the three boards on the aft bulkhead, the windows), five interiors in the corvette's finishes (cvBrSty's colours):
//   Halcyon   light, coved, hooped; ring lights, lens displays, teal lines
//   Varkesh   dark armour, wedge braces, a slit canopy behind a visor, caged amber lamps
//   Ostrova   a faceted vault, a lattice canopy under a pointed arch, hanging crystal lamps
//   Freehold  layered grey plate, rivets, rails, lockers, stencil bands in the faction's colour
//   Unbound   welded scrap, no two plates alike, salvaged monitors, bulbs on wires (a pirate capital, should one be boarded)
// and three classes: the carrier's flight-control bridge (deck board, deck-view monitors, traffic desks under the windows, the
// launch lights), the destroyer's gunnery bridge (director sight, range reticle in the canopy, battery board, ready racks, battle
// lamps), the escort's tight one (the aft panes plated over, a lowered overhead of ducts, the torpedo tube board).
// The room is 44 x 30 (x across, z forward to the canopy), the deckhead about 11; walls follow a cross-section (T.prof: x, y
// from the deck up the side and across the deckhead to the centreline) and the ribs follow the same line.
const CAPBR_Z=[-15,-10.75,-6.5,-1.75,3,7.75,12.5,15];   // bays along the side walls; bays 2 to 5 are the window panes
function capBrLine(F){if(!F)return'freehold';const t=F.tok;if(F.side==='pirate'||F.fac==='pirate'||(S&&S.unb&&t&&t.side==='player'))return'pirate';const f=fmFac(F.fac);return['halcyon','varkesh','ostrova'].includes(f)?f:'freehold'}
function capBrCls(F){const c=F&&F.tok&&F.tok.cls;return c==='carrier'||c==='escort'?c:'frigate'}
// a frame with a scale: f(x,y,z[,q[,[sx,sy,sz]]]) sets the builder there; f.sub() is a frame within it (cvFr's interface, so the
// corvette's chair and screen can be built at the capital's size)
function capFr(g,o,q,k){k=k||1;const f=(x,y,z,lq,sc)=>{qRot(q,x*k,y*k,z*k,_u);const Q=lq?qMul(q,lq,q0()):q;return sc?g.set(o[0]+_u.x,o[1]+_u.y,o[2]+_u.z,Q,k*sc[0],k*sc[1],k*sc[2]):g.set(o[0]+_u.x,o[1]+_u.y,o[2]+_u.z,Q,k)};
  f.sub=(x,y,z,lq,k2)=>{qRot(q,x*k,y*k,z*k,_u);return capFr(g,[o[0]+_u.x,o[1]+_u.y,o[2]+_u.z],lq?qMul(q,lq,q0()):q,k*(k2||1))};return f}
function capBrSty(line,cls,pal){const T=cvBrSty(line,pal),e=cls==='escort',W4=[1,1,1,1],E4=[0,1,1,1];T.cls=cls;T.H=11;T.sw={1:e?E4:W4,[-1]:e?E4:W4};T.sh=.3;
  if(line==='halcyon'){T.prof=[[21.2,0],[22,1.2],[22,2.5],[22,9.3],[21.6,10.4],[20.2,11],[7.2,11],[6.4,11.7],[0,11.7]];T.H=11.7;T.rib=[.3,.34];T.sh=.2;T.tabN=20}
  else if(line==='varkesh'){T.prof=[[20.5,0],[22,1.5],[22,2.5],[22,9.3],[20.3,11],[0,11]];T.rib=[.9,.7];T.slit=[4.3,7.5];T.sh=.42;T.tabN=8}
  else if(line==='ostrova'){T.prof=[[21.2,0],[22,2.5],[22,9.3],[17.5,11.2],[9,12.4],[0,12.9]];T.H=12.9;T.rib=[.24,.5];T.sh=.3;T.tabN=6}
  else if(line==='pirate'){T.prof=[[22,0],[22,2.5],[22,9.3],[22,11],[0,11]];T.rib=[.5,.36];T.sh=.36;T.tabN=8;T.sw={1:e?E4:W4,[-1]:e?[0,1,0,1]:[1,1,0,1]}}
  else{T.prof=[[22,0],[22,2.5],[22,9.3],[22,10.1],[21.1,11],[0,11]];T.rib=[.5,.44];T.tabN=12}
  if(e)T.rib=[T.rib[0]*1.25,T.rib[1]*1.5];return T}
function capBrMesh(F){const line=capBrLine(F),cls=capBrCls(F),pal=mdlPal(line==='freehold'?fmFac(F.fac):line),key='capbr_'+line+'_'+cls+'_'+(pal.c[5]||[]).map(x=>Math.round(x*99)).join('.');if(MESH[key])return MESH[key];
  const g=new GB(),T=capBrBuild(g,line,cls,pal),m=g.upload();m.sun=T.sun;m.amb=T.amb;return MESH[key]=m}
function capBrBuild(g,line,cls,pal){const T=capBrSty(line,cls,pal),L=line,H=T.H,rn=cvBrRng(4177+L.charCodeAt(0)*13+L.length*5),PF=T.prof,Z=CAPBR_Z;
  const v=(c,a)=>scaleC(c,1-(a||T.v)+rn()*(a||T.v)*2),pc=c=>T.mix?v(T.mix[rn()*T.mix.length|0],.08):v(c);
  const Qd=(a,b,c,d,col,em,ctr)=>{g.T=null;g.quad(a,b,c,d,col,em,ctr)},bx=(x,y,z,w,h,d,col,em,q)=>g.set(x,y,z,q).box(w,h,d,col,em);
  const top=(x,y,z,w,d,col,em)=>Qd([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],col,em,[x,-80,z]);
  const pipe=(x,y,z,r,len,col,em)=>g.set(x,y,z,cvRx(Math.PI/2)).cyl(r,r,len,6,col,em,false);
  const K={g,T,L,cls,H,rn,v,pc,Qd,bx,top,pipe,glow:[]};
  capBrDeck(K);capBrWalls(K);capBrFore(K);capBrAft(K);capBrLamps(K);capBrTable(K);
  for(const c of BRIDGE.cons)if(c.id!=='cmd'&&c.id!=='strat'&&c.id!=='hatch')capBrConsole(K,c);
  capBrSeats(K);capBrReactor(K);capBrLineX(K);capBrClsX(K);
  K.glow.push([0,2.6,2,T.GL,.2,7],[0,5.6,15,[.5,.6,.85],.22,9]);for(const c of BRIDGE.cons)if(c.face||c.id==='eng'||c.id==='comms')K.glow.push([c.x,3,c.z,hexRGB(c.col),.16,4.5]);
  capBrLight(g.d,T,K.glow);return T}
// ---- the deck: plates in the line's pattern, walkways, the dais and its step, contact shadows
function capBrDeck(K){const{g,T,L,rn,v,pc,bx,top,Qd}=K;bx(0,-.2,0,44,.4,30,T.DK);
  if(L==='ostrova'){for(let x=-22;x<22;x+=4)for(let z=-15;z<15;z+=3.75){const a=[x,.012,z],b=[x+4,.012,z],c=[x+4,.012,z+3.75],d=[x,.012,z+3.75],f=((x+22)/4+(z+15)/3.75)%2<1;g.T=null;
      if(f){g.tri(a,b,c,v(T.FL),0,[x,-80,z]);g.tri(a,c,d,v(scaleC(T.FL,.86)),0,[x,-80,z])}else{g.tri(a,b,d,v(scaleC(T.FL,.9)),0,[x,-80,z]);g.tri(b,c,d,v(scaleC(T.FL,1.06)),0,[x,-80,z])}}}
  else if(L==='freehold'){for(let z=-15,r=0;z<15;z+=2.5,r++)for(let x=-22-(r%2?2:0);x<22;x+=4){const a=Math.max(-22,x),b=Math.min(22,x+4);if(b-a<.2)continue;top((a+b)/2,.012,z+1.25,b-a-.07,2.43,v(T.FL))}}
  else for(let x=-22;x<22;x+=4)for(let z=-15;z<15;z+=3.75)top(x+2,.012,z+1.875,L==='halcyon'?3.96:3.92,L==='halcyon'?3.71:3.67,L==='pirate'?scaleC(pc(T.FL),.62):v(T.FL));
  // walkways: centre aisle to the canopy, the crew row, engineering and hatch bays, comms
  for(const[x,z,w,d]of[[0,6,5,14],[-9,9.6,13,4.4],[9,9.6,13,4.4],[-15,-8.5,9,7],[15,-10,8,7],[15,-1,6,5]]){top(x,.03,z,w,d,L==='pirate'?v(T.WK,.12):T.WK);
    if(L==='halcyon'){for(const s of[-1,1]){top(x+s*(w/2-.1),.04,z,.07,d-.3,T.GL,.6)}}
    else if(L==='ostrova'){for(let i=-w/2+1;i<w/2;i+=2)top(x+i,.04,z,.05,d-.5,scaleC(T.WK,.6))}
    else for(let i=-w/2+.6;i<w/2;i+=1.2)top(x+i,.04,z,.08,d-.4,scaleC(T.WK,.62))}
  if(L!=='halcyon')for(const s of[-1,1])top(2.55*s,.045,6,.08,14,L==='pirate'?T.AM:T.AC,.5);
  for(const[x,z,r]of BR_SOLID){g.T=null;const n=10,c=scaleC(T.DK,.75),R=r+.45;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;g.tri([x,.052,z],[x+Math.cos(a)*R,.052,z+Math.sin(a)*R],[x+Math.cos(b)*R,.052,z+Math.sin(b)*R],c,0,[x,-80,z])}}
  // the dais (x -5.5..5.5, z -9.75..-3.25, .56 up) and its step
  const DT=L==='pirate'?T.mix[3]:T.TR;bx(0,.28,-6.5,11,.56,6.5,DT);bx(0,.14,-2.9,6,.28,.9,DT);
  if(L==='halcyon'){bx(0,.58,-3.27,11,.04,.1,T.GL,.85);bx(0,.3,-2.47,6,.04,.08,T.GL,.7);for(const s of[-1,1])bx(5.5*s,.58,-6.5,.1,.04,6.5,T.GL,.6);g.set(0,.575,-6.2).torus(2.6,.05,32,3,T.GL,.8);top(0,.571,-6.5,10.6,6.1,T.FL)}
  else if(L==='varkesh'){for(const s of[-1,1])bx(5.62*s,.24,-6.5,.5,.7,6.5,T.RB,0,cvRz(-s*.6));bx(0,.24,-9.87,11,.7,.5,T.RB,0,cvRx(-.6));for(let i=0;i<28;i++)top(-5.4+i*.4,.575,-3.5,.22,.42,i%2?[.07,.07,.07]:T.AM,i%2?0:.45);for(let i=0;i<15;i++)top(-2.8+i*.4,.295,-2.66,.22,.36,i%2?[.07,.07,.07]:T.AM,i%2?0:.45);top(0,.571,-6.8,10.4,5.6,T.WK)}
  else if(L==='ostrova'){top(0,.571,-6.5,10.6,6.1,T.WK);for(const s of[-1,1])for(let i=0;i<3;i++){g.T=null;const x0=s*(1.6+i*1.7),zc=-6.5;g.quad([x0,.585,zc-2.6+i*.5],[x0+s*.12,.585,zc-2.6+i*.5],[x0+s*1.3,.585,zc],[x0+s*1.18,.585,zc],T.GL,.7,[0,-80,0]);g.quad([x0+s*1.18,.585,zc],[x0+s*1.3,.585,zc],[x0+s*.12,.585,zc+2.6-i*.5],[x0,.585,zc+2.6-i*.5],T.GL,.7,[0,-80,0])}bx(0,.58,-3.27,11,.04,.1,T.CR,.8);bx(0,.3,-2.47,6,.04,.08,T.CR,.7)}
  else if(L==='pirate'){for(let i=0;i<4;i++)for(let j=0;j<2;j++)top(-4.1+i*2.75,.571,-8.1+j*3.2,2.6+rn()*.1,3.05,scaleC(pc(T.FL),.75));top(0,.585,-5.6,6.4,3.6,[.34,.12,.1]);top(0,.59,-5.6,5.6,2.9,[.42,.17,.12]);for(const s of[-1,1])top(s*2.5,.594,-5.6,.12,2.9,[.6,.5,.3]);bx(0,.58,-3.27,11,.04,.1,T.AM,.6)}
  else{top(0,.571,-6.5,10.6,6.1,T.WK);for(let x=-5;x<=5;x+=.5)top(x,.58,-6.5,.08,5.9,scaleC(T.WK,.62));bx(0,.58,-3.27,11,.04,.1,T.AC,.75);bx(0,.3,-2.47,6,.04,.08,T.AC,.6);for(const s of[-1,1]){bx(5.5*s,.58,-6.5,.1,.04,6.5,T.AC,.5);for(let z=-9.4;z<-3.3;z+=.7)bx(5.52*s,.4,z,.03,.08,.08,T.MT)}}}
// ---- the side walls and deckhead on the cross-section, the window panes, the ribs
function capBrWalls(K){const{g,T,L,cls,rn,v,pc,bx,Qd}=K,PF=T.prof,Z=CAPBR_Z,o=L==='ostrova';
  for(let i=0;i<Z.length-1;i++){const za=Z[i],zb=Z[i+1],zm=(za+zb)/2;for(const s of[1,-1]){const open=i>=2&&i<=5&&T.sw[s][i-2];
    for(let j=0;j<PF.length-1;j++){const[x0,y0]=PF[j],[x1,y1]=PF[j+1],dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy),win=y0===2.5&&y1===9.3,ctr=[s*((x0+x1)/2+dy/l*90),(y0+y1)/2-dx/l*90,zm];
      if(win&&open){if(T.slit)for(const[a,b]of[[2.5,T.slit[0]],[T.slit[1],9.3]])Qd([s*22,a,za],[s*22,a,zb],[s*22,b,zb],[s*22,b,za],pc(T.PN),0,ctr);continue}
      const flat=Math.abs(dy)<Math.abs(dx)*.6,col=y1<=2.5?T.LO:win?T.PN:flat?T.CE:T.UP,n=flat?Math.max(1,Math.round(l/5)):1;
      for(let k=0;k<n;k++){const xa=x0+dx*k/n,ya=y0+dy*k/n,xb=x0+dx*(k+1)/n,yb=y0+dy*(k+1)/n;Qd([s*xa,ya,za],[s*xa,ya,zb],[s*xb,yb,zb],[s*xb,yb,za],L==='pirate'&&!flat?pc(col):v(col),0,ctr)}}
    // panels: the lower band everywhere, the middle band where there's no pane
    if(L!=='pirate')bx(s*(22-.03),1.4,zm,.06,1.7,zb-za-.3,v(scaleC(T.LO,1.07)));
    if(!open&&!(i>=2&&i<=5&&T.slit)){if(L==='freehold'){bx(s*(22-.05),5.9,zm,.1,6.2,zb-za-.5,v(scaleC(T.PN,.9)));for(const y of[3.1,8.7])for(let z=za+.6;z<zb-.4;z+=.8)bx(s*21.88,y,z,.04,.1,.1,T.MT)}
      else if(L==='pirate'){for(let k=0;k<3;k++)bx(s*(22-.04),3.6+k*2.2,zm+(rn()-.5)*.6,.08,2+rn()*.5,zb-za-.3-rn()*.8,pc(T.PN),0,cvRx((rn()-.5)*.06))}
      else if(o){g.T=null;const a=[s*21.94,2.8,za+.2],b=[s*21.94,2.8,zb-.2],c=[s*21.94,9,zb-.2],d=[s*21.94,9,za+.2],m=[s*21.6,5.9,zm],ct=[s*90,5.9,zm];for(const[p,q,sh]of[[a,b,.88],[b,c,1.08],[c,d,1.16],[d,a,.96]])g.tri(p,q,m,scaleC(T.PN,sh),0,ct)}
      else bx(s*(22-.04),5.9,zm,.08,6.3,zb-za-.4,v(scaleC(T.PN,L==='varkesh'?.92:1.03)))}
    if(i>=2&&i<=5&&T.slit&&T.sw[s][i-2]){bx(s*21.9,3.4,zm,.2,1.5,zb-za-.3,v(T.RB));bx(s*21.9,8.4,zm,.2,1.5,zb-za-.3,v(T.RB));for(const y of[T.slit[0]-.1,T.slit[1]+.1])bx(s*21.8,y,zm,.5,.22,zb-za,T.TR)}}}
  // window frames: sill and header over the open run, an accent line on the sill
  for(const s of[1,-1]){let a=-1,b=-1;for(let i=0;i<4;i++)if(T.sw[s][i]){if(a<0)a=i;b=i}if(a<0)continue;
    for(let i=0;i<4;i++){if(!T.sw[s][i])continue;const za=Z[i+2],zb=Z[i+3],zm=(za+zb)/2,d=zb-za;
      if(!T.slit){bx(s*21.65,2.45,zm,.9,.3,d,T.TR);bx(s*21.65,9.3,zm,.9,.3,d,T.TR);bx(s*21.25,2.62,zm,.08,.05,d-.2,L==='pirate'?T.AM:T.GL,.6)}
      if(o){const zz=d,hh=6.5,a2=Math.atan2(zz,hh);bx(s*21.8,5.9,zm,.2,Math.hypot(zz,hh),.22,T.RB,0,cvRx(i%2?a2:-a2))}
      if(L==='freehold'){bx(s*21.8,7.6,zm,.3,.22,d,T.TR);bx(s*21.8,5.05,zm,.18,4.9,.16,T.TR)}
}}
  // ribs: hoops on the cross-section at every bay seam
  const hoop=(z,t,d,col,j0)=>{for(let j=j0||0;j<PF.length-1;j++){const[x0,y0]=PF[j],[x1,y1]=PF[j+1],dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy),a=Math.atan2(dy,dx),cx=(x0+x1)/2-dy/l*d/2,cy=(y0+y1)/2+dx/l*d/2;
    for(const s of[1,-1])g.set(s*cx,cy,z,cvRz(s*a)).box(l+d*.7,d,t,col)}};
  for(let i=1;i<Z.length-1;i++){const z=Z[i],w=L==='pirate'?1+(rn()-.5)*.5:1;hoop(z,T.rib[0]*w,T.rib[1],L==='pirate'?pc(T.RB):T.RB);
    if(L==='halcyon')for(const s of[-1,1])bx(s*(22-T.rib[1]-.02),5.9,z,.03,6.4,.1,T.GL,.85);
    if(L==='varkesh')for(const s of[-1,1]){bx(s*21.1,.75,z,1.9,.4,T.rib[0]+.1,T.RB,0,cvRz(s*.8));bx(s*20.6,9.9,z,2.6,.5,T.rib[0]+.1,T.RB,0,cvRz(-s*.75));for(const y of[3,5,7,8.8])bx(s*(22-T.rib[1]-.03),y,z,.06,.18,T.rib[0]*.55,T.MT)}
    if(o)for(const s of[-1,1]){g.set(s*21.3,9.6,z).cyl(.2,0,1.3,4,T.CR,.85);g.set(s*21.3,8.7,z).cyl(0,.2,.5,4,T.CR,.85)}
    if(L==='freehold')for(const s of[-1,1])for(const y of[.8,3.4,6.6,9.6])bx(s*(22-T.rib[1]-.02),y,z,.05,.12,T.rib[0]*.6,T.MT)}
  if(L!=='halcyon'){hoop(-14.9,T.rib[0],T.rib[1]*.6,T.RB);hoop(14.9,T.rib[0],T.rib[1]*.6,T.RB)}}
// ---- the forward bulkhead and the canopy (the opening is x -18..18, y 1.6..9.6)
function capBrFore(K){const{g,T,L,cls,rn,v,pc,bx}=K,TR=T.TR;
  bx(0,.8,15.2,44,1.6,.4,T.LO);bx(0,11.6,15.2,44,4,.4,T.UP);for(const s of[-1,1])bx(20*s,5.6,15.2,4,8,.4,T.PN);
  bx(0,1.6,14.75,36.6,.35,.9,TR);bx(0,9.6,14.75,36.6,.35,.9,TR);for(const s of[-1,1])bx(18.1*s,5.6,14.8,.7,8.4,.9,TR);
  if(L==='halcyon'){for(const s of[-1,1]){bx(6*s,5.6,14.9,.26,8,.4,T.RB);for(const[y,a]of[[8.75,1],[2.45,-1]])bx(17*s,y,14.85,3.4,.5,.5,T.RB,0,cvRz(-s*a*.78))}
    if(cls!=='frigate')g.set(0,5.6,14.9,cvRx(Math.PI/2)).torus(1.7,.025,36,3,T.GL,.9);g.set(0,5.6,14.9,cvRx(Math.PI/2)).torus(2.1,.014,36,3,scaleC(T.GL,.7),.8);for(let i=0;i<4;i++)bx(Math.cos(i*Math.PI/2)*1.9,5.6+Math.sin(i*Math.PI/2)*1.9,14.9,i%2?.04:.4,i%2?.4:.04,.03,T.GL,.95);
    bx(0,10.05,14.7,30,.12,.12,T.LT,.9);return}
  if(L==='varkesh'){bx(0,2.35,14.7,36.4,1.5,.5,T.RB,0,cvRx(.22));for(let i=0;i<3;i++)bx(0,9.25-i*.62,14.55-i*.32,36.4,.2,1.1,T.RB,0,cvRx(-.55));bx(0,8.4,14.95,36.4,2.4,.3,T.UP);
    for(const x of[-12,-6,6,12])bx(x,5.4,14.8,.9,5.4,.7,T.RB);for(const s of[-1,1])bx(17.3*s,5.4,14.6,1.6,6,.8,T.RB,0,cvRy(-s*.5));
    for(const x of[-12,-6,6,12])for(const y of[3.6,5.4,7])bx(x,y,14.42,.3,.14,.08,T.MT);bx(0,3.15,14.45,36,.07,.06,T.AM,.7);return}
  if(L==='ostrova'){const a=Math.atan2(2.5,18),l=Math.hypot(2.5,18);for(const s of[-1,1])bx(9*s+s*Math.sin(a)*1.2,8.65+Math.cos(a)*1.2,14.85,l+.6,2.4,.4,T.UP,0,cvRz(-s*a));for(const s of[-1,1])bx(9*s,8.6,14.7,l,.3,.6,T.RB,0,cvRz(-s*a));
    for(let i=0;i<8;i++){const x=-15.75+i*4.5,lean=i%2?.48:-.48,top=9.9-2.5*Math.abs(x)/18,h=(top-1.6)/Math.cos(lean);bx(x,1.6+(top-1.6)/2,14.86,.2,h,.26,T.RB,0,cvRz(lean))}
    g.set(0,9.2,14.6).cyl(.4,0,1.4,4,T.CR,.9);g.set(0,10.3,14.6).cyl(0,.4,.8,4,T.CR,.9);return}
  if(L==='pirate'){for(const[x,w,ln]of[[-11.5,.6,.04],[-4,.4,-.03],[5.5,.7,.05],[12,.5,-.02]])bx(x,5.6,14.85,w,8.3,.5,pc(T.RB),0,cvRz(ln));
    for(const[y,h,c,ln]of[[2.9,2.8,0,.02],[7.9,3.5,2,-.015]])bx(15.1,y,14.8,6.3,h,.2,T.mix[c],0,cvRz(ln));bx(15.6,5.2,14.72,3,1,.14,T.mix[5],0,cvRz(.12));for(const[px,py]of[[12.6,1.9],[17.6,1.9],[12.6,4],[17.6,4],[12.6,6.5],[17.6,6.5],[12.6,9.2],[17.6,9.2]])bx(px,py,14.68,.18,.18,.08,T.MT);
    bx(-7.75,5.6,14.9,.1,9.4,.06,[.62,.6,.52],0,cvRz(.72));bx(-7.2,6.2,14.9,.1,4,.06,[.62,.6,.52],0,cvRz(-.6));bx(0,9.95,14.6,26,.3,.3,T.mix[0]);return}
  for(const x of[-12,-6,6,12])bx(x,5.6,14.85,.5,8.2,.6,TR);bx(0,7.7,14.88,36,.24,.4,TR);bx(0,7.7,14.66,35.6,.06,.04,T.MT);
  for(const x of[-18,-12,-6,0,6,12])for(const[dx,y]of[[.6,2.05],[5.4,2.05],[.6,9.2],[5.4,9.2]])bx(x+dx,y,14.5,.12,.12,.08,T.MT);
  for(let i=0;i<9;i++)bx(-3.2+i*.8,1.15,14.98,.5,.36,.04,i%4===0?T.DK:T.AC,i%4===0?0:.5);bx(0,10.1,14.9,36,.5,.2,T.MD)}
// ---- the aft bulkhead: the three status boards (the overlay writes on them at x -9, 0, 9, y 7), lockers, the hatch at x 15
function capBrAft(K){const{g,T,L,cls,rn,v,pc,bx,top}=K,cs=[T.GL,T.AM,T.GL];
  bx(0,6.7,-15.2,44,13.8,.4,T.LO);
  for(let x=-22;x<22;x+=4){if(L==='pirate'){bx(x+2,5.5,-14.97,3.9,8+rn(),.06,pc(T.PN),0,cvRz((rn()-.5)*.03));continue}bx(x+2,1.5,-14.97,3.9,2.9,.06,v(T.LO));bx(x+2,6.2,-14.97,3.9,6.2,.06,v(T.PN));bx(x+2,9.95,-14.97,3.9,1.2,.06,v(T.UP))}
  if(L!=='pirate'){bx(0,3.05,-14.9,44,.1,.1,T.AC,.5);bx(0,9.3,-14.9,44,.1,.1,T.TR)}
  [-9,0,9].forEach((x,i)=>{const c=cs[i],f=capFr(g,[x,6.6,-14.75],cvRy(0));
    if(L==='halcyon'){f(0,0,0).box(4,4.2,.25,T.RB);for(const s of[-1,1]){f(s*2,0,0,cvRx(Math.PI/2)).cyl(2.1,2.1,.25,12,T.RB);f(s*2,0,.13,cvRx(Math.PI/2)).cyl(1.8,1.8,.05,12,mixC(T.SC,c,.1),.35)}f(0,0,.15).box(4,3.6,.05,mixC(T.SC,c,.1),.35);f(0,1.72,.19).box(4.4,.1,.05,c,.9);f(2.9,0,.2,cvRx(Math.PI/2)).torus(.6,.03,12,3,c,.9)}
    else if(L==='ostrova'){f(0,0,0,cvRx(Math.PI/2),[1.9,1,1]).cyl(2.4,2.4,.25,6,T.TR);f(0,0,.14,cvRx(Math.PI/2),[1.9,1,1]).cyl(2.1,2.1,.05,6,mixC(T.SC,c,.12),.35);f(0,1.7,.19).box(4.2,.1,.05,c,.9);for(const s of[-1,1])f(s*4.9,0,.1).cyl(.22,0,1.6,4,T.CR,.85)}
    else if(L==='pirate'){const w=[6.4,7.4,5.6][i],h=[3.8,4.3,3.4][i],q=cvRz([.03,-.02,.05][i]);f(0,0,.3,q).box(w+.5,h+.5,1.1,T.mix[[0,3,1][i]]);f(0,0,.87,q).box(w,h,.05,mixC(T.SC,c,.14),.4);f(0,h/2-.3,.9,q).box(w-.4,.12,.05,c,.9);f(w/2-.3,-h/2-.5,.6).box(.3,.5,.3,T.MT);f(-w/2+.5,-h/2-.5,.6).box(.3,.5,.3,T.MT)}
    else{f(0,0,0).box(7.6,4.2,.25,T.TR);f(0,0,.15).box(7,3.6,.05,mixC(T.SC,c,.08),.35);f(0,1.7,.19).box(7,.12,.05,c,.9);
      if(L==='varkesh'){for(const sx of[-1,1])for(const sy of[-1,1])f(sx*3.6,sy*1.9,.1,cvRz(sx*sy*.78)).box(1.3,.5,.34,T.RB);f(0,2.4,.3,cvRx(.5)).box(7.8,.2,.9,T.RB)}
      else for(const sx of[-1,1]){f(sx*3.95,0,.2).box(.12,4.4,.12,T.MT);for(const y of[-1.6,0,1.6])f(sx*3.6,y,.14).box(.1,.1,.06,T.MT)}}
    for(let k=0;k<3;k++)f(-2.6+k*.5,-1.6,.19).box(.3,.3,.03,[T.GR,T.AM,T.GL][k],.8)});
  // lockers under the boards
  for(let x=-12.5;x<=9;x+=2.5){if(Math.abs(x)<5.6)continue;
    if(L==='pirate'){const h=1.4+rn()*1.6;bx(x,h/2,-14.5,2.1+rn()*.3,h,.9,pc(T.MD),0,cvRy((rn()-.5)*.12));for(const y of[.4,h-.3])bx(x,y,-14.03,2.2,.08,.03,T.DK);continue}
    if(L==='halcyon'){g.set(x,1.3,-14.55,null,1.15,1,.4).cyl(1,1,2.6,10,T.PN);bx(x,2.63,-14.55,2.3,.06,.84,T.RB);bx(x+.6,2.2,-14.13,.3,.06,.03,T.GL,.85);continue}
    if(L==='ostrova'){g.set(x,1.3,-14.6,cvRy(Math.PI/4),1,1,.6).cyl(1.55,1.2,2.6,4,T.MD);g.set(x,2.9,-14.6,cvRy(Math.PI/4)).cyl(.3,0,.8,4,T.CR,.8);continue}
    bx(x,1.4,-14.55,2.35,2.8,.8,T.MD);bx(x,1.4,-14.13,2.1,2.55,.04,scaleC(T.MD,1.12));bx(x,1.4,-14.1,.04,2.5,.03,T.DK);bx(x+.7,2.4,-14.1,.25,.08,.03,[T.GR,T.AM,T.GL][Math.round(x/2.5+6)%3],.85);
    if(L==='varkesh'){bx(x,2.86,-14.5,2.5,.16,1,T.RB);bx(x,.9,-14.09,1.4,.14,.03,T.AM,.55)}else{bx(x,2.1,-14.09,1.5,.3,.03,T.AC,.45);bx(x-.6,1.2,-14.05,.06,.5,.08,T.MT)}}
  // the hatch: a door in the line's frame, a lit header, the threshold
  const hx=15,dc=L==='pirate'?T.mix[1]:scaleC(T.MD,.82);
  if(L==='ostrova'){bx(hx,3.2,-14.8,5.6,6.4,.5,T.TR);g.T=null;for(const[w,zf,c]of[[2.8,-14.55,T.TR],[2.1,-14.47,dc]]){const y0=c===dc?6.3:6.4,ht=c===dc?2.3:3.1;g.tri([hx-w,y0,zf],[hx+w,y0,zf],[hx,y0+ht,zf],c,0,[hx,7,-40])}
    bx(hx,3.25,-14.52,4.2,6.3,.1,dc);bx(hx,3.6,-14.45,.06,7,.05,T.DK);for(const s of[-1,1])bx(hx+s*1.08,7.42,-14.44,3.1,.1,.05,T.CR,.85,cvRz(-s*.83));g.set(hx,9.9,-14.5).cyl(.25,0,1,4,T.CR,.9)}
  else if(L==='halcyon'){bx(hx,3.1,-14.8,5.6,6.2,.5,T.RB);g.set(hx,6.2,-14.8,cvRx(Math.PI/2)).cyl(2.8,2.8,.5,16,T.RB);bx(hx,3.1,-14.52,4.2,6.2,.1,dc);g.set(hx,6.2,-14.52,cvRx(Math.PI/2)).cyl(2.1,2.1,.1,16,dc);bx(hx,4,-14.45,.06,8.2,.05,T.DK);
    g.set(hx,6.2,-14.44,cvRx(Math.PI/2)).torus(2.1,.05,20,3,T.GL,.85);g.set(hx,4.2,-14.44,cvRx(Math.PI/2)).torus(.8,.04,14,3,T.GL,.85)}
  else{bx(hx,4,-14.8,5.6,8.4,.5,L==='varkesh'?T.RB:T.TR);bx(hx,4,-14.52,4.2,7.2,.1,dc);bx(hx,4,-14.45,.06,7,.05,T.DK);
    if(L==='varkesh'){for(let i=0;i<4;i++)for(const s of[-1,1])bx(hx+s*1.02,2+i*1.5,-14.44,2.2,.26,.06,i%2?T.AM:[.08,.08,.08],i%2?.45:0,cvRz(s*.5));bx(hx,8.2,-14.45,4,.3,.1,T.AM,.85);for(const s of[-1,1])bx(hx+s*2.8,4,-14.5,.5,8.2,.3,T.RB)}
    else if(L==='pirate'){bx(hx+.9,5.4,-14.44,1.7,1.9,.06,T.mix[0],0,cvRz(.08));g.set(hx-.9,4,-14.4,cvRx(Math.PI/2)).torus(.6,.07,12,4,T.MT);for(let i=0;i<3;i++)bx(hx-.9,4,-14.4,1.2,.07,.07,T.MT,0,cvRz(i*Math.PI/3));bx(hx,8.2,-14.45,3.2,.3,.1,T.AM,.8)}
    else{for(const y of[2,6])bx(hx,y,-14.45,4,.06,.05,T.DK);bx(hx,8.2,-14.45,4,.3,.1,[.93,.89,.8],.85);g.set(hx+1.2,4,-14.4,cvRx(Math.PI/2)).torus(.5,.06,12,4,T.MT);for(const s of[-1,1])bx(hx+s*2.8,4,-14.5,.3,8,.08,T.AC,.5);for(const y of[.6,2.6,4.6,6.6])for(const s of[-1,1])bx(hx+s*2.45,y,-14.5,.14,.14,.1,T.MT)}}
  if(L==='halcyon'||L==='ostrova')top(hx,.05,-13.6,4.4,.14,L==='ostrova'?T.CR:T.GL,.8);else for(let i=0;i<7;i++)top(12.6+i*.8,.05,-13.7,.45,1,i%2?[.08,.08,.08]:T.AM,i%2?0:.5)}
// ---- the lamps (and where their light pools on the deck)
function capBrLamps(K){const{g,T,L,cls,rn,bx,pipe,glow,H}=K,e=cls==='escort',W=[1,.96,.88];
  if(L==='halcyon'){g.set(0,H-.1,2).torus(4.6,.2,28,3,T.RB);g.set(0,H-.26,2).torus(4.6,.1,28,3,T.LT,1);
    for(const[x,z,r]of[[0,-6.2,2.6],[10,9.6,2],[-10,9.6,2],[15,-2,1.8],[-15,-8,1.8],[15,-10.5,1.6]]){g.set(x,10.86,z).torus(r,.1,16,3,T.LT,1);glow.push([x,1,z,T.LT,.16,5])}
    for(const s of[-1,1])for(const z of[-11.25,-3.75,3.75,11.25]){g.set(s*19,10.95,z).cyl(.5,.6,.1,8,T.RB,0,false);g.set(s*19,10.88,z).cyl(.4,.4,.03,8,T.LT,.95)}glow.push([0,1,2,T.LT,.22,8]);return}
  if(L==='varkesh'){for(const s of[-1,1])for(const z of[-10,-2,6,12.8]){bx(s*11,10.75,z,1.4,.4,3.6,T.RB);bx(s*11,10.5,z,.8,.08,3,T.LT,.95);for(let i=-3;i<=3;i++)bx(s*11,10.44,z+i*.5,1,.08,.08,T.DK);glow.push([s*11,1,z,T.LT,.3,6])}
    for(const[x,z]of[[0,-9.5],[-18,2],[18,2],[0,13]]){bx(x,10.6,z,.4,.4,.4,T.DK);g.set(x,10.3,z).cyl(.26,.2,.3,8,T.RD,.9);glow.push([x,8,z,T.RD,.2,5])}
    for(const s of[-1,1]){bx(s*4.2,10.6,0,.9,.8,29.6,T.RB);bx(s*17,10.3,0,.7,.5,29.6,T.RB)}glow.push([0,1,2,T.LT,.14,7]);return}
  if(L==='ostrova'){for(const[z,r]of[[-11,.5],[-5,.6],[2,.9],[8,.6],[13,.5]]){g.set(0,12.6,z,cvRy(.5)).cyl(r*.6,r*1.1,.5,6,T.TR);g.set(0,12.35-r*1.3,z,cvRy(.5)).cyl(0,r,r*2.6,6,T.LT,.95);glow.push([0,2,z,T.LT,z===2?.26:.16,z===2?8:6])}
    for(const s of[-1,1])for(const z of[-12.6,-8.6,-4,.6,5.4,10]){g.set(s*13.2,11.6,z,cvRy(.5)).cyl(.3,.5,.3,6,T.TR);g.set(s*13.2,10.85,z,cvRy(.5)).cyl(0,.38,1.2,6,T.LT,.95);glow.push([s*13,1,z,T.LT,.13,5])}
    for(const s of[-1,1])for(const z of[-8,4])g.set(s*6,11.9,z).cyl(0,.26,.9,5,T.CR,.9);return}
  if(L==='pirate'){for(const[x,z,c,d]of[[-9,-9,T.LT,2.2],[8,-6,T.LT,1.6],[-12,3,[1,.7,.4],2.6],[11,5,T.LT,1.9],[0,10.5,T.LT,2.4],[-3,-1,[.9,1,.8],1.5],[16,-11,T.LT,2.8],[-16,-6,[1,.75,.45],2]]){bx(x,11-d/2,z,.06,d,.06,T.DK);g.set(x,10.8-d,z).sphere(.3,5,8,c,1);g.set(x,11.05-d,z).cyl(.36,.14,.2,7,T.TR);glow.push([x,6-d,z,c,.3,7])}
    bx(9,10.75,-1,1,.3,5,T.TR);bx(9,10.56,-1,.6,.08,4.4,T.LT,.9);glow.push([9,1,-1,T.LT,.16,5]);
    for(let i=0;i<14;i++){const z=-13.5+i*2,sag=.3+rn()*.5;bx(-14,10.7-sag/2,z+1,.1,.1,2.1,[.1,.1,.1],0,cvRx((i%2?1:-1)*sag/2))}
    for(const s of[-1,1])pipe(s*18.5,10.5,0,.3,29.6,s>0?[.42,.24,.15]:T.MT);pipe(5,10.7,2,.2,25,[.3,.36,.34]);return}
  for(const s of[-1,1]){bx(12*s,10.6,0,1.2,.8,29.6,T.TR);bx(12*s,10.18,0,.5,.05,28.5,T.LT,.9);bx(20*s,10.5,0,.35,.05,27,T.LT,.8);for(const z of[-10,-2,6])glow.push([12*s,1,z,W,.17,6])}
  for(let i=0;i<24;i++){const a=i/24*TAU;g.set(Math.sin(a)*4.4,10.6,2+Math.cos(a)*4.4,cvRy(a)).box(1.2,.1,.3,mixC(T.LT,T.GL,.3),.9)}g.set(0,10.75,2).cyl(4.9,4.9,.25,12,T.TR,0,false);glow.push([0,1,2,W,.24,8]);
  bx(-5,10.8,-.4,1.6,.1,29,T.MT);for(let i=0;i<3;i++)pipe(-5.5+i*.5,10.66,-.4,.14,29,[[.1,.1,.1],[.5,.36,.22],[.15,.2,.3]][i]);for(let z=-13;z<14;z+=3.4)bx(-5,10.7,z,2,.3,.16,T.TR)}
// ---- the holo table at (0, 2): the top stays at y 2 and the overlay's rings float over it
function capBrTable(K){const{g,T,L,rn,bx}=K,x=0,z=2,n=T.tabN,q=cvRy(Math.PI/n),k=n<=6?1.07:n<=8?1.04:1,G=T.GL,ns=n>=16?24:n;
  if(L==='pirate'){g.set(x,.75,z,q).cyl(2.9,2.9,1.5,8,T.mix[2]);for(const y of[.25,1.25])g.set(x,y,z,q).torus(2.95,.09,8,3,T.MT);g.set(x,1.7,z,q).cyl(3.7,3.7,.4,8,T.mix[3]);g.set(x,1.93,z,q).cyl(3.3,3.3,.08,8,mixC(T.SC,G,.14),.3);g.set(x,1.98,z,q).torus(3.5,.08,8,3,T.AM,.8);
    g.set(x,2.2,z).cyl(.7,.9,.4,7,T.mix[0]);g.set(x,2.42,z).cyl(.4,.4,.06,7,[.9,.95,.8],.95);for(let i=0;i<4;i++){const a=i/4*TAU+.4;bx(x+Math.cos(a)*1.1,2.25,z+Math.sin(a)*1.1,.09,.6,.09,T.MT,0,cvRz(Math.cos(a)*.5))}
    bx(x+2.4,2.3,z-1.6,1.4,.9,1,T.mix[1],0,cvRy(-.7));g.set(x+2.02,2.3,z-1.28,cvRy(-.7)).box(1.1,.7,.04,mixC(T.SC,T.GR,.5),.55);g.set(x-2.5,2.1,z+1.5).cyl(.22,.18,.36,7,[.7,.7,.66]);return}
  g.set(x,.75,z,q).cyl(2.3*k,2.9*k,1.5,n,L==='halcyon'?T.PN:T.TR);g.set(x,1.55,z,q).cyl(3.6*k,3.75*k,.35,n,T.DK);g.set(x,1.85,z,q).cyl(3.7*k,3.5*k,.3,n,L==='halcyon'?T.RB:T.MT);
  g.set(x,2.02,z,q).cyl(3.25*k,3.25*k,.06,n,mixC(T.SC,G,.14),.32);g.set(x,2.06,z,q).torus(3.42*k,.07,ns,4,G,.9);
  for(const R of[1.05,2.1])g.set(x,2.07,z,q).torus(R*k,.03,R>1.5?ns:Math.min(ns,24),3,G,.8);
  for(let i=0;i<(n===6?3:4);i++)g.set(x,2.07,z,cvRy(i*Math.PI/(n===6?3:4))).box(6.2,.012,.05,scaleC(G,.7),.6);
  g.set(x,2.12,z).cyl(.35,.45,.1,12,T.MT);g.set(x,2.18,z).cyl(.22,.22,.05,12,[.85,.95,1],.9);
  for(let i=0;i<Math.min(ns,12);i++){const a=(i+.5)/Math.min(ns,12)*TAU;g.set(x+Math.sin(a)*3.6*k,1.99,z+Math.cos(a)*3.6*k).box(.14,.08,.14,i%3?T.AC:T.AM,.6)}
  if(L==='halcyon')g.set(x,.1,z).torus(3.1,.07,20,3,G,.8);
  if(L==='varkesh')for(let i=0;i<8;i++){const a=i/8*TAU;g.set(x+Math.sin(a)*3.25,1,z+Math.cos(a)*3.25,cvRy(a)).box(.9,2,.5,T.RB)}
  if(L==='ostrova')for(let i=0;i<6;i++){const a=(i+.5)/6*TAU;g.set(x+Math.sin(a)*3.35,2.5,z+Math.cos(a)*3.35).cyl(.14,0,.9,4,T.CR,.85)}
  if(L==='freehold'){g.set(x,2.5,z).torus(3.85,.05,24,3,T.MT);for(let i=0;i<12;i++){const a=i/12*TAU;g.set(x+Math.sin(a)*3.85,2.2,z+Math.cos(a)*3.85).box(.08,.6,.08,T.MT)}}}
// ---- a station console at c (plinth, body, sloped desk with keys, the screen at y 3.35 where the overlay writes)
const CBS_FWD={k:.62,y:2.95};
function capBrConsole(K,c){const{g,T,L,rn}=K,col=hexRGB(c.col),q=c.face?qLook(c.face[0],0,c.face[1],0,1,0,q0()):qLook(-c.x,0,-c.z+2,0,1,0,q0()),f=capFr(g,[c.x,0,c.z],q);
  if(L==='halcyon'){f(0,.15,0,null,[1.9,1,.7]).cyl(1,1,.3,12,T.DK);f(0,1.15,-.15,null,[2.1,1,.66]).cyl(1,.86,1.7,12,T.PN);f(0,1.02,.5,cvRx(Math.PI/2)).torus(.5,.03,12,3,T.GL,.85)}
  else if(L==='ostrova'){f(0,.15,0).box(3.4,.3,1.3,T.DK);f(0,1.15,-.15,cvRy(Math.PI/6),[2.1,1,.7]).cyl(1.05,.8,1.7,6,T.MD);f(0,1.1,.47,cvRy(Math.PI/4)).cyl(.3,0,.9,4,T.CR,.7)}
  else if(L==='pirate'){f(0,.15,0).box(3.6,.3,1.4,T.DK);f(-.9,1.15,-.15,cvRy(.06)).box(2.2,1.7,1.3,T.mix[(c.x+30|0)%6]);f(1.2,1.1,-.12,cvRy(-.08)).box(1.9,1.6,1.25,T.mix[(c.x+33|0)%6]);for(const y of[.6,1.7])f(0,y,.52).box(4.1,.08,.04,T.DK)}
  else{f(0,.15,0).box(3.4,.3,1.3,T.DK);f(0,1.15,-.15).box(4.2,1.7,1.3,T.MD);f(0,.55,.52).box(3.8,.5,.06,T.DK);
    if(L==='varkesh'){for(const s of[-1,1])f(2.25*s,1.3,-.1).box(.4,2.6,1.6,T.RB);f(0,1.3,.52).box(2.4,.14,.04,T.AM,.55)}
    else{f(0,1.5,.56).box(3.6,.07,.07,T.MT);for(const s of[-1,1])f(1.8*s,1.5,.52).box(.07,.07,.12,T.MT);f(0,1.05,.515).box(1.6,.3,.03,T.AC,.45)}}
  for(const s of[-1,1])f(2.12*s,2.45,-.25).box(.16,2.4,1.25,L==='halcyon'?T.RB:T.TR);
  const d=f.sub(0,2.05,.3,cvRx(.3));d(0,0,0).box(4.3,.18,1.5,T.TR);d(0,.1,-.05).box(3.9,.03,1.1,T.SC,.15);
  for(let r=0;r<2;r++)for(let k=0;k<7;k++){const h=r===0&&k%3===0,a=k%5===2;d(-1.59+k*.53,.13,-.3+r*.42).box(.38,.03,.28,h?col:a?T.AM:[.32,.36,.42],h?.9:a?.7:.25)}
  d(0,.1,.7).box(4.26,.05,.06,col,.8);
  // (user, 29 Nov 2026) the forward consoles under the windows (helm, weapons or hangar) carry a lower, shorter screen: its top
  // sits half a metre under a standing eye (4.2 m), so the view out of the bow windows stays clear
  const sk=c.face?CBS_FWD.k:1,s=f.sub(0,c.face?CBS_FWD.y:3.35,-.5,cvRx(-.2));s(0,0,0).box(4,2.05*sk,L==='pirate'?1:.2,L==='pirate'?T.mix[(c.z+40|0)%6]:T.TR);s(0,0,L==='pirate'?.51:.11).box(3.7,1.78*sk,.04,mixC(T.SC,col,.1),.4);const zf=L==='pirate'?.54:.14;
  s(0,.8*sk,zf).box(3.7,.1,.04,col,.95);for(let i=0;i<4;i++){const w=.4+((i*7+c.x*3+60)%5)/5*1.1;s(-1.75+w/2,(-.5-i*.1)*sk,zf).box(w,.05,.03,scaleC(col,.8),.85)}
  s(1.45,-.6,zf).box(.5,.4,.03,scaleC(col,.5),.5);s(0,-1.05,.07).box(3.9,.08,.26,T.DK);
  if(L==='halcyon'){s(-2.6,.2,.05,cvRx(Math.PI/2)).torus(.42,.06,12,3,T.RB);s(-2.6,.2,.05,cvRx(Math.PI/2)).cyl(.4,.4,.06,12,mixC(T.SC,col,.4),.5);s(-2.6,.2,.1,cvRx(Math.PI/2)).torus(.22,.02,8,3,col,.95)}
  if(L==='varkesh'){s(0,1.2,.35,cvRx(.35)).box(4.5,.16,1.1,T.RB);for(const a of[-1,1])s(a*2.15,0,.3).box(.2,2.3,.8,T.RB)}
  if(L==='ostrova')for(const a of[-1,1]){s(a*2.12,1.5,0).cyl(.2,0,1,4,T.CR,.85);s(a*2.12,.85,0).cyl(0,.2,.3,4,T.CR,.85)}
  if(L==='freehold'){s(0,1.12,.05).box(4.2,.1,.5,T.TR);s(-1.6,1.2,.2).box(.5,.08,.2,T.AC,.6);for(const a of[-1,1])for(const y of[-.8,.8])s(a*1.93,y,.12).box(.08,.08,.04,T.MT)}
  if(L==='pirate'){s(1.2,1.5,.1,cvRz(-.07)).box(1.5,1,.9,T.mix[(c.x+31|0)%6]);s(1.2,1.5,.56,cvRz(-.07)).box(1.2,.72,.03,mixC(T.SC,T.GR,.5),.55);s(-1.5,1.12,.3,cvRz(.3)).box(.9,.05,.02,[.62,.6,.52]);f(-1.7,2.42,.5).cyl(.14,.11,.3,7,[.7,.7,.66])}}
// ---- the crew seats behind helm and weapons, the command chair and its arm consoles
const CBS_ARM={lift:0,yaw:2.05,tilt:-.6,scrY:2.6};   // (user) screens raised .55 m, their pedestals taller to match
function capBrSeats(K){const{g,T,L,rn,bx}=K;
  for(const s of[-1,1])cvBrChair(capFr(g,[10*s,0,8.7],cvRy(0),2.45),T,rn);
  const f=capFr(g,[0,.56,-6.2],cvRy(0),2.9);cvBrChair(f,T,rn);
  // the chair's arm panels
  // (user, 29 Nov 2026) no panel behind the command chair
  for(const a of[-1,1]){bx(a*.9,2.56,-5.7,.3,.06,.7,a<0?T.GL:T.AM,.8);
    const c=a<0?T.GL:T.GR,p=capFr(g,[a*2.9,.56+CBS_ARM.lift,-5.1],cvRy(-a*CBS_ARM.yaw));   // (user) turned in toward the command chair on the slant, and raised
    if(L==='halcyon')p(0,1.22,0).cyl(.5,.34,2.45,12,T.PN);else if(L==='ostrova')p(0,1.22,0,cvRy(Math.PI/6)).cyl(.62,.4,2.45,6,T.MD);else if(L==='pirate')p(0,1.22,0).box(1.2,2.45,.9,T.mix[a<0?2:4]);else p(0,1.22,0).box(1.4,2.45,.9,T.MD);
    const sc=p.sub(0,CBS_ARM.scrY,0,cvRx(CBS_ARM.tilt));sc(0,0,0).box(1.3,1.05,.12,T.TR);sc(0,0,.07).box(1.15,.9,.03,mixC(T.SC,c,.15),.4);sc(0,.38,.09).box(1.15,.07,.03,c,.9);
    if(L==='varkesh')p(0,1.45,-.5).box(1.6,2.7,.16,T.RB);if(L==='ostrova')p(0,2.85,-.45).cyl(.14,0,.8,4,T.CR,.85);if(L==='freehold')p(0,2.1,.47).box(1.2,.06,.06,T.MT)}}
// ---- engineering's corner: the reactor column at (-19.5, -12.5) and the control bank against the aft bulkhead
function capBrReactor(K){const{g,T,L,rn,bx,glow,H}=K,x=-19.5,z=-12.5,h=H>11?12.4:11,yq=cvRy;
  if(L==='halcyon'){g.set(x,h/2,z).cyl(1.25,1.25,h,12,mixC(T.GL,[1,1,1],.2),.85,false);for(const y of[.5,2.6,5.5,8.4,10.6]){g.set(x,y,z).cyl(1.75,1.75,y<1||y>10?1:.4,12,T.RB);g.set(x,y+.26,z).torus(1.78,.05,12,3,T.GL,.9)}for(let i=0;i<4;i++){const a=i/4*TAU+.4;g.set(x+Math.cos(a)*1.5,5.5,z+Math.sin(a)*1.5).cyl(.09,.09,10,6,T.RB,0,false)}glow.push([x,5,z,T.GL,.3,6])}
  else if(L==='varkesh'){g.set(x,h/2,z,yq(Math.PI/8)).cyl(1.85,1.85,h,8,T.RB);for(let i=0;i<8;i++){const a=i/8*TAU;for(const y of[2.4,5.5,8.6])g.set(x+Math.cos(a)*1.74,y,z+Math.sin(a)*1.74,yq(-a)).box(.1,2.2,.34,T.AM,.85)}for(const y of[.4,3.95,7.05,10.6])g.set(x,y,z,yq(Math.PI/8)).cyl(2,2,.8,8,T.TR);glow.push([x,5,z,T.AM,.26,6])}
  else if(L==='ostrova'){for(let i=0;i<4;i++){const y=1.6+i*2.9,r=1.5-i*.12;g.set(x,y+.72,z,yq(i*.5)).cyl(r,0,1.45,6,i%2?T.CR:scaleC(T.CR,.85),.85);g.set(x,y-.72,z,yq(i*.5)).cyl(0,r,1.45,6,i%2?scaleC(T.CR,.8):T.CR,.85)}g.set(x,.2,z,yq(.5)).cyl(1.9,1.6,.4,6,T.TR);for(let i=0;i<3;i++){const a=i/3*TAU+.5;g.set(x+Math.cos(a)*1.7,h/2,z+Math.sin(a)*1.7).cyl(.1,.1,h,5,T.RB,0,false)}glow.push([x,5,z,T.CR,.34,7])}
  else if(L==='pirate'){for(let i=0;i<3;i++){const y=1.5+i*3.05,c=[[.3,.36,.34],[.42,.24,.15],[.5,.47,.38]][i];g.set(x+(i-1)*.12,y,z).cyl(1.6,1.6,3,12,c);for(const dy of[-1,1])g.set(x+(i-1)*.12,y+dy,z).torus(1.62,.08,12,3,T.MT)}g.set(x,10,z).cyl(.5,.5,2.2,8,T.MT,0,false);bx(x+1.5,4.6,z+.9,.5,1.4,.06,[1,.55,.2],.9,yq(-.9));g.set(x+1.4,1,z+1.3,cvRz(Math.PI/2)).torus(.5,.07,10,4,[.6,.2,.15]);glow.push([x+2,4.5,z+1.5,[1,.55,.2],.36,5])}
  else{g.set(x,h/2,z).cyl(1.6,1.6,h,16,T.TR);g.set(x,5.5,z).cyl(.95,.95,11.1,16,T.AM,.8);for(const y of[1.2,3.6,6,8.4,10.2])g.set(x,y,z).cyl(1.85,1.85,.45,16,T.MT);for(let i=0;i<6;i++){const a=i/6*TAU;g.set(x+Math.cos(a)*1.62,5.5,z+Math.sin(a)*1.62,yq(-a)).box(.12,9.6,.4,T.DK)}
    g.set(x+1.3,4.8,z+1.35,qMul(yq(-.8),cvRx(Math.PI/2),q0())).cyl(.5,.5,.12,12,[.85,.86,.82],.5);bx(x+1.2,7,z+1.25,.9,.4,.06,T.AC,.55,yq(-.8));glow.push([x,5,z,T.AM,.18,6])}
  // the control bank
  const bc=L==='pirate'?T.mix[5]:L==='halcyon'?T.PN:T.MD;bx(-17,1.2,-14.2,4,2.4,1.2,bc);bx(-17,2.45,-14.1,3.8,.1,1,T.TR);for(let i=0;i<5;i++)bx(-18.4+i*.7,2.53,-13.8,.35,.06,.35,[T.AM,T.GR,T.AM,T.RD,T.GR][i],.9);
  if(L==='varkesh')for(const s of[-1,1])bx(-17+s*2.1,1.3,-14.2,.3,2.7,1.4,T.RB);if(L==='ostrova')for(const s of[-1,1])g.set(-17+s*1.9,2.9,-14.3).cyl(.18,0,.9,4,T.CR,.85)}
// ---- what makes each line's bridge its own
function capBrLineX(K){const{g,T,L,cls,rn,v,pc,bx,top,pipe,glow}=K;
  if(L==='halcyon'){   // lens ports aft, teal lines along the deck edge and the cove, a ring inlaid round the table
    for(const s of[-1,1]){g.set(s*21.9,6,-12.9,cvRz(Math.PI/2)).torus(1.3,.14,16,3,T.RB);g.set(s*21.92,6,-12.9,cvRz(Math.PI/2)).cyl(1.28,1.28,.06,16,mixC(T.SC,T.GL,.45),.5);g.set(s*21.86,6,-12.9,cvRz(Math.PI/2)).torus(.7,.03,12,3,T.GL,.95)}
    for(const s of[-1,1]){top(s*20.5,.04,0,.1,29,T.GL,.7);bx(s*19.7,10.93,0,.1,.06,29.4,T.GL,.8);bx(s*6.8,11.34,0,.06,.5,29.4,T.RB);bx(s*6.76,11.3,0,.04,.1,29.4,T.LT,.9)}
    g.set(0,.05,2).torus(5.6,.06,28,3,T.GL,.7);return}
  if(L==='varkesh'){   // hazard bands at the hatch and the crew row, ammunition lockers in the fore corners, deck cleats
    for(const s of[-1,1]){for(let i=0;i<14;i++)top(s*10-2.6+i*.4,.05,7.1,.22,.5,i%2?[.07,.07,.07]:T.AM,i%2?0:.45);
      bx(s*20.9,1.5,13.6,1.6,3,2.2,T.MD);bx(s*20.08,1.5,13.6,.05,2.7,1.9,scaleC(T.MD,1.14));bx(s*20.04,2.4,13.6,.04,.3,1.4,T.AM,.6);bx(s*20.04,1.2,13.6,.04,.1,.7,T.DK);bx(s*20.9,3.1,13.6,1.8,.2,2.4,T.RB)}
    for(const s of[-1,1])bx(s*21.6,6,-12.9,.3,4.4,1.8,T.RB);return}
  if(L==='ostrova'){   // crystal clusters in the fore corners and by the aft bulkhead, lines of light at the foot of the walls
    for(const[cx,cz]of[[-21,14.1],[21,14.1],[21.1,-12.8],[-9.3,-14.3]])for(let i=0;i<6;i++){const h=1.2+rn()*2.6,a=rn()*TAU,d=rn()*.5;g.set(cx+Math.cos(a)*d,h/2,cz+Math.sin(a)*d*.6,qMul(cvRy(a),cvRz((rn()-.5)*.5),q0())).cyl(.18+rn()*.12,0,h,5,i%2?T.CR:scaleC(T.CR,.75),.8)}
    glow.push([-21,2,14,T.CR,.3,5],[21,2,14,T.CR,.3,5]);for(const s of[-1,1])top(s*20.6,.04,0,.1,29,T.GL,.7);return}
  if(L==='pirate'){   // patches, crates and a barrel in the corners, a banner, a string of lamps along the starboard windows
    for(const[x,z,w,d]of[[-7,-11.5,2.6,1.8],[6,4.5,2.2,2.8],[13.5,12,3,1.6],[-16,2,2,2.4],[4,-12,2.4,1.5]])top(x,.036,z,w,d,pc(T.FL));
    bx(21,.9,14,1.7,1.8,1.7,T.mix[2]);bx(21.1,2.4,14.1,1.3,1.2,1.3,T.mix[0],0,cvRy(.3));bx(-21.1,.75,14,1.5,1.5,1.6,T.mix[3],0,cvRy(-.15));g.set(-21.1,2.2,14.1).cyl(.6,.6,1.4,10,[.3,.36,.34]);for(const y of[1.8,2.6])g.set(-21.1,y,14.1).torus(.61,.04,10,3,T.MT);
    bx(-21.9,6.2,-8.6,.06,4.4,3.2,[.36,.12,.1]);g.set(-21.84,6.4,-8.6,cvRz(Math.PI/2)).torus(.9,.14,10,3,T.F);bx(-21.84,6.3,-8.6,.05,3.6,.3,T.F,0,cvRx(.7));for(let i=0;i<5;i++)bx(-21.9,3.8,-10+i*.7,.06,.5+(i%2)*.3,.5,[.36,.12,.1]);
    for(let i=0;i<12;i++){const z=-6+i*1.6;bx(-21.6,9.55-Math.sin(i/11*Math.PI)*.4,z,.04,.04,1.6,[.1,.1,.1]);g.set(-21.6,9.4-Math.sin(i/11*Math.PI)*.4,z).sphere(.12,4,6,[T.AM,T.RD,T.GR,[.5,.7,1]][i%4],1)}
    for(const[y,z,a]of[[4,-12.6,.3],[7.6,13.4,-.2]])for(const s of[-1,1])bx(s*21.9,y,z,.08,1.6,2.4,pc(T.PN),0,cvRx(a*s));return}
  // freehold: a stencil band and grab rail round the room, kit lockers in the fore corners, a breaker cabinet and an extinguisher aft
  for(const s of[-1,1]){for(const[za,zb]of[[-14.6,-6.9],[12.9,14.6]]){const zm=(za+zb)/2,d=zb-za;bx(s*21.92,8.4,zm,.04,.5,d,T.AC,.5);for(let z=za+.4;z<zb-.5;z+=1.1)bx(s*21.9,8.4,z,.05,.3,.5,T.DK);bx(s*21.6,3.4,zm,.1,.1,d-.4,T.MT);for(const z of[za+.4,zb-.4])bx(s*21.8,3.4,z,.4,.1,.1,T.MT)}
    bx(s*20.9,1.3,13.7,1.6,2.6,2,T.MD);bx(s*20.08,1.3,13.7,.05,2.3,1.7,scaleC(T.MD,1.12));bx(s*20.04,1.9,13.7,.04,.14,.8,T.DK);bx(s*20.04,2.2,14.2,.04,.2,.4,T.AC,.6)}
  bx(21.7,5.6,-12.9,.5,3,2.4,T.MD);bx(21.43,5.6,-12.9,.05,2.8,2.2,scaleC(T.MD,1.12));bx(21.4,5.6,-12.9,.04,2.7,.05,T.DK);for(let i=0;i<6;i++)bx(21.4,6.5-(i>>1)*.4,-13.5+(i%2)*1.2,.04,.14,.3,[T.GR,T.AM,T.GR,T.GR,T.RD,T.GR][i],.9);
  g.set(-21.6,3.6,-7.6).cyl(.22,.22,1.3,8,[.75,.16,.12]);g.set(-21.6,4.4,-7.6).cyl(.08,.08,.3,6,T.DK)}
// ---- what makes each class's bridge its own: all of it on the walls, the deckhead or in the canopy, clear of the walking deck
function capBrClsX(K){const{g,T,L,cls,rn,v,pc,bx,top,pipe,glow,H}=K,hi=mixC(T.GL,[1,1,1],.35),bz=L==='pirate'?T.mix[3]:T.TR;
  // a board on a side wall (the game's +x is port), its glass facing into the room
  const board=(x,z,w,h)=>{const s=x>0?1:-1,f=capFr(g,[x-s*.12,5.9,z],cvRy(s>0?-Math.PI/2:Math.PI/2));f(0,0,0).box(w,h,.22,bz);f(0,0,.12).box(w-.3,h-.3,.04,mixC(T.SC,T.GL,.12),.32);return f};
  if(cls==='carrier'){   // flight control
    const f=board(22,-8.6,3.7,5.2);f(0,2.2,.15).box(3,.1,.03,T.GL,.95);f(0,-.2,.15).box(1.1,3.6,.03,scaleC(T.GL,.45),.5);for(let i=0;i<5;i++)f(0,-1.7+i*.75,.17).box(.08,.4,.03,hi,.95);
    for(let i=0;i<4;i++)for(const a of[-1,1]){const on=(i+(a>0?1:0))%4!==3;f(a*1.2,1.2-i*.85,.16,cvRz(Math.PI/4)).box(.36,.36,.03,on?T.GR:T.AM,.9)}f(0,-2.25,.15).box(3,.07,.03,T.AM,.9);
    // deck-view monitors hung from the deckhead over the crew row, tipped down
    for(const x of[-3.6,3.6]){const m=capFr(g,[x,8.2,12.6],qMul(cvRy(Math.PI),cvRx(.42),q0()));bx(x,9.6,12.9,.16,2.4,.16,T.MT);m(0,0,0).box(4.6,2.5,.3,bz);m(0,0,.17).box(4.2,2.1,.04,mixC(T.SC,T.GL,.1),.3);
      m(0,.92,.22).box(4,.06,.03,T.GL,.9)}   // the screens themselves are drawn live (cbs below)
    // traffic desks under the fore panes, each with an approach scope
    for(const s of[-1,1])for(const z of[5.4,10.1]){if(T.slit)continue;const d=capFr(g,[s*21.35,2.2,z],qMul(cvRy(-s*Math.PI/2),cvRx(.5),q0()));bx(s*21.5,1.1,z,.9,2.2,3.6,L==='pirate'?T.mix[4]:T.MD);d(0,0,0).box(3.8,.14,1.3,T.TR);d(0,.08,0).box(3.5,.03,1,T.SC,.15);d(-1,.11,0).cyl(.36,.36,.03,12,mixC(T.SC,T.GR,.4),.5);d(-1,.13,0).torus(.2,.02,10,3,T.GR,.95);
      for(let i=0;i<6;i++)d(.1+i*.3,.11,-.2+(i%2)*.36).box(.2,.03,.2,i%3?[.32,.36,.42]:T.AM,i%3?.25:.8)}
    // the launch lights over the canopy: red, amber, green
    for(let i=0;i<3;i++){const c=[T.RD,T.AM,T.GR][i];bx(-1.5+i*1.5,10.35,14.6,1,.7,.5,bz);g.set(-1.5+i*1.5,10.35,14.32,cvRx(Math.PI/2)).cyl(.26,.26,.08,10,c,i===2?1:.5)}
    glow.push([21,5.9,-8.6,T.GR,.2,4]);return}
  if(cls==='frigate'){   // gunnery
    const f=board(22,-8.6,3.7,5.2);f(0,2.2,.15).box(3,.1,.03,T.AM,.95);for(let i=0;i<4;i++){const x=-1.2+i*.8,ch=[1,.8,1,.45][i];f(x,-.2,.15).box(.5,3.6,.03,scaleC(T.AM,.3),.4);f(x,-2+3.6*ch/2,.17).box(.4,3.6*ch,.03,ch>.9?T.GR:T.AM,.9);f(x,-2.3,.17).box(.4,.12,.03,ch>.9?T.GR:T.RD,.95)}
    // the director sight over the weapons station: a rangefinder bar on a column from the deckhead
    {const x=-10,z=9.6;g.set(x,9.7,z).cyl(.5,.7,2.2,8,bz);g.set(x,8.3,z,cvRz(Math.PI/2)).cyl(.5,.5,6.4,8,L==='pirate'?T.mix[1]:T.MD);for(const s of[-1,1]){g.set(x+s*3.2,8.3,z,cvRz(Math.PI/2)).cyl(.62,.62,.6,8,bz);g.set(x+s*2.9,8.3,z+.52,cvRx(Math.PI/2)).cyl(.3,.3,.1,10,mixC(T.SC,T.RD,.5),.6)}
      bx(x,7.7,z-.2,.9,.8,.9,bz);bx(x,7.4,z-.72,.7,.3,.2,T.DK);g.set(x,8.3,z,cvRz(Math.PI/2)).torus(.56,.05,8,3,T.AM,.8)}
    // a range reticle etched in the middle of the canopy
    for(const[w,h,dx,dy]of[[3.4,.05,0,0],[.05,3.4,0,0],[.6,.04,0,1.2],[.6,.04,0,-1.2],[.04,.6,1.2,0],[.04,.6,-1.2,0],[.3,.04,0,.6],[.3,.04,0,-.6],[.04,.3,.6,0],[.04,.3,-.6,0]])bx(dx,5.6+dy,14.92,w,h,.03,T.RD,.9);
    for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;bx(Math.cos(a)*2.3,5.6+Math.sin(a)*2.3,14.92,.7,.05,.03,T.RD,.9,cvRz(a+Math.PI/2))}
    // ready racks of shells at the foot of the walls forward, red battle lamps over the aisle
    for(const s of[-1,1]){bx(s*21.3,1.25,9.2,1,.14,5.6,bz);bx(s*21.3,.45,9.2,1,.14,5.6,bz);for(let i=0;i<8;i++){g.set(s*21.25,.95,6.75+i*.7).cyl(.24,.24,1,7,[.62,.5,.26],0,false);g.set(s*21.25,1.6,6.75+i*.7).cyl(.24,0,.5,7,i%3?[.42,.43,.45]:T.RD)}}
    for(const z of[-11.5,6.5]){bx(0,H-.25,z,.5,.5,.5,T.DK);g.set(0,H-.6,z).cyl(.3,.22,.3,8,T.RD,.9);glow.push([0,H-3,z,T.RD,.2,5])}
    glow.push([21,5.9,-8.6,T.AM,.2,4]);return}
  // escort: the aft panes are plated over (T.sw); a lowered overhead of ducts and cable trays, the torpedo tube board, a plotting scope
  for(const s of[-1,1]){const zm=-4.125,pl=L==='pirate'?T.mix[s>0?2:5]:scaleC(T.PN,.92);bx(s*21.9,5.9,zm,.14,6.6,4.4,pl);for(const y of[3.2,8.6])for(let z=-5.9;z<-2.2;z+=.7)bx(s*21.8,y,z,.06,.12,.12,T.MT);
    g.set(s*18.6,10,0,cvRx(Math.PI/2),1,1,.6).cyl(1.3,1.3,29.6,8,L==='pirate'?T.mix[s>0?0:1]:T.MD,0,false);for(const z of Z_E)bx(s*18.6,10,z,2.9,1.9,.3,bz);bx(s*15.6,10.5,0,1.8,.14,29.6,T.MT);for(let i=0;i<3;i++)pipe(s*(15+i*.6),10.68,0,.16,29.6,[[.1,.1,.1],[.5,.36,.22],[.15,.2,.3]][i])}
  {const f=board(22,-4.1,3.6,5);f(0,2.1,.15).box(2.9,.1,.03,T.RD,.95);for(let i=0;i<4;i++){const y=1.3-i*.9,rd=i!==2;f(-.9,y,.2,cvRx(Math.PI/2)).cyl(.3,.3,.1,10,T.DK);f(-.9,y,.26,cvRx(Math.PI/2)).torus(.3,.04,10,3,rd?T.GR:T.AM,.9);f(.5,y,.16).box(1.6,.2,.03,rd?T.GR:T.AM,.9);f(.5,y-.26,.16).box(rd?1.6:.8,.06,.03,hi,.8)}glow.push([21,5.9,-4.1,T.GR,.18,4])}
  {const f=board(-22,-4.1,3.6,5);f(0,0,.16,cvRx(Math.PI/2)).torus(1.5,.03,24,3,T.GL,.95);f(0,0,.16,cvRx(Math.PI/2)).torus(.8,.025,18,3,T.GL,.9);f(0,0,.16).box(3.1,.03,.03,scaleC(T.GL,.8),.8);f(0,0,.16).box(.03,3.1,.03,scaleC(T.GL,.8),.8);for(const[px,py,c]of[[.6,.7,T.RD],[-.9,.3,T.GR],[.2,-1,T.RD],[-.4,-.5,T.GR]])f(px,py,.18).box(.16,.16,.03,c,1);f(0,2.15,.15).box(2.9,.08,.03,T.GL,.9);glow.push([-21,5.9,-4.1,T.GL,.18,4])}}
const Z_E=[-12.9,-8.6,-4.1,.6,5.4,10.1,13.8];
// baked light: corners and the foot of the walls fall away, the deckhead dims, the lamps pool on the deck and the screens,
// the crystals and the canopy spill their colour
function capBrLight(d,T,glow){const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)},sh=T.sh;
  for(let i=0;i<d.length;i+=10){if(d[i+9]>.3)continue;const x=d[i],y=d[i+1],z=d[i+2],dw=Math.min(22-Math.abs(x),15-Math.abs(z));
    const f=(1-sh*(1-sm(0,3.5,dw)))*(1-.22*(1-sm(0,1.6,y))*(1-sm(0,6,dw)))*(1-(sh+.02)*sm(8.5,11,y));
    let r=0,gg=0,b=0;for(const[gx,gy,gz,c,k,rad]of glow){const q=k*Math.exp(-((x-gx)**2+(y-gy)**2+(z-gz)**2)/(rad*rad));r+=c[0]*q;gg+=c[1]*q;b+=c[2]*q}
    const l=(d[i+6]+d[i+7]+d[i+8])/3+.08;d[i+6]=d[i+6]*f+l*r;d[i+7]=d[i+7]*f+l*gg;d[i+8]=d[i+8]*f+l*b}}
// ---- (user, 29 Nov 2026) the carrier's two ceiling screens show live information. Left (as you face the canopy): Alpha and
// Bravo wing status. Right: green when there's no fighting near the ship, red in combat; the ship's missile and swarm pod
// stores; and the state of every sub-target (point defence turrets, engines, shield generator, launch bay).
// The screens hang at (+-3.6, 8.2, 12.6) in the bridge's frame, tipped down (the game's +x draws on the left).
const CBS={x:3.6,y:8.2,z:12.6,w:4.2,h:2.1,tip:.42,R:3000,hitT:8};
function cbsFrame(x){const q=qMul(cvRy(Math.PI),cvRx(CBS.tip),q0()),r={x:0,y:0,z:0},u={x:0,y:0,z:0},n={x:0,y:0,z:0};qRot(q,1,0,0,r);qRot(q,0,1,0,u);qRot(q,0,0,1,n);
  return(px,py)=>[x+r.x*px+u.x*py+n.x*.24,CBS.y+r.y*px+u.y*py+n.y*.24,CBS.z+r.z*px+u.z*py+n.z*.24]}
function cbsCombat(F){if(W.t-(F.lastHit||-99)<CBS.hitT)return true;for(const e of W.ents){if(e.type!=='ship'||!e.alive||!hostile('player',e.side)||mHid(e))continue;if(d3(e,F)<CBS.R)return true}return false}
function cbsWing(F,T,g){const C=fctl(T),fly=(F.flights||[]).filter(p=>p.alive&&p.wg===g&&W.ents.includes(p)),out=sortiesOf(T).some(v=>v.wg===g),mis=(C.wm&&C.wm[g])||C.flights;
  const hp=fly.length?Math.round(fly.reduce((a,p)=>a+p.hull/p.st.hull,0)/fly.length*100):null;return[`${WNAME[g].toUpperCase()} WING`,out?'ON SORTIE':`${fly.length} FLYING · ${String((WING_MIS[mis]||[mis])[0]).toUpperCase()}`,hp==null?(out?`${wgCount(F,g)} CRAFT AWAY`:'IN THE BAY'):`HULL ${hp}%`]}
function cbsSubs(T){const L=[];for(const k of subKeys(T)){if(k==='pd'){let up=0;const n=capPdN(T);for(let i=0;i<n;i++)if(subHp(T,'pd',i)>0)up++;L.push(`PD ${up}/${n}`);continue}const h=subHp(T,k),m=subMax(T,k);L.push(`${{eng:'ENG',shd:'SHD',bay:'BAY',torp:'TRP'}[k]||k.toUpperCase()} ${h<=0?'OFF':Math.round(h/m*100)+'%'}`)}return L}
{const o=bridgeScreens;bridgeScreens=function(c,B,F,O,C,T){const r=o.apply(this,arguments);try{if(!isCar(T))return r;const at=(x,y,z)=>{qRot(F.q,x,y,z,_u);return proj(O.x+_u.x,O.y+_u.y,O.z+_u.z)};
  const quad=(P,col,al)=>{const A=[P(-CBS.w/2,-CBS.h/2),P(CBS.w/2,-CBS.h/2),P(CBS.w/2,CBS.h/2),P(-CBS.w/2,CBS.h/2)].map(v=>at(...v));if(A.some(a=>a.behind))return null;c.globalAlpha=al;c.fillStyle=col;c.beginPath();A.forEach((a,i)=>i?c.lineTo(a.x,a.y):c.moveTo(a.x,a.y));c.closePath();c.fill();return A};
  const text=(P,lines,cols)=>{const C0=at(...P(0,0));if(C0.behind||C0.d>60)return;const fs=Math.max(7,Math.min(16,300/C0.d));c.globalAlpha=clamp(1.5-C0.d/45,.35,1);c.textAlign='center';
    lines.forEach((l,i)=>{const Q=at(...P(0,CBS.h/2-.32-i*(CBS.h-.5)/Math.max(1,lines.length-1)));if(Q.behind)return;c.font=`${l.h?700:500} ${Math.round(fs*(l.h?1:.82))}px "JetBrains Mono",monospace`;c.fillStyle=l.c||cols;c.fillText(l.t,Q.x,Q.y+fs*.35)})};
  // left: the wings
  {const P=cbsFrame(CBS.x);quad(P,'#06121c',.92);const a=cbsWing(F,T,'A'),b=cbsWing(F,T,'B');text(P,[{t:a[0],h:1,c:WCOL.A},{t:a[1]},{t:a[2]},{t:b[0],h:1,c:WCOL.B},{t:b[1]},{t:b[2]}],'#cfe6f2')}
  // right: combat state, stores, sub-targets
  {const P=cbsFrame(-CBS.x),hot=cbsCombat(F),ld=T.load||{};quad(P,hot?'#5a0d0b':'#0b4a24',.9);const S2=cbsSubs(T),half=Math.ceil(S2.length/2);
   text(P,[{t:hot?'IN COMBAT':'ALL CLEAR',h:1,c:hot?'#ff6a5a':'#7ff0a8'},{t:`MISSILES ${ld.missile||0} · SWARM ${ld.swarm||0}`},{t:S2.slice(0,half).join(' · ')},{t:S2.slice(half).join(' · ')}],'#e8f0f4')}
  c.globalAlpha=1}catch(err){if(!cbsErr.n++)console.error(err)}return r}}
const cbsErr={n:0};
// ---- (user, 29 Nov 2026) the command chair's arm consoles show the course, if one is set, and the ship's status: green when
// the system is clear, yellow when there are unknowns (contacts not identified: cloaked or masked signatures, or ships of
// sides you're neither friends nor at war with), red when known enemies are here.
function cbsArmFrame(a){const q=qMul(cvRy(-a*CBS_ARM.yaw),cvRx(CBS_ARM.tilt),q0()),r={x:0,y:0,z:0},u={x:0,y:0,z:0},n={x:0,y:0,z:0},o={x:0,y:0,z:0};qRot(q,1,0,0,r);qRot(q,0,1,0,u);qRot(q,0,0,1,n);
  qRot(cvRy(-a*CBS_ARM.yaw),0,CBS_ARM.scrY,0,o);const cx=a*2.9+o.x,cy=.56+CBS_ARM.lift+o.y,cz=-5.1+o.z;return(px,py)=>[cx+r.x*px+u.x*py+n.x*.11,cy+r.y*px+u.y*py+n.y*.11,cz+r.z*px+u.z*py+n.z*.11]}
function cbsStatus(F){let unk=false;for(const e of W.ents){if(e.type!=='ship'||!e.alive||e===F||e.isPlayer)continue;if(e.masked){unk=true;continue}if(hostile('player',e.side)){if(!mHid(e))return'red';continue}
    if(!friendSide(e.side)&&e.side!=='player'&&!e.rp&&['patrol','raider','escort','strike','frigate','pirate','screen'].includes(e.role))unk=true}   // armed ships of a side you're neither friends nor at war with
  const SE=W.stationEnt;if(SE&&hostile('player',SE.fac))return'red';return unk?'yellow':'green'}
{const o=bridgeScreens;bridgeScreens=function(c,B,F,O,C,T){const r=o.apply(this,arguments);try{const at=(x,y,z)=>{qRot(F.q,x,y,z,_u);return proj(O.x+_u.x,O.y+_u.y,O.z+_u.z)};
  const st=cbsStatus(F),col={green:'#1d7a3c',yellow:'#8f7a12',red:'#8f1d16'}[st],tc={green:'#7ff0a8',yellow:'#ffe27a',red:'#ff6a5a'}[st],word={green:'ALL CLEAR',yellow:'UNKNOWNS IN SYSTEM',red:'ENEMIES IN SYSTEM'}[st];
  const crs=T.spin?`JUMPING → ${DEF[T.spin.to].name.toUpperCase()} ${Math.round(T.spin.p*100)}%`:T.dest&&T.dest!==T.sector?`COURSE → ${DEF[T.dest].name.toUpperCase()} · ${(HOP[T.dest]||{})[T.sector]||'?'} JUMPS`:C.movePt?`MOVING · ${fmt(Math.round(d3(C.movePt,F)))} M`:'NO COURSE SET';
  for(const a of[-1,1]){const P=cbsArmFrame(a),w=1.15,h=.9,A=[P(-w/2,-h/2),P(w/2,-h/2),P(w/2,h/2),P(-w/2,h/2)].map(v=>{const q=at(...v);return{x:q.x,y:q.y,behind:q.behind}});if(A.some(x=>x.behind))continue;const C0=at(...P(0,0));if(C0.d>40)continue;
    c.globalAlpha=.92;c.fillStyle=col;c.beginPath();A.forEach((x,i)=>i?c.lineTo(x.x,x.y):c.moveTo(x.x,x.y));c.closePath();c.fill();const fs=Math.max(6,Math.min(13,130/C0.d));c.textAlign='center';
    const L=[[word,tc,700],[crs,'#e8f0f4',500]];L.forEach(([t,cl,wt],i)=>{const Q=at(...P(0,.18-i*.34));if(Q.behind)return;c.font=`${wt} ${Math.round(fs*(i?.8:1))}px "JetBrains Mono",monospace`;c.fillStyle=cl;c.fillText(t,Q.x,Q.y+fs*.35)})}
  c.globalAlpha=1}catch(err){if(!cbsErr.n++)console.error(err)}return r}}
// ---- (user, 29 Nov 2026) "Out of all the bridge windows the ship frame has disappeared. You should be able to see the capital
// ship frame that sits forward from any bridge location based on the models." The bridge room sat at a fixed point in the
// hull (BRIDGE.off), inside the model, where the hull's own faces are culled from within. Now it stands on the model: for
// each hull, the room's deck is set just above the highest part of the hull under the room's footprint, a little aft of
// amidships, so the bow, decks and towers forward show through the canopy and nothing of the hull pokes into the room.
const CBO={z0:-.12,fx:23,fz0:-15,fz1:16.5,clear:.4};
const CBO_C={};
function capBrOffOf(F){const m=typeof capMdlKey==='function'&&capMdlKey(F),M=m&&MDL.ready&&MDL.i[m];if(!M||M.k!=='ship')return null;const k=F.st.radius*1.25,key=m+'|'+Math.round(k);if(CBO_C[key])return CBO_C[key];
  const n=M.n,P=new Int16Array(MDL.b,M.o,n*9),s=1/32767,z0=CBO.z0*k;let top=-1e9,any=false;
  for(let t=0;t<n;t++){for(let j=0;j<3;j++){const q=t*9+j*3,x=P[q]*s*k,y=P[q+1]*s*k,z=P[q+2]*s*k;if(Math.abs(x)<=CBO.fx&&z>=z0+CBO.fz0&&z<=z0+CBO.fz1){if(y>top)top=y;any=true}}}
  if(!any){let hi=-1e9;for(let i=1;i<n*9;i+=3){const y=P[i]*s*k;if(y>hi)hi=y}top=hi}
  return CBO_C[key]=[0,top+CBO.clear,z0]}
{const o=bridgeOrigin;bridgeOrigin=function(F){const off=F&&capBrOffOf(F);if(!off)return o.apply(this,arguments);qRot(F.q,off[0],off[1],off[2],_u);return{x:F.x+_u.x,y:F.y+_u.y,z:F.z+_u.z}}}
// ---- (user, 29 Nov 2026) "On the helm, when choosing plot a course show the galaxy map (so it all fits on one screen) and
// then choose set course." The helm's course list is a galaxy map now: Plot a course swaps the system picture for the map;
// click a system, then Set course (a neighbour is a single jump). Back returns to the system picture.
function navGalSvg(B,t){const W2=1000,H2=1000,XY={};for(const d of SECTOR_DEFS)XY[d.id]=mapXY(d,W2,H2);   // the galaxy map's own layout
  const X=d=>XY[d.id][0],Y=d=>XY[d.id][1],here=W.sid,pick=B.navPick,dest=t.dest&&t.dest!==t.sector?t.dest:null,r=W2/110;
  let g=`<svg viewBox="0 0 ${W2} ${H2}" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block">`;
  for(const[a,b]of LINKS){const A=DEF[a],Bd=DEF[b];if(A&&Bd)g+=`<line x1="${X(A)}" y1="${Y(A)}" x2="${X(Bd)}" y2="${Y(Bd)}" stroke="rgba(150,170,200,.28)" stroke-width="${r*.25}"/>`}
  if(pick&&HOP[pick]&&HOP[pick][here]!=null){let cur=here;const path=[cur];for(let i=0;i<40&&cur!==pick;i++){cur=(NEIGH[cur]||[]).reduce((b,n)=>HOP[pick][n]<HOP[pick][b]?n:b,(NEIGH[cur]||[])[0]);path.push(cur)}
    for(let i=1;i<path.length;i++)g+=`<line x1="${X(DEF[path[i-1]])}" y1="${Y(DEF[path[i-1]])}" x2="${X(DEF[path[i]])}" y2="${Y(DEF[path[i]])}" stroke="#f0b24a" stroke-width="${r*.5}"/>`}
  for(const d of SECTOR_DEFS){let own=null;try{own=sectorOwner(d.id)}catch(e){}const col=own&&FACTIONS[own]?FACTIONS[own].col:own==='brood'?'#9fe07a':own==='pirate'?'#d8cd98':'#8a93a3',on=d.id===pick,me=d.id===here,ds=d.id===dest;
    g+=`<g data-fc="navpick:${d.id}" style="cursor:pointer"><circle cx="${X(d)}" cy="${Y(d)}" r="${r*2.2}" fill="transparent"/><circle cx="${X(d)}" cy="${Y(d)}" r="${r*(me||on?1.15:.85)}" fill="${col}"/>`+
      (me?`<circle cx="${X(d)}" cy="${Y(d)}" r="${r*1.8}" fill="none" stroke="#7ad9a7" stroke-width="${r*.3}"/>`:'')+(on?`<circle cx="${X(d)}" cy="${Y(d)}" r="${r*1.9}" fill="none" stroke="#f0b24a" stroke-width="${r*.35}"/>`:'')+(ds&&!on?`<circle cx="${X(d)}" cy="${Y(d)}" r="${r*1.8}" fill="none" stroke="#6fb7ff" stroke-width="${r*.3}" stroke-dasharray="${r*.6}"/>`:'')+
      `<text x="${X(d)}" y="${Y(d)+r*3.1}" text-anchor="middle" font-size="${r*1.7}" fill="${on?'#f0b24a':me?'#7ad9a7':'rgba(220,228,240,.75)'}" font-family="Saira Semi Condensed,sans-serif">${esc(d.name)}</text></g>`}
  return g+'</svg>'}
function navCourseHtml(B,t){const cur=t.dest&&t.dest!==t.sector?t.dest:null;
  if(!B.navGal)return`<div class="fbtns"><button class="btn pri" data-fc="navgal:1">Plot a course on the galaxy map</button>${cur?`<span class="note" style="margin:0">Course set: ${esc(DEF[cur].name)}</span>`:''}</div>`;
  const p=B.navPick,j=p&&HOP[p]?HOP[p][W.sid]:null;
  return`<p class="note" style="margin-top:0">Click a system on the map, then set the course.${cur?` Current course: <b>${esc(DEF[cur].name)}</b>.`:''}</p><div class="fbtns">`+(p&&p!==W.sid?`<button class="btn pri" data-fc="${j===1?'jump':'course'}:${p}">Set course → ${esc(DEF[p].name)} · ${j} jump${j===1?'':'s'}</button>`:`<button class="btn pri" disabled>Set course</button>`)+`<button class="btn" data-fc="navgal:0">Back to the system view</button></div>`}
{const o=consoleAct;consoleAct=function(a){const B=W&&W.bridge;const[k,v]=String(a).split(':');if(B&&k==='navgal'){B.navGal=v==='1';B.navPick=null;renderConsole(true);return}if(B&&k==='navpick'){B.navPick=DEF[v]?v:null;renderConsole(true);return}
  const r=o.apply(this,arguments);if(B&&(k==='course'||k==='jump')&&B.navGal){B.navGal=false;B.navPick=null;renderConsole(true)}return r}}
(()=>{const st=document.createElement('style');st.textContent='.navgal{min-height:320px;background:rgba(4,10,18,.6);border:1px solid rgba(255,255,255,.08);border-radius:6px}';document.head.appendChild(st)})();
