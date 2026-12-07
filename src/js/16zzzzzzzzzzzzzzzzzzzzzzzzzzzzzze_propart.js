//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzze_propart.js
// ============================================================ prop art pass: SAMPLE (5 Dec 2026)
// The user: "The quality of people has improved but the scenery, terminals, chairs, robots haven't been upgraded to match;
// please make a matching aesthetic." This is the sample for review, behind one switch (IW_ART.on, off in play until the
// user has seen it): every box of every prop gets chamfered edges; terminals, tables and stools, the security robot, the
// combat drone and the ambient drones and floor robots are reshaped. Collision is unchanged (the shapes keep their footprints).
// Original designs; the user's drone references were for qualities only (white shells, dark joints, ducted rotors with lit
// rings, light bars, walkers and crawlers).
const IW_ART={on:true,   /* (user, 5 Dec 2026) approved: on everywhere */ sheet:false,bevel:.03,draw:{},build:0,maxDim:3,minDim:.2};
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
  // stools: one exactly under everyone who sits at this table, then the table's own where nobody sits
  const n=a.n===undefined?3:a.n,pad=S0.rich>.4||S0.curves?scaleC(ACC,.6):[.25,.27,.32],p0=X.p,taken=[];IW_ART.stool=IW_ART.stool||((g,x,y,z,pad,MT)=>{const D=[.1,.1,.12];g.set(x,y+.46,z).cyl(.19,.21,.07,8,pad);g.set(x,y+.415,z).cyl(.2,.17,.03,8,MT,0,false);g.set(x,y+.22,z).cyl(.035,.035,.38,5,MT,0,false);g.set(x,y+.16,z).cyl(.14,.14,.02,8,MT,0,false);g.set(x,y+.025,z).cyl(.2,.16,.05,8,D)});
  for(const q of(X.P&&X.P.npc)||[])if(q.sit&&!q.path&&Math.abs((q.y||0)-p0.y)<.5&&Math.hypot(q.x-p0.x,q.z-p0.z)<1.6){IW_ART.stool(g,q.x,p0.y,q.z,pad,MT);q._seat=1;taken.push(q)}
  for(let i=0;i<n;i++){const an=i/n*TAU+.4,w=X.W(Math.cos(an)*1.05,0,Math.sin(an)*1.05);if(taken.some(q=>Math.hypot(q.x-w[0],q.z-w[2])<.55))continue;IW_ART.stool(g,w[0],p0.y,w[2],pad,MT)}
  if(a.mug){f(.2,.83,.1).cyl(.045,.04,.12,8,[.7,.6,.3]);f(-.3,.82,-.2).cyl(.045,.04,.1,8,[.5,.55,.6])}g.T=null};
// ---- the long mess table: a chamfered top on two shaped trestles, a slatted bench down either side
IW_ART.draw.longtable=X=>{const{f,a,S0,v,g}=X,MT=S0.metal,WD=S0.wood,L=(a&&a.len)||5;f(0,.76,0).cbox(L,.07,.96,WD);f(0,.71,0).cbox(L-.3,.04,.74,scaleC(WD,.7));for(const s of[-1,1]){f(s*(L/2-.5),.38,0).cbox(.1,.66,.6,MT);f(s*(L/2-.5),.04,0).cbox(.16,.08,.84,[.1,.1,.12]);f(s*(L/2-.5),.5,0).cbox(.12,.06,.74,scaleC(MT,.7))}f(0,.3,0).cbox(L-1,.05,.06,MT);
  for(const s of[-1,1]){for(const o of[-.08,.08])f(0,.44,s*.85+o).cbox(L,.045,.14,WD,0,.015);for(const e of[-1,1]){f(e*(L/2-.4),.21,s*.85).cbox(.08,.42,.3,MT,0,.025);f(e*(L/2-.4),.03,s*.85).cbox(.12,.06,.38,[.1,.1,.12],0,.02)}}
  if(a&&a.mess){   // a ship's mess: trays, mugs, a jug and a condiment rack left on the table
    const n=Math.max(2,Math.round(L/.9));for(let k=0;k<n;k++){const x=-L/2+L*(k+.5)/n,s=k%2?1:-1;if(k%3!==2){f(x,.805,s*.22).cbox(.4,.02,.28,scaleC(MT,1.15),0,.008);f(x-.08,.822,s*.22).box(.16,.016,.14,[.55,.45,.3]);f(x+.1,.825,s*.2).box(.1,.02,.1,[.35,.5,.3])}f(x+.24*s,.84,-s*.2).cyl(.035,.04,.09,6,k%2?[.8,.8,.76]:S0.acc||[.7,.5,.3])}
    f(.05,.88,0).cyl(.06,.07,.18,7,scaleC(MT,1.2));f(-.3,.83,.02).box(.2,.07,.1,scaleC(MT,.7));for(const o of[-.05,.05])f(-.3+o,.9,.02).cyl(.02,.02,.08,5,o>0?[.8,.25,.2]:[.85,.8,.6])}
  g.T=null};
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
  const n=Math.floor((b-a)/7);for(let i=1;i<=n;i++)P(a+(b-a)*i/(n+1),y0+hh/2,.03,hh-.5,scaleC(S0.dark,1.1),0,.012)};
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

// ============================================================ the other drones; vendors' stalls and shops (6 Dec 2026)
// Each of your drones has its own shape (the game tints it with the kind's colour, so the shells are pale and the lights lit):
//   shield BULWARK: a broad six-sided disc with a projector dome under it and an emitter ring · medic SALVE: a rounded pod with
//   a lit cross and a little arm · hacker CIPHER: slim, with a dish, a mast of aerials and a hanging probe · scout MAGPIE: small,
//   one big eye, a tail fin, bare rotors · saboteur TINDER: a low dark wedge with charges slung under it and a claw.
// The rotors sit where the combat drone's do, so the game's own drawing of them holds for every kind.
{const o=bdDroneMesh2;bdDroneMesh2=function(part,kind){let k=kind;try{if(!k)k=LR&&LR.bd&&LR.bd.drone&&LR.bd.drone.k}catch(e){}if(!k||k==='combat')return o.call(this,part);const key='bd_drone3_'+k+'_'+part;if(MESH[key])return MESH[key];
  const g=new GB(),SH=[1.5,1.52,1.55],DK=[.22,.23,.26],MD=[.85,.88,.95],C=[1,1,1],rx=cvRx(Math.PI/2),duct=(lit,bare)=>{for(const sx of[-1,1])for(const sz of[-1,1]){const x=sx*.27,z=sz*.2;g.set(sx*.14,.01,sz*.11,cvRy(Math.atan2(sx,sz*.7))).cbox(.04,.025,.22,DK,0,.008);if(!bare){g.set(x,.03,z).torus(.125,.02,10,4,MD);g.set(x,.008,z).torus(.118,.006,10,3,C,lit)}g.set(x,.03,z).cyl(.022,.022,.05,6,DK)}};
  if(part==='blade'){for(let i=0;i<(k==='scout'?2:3);i++)g.set(0,0,0,cvRy(i*TAU/(k==='scout'?2:3))).box(.016,.004,k==='scout'?.24:.19,[.2,.22,.25])}
  else if(k==='shield'){g.set(0,.02,0).cyl(.21,.25,.07,6,SH);g.set(0,.07,0).cyl(.13,.2,.04,6,SH);g.set(0,-.05,0,null,1,.6,1).sphere(.15,5,8,MD);g.set(0,-.13,0).cyl(.05,.09,.05,8,DK);g.set(0,-.16,0).cyl(.045,.045,.01,8,C,1);g.set(0,-.02,0).torus(.265,.01,12,4,C,.6);for(let i=0;i<6;i++){const a=i/6*TAU;g.set(Math.cos(a)*.24,.02,Math.sin(a)*.24,cvRy(-a)).box(.05,.05,.03,DK)}duct(.5)}
  else if(k==='medic'){g.set(0,0,0,null,1,.62,1.15).sphere(.17,6,9,SH);g.set(0,.108,0).box(.14,.01,.045,[1,.35,.3],1);g.set(0,.108,0).box(.045,.01,.14,[1,.35,.3],1);for(const sx of[-1,1]){g.set(sx*.168,.0,.02).box(.008,.09,.03,[1,.35,.3],1);g.set(sx*.168,.0,.02).box(.008,.03,.09,[1,.35,.3],1)}
    g.set(0,-.13,.05).cyl(.02,.02,.1,6,DK);g.set(0,-.2,.09,cvRx(.7)).cyl(.014,.014,.12,6,MD);g.set(0,-.25,.14).sphere(.028,4,6,C,.9);g.set(0,-.02,.195).cbox(.09,.035,.02,C,1,.006);duct(.7)}
  else if(k==='hacker'){bdExt(g,[[-.2,-.025],[.2,-.03],[.24,0],[.2,.04],[-.18,.05]],.11,.03,SH);g.set(0,.06,-.02).cbox(.07,.03,.2,DK,0,.01);g.set(0,.13,-.12,cvRx(-.5)).cyl(.1,.02,.05,8,MD);g.set(0,.16,-.135,cvRx(-.5)).cyl(.012,.012,.07,5,DK);
    for(const[x,h]of[[-.03,.22],[0,.3],[.03,.17]]){g.set(x,.07+h/2,.06).cyl(.005,.005,h,4,DK);g.set(x,.07+h,.06).box(.014,.014,.014,C,1)}g.set(0,-.1,.02).cyl(.006,.006,.16,4,DK);g.set(0,-.2,.02).cbox(.04,.05,.04,DK,0,.01);g.set(0,-.2,.042).box(.02,.02,.004,C,1);
    for(const sd of[-1,1])for(let i=0;i<3;i++)g.set(sd*.057,.01,-.08+i*.07).box(.004,.016,.04,C,.9);g.set(0,.005,.245).cbox(.06,.03,.015,C,1,.004);duct(.4)}
  else if(k==='scout'){g.set(0,0,.02,null,1,.85,1.25).sphere(.095,5,8,SH);g.set(0,.0,.125).sphere(.06,5,8,DK);g.set(0,.0,.165).sphere(.035,4,6,C,1);g.set(0,.01,-.16).cbox(.03,.03,.16,MD,0,.008);bdExt(g,[[-.3,.0],[-.18,.0],[-.2,.11],[-.29,.13]],.012,.004,SH);g.set(0,.09,.0).cyl(.004,.004,.1,4,DK);g.set(0,.14,0).box(.012,.012,.012,[1,.3,.2],1);duct(0,true)}
  else{bdExt(g,[[-.22,-.03],[.14,-.045],[.27,-.02],[.2,.03],[-.14,.055],[-.24,.02]],.22,.04,[.42,.43,.46]);g.set(0,.058,-.05).cbox(.14,.02,.16,DK,0,.006);for(const sx of[-1,1]){g.set(sx*.06,-.085,-.02,rx).cyl(.034,.034,.2,8,[.7,.3,.2]);g.set(sx*.06,-.085,.085,rx).cyl(.036,.036,.012,8,DK);g.set(sx*.06,-.085,-.125,rx).cyl(.02,.02,.01,8,[1,.4,.2],1)}
    for(const sx of[-1,1]){g.set(sx*.03,-.05,.27,cvRx(.5)).cbox(.016,.016,.1,DK,0,.004);g.set(sx*.03,-.085,.325,cvRx(-.6)).cbox(.014,.014,.06,DK,0,.004)}g.set(0,0,.262).cbox(.12,.012,.01,[1,.45,.2],1,.003);duct(.35)}
  g.T=null;return MESH[key]=g.upload()}}
// ---- vendors. Prop kinds: 'stall' (the market stall, restyled), 'gearshop' (a counter with a gun wall and armour stands behind),
// 'droneshop' (a counter under a rail of display drones), 'bmtable' (a back-room table). Each takes its makers' style from the
// place: Halcyon clean white with a lit edge, Varkesh a riveted steel frame and plate roof, Ostrova dark and angular with violet
// light, the Unbound a crooked tarp on poles, freeports a striped patchwork awning. Customers stand at +z, the vendor at -z.
// iwVendorAt(P,kind,x,z,y,yaw,a) places the prop, its extra solid parts and the vendor behind the counter in one call.
IW_SOL.alleyfill=[1,.2];IW_SOLH.alleyfill=1.3;IW_SOL.gearshop=[2,.5];IW_SOL.droneshop=[1.8,.5];IW_SOL.bmtable=[1.1,.6];IW_SOLH.gearshop=1.1;IW_SOLH.droneshop=1.1;IW_SOLH.bmtable=.9;
IW_ART.canopy=(X,w,d,y,i)=>{const{f,S0,v}=X,k=S0.key,MT=S0.metal,A=S0.acc,lit=IW_ART.lit(S0),post=(x,z,h,lean)=>f(x,h/2,z,lean?qAxis(0,0,1,lean,q0()):null).cbox(.08,h,.08,k==='unbound'?[.3,.24,.2]:MT,0,.02),C5=[[.8,.3,.25],[.25,.5,.75],[.8,.65,.2],[.3,.65,.4],[.6,.35,.7]];
  if(k==='halcyon'){for(const sx of[-1,1])post(sx*w/2,-d/2+.1,y);f(0,y+.04,.1).cbox(w+.3,.08,d+.5,[.92,.94,.96],0,.03);f(0,y-.01,d/2+.36).box(w+.2,.03,.03,lit,1);f(0,y-.2,-d/2+.1).box(w,.3,.03,scaleC(A,.9),.3)}
  else if(k==='varkesh'){for(const sx of[-1,1])for(const sz of[-1,1])post(sx*w/2,sz*d/2,y);f(0,y+.06,0).cbox(w+.3,.12,d+.3,v(MT),0,.03);for(const sx of[-1,1])f(sx*(w/2+.02),y-.3,0,qAxis(1,0,0,.6,q0())).box(.06,.06,d*1.1,S0.dark);for(let j=0;j<6;j++)f(-w/2+.2+j*(w-.4)/5,y+.125,d/2+.1).box(.05,.02,.05,S0.dark);f(0,y-.12,d/2+.16).box(w,.12,.03,[.95,.64,.1],.35)}
  else if(k==='ostrova'){for(const sx of[-1,1])post(sx*w/2,-d/2+.1,y+.3);f(0,y+.18,.1,cvRx(.22)).cbox(w+.2,.06,d+.5,[.16,.15,.22],0,.02);f(0,y-.02,d/2+.34).box(w+.1,.03,.03,lit,1);for(const sx of[-1,1])f(sx*(w/2+.06),y+.14,.1,cvRx(.22)).box(.03,.1,d+.4,lit,.6)}
  else if(k==='unbound'){post(-w/2,-d/2,y+.2,.06);post(w/2,-d/2,y-.1,-.05);post(-w/2+.1,d/2,y-.3,-.04);post(w/2,d/2,y-.05,.07);f(0,y,0,qMul(cvRx(.12),qAxis(0,0,1,.07,q0()),q0())).cbox(w+.4,.04,d+.4,[.42,.34,.24],0,.015);f(.4,y+.03,.1,qMul(cvRx(.12),qAxis(0,0,1,.07,q0()),q0())).box(1,.03,.8,[.3,.36,.33]);f(-w/2-.1,y-.4,0).box(.03,.6,.5,[.5,.2,.15])}
  else{for(const sx of[-1,1])post(sx*w/2,-d/2+.1,y+.2);for(const sx of[-1,1])post(sx*w/2,d/2+.2,y-.25);const n=6;for(let j=0;j<n;j++)f(-w/2-.1+(j+.5)*(w+.2)/n,y,.15,cvRx(.24)).box((w+.2)/n,.04,d+.5,j%2?[.9,.88,.8]:C5[(i+(k==='company'?1:0))%5]);f(0,y-.36,d/2+.38).box(w+.2,.2,.03,C5[i%5],.1)}};
IW_ART.counter=(X,w,d,glass)=>{const{f,S0,v}=X,k=S0.key,body=k==='unbound'?[.34,.26,.2]:k==='halcyon'?[.9,.91,.93]:v(S0.trim),top=k==='halcyon'?[.2,.22,.26]:k==='ostrova'?[.12,.11,.16]:S0.wood,lit=IW_ART.lit(S0);f(0,.5,0).cbox(w,1,d,body,0,.05);f(0,1.03,.03).cbox(w+.16,.06,d+.14,top,0,.02);f(0,.08,d/2+.01).box(w-.1,.12,.02,S0.dark);
  const n=Math.max(2,Math.round(w/1));for(let j=0;j<n;j++)GB.prototype.box0.call(f(-w/2+(j+.5)*w/n,.56,d/2+.006),w/n-.12,.62,.02,scaleC(body,.86));f(0,.94,d/2+.012).box(w-.1,.025,.012,lit,.7);if(k==='varkesh')for(let j=0;j<=n;j++)f(-w/2+j*w/n,.5,d/2+.01).box(.05,.9,.03,S0.dark);if(k==='unbound'){f(w*.2,.5,d/2+.02).box(.5,.4,.02,[.5,.52,.55]);f(-w*.3,.3,d/2+.02,qAxis(0,0,1,.1,q0())).box(.4,.3,.02,[.45,.2,.15])}
  if(glass){f(0,1.12,.05).cbox(w*.7,.12,d*.6,[.3,.5,.6],.25,.02);f(0,1.185,.05).box(w*.7+.02,.012,d*.6+.02,S0.metal)}};
IW_ART.draw.stall=X=>{const{f,a,S0,v,rn}=X,i=a.i||0,C5=[[.8,.3,.25],[.25,.5,.75],[.8,.65,.2],[.3,.65,.4],[.6,.35,.7]];IW_ART.counter(X,2.8,1.2,false);IW_ART.canopy(X,2.9,1.4,2.7,i);
  // goods: three trays, each of its own kind (round fruit, tins, wrapped parcels), and a hanging scale or lamp
  for(let t=0;t<3;t++){const x=-.9+t*.9,c=C5[(i+t*2)%5];f(x,1.1,.1).cbox(.74,.08,.8,S0.scrap?[.3,.24,.2]:[.36,.3,.22],0,.02);for(let j=0;j<4;j++){const gx=x-.18+(j%2)*.36,gz=-.1+Math.floor(j/2)*.34;if((t+i)%3===0)f(gx,1.22,gz).sphere(.11,3,5,v(c,.15));else if((t+i)%3===1)f(gx,1.22,gz).cyl(.09,.09,.16,6,v(c,.12));else GB.prototype.box0.call(f(gx,1.2,gz),.24,.12,.22,v(c,.12))}}
  f(1.15,2.2,.3).cyl(.004,.004,.7,3,[.1,.1,.12]);f(1.15,1.82,.3).cyl(.07,.1,.1,7,S0.lightC||[1,.9,.7],.9);X.GL(0,2.2,.6,S0.lightC||[1,.9,.7],.3,3)};
IW_ART.gun=(X,x,y,z,len,col)=>{const{f}=X,D=[.09,.09,.11],rz=qAxis(0,1,0,Math.PI/2,q0());f(x,y,z).cbox(len*.5,.09,.05,col,0,.015);f(x-len*.38,y-.015,z).cbox(len*.28,.07,.045,D,0,.012);f(x+len*.42,y+.012,z).box(len*.36,.035,.035,D);f(x-.04,y-.09,z,qAxis(0,0,1,.3,q0())).box(.04,.11,.04,D);f(x+len*.1,y+.06,z).box(len*.2,.02,.02,D)};
IW_ART.draw.gearshop=X=>{const{f,S0,v,GL}=X,MT=S0.metal,A=S0.acc,lit=IW_ART.lit(S0),k=S0.key;IW_ART.counter(X,4,1,true);
  // on the counter: two pistols on a mat, a cell charger with three cells
  f(-1.1,1.07,.1).box(.7,.01,.4,[.1,.1,.12]);for(const sx of[-1,1]){f(-1.1+sx*.17,1.1,.1).cbox(.2,.05,.04,MT,0,.01);f(-1.16+sx*.17,1.085,.16).box(.04,.03,.09,[.09,.09,.11])}f(1.2,1.12,.1).cbox(.4,.12,.22,S0.dark,0,.02);for(let j=0;j<3;j++)f(1.08+j*.12,1.22,.1).cyl(.035,.035,.1,7,[.4,.9,1],.8);
  // behind: the gun wall (a framed panel, four long guns on pegs, a lit header) and an armour stand either side
  f(0,1.25,-1.5).cbox(3,2.3,.12,k==='unbound'?[.36,.3,.24]:mixC(S0.trim,[.5,.52,.56],.5),0,.03);for(let j=0;j<4;j++)f(0,.6+j*.38,-1.435).box(2.8,.02,.01,S0.dark);f(0,2.44,-1.44).box(2.8,.06,.03,lit,.9);for(const sx of[-1,1])f(sx*1.52,1.25,-1.48).cbox(.1,2.4,.18,MT,0,.03);
  [[.9,1.9,A],[1.15,1.52,MT],[.8,1.14,[.3,.32,.36]],[1.25,.76,scaleC(A,.6)]].forEach((q,j)=>{IW_ART.gun(X,(j%2?.25:-.3),q[1],-1.4,q[0],q[2]);for(const px of[-.35,.4])f(px+(j%2?.25:-.3),q[1]-.07,-1.41).box(.03,.03,.08,MT)});
  for(const sx of[-1,1]){const x=sx*2.15,z=-1.35,c=sx<0?scaleC(A,.75):[.34,.36,.4];f(x,.04,z).cyl(.26,.3,.08,8,S0.dark);f(x,.6,z).cyl(.03,.03,1.1,6,MT);f(x,1.32,z).cbox(.44,.5,.26,c,0,.08);f(x,1.02,z).cbox(.36,.14,.22,scaleC(c,.8),0,.04);for(const s2 of[-1,1])f(x+s2*.27,1.5,z,null,1,.75,1).sphere(.1,4,7,scaleC(c,.85));f(x,1.74,z).sphere(.13,5,8,scaleC(c,.9));f(x,1.74,z+.115).box(.16,.035,.02,lit,.8)}
  GL(0,2.2,-.6,lit,.35,3.4)};
IW_ART.miniDrone=(X,x,y,z,yaw,col)=>{const{f}=X,q=cvRy(yaw);f(x,y,z,q).cbox(.2,.07,.26,col,0,.025);for(const sx of[-1,1])for(const sz of[-1,1])f(x+sx*.19,y+.02,z+sz*.15).torus(.085,.014,8,3,[.2,.22,.25]);f(x,y-.01,z+.14,q).box(.08,.025,.012,[.4,.9,1],1)};
IW_ART.draw.droneshop=X=>{const{f,S0,v,GL}=X,MT=S0.metal,lit=IW_ART.lit(S0);IW_ART.counter(X,3.6,1,false);
  // a rail overhead with three display drones on drop rods; a charging pad and a stripped drone on the counter; parts bins behind
  for(const sx of[-1,1])f(sx*1.75,1.35,-.42).cbox(.08,2.7,.08,MT,0,.02);f(0,2.68,-.42).cbox(3.6,.08,.1,MT,0,.02);f(0,2.62,-.42).box(3.3,.025,.03,lit,.9);
  [[-1.1,[.92,.93,.95]],[0,[.36,.38,.42]],[1.1,S0.acc]].forEach((q,j)=>{f(q[0],2.36,-.42).cyl(.006,.006,.56,4,[.1,.1,.12]);IW_ART.miniDrone(X,q[0],2.04,-.42,.4+j*.9,q[1])});
  f(-1.1,1.085,.1).cyl(.24,.27,.05,10,S0.dark);f(-1.1,1.115,.1).torus(.2,.012,10,3,lit,1);IW_ART.miniDrone(X,-1.1,1.26,.1,.6,[.92,.93,.95]);f(.5,1.09,.1).cbox(.5,.05,.36,[.1,.1,.12],0,.01);f(.5,1.13,.1).cbox(.2,.05,.26,MT,0,.02);for(let j=0;j<4;j++)f(.9+(j%2)*.16,1.085,-.05+Math.floor(j/2)*.2).torus(.06,.012,7,3,[.2,.22,.25]);f(1.45,1.14,.1).cbox(.24,.16,.2,S0.dark,0,.02);f(1.45,1.16,.205).box(.16,.08,.006,lit,.9);
  for(let j=0;j<3;j++){f(-1+j*1,.5,-1.25).cbox(.8,1,.5,v(j%2?S0.metal:S0.trim),0,.04);for(let r=0;r<3;r++)f(-1+j*1,.24+r*.3,-.995).cbox(.66,.22,.02,[.1,.1,.12],0,.006)}GL(0,2.2,.3,lit,.35,3.2)};
IW_ART.draw.bmtable=X=>{const{f,S0,v,GL}=X,D=[.1,.1,.12];
  // a low table under a dark cloth, an open case of goods that glow, a shuttered lamp, crates to sit on, a tarped stack beside
  f(0,.4,0).cbox(1.9,.8,.9,[.22,.18,.16],0,.03);f(0,.82,0).cbox(2.1,.04,1.05,[.16,.1,.14],0,.012);for(const sx of[-1,1])f(sx*1.04,.55,0).box(.02,.5,1,[.16,.1,.14]);
  f(-.35,.9,.05).cbox(.7,.12,.46,D,0,.02);f(-.35,1.1,-.19,cvRx(-1.1)).cbox(.7,.03,.46,D,0,.012);for(let j=0;j<3;j++)f(-.56+j*.21,.975,.05).cbox(.14,.03,.3,[[.4,.9,1],[1,.5,.2],[.6,1,.5]][j],.9,.008);
  f(.6,.96,.1).cyl(.07,.08,.2,6,[.3,.24,.16]);f(.6,.96,.1).cyl(.05,.05,.12,6,[1,.75,.4],1);f(.6,1.08,.1).cyl(.02,.07,.05,6,D);f(.3,.87,-.2).cbox(.3,.05,.2,[.5,.48,.4],0,.01);
  for(const sx of[-1,1])f(sx*.55,.22,-1.0).cbox(.45,.44,.45,v([.36,.3,.22],.1),0,.03);f(1.7,.45,-.3).cbox(.9,.9,.9,[.26,.3,.27],0,.14);for(const z of[-.6,0])f(1.7,.45,z).box(.94,.94,.05,D);GL(.6,1.3,.5,[1,.7,.4],.4,2.6)};
function iwVendorAt(P,kind,x,z,y,yaw,a){y=y||0;yaw=yaw||0;P.prop(kind,x,z,y,yaw,a||{});const c=Math.cos(yaw),s=Math.sin(yaw),W=(lx,lz)=>[x+lx*c+lz*s,z-lx*s+lz*c],sw=Math.abs(s)>.7,so=(lx,lz,hw,hd,h)=>{const p=W(lx,lz);P.so(p[0],p[1],sw?hd:hw,sw?hw:hd,y);P.sol[P.sol.length-1].h=h};
  if(kind==='gearshop'){so(0,-1.5,1.6,.12,2.4);so(-2.15,-1.35,.3,.3,1.9);so(2.15,-1.35,.3,.3,1.9)}else if(kind==='droneshop')so(0,-1.25,1.5,.28,1);else if(kind==='bmtable')so(1.7,-.3,.47,.47,.9);
  const back=kind==='stall'?-1.3:kind==='bmtable'?-.95:-.85,p=W(kind==='bmtable'?0:.3,back);let room='';try{const f0=lrFloorAt(P,p[0],p[1],y);room=f0?f0.room:''}catch(e){}const n={x:p[0],z:p[1],y,yaw,room,vendor:kind,role:kind==='stall'?'bar':kind==='bmtable'?'civ':'crew'};if(kind==='bmtable')n.sit=true;P.person(n);return n}

// ---- (6 Dec 2026, a user's screenshot: a gunner "isn't sitting properly") nobody sits on nothing. Whoever sits at a table has
// its stool under them (above); the gunner's seat is a real seat with the gunner in it; and anyone else told to sit gets a
// stool where they are, unless a bench, sofa, booth, bed or long table is already under them.
IW_ART.draw.gunseat=X=>{const{f,S0,v,GL}=X,MT=S0.metal,DK=S0.dark,BLK=[.05,.055,.065];f(0,.07,.05).cbox(1.1,.14,1.5,DK,0,.04);f(0,.26,.1).cyl(.12,.16,.3,8,MT);f(0,.43,.1).cbox(.56,.1,.56,[.2,.2,.24],0,.04);f(0,.9,-.24,cvRx(-.12)).cbox(.52,.9,.1,[.2,.2,.24],0,.04);f(0,1.38,-.3,cvRx(-.12)).cbox(.3,.2,.1,DK,0,.03);
  // the yoke on its column, a pedal bar, the sight screen on an arm ahead
  f(0,.4,.62,cvRx(-.35)).cyl(.035,.035,.8,6,MT);for(const s of[-1,1]){f(s*.2,.8,.5).cbox(.07,.2,.07,[.95,.64,.1],.3,.02);f(s*.2,.68,.5).box(.04,.06,.04,DK)}f(0,.72,.5).box(.46,.04,.05,DK);f(0,.12,.62).cbox(.5,.06,.16,MT,0,.02);
  for(const s of[-1,1])f(s*.6,.75,.95).cbox(.06,1.5,.06,MT,0,.02);f(0,1.42,.98,cvRx(.15)).cbox(1.3,.7,.07,BLK,0,.02);f(0,1.42,.94,cvRx(.15)).box(1.18,.58,.012,[.9,.35,.2],.7);f(0,1.42,.932,cvRx(.15)).box(.3,.012,.004,[1,.9,.7],1);f(0,1.42,.932,cvRx(.15)).box(.012,.3,.004,[1,.9,.7],1);GL(0,1.3,.2,[1,.4,.2],.3,2.4)};
IW_SOL.gunseat=[.6,.85];
{const o=iwBuild;iwBuild=function(P){try{if(IW_ART.on){const e0=P.extra;if(!P._seatX){P._seatX=1;P.extra=function(g,gl,glow,fires,K){if(e0)e0.apply(this,arguments);try{const under=['bench','sofa','booth','bed','bunk','longtable','gunseat','table'],S0=P.S;
        for(const q of P.npc||[]){if(!q.sit||q.path||q._seat)continue;if((P.props||[]).some(p=>under.includes(p.k)&&Math.abs(p.y-(q.y||0))<.6&&Math.hypot(p.x-q.x,p.z-q.z)<(p.k==='table'?1.6:p.k==='longtable'?((p.a&&p.a.len)||5)/2+.3:1.3)))continue;if(IW_ART.stool){IW_ART.stool(g,q.x,q.y||0,q.z,[.25,.27,.32],S0.metal);g.T=null}}}catch(e){}}}}}catch(e){}return o.apply(this,arguments)}}
// ---- the lower hangar deck under the hangar wing's window: lit pad markings and hazard edging round each ship, a fuel main
// along the wall with a hose out to every pad, stacks of cargo, a gantry crane across the deck, work lights
IW_ART.draw.deckdress=X=>{const{f,a,S0,v,GL,g}=X,MT=S0.metal,DK=S0.dark,HZ=[.95,.72,.1],lit=IW_ART.lit(S0),hw=a.hw,hl=a.hl,H=a.h||10,B0=GB.prototype.box0,bx=(x,y,z,w,h,d,c,em,q)=>B0.call(f(x,y,z,q),w,h,d,c,em),CR=[[.42,.33,.2],[.24,.33,.3],[.36,.36,.38],[.45,.24,.16],[.2,.27,.4]];
  (a.pads||[]).forEach((p,i)=>{const[x,z,pw,pl]=p;for(const s of[-1,1]){bx(x+s*pw,.02,z,.16,.02,2*pl,lit,.8);bx(x,.02,z+s*pl,2*pw,.02,.16,lit,.8)}for(const sx of[-1,1])for(const sz of[-1,1]){bx(x+sx*(pw-.9),.022,z+sz*(pl+.5),1.6,.02,.4,HZ,.35);bx(x+sx*pw,.3,z+sz*pl,.14,.6,.14,DK);bx(x+sx*pw,.64,z+sz*pl,.1,.08,.1,i?[.3,1,.5]:[1,.4,.25],1)}
    bx(x,.022,z,1.6,.02,.2,[.9,.9,.85],.5);bx(x,.022,z,.2,.02,1.6,[.9,.9,.85],.5);
    // the hose from the main, a fuel cart at its end
    const n=7,x0=hw-.5,x1=x+pw+.6;for(let j=0;j<n;j++){const u=(j+.5)/n,xx=x0+(x1-x0)*u;bx(xx,.12+.25*Math.sin(Math.PI*u)*.0,z+pl*.5+Math.sin(u*6)*.5,(x0-x1)/n*-1+.05,.1,.1,[.12,.12,.14])}f(x1,.4,z+pl*.5).cbox(.9,.6,.6,v([.8,.55,.15],.1),0,.06);f(x1,.75,z+pl*.5).cyl(.2,.2,.12,8,DK);
    GL(x,3,z,S0.lightC||[1,.95,.8],.5,Math.max(8,pw*1.6))});
  // the fuel main and its valves; cargo along the near wall; work lights
  f(hw-.35,1.2,0,cvRx(Math.PI/2)).cyl(.22,.22,2*hl-2,8,v(MT));f(hw-.35,1.75,0,cvRx(Math.PI/2)).cyl(.1,.1,2*hl-2,6,[.75,.3,.2]);for(let z=-hl+2;z<hl-1;z+=5){f(hw-.35,.6,z).cbox(.3,1.2,.3,DK,0,.04);f(hw-.6,1.2,z,qAxis(0,0,1,Math.PI/2,q0())).cyl(.16,.16,.1,8,[.8,.25,.2])}
  for(let i=0;i<6;i++){const z=-hl+2.2+i*(2*hl-4.4)/5,x=-hw+1.4+((i*7)%3)*.2;f(x,.55,z).cbox(1.3,1.1,1.3,v(CR[i%5],.1),0,.05);bx(x,1.12,z,1.36,.06,1.36,scaleC(CR[i%5],.55));if(i%2)f(x+.1,1.55,z).cbox(1,.8,1,v(CR[(i+2)%5],.1),0,.05);if(i%3===0)f(x+1.5,.5,z+.3).cbox(1.2,1,1.2,v(CR[(i+1)%5],.1),0,.05)}
  // the gantry: a rail down each long side, the bridge across, the trolley and its hook
  const gy=H-2.2,gz=-hl*.25;for(const s of[-1,1]){bx(s*(hw-1),gy,0,.4,.4,2*hl-1.5,v(MT));for(let z=-hl+1.5;z<hl;z+=6)bx(s*(hw-.6),gy-.5,z,.8,.5,.4,DK)}bx(0,gy+.5,gz,2*hw-1.6,.9,.9,v([.85,.62,.12]));bx(0,gy+.5,gz+.5,2*hw-1.6,.2,.06,[.05,.05,.06]);for(let x=-hw+2;x<hw-1;x+=3)bx(x,gy+.5,gz-.46,1.4,.5,.02,[.1,.1,.12]);
  bx(-hw*.3,gy-.2,gz,1.6,.5,1.4,DK);bx(-hw*.3,gy-2.4,gz,.05,4,.05,[.05,.05,.06]);bx(-hw*.3,gy-4.5,gz,.4,.5,.3,HZ);bx(-hw*.3,gy+.1,gz+.72,.3,.14,.04,[1,.4,.25],1);
  for(const s of[-1,1])for(const z of[-hl*.6,hl*.6]){bx(s*(hw-.4),H*.55,z,.3,.2,1.6,S0.lightC||[1,.95,.8],1);GL(s*(hw-2),H*.5,z,S0.lightC||[1,.95,.8],.45,12)}g.T=null};
// working drones over that deck (three, on slow rounds between the pads and the cargo)
{const o=iwBotsMake;iwBotsMake=function(H){const L=o.apply(this,arguments);try{const d=H.Pl.deck2;if(d&&IW_ART.on){const cx=(d.x0+d.x1)/2,cz=(d.z0+d.z1)/2,w=(d.x1-d.x0)/2-2,l=(d.z1-d.z0)/2-2;for(let i=0;i<3;i++){const pts=[[cx-w*.8,cz-l*.7+i*l*.5,1.6+i*.5],[cx+w*.3,cz-l*.5+i*4,3+i],[cx+w*.6,cz+l*.6-i*3,2.2+i*.6],[cx-w*.5,cz+l*.3,4+i*.5]],seg=[];let T=0;for(let j=0;j<pts.length;j++){const a=pts[j],b=pts[(j+1)%pts.length],mv=Math.hypot(b[0]-a[0],b[1]-a[1])/1.6,dw=2+i;seg.push([T,mv,dw]);T+=mv+dw}L.push({kind:0,y:d.y,pts,seg,T,ph:i*9.7,job:i,room:'deck2'})}}}catch(e){}return L}}

// a service alley between two buildings (local +z runs in from the street): the street's own paving, a low gate across the
// mouth, pipes and a vent on the side walls, bins and crates, a lamp, and at the back a wall with a door
IW_ART.draw.alleyfill=X=>{const{f,a,S0,v,GL,g}=X,w=a.w,d=a.d||6,h=a.h||5,MT=S0.metal,DK=S0.dark,lit=IW_ART.lit(S0),B0=GB.prototype.box0,bx=(x,y,z,W,Hh,D,c,em)=>B0.call(f(x,y,z),W,Hh,D,c,em),wall=mixC(S0.wall,[.3,.3,.33],.45),i=a.i||0;
  if(a.plug){bx(0,h/2,.35,w+.1,h,.3,v(wall,.05));f(0,Math.min(h,9)/2,.19).cyl(Math.min(.09,w*.3),Math.min(.09,w*.3),Math.min(h,9)-.3,6,MT);g.T=null;return}
  bx(0,.012,d/2,w,.03,d,a.fc||S0.floor);bx(0,.014,d/2,.5,.03,d-.4,scaleC(a.fc||S0.floor,.8));
  // the back wall, panelled, with a door, a lit sign bar and a step
  bx(0,h/2,d,w+.9,h,.3,v(wall,.05));for(let j=1;j<=Math.min(8,Math.floor(h/3));j++)bx(0,j*3,d-.16,w,.05,.02,scaleC(wall,.75));for(let y=5;y<h-1.5;y+=3.4)for(const sx of[-1,1])if(w>2.4)bx(sx*w*.22,y,d-.17,w*.22,1.1,.03,(Math.round(y*7+sx)%3)?[.9,.8,.5]:[.2,.24,.3],(Math.round(y*7+sx)%3)?.5:0);f(-w*.12,1.12,d-.18).cbox(1.1,2.24,.1,MT,0,.03);f(-w*.12,1.08,d-.24).cbox(.9,2.06,.04,scaleC(S0.trim,.7),0,.01);bx(-w*.12+.3,1.1,d-.27,.05,.16,.02,DK);bx(-w*.12,2.36,d-.2,.9,.08,.04,lit,.9);bx(-w*.12,.06,d-.45,1.3,.12,.5,DK);bx(-w*.12+.72,1.4,d-.19,.12,.2,.03,[.35,1,.6],.9);
  // on the side walls: pipes, a vent box with a grille, a cable run
  for(const s of[-1,1]){const x=s*(w/2-.14),ph=Math.min(h,9);for(const z of s>0?[1.2,1.5,d-1.2]:[2.2,d-.8])f(x,ph/2,z).cyl(.07,.07,ph-.4,6,s>0?v(MT):[.6,.3,.22]);bx(s*(w/2-.03),2.9,d/2,.03,.05,d-.6,[.06,.06,.07])}
  f(-(w/2-.3),2.3,d*.45).cbox(.5,.7,.9,v(MT),0,.05);for(let j=0;j<4;j++)bx(-(w/2-.56),2.1+j*.13,d*.45,.02,.06,.7,DK);
  // bins, crates, a lamp over the door
  for(let j=0;j<2;j++){const z=d-1-j*.8;f(w/2-.55,.5,z).cyl(.3,.26,1,8,v(j?[.24,.33,.3]:[.3,.32,.36],.08));f(w/2-.55,1.02,z).cyl(.32,.32,.06,8,DK)}
  if(w>2.4){f(-w/2+.75,.45,1.6+(i%2)).cbox(.9,.9,.9,v([.42,.33,.2],.1),0,.05);f(-w/2+.7,1.2,1.7+(i%2)).cbox(.6,.6,.6,v([.36,.36,.38],.1),0,.04)}
  bx(.3,3.1,d-.3,.5,.1,.3,DK);bx(.3,3.03,d-.3,.4,.04,.22,S0.lightC||[1,.9,.7],1);GL(0,2.4,d-1.6,S0.lightC||[1,.9,.7],.5,5);
  // the gate across the mouth: two posts, rails, a hazard board
  for(const s of[-1,1])f(s*(w/2-.12),.65,.25).cbox(.14,1.3,.14,MT,0,.03);for(const y of[.45,.85,1.2])bx(0,y,.25,w-.3,.05,.05,MT);for(let x=-w/2+.5;x<w/2-.3;x+=.45)bx(x,.82,.25,.03,.78,.03,MT);bx(0,1.0,.2,Math.min(1.2,w*.4),.26,.03,[.95,.72,.1],.3);g.T=null};

// ---- (6 Dec 2026, user: "panel data isn't on the screen, it's floating") every sign is a lit plate on its wall, drawn in the
// wall's own perspective (never text facing the camera). iwBoard: a plate centred at x,y,z on a surface whose normal (toward
// the reader) is nx,nz; with no normal given it hangs free and reads from both sides.
function iwBoard(H,x,y,z,nx,nz,t,t2,o){o=o||{};const SF='"Saira Semi Condensed","JetBrains Mono",sans-serif',big=o.big?1.35:1,n=Math.max(String(t).length,t2?String(t2).length*.62:0),w=clamp(n*.17*big+.5,1.3,o.max||7),h=(t2?.3:.2)*w*Math.min(1,9/Math.max(6,n))+.22*big,col=o.col||'rgba(236,228,207,.95)',
    fn=(c,W,Hh)=>{c.fillStyle='rgba(6,9,14,.88)';c.fillRect(0,0,W,Hh);c.strokeStyle=o.edge||'rgba(240,210,140,.75)';c.lineWidth=5;c.strokeRect(3,3,W-6,Hh-6);c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;let fs=t2?Hh*.44:Hh*.56;c.font=`700 ${fs}px ${SF}`;const tw=c.measureText(String(t).toUpperCase()).width;if(tw>W-30){fs*=(W-30)/tw;c.font=`700 ${fs}px ${SF}`}c.fillText(String(t).toUpperCase(),W/2,t2?Hh*.33:Hh*.53);
      if(t2){let f2=Hh*.25;c.font=`500 ${f2}px ${SF}`;const w2=c.measureText(t2).width;if(w2>W-30){f2*=(W-30)/w2;c.font=`500 ${f2}px ${SF}`}c.fillStyle='rgba(200,210,225,.9)';c.fillText(t2,W/2,Hh*.73)}c.textBaseline='alphabetic'},
    one=(ax,az)=>{const rx=az,rz=-ax,px=x+ax*.05,pz=z+az*.05;return lrScreen(H,[px-rx*w/2,y+h/2,pz-rz*w/2],[px+rx*w/2,y+h/2,pz+rz*w/2],[px-rx*w/2,y-h/2,pz-rz*w/2],512,t2?160:112,fn)};
  try{if(nx||nz)return one(nx,nz);if(o.ax==='x')return one(1,0)!==false||one(-1,0);return one(0,1)!==false||one(0,-1)}catch(e){return false}}
function iwSignBoard(H,s){if(s._bn===undefined){let R=H.Pl.rooms&&H.Pl.rooms[s.room];if(!R)for(const id in H.Pl.rooms||{}){const r=H.Pl.rooms[id];if(s.x>=r.x0-.5&&s.x<=r.x1+.5&&s.z>=r.z0-.5&&s.z<=r.z1+.5&&s.y>=r.y-.5&&s.y<=r.y+r.h+2){R=r;break}}
    s._bn=[0,0,s.x,s.z,'z'];if(R){const D=[[s.z-R.z0,0,1,s.x,R.z0],[R.z1-s.z,0,-1,s.x,R.z1],[s.x-R.x0,1,0,R.x0,s.z],[R.x1-s.x,-1,0,R.x1,s.z]].sort((a,b)=>a[0]-b[0])[0];if(D[0]<2.6&&!R.sky)s._bn=[D[1],D[2],D[3],D[4],''];else s._bn[4]=(R.x1-R.x0)>(R.z1-R.z0)?'x':'z'}}
  const b=s._bn;return iwBoard(H,b[2],s.y,b[3],b[0],b[1],s.t,s.t2?(typeof s.t2==='function'?s.t2(H):s.t2):'',{big:s.big,col:s.col,ax:b[4]})}

// ============================================================ boarded ships' compartments, dressed by their use (6 Dec 2026)
// Destroyers and carriers (the layouts in 16…db_bdlayout.js). Looks only: everything here is on a wall (within a hand's reach
// of it), on the deck as paint, or overhead above head height, so the layout's cover, collision and routes are untouched.
IW_ART.shipDress=(P,g,glow,K)=>{const L=P.lay,S0=P.S,MT=S0.metal,DK=S0.dark,lit=IW_ART.lit(S0),HZ=[.95,.72,.1],BLK=[.05,.055,.065],B0=GB.prototype.box0,bx=(x,y,z,w,h,d,c,em,q)=>{B0.call(g.set(x,y,z,q),w,h,d,c,em)},cy=(x,y,z,r1,r2,h,n,c,em,q)=>g.set(x,y,z,q).cyl(r1,r2,h,n,c,em),rx=cvRx(Math.PI/2),rzq=qAxis(0,0,1,Math.PI/2,q0()),v=K.v;
  // a light-walled line (Halcyon): the added light is turned down so the deckhead does not burn out, the feeds' paint is nearer the metal
  const LT=(S0.wall[0]+S0.wall[1]+S0.wall[2])/3>.55,gp=a=>{if(LT)a[4]*=.3;glow.push(a)},FD=LT?mixC([.5,.42,.2],MT,.65):[.5,.42,.2];
  const doorsOf=id=>L.doors.filter(d=>d.a===id||d.b===id);
  for(const r of L.rooms){if(r.par)continue;const R=P.rooms[r.id];if(!R)continue;const x0=R.x0,x1=R.x1,z0=R.z0,z1=R.z1,y=R.y,h=R.h,len=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2,W=s=>s>0?x1:x0,id=r.id;
    // along both side walls, at every step: fn(s, wall x, z, inward sign)
    const along=(step,m,fn,rad)=>{for(const s of[-1,1])for(let z=z1-m;z>z0+m-.01;z-=step){if(rad&&(P.props||[]).some(q=>Math.abs(q.x-W(s))<1.6&&Math.abs(q.z-z)<rad+(IW_SOL[q.k]?Math.max(IW_SOL[q.k][0],IW_SOL[q.k][1]):.6)))continue;fn(s,W(s),z,-s)}};
    if(id==='quarters'){along(2.8,2.2,(s,wx,z,i)=>{bx(wx+i*.06,y+2.55,z,.08,.12,1.6,DK);bx(wx+i*.12,y+2.47,z,.05,.03,1.4,lit,.8);bx(wx+i*.05,y+1.55,z+.9,.04,.32,.26,[.85,.8,.6],.25);bx(wx+i*.05,y+1.9,z-.8,.05,.2,.5,S0.acc,.2)});
      for(let z=z1-2;z>z0+2;z-=4)bx(cx,y+h-.2,z,x1-x0-.6,.1,.5,DK);bx(cx,y+.012,cz,.7,.02,len-1.2,scaleC(S0.acc,.6));gp([cx,y+2.4,cz,[1,.85,.65],.4,9])}
    else if(id==='armoury'){along(1.3,1.6,(s,wx,z,i)=>{bx(wx+i*.05,y+1.75,z,.06,1.5,2.2,v(mixC(S0.trim,[.3,.32,.36],.5)));for(let k=0;k<3;k++){const yy=y+1.25+k*.42,X={f:(a,b,c)=>g.set(wx+i*.14,b,z+a,cvRy(Math.PI/2))};IW_ART.gun(X,(k%2?.1:-.1),yy,0,1.0+.15*k,k%2?MT:scaleC(S0.acc,.7));for(const o of[-.4,.45])bx(wx+i*.1,yy-.07,z+o,.1,.03,.03,MT)}bx(wx+i*.09,y+2.56,z,.03,.05,2,lit,.9)},1.15);
      // an overhead cage of mesh, hazard paint at the threshold
      for(let z=z1-1;z>z0+1;z-=1.3)bx(cx,y+h-.35,z,x1-x0-.4,.03,.03,MT);for(let x=x0+1;x<x1;x+=1.3)bx(x,y+h-.35,cz,.03,.03,len-.6,MT);for(let x=x0+.8;x<x1-.6;x+=1.2)bx(x,y+.012,z1-.6,.7,.02,.3,HZ,.3)}
    else if(id==='guns'){
      // the gun breeches come in through both sides overhead, each with its recoil sleeve, an ammunition feed along the deckhead and a ready rack on the wall
      along(4.6,3,(s,wx,z,i)=>{cy(wx+i*1.1,y+h-.95,z,.42,.42,2.2,10,v(MT),0,rzq);cy(wx+i*2.3,y+h-.95,z,.5,.46,.5,10,DK,0,rzq);cy(wx+i*.3,y+h-.95,z,.56,.56,.3,10,DK,0,rzq);bx(wx+i*2.56,y+h-.95,z,.04,.5,.5,lit,.8);
        bx(wx+i*1.6,y+h-.3,z,1.9,.16,.5,v(FD));for(let k=0;k<5;k++)cy(wx+i*(.8+k*.38),y+h-.42,z,.07,.07,.4,6,[.75,.6,.25],0,rx);
        for(let k=0;k<4;k++){cy(wx+i*.14,y+1.5+((k/2)|0)*.3,z+1.6+(k%2)*.5,.11,.11,.5,7,[.75,.6,.25],0,rx);}bx(wx+i*.05,y+1.65,z+1.85,.06,.8,1.3,DK);bx(wx+i*.06,y+2.3,z,.05,.3,.9,HZ,.3);gp([wx+i*2.2,y+2.4,z,[1,.6,.3],.35,6])});
      bx(cx,y+h-.25,cz,.5,.14,len-1,v(FD));for(let z=z1-1.2;z>z0+1;z-=.9)bx(cx,y+h-.36,z,.42,.05,.3,[.75,.6,.25]);for(const s of[-1,1])bx(cx+s*2.2,y+.012,cz,.14,.02,len-1.4,HZ,.35)}
    else if(id==='hangar'){
      // deck paint: the lit centre lane, a marked spot under every craft, hazard edging; chevrons on the walls; the deckhead's girders and light bars
      bx(cx,y+.012,cz,.3,.02,len-3,lit,.8);for(const s of[-1,1])bx(cx+s*2.6,y+.012,cz,.14,.02,len-3,[.9,.9,.85],.5);
      for(const c of L.craft||[]){for(const s of[-1,1]){bx(c.x+s*3.4,y+.013,c.z,.14,.02,8.6,HZ,.45);bx(c.x,y+.013,c.z+s*4.3,6.8,.02,.14,HZ,.45)}bx(c.x,y+.013,c.z,1.2,.02,.16,[.9,.9,.85],.5);bx(c.x,y+.013,c.z,.16,.02,1.2,[.9,.9,.85],.5);gp([c.x,y+5,c.z,S0.lightC||[1,.95,.85],.6,11])}
      for(let z=z1-3;z>z0+2;z-=5.5){bx(cx,y+h-.5,z,x1-x0-.3,.7,.4,v(MT));bx(cx,y+h-1.3,z,x1-x0-2,.14,.14,DK);for(let x=x0+2;x<x1-1;x+=3.2)bx(x,y+h-.9,z,.08,.8,.08,DK,0,qAxis(0,0,1,((Math.round(x)%2)?.6:-.6),q0()));for(const s of[-1,1])bx(cx+s*(x1-x0)*.25,y+h-1.45,z,3.2,.08,.5,S0.lightC||[1,.95,.85],1)}
      along(5.5,4,(s,wx,z,i)=>{for(let k=0;k<3;k++)bx(wx+i*.04,y+1.2+k*.5,z,.04,.14,2.6,k%2?BLK:HZ,k%2?0:.3,qAxis(1,0,0,.5,q0()));bx(wx+i*.2,y+h*.5,z+2.7,.4,h,.5,v(MT));bx(wx+i*.42,y+3,z+2.7,.04,1.6,.14,lit,.8)});
      // the far end: flight control's windows look down the deck from over the door
      bx(cx,y+h-2.3,z0+.2,(x1-x0)*.62,1.5,.3,DK);bx(cx,y+h-2.3,z0+.37,(x1-x0)*.6,1.2,.04,[.3,.55,.7],.55);for(let k=-3;k<=3;k++)bx(cx+k*(x1-x0)*.085,y+h-2.3,z0+.4,.08,1.3,.06,MT);bx(cx,y+h-1.4,z0+.4,(x1-x0)*.5,.1,.05,lit,1);
      // the launch door on the port side: a great framed leaf with a lit edge
      bx(x0+.14,y+3,cz+len*.18,.22,5.6,11,v(scaleC(MT,.8)));for(let k=0;k<5;k++)bx(x0+.27,y+.8+k*1.1,cz+len*.18,.04,.08,10.6,DK);for(const s of[-1,1])bx(x0+.28,y+3,cz+len*.18+s*5.6,.06,5.8,.2,HZ,.4);bx(x0+.28,y+5.95,cz+len*.18,.06,.16,11.2,[1,.4,.25],.9)}
    else if(id==='flight'){
      // the windows over the hangar (the wall you came in by), status boards down both sides, a ring of repeaters overhead
      bx(cx,y+2.2,z1-.06,(x1-x0)*.7,1.2,.08,DK);bx(cx,y+2.2,z1-.12,(x1-x0)*.68,1,.03,[.3,.55,.7],.6);for(let k=-3;k<=3;k++)bx(cx+k*(x1-x0)*.097,y+2.2,z1-.14,.06,1.1,.05,MT);
      along(2.4,1.8,(s,wx,z,i)=>{bx(wx+i*.05,y+1.9,z,.06,1,1.7,BLK);bx(wx+i*.09,y+1.9,z,.02,.86,1.56,[.06,.14,.2],.5);for(let k=0;k<5;k++)bx(wx+i*.105,y+2.2-k*.15,z-.1+((k*37)%5)*.05,.01,.05,.9+((k*13)%4)*.12,[[.3,1,.5],[1,.7,.2],[.4,.8,1]][k%3],.9)});
      cy(cx,y+h-.5,cz,1.6,1.6,.1,12,DK);for(let k=0;k<6;k++){const a=k/6*TAU;bx(cx+Math.cos(a)*1.5,y+h-.85,cz+Math.sin(a)*1.5,.7,.45,.06,BLK,0,cvRy(-a+Math.PI/2));bx(cx+Math.cos(a)*1.46,y+h-.85,cz+Math.sin(a)*1.46,.6,.36,.02,lit,.7,cvRy(-a+Math.PI/2))}gp([cx,y+2.3,cz,lit,.4,7])}
    else if(id==='magazine'){
      // torpedoes and shells racked along both walls behind bars, a hoist rail down the deckhead, warning paint
      along(1.45,1.9,(s,wx,z,i)=>{for(let k=0;k<4;k++){cy(wx+i*.2,y+.55+k*.52,z,.17,.17,2.3,8,k%2?v([.55,.57,.6]):v([.4,.44,.36]),0,rx);cy(wx+i*.2,y+.55+k*.52,z-1.2,.17,.03,.3,8,[.8,.3,.2],0,rx);bx(wx+i*.2,y+.55+k*.52,z+.9,.36,.03,.06,HZ,.3)}
        for(const o of[-1.3,1.3])bx(wx+i*.33,y+1.3,z+o,.06,2.3,.06,MT);bx(wx+i*.05,y+2.75,z,.05,.3,1.2,[.8,.2,.15],.5)},1.3);
      bx(cx,y+h-.25,cz,.2,.3,len-.8,v(MT));bx(cx,y+h-.55,cz+1.5,.5,.3,.7,DK);bx(cx,y+h-1,cz+1.5,.04,.7,.04,BLK);bx(cx,y+h-1.4,cz+1.5,.3,.12,.3,HZ);for(const s of[-1,1])bx(cx+s*1.9,y+.012,cz,.16,.02,len-1.2,[.8,.2,.15],.4)}
    else if(id==='cic'){
      // the plot: a projector ring on the deckhead throwing the battle over your head; banks of dim screens down both walls
      cy(cx,y+h-.3,cz,1.5,1.7,.2,14,DK);g.set(cx,y+h-.45,cz).torus(1.45,.05,14,4,lit,1);g.set(cx,y+h-.75,cz,null,1,.25,1).sphere(1.2,5,12,[.1,.3,.45],.55);for(let k=0;k<7;k++){const a=k*2.4;bx(cx+Math.cos(a)*(.3+.11*k),y+h-.72,cz+Math.sin(a)*(.3+.11*k),.07,.05,.07,k%3?[.4,.9,1]:[1,.4,.3],1)}gp([cx,y+2.2,cz,[.3,.7,1],.6,8]);
      along(2,1.6,(s,wx,z,i)=>{bx(wx+i*.05,y+1.85,z,.06,1.1,1.7,BLK);bx(wx+i*.09,y+1.85,z,.02,.96,1.56,[.04,.1,.16],.45);cy(wx+i*.1,y+1.9,z,.3,.3,.01,10,[.2,.6,.8],.5,rzq);for(let k=0;k<3;k++)bx(wx+i*.105,y+1.5+k*.12,z+.4,.01,.04,.5,[[1,.4,.3],[.3,1,.5],[1,.8,.3]][k],.9);bx(wx+i*.06,y+2.62,z,.05,.05,1.7,lit,.6)});
      bx(cx,y+.012,cz,3.4,.02,.1,lit,.5);bx(cx,y+.012,cz,.1,.02,3.4,lit,.5)}
    else if(id==='eng'){for(const s of[-1,1]){cy(W(s)-s*.5,y+h-.5,cz,.2,.2,len-.8,8,v(MT),0,rx);cy(W(s)-s*1,y+h-.38,cz,.11,.11,len-.8,6,[.7,.3,.2],0,rx)}along(4.4,3.4,(s,wx,z,i)=>{cy(wx+i*.1,y+2.3,z,.2,.2,.06,10,[.85,.85,.8],0,rzq);bx(wx+i*.14,y+2.36,z,.02,.16,.03,[.8,.2,.15]);bx(wx+i*.06,y+2.3,z+.6,.05,.5,.5,HZ,.25)})}
    else if(id==='mess'){along(3.4,2.6,(s,wx,z,i)=>{bx(wx+i*.05,y+2.2,z,.05,.7,1.4,BLK);bx(wx+i*.08,y+2.2,z,.02,.58,1.28,scaleC(S0.acc,.5),.5);for(let k=0;k<3;k++)bx(wx+i*.095,y+2.36-k*.16,z,.01,.05,1,[.9,.85,.7],.7)})}
    else if(id==='bridge'){along(2.6,2,(s,wx,z,i)=>{bx(wx+i*.05,y+1.9,z,.06,.9,1.8,BLK);bx(wx+i*.09,y+1.9,z,.02,.76,1.66,[.05,.12,.2],.5);bx(wx+i*.1,y+1.9,z,.01,.03,1.4,lit,.9)});for(const s of[-1,1])bx(cx+s*(x1-x0)*.3,y+h-.3,cz,.2,.3,len-.8,v(MT));bx(cx,y+.012,z0+2.6,x1-x0-2,.02,.12,lit,.6)}}
  g.T=null};
{const o=iwBuild;iwBuild=function(P){try{if(IW_ART.on&&P.lay&&P.lay.rooms&&!P._dressX){P._dressX=1;const e0=P.extra;P.extra=function(g,gl,glow,fires,K){if(e0)e0.apply(this,arguments);try{IW_ART.shipDress(P,g,glow,K)}catch(e){lrErr(e)}}}}catch(e){}return o.apply(this,arguments)}}

// ============================================================ the corvette's troop bay compartment (graphics, 6 Dec 2026)
// A Troop Bay's socket on the bridge walk is a hatchway now (16zzzzzzd_cvbridge.js opens the wall there): beyond it the bay,
// benches down both sides with harness bars and helmet shelves, rifle racks, kit under the seats, grab rails and a static
// line overhead, and the drop door at the far end with its rams and jump lamps. Art only: the walk, its solids and the
// hatch's use are as they were (the socket's solid is a kit crate and a hatch post now, low enough to see over).
// The bay's frame: the doorway's centre on the deck, +z out through the wall. TBAY: every size in one place.
const TBAY={hw:2.6,len:5.5,h:2.7,door:.75,doorH:2.15,o:[[0,-6.6,Math.PI,1.4],[4.6,-1.6,Math.PI/2,1],[-4.6,-1.6,-Math.PI/2,1]]};
IW_ART.troopBayW=(i,x,z)=>{const[ox,oz,a]=TBAY.o[i],s=Math.sin(a),c=Math.cos(a);return[ox+x*c+z*s,oz-x*s+z*c]};
IW_ART.troopBayAt=i=>{const a=IW_ART.troopBayW(i,0,TBAY.len*.45),b=IW_ART.troopBayW(i,0,TBAY.len);return[a[0],a[1],b[0],b[1]]};
IW_ART.troopBayBox=i=>{const a=IW_ART.troopBayW(i,-TBAY.hw-.2,-.3),b=IW_ART.troopBayW(i,TBAY.hw+.2,TBAY.len+.5);return[Math.min(a[0],b[0]),Math.max(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[1],b[1])]};
IW_ART.troopBay=(g,T,rn,i)=>{const B=TBAY,[ox,oz,yaw,wd]=B.o[i],f=cvFr(g,[ox,0,oz],cvRy(yaw)),W=B.hw,L=B.len,H=B.h,dw=B.door,dh=B.doorH,o=T.org;
  const FR=o?T.RB:T.TR,HZ=T.AM,BK=[.07,.07,.07],pz=(x,y,z,r,len,col,em)=>f(x,y,z,cvRx(Math.PI/2)).cyl(r,r,len,6,col,em,false);
  // how far the wall's foot stands in from the room's edge (the frame is as deep as the wall leans)
  let pd=.14;if(i)for(const[x,y]of T.prof)if(y<2.45)pd=Math.max(pd,CVBR.room.x-x+.1);
  // the hatchway: jambs, header, the leaves slid back into the wall, a lit strip and a threshold
  const jw=i?1.15-dw:.22;for(const s of[-1,1]){f(s*(dw+jw/2),1.225,-pd/2+.05).box(jw,2.45,pd+.1,FR);f(s*(dw+.03),dh/2,.06).box(.1,dh,.1,T.MD);f(s*(dw-.012),dh/2,-pd-.005).box(.03,dh,.012,T.AC,.6)}
  f(0,(2.45+dh)/2,-pd/2+.05).box(dw*2+jw*2,2.45-dh,pd+.1,FR);f(0,dh+.15,-pd-.006).box(1,.06,.012,T.GR,.95);f(0,dh+.03,-pd+.02).box(dw*2,.05,.05,T.MT);
  f(0,.012,-pd/2).box(dw*2,.024,pd+.2,T.WK);for(let k=0;k<7;k++)f(-.63+k*.21,.026,-pd-.22).box(.12,.012,.26,k%2?BK:HZ,k%2?0:.45);
  // the socket's solid: a kit crate and the hatch post beside it (the spine's desk solid: a rail across)
  {const c=f.sub(0,0,-wd);c(0,.27,0).box(.96,.54,.96,T.MD);c(0,.55,0).box(1,.04,1,T.TR);for(const s of[-1,1]){c(s*.3,.27,-.485).box(.05,.5,.012,T.DK);c(s*.3,.5,-.49).box(.1,.06,.03,T.MT)}
    for(let k=0;k<6;k++)c(-.4+k*.16,.1,-.486).box(.09,.1,.012,k%2?BK:HZ,k%2?0:.35);c(0,.585,0).box(.5,.03,.3,scaleC(T.LE,.9));
    c(.42,.6,.42).box(.1,1.2,.1,T.TR);c(.42,1.24,.4,cvRx(-.5)).box(.26,.03,.2,T.DK);c(.42,1.26,.39,cvRx(-.5)).box(.2,.012,.14,T.GR,.8);
    if(!i){for(const s of[-1,1])f(s*1.2,.5,-.95).box(.07,1,.07,T.MT);for(const y of[.55,.96])f(0,y,-.95).box(2.4,.05,.05,y>.9?HZ:T.MT,y>.9?.4:0)}}
  if(o){   // grown: a membrane throat, sacs along the walls
    f(0,-.05,L/2).box(W*2,.1,L,T.FL);f(0,H+.05,L/2).box(W*2,.1,L,T.CE);for(const s of[-1,1])f(s*(W+.05),H/2,L/2).box(.1,H,L,T.PN);f(0,H/2,L+.05).box(W*2,H,.1,T.LO);
    for(let k=0;k<5;k++)for(const s of[-1,1]){f(s*(W-.2),.4,.8+k*.95).sphere(.38,5,8,mixC(T.PN,T.GL,.3),.4);f(s*(W-.1),1.4,.8+k*.95).box(.14,2.2,.1,T.RB)}
    f(0,1.2,L-.05,cvRx(Math.PI/2)).torus(1.1,.22,10,5,T.RB);f(0,1.2,L-.02,cvRx(Math.PI/2)).cyl(1.05,1.05,.04,10,T.DK);return}
  // the shell: deck, deckhead, walls in two bands, ribs
  f(0,-.05,L/2+.05).box(W*2+.2,.1,L+.1,T.DK);for(let a=0;a<4;a++)for(let b=0;b<5;b++)f(-W+W/2*(a+.5),.004,.1+L/5*(b+.5)).box(W/2-.03,.008,L/5-.03,scaleC(T.FL,.94+rn()*.1));
  f(0,.012,L/2).box(1.5,.01,L-.1,T.WK);for(let z=.3;z<L-.1;z+=.28)f(0,.02,z).box(1.36,.008,.05,scaleC(T.WK,.6));for(const s of[-1,1])f(s*.78,.022,L/2).box(.05,.008,L-.3,HZ,.5);
  f(0,H+.05,L/2+.05).box(W*2+.2,.1,L+.1,T.CE);
  for(const s of[-1,1]){f(s*(W+.05),.55,L/2+.05).box(.1,1.1,L+.1,T.LO);f(s*(W+.05),1.1+(H-1.1)/2,L/2+.05).box(.1,H-1.1,L+.1,T.PN);f(s*(W-.02),1.1,L/2).box(.05,.06,L,FR);
    for(const z of[.12,1.9,3.7,L-.1])f(s*(W-.07),H/2,z).box(.14,H,.16,T.RB)}
  for(const z of[1.9,3.7])f(0,H-.07,z).box(W*2,.14,.16,T.RB);
  // the inside of the room's wall either side of the hatch
  for(const s of[-1,1])f(s*(dw+(W-dw)/2+.05),H/2,.05).box(W-dw+.1,H,.1,T.LO);f(0,(H+dh)/2,.05).box(dw*2,H-dh,.1,T.LO);
  // benches: a row of seats down each side, back pads, harness bars over each, kit under them, helmets on a shelf
  const n=5,z0=.75,sw=.68;for(const s of[-1,1]){f(s*(W-.3),.44,z0+n*sw/2).box(.5,.06,n*sw+.1,T.TR);
    for(let k=0;k<=n;k++)f(s*(W-.32),.22,z0+k*sw).box(.4,.44,.05,T.MT);
    for(let k=0;k<n;k++){const z=z0+(k+.5)*sw;f(s*(W-.31),.5,z).box(.46,.07,sw-.08,T.LE);f(s*(W-.1),.95,z,cvRz(s*.08)).box(.08,.72,sw-.1,T.LE);f(s*(W-.11),1.42,z).box(.1,.18,.3,scaleC(T.LE,.85));
      for(const d of[-1,1]){f(s*(W-.2),1.22,z+d*.2,cvRz(s*.2)).box(.035,.8,.035,T.MT);f(s*(W-.28),.86,z+d*.2).box(.03,.03,.03,HZ,.3)}
      f(s*(W-.36),1.62,z).box(.035,.035,.44,T.MT);
      if((k+(s>0?0:1))%3!==2){const c=[[.3,.33,.24],[.26,.27,.3],[.36,.31,.22]][(k+(s>0?1:0))%3];f(s*(W-.3),.17,z).box(.4,.3,.48,c);f(s*(W-.52),.2,z).box(.05,.16,.3,scaleC(c,.8));f(s*(W-.3),.335,z).box(.3,.03,.5,BK)}}
    f(s*(W-.16),1.98,z0+n*sw/2).box(.3,.04,n*sw,T.TR);for(let k=0;k<n;k++){const z=z0+(k+.5)*sw;f(s*(W-.07),1.9,z-.3).box(.04,.14,.04,T.MT);if((k*2+(s>0?1:0))%5!==3){f(s*(W-.17),2.1,z).sphere(.13,4,7,scaleC(T.MD,.75));f(s*(W-.285),2.09,z).box(.03,.05,.16,T.GL,.5)}}}
  // rifle racks either side of the far end
  for(const s of[-1,1]){const z=L-.72;f(s*(W-.07),1.05,z).box(.1,1.9,.9,T.MD);for(const y of[.5,1.25])f(s*(W-.16),y,z).box(.1,.06,.86,T.TR);f(s*(W-.16),.12,z).box(.2,.1,.86,T.TR);
    for(let k=0;k<4;k++){const zz=z-.3+k*.2;f(s*(W-.17),.92,zz).box(.05,1.02,.045,[.1,.1,.12]);f(s*(W-.17),.4,zz).box(.07,.3,.06,[.2,.17,.13]);f(s*(W-.2),1.02,zz).box(.03,.2,.03,HZ,.2);f(s*(W-.21),.84,zz).box(.07,.16,.04,[.1,.1,.12])}}
  // ammunition cases by the hatch
  for(const s of[-1,1]){f(s*(W-.42),.16,.42).box(.6,.32,.4,[.3,.33,.24]);f(s*(W-.42),.44,.42,cvRy(.15)).box(.5,.24,.36,[.33,.3,.22]);f(s*(W-.42),.33,.21).box(.3,.03,.012,HZ,.3)}
  // overhead: grab rails on hangers, the static line and its clips, light bars
  for(const s of[-1,1]){pz(s*1.25,H-.32,L/2,.03,L-.5,T.MT);for(let z=.5;z<L;z+=1.15)f(s*1.25,H-.16,z).box(.03,.32,.03,T.MT);
    for(const z of[1,2.8,4.6]){f(s*.62,H-.03,z).box(.3,.06,1.1,T.TR);f(s*.62,H-.07,z).box(.2,.02,.95,T.LT,.95)}}
  pz(0,H-.2,L/2,.016,L-.3,HZ,.2);for(let k=0;k<6;k++)f(0,H-.28,.8+k*.72).box(.03,.14,.05,T.MT);
  for(const s of[-1,1])pz(s*(W-.2),H-.14,L/2,.05,L-.1,s>0?T.MT:[.5,.36,.22]);
  // the drop door: frame, ribbed leaf, a port, hazard band, rams, jump lamps, the release
  const dW=1.6,dH=2.3,zb=L;f(0,H/2,zb+.05).box(W*2+.2,H,.1,T.LO);
  for(const s of[-1,1])f(s*(dW+.09),dH/2,zb-.06).box(.18,dH,.16,FR);f(0,dH+.09,zb-.06).box(dW*2+.36,.18,.16,FR);
  f(0,dH/2,zb-.02).box(dW*2,dH,.06,T.MD);for(let k=0;k<5;k++)f(0,.62+k*.36,zb-.06).box(dW*2-.2,.07,.04,scaleC(T.MD,.82));
  f(0,1.5,zb-.075).box(.6,.3,.03,T.DK);f(0,1.5,zb-.092).box(.5,.2,.012,[.2,.3,.5],.45);
  for(let k=0;k<12;k++)f(-dW+.14+k*(dW*2-.28)/11,.24,zb-.056,cvRz(.5)).box(.12,.42,.012,k%2?BK:HZ,k%2?0:.5);f(0,.03,zb-.3).box(dW*2,.03,.5,T.WK);for(let k=0;k<10;k++)f(-dW+.16+k*.32,.05,zb-.42).box(.2,.012,.2,k%2?BK:HZ,k%2?0:.45);
  for(const s of[-1,1]){f(s*(dW-.2),1.25,zb-.26,cvRx(-.22)).cyl(.05,.05,1.9,6,T.MT);f(s*(dW-.2),.7,zb-.38,cvRx(-.22)).cyl(.075,.075,.8,6,T.TR);f(s*(dW-.2),2.2,zb-.1).box(.16,.14,.2,T.TR)}
  f(0,dH+.28,zb-.1).box(.62,.24,.1,T.DK);f(-.15,dH+.28,zb-.16).sphere(.07,4,6,T.RD,1);f(.15,dH+.28,zb-.16).sphere(.07,4,6,scaleC(T.GR,.3),.08);
  f(dW+.42,1.3,zb-.06).box(.3,.44,.1,T.DK);f(dW+.42,1.38,zb-.115).box(.14,.14,.02,T.RD,.8);f(dW+.42,1.16,zb-.115).box(.2,.05,.012,HZ,.6)};

// ============================================================ mess tables on a boarded ship (graphics, 6 Dec 2026)
// A ship's crew mess gets its tables and benches: 'longtable' props (the interiors' own, solid as there), put where they
// stand clear of the cover, the wall dressing, the doors and their locks, the garrison's posts, the lane down the middle and
// the line from door to door. Placed by rule from the layout itself, so host and guest get the same. MESSD: the clearances.
const MESSD={len:2.6,max:3,gap:.95,wall:.95,lane:1.25,door:2.7,post:1.5,route:1.5,own:1.3};
function iwMessTables(L){if(!L||!L.rooms||L._mess)return L;L._mess=1;const D=MESSD;
  for(const r of L.rooms){if(r.id!=='mess'||r.par)continue;const cx=(r.x0+r.x1)/2,obs=[],pts=[],segs=[];
    for(const c of L.crates||[])obs.push([c[0],c[1],c[2]/2+D.gap,c[3]/2+D.gap]);
    for(const p of L.props||[]){const s=IW_SOL[p[0]]||[.8,.8],sw=Math.abs(Math.sin(p[4]||0))>.7,ln=p[0]==='longtable'?[((p[5]&&p[5].len)||5)/2,1.02]:s;obs.push([p[1],p[2],(sw?ln[1]:ln[0])+D.gap,(sw?ln[0]:ln[1])+D.gap])}
    for(const b of L.robots||[])pts.push([b.x,b.z,D.post]);if(L.sec)pts.push([L.sec.x,L.sec.z,D.post]);if(L.obj)pts.push([L.obj.x,L.obj.z,D.post]);
    for(const q of(L.posts&&L.posts[r.id])||[])pts.push([q[0],q[1],D.post]);
    const dz=[];for(const d of L.doors||[]){if(d.a!==r.id&&d.b!==r.id)continue;const B=L.rooms.find(x=>x.id===(d.a===r.id?d.b:d.a));if(!B)continue;
      if(B.par||r.par){pts.push([B.x0>r.x1-.1?r.x1:r.x0,d.c,D.door+1]);continue}const z=d.a===r.id?r.z0:r.z1;dz.push([d.c,z]);pts.push([d.c,z,D.door]);if(d.stn)pts.push([d.stn[0],d.stn[1],D.post])}
    if(dz.length>1)segs.push([dz[0],dz[1]]);if(dz.length===1)segs.push([dz[0],[cx,dz[0][1]===r.z0?r.z1:r.z0]]);
    const segD=(x,z,[a,b])=>{const vx=b[0]-a[0],vz=b[1]-a[1],t=clamp(((x-a[0])*vx+(z-a[1])*vz)/(vx*vx+vz*vz||1),0,1);return Math.hypot(x-a[0]-vx*t,z-a[1]-vz*t)};
    const ok=(x,z,hx,hz)=>{if(x-hx<r.x0+D.wall||x+hx>r.x1-D.wall||z-hz<r.z0+D.wall||z+hz>r.z1-D.wall)return false;if(L.kind!=='escort'&&Math.abs(x-cx)<hx+D.lane)return false;
      for(const o of obs)if(Math.abs(x-o[0])<hx+o[2]&&Math.abs(z-o[1])<hz+o[3])return false;
      for(const p of pts)if(Math.abs(x-p[0])<hx+p[2]&&Math.abs(z-p[1])<hz+p[2])return false;
      for(const s of segs)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(segD(x+i*hx,z+j*hz,s)<D.route)return false;return true};
    // candidates on a half-metre grid, both ways round; the ones nearest the middle of the room's length first, sides in turn
    const C=[];for(let z=r.z0+1;z<=r.z1-1;z+=.5)for(let x=r.x0+1;x<=r.x1-1;x+=.5)for(const yw of[Math.PI/2,0]){const hx=yw?1.02:D.len/2,hz=yw?D.len/2:1.02;if(ok(x,z,hx,hz))C.push([x,z,yw,hx,hz])}
    const mz=(r.z0+r.z1)/2;C.sort((a,b)=>(Math.abs(a[1]-mz)-Math.abs(b[1]-mz))||(Math.abs(b[0]-cx)-Math.abs(a[0]-cx))||(a[0]-b[0])||(b[2]-a[2]));
    const put=[];for(let pass=0;pass<2&&put.length<D.max;pass++)for(const c of C){if(put.length>=D.max)break;const s=c[0]>cx?1:-1;if(!pass&&put.some(p=>(p[0]>cx?1:-1)===s))continue;
      if(put.some(p=>Math.abs(p[0]-c[0])<p[3]+c[3]+D.own&&Math.abs(p[1]-c[1])<p[4]+c[4]+D.own))continue;put.push(c)}
    for(const c of put)L.props.push(['longtable',+c[0].toFixed(2),+c[1].toFixed(2),0,c[2],{len:D.len,mess:1}])}
  return L}
{const o=bdLayout;bdLayout=function(M){const L=o.apply(this,arguments);try{if(IW_ART.on&&L&&(L.kind==='escort'||L.kind==='destroyer'||L.kind==='carrier'))iwMessTables(L)}catch(e){lrErr(e)}return L}}
