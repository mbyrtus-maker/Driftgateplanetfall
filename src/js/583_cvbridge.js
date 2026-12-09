//@src 583_cvbridge.js
// ============================================================ the corvette's bridge, on foot (29 Nov 2026)
// The user: "I was thinking more like the bridge of the capitals where you get up from your seat and can see the various
// consoles and move around or back to the helm." (Fable's mockup: the helm forward under the windows, the module console in
// the middle of the deck, a gunner's station for each crewed module, aft and to either side.)
// From the console's Crew tab ("Walk the bridge"), you stand up from the helm. W, A, S, D walk; the mouse looks (click to
// capture it, Esc frees it); F at a station uses it: the helm (fly again), the console (its panel), a gunner's seat (take the gun; E
// brings you back to the deck). The leave-seat key (-) also takes the helm. While you're out of the helm the autopilot holds course
// and speed and your gunners keep working; your own ship is hidden around you, and space shows through the windows.
// The room is the corvette's own frame in metres (+z forward, +x to port: the game's +x draws on your left), drawn at the ship each frame.
// The interior (30 Nov 2026, the user: "a proper interior"): each line's bridge in its own style, see cvBrBuild below.
// solid: the furniture you walk round (x, z, half-width, half-depth, the walker's own room included): the table, the helm
// console and chair, the gunners' chairs, the spine station's desk
const CVBR={body:.45,walk:3.4,eye:1.68,use:2.2,room:{x:4.6,z:6.6,h:3.1},solid:[[0,.2,1.45,1.45],[0,6.2,1.95,.75],[0,5.2,.55,.55],[0,-5.2,.5,.5],[3.6,-1.6,.5,.5],[-3.6,-1.6,.5,.5],[0,-6.2,1.25,.75]]},CVBR_RZ=[-6.6,-3.9,.7,3.3,6.6];
function cvBrStations(P){const L=[{id:'helm',x:0,z:5.2,name:'Helm',sub:'take the helm'},{id:'con',x:0,z:.2,name:'Module console',sub:'hangar, tender, troops, intel, stealth, prospector'}];
  const K=cvKit(null,S.unb?'pirate':P.faction)||cvFit(P.cvm),pos=[[0,-5.2],[3.6,-1.6],[-3.6,-1.6]],nm=['spine','port','starboard'];
  for(let i=0;i<3;i++){const k=K[i];L.push({id:'s'+i,i,x:pos[i][0],z:pos[i][1],name:k?cvMod(k)[1]:'Empty socket',sub:k==='weapons'||k==='payload'?`gunner's seat (${nm[i]})`:k?`${nm[i]} socket · run from the console`:`${nm[i]} socket`,seat:k==='weapons'||k==='payload',k})}return L}
// ---- the room's mesh, by the line's style and the fit (cached)
// One plan (the stations never move), six interiors: the Halcyon bridge is light, with rounded hoops, ring lights and
// lens displays; the Varkesh one armoured and angular behind a slit canopy; the Ostrova one a faceted vault with crystal
// lamps; the Freehold one layered plate, rails and lockers; the Brigand's welded scrap, no two panels alike; the Matron's
// grown: bone ribs, membrane walls and glowing sacs. Walls follow a cross-section (CVS.prof: x, y from the deck up to the
// deckhead); ribs follow the same line. Lit from inside (cvBrLight bakes the corners, the pools and the screens' glow).
function cvBrLine(fac){return['halcyon','varkesh','ostrova','pirate','brood'].includes(fac)?fac:'freehold'}
function cvBrSolids(fac){return cvBrLine(fac)==='pirate'?CVBR.solid.concat([[-3.7,-5.7,1.15,1.1]]):CVBR.solid}
function cvBrRng(s){s=s>>>0||1;return()=>(s=(s*1664525+1013904223)>>>0)/4294967296}
// a frame: f(x,y,z[,q]) sets the builder there (local +z is the way the frame faces); f.sub() is a frame within it
function cvFr(g,o,q){const f=(x,y,z,lq)=>{qRot(q,x,y,z,_u);return g.set(o[0]+_u.x,o[1]+_u.y,o[2]+_u.z,lq?qMul(q,lq,q0()):q)};
  f.sub=(x,y,z,lq)=>{qRot(q,x,y,z,_u);return cvFr(g,[o[0]+_u.x,o[1]+_u.y,o[2]+_u.z],lq?qMul(q,lq,q0()):q)};return f}
const cvRx=a=>qAxis(1,0,0,a,q0()),cvRy=a=>qAxis(0,1,0,a,q0()),cvRz=a=>qAxis(0,0,1,a,q0());
function cvBrSty(line,pal){const c=pal.c,F=c[5],g3=k=>[k,k*1.02,k*1.06];
  const B={line,F,SC:[.03,.045,.06],AM:[1,.72,.3],RD:[1,.35,.3],GR:[.45,.9,.6],MT:[.46,.47,.5],AC:scaleC(F,.8),GL:mixC(F,[1,1,1],.18),v:.05,tabN:8,win:[1.05,2.45],rib:[.14,.12],sun:[.62,.6,.56],amb:[.44,.45,.49]};
  if(line==='halcyon')return{...B,prof:[[4.15,0],[4.48,.2],[4.6,.55],[4.6,1.05],[4.6,2.45],[4.5,2.74],[4.22,2.98],[3.7,3.1]],
    PN:mixC(c[0],[.86,.88,.9],.7),LO:[.6,.63,.66],UP:[.7,.72,.75],CE:[.52,.54,.57],TR:[.42,.45,.49],MD:[.58,.61,.64],DK:[.14,.16,.19],FL:[.36,.38,.41],WK:[.21,.23,.26],LE:[.84,.86,.87],RB:[.9,.92,.94],
    LT:[.85,.97,1],v:.025,tabN:24,sideWin:[1,1],mull:[[-2.3,.07,.12],[2.3,.07,-.12]],rib:[.1,.1],sun:[.6,.62,.62],amb:[.5,.52,.55]};
  if(line==='varkesh')return{...B,prof:[[4.1,0],[4.6,.5],[4.6,1.05],[4.6,2.45],[4,3.1]],
    PN:mixC(c[0],[.36,.34,.33],.6),LO:[.27,.26,.26],UP:[.24,.23,.23],CE:[.17,.17,.18],TR:[.2,.2,.21],MD:[.31,.3,.3],DK:[.09,.09,.1],FL:[.21,.21,.22],WK:[.13,.13,.14],LE:[.17,.13,.11],RB:[.26,.25,.25],
    LT:[1,.8,.52],v:.06,tabN:8,win:[1.2,2.3],sideWin:[0,0],slit:[1.58,1.92],mull:[[-3,.3,0],[-1,.22,0],[1,.22,0],[3,.3,0]],rib:[.26,.2],sun:[.6,.55,.5],amb:[.42,.4,.4]};
  if(line==='ostrova')return{...B,prof:[[4.25,0],[4.6,1.05],[4.6,2.45],[3.5,3.1]],
    PN:mixC(c[0],[.5,.48,.6],.6),LO:[.33,.31,.42],UP:[.3,.28,.39],CE:[.2,.19,.27],TR:[.23,.22,.31],MD:[.37,.35,.46],DK:[.09,.08,.13],FL:[.23,.22,.3],WK:[.14,.13,.2],LE:[.31,.27,.42],RB:[.64,.62,.74],
    LT:[.88,.82,1],CR:mixC(F,[1,.92,1],.3),v:.05,tabN:6,sideWin:[1,1],mull:[],rib:[.08,.16],sun:[.56,.54,.62],amb:[.43,.42,.5]};
  if(line==='pirate')return{...B,prof:[[4.6,0],[4.6,1.05],[4.6,2.45],[4.6,3.1]],
    PN:[.44,.39,.32],LO:[.33,.29,.24],UP:[.3,.27,.23],CE:[.2,.18,.16],TR:[.25,.22,.19],MD:[.36,.32,.27],DK:[.1,.09,.08],FL:[.24,.22,.19],WK:[.15,.14,.12],LE:[.36,.21,.13],RB:[.3,.24,.18],
    LT:[1,.86,.55],v:.16,tabN:4,sideWin:[1,0],mull:[[-2.5,.22,.05],[-.5,.1,-.03],[1.9,.16,.04]],rib:[.16,.1],sun:[.68,.6,.5],amb:[.52,.48,.43],
    mix:[[.42,.24,.15],[.3,.36,.34],[.5,.47,.38],[.25,.25,.27],[.44,.39,.32],[.36,.3,.2]]};
  if(line==='brood')return{...B,prof:[[3.9,0],[4.4,.35],[4.6,1.05],[4.6,2.45],[4.38,2.85],[3.6,3.1]],
    PN:scaleC(c[3],1.05),LO:mixC(c[1],c[3],.35),UP:mixC(c[3],c[1],.45),CE:mixC(c[1],c[3],.25),TR:scaleC(c[1],1.1),MD:mixC(c[1],c[3],.3),DK:c[2],FL:scaleC(c[1],.8),WK:scaleC(c[2],1.5),LE:scaleC(c[3],.9),RB:c[0],
    MT:scaleC(c[0],.7),LT:c[6],AC:scaleC(F,.7),GL:c[6],v:.12,tabN:9,sideWin:[1,1],mull:[[-2.8,.2,.2],[-1,.14,-.12],[1,.14,.12],[2.8,.2,-.2]],rib:[.22,.2],sun:[.5,.56,.46],amb:[.36,.42,.36],org:1};
  return{...B,line:'freehold',prof:[[4.6,0],[4.6,1.05],[4.6,2.45],[4.6,2.6],[4.1,3.1]],
    PN:mixC(c[0],[.54,.56,.59],.6),LO:g3(.4),UP:g3(.36),CE:g3(.25),TR:g3(.29),MD:g3(.4),DK:g3(.12),FL:g3(.25),WK:g3(.16),LE:[.24,.27,.22],RB:g3(.33),
    LT:[1,.95,.86],v:.06,tabN:8,sideWin:[1,1],mull:[[-2.3,.14,0],[0,.1,0],[2.3,.14,0]],rib:[.16,.14]}}
// a screen in a bezel at the frame's origin, its glass towards the frame's -z (the viewer looks along +z)
function cvBrScreen(f,w,h,T,col,on,rn,kind){f(0,0,0).box(w,h,.07,T.TR);f(0,0,-.04).box(w-.1,h-.1,.012,mixC(T.SC,col,on?.5:.05),on?.5:.04);if(!on)return;
  f(0,h/2-.11,-.052).box(w-.16,.04,.012,col,.97);const n=Math.max(2,Math.min(5,Math.floor((h-.3)/.075)));
  for(let i=0;i<n;i++){const bw=(w-.34)*(.25+rn()*.55);f(-(w-.22)/2+bw/2,h/2-.21-i*.075,-.052).box(bw,.03,.012,mixC(col,[1,1,1],.25),.9)}
  if(kind==='weapons'){f(w/2-.26,-.04,-.056,cvRx(Math.PI/2)).torus(.13,.011,14,3,mixC(col,[1,1,1],.4),1);f(w/2-.26,-.04,-.052).box(.34,.012,.012,mixC(col,[1,1,1],.4),1);f(w/2-.26,-.04,-.052).box(.012,.34,.012,mixC(col,[1,1,1],.4),1)}
  else if(kind==='payload'){for(let i=0;i<4;i++)f(w/2-.42+i*.1,-.06,-.052).box(.05,.26,.012,i<3?mixC(col,[1,1,1],.4):scaleC(col,.4),i<3?1:.4)}
  else f(w/2-.2,-h/2+.15,-.052).box(.2,.14,.012,scaleC(col,.6),.7)}
// (user, 29 Nov 2026) the helm seat is low-backed: standing at the helm you see its screens over it
function cvBrChair(f,T,rn){const le=T.line==='pirate'?scaleC(T.LE,.8+rn()*.4):T.LE,o=T.org;
  if(o){f(0,.2,0).cyl(.34,.2,.4,7,T.TR);f(0,.47,0).cyl(.2,.33,.14,8,T.RB);f(0,.53,.02).cyl(.26,.26,.05,8,le);
    const b=f.sub(0,.5,-.27,cvRx(-.16));for(const s of[-1,0,1])b(s*.17,.25,0,cvRz(-s*.12)).box(.09,.5,.08,T.RB);b(0,.23,.03).box(.36,.36,.04,le);b(0,.52,.02).cyl(.12,.04,.1,6,T.RB);
    for(const s of[-1,1])f(s*.3,.64,.02,cvRx(-.1)).box(.07,.06,.4,T.RB);return}
  f(0,.025,0).cyl(.3,.26,.05,10,T.DK);f(0,.23,0).cyl(.09,.07,.36,8,T.MT);
  f(0,.44,0).box(.54,.08,.52,T.TR);f(0,.5,.01).box(.48,.07,.46,le);
  const b=f.sub(0,.5,-.25,cvRx(-.14));b(0,.24,0).box(.52,.46,.07,T.TR);b(0,.24,.045).box(.44,.38,.05,le);b(0,.47,.074).box(.36,.02,.012,T.GL,.85);
  for(const s of[-1,1]){f(s*.31,.66,.02).box(.07,.05,.38,T.TR);f(s*.31,.56,-.1).box(.05,.18,.05,T.MT)}
  if(T.line==='halcyon')f(0,.06,0).torus(.3,.02,16,3,T.GL,.7);
  if(T.line==='varkesh')for(const s of[-1,1])b(s*.28,.25,.06).box(.05,.5,.2,T.RB);
  if(T.line==='ostrova')b(0,.5,0,null).cyl(.2,0,.18,4,T.RB);
  if(T.line==='freehold')for(const s of[-1,1])b(s*.275,.25,-.02).box(.03,.52,.04,T.MT);
  if(T.line==='pirate'){b(.1,.3,.075,cvRz(.5)).box(.3,.05,.012,[.6,.6,.55]);f(-.31,.69,.05).box(.08,.02,.2,[.55,.5,.4])}}
function cvBrModCol(k,T){return k==='weapons'?[1,.55,.3]:k==='payload'?[1,.35,.35]:k?T.GL:[.3,.32,.36]}
// a gunner's station: a seat, a desk with keys, the module's screen under a hood, against the wall wd ahead
function cvBrGunner(g,T,rn,x,z,yaw,wd,k){const col=cvBrModCol(k,T),on=k?1:0,f=cvFr(g,[x,0,z],cvRy(yaw)),zc=(wd+.62)/2,dp=wd-.62,o=T.org;
  cvBrChair(f,T,rn);
  if(o){f(0,.4,zc).cyl(.85,.6,.8,9,T.TR);f(0,.84,zc-.05).cyl(.6,.8,.1,9,T.RB);
    const s=f.sub(0,1.36,wd-.16,cvRx(.16));for(const a of[-1,1])s(a*.62,-.05,0,cvRz(a*.2)).box(.12,1,.14,T.RB);s(0,.44,0).box(1.2,.12,.14,T.RB);
    s(0,0,-.02).sphere(.36,5,8,mixC(T.DK,col,on?.55:.05),on?.6:.04);s(0,0,-.3).sphere(.12,5,8,on?mixC(col,[1,1,1],.4):T.DK,on?1:.05);
    for(let i=0;i<5;i++)f(-.5+i*.25,.9,.5+rn()*.12).sphere(.05+rn()*.03,3,5,i%2?col:T.GL,on?.85:.1);return}
  f(0,.4,zc).box(1.56,.8,dp,T.MD);f(0,.13,.612).box(1.3,.26,.02,T.DK);f(0,.82,zc).box(1.62,.05,dp+.04,T.TR);
  const d=f.sub(0,.86,.6,cvRx(-.3));d(0,0,0).box(1.5,.05,.44,T.TR);d(0,.03,.02).box(1.36,.012,.3,T.SC,.1);
  for(let r=0;r<2;r++)for(let i=0;i<8;i++){const h=(r*8+i)%5===0;d(-.56+i*.16,.042,-.04+r*.13).box(.11,.012,.08,h?col:(i+r)%4===1?T.AM:[.3,.33,.38],h?(on?.95:.05):(i+r)%4===1?.7:.25)}
  d(0,.03,-.2).box(1.46,.02,.03,col,on?.95:.05);
  const s=f.sub(0,1.36,wd-.12,cvRx(.16));cvBrScreen(s,1.4,.66,T,col,on,rn,k);
  for(const a of[-1,1])f(a*.76,1.3,wd-.17).box(.05,.9,.34,T.TR);
  f(0,1.77,wd-.2).box(1.6,.05,.42,T.TR);f(0,1.74,wd-.32).box(.9,.016,.05,col,on?.85:.05);
  if(T.line==='varkesh'){for(const a of[-1,1])f(a*.86,.5,zc).box(.14,1,dp+.06,T.RB);f(0,1.84,wd-.2).box(1.76,.1,.5,T.RB)}
  if(T.line==='ostrova')for(const a of[-1,1])f(a*.76,1.96,wd-.17).cyl(.08,0,.42,4,T.CR,.85);
  if(T.line==='pirate'){f(.5,1.82,wd-.25).box(.4,.3,.3,scaleC(T.mix[1],.9));f(.5,1.82,wd-.41).box(.3,.2,.012,mixC(T.SC,T.GR,.5),.5);f(-.6,.92,.72).cyl(.05,.05,.12,6,[.6,.2,.15])}}
// the helm: the chair, a wide console of three sloped screens under the windows, yoke and throttle
function cvBrHelm(g,T,rn){const f=cvFr(g,[0,0,5.2],cvRy(0)),o=T.org;cvBrChair(f,T,rn);
  if(o){g.set(0,.38,6.25,null,1,1,.48).cyl(1.6,1.25,.76,12,T.TR);g.set(0,.8,6.22,null,1,1,.46).cyl(1.3,1.62,.1,12,T.RB);
    for(const[sx,r]of[[0,.3],[-.8,.2],[.8,.2]]){f(sx,.92,.9-Math.abs(sx)*.1).sphere(r,6,10,mixC(T.DK,T.GL,.5),.6);f(sx,.92+r*.75,.9-Math.abs(sx)*.1-r*.55).sphere(r*.3,4,6,mixC(T.GL,[1,1,1],.4),1)}
    for(let i=0;i<7;i++)f(-1.2+i*.4,.88,.62+rn()*.1).sphere(.05,3,5,i%3?T.GL:T.AM,.85);for(const s of[-1,1])f(s*.2,.9,.55,cvRx(.3)).cyl(.03,.02,.3,5,T.RB);return}
  f(0,.38,1.02).box(3.2,.76,.76,T.MD);f(0,.13,.632).box(2.6,.26,.02,T.DK);f(0,.785,1).box(3.26,.05,.8,T.TR);
  for(const[sx,ya]of[[0,0],[-1.07,-.32],[1.07,.32]]){const s=f.sub(sx,.92,.98-Math.abs(sx)*.13,qMul(cvRy(ya),cvRx(-.55),q0()));
    s(0,0,0).box(1.02,.06,.5,T.TR);s(0,.034,0).box(.92,.012,.4,mixC(T.SC,T.GL,.35),.42);s(0,.044,.16).box(.84,.01,.03,T.GL,.97);
    if(!sx){s(0,.046,-.03).torus(.11,.009,16,3,mixC(T.GL,[1,1,1],.4),1);s(0,.046,-.03).box(.34,.008,.012,T.GL,.9);s(-.32,.044,-.04).box(.12,.01,.2,scaleC(T.GL,.6),.7);s(.32,.044,-.04).box(.12,.01,.2,scaleC(T.GL,.6),.7)}
    else for(let i=0;i<4;i++){const bw=.25+rn()*.5;s(-.4+bw/2,.044,.09-i*.07).box(bw,.01,.028,i===2?T.AM:mixC(T.GL,[1,1,1],.2),.9)}}
  for(let i=0;i<12;i++)f(-.66+i*.12,.82,.7).box(.08,.014,.07,i%5===1?T.AM:i%7===3?T.RD:[.3,.33,.38],i%5===1||i%7===3?.8:.25);
  for(const s of[-1,1]){f(s*.2,.88,.6).box(.05,.14,.05,T.DK);f(s*1.63,.5,1.02).box(.06,1,.8,T.TR)}f(0,.83,.6).box(.45,.04,.05,T.DK);
  f(.86,.86,.68,cvRx(-.4)).box(.06,.16,.05,T.MT);f(.86,.95,.65).box(.09,.04,.06,T.AM,.8);f(-.86,.83,.68).cyl(.06,.06,.04,8,T.RD,.7);
  if(T.line==='halcyon')f(0,.93,.6,cvRx(Math.PI/2)).torus(.24,.018,18,4,T.RB);
  if(T.line==='varkesh')for(const s of[-1,1])f(s*1.66,.45,1,cvRz(0)).box(.16,.9,.9,T.RB);
  if(T.line==='ostrova')for(const s of[-1,1])f(s*1.5,1.0,1.25).cyl(.09,0,.5,5,T.CR,.85);
  if(T.line==='pirate'){f(1.2,1.02,1.15).box(.46,.36,.36,T.mix[0]);f(1.2,1.02,.96).box(.36,.26,.012,mixC(T.SC,T.GR,.5),.55);f(-1.3,.86,.72).cyl(.07,.06,.14,7,[.7,.7,.66])}}
// the module console: a holo table on a pedestal, the line's own projection over it
function cvBrTable(g,T,rn){const x=0,z=.2,n=T.tabN,q=cvRy(Math.PI/n),k=n===4?1.4:n<=6?1.08:n<=9?1.03:1,G=T.GL,ns=n>=16?28:n,L=T.line;
  g.set(x,.05,z,q).cyl(1.02*k,.98*k,.1,n,T.DK);g.set(x,.42,z,q).cyl(.8*k,.62*k,.64,n,L==='brood'?T.TR:T.MD);g.set(x,.82,z,q).cyl(.7*k,1.1*k,.18,n,T.TR);g.set(x,.94,z,q).cyl(1.1*k,1.1*k,.07,n,L==='brood'?T.RB:T.MT);
  g.set(x,.982,z,q).cyl(.98*k,.98*k,.012,n,mixC(T.SC,G,.2),.35);g.set(x,.99,z,q).torus(1.02*k,.022,ns,3,G,.9);
  if(L==='pirate'){   // no holo aboard a Brigand: a stack of salvaged monitors and a chart lamp
    for(const[mx,mz,w,h,ya,c]of[[-.35,.25,.6,.46,.3,T.GR],[.45,.1,.5,.4,-.5,T.AM],[.05,-.5,.7,.5,3.3,G],[-.3,.3,.4,.3,.2,T.RD]]){const y=c===T.RD?1.63:1.0+h/2,f=cvFr(g,[x+mx,y,z+mz],cvRy(ya+Math.PI));f(0,0,0).box(w,h,.34,T.mix[(w*10|0)%6]);f(0,0,-.175).box(w-.1,h-.1,.012,mixC(T.SC,c,.5),.55);f(0,h/2-.12,-.183).box(w-.2,.03,.012,c,.95);f(-w/4,-.02,-.183).box(w/3,.03,.012,c,.8)}
    g.set(x+.75,1.01,z-.7).cyl(.1,.1,.04,8,T.DK);g.set(x+.75,1.2,z-.7).cyl(.015,.015,.4,5,T.MT);g.set(x+.68,1.4,z-.64).cyl(.09,.04,.1,8,T.LT,.9);return}
  for(const r of[.42,.72])g.set(x,.992,z,q).torus(r*k,.012,ns,3,scaleC(G,.85),.8);
  for(let i=0;i<(n===6?3:4);i++)g.set(x,.99,z,cvRy(i*Math.PI/(n===6?3:4))).box(1.9*(n===4?1.1:1),.008,.02,scaleC(G,.7),.65);
  g.set(x,1.01,z).cyl(.16,.11,.04,10,T.MT);g.set(x,1.035,z).cyl(.07,.07,.012,10,[.9,.97,1],1);
  for(let i=0;i<ns&&i<12;i++){const a=(i+.5)/Math.min(ns,12)*TAU;g.set(x+Math.cos(a)*1.06*k*.96,.99,z+Math.sin(a)*1.06*k*.96).box(.06,.02,.06,i%3?T.AC:T.AM,.7)}
  const hy=1.5;
  if(L==='ostrova'){g.set(x,hy+.2,z,cvRy(.4)).cyl(.2,0,.4,6,T.CR,.9);g.set(x,hy-.18,z,cvRy(.4)).cyl(0,.2,.36,6,scaleC(T.CR,.85),.9);
    for(let i=0;i<5;i++){const a=i/5*TAU+.3;g.set(x+Math.cos(a)*.55,hy-.1+(i%2)*.2,z+Math.sin(a)*.55,cvRy(a)).cyl(.05,0,.14,4,T.CR,.9);g.set(x+Math.cos(a)*.55,hy-.24+(i%2)*.2,z+Math.sin(a)*.55,cvRy(a)).cyl(0,.05,.14,4,T.CR,.9)}
    g.set(x,hy,z,cvRx(.3)).torus(.55,.006,6,3,G,.9)}
  else if(L==='varkesh'){   // a tactical plot: a grid, range bars, contact pins
    for(let i=-3;i<=3;i++){g.set(x+i*.2,1.2,z).box(.008,.008,1.2,scaleC(G,.8),.85);g.set(x,1.2,z+i*.2).box(1.2,.008,.008,scaleC(G,.8),.85)}
    for(const[px,pz,h,c]of[[.2,.3,.34,T.RD],[-.35,.1,.2,T.RD],[-.1,-.4,.26,G],[.4,-.2,.44,G],[0,0,.14,[1,1,1]]]){g.set(x+px,1.2+h/2,z+pz).box(.012,h,.012,c,.9);g.set(x+px,1.2+h,z+pz,cvRy(.78)).cyl(.045,0,.09,4,c,1)}}
  else if(L==='brood'){g.set(x,1.42,z).sphere(.34,6,9,mixC(T.PN,G,.75),.8);
    for(let i=0;i<5;i++){const a=i/5*TAU;g.set(x+Math.cos(a)*.42,1.3,z+Math.sin(a)*.42,qMul(cvRy(-a),cvRz(.35),q0())).box(.07,.7,.09,T.RB)}}
  else{   // a globe of rings with its traffic (Halcyon: a lens and a tilted ring)
    for(const[ax,az]of[[0,0],[Math.PI/2,0],[Math.PI/2,Math.PI/2]])g.set(x,hy,z,qMul(cvRy(az),cvRx(ax),q0())).torus(.3,.007,20,3,G,.9);
    g.set(x,hy,z).sphere(.08,5,8,mixC(G,[1,1,1],.5),1);g.set(x,hy,z,qMul(cvRz(.35),cvRx(.2),q0())).torus(.52,.006,24,3,scaleC(G,.9),.85);
    for(let i=0;i<4;i++){const a=i*1.7+.4;g.set(x+Math.cos(a)*.52,hy+Math.cos(a)*.17,z+Math.sin(a)*.5).box(.035,.035,.035,i?T.AM:T.RD,1)}
    if(L==='halcyon')g.set(x,1.12,z).torus(.9,.008,28,3,G,.8)}}
function cvBrBuild(g,line,pal,K){const R=CVBR.room,H=R.h,X=R.x,Z=R.z,T=cvBrSty(line,pal),rn=cvBrRng(991+line.charCodeAt(0)*7+line.length),L=T.line,o=T.org;
  const v=(c,a)=>scaleC(c,1-(a||T.v)+rn()*(a||T.v)*2),pc=c=>T.mix?v(T.mix[rn()*T.mix.length|0],.08):v(c);
  const Qd=(a,b,c,d,col,em,ctr)=>{g.T=null;g.quad(a,b,c,d,col,em,ctr)},bx=(x,y,z,w,h,d,col,em,q)=>g.set(x,y,z,q).box(w,h,d,col,em);
  const top=(x,y,z,w,d,col,em)=>Qd([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],col,em,[x,-50,z]);
  const pipe=(x,y,z,r,len,col,em)=>g.set(x,y,z,cvRx(Math.PI/2)).cyl(r,r,len,6,col,em,false);
  const PF=T.prof,xc=PF[PF.length-1][0],[w0,w1]=T.win,seams=[];
  // (graphics, 6 Dec 2026) a Troop Bay's socket is a hatchway into its compartment (IW_ART.troopBay): the wall opens there
  T.tb=[0,1,2].map(i=>typeof IW_ART!=='undefined'&&IW_ART.on&&IW_ART.troopBay&&K[i]==='troops'?1:0);const tbS=s=>T.tb[s>0?1:2];
  for(let i=0;i<CVBR_RZ.length-1;i++){const a=CVBR_RZ[i],b=CVBR_RZ[i+1],n=Math.round((b-a)/1.15);for(let j=0;j<n;j++)seams.push([a+(b-a)*j/n,a+(b-a)*(j+1)/n,i])}
  // deck: plates, a grated walkway from the helm aft and across to the side stations, lit edges
  bx(0,-.1,0,X*2+.4,.14,Z*2+.4,T.DK);
  for(let i=0;i<8;i++)for(let j=0;j<12;j++){const w=X/4,d=Z/6;top(-X+w*(i+.5),0,-Z+d*(j+.5),w-(o?0:.03),d-(o?0:.03),v(T.FL))}
  top(0,.012,.05,1.7,9.1,T.WK);top(0,.012,-1.6,6.4,1.3,T.WK);
  if(!o){for(let z=-4.4;z<4.6;z+=.26)top(0,.02,z,1.56,.05,scaleC(T.WK,.6));for(let x=-3.1;x<3.2;x+=.26)if(Math.abs(x)>.9)top(x,.02,-1.6,.05,1.16,scaleC(T.WK,.6));
    for(const s of[-1,1]){top(s*.88,.022,2.75,.05,3.7,T.AC,.6);top(s*.88,.022,-3.4,.05,2.2,T.AC,.6);top(s*2.05,.022,-.93,2.3,.04,T.AC,.5);top(s*2.05,.022,-2.27,2.3,.04,T.AC,.5)}}
  else for(let i=0;i<26;i++){const a=rn()*TAU,r=.3+rn()*.5;g.set((rn()-.5)*7.6,.01,(rn()-.5)*11.5,cvRy(a),1,.04,.7).sphere(r,3,7,v(T.WK,.2))}
  // walls: the cross-section skinned panel by panel, the forward bay open as side windows where the line has them
  for(const[za,zb,sp]of seams)for(const s of[1,-1]){const sw=sp===3&&T.sideWin[s>0?0:1];
    for(let i=0;i<PF.length-1;i++){const[x0,y0]=PF[i],[x1,y1]=PF[i+1],ym=(y0+y1)/2;if(sw&&ym>1.05&&ym<2.45)continue;if(tbS(s)&&sp===1&&za>-2.8&&zb<-.4&&ym<2.45)continue;if(sp===3&&T.slit&&ym>1.05&&ym<2.45){for(const[a,b]of[[y0,T.slit[0]],[T.slit[1],y1]])Qd([s*x0,a,za],[s*x0,a,zb],[s*x0,b,zb],[s*x0,b,za],pc(T.PN),0,[s*40,1.5,(za+zb)/2]);continue}
      Qd([s*x0,y0,za],[s*x0,y0,zb],[s*x1,y1,zb],[s*x1,y1,za],pc(ym<1.05?T.LO:ym<2.45?T.PN:T.UP),0,[s*40,1.5,(za+zb)/2])}
    Qd([s*xc,H,za],[s*xc,H,zb],[0,H,zb],[0,H,za],v(T.CE),0,[0,50,0]);
    if(!sw&&!o&&!(sp===3&&T.slit)&&!(sp===1&&za<-.7&&zb>-2.5))bx(s*(X-.012),1.75,(za+zb)/2,.024,1.2,zb-za-.12,pc(scaleC(T.PN,L==='freehold'?.9:1.04)))}
  for(const s of[1,-1]){const sw=T.sideWin[s>0?0:1];
    const rl=(x,y,w,h,col,em)=>{const z1=sw?3.3:Z;if(tbS(s)){bx(x,y,(-Z-2.75)/2,w,h,Z-2.75,col,em);bx(x,y,(z1-.45)/2,w,h,z1+.45,col,em)}else bx(x,y,sw?-1.65:0,w,h,sw?9.9:Z*2,col,em)};
    rl(s*(X-.035),1.05,.07,.07,o?T.RB:T.TR);bx(s*(X-.035),2.45,sw?-1.65:0,.07,.07,sw?9.9:Z*2,o?T.RB:T.TR);
    if(!o)rl(s*(X-.08),.98,.012,.03,T.AC,.65);
    if(sw){bx(s*(X-.02),1.02,4.95,.2,.1,3.3,o?T.RB:T.TR);bx(s*(X-.02),2.48,4.95,.2,.1,3.3,o?T.RB:T.TR);for(const z of[4.4,5.5])bx(s*(X-.03),1.75,z,.1,1.4,o?.14:.07,o?T.RB:T.TR,0,o?cvRx(z>5?.12:-.12):null)}
    bx(s*(X-.1),1.75,Z-.1,.22,1.5,.22,o?T.RB:T.TR)}
  // ribs and deckhead beams on the cross-section
  const hoop=(z,t,d,col)=>{for(let i=0;i<PF.length-1;i++){const[x0,y0]=PF[i],[x1,y1]=PF[i+1],dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy),a=Math.atan2(dy,dx),cx=(x0+x1)/2-dy/l*d/2,cy=(y0+y1)/2+dx/l*d/2;
      for(const s of[1,-1])g.set(s*cx,cy,z,cvRz(s*a)).box(l+d*.6,d,t,col)}bx(0,H-d/2,z,xc*2,d,t,col)};
  for(const z of[-3.9,.7,3.3])hoop(z,T.rib[0],T.rib[1],T.RB);hoop(-Z+.04,T.rib[0],T.rib[1]*.7,T.RB);hoop(Z-.04,T.rib[0],T.rib[1]*.7,T.RB);
  // the forward frame round the canopy: sill, header, brow, mullions, an overhead panel
  bx(0,w0/2,Z+.1,X*2+.4,w0,.2,T.LO);bx(0,(w1+H)/2,Z+.1,X*2+.4,H-w1,.2,T.UP);
  bx(0,w0-.03,Z-.08,X*2,.08,.3,o?T.RB:T.TR);bx(0,w1+.03,Z-.08,X*2,.08,.3,o?T.RB:T.TR);
  bx(0,(w1+H)/2+.03,Z-.33,xc*2+.5,.06,.94,T.UP,0,cvRx(.8));
  for(const[mx,mw,lean]of T.mull)bx(mx,(w0+w1)/2,Z-.02,mw,(w1-w0)*1.04,o?.2:.14,o?T.RB:T.TR,0,cvRz(lean));
  if(!o){const f=cvFr(g,[0,w1+.29,Z-.4],cvRx(.8));f(0,-.04,0).box(2.4,.05,.5,T.TR);for(let i=0;i<14;i++)f(-1.04+i*.16,-.075,(i%2)*.12-.06).box(.09,.02,.07,i%4===0?T.AM:i%5===2?T.GL:[.28,.3,.34],i%4===0||i%5===2?.85:.2)}
  // aft bulkhead: plates, the hatch to starboard, lockers to port, a status board over the spine station
  if(T.tb[0]){for(const s of[-1,1])bx(s*(X+.2+.75)/2,H/2,-Z-.1,X+.2-.75,H,.2,T.LO);bx(0,(H+2.15)/2,-Z-.1,1.5,H-2.15,.2,T.LO)}else bx(0,H/2,-Z-.1,X*2+.4,H,.2,T.LO);
  for(let i=0;i<8;i++){const w=X/4,x=-X+w*(i+.5);if(Math.abs(x)<1||o)continue;bx(x,1.75,-Z+.012,w-.1,1.3,.024,pc(T.PN));bx(x,.5,-Z+.012,w-.1,.9,.024,pc(T.LO))}
  if(o){g.set(2.9,1.15,-Z+.05,cvRx(Math.PI/2)).torus(.85,.2,10,5,T.RB);g.set(2.9,1.15,-Z+.03,cvRx(Math.PI/2)).cyl(.8,.8,.04,10,T.DK);for(let i=0;i<5;i++)g.set(2.9,1.15,-Z+.07,cvRz(i/5*Math.PI)).box(1.5,.05,.03,scaleC(T.PN,.6));
    for(let i=0;i<7;i++){const r=.16+rn()*.14;g.set(-3.6+rn()*1.6,r*.8,-Z+.3+rn()*.3).sphere(r,5,8,mixC(T.PN,T.GL,.35+rn()*.3),.45)}}
  else{const hx=2.9,hz=-Z+.06;bx(hx,1.15,hz,1.36,2.3,.12,T.TR);bx(hx,1.1,hz+.065,1.04,2.1,.03,v(T.MD,.03));bx(hx,1.1,hz+.085,.03,2.06,.012,T.DK);bx(hx,1.55,hz+.085,.5,.22,.012,T.SC,.1);
    bx(hx,2.22,hz+.07,1,.07,.02,L==='varkesh'||L==='pirate'?T.AM:T.GR,.9);bx(hx+.84,1.25,hz+.03,.14,.2,.05,T.DK);bx(hx+.84,1.28,hz+.06,.08,.05,.012,T.GR,.9);
    if(L!=='halcyon'&&L!=='ostrova')for(let i=0;i<7;i++)top(hx-.6+i*.2,.024,-Z+.52,.11,.3,i%2?[.08,.08,.08]:T.AM,i%2?0:.45);else top(hx,.024,-Z+.5,1.3,.05,T.AC,.7);
    if(L!=='pirate')for(let i=0;i<3;i++){const lx=-3.5+i*.6;bx(lx,1,-Z+.16,.57,2,.32,T.MD);bx(lx,1,-Z+.33,.5,1.9,.02,v(T.PN,.04));for(let j=0;j<3;j++)bx(lx,1.7-j*.07,-Z+.345,.3,.025,.012,T.DK);bx(lx+.18,1,-Z+.35,.03,.16,.03,T.MT);bx(lx-.14,1.84,-Z+.345,.1,.04,.012,i===1?T.AM:T.AC,.7)}}
  if(o)for(let i=0;i<5;i++)g.set(-.9+i*.45,2.4+(i%2)*.12,-Z+.08).sphere(.13+(i%3)*.03,4,7,i%2?T.GL:mixC(T.PN,T.GL,.5),.85);else cvBrScreen(cvFr(g,[0,2.42,-Z+.06],cvRy(Math.PI)),2.3,.52,T,T.GL,1,rn);
  // deckhead: a service spine, the lights, a projector over the table
  if(L==='halcyon')bx(0,H-.04,-.4,.7,.08,Z*2-1.4,T.RB);else if(!o){bx(0,H-.08,-.4,.56,.16,Z*2-1.4,T.TR);for(const s of[-1,1]){pipe(s*.4,H-.1,-.4,.045,Z*2-1.4,s>0?T.MT:[.5,.36,.22]);pipe(s*(xc-.25),H-.14,0,.06,Z*2-.2,T.MT)}}
  g.set(0,H-.1,.2).cyl(.3,.46,.2,T.tabN>=16?16:T.tabN,T.TR);g.set(0,H-.215,.2).cyl(.22,.22,.03,10,mixC(T.GL,[1,1,1],.3),.95);
  cvBrLamps(g,T,rn,bx,top);
  // side walls between the stations: displays, pipework, a breaker cabinet, a jump seat
  cvBrWalls(g,T,rn,bx,pipe);
  cvBrHelm(g,T,rn);cvBrTable(g,T,rn);
  const pos=[[0,-5.2,Math.PI,1.4],[3.6,-1.6,Math.PI/2,1],[-3.6,-1.6,-Math.PI/2,1]];for(let i=0;i<3;i++)if(T.tb[i])IW_ART.troopBay(g,T,rn,i);else cvBrGunner(g,T,rn,pos[i][0],pos[i][1],pos[i][2],pos[i][3],K[i]);
  cvBrExtras(g,T,rn,bx,top,pipe);
  const glow=[[0,1.5,.2,T.GL,.24,3],[0,1.1,5.7,T.GL,.2,2.5],[0,1.75,6.6,[.55,.65,.9],.3,5]];for(let i=0;i<3;i++)if(T.tb[i]){const c=IW_ART.troopBayAt(i);glow.push([c[0],1.9,c[1],T.LT,.42,3.4],[c[2],1.6,c[3],[1,.3,.22],.3,2])}else if(K[i])glow.push([pos[i][0]*1.15,1.3,pos[i][1]*1.1,cvBrModCol(K[i],T),.3,2.2]);
  cvBrLight(g.d,T,glow);return T}
function cvBrLamps(g,T,rn,bx,top){const H=CVBR.room.h,L=T.line,xc=T.prof[T.prof.length-1][0];
  if(L==='halcyon'){for(const[z,r]of[[.2,1.25],[4.6,.75],[-4.6,.75]]){g.set(0,H-.05,z).torus(r,.07,24,3,T.RB);g.set(0,H-.1,z).torus(r,.035,24,3,T.LT,1)}
    for(const s of[-1,1])for(const z of[-5.2,-2.6,0,2.6,5.2]){g.set(s*2.9,H-.02,z).cyl(.2,.24,.04,10,T.RB,0,false);g.set(s*2.9,H-.045,z).cyl(.15,.15,.012,10,T.LT,.95)}return}
  if(L==='varkesh'){for(const s of[-1,1])for(const z of[-5.2,-1.6,2,5]){bx(s*2.2,H-.06,z,.5,.12,1.1,T.RB);bx(s*2.2,H-.13,z,.3,.03,.9,T.LT,.95);for(let i=-2;i<=2;i++)bx(s*2.2,H-.15,z+i*.2,.36,.03,.03,T.DK)}
    for(const z of[-2.75,-.45,4.4])bx(0,H-.3,z,.12,.12,.12,T.RD,.9);return}
  if(L==='ostrova'){for(const s of[-1,1])for(const z of[-5.2,-1.6,2,5]){g.set(s*2,H-.05,z,cvRy(.5)).cyl(.2,.26,.1,6,T.TR);g.set(s*2,H-.3,z,cvRy(.5)).cyl(0,.14,.42,6,T.LT,.95)}
    for(const z of[-2.6,3])g.set(0,H-.32,z).cyl(0,.1,.34,5,T.CR,.9);return}
  if(L==='pirate'){for(const[x,z,c]of[[-1.8,-4.6,T.LT],[2,-2.2,T.LT],[-2.2,1.6,[1,.7,.4]],[1.7,4.4,T.LT],[0,-3,[.9,1,.8]]]){const d=.3+rn()*.35;bx(x,H-d/2,z,.02,d,.02,T.DK);g.set(x,H-d-.07,z).sphere(.09,5,8,c,1);g.set(x,H-d,z).cyl(.11,.04,.06,7,T.TR)}
    bx(2.6,H-.06,2.2,.3,.08,1.3,T.TR);bx(2.6,H-.11,2.2,.2,.02,1.1,T.LT,.9);
    for(let i=0;i<9;i++){const z=-6+i*1.45,sag=.1+rn()*.16;bx(-3,H-.08-sag/2,z+.72,.03,.03,1.5,[.1,.1,.1],0,cvRx((i%2?1:-1)*sag/1.45))}return}
  if(L==='brood'){for(const s of[-1,1])for(const z of[-5,-2.4,.2,2.8,5.2]){const r=.16+rn()*.1;g.set(s*(1.8+rn()*.8),H-.1,z+rn()*.5).sphere(r,5,7,T.LT,.95);g.set(s*2.2,H-.05,z).cyl(.4,.2,.1,7,T.TR)}
    for(let i=0;i<10;i++)g.set((rn()-.5)*6,H-.06,(rn()-.5)*12).sphere(.07,3,5,T.GL,.9);
    for(const s of[-1,1])g.set(s*.5,H-.1,0,cvRx(Math.PI/2)).cyl(.09,.09,12.6,6,T.RB,0,false);return}
  for(const s of[-1,1])for(const z of[-5.25,-1.6,2,4.95]){bx(s*2.2,H-.05,z,.5,.1,1.7,T.TR);bx(s*2.2,H-.105,z,.32,.02,1.5,T.LT,.95)}
  for(const z of[-5.3,-2.7,-.5,2,4.5])bx(1.1,H-.13,z,.5,.05,.08,T.MT)}
function cvBrWalls(g,T,rn,bx,pipe){const X=CVBR.room.x,Z=CVBR.room.z,L=T.line,o=T.org;if(o){
    for(const s of[-1,1])for(const z of[-5.3,2]){for(let i=0;i<3;i++)g.set(s*(X-.05),1.3+i*.4,z+(i-1)*.5).sphere(.22-i*.03,5,8,mixC(T.PN,T.GL,.4),.5);
      for(const dz of[-.9,0,.9])bx(s*(X-.08),1.75,z+dz,.16,1.5,.1,T.RB,0,cvRx(dz*.15))}return}
  // starboard: the chart display forward, pipework and a valve aft
  if(L==='halcyon'){const f=cvFr(g,[X-.03,1.75,2],cvRy(Math.PI/2));f(0,0,0,cvRx(Math.PI/2)).torus(.56,.05,24,4,T.RB);f(0,0,-.01,cvRx(Math.PI/2)).cyl(.54,.54,.03,24,mixC(T.SC,T.GL,.4),.45);f(0,0,-.035,cvRx(Math.PI/2)).torus(.34,.008,20,3,T.GL,.95);f(0,0,-.035,cvRx(Math.PI/2)).torus(.16,.008,14,3,T.GL,.95);f(0,0,-.03).box(.9,.012,.012,T.GL,.9);f(.2,.14,-.035).box(.05,.05,.012,T.AM,1)}
  else cvBrScreen(cvFr(g,[X-.05,1.75,2],cvRy(Math.PI/2)),1.7,.9,T,T.GL,1,rn);
  for(let i=0;i<3;i++)pipe(X-.09,1.3+i*.17,-5.25,.045,2.5,i===1?[.5,.36,.22]:T.MT);
  for(const z of[-6,-4.5])bx(X-.09,1.47,z,.12,.5,.08,T.TR);g.set(X-.17,1.47,-5.2,cvRz(Math.PI/2)).torus(.1,.018,10,3,T.RD);bx(X-.12,1.47,-5.2,.1,.03,.03,T.MT);
  bx(X-.06,2.05,-5.25,.1,.3,.5,T.MD);g.set(X-.12,2.05,-5.25,cvRz(Math.PI/2)).cyl(.1,.1,.02,10,[.85,.86,.82],.5);
  // port: the systems display forward with a jump seat under it, a breaker cabinet and an extinguisher aft
  cvBrScreen(cvFr(g,[-X+.05,1.8,2],cvRy(-Math.PI/2)),1.5,.8,T,L==='varkesh'?T.AM:T.GR,1,rn);
  bx(-X+.08,.62,2,.14,.5,.6,T.LE);bx(-X+.04,.62,2,.06,.6,.7,T.TR);
  bx(-X+.11,1.6,-5.5,.22,1.1,.9,T.MD);bx(-X+.23,1.6,-5.5,.02,1,.8,scaleC(T.MD,1.12));bx(-X+.245,1.6,-5.5,.012,.96,.02,T.DK);
  for(let i=0;i<6;i++)bx(-X+.245,1.95-(i>>1)*.14,-5.75+(i%2)*.5,.012,.05,.1,[T.GR,T.AM,T.GR,T.GR,T.RD,T.GR][i],.9);
  g.set(-X+.14,1.3,-4.4).cyl(.08,.08,.46,8,[.75,.16,.12]);g.set(-X+.14,1.58,-4.4).cyl(.03,.03,.1,6,T.DK);
  // flanks of the side stations: a conduit down the wall and a small status panel either side
  for(const s of[-1,1])for(const z of[-3.2,0]){bx(s*(X-.05),1.9,z,.06,.34,.5,T.TR);bx(s*(X-.085),1.9,z,.012,.24,.4,T.SC,.1);for(let i=0;i<3;i++)bx(s*(X-.092),1.98-i*.08,z,.012,.03,.1+rn()*.2,[T.GL,T.AM,T.GR][i],.9);bx(s*(X-.06),.6,z-.45,.08,1.1,.08,T.MT)}}
// what makes each line its own
function cvBrExtras(g,T,rn,bx,top,pipe){const R=CVBR.room,X=R.x,Z=R.z,H=R.h,L=T.line,[w0,w1]=T.win;
  if(L==='halcyon'){   // a nav ring in the canopy, teal lines in the hoops, lens ports aft
    g.set(0,1.75,Z-.12,cvRx(Math.PI/2)).torus(.5,.008,32,3,T.GL,.9);g.set(0,1.75,Z-.12,cvRx(Math.PI/2)).torus(.62,.004,32,3,scaleC(T.GL,.7),.8);for(let i=0;i<4;i++)g.set(Math.cos(i*Math.PI/2)*.56,1.75+Math.sin(i*Math.PI/2)*.56,Z-.12).box(i%2?.012:.1,i%2?.1:.012,.012,T.GL,.95);
    for(const z of[-3.9,.7,3.3])for(const s of[-1,1])bx(s*(X-.105),1.75,z,.012,1.3,.03,T.GL,.85);
    for(const x of[-1.75,1.75]){g.set(x,1.6,-Z+.04,cvRx(Math.PI/2)).torus(.3,.04,18,4,T.RB);g.set(x,1.6,-Z+.03,cvRx(Math.PI/2)).cyl(.29,.29,.03,18,mixC(T.SC,T.GL,.45),.5);g.set(x,1.6,-Z+.05,cvRx(Math.PI/2)).torus(.16,.008,14,3,T.GL,.95)}
    for(const s of[-1,1])top(s*(X-.75),.014,0,.05,Z*2-.6,T.GL,.7);return}
  if(L==='varkesh'){   // an armoured visor over the slit canopy, wedge braces, vision slits, ammunition lockers, hazard bands
    for(let i=0;i<3;i++)bx(0,w1+.02-i*.02,Z-.2-i*.13,X*2-.6,.04,.26,T.RB,0,cvRx(-.5));
    for(const z of[-3.9,.7,3.3])for(const s of[-1,1]){bx(s*(X-.32),.3,z,.6,.12,.3,T.RB,0,cvRz(s*.78));for(const y of[.9,1.5,2.1])bx(s*(X-.21),y,z,.03,.06,.2,T.MT)}
    for(const s of[-1,1]){for(const y of[1.5,2])bx(s*(X-.06),y,4.95,.16,.14,3.1,T.RB);for(const z of[3.55,4.4,5.5,6.35])bx(s*(X-.06),1.75,z,.16,.5,.18,T.RB);
      for(let i=0;i<2;i++){const z=4.1+i*1.5;bx(s*(X-.16),.5,z,.3,.9,1.2,T.MD);bx(s*(X-.32),.5,z,.02,.76,1.06,scaleC(T.MD,1.12));bx(s*(X-.335),.78,z,.012,.1,.7,T.AM,.6);bx(s*(X-.335),.4,z,.012,.04,.3,T.DK)}
      for(let i=0;i<8;i++)top(s*(3.6-.52+i*.15),.024,-.8,.08,.22,i%2?[.07,.07,.07]:T.AM,i%2?0:.45)}
    for(let i=0;i<9;i++)top(-.6+i*.15,.024,-4.5,.08,.22,i%2?[.07,.07,.07]:T.AM,i%2?0:.45);
    for(const s of[-1,1])bx(s*1.3,H-.1,0,.34,.2,Z*2-.3,T.RB);return}
  if(L==='ostrova'){   // a lattice canopy, spires on the ribs, crystal clusters in the corners and by the helm
    for(let i=0;i<6;i++){const x=-3.8+i*1.52;bx(x,(w0+w1)/2,Z-.02,.07,1.62,.1,T.RB,0,cvRz(i%2?.5:-.5))}
    for(const z of[-3.9,.7,3.3])for(const s of[-1,1]){g.set(s*(X-.2),2.2,z).cyl(.07,0,.5,4,T.CR,.85);g.set(s*(X-.2),1.84,z).cyl(0,.07,.22,4,T.CR,.85);bx(s*(X-.17),1.0,z,.012,1.6,.04,T.GL,.8)}
    for(const[cx,cz]of[[-4,-6],[4.05,-6.05],[-3.9,3.9],[3.9,3.9]])for(let i=0;i<5;i++){const h=.5+rn()*1.1,a=rn()*TAU,d=rn()*.3;g.set(cx+Math.cos(a)*d,h/2,cz+Math.sin(a)*d,qMul(cvRy(a),cvRz((rn()-.5)*.5),q0())).cyl(.07+rn()*.05,0,h,5,i%2?T.CR:scaleC(T.CR,.75),.8)}
    for(const s of[-1,1])for(const z of[4.4,5.5])bx(s*(X-.03),1.75,z,.06,1.6,.07,T.RB,0,cvRx(z>5?.35:-.35));
    for(const s of[-1,1])top(s*(X-.9),.014,0,.04,Z*2-.6,T.GL,.7);return}
  if(L==='pirate'){   // plate welded over a pane, patches, crates, a barrel, a line of salvaged lamps
    bx(-3.6,(w0+w1)/2,Z-.03,2,1.5,.06,T.mix[0],0,cvRz(.03));bx(-3.6,1.8,Z-.07,1.3,.1,.02,T.DK);for(const[px,py]of[[-4.4,1.2],[-2.75,1.25],[-4.4,2.3],[-2.75,2.32]])bx(px,py,Z-.07,.06,.06,.03,T.MT);
    bx(.7,1.7,Z-.05,.05,1.5,.05,T.MT,0,cvRz(.9));
    for(let i=0;i<14;i++){const s=i%2?1:-1,z=-6+rn()*9,y=.4+rn()*2.2;if(T.tb&&T.tb[s>0?1:2]&&z>-3.4&&z<.2){rn();rn();rn();rn();continue}bx(s*(X-.02),y,z,.03,.3+rn()*.5,.4+rn()*.7,v0(T,rn),0,cvRx((rn()-.5)*.3))}
    bx(-4.05,.35,-6.05,.9,.7,.9,T.mix[2]);bx(-3.9,1,-6.1,.7,.6,.7,T.mix[0],0,cvRy(.3));bx(-3.2,.25,-5.95,.6,.5,.6,T.mix[3],0,cvRy(-.2));for(const y of[.2,.5])bx(-4.05,y,-5.59,.92,.04,.012,T.DK);
    g.set(-4.15,.45,-5.25).cyl(.3,.3,.9,10,[.3,.36,.34]);for(const y of[.2,.7])g.set(-4.15,y,-5.25).torus(.3,.02,10,3,T.MT);
    for(let i=0;i<10;i++){const z=-6.2+i*.5;bx(X-.06,2.62-Math.sin(i/9*Math.PI)*.14,z,.02,.02,.5,[.1,.1,.1]);g.set(X-.07,2.56-Math.sin(i/9*Math.PI)*.14,z).sphere(.04,4,6,[T.AM,T.RD,T.GR,[.5,.7,1]][i%4],1)}
    for(const[x,z,a]of[[-2.1,3.5,.4],[2.3,-3.8,-.3],[1.6,2.6,1.2]])top(x,.016,z,.9,.7,T.mix[(x*3|0)&3]);
    pipe(1.5,H-.1,0,.07,Z*2-.3,[.42,.24,.15]);pipe(-.9,H-.12,-1,.05,9,T.MT);return}
  if(L==='brood'){   // membranes webbed in the canopy, tendons, egg sacs
    for(const s of[-1,1]){bx(s*4,(w0+w1)/2,Z-.03,.09,1.7,.1,T.RB,0,cvRz(s*.7));for(const z of[-3.9,.7,3.3])g.set(s*(X-.5),.35,z).sphere(.36,5,8,T.TR)}
    for(let i=0;i<8;i++){const s=i%2?1:-1,z=-6+i*1.5;bx(s*(X-.5),H-.5,z,.07,1.3,.07,T.RB,0,cvRz(s*.9))}
    for(const[x,z]of[[-3.9,5.9],[3.9,5.9],[1.5,-6.1],[-1.6,-6.2]])for(let i=0;i<4;i++){const r=.14+rn()*.12;g.set(x+(rn()-.5)*.5,r*.8,z+(rn()-.5)*.4).sphere(r,5,8,mixC(T.PN,T.GL,.3+rn()*.3),.5)}
    for(const s of[-1,1])for(let z=-6;z<6.2;z+=1.2)g.set(s*(X-.9+rn()*.2),.03,z).sphere(.07,3,5,T.GL,.9);return}
  // freehold: a second layer of plate, rivet strips, grab rails, stencil bands, a cable tray, kit bags' lockers under the windows
  for(const s of[-1,1]){for(const z of[-5.25,2]){bx(s*(X-.03),.52,z,.06,.8,2.2,scaleC(T.LO,1.12));bx(s*(X-.065),.52,z,.012,.5,1.7,scaleC(T.LO,.9));for(let i=0;i<6;i++)bx(s*(X-.065),.86,z-1+i*.4,.012,.03,.03,T.MT)}
    bx(s*(X-.14),1.22,2,.04,.04,2.3,T.MT);for(const z of[1,3])bx(s*(X-.08),1.22,z,.14,.04,.04,T.MT);
    bx(s*(X-.014),2.3,-5.25,.012,.1,2.3,T.AC,.5);bx(s*(X-.014),2.3,2,.012,.1,2.3,T.AC,.5);
    for(const z of[-3.9,.7,3.3])for(const y of[.4,1,1.6,2.2])bx(s*(X-.15),y,z,.02,.05,.2,T.MT);
    for(let i=0;i<2;i++){const z=4.15+i*1.5;bx(s*(X-.15),.42,z,.3,.84,1.3,T.MD);bx(s*(X-.31),.42,z,.02,.74,1.2,scaleC(T.MD,1.1));bx(s*(X-.325),.6,z,.012,.04,.3,T.DK);bx(s*(X-.325),.75,z+.4,.012,.06,.16,T.AC,.6)}}
  bx(-1.3,H-.1,-.4,.5,.04,Z*2-1.4,T.MT);for(let i=0;i<3;i++)pipe(-1.45+i*.15,H-.06,-.4,.035,Z*2-1.4,[[.1,.1,.1],[.5,.36,.22],[.15,.2,.3]][i]);
  for(let z=-5.6;z<5;z+=1.3)bx(-1.3,H-.07,z,.6,.1,.05,T.TR);
  for(const s of[-1,1])for(const sx of[-1,1])bx(s*2.3+sx*.3,(w0+w1)/2+.52,Z-.04,.4,.05,.1,T.TR,0,cvRz(sx*.78))}
function v0(T,rn){return scaleC(T.mix[rn()*T.mix.length|0],.85+rn()*.3)}
// baked light: corners and the foot of the walls fall away, the deck under the lamps lifts, screens and windows spill their colour
function cvBrLight(d,T,glow){const R=CVBR.room,sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
  for(let i=0;i<d.length;i+=10){if(d[i+9]>.3)continue;const x=d[i],y=d[i+1],z=d[i+2],dw=Math.min(R.x-Math.abs(x),R.z-Math.abs(z));
    const f=(1-.3*(1-sm(0,1.3,dw)))*(1-.22*(1-sm(0,.7,y))*(1-sm(0,1.6,dw)))*(1-.28*sm(2.3,3.1,y))*(y<1.3?1+.2*Math.exp(-((Math.abs(x)-2.1)**2)/2.5):1);
    let r=0,gg=0,b=0;for(const[gx,gy,gz,c,k,rad]of glow){const q=k*Math.exp(-((x-gx)**2+(y-gy)**2+(z-gz)**2)/(rad*rad));r+=c[0]*q;gg+=c[1]*q;b+=c[2]*q}
    const l=(d[i+6]+d[i+7]+d[i+8])/3+.08;d[i+6]=d[i+6]*f+l*r;d[i+7]=d[i+7]*f+l*gg;d[i+8]=d[i+8]*f+l*b}}
function cvBrMesh(P){const fac=S.unb?'pirate':P.faction,K=cvKit(null,fac)||cvFit(P.cvm),line=cvBrLine(fac),pal=mdlPal(line==='freehold'?fmFac(fac):line),key='cvbr'+fac+K.join(',')+(pal.c[5]||[]).map(x=>Math.round(x*99)).join('.');if(MESH[key])return MESH[key];
  const g=new GB(),T=cvBrBuild(g,line,pal,K),m=g.upload();m.sun=T.sun;m.amb=T.amb;return MESH[key]=m}

// ---- standing up, walking, using a station
function cvBrEnter(){const P=S.player,p=W.player;if(P.cls!=='corvette'||P.docked||W.dead||!p)return'Walk the bridge of your corvette in flight.';if(W.cvSeat)cvSeatLeave(true);cvConToggle(false);
  W.cvBr={x:0,z:4.2,yaw:Math.PI,pitch:0,q:{...p.q},vx:p.vx,vy:p.vy,vz:p.vz,keys:{}};cam.snap=true;SFX.clunk();try{const g=$('gl');if(g&&g.requestPointerLock&&!document.pointerLockElement)g.requestPointerLock()}catch(e){}return'You stand up from the helm. W A S D walk, the mouse looks, F uses a station (F at the helm, or '+kb('cvleave')+', takes it again). Esc frees the cursor.'}
function cvBrLeave(quiet){const B=W&&W.cvBr;if(!B)return;W.cvBr=null;try{if(document.pointerLockElement)document.exitPointerLock()}catch(e){}cvConToggle(false);cam.snap=true;if(!quiet){SFX.clunk();flash('Back at the helm.')}}
function cvBrNear(){const B=W.cvBr;if(!B)return null;let best=null,bd=CVBR.use;for(const s of cvBrStations(S.player)){const d=Math.hypot(s.x-B.x,s.z-B.z);if(d<bd){bd=d;best=s}}return best}
function cvBrUse(){const s=cvBrNear();if(!s)return;if(s.id==='helm'){cvBrLeave();return}if(s.id==='con'){cvConToggle(true);return}
  if(s.seat){const B=W.cvBr,m=cvSeatTake(s.i);if(W.cvSeat){W.cvSeat.fromBr={x:B.x,z:B.z,yaw:B.yaw};W.cvSeat.q=B.q;W.cvSeat.vx=B.vx;W.cvSeat.vy=B.vy;W.cvSeat.vz=B.vz;W.cvBr=null}flash(m.replace('You leave the helm for','You sit at').replace(/F or \S+ to go back\./,'F to stand up.'));return}
  flash(`${s.name}: run it from the module console.`)}
// leaving a gunner's seat taken from the deck puts you back on the deck
{const o=cvSeatLeave;cvSeatLeave=function(quiet){const G=W&&W.cvSeat,back=G&&G.fromBr;const r=o.apply(this,arguments);if(back&&!quiet){const p=W.player;W.cvBr={x:back.x,z:back.z,yaw:back.yaw,pitch:0,q:G.q,vx:G.vx,vy:G.vy,vz:G.vz,keys:{}};flash('Back on the deck.')}return r}}
// input on the deck: our own key state (the game's flight keys are held off), mouse look
addEventListener('keydown',ev=>{const B=W&&W.cvBr;if(!B||!running)return;const t=ev.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'))return;
  if(cvConOpen()&&ev.code!=='Escape'&&ev.code!==keyPh('act'))return;B.keys[ev.code]=true;
  if(!ev.repeat&&keyOf(ev.code)==='Minus'){cvBrLeave();ev.stopImmediatePropagation();ev.preventDefault();return}
  if(!ev.repeat){if(ev.code==='Escape'){if(cvConOpen())cvConToggle(false)}   /* (user) Esc only frees the cursor: F at the helm (E before 8 Dec 2026), or the leave-seat key, takes the helm */else if(ev.code===keyPh('act')){if(cvConOpen())cvConToggle(false);else cvBrUse()}}
  if(!['F11','Tab'].includes(ev.code)){ev.stopImmediatePropagation();ev.preventDefault()}},true);
addEventListener('keyup',ev=>{const B=W&&W.cvBr;if(B){B.keys[ev.code]=false;ev.stopImmediatePropagation()}},true);
// (user) the mouse turns you without holding a button: the cursor is captured as you stand up (and with a click), and even
// while it is free (after Esc) moving it still turns you
addEventListener('mousemove',ev=>{const B=W&&W.cvBr;if(!B||cvConOpen())return;const k=.0024;if(document.pointerLockElement){B.yaw-=ev.movementX*k;B.pitch=clamp(B.pitch-ev.movementY*k,-1.2,1.2)}else{B.yaw-=(ev.movementX||0)*k*1.4;B.pitch=clamp(B.pitch-(ev.movementY||0)*k*1.4,-1.2,1.2)}ev.stopImmediatePropagation()},true);
addEventListener('mousedown',ev=>{const B=W&&W.cvBr;if(!B||cvConOpen())return;const g=$('gl');if(ev.target===g){try{if(!document.pointerLockElement&&g.requestPointerLock)g.requestPointerLock()}catch(e){}ev.stopImmediatePropagation();ev.preventDefault()}},true);
// each frame: the autopilot holds course; you walk the deck
{WORLD_H.on(null,o=>function(dt){const r=o.apply(this,arguments);try{const B=W&&W.cvBr,p=W&&W.player;if(B){if(!p||S.player.cls!=='corvette'||S.player.docked||W.dead||!p.alive){cvBrLeave(true);return r}
    qCopy(p.q,B.q);p.vx=B.vx;p.vy=B.vy;p.vz=B.vz;if(cvConOpen())return r;const K=B.keys,f=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0),s=(K.KeyD?1:0)-(K.KeyA?1:0);
    if(K.ArrowLeft)B.yaw+=1.8*dt;if(K.ArrowRight)B.yaw-=1.8*dt;const sy=Math.sin(B.yaw),cy=Math.cos(B.yaw),v=CVBR.walk*dt*((f&&s)?.71:1);
    let nx=B.x+(sy*f-cy*s)*v,nz=B.z+(cy*f+sy*s)*v;{const q=cvBrWalkOK(B,nx,nz);nx=q[0];nz=q[1]}
    for(const[x0,z0,hw,hd]of cvBrSolids(S.unb?'pirate':S.player.faction)){const hw2=hw+CVBR.body,hd2=hd+CVBR.body;if(Math.abs(nx-x0)<hw2&&Math.abs(nz-z0)<hd2){if(Math.abs(B.x-x0)>=hw2)nx=B.x;else nz=B.z}}
    if(Math.hypot(nx-B.x,nz-B.z)>0)B.bob=(B.bob||0)+dt*8;B.x=nx;B.z=nz}}catch(err){console.error(err)}return r},'583_cvbridge');}
// the camera at your eyes; your hull hidden around you (12_render.js asks cvBrHide)
function cvBrHide(e){return false}
// ---- (user, 29 Nov 2026) "The corvette bridge doesn't show the outside of the ship from the helm view." The hull is about
// 130 m long and the bridge room 13, so the room sits on the hull's back, a little aft of midships, its floor just clear of
// the plating under it and of the hull ahead of the windows: from the helm you look out over the bow. Your corvette is drawn
// round it now (12_render.js). cvBrOff gives the room's place in the ship's frame (metres; cached per hull model).
const CVBO={zs:[-.12,-.3,.06,-.45,.2,-.2,0,.12],fx:5.6,back:7.2,ahead:30,sink:.5,helmZ:4.2,look:.07,deep:3},CVBO_C={};
// the fitted module pods stand on the hull at its sockets (cvMesh, cvPart): the room goes to the first spot along the spine
// where nothing of a pod rises through it, or failing that the lowest
function cvBrPts(M,k,out,R,sc,o){const n=M.n,A=new Int16Array(MDL.b,M.o,n*9),h=(M.h||1)/32767,c=M.c||[0,0,0],v=[0,0,0,0,0,0,0,0,0],N=6;   // each triangle sampled across its face, not just its corners
  for(let t=0;t<n;t++){for(let j=0;j<3;j++){const q=t*9+j*3,x=A[q]*h+c[0],y=A[q+1]*h+c[1],z=A[q+2]*h+c[2];if(R){v[j*3]=((R[0]*x+R[1]*y+R[2]*z)*sc+o[0])*k;v[j*3+1]=((R[3]*x+R[4]*y+R[5]*z)*sc+o[1])*k;v[j*3+2]=((R[6]*x+R[7]*y+R[8]*z)*sc+o[2])*k}else{v[j*3]=x*k;v[j*3+1]=y*k;v[j*3+2]=z*k}}
    for(let a=0;a<=N;a++)for(let b=0;a+b<=N;b++){const u=a/N,w=b/N,r=1-u-w;out.push(v[0]*r+v[3]*u+v[6]*w,v[1]*r+v[4]*u+v[7]*w,v[2]*r+v[5]*u+v[8]*w)}}}
function cvBrOff(){const P=S&&S.player,fac=S&&S.unb?'pirate':P&&P.faction,F=fmFac(fac),m=CV.mdl[F]||FAC_MDL[F]&&FAC_MDL[F].corvette,M=m&&MDL.ready&&MDL.i[m],p=W&&W.player;
  if(!M||!p)return[0,0,0];const k=p.st.radius*1.25,fit=cvFit(P.cvm),key=m+'|'+Math.round(k)+'|'+fit.join(',');if(CVBO_C[key])return CVBO_C[key];
  const hull=[];cvBrPts(M,k,hull);const all=hull.slice();
  if(M.so&&M.sn)M.so.forEach((q,i)=>{const sn=M.sn[i],pm=fit[i]&&MDL.i['cvp_'+fit[i]];if(!sn||!pm)return;const n=[sn[0],sn[1],sn[2]],sc=sn[3];cvBrPts(pm,k,all,cvRot(n),sc,[q[0]+n[0]*.03*sc,q[1]+n[1]*.03*sc,q[2]+n[2]*.03*sc])});
  const topAt=(L,z0,a)=>{let top=-1e9;for(let i=0;i<L.length;i+=3){const z=L[i+2];if(Math.abs(L[i])<=CVBO.fx&&z>=z0-CVBO.back&&z<=z0+a&&L[i+1]>top)top=L[i+1]}return top};
  // the floor goes just under the plating ahead of the windows (so the bow shows over the sill), never above the plating
  // under the room; of the spots clear of the pods, the one that sinks the room least
  const Rz=CVBR.room.z;let best=null;for(const f of CVBO.zs){const z0=f*k,foot=topAt(hull,z0,CVBO.back),ah=(()=>{let t=-1e9;for(let i=0;i<all.length;i+=3){const z=all[i+2],x=Math.abs(all[i]),d=z-z0-Rz;if(d>=0&&d<=CVBO.ahead&&x<=CVBO.fx+d*.6&&all[i+1]>t)t=all[i+1]}return t})(),
    pod=Math.max(foot,topAt(all,z0,CVBO.back))>foot+.5,
    // (user, 29 Nov 2026) the view from the helm stays clear: everything ahead (hull and pods, across the windows' width) sits
    // at least CVBO.look below eye level, so the bow shows low in the windows and nothing stands in front of them
    need=(()=>{const ez=z0+CVBO.helmZ,t=Math.tan(CVBO.look);let n=-1e9;for(let i=0;i<all.length;i+=3){const d=all[i+2]-ez;if(all[i+2]<z0+Rz+.25||d<=0)continue;if(Math.abs(all[i])>CVBO.fx+d*.65)continue;const v=all[i+1]+d*t-CVBR.eye;if(v>n)n=v}return n})(),
    fl=need>-1e8?Math.max(need,foot-CVBO.deep):Math.min(foot-CVBO.sink,(ah>-1e8?ah:foot)-CVBO.sink),cost=Math.abs(foot-fl)+(pod?1000:0);if(foot<-1e8)continue;if(!best||cost<best[2])best=[z0,fl,cost,foot]}
  if(!best){let hi=-1e9;for(let i=1;i<hull.length;i+=3)if(hull[i]>hi)hi=hull[i];best=[CVBO.zs[0]*k,hi,0,hi]}
  return CVBO_C[key]=[0,best[1],best[0],best[3]]}
// The room is sunk CVBO.sink into the plating so the windows sit just over the hull and the bow shows from the helm; aboard,
// your own hull is drawn with the room's box cut out of it (triangles split down to the box's edge), so no plate comes through
// the floor or the consoles. Other views of your ship keep the whole hull.
function cvDeckMesh(fac,fit){const base=cvMesh(fac,fit),p=W&&W.player;if(!base||!p)return base;const off=cvBrOff(),k=p.st.radius*1.25,R=CVBR.room,
  bx=[(R.x+.25)/k,(off[1]-.15)/k,(Math.max(off[1]+R.h+1.5,(off[3]||0)+2))/k,(off[2]-R.z-.25)/k,(off[2]+R.z+.25)/k],key='cvdk'+fmFac(fac)+cvFit(fit).join(',')+(typeof IW_ART!=='undefined'&&IW_ART.on?'b':'')+'|'+bx.map(v=>v.toFixed(4)).join(',');
  if(MESH[key])return MESH[key];const F=fmFac(fac),m=CV.mdl[F]||FAC_MDL[F]&&FAC_MDL[F].corvette,H=MDL.i[m],f=cvFit(fit),pal=mdlPal(F==='wraith'?'wraith':F),g=mdlTris(m,F,1,new GB());
  if(H.so&&H.sn)H.so.forEach((q,i)=>{const kk=f[i],sn=H.sn[i];if(!kk||!sn||!mdlHas('cvp_'+kk))return;const n=[sn[0],sn[1],sn[2]],sc=sn[3];cvPart(g,'cvp_'+kk,pal,cvRot(n),sc,[q[0]+n[0]*.03*sc,q[1]+n[1]*.03*sc,q[2]+n[2]*.03*sc])});
  let D=g.d,out=[],B6=[-bx[0],bx[0],bx[1],bx[2],bx[3],bx[4]];const inB=(x,y,z)=>x>B6[0]&&x<B6[1]&&y>B6[2]&&y<B6[3]&&z>B6[4]&&z<B6[5];
  const cut=(v,dep)=>{let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let j=0;j<3;j++)for(let a=0;a<3;a++){const w=v[j*10+a];if(w<lo[a])lo[a]=w;if(w>hi[a])hi[a]=w}
    if(hi[0]<=B6[0]||lo[0]>=B6[1]||hi[1]<=B6[2]||lo[1]>=B6[3]||hi[2]<=B6[4]||lo[2]>=B6[5]){for(const x of v)out.push(x);return}
    if(inB(v[0],v[1],v[2])&&inB(v[10],v[11],v[12])&&inB(v[20],v[21],v[22]))return;
    if(dep>=6){const cx=(v[0]+v[10]+v[20])/3,cy=(v[1]+v[11]+v[21])/3,cz=(v[2]+v[12]+v[22])/3;if(!inB(cx,cy,cz))for(const x of v)out.push(x);return}
    const V=j=>v.slice(j*10,j*10+10),M=(a,b)=>a.map((x,i)=>i<3?(x+b[i])/2:x),A=V(0),B=V(1),C=V(2),ab=M(A,B),bc=M(B,C),ca=M(C,A);
    for(const t of[[A,ab,ca],[ab,B,bc],[ca,bc,C],[ab,bc,ca]])cut([].concat(...t),dep+1)};
  for(let i=0;i<D.length;i+=30)cut(D.slice(i,i+30),0);
  // (graphics) a Troop Bay's compartment stands outside the room's box: the hull is cut clear of it too
  try{if(typeof IW_ART!=='undefined'&&IW_ART.on&&IW_ART.troopBayBox)for(let i=0;i<3;i++)if(f[i]==='troops'){const q=IW_ART.troopBayBox(i);D=out;out=[];B6=[q[0]/k,q[1]/k,(off[1]-.15)/k,(off[1]+3.3)/k,(off[2]+q[2])/k,(off[2]+q[3])/k];for(let j=0;j<D.length;j+=30)cut(D.slice(j,j+30),0)}}catch(e){}
  g.d=out;
  return MESH[key]={hull:g.upload(),rim:base.rim,eng:base.eng,mdl:true}}
{const o=shipMesh;shipMesh=function(fac,cls,e){if(e&&W&&W.cvBr&&e===W.player&&cls==='corvette'){try{const m=cvDeckMesh(fac,S.player.cvm);if(m)return m}catch(err){if(!cvConErr.n++)console.error(err)}}return o.apply(this,arguments)}}
{const o=updateCamera;updateCamera=function(dt){const r=o.apply(this,arguments);try{const B=W&&W.cvBr,p=W&&W.player;if(B&&p){const bob=Math.sin(B.bob||0)*.03;const oo=cvBrOff();qRot(p.q,B.x+oo[0],CVBR.eye+bob+oo[1],B.z+oo[2],_u);cam.x=p.x+_u.x;cam.y=p.y+_u.y;cam.z=p.z+_u.z;
    qMul(p.q,qAxis(0,1,0,B.yaw,_qa),_tq);qMul(_tq,qAxis(1,0,0,-B.pitch,_qa),cam.q);cam.fov=cam.fovBase||62}}catch(err){}return r}}
{const o=drawWorks;drawWorks=function(t){const r=o.apply(this,arguments);try{const B=W&&W.cvBr,p=W&&W.player;if(B&&p){const m=cvBrMesh(S.player),oo=cvBrOff();qRot(p.q,oo[0],oo[1],oo[2],_u);mModel(MM,p.x+_u.x,p.y+_u.y,p.z+_u.z,p.q,1,1,1);qRot(p.q,.2,1,-.28,_u);const l=hyp(_u.x,_u.y,_u.z);G.uniform3f(PM.u.uL,_u.x/l,_u.y/l,_u.z/l);G.uniform3fv(PM.u.uSun,m.sun||BR_SUN);G.uniform3fv(PM.u.uAmb,m.amb||BR_AMB);drawMesh(m,MM,ONE3,ZERO3);useMesh()}}catch(err){if(!cvConErr.n++)console.error(err)}return r}}
// the overlay: station names where they stand, the prompt for the one you're at
{const o=drawOverlay;drawOverlay=function(){const B0=W&&W.cvBr;try{const h=$('hud');if(h)h.classList.toggle('cvdeck',!!B0)}catch(e){}if(!B0)return o.apply(this,arguments);const r=undefined;try{const B=W.cvBr,p=W.player;if(!p)return r;const c=octx;c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,VW,VH);const near=cvBrNear();
  c.textAlign='center';const oo=cvBrOff();for(const s of cvBrStations(S.player)){qRot(p.q,s.x+oo[0],1.55+oo[1],s.z+oo[2],_u);const P2=proj(p.x+_u.x,p.y+_u.y,p.z+_u.z);if(P2.behind)continue;const on=near===s;c.font=`700 ${on?14:12}px "Saira Semi Condensed",sans-serif`;c.fillStyle=on?'#f0b24a':'rgba(220,228,240,.8)';c.fillText(s.name.toUpperCase(),P2.x,P2.y);c.font='500 11px "Saira Semi Condensed",sans-serif';c.fillStyle='rgba(200,210,225,.7)';c.fillText(s.sub,P2.x,P2.y+14)}
  c.fillStyle='rgba(240,240,240,.8)';c.fillRect(VW/2-1.5,VH/2-1.5,3,3);c.font='600 13px "Saira Semi Condensed",sans-serif';c.fillStyle='#f0b24a';
  c.fillText(near?`F — ${near.id==='helm'?'take the helm':near.id==='con'?'use the module console':near.seat?'sit at the '+near.name:near.name}`:`W A S D walk · the mouse looks (Esc frees the cursor) · F at the helm or ${kb('cvleave')} takes the helm`,VW/2,VH*.82);
  c.font='500 12px "Saira Semi Condensed",sans-serif';c.fillStyle='rgba(207,214,228,.85)';c.fillText(`Autopilot holding course · hull ${Math.round(p.hull/p.st.hull*100)}% · shield ${Math.round(p.shield/(p.st.sCap||1)*100)}%${S.player.cvHold?' · HOLD FIRE':''}`,VW/2,VH*.82+18)}catch(err){}return r}}
// your helm guns are dark on the deck
{const o=fire;fire=function(e){if(e&&e.isPlayer&&W&&W.cvBr)return;return o.apply(this,arguments)}}
{const o=fireLaser;fireLaser=function(e){if(e&&e.isPlayer&&W&&W.cvBr)return;return o.apply(this,arguments)}}
// the console's Crew tab: stand up and walk the bridge
{const o=cvConRender;cvConRender=function(){o.apply(this,arguments);try{if(cvConTab!=='crew'||W.cvBr)return;const el=$('cvCon'),body=el&&el.querySelector('.cvc-body');if(!body||body.querySelector('[data-cv=walk]'))return;
  body.insertAdjacentHTML('afterbegin',`<div class="kv"><span>Bridge</span><b>stand up from the helm and walk the deck</b><button class="btn sm" data-cv="walk">Walk the bridge <kbd>${kb('cvleave')}</kbd></button></div>`);el.dataset.h=''}catch(e){}}}
{const o=cvConClick;cvConClick=function(ev){if(ev.target.closest('[data-cv="walk"]')){flash(cvBrEnter());return}return o.apply(this,arguments)}}
// the console opened on the deck has every tab but Crew (you're already on your feet)
{const o=cvConToggle;cvConToggle=function(on){if(on&&W&&W.cvBr&&cvConTab==='crew')cvConTab=null;return o.apply(this,arguments)}}
// any other way out of the ship (docking, death, launching your own ship) ends the walk
{const o=cvLaunchOwn;cvLaunchOwn=function(){if(W&&W.cvBr)cvBrLeave(true);return o.apply(this,arguments)}}
// on the deck the flight HUD steps aside (the overlay above draws the deck's own)
(()=>{const st=document.createElement('style');st.textContent='#hud.cvdeck #hBL,#hud.cvdeck #hBR,#hud.cvdeck #contacts,#hud.cvdeck #hTL,#hud.cvdeck #hML,#hud.cvdeck #hStory,#hud.cvdeck #hShip,#hud.cvdeck #hPx{visibility:hidden}';document.head.appendChild(st)})();
// ---- (user, 29 Nov 2026) a dedicated key to leave the seat: at the helm it stands you up onto the deck; on the deck it takes
// the helm again; in a gunner's seat it stands you up (back to the deck if you came from it). Rebindable (Corvette keys).
(()=>{const G=KEY_ACTS.find(g=>g[0]==='Corvette');if(G&&!G[1].some(a=>a[0]==='cvleave'))G[1].unshift(['cvleave','Minus','Corvette: leave your seat (stand up onto the bridge), or sit back at the helm']);KEY_DEF.cvleave='Minus';keyRemap()})();
function cvLeaveKey(){const P=S.player;if(!W||P.cls!=='corvette'||P.docked||W.dead)return false;if(W.cvSeat){cvSeatLeave();return true}if(W.cvBr){cvBrLeave();return true}flash(cvBrEnter());return true}
addEventListener('keydown',ev=>{try{if(ev.repeat||ev.ctrlKey||ev.altKey||ev.metaKey||!running||!S||!W)return;const t=ev.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable))return;
  if(keyOf(ev.code)!=='Minus')return;if(cvLeaveKey()){ev.preventDefault();ev.stopImmediatePropagation()}}catch(e){console.error(e)}},true);
// the Command panel's quick keys list the corvette's own keys while you fly one
{HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const k=$('cKeys'),P=S&&S.player;if(!k)return r;let el=k.querySelector('.cvk');
  const on=P&&P.cls==='corvette'&&!P.docked;if(!on){if(el)el.remove();return r}const t=`<kbd>${esc(kb('cvleave'))}</kbd>${W&&(W.cvBr||W.cvSeat)?'Back to the helm':'Leave seat'}`;
  if(!el){el=document.createElement('div');el.className='cvk';k.appendChild(el)}if(el.innerHTML!==t)el.innerHTML=t;
  for(const[c,id,l]of[['cvk2','cvcon','Corvette console'],['cvk3','cvhold',P.cvHold?'Hold fire: ON':'Hold fire']]){let d=k.querySelector('.'+c);if(!d){d=document.createElement('div');d.className=c;k.appendChild(d)}const h=`<kbd>${esc(kb(id))}</kbd>${l}`;if(d.innerHTML!==h)d.innerHTML=h}}catch(e){}return r},'583_cvbridge');}
{HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{const P=S&&S.player;if(!(P&&P.cls==='corvette'&&!P.docked)){const k=$('cKeys');if(k)for(const c of['cvk2','cvk3']){const d=k.querySelector('.'+c);if(d)d.remove()}}}catch(e){}return r},'583_cvbridge');}
