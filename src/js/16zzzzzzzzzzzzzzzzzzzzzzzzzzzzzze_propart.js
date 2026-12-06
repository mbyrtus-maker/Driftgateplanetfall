//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzze_propart.js
// ============================================================ prop art pass: SAMPLE (5 Dec 2026)
// The user: "The quality of people has improved but the scenery, terminals, chairs, robots haven't been upgraded to match;
// please make a matching aesthetic." This is the sample for review, behind one switch (IW_ART.on, off in play until the
// user has seen it): every box of every prop gets chamfered edges; terminals, tables and stools, the security robot, the
// combat drone and the ambient drones and floor robots are reshaped. Collision is unchanged (the shapes keep their footprints).
// Original designs; the user's drone references were for qualities only (white shells, dark joints, ducted rotors with lit
// rings, light bars, walkers and crawlers).
const IW_ART={on:true,   /* (user, 5 Dec 2026) approved: on everywhere */ sheet:false,bevel:.03,draw:{},build:0,maxDim:5,minDim:.12};
// a box with every edge and corner cut back by b: 6 faces, 12 edge strips, 8 corners
GB.prototype.cbox=function(w,h,d,col,em,b){const m=Math.min(w,h,d);if(b===undefined)b=Math.min(IW_ART.bevel,m*.22);if(m<.05||b<.004)return(this.box0||this.box).call(this,w,h,d,col,em);const x=w/2,y=h/2,z=d/2,c=[0,0,0],e=scaleC(col,.86);
  for(const s of[-1,1]){this.quad([s*x,-y+b,-z+b],[s*x,y-b,-z+b],[s*x,y-b,z-b],[s*x,-y+b,z-b],col,em,c);this.quad([-x+b,s*y,-z+b],[x-b,s*y,-z+b],[x-b,s*y,z-b],[-x+b,s*y,z-b],col,em,c);this.quad([-x+b,-y+b,s*z],[x-b,-y+b,s*z],[x-b,y-b,s*z],[-x+b,y-b,s*z],col,em,c)}
  for(const sx of[-1,1])for(const sy of[-1,1]){this.quad([sx*x,sy*(y-b),-z+b],[sx*x,sy*(y-b),z-b],[sx*(x-b),sy*y,z-b],[sx*(x-b),sy*y,-z+b],e,em,c)}
  for(const sx of[-1,1])for(const sz of[-1,1]){this.quad([sx*x,-y+b,sz*(z-b)],[sx*x,y-b,sz*(z-b)],[sx*(x-b),y-b,sz*z],[sx*(x-b),-y+b,sz*z],e,em,c)}
  for(const sy of[-1,1])for(const sz of[-1,1]){this.quad([-x+b,sy*y,sz*(z-b)],[x-b,sy*y,sz*(z-b)],[x-b,sy*(y-b),sz*z],[-x+b,sy*(y-b),sz*z],e,em,c)}
  for(const sx of[-1,1])for(const sy of[-1,1])for(const sz of[-1,1])this.tri([sx*x,sy*(y-b),sz*(z-b)],[sx*(x-b),sy*y,sz*(z-b)],[sx*(x-b),sy*(y-b),sz*z],e,em,c);return this};
// Everything a place is built from is cut the same way: while a room is being built (the Lair, a depot or station, a colony,
// the hotel, a boarded ship) every box thicker than a hand and no longer than a wall panel gets its edges chamfered. That
// reaches the door frames, the trusses, the wall panels and ribs, the furniture and the machinery without a line of theirs
// changing. Thin trim, floors and whole walls stay plain boxes (and cost nothing more).
{const o=GB.prototype.box;GB.prototype.box0=o;GB.prototype.box=function(w,h,d,col,em,vary){if(IW_ART.on&&IW_ART.build>0){const mn=Math.min(w,h,d),mx=Math.max(w,h,d);if(mn>=IW_ART.minDim&&mx<=IW_ART.maxDim)return this.cbox(w,h,d,vary?scaleC(col,rnd(.85,1.1)):col,em)}return o.call(this,w,h,d,col,em,vary)}}
for(const nm of['iwBuild','lrBuild','htBuild']){try{const o=eval(nm);const w=function(){IW_ART.build++;try{return o.apply(this,arguments)}finally{IW_ART.build--}};eval(nm+'=w')}catch(e){}}
// ---- terminals: a tapered plinth, a shaped desk with a raked keyboard, an angled screen in a bezel with a soft glow,
// side vents, a cable port, a status light
IW_ART.draw.console=X=>{const{f,B,GL,a,S0,v,g}=X,MT=S0.metal,DK=S0.dark,ACC=S0.acc,BLK=[.05,.055,.065],sc=a.c||ACC,rx=cvRx;
  f(0,.06,0).cbox(1.5,.12,.62,DK);f(0,.45,-.02).cbox(1.18,.66,.46,v(MT));f(0,.45,.215).cbox(.9,.5,.02,scaleC(MT,.72),0,.006);for(let i=0;i<4;i++)f(-.48,.3+i*.09,.235).box(.16,.03,.01,BLK);f(.44,.28,.235).cbox(.1,.08,.02,BLK);f(.44,.28,.25).box(.04,.03,.01,[1,.6,.15],.8);
  f(0,.84,.06).cbox(1.84,.1,.86,v(MT));f(0,.9,.3,rx(.22)).cbox(1.5,.035,.34,DK);for(let r=0;r<3;r++)for(let i=0;i<9;i++)f(-.6+i*.15,.925+r*.02,.4-r*.09,rx(.22)).box(.1,.014,.06,i===8&&r===0?sc:[.2,.22,.26],i===8&&r===0?.8:0);
  f(.74,.905,.26,rx(.22)).cbox(.2,.02,.2,[.1,.3,.4],.5);
  // the screen: a bezel on a short neck, the picture set in, a light bar under it
  f(0,1.0,-.22).cbox(.3,.2,.1,DK);f(0,1.42,-.26,rx(-.2)).cbox(1.74,.7,.08,BLK);f(0,1.42,-.215,rx(-.2)).box(1.6,.56,.012,sc,.78);f(0,1.42,-.208,rx(-.2)).box(1.6,.012,.004,scaleC(sc,.4),.3);f(0,1.09,-.19,rx(-.2)).box(1.2,.02,.02,sc,1);
  for(const sx of[-1,1]){f(sx*.9,1.42,-.27,rx(-.2)).cbox(.05,.5,.12,v(MT));f(sx*.82,.62,-.02).box(.012,.22,.3,BLK)}f(.8,1.75,-.32).box(.03,.03,.03,[.3,1,.5],1);
  for(let i=0;i<5;i++)f(-.6+i*.3,.905,.02).cbox(.14,.03,.1,[[.3,1,.5],[1,.7,.2],[.4,.7,1]][i%3],1,.008);GL(0,1.4,.8,sc,.35,2.6);g.T=null};
// ---- a table and its stools: an eight-sided top with an under-rim on a flared column; round padded stools on a post and ring
IW_ART.draw.table=X=>{const{f,a,S0,v,g}=X,MT=S0.metal,WD=S0.wood,ACC=S0.acc,D=[.1,.1,.12],q8=cvRy(Math.PI/8);
  f(0,.75,0,q8).cyl(.7,.7,.05,8,WD);f(0,.715,0,q8).cyl(.6,.7,.03,8,scaleC(WD,.7));f(0,.4,0).cyl(.1,.07,.62,8,MT);f(0,.07,0).cyl(.34,.12,.08,8,MT);f(0,.02,0).cyl(.36,.36,.04,8,D);f(0,.782,0,q8).cyl(.22,.22,.006,8,scaleC(ACC,.5),.25);
  const n=a.n===undefined?3:a.n,pad=S0.rich>.4||S0.curves?scaleC(ACC,.6):[.25,.27,.32];for(let i=0;i<n;i++){const an=i/n*TAU+.4,x=Math.cos(an)*1.05,z=Math.sin(an)*1.05;f(x,.46,z).cyl(.19,.21,.07,10,pad);f(x,.415,z).cyl(.2,.17,.03,10,MT);f(x,.22,z).cyl(.035,.035,.38,6,MT);f(x,.16,z).torus(.14,.014,10,4,MT);f(x,.025,z).cyl(.2,.16,.05,10,D)}
  if(a.mug){f(.2,.83,.1).cyl(.045,.04,.12,8,[.7,.6,.3]);f(-.3,.82,-.2).cyl(.045,.04,.1,8,[.5,.55,.6])}g.T=null};
// ---- the long mess table: a chamfered top on two shaped trestles, a slatted bench down either side
IW_ART.draw.longtable=X=>{const{f,a,S0,v,g}=X,MT=S0.metal,WD=S0.wood,L=(a&&a.len)||5;f(0,.76,0).cbox(L,.07,.96,WD);f(0,.71,0).cbox(L-.3,.04,.74,scaleC(WD,.7));for(const s of[-1,1]){f(s*(L/2-.5),.38,0).cbox(.1,.66,.6,MT);f(s*(L/2-.5),.04,0).cbox(.16,.08,.84,[.1,.1,.12]);f(s*(L/2-.5),.5,0).cbox(.12,.06,.74,scaleC(MT,.7))}f(0,.3,0).cbox(L-1,.05,.06,MT);
  for(const s of[-1,1]){for(const o of[-.08,.08])f(0,.44,s*.85+o).cbox(L,.045,.14,WD,0,.015);for(const e of[-1,1]){f(e*(L/2-.4),.21,s*.85).cbox(.08,.42,.3,MT,0,.025);f(e*(L/2-.4),.03,s*.85).cbox(.12,.06,.38,[.1,.1,.12],0,.02)}}g.T=null};
// ---- robots and drones
// the security robot: a heavy four-legged walker, low and wide, a sensor bar for a face, twin guns slung under the shoulders
function bdRobotMesh2(){const key='bd_robot2';if(MESH[key])return MESH[key];const g=new GB(),SH=[.78,.8,.83],JT=[.1,.1,.12],MD=[.3,.32,.36],R=[1,.2,.15],rx=cvRx,rz=a=>qAxis(0,0,1,a,{x:0,y:0,z:0,w:1});
  g.set(0,1.25,0).cbox(.9,.5,1.1,SH,0,.09);g.set(0,1.56,-.1).cbox(.6,.16,.7,MD,0,.05);g.set(0,1.02,0).cbox(.66,.14,.9,JT,0,.04);
  g.set(0,1.42,.6).cbox(.56,.3,.26,MD,0,.07);g.set(0,1.44,.735).box(.46,.07,.012,R,1);g.set(0,1.3,.73).box(.16,.04,.012,[1,.6,.15],.8);g.set(.2,1.68,-.3).cyl(.012,.012,.36,5,JT);
  for(const sx of[-1,1])for(const sz of[-1,1]){const x=sx*.56,z=sz*.42;g.set(x,1.2,z).sphere(.14,5,8,JT);g.set(x+sx*.12,.92,z+sz*.1,rz(sx*.35)).cbox(.2,.6,.24,SH,0,.05);g.set(x+sx*.22,.62,z+sz*.14).sphere(.11,5,8,JT);g.set(x+sx*.2,.32,z+sz*.16,rz(-sx*.12)).cbox(.15,.6,.18,MD,0,.04);g.set(x+sx*.18,.04,z+sz*.18).cbox(.3,.08,.36,JT,0,.03)}
  for(const sx of[-1,1]){g.set(sx*.56,1.36,.3).cbox(.18,.2,.7,JT,0,.05);g.set(sx*.56,1.36,.78,rx(Math.PI/2)).cyl(.04,.04,.34,8,MD);g.set(sx*.56,1.36,.96,rx(Math.PI/2)).cyl(.05,.05,.03,8,R,.7)}
  g.set(0,1.28,-.56).cbox(.5,.3,.06,MD,0,.02);for(let i=0;i<4;i++)g.set(-.18+i*.12,1.28,-.595).box(.07,.2,.01,JT);g.T=null;return MESH[key]=g.upload()}
// your combat drone: a sleek wedge shell, four ducted rotors with lit rings, an eye and a gun pod
function bdDroneMesh2(part){const key='bd_drone2_'+part;if(MESH[key])return MESH[key];const g=new GB(),SH=[.56,.59,.64],DK=[.1,.11,.13],C=[.3,.9,1];
  if(part==='blade'){for(let i=0;i<3;i++)g.set(0,0,0,cvRy(i*TAU/3)).box(.016,.004,.19,[.2,.22,.25])}
  else{bdExt(g,[[-.2,-.03],[.16,-.05],[.25,-.01],[.2,.05],[-.12,.07],[-.22,.03]],.2,.035,SH);g.set(0,.075,-.04).cbox(.12,.03,.16,DK,0,.01);g.set(0,.0,.245).cbox(.1,.04,.02,C,1,.006);g.set(0,-.085,.06).cbox(.07,.07,.2,DK,0,.02);g.set(0,-.085,.18,cvRx(Math.PI/2)).cyl(.015,.015,.08,6,DK);g.set(0,.09,-.16).box(.02,.02,.02,[1,.25,.2],1);
    for(const sx of[-1,1])for(const sz of[-1,1]){const x=sx*.27,z=sz*.2;g.set(sx*.14,.01,sz*.12,cvRy(Math.atan2(sx,sz*.7))).cbox(.05,.03,.2,DK,0,.01);g.set(x,.03,z).torus(.125,.02,10,4,[.2,.22,.25]);g.set(x,.008,z).torus(.118,.006,10,3,C,.7);g.set(x,.03,z).cyl(.025,.025,.05,6,DK)}}
  g.T=null;return MESH[key]=g.upload()}
// ambient machines: a cargo quadcopter with a slung box and a light bar; a low tracked rover with a sensor mast. Shell,
// joints and lights from the place's own style (Halcyon white and teal, Varkesh gunmetal and orange, Ostrova dark and violet,
// the Unbound in mismatched scrap, freeports mixed)
function iwBotMesh2(kind,S0){const k=S0.key,key='iwbot2|'+kind+'|'+k+'|'+S0.acc.map(v=>Math.round(v*15)).join('');if(MESH[key])return MESH[key];const g=new GB(),scr=k==='unbound',D=[.1,.1,.12],
    BD=k==='halcyon'?[.92,.94,.96]:k==='varkesh'?[.36,.33,.31]:k==='ostrova'?[.22,.2,.3]:scr?[.45,.32,.22]:k==='freeport'?[.82,.8,.74]:[.8,.82,.85],A2=k==='halcyon'?[.2,.7,.7]:k==='varkesh'?[.95,.5,.15]:k==='ostrova'?[.55,.35,.9]:scr?[.3,.5,.45]:k==='freeport'?[.95,.55,.15]:S0.acc,LT=k==='varkesh'?[1,.55,.2]:k==='ostrova'?[.7,.5,1]:k==='halcyon'?[.4,1,.95]:scr?[1,.7,.3]:[.4,.9,1];
  if(kind==='drone'){bdExt(g,[[-.17,-.03],[.15,-.04],[.21,0],[.15,.05],[-.13,.06],[-.19,.02]],.2,.03,BD);g.set(0,.065,-.02).cbox(.13,.02,.2,A2,0,.006);g.set(0,.005,.205).cbox(.14,.025,.015,LT,1,.004);g.set(0,-.1,0).cbox(.16,.11,.2,scr?[.3,.3,.3]:scaleC(A2,.7),0,.02);g.set(0,-.045,0).cbox(.04,.03,.04,D);
    for(const sx of[-1,1])for(const sz of[-1,1]){const x=sx*.25,z=sz*.2;g.set(sx*.13,.01,sz*.11,cvRy(Math.atan2(sx,sz*.8))).cbox(.04,.025,.2,D,0,.008);g.set(x,.03,z).torus(.115,.02,8,4,scr&&sx>0?[.5,.52,.55]:BD);g.set(x,.03,z).cyl(.1,.1,.006,8,[.55,.6,.66],.12);g.set(x,.03,z).cyl(.022,.022,.05,5,D)}g.set(0,.08,-.15).box(.02,.02,.02,[1,.25,.2],1)}
  else{const w=k==='varkesh'?.5:.42,l=k==='varkesh'?.72:.62;g.set(0,.2,0).cbox(w,.16,l,BD,0,.04);g.set(0,.3,-.05).cbox(w*.78,.07,l*.56,scr?[.5,.52,.55]:A2,0,.02);for(const sx of[-1,1]){g.set(sx*(w*.5+.03),.1,0).cbox(.1,.17,l+.06,D,0,.04);for(let i=0;i<3;i++)g.set(sx*(w*.5+.085),.1,-l*.32+i*l*.32,qAxis(0,0,1,Math.PI/2,q0())).cyl(.07,.07,.02,8,[.3,.32,.36])}
    g.set(0,.22,l*.5+.006).cbox(w*.62,.04,.015,LT,1,.004);g.set(0,.4,-.12).cyl(.014,.014,.16,5,D);g.set(0,.5,-.12).cbox(.07,.05,.07,D,0,.012);g.set(0,.5,-.082).box(.04,.02,.006,LT,1);if(scr)g.set(.1,.34,.12).cbox(.14,.1,.16,[.3,.3,.3],0,.02)}
  g.T=null;return MESH[key]=g.upload()}
{const o=iwBotMesh;iwBotMesh=function(kind,S0){return IW_ART.on?iwBotMesh2(kind,S0):o.apply(this,arguments)}}
{const o=bdRobotMesh;bdRobotMesh=function(){return IW_ART.on?bdRobotMesh2():o.apply(this,arguments)}}
// rebuilding the room you stand in when the switch is thrown (tests and the sample sheet)
function iwArtSet(on){IW_ART.on=!!on;try{if(LR&&LR.rm){lrFreeMeshes(LR);LR.rm=null}}catch(e){}}

// ---- the rest of the furniture (5 Dec 2026): the same footprints, new shapes
// a crate: a framed box (corner posts and rails proud of recessed panels), a lid with a handle; every third one tarped and strapped
IW_ART.crate=(X,lx,ly,lz,w,h,d,col,i)=>{const{f}=X,fr=scaleC(col,.55),pn=scaleC(col,.92);if(i%3===2){f(lx,ly+h/2,lz).cbox(w,h,d,scaleC(col,1.05),0,.07);for(const s of[-.28,.28]){f(lx+s*w,ly+h/2,lz).cbox(.07,h+.03,d+.03,[.07,.07,.08],0,.01);f(lx,ly+h/2,lz+s*d).cbox(w+.03,h+.03,.07,[.07,.07,.08],0,.01)}f(lx+.28*w,ly+h*.45,lz+d/2+.02).box(.09,.06,.03,[.55,.57,.6]);return}
  f(lx,ly+h/2,lz).cbox(w-.08,h-.08,d-.08,pn,0,.02);for(const sx of[-1,1])for(const sz of[-1,1])f(lx+sx*(w/2-.05),ly+h/2,lz+sz*(d/2-.05)).cbox(.1,h,.1,fr,0,.02);
  for(const yy of[.05,h-.05]){for(const sz of[-1,1])f(lx,ly+yy,lz+sz*(d/2-.05)).cbox(w,.1,.1,fr,0,.02);for(const sx of[-1,1])f(lx+sx*(w/2-.05),ly+yy,lz).cbox(.1,.1,d,fr,0,.02)}
  for(let k=0;k<4;k++)f(lx,ly+.25+k*(h-.5)/3,lz+d/2-.035).box(w-.3,.02,.01,scaleC(col,.7));f(lx,ly+h+.02,lz).cbox(.3,.04,.08,[.5,.52,.55],0,.01)};
IW_ART.draw.crates=X=>{const{a,S0,p}=X,CR=[[.42,.33,.2],[.24,.33,.3],[.36,.36,.38],[.45,.24,.16],[.2,.27,.4]],n=a.n||3;for(let i=0;i<n;i++){const lx=(i%3-1)*1.25*(a.sp||1),lz=(Math.floor(i/3)%3-1)*1.25*(a.sp||1),ly=Math.floor(i/9)*1.12;IW_ART.crate(X,lx,ly,lz,1.1,1.05,1.1,S0.scrap?mixC(CR[i%5],[.4,.25,.15],.5):CR[(i*7+(X.seed||0))%5],i)}};
// barrels: a drum with raised bands, a domed lid and a carrying bar
IW_ART.draw.barrels=X=>{const{f,S0,v}=X,DK=S0.dark,C=S0.scrap?[[.42,.27,.17],[.3,.3,.3]]:[[.2,.4,.6],[.7,.25,.15],[.75,.6,.15],[.3,.32,.36]];[[-.35,-.3],[.35,-.3],[-.35,.4],[.38,.42]].forEach((q,i)=>{const c=v(C[i%C.length],.08);f(q[0],.44,q[1]).cyl(.28,.28,.78,10,c);for(const yy of[.14,.44,.74])f(q[0],yy,q[1]).cyl(.305,.305,.06,10,DK);f(q[0],.04,q[1]).cyl(.26,.3,.08,10,DK);f(q[0],.86,q[1]).cyl(.3,.2,.07,10,DK);f(q[0],.93,q[1]).cbox(.2,.035,.05,[.55,.57,.6],0,.01);if(i===1)f(q[0],.44,q[1]+.285).box(.2,.2,.01,[.95,.64,.1],.3)})};
// lockers: tall, each with split doors (a short upper and a long lower), vents, a handle, a lit lock; a raked cap
IW_ART.lockerAt=(X,x,w,h,dd,col,lock)=>{const{f,S0}=X,DK=S0.dark,BLK=[.05,.055,.065];f(x,h/2,0).cbox(w,h,dd,col,0,.035);f(x,h+.03,-.02).cbox(w-.04,.07,dd-.06,DK,0,.02);for(const[y0,hh]of[[h*.8,h*.3],[h*.34,h*.56]]){f(x,y0,dd/2+.006).cbox(w-.1,hh,.016,scaleC(col,.9),0,.006);f(x,y0,dd/2+.016).box(.012,hh-.06,.004,DK)}
  for(let k=0;k<3;k++)f(x-w*.2,h*.9-k*.05,dd/2+.018).box(w*.28,.018,.004,BLK);f(x+w*.3,h*.52,dd/2+.022).cbox(.03,.16,.02,[.6,.62,.66],0,.006);f(x+w*.3,h*.66,dd/2+.02).box(.04,.04,.006,lock,1)};
IW_ART.draw.lockers=X=>{const{S0,v}=X;for(let i=0;i<3;i++)IW_ART.lockerAt(X,i*.96-.96,.92,2.1,.56,v(mixC(S0.metal,S0.acc,.12),.05),i===1?[1,.3,.2]:[.3,1,.5])};
IW_ART.draw.locker=X=>{IW_ART.lockerAt(X,0,.9,2,.5,X.v(X.S0.metal),[.3,1,.5])};
// a sculpted chair: a shell seat and back on a swept foot
IW_ART.chair=(X,x,z,yaw,col)=>{const{f}=X,q=cvRy(yaw),P=(lx,ly,lz,rq)=>{const c=Math.cos(yaw),s=Math.sin(yaw);return f(x+lx*c+lz*s,ly,z-lx*s+lz*c,rq?qMul(q,rq,q0()):q)},MT=X.S0.metal;P(0,.46,0).cbox(.5,.09,.5,col,0,.035);P(0,.43,0).cbox(.42,.05,.42,scaleC(MT,.7),0,.02);P(0,.8,-.24,cvRx(-.16)).cbox(.48,.62,.08,col,0,.035);P(0,1.02,-.27,cvRx(-.16)).cbox(.3,.12,.04,scaleC(col,.7),0,.01);for(const sx of[-1,1])P(sx*.25,.56,-.02).cbox(.05,.14,.36,scaleC(col,.8),0,.02);P(0,.24,.02,cvRx(.25)).cbox(.1,.4,.1,MT,0,.03);P(0,.04,.05).cbox(.46,.07,.5,[.1,.1,.12],0,.03)};
// the desk: a dark top with a rounded front on shaped pedestals, a screen on an arm, a proper chair
IW_ART.draw.desk=X=>{const{f,GL,S0,v}=X,MT=S0.metal,ACC=S0.acc,top=S0.rich>.4?S0.wood:[.14,.15,.18];f(0,.76,-.08).cbox(2.2,.07,.84,top,0,.02);for(let i=0;i<5;i++){const a=-.6+i*.3;f(Math.sin(a)*1.02,.76,.34+Math.cos(a)*.14-.1).cbox(.5,.07,.16,top,0,.02)}
  for(const sx of[-1,1]){f(sx*.9,.37,-.06).cbox(.34,.72,.8,v(S0.trim),0,.05);for(let k=0;k<3;k++)f(sx*.9,.2+k*.2,.345).box(.26,.012,.006,S0.dark);f(sx*.9,.62,.35).cbox(.1,.025,.02,ACC,.5,.006)}f(0,.5,-.44).cbox(1.5,.4,.04,scaleC(MT,.75),0,.01);
  f(.0,.9,-.34).cbox(.08,.24,.06,S0.dark,0,.02);f(0,1.24,-.32,cvRx(-.12)).cbox(1.14,.62,.06,[.05,.055,.065],0,.02);f(0,1.24,-.285,cvRx(-.12)).box(1.02,.5,.008,ACC,.7);f(.75,.85,.1).cyl(.06,.05,.12,8,[.7,.6,.3]);f(-.5,.805,.1).cbox(.5,.016,.2,[.2,.22,.26],0,.004);
  IW_ART.chair(X,0,1.0,Math.PI,scaleC(ACC,.5));GL(0,1.3,.6,ACC,.3,2.4)};
// the bar: a panelled front with a trim band and a foot rail, a dark overhanging top with a rounded lip, round stools
IW_ART.draw.bar=X=>{const{f,a,S0,v}=X,MT=S0.metal,L=a.len||4,top=S0.rich>.4||S0.curves?[.2,.18,.16]:S0.wood;f(0,.55,0).cbox(L,1.1,.6,v(S0.trim),0,.04);const n=Math.max(2,Math.round(L/.9));for(let i=0;i<n;i++)f(-L/2+(i+.5)*L/n,.56,.305).cbox(L/n-.1,.74,.02,scaleC(S0.trim,.86),0,.008);f(0,.98,.31).box(L-.06,.03,.012,S0.acc,.5);
  f(0,1.13,.05).cbox(L+.2,.07,.8,top,0,.025);f(0,1.13,.45,qAxis(0,0,1,Math.PI/2,q0())).cyl(.035,.035,L+.2,8,top);f(0,.16,.44,qAxis(0,0,1,Math.PI/2,q0())).cyl(.025,.025,L-.2,6,[.7,.6,.35]);for(let i=0;i<=n;i+=Math.max(1,Math.floor(n/3)))f(-L/2+.1+i*(L-.2)/n,.1,.38).cbox(.04,.2,.14,MT,0,.01);
  for(let i=0;i<Math.floor(L/1.1);i++){const x=-L/2+.6+i*1.1,z=.95;f(x,.76,z).cyl(.18,.2,.07,10,scaleC(S0.acc,.55));f(x,.715,z).cyl(.19,.16,.03,10,MT);f(x,.38,z).cyl(.035,.035,.66,6,MT);f(x,.3,z).torus(.14,.014,10,4,MT);f(x,.03,z).cyl(.2,.15,.06,10,[.1,.1,.12])}};
// a bed and a bunk: a moulded frame with a raised head, a mattress with rounded edges, a pillow, a folded blanket
IW_ART.bedAt=(X,yy,w,dd,fr,acc)=>{const{f}=X;f(0,yy+.14,0).cbox(w,.26,dd,fr,0,.06);f(0,yy+.33,0).cbox(w-.12,.18,dd-.12,[.82,.8,.74],0,.06);f(-w/2+.38,yy+.46,0).cbox(.46,.12,dd*.66,[.93,.93,.9],0,.05);f(w*.14,yy+.435,0).cbox(w*.6,.05,dd-.1,acc,0,.02);f(w*.38,yy+.47,0).cbox(.2,.06,dd-.3,scaleC(acc,.8),0,.02)};
IW_ART.draw.bed=X=>{const{f,S0,v}=X,fr=v(S0.rich>.4?S0.wood:S0.metal);IW_ART.bedAt(X,.16,2.2,1.6,fr,scaleC(S0.acc,.6));f(-1.12,.68,0).cbox(.1,1.1,1.6,fr,0,.04);f(-1.06,.86,0).cbox(.03,.5,1.3,scaleC(fr,.8),0,.01);f(-1.05,1.16,0).box(.012,.03,1.2,S0.acc,.5);for(const sx of[-1,1])for(const sz of[-1,1])f(sx*1,.08,sz*.7).cbox(.12,.16,.12,[.1,.1,.12],0,.03)};
IW_ART.draw.bunk=X=>{const{f,S0}=X,MT=S0.metal;for(const yy of[.3,1.8])IW_ART.bedAt(X,yy,2.05,1,MT,scaleC(S0.acc,.5));for(const sx of[-1,1])for(const sz of[-1,1])f(sx*1,1.2,sz*.48).cbox(.09,2.4,.09,MT,0,.025);for(const sz of[-1,1])f(0,2.36,sz*.48).cbox(2.05,.06,.06,MT,0,.015);for(let k=0;k<5;k++)f(1.06,.35+k*.32,0).cbox(.05,.04,.42,MT,0,.01);for(const sz of[-1,1])f(1.06,1.05,sz*.2).cbox(.04,1.6,.04,MT,0,.01)};
// a bench and a sofa: slatted seat on shaped ends; a deep seat with rounded arms and split cushions
IW_ART.draw.bench=X=>{const{f,S0}=X,WD=S0.wood,MT=S0.metal;for(let i=0;i<3;i++)f(0,.46,-.16+i*.16).cbox(2,.05,.13,WD,0,.015);for(let i=0;i<3;i++)f(0,.62+i*.16,-.25-i*.02,cvRx(-.12)).cbox(2,.12,.04,WD,0,.012);for(const s of[-1,1]){f(s*.9,.23,0).cbox(.08,.46,.5,MT,0,.025);f(s*.9,.7,-.25,cvRx(-.12)).cbox(.07,.56,.07,MT,0,.02);f(s*.9,.03,0).cbox(.12,.06,.6,[.1,.1,.12],0,.02)}};
IW_ART.draw.sofa=X=>{const{f,S0}=X,c=scaleC(S0.acc,.55);f(0,.2,0).cbox(2.4,.3,.9,scaleC(c,.7),0,.06);for(const s of[-1,1]){f(s*.56,.42,.05).cbox(1.08,.2,.74,c,0,.07);f(s*.56,.74,-.34,cvRx(-.14)).cbox(1.08,.5,.18,scaleC(c,.92),0,.07);f(s*1.15,.5,0).cbox(.18,.56,.92,scaleC(c,.8),0,.08)}for(const sx of[-1,1])for(const sz of[-1,1])f(sx*1.05,.03,sz*.36).cbox(.1,.06,.1,[.1,.1,.12],0,.02)};

// ---- pass 2 (6 Dec 2026): what still read as blocks beside the people. Greenery as faceted rounds, not cubes; machines
// with a trim band, a set-in screen, a grille and feet.
IW_ART.blob=(X,lx,ly,lz,r,sy,col)=>{const g=X.f(lx,ly,lz);g.T.sy=sy;g.sphere(r,4,7,col)};
IW_ART.draw.tree=X=>{const{f,S0,v,rn}=X;f(0,.25,0).cbox(1,.5,1,v(S0.trim),0,.1);f(0,.5,0).cbox(.84,.04,.84,[.2,.14,.1],0,.01);f(0,1.45,0).cyl(.1,.06,1.9,7,[.3,.22,.15]);for(let i=0;i<3;i++){const an=i/3*TAU+.4;f(Math.cos(an)*.22,2.25,Math.sin(an)*.22,qAxis(Math.sin(an),0,-Math.cos(an),.7,q0())).cyl(.05,.03,.6,5,[.3,.22,.15])}
  for(let i=0;i<5;i++){const an=i/5*TAU;IW_ART.blob(X,Math.cos(an)*.5,2.55+rn()*.35,Math.sin(an)*.5,.56,.78,v([.16,.46,.22],.25))}IW_ART.blob(X,0,3.12,0,.62,.8,v([.2,.52,.26],.2))};
IW_ART.draw.planter=X=>{const{f,S0,v,rn}=X;f(0,.3,0).cbox(1.5,.6,1.5,S0.curves?[.8,.82,.84]:v(S0.trim),0,.12);f(0,.5,0).cbox(1.52,.05,1.52,S0.acc,.25,.02);f(0,.6,0).cbox(1.3,.04,1.3,[.2,.14,.1],0,.01);for(let i=0;i<6;i++){const an=i/6*TAU,r=.3+rn()*.25;IW_ART.blob(X,Math.cos(an)*r,.82+rn()*.18,Math.sin(an)*r,.27+rn()*.1,.85,v([.18,.5,.24],.2))}IW_ART.blob(X,0,1.2,0,.36,1,v([.2,.55,.26],.2));for(let i=0;i<3;i++){const an=i*2.1+.5;f(Math.cos(an)*.42,1.02,Math.sin(an)*.42).sphere(.05,3,5,[[1,.8,.3],[.9,.4,.6],[.8,.8,1]][i],.3)}};
IW_ART.draw.grass=X=>{const{f,a,v,rn}=X;f(0,.05,0).cbox(a.w||4,.1,a.d||4,v([.16,.4,.2],.1),0,.04);for(let i=0;i<(a.n||10);i++){const lx=(rn()-.5)*((a.w||4)-.5),lz=(rn()-.5)*((a.d||4)-.5);IW_ART.blob(X,lx,.2,lz,.2+rn()*.08,.8,v([.2,.5,.24],.3));if(rn()<.3)f(lx,.42,lz).sphere(.06,3,5,[[1,.8,.3],[.9,.4,.6],[.8,.8,1]][i%3],.3)}};
IW_ART.draw.machine=X=>{const{f,a,GL,S0,v}=X,MT=S0.metal,DK=S0.dark,ACC=S0.acc,BLK=[.05,.055,.065],t=a.t||0,c=v([[.3,.36,.42],[.4,.36,.28],[.28,.38,.34]][t%3]);
  f(0,.1,0).cbox(2.7,.2,2.1,DK,0,.05);f(0,1.2,0).cbox(2.6,2,2,c,0,.12);f(0,1.72,0).cbox(2.62,.1,2.02,ACC,.2,.02);f(0,2.3,0).cbox(2.2,.2,1.6,DK,0,.06);
  f(0,1.3,1.0).cbox(1.5,.9,.06,BLK,0,.03);f(0,1.3,1.035).box(1.3,.7,.01,ACC,.7);f(0,1.3,1.042).box(1.3,.01,.004,scaleC(ACC,.4),.3);for(let i=0;i<5;i++)f(-.95,.5+i*.09,1.005).box(.34,.035,.02,BLK);f(.95,.6,1.0).cbox(.34,.34,.05,[.95,.64,.1],.5,.02);f(.95,.6,1.03).cyl(.08,.08,.02,8,DK);
  for(const sx of[-1,1]){for(let i=0;i<4;i++)f(sx*1.305,.7+i*.26,0).box(.012,.1,1.3,scaleC(c,.6));f(sx*.9,1.25,-1.005).box(.5,1.4,.012,scaleC(c,.75))}
  f(.95,2.75,0).cyl(.14,.14,.8,8,MT);f(.95,3.12,0).cyl(.24,.17,.1,8,DK);f(-.7,2.46,.3).cyl(.2,.2,.12,10,MT);f(-.7,2.54,.3).cyl(.14,.14,.05,10,[.3,1,.5],.6);GL(0,1.4,1.6,ACC,.3,2.4)};

// ---- pass 3 (6 Dec 2026): the shell itself. Walls: a skirting, a recessed dark band at door-head height with a thin line of
// light in it, and panel seams. Doors: chamfered inner corners, a recessed header plate with a lit bar, a lit door panel on
// each jamb (red on a private door). Columns: framed lattice (or, in the round styles, a collared column with a lit ring).
// Trusses: node plates where they cross and, in tall rooms, a lower chord on hangers.
IW_ART.lit=S0=>{const k=S0.key;return k==='varkesh'?[1,.5,.2]:k==='ostrova'?[.7,.5,1]:k==='halcyon'?[.5,1,.95]:k==='unbound'?[1,.7,.35]:mixC(S0.acc,[.6,.9,1],.5)};
IW_ART.walls=o=>{const{bx,S0,R,hz,f,N,a,b,y0}=o,nn=hz?N[2]:N[0],L=b-a-.24,m=(a+b)/2,hh=Math.min(R.h,5.2),ys=y0+(R.h<3.3?R.h-.4:2.86),P=(al,y,w,h,col,em,dp)=>{const p=f-nn*dp;if(hz)bx(al,y,p,w,h,.03,col,em);else bx(p,y,al,.03,h,w,col,em)};
  P(m,y0+.08,L,.16,S0.dark,0,.02);P(m,ys,L,.17,scaleC(S0.dark,.9),0,.02);P(m,ys,L-.3,.03,IW_ART.lit(S0),.75,.035);
  const n=Math.floor((b-a)/4.5);for(let i=1;i<=n;i++)P(a+(b-a)*i/(n+1),y0+hh/2,.03,hh-.5,scaleC(S0.dark,1.1),0,.012)};
IW_ART.door=o=>{const{bx,D,hz,t,col,h,S0}=o,lit=D.lock?[1,.35,.25]:[.35,1,.6],q=s=>hz?qAxis(0,0,1,s*Math.PI/4,q0()):qAxis(1,0,0,-s*Math.PI/4,q0());
  for(const s of[-1,1]){const al=D.c+s*(D.w/2-.11),y=D.top-.11;if(hz)bx(al,y,D.z,.36,.1,t+.02,col,0,q(s));else bx(D.x,y,al,t+.02,.1,.36,col,0,q(s));
    // the door panel on the jamb, both faces
    for(const fc of[-1,1]){const ja=D.c+s*(D.w/2+.12),off=fc*(t/2+.012);if(hz){bx(ja,D.y+1.35,D.z+off,.15,.3,.02,[.05,.055,.065]);bx(ja,D.y+1.4,D.z+off+fc*.008,.09,.1,.012,lit,1)}else{bx(D.x+off,D.y+1.35,ja,.02,.3,.15,[.05,.055,.065]);bx(D.x+off+fc*.008,D.y+1.4,ja,.012,.1,.09,lit,1)}}}
  for(const fc of[-1,1]){const off=fc*(t/2+.012),w=Math.min(D.w*.6,2.4);if(hz){bx(D.c,D.top+.12,D.z+off,w,.12,.02,[.05,.055,.065]);bx(D.c,D.top+.12,D.z+off+fc*.008,w-.2,.03,.012,IW_ART.lit(S0),.9)}else{bx(D.x+off,D.top+.12,D.c,.02,.12,w,[.05,.055,.065]);bx(D.x+off+fc*.008,D.top+.12,D.c,.012,.03,w-.2,IW_ART.lit(S0),.9)}}};
IW_ART.truss=o=>{const{bx,R,nx,nz,ty,w,d,tc,strip}=o;if(nx*nz>110)return;for(let i=1;i<nx;i++)for(let j=1;j<nz;j++)bx(R.x0+w*i/nx,ty-.02,R.z0+d*j/nz,.24,.06,.24,scaleC(tc,.8));
  if(R.h>=4.6){for(let i=1;i<nx;i++){bx(R.x0+w*i/nx,ty-.5,(R.z0+R.z1)/2,.05,.06,d-.6,tc);for(let j=1;j<nz;j++)bx(R.x0+w*i/nx,ty-.26,R.z0+d*j/nz,.04,.5,.04,tc)}}};
IW_ART.draw.pillar=X=>{const{f,a,S0,v}=X,r=a.r||.5,h=a.h||6,MT=S0.metal,lit=IW_ART.lit(S0);
  if(S0.arches||S0.curves){const c=S0.arches?v(S0.wall,.04):[.9,.91,.93];f(0,h/2,0).cyl(r,r,h,12,c);f(0,.12,0).cyl(r+.24,r+.24,.24,12,S0.trim);f(0,.34,0).cyl(r+.1,r+.2,.2,12,S0.trim);f(0,h-.12,0).cyl(r+.24,r+.24,.24,12,S0.trim);f(0,h-.34,0).cyl(r+.2,r+.1,.2,12,S0.trim);f(0,2.3,0).cyl(r+.025,r+.025,.06,12,lit,.8,false);return}
  const e=r-.04,c=v(MT),B0=(GB.prototype.box0||GB.prototype.box);f(0,.2,0).cbox(2*r+.36,.4,2*r+.36,S0.trim,0,.08);f(0,h-.2,0).cbox(2*r+.36,.4,2*r+.36,S0.trim,0,.08);for(const sx of[-1,1])for(const sz of[-1,1])B0.call(f(sx*e,h/2,sz*e),.16,h-.8,.16,c);
  const n=Math.max(2,Math.round((h-.8)/2.2)),st=(h-.8)/n,dl=Math.hypot(2*e,st),an=Math.atan2(2*e,st);for(let k=0;k<n;k++){const y=.4+k*st,sg=k%2?1:-1,ym=y+st/2;if(k>0)B0.call(f(0,y,0),2*e+.16,.1,2*e+.16,scaleC(c,.85));
    for(const s of[-1,1]){B0.call(f(0,ym,s*e,qAxis(0,0,1,sg*an,q0())),.08,dl,.06,scaleC(c,.8));B0.call(f(s*e,ym,0,qAxis(1,0,0,sg*an,q0())),.06,dl,.08,scaleC(c,.8))}}
  f(0,2.3,0).box(2*e+.2,.06,2*e+.2,lit,.7)};

// ---- pass 4 (6 Dec 2026): the Lair's own shell, kept a hideout cut into rock (steel set into stone, nothing panelled over).
// Each rib gets a footing, a lit recess up its face and a gusset to its roof beam; each roof beam a lower chord on a zigzag web;
// a thin line of light along the wall rails; framed doors with a lit panel; a skirting and a lit band round the control room.
IW_ART.lair=o=>{const{bx,g,Pl,ST,STD,PNL,CY,WM,BLK}=o,{X,D,HH,two,cw,F,zc0,zc1}=Pl,B0=GB.prototype.box0,pb=(x,y,z,w,h,d,col,em,q)=>{B0.call(g.set(x,y,z,q),w,h,d,col,em);g.T=null};
  const n=Math.round(D/(two?10.5:9));for(let i=1;i<n;i++){const z=-D*i/n;for(const s of[-1,1]){bx(s*(X-.5),.3,z,1.3,.6,1.4,STD);pb(s*(X-1.06),4.2,z,.04,5.6,.1,CY,.7);pb(s*(X-1.04),4.2,z,.05,5.9,.24,BLK);
      pb(s*(X-2),HH-2.3,z,.22,3.6,.3,ST,0,qAxis(0,0,1,s*.78,q0()))}
    // the roof beam's web
    const yb=HH-2.7,L=2*X-7;pb(0,yb,z,L,.2,.24,STD);const m=Math.max(4,Math.round(L/4.5)),w=L/m,dl=Math.hypot(w,1.45),an=Math.atan2(w,1.45);for(let k=0;k<m;k++)pb(-L/2+(k+.5)*w,yb+.72,z,.1,dl,.12,STD,0,qAxis(0,0,1,(k%2?1:-1)*an,q0()))}
  for(const s of[-1,1])pb(s*(X-.42),HH*.45,-D/2,.03,.07,D-3,CY,.55);
  // doors: the back wall's (to the control room upstairs; at level 2 the bunk room under it), and the quarters door
  const door=(xc,w,y,top,z,face)=>{for(const s of[-1,1]){bx(xc+s*(w/2+.12),y+(top-y)/2,z,.24,top-y,.3,ST);pb(xc+s*(w/2-.1),top-.1,z,.34,.1,.32,ST,0,qAxis(0,0,1,s*Math.PI/4,q0()));pb(xc+s*(w/2+.12),y+1.35,z+face*.16,.15,.3,.02,BLK);pb(xc+s*(w/2+.12),y+1.4,z+face*.17,.09,.1,.012,[.35,1,.6],1)}bx(xc,top+.12,z,w+.48,.24,.3,ST)};
  door(0,2.2,F,F+2.4,-D+.12,1);if(two)door(0,2.4,0,2.4,-D+.12,1);try{door(3,1.4,F,F+2.3,zc1+(zc1>zc0?-.02:.02),zc1>zc0?-1:1)}catch(e){}
  // the control room: a skirting and a lit band along its two side walls
  {const z0=Math.min(zc0,zc1),z1=Math.max(zc0,zc1),L=z1-z0-.6,zm=(z0+z1)/2;for(const s of[-1,1]){pb(s*(cw-.02),F+.08,zm,.04,.16,L,STD);pb(s*(cw-.02),F+2.5,zm,.04,.17,L,STD);pb(s*(cw-.045),F+2.5,zm,.02,.03,L-.3,CY,.75)}}};
// the filing cabinet: a chamfered carcass, set-in drawer fronts each with a shaped pull and a label light
IW_ART.draw.cabinet=X=>{const{f,S0,v}=X,MT=S0.metal,c=v(S0.rich>.4||S0.curves?mixC(S0.wall,[.8,.8,.82],.3):MT,.04);f(0,.8,0).cbox(1.2,1.6,.56,c,0,.05);f(0,1.63,0).cbox(1.26,.06,.6,S0.dark,0,.02);f(0,.04,0).cbox(1.1,.08,.5,S0.dark,0,.02);
  for(let i=0;i<4;i++){const y=.3+i*.37;f(0,y,.283).cbox(1.06,.31,.02,scaleC(c,.9),0,.008);f(0,y+.04,.3).cbox(.34,.04,.03,[.6,.62,.66],0,.01);f(-.4,y+.09,.296).box(.1,.04,.006,S0.acc,.6)}f(-.3,1.76,0).cbox(.3,.2,.24,v([.42,.33,.2],.1),0,.03)};
