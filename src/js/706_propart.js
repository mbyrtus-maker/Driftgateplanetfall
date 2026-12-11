//@src 706_propart.js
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
  P(m,y0+.08,L,.16,S0.dark,0,.02);P(m,ys,L,.17,scaleC(S0.dark,.9),0,.02);if(!R.dimw)P(m,ys,L-.3,.03,IW_ART.lit(S0),.75,.035);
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
  // behind: the gun wall and an armour stand either side. (Matt, 11 Dec 2026: "Simplistic models on wall behind gunsmith") a
  // framed slatwall in the house colours, a lit header, and real mounts: a pair of wall brackets with cradle arms under each
  // long gun, a peg and backing plate for each pistol, a tag light under each piece. The guns themselves are the real on-foot
  // weapon models (IW_ART.gsWall, drawn each frame while you are near, as the shop racks are); the box guns stay only for
  // the old look (IW_ART.rackLo).
  {const B0=GB.prototype.box0,frm=k==='unbound'?[.36,.3,.24]:mixC(S0.trim,[.5,.52,.56],.5),bk=k==='unbound'?[.22,.19,.16]:k==='halcyon'?[.78,.8,.83]:scaleC(mixC(S0.trim,[.2,.21,.24],.6),.75),sl=scaleC(bk,k==='halcyon'?.9:1.25),DK=S0.dark;
    f(0,1.25,-1.5).cbox(3,2.3,.12,frm,0,.03);B0.call(f(0,1.4,-1.435),2.76,1.9,.012,bk);for(let j=0;j<10;j++)B0.call(f(0,.55+j*.19,-1.426),2.74,.035,.01,sl);
    f(0,2.44,-1.44).box(2.8,.06,.03,lit,.9);B0.call(f(0,2.36,-1.43),2.8,.06,.03,DK);for(const sx of[-1,1])f(sx*1.52,1.25,-1.48).cbox(.1,2.4,.18,MT,0,.03);
    const brk=(x,y)=>{B0.call(f(x,y,-1.415),.06,.12,.02,MT);B0.call(f(x,y-.035,-1.37),.035,.03,.1,MT);B0.call(f(x,y-.005,-1.325),.035,.06,.014,MT);B0.call(f(x,y-.02,-1.37),.022,.01,.07,[.06,.06,.07])},
      peg=(x,y)=>{B0.call(f(x,y,-1.418),.18,.22,.014,DK);f(x,y+.04,-1.38,cvRx(Math.PI/2)).cyl(.012,.012,.08,6,MT);B0.call(f(x,y-.085,-1.408),.08,.02,.006,lit,.8)};
    for(const g of IW_ART.gsSlots){if(g[4]==='gun_pistol'||g[4]==='gun_pistolS')peg(g[0],g[1]);else for(const o of[-1,1])brk(g[0]+o*g[2]*.27,g[1]-.055);B0.call(f(g[0],g[1]-.11,-1.415),.1,.022,.008,[.9,.88,.8],.25)}
    // the cradle behind the counter: drawers of cells and parts
    for(let j=0;j<3;j++){B0.call(f(-.95+j*.95,.5,-1.36),.86,.8,.16,v(DK),0,.02);for(let r=0;r<3;r++)B0.call(f(-.95+j*.95,.24+r*.26,-1.275),.72,.2,.012,scaleC(MT,.8),0,.004)}
    if(IW_ART.rackLo)IW_ART.gsSlots.forEach((q,j)=>IW_ART.gun(X,q[0],q[1],-1.37,q[2],j%2?MT:A))}
  for(const sx of[-1,1]){const x=sx*2.15,z=-1.35,c=sx<0?scaleC(A,.75):[.34,.36,.4];f(x,.04,z).cyl(.26,.3,.08,8,S0.dark);f(x,.6,z).cyl(.03,.03,1.1,6,MT);f(x,1.32,z).cbox(.44,.5,.26,c,0,.08);f(x,1.02,z).cbox(.36,.14,.22,scaleC(c,.8),0,.04);for(const s2 of[-1,1])f(x+s2*.27,1.5,z,null,1,.75,1).sphere(.1,4,7,scaleC(c,.85));f(x,1.74,z).sphere(.13,5,8,scaleC(c,.9));f(x,1.74,z+.115).box(.16,.035,.02,lit,.8)}
  GL(0,2.2,-.6,lit,.35,3.4)};
// the gun wall's pieces: [x, y (the gun's middle), length on the wall, -, model] in the counter's frame (the wall's face at z -1.44)
IW_ART.gsSlots=[[-.5,2.06,1.44,0,'gun_rifle'],[.85,2.06,.85,0,'gun'],[-.72,1.7,.75,0,'gun_shotgun'],[.62,1.7,.85,0,'gun'],[-1.02,1.3,.44,0,'gun_pistol'],[-.18,1.3,.4,0,'gun_pistolS'],[.92,1.3,.44,0,'gun_pistol']];
// drawn each frame near a gun wall: each model laid flat along the wall, centred on its slot, resting on its mounts
IW_ART.gsWall=(H,rel)=>{const P=H.Pl;if(!P||!P.props||IW_ART.rackLo)return;let L=P._gsW;if(!L){L=P._gsW=[];for(const p of P.props)if(p.k==='gearshop')L.push(p)}if(!L.length)return;let any=false;
  for(const p of L){const y0=p.y||0;if(Math.abs(y0-H.y)>3||Math.hypot(p.x-H.x,p.z-H.z)>IW_ART.rackFar)continue;if(!any){any=true;G.disable(G.BLEND);G.depthMask(true)}const c=Math.cos(p.yaw),s=Math.sin(p.yaw),yaw=p.yaw+Math.PI/2,ax=Math.sin(yaw),az=Math.cos(yaw);
    for(const g of IW_ART.gsSlots){const m=bdGunMesh(g[4]);if(!m)continue;const sc=IW_ART.gsK*(g[4]==='gun_rifle'?1.08:1),mid=((m._tail!==undefined&&m._muz)?(m._tail+m._muz[2])/2:0)*sc,lz=-1.37,wx=p.x+g[0]*c+lz*s-ax*mid,wz=p.z-g[0]*s+lz*c-az*mid;
      qAxis(0,1,0,yaw,_emq);qMul(H.q,_emq,_emq2);let oy=0;try{const fp=wgOn()&&WGUN.fp[g[4]];if(fp)oy=-fp[2][1]*sc}catch(e){}rel(wx,y0+g[1]+oy+IW_ART.gsDy,wz,_emq2,sc);drawMesh(m,MM)}}};IW_ART.gsK=1.15;IW_ART.gsDy=0;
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

// (Matt, 11 Dec 2026: the tiny label on the gunsmith's wall) a sign with no room of its own (the board over your ship in the
// hangar, "SWIFT · LIGHT FIGHTER / public berth 1") is drawn over everything, so from inside a shop or the back room, rooms
// built against the hangar's wall, it showed through the wall. From inside those rooms only their own signs are drawn.
{const o=iwSignBoard;iwSignBoard=function(H,s){try{const id=H&&H.room,R=id&&/^(gunshop|kitshop|backroom)(_c)?$/.test(id)&&H.Pl.rooms[id];if(R&&s&&s.room!==id&&!(s.x>=R.x0-.3&&s.x<=R.x1+.3&&s.z>=R.z0-.3&&s.z<=R.z1+.3))return}catch(e){}return o.apply(this,arguments)}}
// ============================================================ boarded ships' compartments, dressed by their use (6 Dec 2026)
// Destroyers and carriers (the layouts in 16…db_bdlayout.js). Looks only: everything here is on a wall (within a hand's reach
// of it), on the deck as paint, or overhead above head height, so the layout's cover, collision and routes are untouched.
IW_ART.shipDress=(P,g,glow,K)=>{const L=P.lay,S0=P.S,MT=S0.metal,DK=S0.dark,lit=IW_ART.lit(S0),HZ=[.95,.72,.1],BLK=[.05,.055,.065],B0=GB.prototype.box0,bx=(x,y,z,w,h,d,c,em,q)=>{B0.call(g.set(x,y,z,q),w,h,d,c,em)},cy=(x,y,z,r1,r2,h,n,c,em,q)=>g.set(x,y,z,q).cyl(r1,r2,h,n,c,em),rx=cvRx(Math.PI/2),rzq=qAxis(0,0,1,Math.PI/2,q0()),v=K.v;
  // a light-walled line (Halcyon): the added light is turned down so the deckhead does not burn out, the feeds' paint is nearer the metal
  const LT=(S0.wall[0]+S0.wall[1]+S0.wall[2])/3>.55,gp=a=>{if(LT)a[4]*=.3;glow.push(a)},FD=LT?mixC([.5,.42,.2],MT,.65):[.5,.42,.2];
  const doorsOf=id=>L.doors.filter(d=>d.a===id||d.b===id);
  for(const r of L.rooms){if(r.par&&!r.dead)continue;const R=P.rooms[r.id];if(!R||r.stair||r.lift)continue;
    // (decks) a room on the doubled-back run has its far wall at +z: zF the far wall, zN the one you came in by, sF the way in from the far wall
    const x0=R.x0,x1=R.x1,z0=R.z0,z1=R.z1,y=R.y||0,h=r.stair?3.6:R.h,bk=!!r.back,zF=bk?z1:z0,zN=bk?z0:z1,sF=bk?-1:1,len=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2,W=s=>s>0?x1:x0,id=r.dead==='armoury'?'armoury':r.dead==='secoff'?'secoff':r.dead==='strong'?'strong':r.id;
    // along both side walls, at every step: fn(s, wall x, z, inward sign)
    const along=(step,m,fn,rad)=>{for(const s of[-1,1])for(let z=z1-m;z>z0+m-.01;z-=step){if((P.doors||[]).some(d=>Math.abs(d.x-W(s))<.8&&Math.abs(d.z-z)<(d.w||2.4)/2+Math.max(1.4,step*.6)))continue;   /* a doorway in this side wall (compartments may have side doors): nothing across it */if(rad&&(P.props||[]).some(q=>Math.abs(q.x-W(s))<1.6&&Math.abs(q.z-z)<rad+(IW_SOL[q.k]?Math.max(IW_SOL[q.k][0],IW_SOL[q.k][1]):.6)))continue;fn(s,W(s),z,-s)}};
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
      for(let z=z1-3;z>z0+2;z-=5.5){bx(cx,y+h-.5,z,x1-x0-.3,.7,.4,v(LT?scaleC(S0.trim,.8):MT));bx(cx,y+h-1.3,z,x1-x0-2,.14,.14,DK);for(let x=x0+2;x<x1-1;x+=3.2)bx(x,y+h-.9,z,.08,.8,.08,DK,0,qAxis(0,0,1,((Math.round(x)%2)?.6:-.6),q0()));for(const s of[-1,1])bx(cx+s*(x1-x0)*.25,y+h-1.45,z,LT?2.2:3.2,.08,LT?.3:.5,S0.lightC||[1,.95,.85],LT?.7:1)}
      along(5.5,4,(s,wx,z,i)=>{for(let k=0;k<3;k++)bx(wx+i*.04,y+1.2+k*.5,z,.04,.14,2.6,k%2?BLK:HZ,k%2?0:.3,qAxis(1,0,0,.5,q0()));bx(wx+i*.2,y+h*.5,z+2.7,.4,h,.5,v(MT));bx(wx+i*.42,y+3,z+2.7,.04,1.6,.14,lit,.8)});
      // the far end: flight control's windows look down the deck from over the door
      bx(cx,y+h-2.3,zF+sF*.2,(x1-x0)*.62,1.5,.3,DK);bx(cx,y+h-2.3,zF+sF*.37,(x1-x0)*.6,1.2,.04,[.3,.55,.7],.55);for(let k=-3;k<=3;k++)bx(cx+k*(x1-x0)*.085,y+h-2.3,zF+sF*.4,.08,1.3,.06,MT);bx(cx,y+h-1.4,zF+sF*.4,(x1-x0)*.5,.1,.05,lit,1);
      // the launch door on the port side: a great framed leaf with a lit edge
      bx(x0+.14,y+3,cz+len*.18,.22,5.6,11,v(scaleC(MT,.8)));for(let k=0;k<5;k++)bx(x0+.27,y+.8+k*1.1,cz+len*.18,.04,.08,10.6,DK);for(const s of[-1,1])bx(x0+.28,y+3,cz+len*.18+s*5.6,.06,5.8,.2,HZ,.4);bx(x0+.28,y+5.95,cz+len*.18,.06,.16,11.2,[1,.4,.25],.9)}
    else if(id==='flight'){
      // the windows over the hangar (the wall you came in by), status boards down both sides, a ring of repeaters overhead
      {const ww=(x1-x0)*.7,pw=ww/7,Dz=(P.doors||[]).filter(d=>Math.abs(d.z-zN)<.8);for(let k=0;k<7;k++){const px=cx-ww/2+pw*(k+.5);if(Dz.some(d=>Math.abs(d.x-px)<(d.w||2.4)/2+pw/2+.25))continue;   /* a bay at a time; none across a doorway (there may be two or three) */
          for(const s of[1.62,2.78])bx(px,y+s,zN-sF*.06,pw,.1,.1,DK);for(const s of[-1,1])bx(px+s*pw/2,y+2.2,zN-sF*.14,.06,1.1,.05,MT)}}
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
    else if(id==='secoff'){   // the security office: a wall of camera screens, a key board, a red line at the door
      along(1.9,1.4,(s,wx,z,i)=>{bx(wx+i*.05,y+1.85,z,.06,1.2,1.6,BLK);for(let a=0;a<2;a++)for(let c=0;c<2;c++){const on=((a*2+c+Math.round(z))%5)!==0;bx(wx+i*.09,y+1.57+a*.56,z-.38+c*.76,.02,.48,.68,on?[.05,.13,.16]:[.03,.03,.04],on?.5:0);if(on)bx(wx+i*.105,y+1.45+a*.56,z-.38+c*.76,.01,.03,.4,[.3,.9,.5],.8)}bx(wx+i*.06,y+2.6,z,.05,.05,1.6,[1,.3,.2],.6)});
      bx(cx,y+.012,cz,x1-x0-1.2,.02,.1,[.8,.2,.15],.4);glow.push([cx,y+2,cz,[.4,.8,1],.3,5])}
    else if(id==='strong'){   // the strongroom: bars over the walls, deposit drawers, a hazard square where the safe stands, one hard light
      glow.push([cx,y+1.4,cz,[1,1,1],-(LT?.62:.4),Math.max(x1-x0,len)/2+2]);
      along(1.1,1,(s,wx,z,i)=>{bx(wx+i*.1,y+h/2,z,.05,h-.3,.05,MT);for(let k=0;k<3;k++)bx(wx+i*.04,y+.7+k*.6,z,.05,.44,.9,v(scaleC(MT,.7)));bx(wx+i*.075,y+1.3,z+.2,.02,.06,.16,[.75,.62,.3])});
      for(const yy of[.5,1.9,h-.3])for(const s of[-1,1])bx(W(s)-s*.1,y+yy,cz,.05,.05,len-.4,MT);const q=(L.deads||[]).find(d=>d.room===r.id);if(q){for(const s of[-1,1]){bx(q.p[0]+s*.9,y+.012,q.p[1],.1,.02,1.9,HZ,.4);bx(q.p[0],y+.012,q.p[1]+s*.9,1.9,.02,.1,HZ,.4)}bx(q.p[0],y+h-.2,q.p[1],.5,.1,.5,DK);bx(q.p[0],y+h-.27,q.p[1],.34,.03,.34,[1,.95,.85],1);gp([q.p[0],y+2,q.p[1],[1,.92,.8],.5,3.4])}}
    else if(id==='bridge'){along(2.6,2,(s,wx,z,i)=>{bx(wx+i*.05,y+1.9,z,.06,.9,1.8,BLK);bx(wx+i*.09,y+1.9,z,.02,.76,1.66,[.05,.12,.2],.5);bx(wx+i*.1,y+1.9,z,.01,.03,1.4,lit,.9)});for(const s of[-1,1])bx(cx+s*(x1-x0)*.3,y+h-.3,cz,.2,.3,len-.8,v(MT));bx(cx,y+.012,zF+sF*2.6,x1-x0-2,.02,.12,lit,.6)}}
  g.T=null};
{const o=iwBuild;iwBuild=function(P){try{if(IW_ART.on&&P.lay&&P.lay.rooms&&!P._dressX){P._dressX=1;const e0=P.extra;P.extra=function(g,gl,glow,fires,K){if(e0)e0.apply(this,arguments);try{IW_ART.shipDress(P,g,glow,K)}catch(e){lrErr(e)}}}}catch(e){}return o.apply(this,arguments)}}

// ============================================================ the corvette's troop bay compartment (graphics, 6 Dec 2026)
// A Troop Bay's socket on the bridge walk is a hatchway now (583_cvbridge.js opens the wall there): beyond it the bay,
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

// ============================================================ the heavy laser emplacement (graphics, 6 Dec 2026)
// The boarding's manned emplacement (BRD.emp, a foe with f.emp): a twin-barrel heavy laser on a pivot mount behind an armoured
// shield plate, a gunner's seat and grips behind the breech, glowing emitters, cooling fins. Parts: the base (fixed), the top
// (turntable, yoke and shield: turns with f.yaw), the seat, the cradle (breech, fins, grips, sight: elevates on the trunnion),
// a barrel (drawn twice, each recoils on its own shot), the lit parts (tinted by state) and the fins again for the heat glow.
// States, all read from what the boarding already keeps: traverse (f.yaw), firing (f.shotN; yours: B.lastShot), heat (counted
// here from the shots; yours: B.heat), shut down (f.off: barrels droop, lamps out, sparks), wrecked (f.dead: slumped, askew,
// sparks and smoke), turned or captured (the lamps go your colour), and manned by you (the gun is drawn at your eyes: grips,
// arms, the sight; the base and seat stay where they stand). Draw only. EMPG: every size and rate in one place.
const EMPG={ty:1.42,bx:.17,bl:1.25,rec:.11,recT:.16,flT:.07,heatShot:.1,cool:.22,hot:.72,droop:.24,slump:.52,eye:[0,-.4,1.32],el:.4};
IW_ART.empMesh=(part,S0)=>{const sk=S0.key||S0.nm||'x',key='emp4_'+part+'_'+sk;if(MESH[key])return MESH[key];const g=new GB(),B0=GB.prototype.box0||GB.prototype.box,E=EMPG;
  const MT=S0.metal,DK=S0.dark,TR=S0.trim,AC=S0.acc||[.8,.5,.2],lum=(MT[0]+MT[1]+MT[2])/3,AR=lum>.5?scaleC(MT,.8):mixC(MT,TR,.5),D2=[.07,.075,.09],HZ=[.95,.72,.1],W1=[1,1,1];
  const rx=cvRx(Math.PI/2),bx=(x,y,z,w,h,d,c,em,q)=>{B0.call(g.set(x,y,z,q),w,h,d,c,em)},cz=(x,y,z,r0,r1,len,n,c,em)=>g.set(x,y,z,rx).cyl(r0,r1,len,n,c,em),
    line=sk==='halcyon'?'h':sk==='varkesh'?'v':sk==='ostrova'?'o':sk==='unbound'||sk==='lair'?'p':'f';
  if(part==='base'){g.set(0,.04,0).cyl(.8,.74,.08,8,DK);g.set(0,.1,0).cyl(.62,.56,.06,8,scaleC(MT,.7));g.set(0,.44,0).cyl(.4,.3,.62,8,AR);g.set(0,.77,0).cyl(.46,.4,.06,10,DK);
    for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;g.set(Math.cos(a)*.68,.09,Math.sin(a)*.68).cyl(.035,.035,.04,6,[.6,.62,.66])}for(let i=0;i<4;i++){const a=i/4*TAU+.4;bx(Math.cos(a)*.42,.3,Math.sin(a)*.42,.1,.44,.26,scaleC(AR,.8),0,cvRy(-a+Math.PI/2))}
    // the power feed: a cell bank at its foot and a cable up to the ring
    bx(-.5,.24,-.42,.3,.32,.26,scaleC(MT,.6));bx(-.5,.42,-.42,.24,.04,.2,D2);bx(-.5,.26,-.555,.2,.1,.012,W1,0);g.set(-.36,.5,-.3,qAxis(0,0,1,.5,q0())).cyl(.035,.035,.5,6,D2);
    for(let i=-5;i<=5;i++){const a=i*.21;bx(Math.sin(a)*.72,.085,Math.cos(a)*.72,.1,.012,.07,i%2?D2:HZ,i%2?0:.35,cvRy(a))}}
  else if(part==='top'){g.set(0,.84,0).cyl(.44,.44,.08,10,scaleC(MT,.75));g.set(0,.9,0).cyl(.36,.3,.1,10,AR);
    for(const s of[-1,1]){bx(s*.34,1.18,-.02,.09,.62,.3,AR);bx(s*.34,E.ty,0,.12,.2,.22,scaleC(MT,.7));g.set(s*.41,E.ty,0,qAxis(0,0,1,Math.PI/2,q0())).cyl(.07,.07,.04,8,[.6,.62,.66]);bx(s*.3,1.0,.2,.08,.3,.34,scaleC(AR,.85),0,cvRx(-.5))}
    // the shield: a lower plate and two cheeks, the middle open over the barrels for the sight line; braced back to the yoke
    const sz=.56;if(line==='h'){for(let i=-4;i<=4;i++){const a=i*.2,x=Math.sin(a)*.85,z=sz-.3+Math.cos(a)*.38,ctr=Math.abs(i)<2;bx(x,ctr?1.05:1.3,z,.19,ctr?.52:.84,.05,i%2?AR:scaleC(AR,1.06),0,cvRy(a));if(!ctr)bx(x,1.73,z-.01,.19,.03,.06,AC,.5,cvRy(a))}}
    else if(line==='o'){for(const s of[-1,1]){bx(s*.56,1.3,sz-.06,.52,.88,.06,AR,0,cvRy(s*.32));bx(s*.9,1.24,sz-.24,.3,.7,.05,scaleC(AR,.85),0,cvRy(s*.8));g.set(s*.6,1.84,sz-.08).cyl(.05,0,.22,4,AC,.7)}bx(0,1.0,sz,.6,.42,.06,scaleC(AR,1.05))}
    else{for(const s of[-1,1]){bx(s*.58,1.3,sz,.5,.86,.07,AR,0,line==='v'?cvRy(s*.22):null);bx(s*.86,1.28,sz-.1,.16,.76,.07,scaleC(AR,.85),0,cvRy(s*.7));bx(s*.58,1.72,sz-.03,.5,.06,.12,scaleC(AR,.7),0,line==='v'?cvRy(s*.22):null)
        if(line==='v'){bx(s*.58,1.5,sz+.04,.3,.05,.02,D2,0,cvRy(s*.22));for(let k=0;k<3;k++)bx(s*(.42+k*.16),.98,sz+.045,.09,.14,.012,k%2?D2:HZ,k%2?0:.35,cvRy(s*.22))}
        if(line==='p'){bx(s*.6,1.25+s*.1,sz+.045,.34,.4,.02,[[.42,.24,.15],[.3,.36,.34]][s>0?0:1],0,qAxis(0,0,1,s*.12,q0()));for(const[px,py]of[[.42,1.62],[.76,1.6],[.44,1.0],[.74,1.02]])bx(s*px,py,sz+.05,.04,.04,.02,[.6,.62,.66])}}
      bx(0,1.02,sz,.66,.46,.07,scaleC(AR,1.05))}
    for(const s of[-1,1]){bx(s*.44,1.46,.3,.04,.04,.56,scaleC(MT,.6),0,cvRy(-s*.25));bx(s*.3,1.26,sz-.04,.05,.5,.04,D2)}bx(0,1.27,sz+.045,.5,.03,.012,AC,.5);for(const s of[-1,1])bx(s*.3,1.5,.02,.012,.3,.2,AC,.35)}
  else if(part==='seat'){bx(0,.86,-.42,.12,.08,.6,scaleC(MT,.6));bx(0,.72,-.72,.1,.3,.1,scaleC(MT,.6));bx(0,.9,-.74,.42,.07,.4,DK);bx(0,.95,-.74,.36,.04,.34,scaleC(AC,.45));bx(0,1.2,-.93,.38,.5,.07,DK,0,cvRx(-.12));bx(0,1.2,-.9,.3,.4,.03,scaleC(AC,.45),0,cvRx(-.12));
    for(const s of[-1,1]){bx(s*.2,.6,-.42,.14,.03,.2,D2);bx(s*.2,.72,-.5,.03,.26,.03,scaleC(MT,.6),0,cvRx(.5))}}
  else if(part==='cradle'){   // origin: the trunnion; +z down the barrels
    bx(0,0,.02,.56,.3,.62,AR);bx(0,.17,-.02,.42,.06,.5,scaleC(MT,.7));bx(0,-.17,.05,.4,.06,.46,D2);bx(0,0,-.32,.46,.24,.06,scaleC(MT,.6));
    for(const s of[-1,1]){cz(s*E.bx,0,.36,.12,.12,.12,8,scaleC(MT,.6));bx(s*.3,0,.0,.05,.2,.4,scaleC(MT,.7))}
    // grips: two handles on a bar behind the breech, thumb triggers; the sight: a post and ring over the breech
    bx(0,-.02,-.42,.5,.035,.035,D2);for(const s of[-1,1]){bx(s*.22,-.05,-.5,.04,.04,.2,D2);bx(s*.22,-.1,-.6,.05,.17,.05,[.16,.15,.14],0,cvRx(.3));bx(s*.22,.0,-.62,.035,.03,.035,AC,.4)}
    bx(0,.26,.12,.03,.14,.03,D2);g.set(0,.36,.12,rx).torus(.045,.008,10,3,D2);bx(0,.36,.12,.012,.012,.012,AC,.9);bx(0,.24,.3,.02,.1,.02,D2);bx(0,.3,.3,.012,.03,.012,AC,.6)}
  else if(part==='fins'){   // the cooling fins along the breech's flanks and over its top (drawn again, lit, for the heat)
    for(const s of[-1,1])for(let k=0;k<6;k++)bx(s*.345,0,-.18+k*.085,.07,.26,.022,scaleC(MT,.55));for(let k=0;k<5;k++)bx(0,.22,-.2+k*.08,.34,.05,.02,scaleC(MT,.55))}
  else if(part==='barrel'){   // origin: on the trunnion's axis at the barrel's own line; from the breech out to the emitter
    cz(0,0,.62,.085,.085,.5,8,scaleC(MT,.62));cz(0,0,.98,.1,.1,.34,8,AR);for(let k=0;k<5;k++)cz(0,0,.84+k*.065,.125,.125,.018,8,D2);cz(0,0,1.17,.11,.085,.06,8,D2);
    if(line==='o')for(let k=0;k<4;k++){const a=k/4*TAU+.78;g.set(Math.cos(a)*.1,Math.sin(a)*.1,1.2,rx).cyl(.022,0,.16,4,AC,.6)}else if(line==='h')g.set(0,0,1.16,rx).torus(.115,.014,10,3,AC,.5);else if(line==='v')for(const s of[-1,1])bx(s*.115,0,1.05,.03,.1,.3,D2);
    else if(line==='p')bx(.02,.09,.9,.05,.03,.3,[.42,.24,.15])}
  else if(part==='lit'){   // white: tinted by the state. the emitter lenses, the charge windows down the breech, the yoke's lamp
    for(const s of[-1,1]){cz(s*E.bx,0,1.21,.062,.045,.03,8,W1);bx(s*.286,.02,.02,.012,.07,.3,W1);cz(s*E.bx,0,.44,.092,.092,.03,8,W1)}bx(0,.2,-.26,.2,.03,.03,W1)}
  else if(part==='flare'){for(let k=0;k<3;k++)bx(0,0,.1,.32,.025,.025,W1,0,qAxis(0,0,1,k*Math.PI/3,q0()));g.set(0,0,.12,rx).cyl(.06,0,.42,6,W1);g.set(0,0,0).sphere(.08,4,6,W1)}
  return MESH[key]=g.upload()};
const _emq={x:0,y:0,z:0,w:1},_emq2={x:0,y:0,z:0,w:1},_emq3={x:0,y:0,z:0,w:1},_emc=new Float32Array(3),_eme=new Float32Array(3),_emv={x:0,y:0,z:0};
// the lamps' colour by state: the crew's red, yours when captured or turned, out when shut down or wrecked
IW_ART.empLamp=(f,t)=>{if(f.dead)return[.06,.06,.07,0];if(f.captured)return[.3,.75,1,1];if(f.turned>t)return[.3,.75,1,.55+.45*Math.sin(t*23)];if(f.off)return[.2,.07,.06,.04];return[1,.26,.2,.8+.2*Math.sin(t*5+f.x)]};
// the draw-side state: heat counted from the shots, each barrel's last shot, the elevation eased to the target
IW_ART.empState=(f,t)=>{const E=EMPG,s=f._g||(f._g={t,heat:0,n:f.shotN|0,sh:[-9,-9],el:0});const dt=clamp(t-s.t,0,.2);s.t=t;const n=f.shotN|0;if(n!==s.n){s.sh[n&1]=t;s.heat=Math.min(1.15,s.heat+E.heatShot*Math.max(1,n-s.n));s.n=n}
  s.heat=Math.max(0,s.heat-E.cool*dt*(s.heat>E.hot?1.5:1));let el=0;if(f.dead)el=-E.slump*IW_ART.empDrop((t-(f.deadT||t))/.7);else if(f.off&&!f.captured)el=-E.droop;else if(f.thr&&f.tg)el=clamp(Math.atan2(f.thr[1]-E.ty,Math.max(1,Math.hypot(f.thr[0]-f.x,f.thr[2]-f.z))),-E.el,E.el);
  s.el=f.dead?el:s.el+(el-s.el)*Math.min(1,dt*(f.off?2.2:7));return s};
// the fall of a dead weight on its trunnion: down past the stop, a bounce, rest
IW_ART.empDrop=u=>{u=clamp(u,0,1.6);return u<1?u*u:1+.16*Math.exp(-(u-1)*5)*Math.sin((u-1)*18)};
// the gun's upper works at a place and attitude (q: the frame's, already with the yaw and the elevation's base): cradle, fins, barrels, lamps, heat, flare
IW_ART.empGun=(put,q,S0,t,o)=>{const E=EMPG,M=IW_ART.empMesh,tint=o.tint||ONE3;put(0,0,0);drawMesh(M('cradle',S0),MM,tint);drawMesh(M('fins',S0),MM,tint);
  for(let i=0;i<2;i++){const s=i?1:-1,a=t-o.sh[i],u=a/E.recT,k=a>=0&&a<E.recT?(u<.2?u/.2:1-(u-.2)/.8)*E.rec:0;put(s*E.bx,0,-k);drawMesh(M('barrel',S0),MM,tint)}
  const L=o.lamp;_emc[0]=L[0];_emc[1]=L[1];_emc[2]=L[2];_eme[0]=L[0]*L[3];_eme[1]=L[1]*L[3];_eme[2]=L[2]*L[3];put(0,0,0);drawMesh(M('lit',S0),MM,_emc,_eme);
  const h=clamp(o.heat,0,1);let fl=0;for(let i=0;i<2;i++)if(t-o.sh[i]>=0&&t-o.sh[i]<E.flT)fl=1;if(h<.04&&!fl)return;
  G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);
  if(h>=.04){const hot=h>E.hot?(.75+.25*Math.sin(t*17)):1;_emc[0]=1;_emc[1]=.45-.25*h;_emc[2]=.08;put(0,0,0);drawMesh(M('fins',S0),MM,_emc,ZERO3,h*hot);if(h>.3)for(let i=0;i<2;i++){put((i?1:-1)*E.bx,0,0);drawMesh(M('barrel',S0),MM,_emc,ZERO3,(h-.3)*.8)}
    // over the limit: vapour off the fins
    if(h>E.hot){const cube=htUnit('cube');for(let j=0;j<7;j++){const u=(t*(.7+j*.11)+j*.37)%1;put((j%3-1)*.2+Math.sin(j*2.1+t)*.04,.26+u*.7,-.2+(j%4)*.12,.05+u*.1);_emc[0]=_emc[1]=_emc[2]=.5;drawMesh(cube,MM,_emc,ZERO3,(1-u)*.35*(h-E.hot)/(1-E.hot+.15))}}}
  for(let i=0;i<2;i++){const a=t-o.sh[i];if(a<0||a>=E.flT)continue;const u=a/E.flT;_emc[0]=Math.min(1,L[0]+.25);_emc[1]=Math.min(1,L[1]+.25);_emc[2]=Math.min(1,L[2]+.25);put((i?1:-1)*E.bx,0,E.bl,.7+u*.9,(i*1.3+o.sh[i]*7)%1*Math.PI);drawMesh(M('flare',S0),MM,_emc,ZERO3,1-u*.7)}
  G.disable(G.BLEND);G.depthMask(true)};
// in the deck's world (bdView): rel(x,y,z,q,scale) places a mesh in the room
IW_ART.empDraw=(H,rel,f,t)=>{const E=EMPG,S0=H.Pl.S,M=IW_ART.empMesh,s=IW_ART.empState(f,t),mine=H.manEmp===f,dead=f.dead,down=dead||f.off&&!f.captured,tint=dead?[.42,.42,.45]:down?[.72,.72,.76]:ONE3;
  qAxis(0,1,0,f.yaw0||0,_emq);qMul(H.q,_emq,_emq2);rel(f.x,f.y||0,f.z,_emq2,1);drawMesh(M('base',S0),MM,dead?tint:ONE3);
  // wrecked: the upper works knocked askew on the ring
  const yw=f.yaw+(dead?.22*IW_ART.empDrop((t-(f.deadT||t))/.5):0),roll=dead?.07*IW_ART.empDrop((t-(f.deadT||t))/.5):0;qAxis(0,1,0,yw,_emq);if(roll)qMul(_emq,qAxis(0,0,1,roll,_emq3),_emq);
  qMul(H.q,_emq,_emq2);rel(f.x,f.y||0,f.z,_emq2,1);drawMesh(M('seat',S0),MM,tint);
  if(!mine){drawMesh(M('top',S0),MM,tint);qMul(_emq,qAxis(1,0,0,-s.el,_emq3),_emq);const qL={x:_emq.x,y:_emq.y,z:_emq.z,w:_emq.w},qW={x:0,y:0,z:0,w:1};qMul(H.q,qL,qW);
    const py=(f.y||0)+E.ty-(roll?.02:0);
    IW_ART.empGun((x,y,z,sc,spin)=>{qRot(qL,x,y,z,_emv);let q=qW;if(spin){q=_emq2;qMul(qW,qAxis(0,0,1,spin,_emq3),_emq2)}rel(f.x+_emv.x,py+_emv.y,f.z+_emv.z,q,sc||1)},qW,S0,t,{sh:s.sh,heat:s.heat,lamp:IW_ART.empLamp(f,t),tint})}
  if(typeof iwFxSparks==='function'){if(dead){const a=t-(f.deadT||t);iwFxSparks(H,rel,f.x,1.25,f.z,a,a<3?10:4)}else if(f.off&&!f.captured&&f.spk&&t-f.spk<BRD.gren.empT)iwFxSparks(H,rel,f.x,1.5,f.z,t-f.spk,7);else if(f.turned>t)iwFxSparks(H,rel,f.x,1.1,f.z,t,3)}
  // wrecked: smoke up from the breech
  if(dead){const cube=htUnit('cube'),a=t-(f.deadT||t);G.enable(G.BLEND);G.blendFunc(G.SRC_ALPHA,G.ONE_MINUS_SRC_ALPHA);G.depthMask(false);for(let j=0;j<6;j++){const u=(a*(.35+j*.05)+j*.29)%1;rel(f.x+Math.sin(j*2.3+a*.6)*.15*u,1.5+u*1.5,f.z+Math.cos(j*1.7+a*.5)*.15*u,H.q,.14+u*.3);_emc[0]=_emc[1]=_emc[2]=.12;drawMesh(cube,MM,_emc,ZERO3,(1-u)*.4*Math.min(1,a))}G.disable(G.BLEND);G.depthMask(true)}};
// at your eyes, when you man it (in place of the weapon in your hands): the gun rides the view, your hands on the grips
IW_ART.empView=(H,B,t,at)=>{const E=EMPG,S0=H.Pl.S,M=IW_ART.empMesh,f=H.manEmp,q=_bgq2,ex=E.eye[0],ey=E.eye[1],ez=E.eye[2]-B.kick*.035,sh=B._esh||(B._esh=[-9,-9,-1]);
  if(B.lastShot!==sh[2]){sh[2]=B.lastShot;sh[(B.shots|0)&1]=t}
  at(ex,ey-E.ty,ez,q,1);drawMesh(M('top',S0),MM);
  IW_ART.empGun((x,y,z,sc,spin)=>{let qq=q;if(spin){qq=_emq2;qMul(q,qAxis(0,0,1,spin,_emq3),_emq2)}qRot(q,x,y,z,_emv);qRot(cam.q,ex,ey,ez,_bgv);mModel(MM,_bgv.x+_emv.x,_bgv.y+_emv.y,_bgv.z+_emv.z,qq,sc||1,sc||1,sc||1)},q,S0,t,{sh,heat:B.heat/BRD.heatMax,lamp:[.3,.75,1,B.lock>0?.3+.3*Math.sin(t*14):1]});
  // your arms to the grips
  for(const s of[-1,1]){qMul(q,qAxis(0,1,0,s*.1,_emq3),_emq2);qRot(q,s*.22-.015*.7,-.1-.07*.7+.03,-.6-.09*.7,_emv);qRot(cam.q,ex,ey,ez,_bgv);mModel(MM,_bgv.x+_emv.x,_bgv.y+_emv.y,_bgv.z+_emv.z,_emq2,.7,.7,.7);drawMesh(bdGunMesh('arm'),MM,BD_ARM)}};
{const o=bdViewGun;bdViewGun=function(H,B,t,at){if(IW_ART.on&&B&&B.wpn==='emp'&&H.manEmp){try{IW_ART.empView(H,B,t,at)}catch(e){lrErr(e)}return}return o.apply(this,arguments)}}

// ============================================================ the shops and the dealer's back room (graphics, 6 Dec 2026)
// The rooms 16…f_vendors.js places (gunshop, kitshop, backroom) dressed for what they are. A shop: its window and awning on
// the concourse side of the wall, racks of laser weapons (the gunsmith) or shelves of kit (the outfitter) down the walls,
// armour on stands by the door, display cases, track lights. The back room: no lamps but one bare bulb, a cot, contraband
// cases open on the deck, bottles, a board of notes, pipes overhead, smoke off an ashtray, a guard by the door. The standing
// pieces are props with the interiors' own collision (IW_SOL below); the rest is on a wall, the deck or the deckhead.
Object.assign(IW_SOL,{cratepile:[.6,.6],dealtable:[.7,.3],armourstand:[.32,.28],dispcase:[.75,.34],shelfunit:[.8,.28],cot:[.95,.42],contra:[.6,.42]});Object.assign(IW_SOLH,{cratepile:1.5,dealtable:.75,armourstand:1.9,dispcase:1.05,shelfunit:2,cot:.5,contra:.8});
// a rack gun in three plain boxes (the shops hang a lot of them)
IW_ART.gunLo=(f,x,y,z,len,col)=>{const B0=GB.prototype.box0,D=[.09,.09,.11];B0.call(f(x,y,z),len*.5,.09,.05,col);B0.call(f(x+len*.4,y+.012,z),len*.4,.035,.035,D);B0.call(f(x-len*.36,y-.03,z),len*.26,.11,.045,D)};
IW_ART.draw.armourstand=X=>{const B0=GB.prototype.box0,{f,S0,v,a}=X,MT=S0.metal,D=[.09,.09,.11],k=(a&&a.t)|0,A=[[.32,.36,.42],[.5,.46,.36],[.2,.22,.26]][k%3],T=mixC(A,S0.acc,.35);
  f(0,.03,0).cyl(.3,.3,.06,8,D);f(0,.55,0).cyl(.03,.03,1,6,MT);B0.call(f(0,1.28,0),.46,.5,.26,A,0,.06);B0.call(f(0,1.3,.135),.3,.3,.03,T,0,.02);B0.call(f(0,1.0,0),.4,.12,.24,scaleC(A,.8),0,.03);
  for(const s of[-1,1]){B0.call(f(s*.3,1.46,0),.18,.14,.26,T,0,.04);B0.call(f(s*.31,1.22,0),.11,.36,.13,scaleC(A,.85),0,.03);B0.call(f(s*.12,.84,.02),.15,.22,.2,scaleC(A,.9),0,.03)}
  f(0,1.72,0).sphere(.13,5,8,scaleC(A,.9));B0.call(f(0,1.72,.1),.16,.05,.06,k%2?[.3,.8,1]:S0.acc,.5);f(0,1.58,0).cyl(.05,.05,.08,6,D);B0.call(f(0,.1,.31),.2,.1,.012,[.9,.88,.8],.3,cvRx(-.5))};
IW_ART.draw.dispcase=X=>{const B0=GB.prototype.box0,{f,S0,v,a}=X,MT=S0.metal,lit=IW_ART.lit(S0),D=[.09,.09,.11];B0.call(f(0,.36,0),1.5,.72,.66,v(scaleC(MT,.7)),0,.03);B0.call(f(0,.04,0),1.4,.08,.58,D,0,.02);B0.call(f(0,.74,0),1.42,.03,.58,[.16,.14,.2]);
  for(const sx of[-1,1])for(const sz of[-1,1])B0.call(f(sx*.72,.9,sz*.3),.03,.3,.03,MT);B0.call(f(0,1.05,0),1.5,.03,.66,MT);for(const sz of[-1,1])B0.call(f(0,.9,sz*.315),1.4,.26,.012,[.35,.55,.62],.18);B0.call(f(0,1.03,0),1.3,.012,.5,lit,.7);
  if(a&&a.kit){f(-.4,.84,0).sphere(.11,4,7,[.3,.34,.4]);B0.call(f(.05,.8,0),.3,.08,.2,[.36,.33,.24],0,.02);f(.48,.82,.02).cyl(.05,.05,.12,6,[.3,.8,1],.4)}
  else{IW_ART.gunLo(X.f,-.3,.81,.1,.5,MT);IW_ART.gunLo(X.f,.32,.81,-.1,.42,scaleC(S0.acc,.7));for(let k=0;k<3;k++)B0.call(f(-.1+k*.09,.8,-.16),.05,.07,.03,[.3,.8,1],.6)}};
IW_ART.draw.shelfunit=X=>{const B0=GB.prototype.box0,{f,S0,v}=X,MT=S0.metal,D=[.09,.09,.11];for(const s of[-1,1])B0.call(f(s*.78,1,0),.05,2,.5,v(scaleC(MT,.7)),0,.015);B0.call(f(0,1,-.26),1.56,2,.03,scaleC(MT,.5));
  for(let k=0;k<4;k++){const y=.14+k*.52;B0.call(f(0,y,0),1.56,.04,.5,MT);for(let j=0;j<3;j++){const x=-.5+j*.5,q=(k*3+j)%5;if(q===0)B0.call(f(x,y+.15,0),.34,.26,.3,[.3,.33,.24],0,.04);else if(q===1)f(x,y+.13,0).sphere(.12,4,7,[.32,.36,.42]);else if(q===2){B0.call(f(x,y+.1,0),.36,.16,.3,[.24,.26,.3],0,.03);B0.call(f(x,y+.185,.1),.2,.012,.06,[.3,.8,1],.5)}else if(q===3)for(const o of[-.1,.1])f(x+o,y+.12,0).cyl(.06,.06,.2,6,o>0?[.7,.3,.2]:[.8,.8,.76]);else B0.call(f(x,y+.07,0),.4,.1,.34,[.36,.31,.22],0,.02)}}
  B0.call(f(0,2.02,0),1.6,.04,.52,D)};
IW_ART.draw.cot=X=>{const B0=GB.prototype.box0,{f,S0,v}=X,MT=scaleC(S0.metal,.6);for(const sx of[-1,1])for(const sz of[-1,1])B0.call(f(sx*.86,.16,sz*.34),.04,.32,.04,MT);B0.call(f(0,.32,0),1.84,.04,.76,MT);B0.call(f(0,.38,0),1.8,.1,.72,[.36,.34,.3],0,.03);
  B0.call(f(.3,.445,.02,cvRy(.06)),1.1,.05,.7,[.3,.24,.2],0,.02);B0.call(f(-.7,.47,0),.36,.1,.5,[.6,.58,.52],0,.04);B0.call(f(.2,.09,.1),.5,.18,.3,[.2,.2,.22],0,.03)};
IW_ART.draw.contra=X=>{const B0=GB.prototype.box0,{f,S0,v}=X,D=[.09,.09,.11],C=[.26,.28,.24];B0.call(f(-.25,.2,0),.66,.4,.76,C,0,.03);B0.call(f(-.25,.41,0),.6,.02,.7,[.05,.05,.06]);for(let k=0;k<3;k++)f(-.42+k*.17,.44,(k%2)*.1-.05).cyl(.05,.05,.3,6,[.3,.8,1],.5,false);
  B0.call(f(-.25,.62,-.38,cvRx(-.35)),.66,.04,.5,C,0,.01);B0.call(f(.34,.14,.1,cvRy(.2)),.44,.28,.5,[.33,.3,.22],0,.03);B0.call(f(.34,.29,.1,cvRy(.2)),.38,.02,.44,[.05,.05,.06]);for(let k=0;k<4;k++)B0.call(f(.24+(k%2)*.2,.32,(k>>1)*.2,cvRy(.2)),.14,.05,.14,[[.8,.7,.3],[.7,.3,.3]][k%2],.25);
  B0.call(f(.36,.44,.12,cvRy(.2)),.3,.02,.2,[.75,.72,.6],0,.005);B0.call(f(-.25,.2,.385),.2,.12,.012,[.7,.2,.15])};
IW_ART.draw.cratepile=X=>{IW_ART.crate(X,0,0,0,1.1,.95,1.1,[.36,.3,.2],1);IW_ART.crate(X,.08,.95,-.06,.8,.55,.8,[.24,.3,.28],2)};
IW_ART.draw.dealtable=X=>{const B0=GB.prototype.box0,{f,S0}=X,WD=[.3,.2,.14],D=[.09,.09,.11];B0.call(f(0,.7,0),1.4,.05,.6,WD);for(const sx of[-1,1])for(const sz of[-1,1])B0.call(f(sx*.62,.34,sz*.24),.06,.68,.06,D);B0.call(f(0,.2,0),1.2,.03,.4,scaleC(WD,.7));
  B0.call(f(-.4,.75,.05),.34,.06,.24,[.2,.22,.26]);B0.call(f(-.4,.785,.05),.26,.012,.16,[.3,.8,1],.5);B0.call(f(.1,.74,-.05,cvRy(.3)),.3,.03,.2,[.75,.72,.6]);for(let k=0;k<3;k++)B0.call(f(.42+k*.09,.76,.1),.06,.07,.06,[[.8,.7,.3],[.7,.3,.3],[.3,.6,.4]][k],.2);f(.5,.8,-.14).cyl(.03,.035,.16,6,[.2,.4,.25])};
// a room's own frame: its middle on the deck, +z towards its door (yaw: the way the counter or the dealer faces)
IW_ART.vdFrame=(P,id)=>{const R=P.rooms[id];if(!R)return null;let yaw=null;if(id==='backroom'){const n=(P.npc||[]).find(n=>n.dealer);if(n)yaw=n.yaw}else{const p=(P.props||[]).find(p=>(p.k==='gearshop'||p.k==='droneshop')&&p.x>R.x0&&p.x<R.x1&&p.z>R.z0&&p.z<R.z1);if(p)yaw=p.yaw}
  if(yaw===null)return null;const s=Math.sin(yaw),c=Math.cos(yaw),cx=(R.x0+R.x1)/2,cz=(R.z0+R.z1)/2,ns=Math.abs(c)>.7,hw=(ns?R.x1-R.x0:R.z1-R.z0)/2,hd=(ns?R.z1-R.z0:R.x1-R.x0)/2;return{R,yaw,s,c,cx,cz,hw,hd,y:R.y||0,h:R.h||3.2,W:(lx,lz)=>[cx+lx*c+lz*s,cz-lx*s+lz*c]}};
// the standing pieces, once per plan, before it is built (clear of the door, the counter and the way between)
IW_ART.vdProps=P=>{if(P._vdX)return;P._vdX=1;const put=(F,k,lx,lz,dy,a)=>{const p=F.W(lx,lz);P.prop(k,p[0],p[1],F.y,F.yaw+dy,a||{})},HP=Math.PI/2;
  for(const id of['gunshop','kitshop']){const F=IW_ART.vdFrame(P,id);if(!F)continue;const kit=id==='kitshop';
    for(const s of[-1,1]){put(F,'armourstand',s*(F.hw-.55),F.hd-.6,-s*HP,{t:kit?(s>0?1:2):(s>0?0:2)});put(F,kit?'shelfunit':'dispcase',s*(F.hw-(kit?.4:.46)),F.hd-2.05,-s*HP,{kit})}}
  if(P.rooms.backroom_c){P.rooms.backroom_c.nolamp=1;P.rooms.backroom_c.dimw=1}const F=IW_ART.vdFrame(P,'backroom');if(F){F.R.nolamp=1;F.R.dimw=1;
    // (coordinator, 7 Dec 2026) unmarked: no floating name over the dealer (the F prompt stays); and a clear sight of him from the
    // door: the placeholder crates (which spread in front of him) give way to a pile in the back corner and a low table he stands behind
    for(const st of P.st||[])if(st.dlg&&st.vendor){st.nolabel=1;st.ovHide=1}
    {const R=F.R,cb=P.props.find(q=>q.k==='cabinet'&&q.x>R.x0&&q.x<R.x1&&q.z>R.z0&&q.z<R.z1);if(cb&&IW_SOL.chartstand){cb.k='chartstand';cb.a={}}   /* (7 Dec 2026) the cartographer is the back-room dealer now: his chart easel stands where the cabinet was (a smaller footprint) */
      const cr=P.props.filter(q=>q.k==='crates'&&q.x>R.x0&&q.x<R.x1&&q.z>R.z0&&q.z<R.z1);P.props=P.props.filter(q=>!cr.includes(q));P.sol=P.sol.filter(q=>!cr.some(c=>Math.abs(q[0]-c.x)<.05&&Math.abs(q[1]-c.z)<.05));
      put(F,'cratepile',F.hw-.72,-F.hd+.72,0);put(F,'dealtable',0,-F.hd+1.52,0)}put(F,'cot',-(F.hw-.54),F.hd-1.55,HP);put(F,'contra',F.hw-.56,F.hd-1.5,-HP);
    const g=F.W(F.hw-.75,F.hd-.5);P.person({x:g[0],z:g[1],y:F.y,yaw:F.yaw+Math.PI+.5,role:'guard',act:'idle',room:'backroom',scenery:1})}};
// the fixed dressing (walls, deck, deckhead), built with the room
IW_ART.vdDress=(P,g,glow,K)=>{const S0=P.S,MT=S0.metal,DK=S0.dark,AC=S0.acc,lit=IW_ART.lit(S0),B0=GB.prototype.box0,D=[.07,.075,.09],LT=(S0.wall[0]+S0.wall[1]+S0.wall[2])/3>.55,gk=LT?.4:1;
  for(const id of['gunshop','kitshop','backroom']){const F=IW_ART.vdFrame(P,id);if(!F)continue;const f=cvFr(g,[F.cx,F.y,F.cz],cvRy(F.yaw)),bx=(x,y,z,w,h,d,c,em,q)=>{B0.call(f(x,y,z,q),w,h,d,c,em)},hw=F.hw,hd=F.hd,h=F.h,kit=id==='kitshop';
    if(id==='backroom'){
      // one bare bulb on a flex, pipes and a duct overhead, a rug, a board of notes, a bottle shelf, the ashtray on the cases
      bx(0,h-.4,-.3,.012,.8,.012,D);f(0,h-.86,-.3).sphere(.06,4,6,[1,.85,.55],1);f(0,h-.78,-.3).cyl(.035,.05,.07,6,D);glow.push([F.cx,F.y+1.4,F.cz,[1,1,1],-(LT?.6:.42),Math.max(hw,hd)+1.6]);glow.push([F.W(0,-.3)[0],F.y+h-.9,F.W(0,-.3)[1],[1,.72,.4],.5,3.2]);
      for(const[x,r,c]of[[-1.6,.07,[.42,.24,.15]],[-1.35,.045,MT],[1.9,.09,scaleC(MT,.6)]])f(x,h-.16,0,cvRx(Math.PI/2)).cyl(r,r,hd*2-.1,6,c,0,false);bx(.8,h-.16,.4,.5,.24,hd*2-1.4,scaleC(MT,.5));for(const z of[-1,1.3])bx(.8,h-.3,z,.36,.03,.3,D);
      bx(0,.012,.1,2.2,.016,1.5,[.3,.16,.14]);bx(0,.014,.1,1.9,.016,1.2,[.36,.22,.16]);for(const s of[-1,1])bx(s*1.02,.016,.1,.05,.016,1.4,[.5,.4,.25]);
      bx(-1.0,1.6,-hd+.03,1.1,.75,.04,[.3,.22,.16]);for(let k=0;k<7;k++)bx(-1.4+((k*37)%9)*.1,1.36+((k*53)%5)*.11,-hd+.055,.16+(k%3)*.05,.13,.012,[[.85,.82,.7],[.75,.8,.85],[.9,.8,.5]][k%3],.15,qAxis(0,0,1,((k*7)%5-2)*.07,q0()));bx(-.75,1.78,-hd+.06,.03,.03,.012,[.8,.2,.15],.5);
      bx(hw-.1,1.5,-hd+1.1,.18,.04,1,[.3,.22,.16]);for(let k=0;k<5;k++){const c=[[.2,.4,.25],[.5,.3,.15],[.25,.3,.45],[.6,.55,.4],[.2,.4,.25]][k];f(hw-.1,1.63,-hd+.7+k*.2).cyl(.035,.04,.2,6,c);f(hw-.1,1.77,-hd+.7+k*.2).cyl(.014,.014,.08,5,c)}
      // a short strip valance over the door inside (above head height: nothing hangs in the doorway), a stain or two on the walls
      for(let k=0;k<7;k++)bx(-.72+k*.24,h-.3-(k%3)*.05,hd-.06,.14,.5+(k%3)*.1,.012,k%2?[.3,.2,.16]:[.36,.24,.18]);bx(-hw+.03,1.1,-.8,.02,.9,.7,scaleC(S0.wall,.75));bx(hw-.03,.6,.2,.02,.5,1.1,scaleC(S0.wall,.78));
      const a=F.W(hw-.56,hd-1.5);P._vdSmoke=[a[0],F.y+.52,a[1]];const q=F.W(hw-.9,hd-1.55);g.set(q[0],F.y+.47,q[1]).cyl(.07,.05,.03,7,D);g.set(q[0]+.02,F.y+.49,q[1]).cyl(.012,.012,.07,5,[1,.5,.2],.9);P._vdSmoke=[q[0],F.y+.52,q[1]];continue}
    // a shop: the window and awning on the concourse side, either side of the door
    // (7 Dec 2026, user: more detail on the wall-rack weapons) the racks hold the real on-foot weapon models, drawn each frame while you are near (IW_ART.vdPost): no triangles in the room's mesh
    const rk=(lx,yy,lz,dyaw,kind)=>{const w=F.W(lx,lz);(P._vdRk=P._vdRk||[]).push([w[0],F.y+yy,w[1],F.yaw+dyaw,kind])};
    const zo=hd+.4+.03,pas=!!P.rooms[id+'_c'];for(const s of pas?[]:[-1,1]){const x=s*(hw*.6),wp=F.W(x,zo+.7);if((P.props||[]).some(q=>Math.abs((q.y||0)-F.y)<2&&Math.hypot(q.x-wp[0],q.z-wp[1])<1.7)||(P.st||[]).some(q=>Math.hypot(q.x-wp[0],q.z-wp[1])<1.5))continue;bx(x,1.62,zo,1.9,1.5,.06,DK);bx(x,1.62,zo+.035,1.74,1.34,.012,[.1,.16,.2],.35);bx(x,.84,zo+.05,1.96,.08,.16,MT);
      if(kit){f(x-.45,1.42,zo+.05).sphere(.14,4,7,[.32,.36,.42]);bx(x-.45,1.18,zo+.05,.2,.2,.03,scaleC(MT,.6));bx(x+.2,1.3,zo+.05,.4,.5,.03,[.3,.33,.24]);bx(x+.2,1.6,zo+.05,.3,.1,.03,[.36,.31,.22]);f(x+.62,1.9,zo+.06,cvRy(.5)).cyl(.14,.14,.05,6,[.25,.27,.3]);bx(x+.62,1.9,zo+.09,.06,.06,.012,[.3,.8,1],.9)}
      else for(let k=0;k<3;k++){const yy=1.2+k*.36,X=(a,b,c)=>f(x+a,b,zo+.05);if(IW_ART.rackLo)IW_ART.gunLo(X,(k%2?.12:-.12),yy,0,1.05-.15*k,k%2?scaleC(AC,.7):MT);else rk(x+(k%2?.12:-.12),yy,zo+.09,Math.PI/2,['gun_rifle','gun','gun_shotgun'][k]);for(const o of[-.4,.4])bx(x+o,yy-.07,zo+.05,.03,.03,.06,MT)}
      bx(x,2.34,zo+.01,1.74,.03,.03,lit,.9);glow.push([F.W(x,zo+.6)[0],F.y+1.7,F.W(x,zo+.6)[1],lit,.3*gk,2.6])}
    if(!pas)bx(0,2.62,zo+.22,hw*2-.2,.08,.5,scaleC(AC,.75),0,cvRx(.35));for(let k=0;k<(pas?0:8);k++)bx(-hw+.5+k*(hw*2-1)/7,2.52,zo+.44,.3,.1,.02,k%2?scaleC(AC,.5):[.9,.88,.8],.15,cvRx(.35));
    // inside: track lights, a runner from the door to the counter, the walls' racks or shelves, a board of prices by the door
    for(const s of[-1,1]){bx(s*1.6,h-.08,.4,.06,.06,hd*2-1.6,D);for(const z of[-1.2,.4,2])if(z<hd-.4){f(s*1.6,h-.17,z).cyl(.07,.1,.14,7,D);f(s*1.6,h-.25,z).cyl(.08,.08,.012,7,lit,1)}}
    bx(0,.012,hd-1.6,1.3,.016,2.6,scaleC(AC,.45));for(const s of[-1,1])bx(s*.6,.014,hd-1.6,.05,.016,2.6,lit,.4);
    for(const s of[-1,1]){const wx=s*(hw-.04),i=-s;
      if(kit){for(let k=0;k<2;k++){const z=-hd+.8+k*1.15;bx(wx,1.9,z,.06,.9,.9,DK);bx(wx+i*.05,1.9,z,.03,.76,.76,[.08,.14,.2],.4);f(wx+i*.08,2.0,z).sphere(.13,4,7,[.32,.36,.42]);bx(wx+i*.08,1.68,z,.03,.2,.4,[.3,.33,.24])}}
      else for(let k=0;k<2;k++){const z=-hd+.9+k*1.5;bx(wx,1.7,z,.06,1.5,1.3,scaleC(mixC(S0.trim,[.3,.32,.36],.5),.9));for(let j=0;j<3;j++){const yy=1.2+j*.42,X=(a,b,c)=>f(wx+i*.1,b,z+a,cvRy(Math.PI/2));if(IW_ART.rackLo)IW_ART.gunLo(X,(j%2?.08:-.08),yy,0,.95-.12*j,(j+k)%2?MT:scaleC(AC,.7));else rk(wx+i*.12,yy,z+(j%2?.08:-.08),i>0?0:Math.PI,k===0&&s>0?'sword':[['gun_rifle','gun','gun_shotgun'],['gun','gun_pistol','gun_rifle']][k][j]);for(const o of[-.36,.36])bx(wx+i*.07,yy-.07,z+o,.08,.03,.03,MT)}bx(wx+i*.05,2.5,z,.03,.04,1.2,lit,.9)}
      // by the door, inside: prices
      bx(s*1.7,1.75,hd-.04,.9,.7,.05,D);bx(s*1.7,1.75,hd-.07,.8,.6,.012,[.06,.12,.16],.4);for(let k=0;k<4;k++)bx(s*1.7-.05+((k*29)%4)*.03,1.95-k*.13,hd-.08,.5+((k*13)%3)*.08,.04,.012,k===0?AC:[.8,.85,.8],.8)}
    glow.push([F.cx,F.y+2.2,F.cz,S0.lightC||[1,.95,.85],.35*gk,5])}
  // the side passages (where a wall's outside was taken, a short way leads out to the room): a shop's is lit and marked, its
  // wares on boards down both walls and arrows on the deck; the back room's is a dim service way, pipes, a caged lamp, stains
  for(const id of['gunshop','kitshop','backroom']){const C=P.rooms[id+'_c'],T=P.rooms[id];if(!C||!T)continue;const cx=(C.x0+C.x1)/2,cz=(C.z0+C.z1)/2,ax=Math.abs((T.x0+T.x1)/2-cx)>Math.abs((T.z0+T.z1)/2-cz),dir=ax?Math.sign((T.x0+T.x1)/2-cx):Math.sign((T.z0+T.z1)/2-cz),
      L=ax?C.x1-C.x0:C.z1-C.z0,Wd=ax?C.z1-C.z0:C.x1-C.x0,y=C.y||0,h=C.h||3,back=id==='backroom',kit=id==='kitshop';
    // u along the passage towards the room, v across
    const bx=(u,yy,v,lu,hh,lv,c,em)=>{B0.call(g.set(ax?cx+u*dir:cx+v,y+yy,ax?cz+v:cz+u*dir),ax?lu:lv,hh,ax?lv:lu,c,em)},wp=(u,v)=>[ax?cx+u*dir:cx+v,ax?cz+v:cz+u*dir];
    for(const s of[-1,1]){bx(0,.5,s*(Wd/2-.02),L,1,.03,scaleC(S0.wall,back?.6:.85));bx(0,1.02,s*(Wd/2-.035),L,.05,.05,back?D:S0.trim);bx(0,h-.12,s*(Wd/2-.14),L,.07,.07,back?[.42,.24,.15]:MT)}
    if(back){bx(0,h-.2,.5,L,.1,.1,scaleC(MT,.5));bx(0,h-.14,-.5,L,.05,.05,MT);bx(0,h-.3,0,.2,.14,.2,D);bx(0,h-.4,0,.12,.08,.12,[1,.6,.3],1);for(const s of[-1,1])bx(0,h-.4,s*.09,.16,.12,.012,D);
      const q=wp(0,0);glow.push([q[0],y+1.4,q[1],[1,1,1],-(LT?.55:.38),L/2+2.2]);glow.push([q[0],y+h-.5,q[1],[1,.6,.3],.4,2.6]);
      for(let k=0;k<Math.max(1,Math.round(L/2.5));k++){const u=-L/2+L*(k+.5)/Math.max(1,Math.round(L/2.5)),s=k%2?1:-1;bx(u,.9+(k%3)*.3,s*(Wd/2-.03),.7+(k%2)*.4,.8,.02,scaleC(S0.wall,.5));bx(u+.2,.012,s*.5,.8,.016,.5,scaleC(S0.floor,.6))}
      bx(-L/2+.5,.012,0,.5,.016,Wd-.5,[.3,.16,.14])}
    else{bx(0,.012,0,L,.016,1.1,scaleC(AC,.45));for(const s of[-1,1]){bx(0,.014,s*.52,L,.016,.05,lit,.5);bx(0,h-.05,s*.7,L-.4,.04,.1,lit,.9)}
      const n=Math.max(1,Math.round(L/1.5));for(let k=0;k<n;k++){const u=-L/2+L*(k+.5)/n;for(const o of[-.14,.14])bx(u+.12-Math.abs(o),.018,o,.3,.016,.1,[.9,.88,.8],.4)}
      const m=Math.max(1,Math.round(L/2.6));for(let k=0;k<m;k++){const u=-L/2+L*(k+.5)/m;for(const s of[-1,1]){const v=s*(Wd/2-.04);bx(u,1.75,v,1.5,1,.05,D);bx(u,1.75,v-s*.03,1.36,.86,.012,[.07,.13,.18],.4);
          if(kit){bx(u-.35,1.8,v-s*.045,.26,.26,.02,[.32,.36,.42]);bx(u+.25,1.72,v-s*.045,.4,.5,.02,[.3,.33,.24]);bx(u+.25,2.0,v-s*.045,.2,.04,.02,[.3,.8,1],.7)}
          else for(let j=0;j<2;j++){const yy=1.55+j*.38,col=(j+k)%2?MT:scaleC(AC,.7);bx(u,yy,v-s*.045,.62,.09,.03,col);bx(u+.42,yy+.012,v-s*.045,.4,.035,.03,D);bx(u-.38,yy-.03,v-s*.045,.26,.11,.03,D)}
          bx(u,2.3,v-s*.04,1.36,.03,.03,lit,.9)}}
      const q=wp(0,0);glow.push([q[0],y+2,q[1],lit,.25*gk,L/2+1.5])}}
  g.T=null};
{const o=iwBuild;iwBuild=function(P){try{if(IW_ART.on&&!IW_ART.vdOff&&P.rooms&&(P.rooms.gunshop||P.rooms.kitshop||P.rooms.backroom)&&!P._vdX){IW_ART.vdProps(P);const e0=P.extra;P.extra=function(g,gl,glow,fires,K){if(e0)e0.apply(this,arguments);try{IW_ART.vdDress(P,g,glow,K)}catch(e){lrErr(e)}}}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// smoke off the ashtray (drawn with the room's lit pass)
IW_ART.vdRack=(H,rel,t)=>{const L=H.Pl&&H.Pl._vdRk;if(!L||!L.length)return;let any=false;for(const r of L){if(Math.abs(r[1]-H.y-1.5)>3||Math.hypot(r[0]-H.x,r[2]-H.z)>IW_ART.rackFar)continue;if(!any){any=true;G.disable(G.BLEND);G.depthMask(true)}const sw=r[4]==='sword';qAxis(0,1,0,r[3],_emq);if(sw)qMul(_emq,qAxis(1,0,0,-Math.PI/2,_emq3),_emq);   /* point up; the flat of the blade already faces the room */qMul(H.q,_emq,_emq2);rel(r[0],r[1]+(sw?-.3:.03),r[2],_emq2,sw?1.5:1.15);drawMesh(bdGunMesh(r[4]),MM);
    if(!sw){rel(r[0],r[1]-.1,r[2],H.q,.05,.02,.05);drawMesh(htUnit('cube'),MM,[.3,.8,1],[.3,.8,1])}}};IW_ART.rackFar=16;
IW_ART.vdPost=(H,rel,t)=>{try{if(IW_ART.on)IW_ART.vdRack(H,rel,t)}catch(e){}try{if(IW_ART.on)IW_ART.gsWall(H,rel)}catch(e){lrErr(e)}const s=H&&H.Pl&&H.Pl._vdSmoke;if(!s||!IW_ART.on)return;G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);const cube=htUnit('cube');for(let j=0;j<9;j++){const u=(t*(.16+j*.017)+j*.31)%1,a=j*2.1+t*.4;rel(s[0]+Math.sin(a)*.16*u+Math.sin(u*5+j)*.06,s[1]+u*1.9,s[2]+Math.cos(a*.8)*.16*u,H.q,.05+u*.22);_emc[0]=.16;_emc[1]=.15;_emc[2]=.14;drawMesh(cube,MM,_emc,ZERO3,(1-u)*Math.min(1,u*6)*.5)}};
for(const ST of[DR_SITE,CW_SITE]){const o=ST.def.post;ST.def.post=function(H,rel,t){if(o)o.apply(this,arguments);try{IW_ART.vdPost(H,rel,t)}catch(e){}}}
// the triangle budget in the biggest places (a Station with its shops and back room): fewer bevels on thin and on large boxes there
IW_ART.big={minDim:.3,maxDim:2.2,varkesh:{minDim:.55,maxDim:1.4}};   // Varkesh's is the heaviest set, so it gives up more
{const o=iwBuild;iwBuild=function(P){const big=IW_ART.on&&P&&P.rooms&&(P.rooms.gunshop||P.rooms.kitshop||P.rooms.backroom)&&Object.keys(P.rooms).length>=12;if(!big)return o.apply(this,arguments);const a=IW_ART.minDim,b=IW_ART.maxDim;const q=IW_ART.big[P.S&&P.S.key]||IW_ART.big;IW_ART.minDim=q.minDim;IW_ART.maxDim=q.maxDim;try{return o.apply(this,arguments)}finally{IW_ART.minDim=a;IW_ART.maxDim=b}}}

// ---- (graphics, 7 Dec 2026) the emplacement on a co-op guest's screen: the guest mirrors it as a robot (the replicated state
// has no flag for it), so, for the draw only, a mirrored robot standing where the layout puts an emplacement is drawn as one:
// facing as the layout has it, shots counted from the beams that start at it. Nothing of the mirror itself is changed.
IW_ART.empGuest=(H,t)=>{const B=H.bd,P=H.Pl,L=[];if(!B||!P||!P.foes)return L;for(const q of P.foes){if(!q.emp)continue;const f=B.foes.find(f=>f&&f.k==='robot'&&!f.emp&&Math.hypot(f.x-q.x,f.z-q.z)<.6);if(!f)continue;
    if(f._ey0===undefined){let D=null;try{D=P.doors.find(d=>d.gate===q.face)||bdDoorIn(P,q.room)}catch(e){}f._ey0=D?Math.atan2(D.x-q.x,D.z-q.z):f.yaw;f._en=0}
    for(const x of B.fx)if(!x._eg&&!x.src&&!x.me&&x.a&&Math.hypot(x.a[0]-f.x,x.a[2]-f.z)<1.3&&t-x.t<.5){x._eg=1;f._en++}L.push(f)}return L};
for(const ST of[BD_SHIP])for(const HK of['live','post']){const o=ST.def[HK];if(!o)continue;ST.def[HK]=function(H,rel,t){let L=[];try{if(IW_ART.on)L=IW_ART.empGuest(H,t)}catch(e){}const sv=L.map(f=>[f.yaw0,f.shotN,f.ei]);for(const f of L){f.emp=1;f.yaw0=f._ey0;f.shotN=f._en;f.ei=f.ei|0}
  try{return o.apply(this,arguments)}finally{L.forEach((f,i)=>{delete f.emp;f.yaw0=sv[i][0];f.shotN=sv[i][1];f.ei=sv[i][2]})}}}

// ============================================================ the people of step 5 (graphics, 7 Dec 2026)
// The rumour talkers, the roaming dealers, the assignment givers and a courier's receiver each read as what they are: a suit,
// a few marks of the trade on it (IW_ART.kit: built into the figure's own parts, in the owner's livery) and a way of standing
// (new poses in iwPose). IW_ART.folk says which, from what the plan already says of the person; nothing of the plan changes.
// Givers by their id: of: the duty officer, sw: the liaison officer, ct:/fx: a fixer, gv: the governor's aide, st: a stranger.
IW_ART.folk=(H,n)=>{if(n.talk){const T=((H.Pl&&H.Pl.npc)||[]).filter(q=>q.talk),b=T.indexOf(n)&1;return{role:'pilot',vi:b?1:3,kit:b?'spacerA':'spacerB',act:b?'talk':'listen'}}
  if(n.giver){const k=String(n.giver).split(':')[0];return k==='of'?{role:'officer',kit:'duty',act:'attn'}:k==='sw'?{role:'officer',kit:'liaison',act:'brief'}:k==='gv'?{role:'civ',vi:0,kit:'aide',act:'papers'}:k==='st'?{role:'pilot',vi:1,kit:'stranger',act:'thumbs'}:{role:'civ',vi:2,kit:k==='fx'?'fixerM':'fixer',act:'folded'}}
  if(n.dealer&&n.room!=='backroom')return{role:'civ',vi:1,kit:'dealer',act:'shifty'};
  try{if(!n.role||n.role==='pilot'){const st=(H.Pl&&H.Pl.st)||[];if(st.some(s=>s.wkRcv&&s.a&&Math.abs(s.a[0]-n.x)<.05&&Math.abs(s.a[1]-n.z)<.05))return{role:'civ',vi:3,kit:'recv',act:'waiting'}}}catch(e){}
  return null};
IW_ART.kit=(k,L,B,SP)=>{const K=L.kit,A=L.A,C=L.C,D=L.D,DK=scaleC(A,.45),CL=[.78,.74,.64],fx=K==='fixer'||K==='fixerM';
  if(K==='duty'){if(k==='torso'){for(const s of[-1,1])B(s*.2,.55,0,.12,.03,.2,C,.25);B(-.1,.42,.134,.1,.03,.01,[.9,.85,.6],.3);B(-.1,.38,.134,.1,.02,.01,[.7,.2,.2],.2)}
    if(k==='pelvis'){B(0,.1,0,.4,.06,.27,D);B(0,.1,.135,.07,.07,.02,[.85,.75,.4],.2);B(.2,-.02,.02,.07,.2,.12,D)}if(k==='uarmL')B(.065,-.12,0,.012,.1,.1,C,.3)}
  else if(K==='liaison'){if(k==='head'){SP(.11,.2,0,.035,.05,.05,D);B(.1,.14,.08,.012,.012,.14,D);B(.07,.1,.15,.03,.03,.03,C,.8)}
    if(k==='torso'){B(.14,.44,.12,.03,.2,.03,C,.4);B(.19,.4,.1,.03,.16,.03,C,.4);B(-.1,.4,.134,.09,.06,.01,[.85,.88,.9],.25)}
    if(k==='uarmL'){B(.085,-.2,.02,.03,.34,.26,[.2,.22,.26]);B(.103,-.2,.02,.01,.24,.18,[.3,.8,1],.55)}}
  else if(fx){if(k==='pelvis'){B(0,-.2,-.01,.42,.42,.27,DK)}if(k==='torso'){B(0,.3,-.005,.46,.52,.27,DK);B(0,.3,.13,.1,.5,.012,scaleC(A,.9));B(0,.56,0,.34,.1,.26,scaleC(DK,1.3));if(K==='fixerM')B(-.13,.4,.137,.06,.06,.01,C,.9);else B(-.13,.4,.137,.05,.03,.01,[.85,.75,.4],.3)}
    if(k==='head'){B(0,.3,-.01,.3,.025,.32,DK);B(0,.34,-.01,.2,.08,.21,DK);B(0,.31,-.01,.21,.02,.22,K==='fixerM'?C:[.5,.42,.25],K==='fixerM'?.3:0)}
    if(k==='uarmL'||k==='uarmR')B(0,-.15,0,.135,.3,.145,DK)}
  else if(K==='aide'){if(k==='torso'){B(0,.28,.128,.3,.4,.012,[.86,.84,.8]);B(0,.34,.137,.045,.3,.01,C,.25);B(0,.5,.132,.14,.04,.02,[.92,.9,.86])}
    if(k==='head'){for(const s of[-1,1])B(s*.045,.215,.118,.055,.04,.01,[.1,.12,.16]);B(0,.215,.12,.04,.008,.008,[.7,.6,.3])}
    if(k==='uarmR'){B(-.085,-.22,.02,.035,.3,.24,[.42,.3,.2]);B(-.105,-.22,.02,.01,.06,.08,[.8,.7,.4],.2)}if(k==='pelvis')B(0,.1,.125,.06,.05,.02,[.8,.7,.4])}
  else if(K==='stranger'){if(k==='torso'){B(0,.5,.02,.36,.1,.3,CL);B(.08,.36,.14,.12,.22,.03,CL);B(0,.3,-.16,.44,.5,.04,scaleC(CL,.7));B(0,.6,-.2,.4,.12,.14,[.36,.31,.22])}
    if(k==='pelvis'){B(0,-.16,-.14,.42,.36,.03,scaleC(CL,.7));B(-.2,-.02,.02,.07,.2,.12,D);B(0,.1,0,.4,.05,.27,[.36,.26,.16])}if(k==='head')B(0,.3,.0,.22,.03,.2,scaleC(CL,.8))}
  else if(K==='dealer'){if(k==='head'){SP(0,.21,-.035,.15,.17,.15,DK);B(0,.34,.06,.24,.03,.14,DK)}
    if(k==='torso'){B(0,.3,-.005,.46,.52,.27,DK);B(0,.3,.132,.5,.04,.012,[.3,.22,.14],0);B(.05,.34,.14,.42,.035,.02,[.36,.26,.16]);B(0,.55,0,.4,.1,.3,scaleC(DK,1.2));for(let i=0;i<3;i++)B(-.12+i*.07,.2,.137,.04,.07,.012,[[.3,.8,1],[.8,.7,.3],[.7,.3,.3]][i],.5)}
    if(k==='pelvis'){B(0,-.22,-.01,.42,.46,.27,DK);B(-.23,-.06,.02,.1,.26,.22,[.36,.26,.16]);B(-.285,-.02,.02,.012,.08,.1,[.8,.7,.4],.2)}if(k==='uarmL'||k==='uarmR')B(0,-.15,0,.135,.3,.145,DK)}
  else if(K==='recv'){if(k==='torso'){B(0,.3,.132,.5,.04,.012,[.36,.26,.16]);B(0,.52,.02,.34,.09,.28,C,.1);B(.1,.4,.14,.1,.2,.025,scaleC(C,.8),.1)}
    if(k==='pelvis'){B(.24,-.04,.02,.1,.24,.24,[.36,.26,.16]);B(.295,0,.02,.012,.1,.12,[.86,.84,.8])}if(k==='head'){B(0,.32,-.01,.22,.06,.24,scaleC(L.B,1.2));B(0,.3,.13,.2,.02,.08,scaleC(L.B,1.2))}}
  else if(K==='spacerA'||K==='spacerB'){const a=K==='spacerA';if(k==='head'){if(a){B(0,.3,.02,.2,.05,.03,D);for(const s of[-1,1])SP(s*.05,.31,.1,.04,.035,.02,[.3,.8,1],.3)}else{B(0,.32,-.03,.22,.06,.22,scaleC(L.B,1.3));B(0,.3,-.15,.18,.02,.08,scaleC(L.B,1.3))}}
    if(k==='torso'){B(-.12,.42,.134,.09,.09,.01,a?[.8,.3,.2]:[.3,.5,.7],.15);B(.13,.2,.134,.08,.05,.01,[.86,.84,.8]);if(!a)B(0,.52,.02,.34,.08,.28,[.5,.4,.3])}
    if(k==='pelvis'){B(a?.2:-.2,0,.03,.08,.16,.12,D);if(a)B(-.19,.0,.09,.09,.09,.09,[.8,.8,.76])}}};
{const o=iwPose;iwPose=function(act,t,ph){if(act!=='attn'&&act!=='brief'&&act!=='folded'&&act!=='papers'&&act!=='thumbs'&&act!=='shifty'&&act!=='waiting'&&act!=='listen')return o.apply(this,arguments);
  const P=o.call(this,'still',t,ph),S=Math.sin,u=t+ph;P.dy=S(u*1.1)*.012;P.hy=.35*S(u*.31)+.2*S(u*.83+1);P.hp=.05*S(u*.5);
  if(act==='attn'){P.lean=-.03;P.sL=P.sR=-.42;P.eL=P.eR=.75;P.aL=P.aR=-.08;P.hy*=.6;P.sway=.012*S(u*.3);P.hL=P.hR=0;P.kL=P.kR=.03}
  else if(act==='brief'){const g=Math.max(0,S(u*.7));P.sL=.1;P.eL=.5;P.aL=.16;P.sR=.3+.3*g;P.eR=.9+.6*g;P.aR=.1+.2*g;P.hy=.25*S(u*.4);P.hp=.06*S(u*1.9);P.sway=.03*S(u*.45)}
  else if(act==='folded'){   /* hands in the coat's pockets, weight on one leg, watching the room */P.lean=-.06;P.sL=-.08;P.sR=-.05;P.eL=.62;P.eR=.58;P.aL=.05;P.aR=.06;P.hL=.14;P.kL=.3;P.sway=.06;P.hy=.35*S(u*.27)+.1;P.hp=.06;P.tw=.06}
  else if(act==='papers'){P.lean=.05;P.sL=.5+.03*S(u*1.7);P.sR=.48;P.eL=1.25;P.eR=1.2+.1*S(u*2.9);P.aL=P.aR=-.14;P.hp=.2+.06*S(u*.6);P.hy*=.4}
  else if(act==='thumbs'){P.lean=-.04;P.sL=P.sR=.12;P.aL=P.aR=.3;P.eL=P.eR=1.25;P.hR=.1;P.kR=.22;P.sway=-.05;P.hy=.3*S(u*.23)-.1}
  else if(act==='shifty'){const g=S(u*.9)>.6?1:0;P.lean=.08;P.sL=.2;P.sR=.25;P.eL=.95;P.eR=1;P.aL=P.aR=-.06;P.hy=.75*S(u*.6)*(.5+.5*S(u*.17));P.hp=.12;P.sway=.05*S(u*.5);P.hL=.06*S(u*.5);P.dy-=.02;P.tw=.1*S(u*.6)}
  else if(act==='waiting'){const c=(u*.09)%1,k=c<.06?c/.06:c<.2?1:c<.26?1-(c-.2)/.06:0;P.sway=.07*S(u*.35);P.hL=.07*S(u*.35);P.sL=.1+.7*k;P.eL=.5+1.2*k;P.aL=.1-.2*k;P.sR=.15;P.eR=.9;P.aR=.12;P.hy=(1-k)*.7*S(u*.45);P.hp=.25*k}
  else if(act==='listen'){   /* arms crossed, head a little to one side, a nod now and then (a hand to the chin would not sit right on this rig) */P.lean=-.04;P.sL=.5;P.sR=.45;P.eL=1.75;P.eR=1.85;P.aL=-.3;P.aR=-.34;P.hp=.06+.1*Math.max(0,S(u*1.3));P.hy=.15*S(u*.4)-.15;P.sway=.05;P.hR=.1;P.kR=.2}
  return P}}

// ---- (8 Dec 2026, a user's screenshot of a side lane in the Heights: past the plaza's corner you saw the open ground and
// the town far below, the floor was one flat sheet, a bare white column stood in front, the walls were plain.) Every open
// district now stands on a paved apron (nothing shows under or between its buildings), every corner left open between a
// plaza and the building behind it is closed with a built wall, the open floors are paved (joints, a kerb course, worn
// slabs, drain covers), the columns under the terraces carry a collar, a light band and way signs, and the building fronts
// along the streets get doors, shutters, pipes, lamps and signs in the owner's style. Draw only, but for the new walls,
// which block like any wall.
IW_SOL.cwnook=[1,.28];IW_SOLH.cwnook=5;try{Object.assign(IW_FLAT,{cwapron:1,cwpave:1,cwfront:1,cwpost:1})}catch(e){}
function cwGround(P){const RS=Object.values(P.rooms),sky=RS.filter(r=>r.sky);if(!sky.length)return;
  const FP=P.props.filter(p=>p.k==='facade'),FC=FP.map(p=>{const sw=Math.abs(Math.sin(p.yaw))>.7,hx=(sw?p.a.d:p.a.w)/2,hz=(sw?p.a.w:p.a.d)/2;return{x0:p.x-hx,x1:p.x+hx,z0:p.z-hz,z1:p.z+hz,y:p.y,h:p.a.h||10}}),BL=FC.concat(RS.filter(r=>r.ext));
  let X0=1e9,X1=-1e9,Z0=1e9,Z1=-1e9;for(const r of RS.concat(FC)){X0=Math.min(X0,r.x0);X1=Math.max(X1,r.x1);Z0=Math.min(Z0,r.z0);Z1=Math.max(Z1,r.z1)}
  const pave=(sky.find(r=>r.fcol)||{}).fcol||[.4,.4,.42],pits=RS.filter(r=>r.y<-.5),C=2,M=3,R=[];
  // the apron: rows of 2 m cells merged into strips, left out over the sunk rooms (the slips)
  for(let z=Z0-M;z<Z1+M;z+=C){let a=null;for(let x=X0-M;x<X1+M+C;x+=C){const ok=x<X1+M&&!pits.some(r=>x+C/2>r.x0-1.2&&x+C/2<r.x1+1.2&&z+C/2>r.z0-1.2&&z+C/2<r.z1+1.2);if(ok){if(a===null)a=x}else if(a!==null){R.push([(a+x)/2,z+C/2,x-a,C]);a=null}}}
  P.prop('cwapron',0,0,0,0,{R,fc:pave});
  // paving on the open floors that wear the district's own paving (the lawns keep theirs)
  for(const r of sky)if(r.fcol===pave&&!r.slab)P.prop('cwpave',(r.x0+r.x1)/2,(r.z0+r.z1)/2,r.y,0,{w:r.x1-r.x0,d:r.z1-r.z0,fc:pave,i:P.props.length});
  // the corners left open: along each side of an open floor, the stretches with neither floor nor building beyond but a
  // building standing a little further back
  for(const R0 of sky)for(const[ax,sd]of[['x',1],['x',-1],['z',1],['z',-1]]){const lo=ax==='x'?R0.z0:R0.x0,hi=ax==='x'?R0.z1:R0.x1,edge=ax==='x'?(sd>0?R0.x1:R0.x0):(sd>0?R0.z1:R0.z0),pt=(u,o)=>ax==='x'?[edge+sd*o,u]:[u,edge+sd*o];
    const inB=(q,m)=>BL.some(r=>Math.abs(r.y-R0.y)<.5&&q[0]>r.x0-m&&q[0]<r.x1+m&&q[1]>r.z0-m&&q[1]<r.z1+m),open=u=>{const q=pt(u,.75);return!RS.some(r=>r!==R0&&Math.abs(r.y-R0.y)<.6&&q[0]>r.x0-.45&&q[0]<r.x1+.45&&q[1]>r.z0-.45&&q[1]<r.z1+.45)&&!inB(q,.75)};
    let run=null;const runs=[];for(let u=lo+.25;u<hi+.5;u+=.5){if(u<hi&&open(u)){if(!run)run=[u-.25,u+.25,0,0];run[1]=u+.25;run[3]++;for(let o=1;o<=8;o+=.5)if(inB(pt(u,o),0)){run[2]++;break}}else if(run){runs.push(run);run=null}}
    for(const r of runs){let a=r[0],b=r[1];const w=b-a,m=(a+b)/2,c=pt(m,.3);if(w<.6||w>14||r[2]/r[3]<.7)continue;if(P.props.some(q=>(q.k==='alleyfill'||q.k==='cwnook')&&Math.hypot(q.x-c[0],q.z-c[1])<w/2+1))continue;
      if(inB(pt(a-.4,.75),.3))a-=.7;if(inB(pt(b+.4,.75),.3))b+=.7;const over=RS.find(q=>q.slab&&q.y>R0.y+2&&(()=>{const i=pt(m,-.6);return i[0]>q.x0&&i[0]<q.x1&&i[1]>q.z0&&i[1]<q.z1})()),h=over?over.y-R0.y-.03:6,c2=pt((a+b)/2,.3);
      P.prop('cwnook',c2[0],c2[1],R0.y,ax==='x'?(sd>0?-Math.PI/2:Math.PI/2):(sd>0?Math.PI:0),{w:b-a,h,i:P.props.length,sw:(b-a)/2,sd:.28});const so=P.sol[P.sol.length-1];if(so)so.h=h}}
  // the columns, and the fronts along the streets
  for(const p of P.props.slice())if(p.k==='pillar'&&!p.a.plain)P.prop('cwpost',p.x,p.z,p.y,0,{r:p.a.r||.5,h:p.a.h||6,i:P.props.length});
  const busy=P.props.filter(p=>!/^(facade|alleyfill|pillar|cw[a-z]+|tree|planter|bench|lamppost|fount|statue|shrine)$/.test(p.k)).map(p=>[p.x,p.z]).concat((P.st||[]).map(s=>[s.x,s.z]),(P.signs||[]).filter(s=>s.y<4.2).map(s=>[s.x,s.z]));
  for(const p of FP){const w=p.a.w,d=p.a.d,sx=Math.sin(p.yaw),cx=Math.cos(p.yaw),W=(u,o)=>[p.x+u*cx+(d/2+o)*sx,p.z-u*sx+(d/2+o)*cx],S=[];let gap=0,n=0;
    for(let u=-w/2+.5;u<w/2;u+=.5){let g=-1;for(let o=.1;o<=1.3;o+=.1){const q=W(u,o);if(lrFloorAt(P,q[0],q[1],p.y)){g=o-.05;break}}const q=W(u,1.4),free=g>=0&&!busy.some(b=>Math.hypot(b[0]-q[0],b[1]-q[1])<1.9)&&!P.doors.some(D=>Math.hypot((D.x===undefined?D.c:D.x)-q[0],(D.z===undefined?D.c:D.z)-q[1])<2.2);S.push(g<0?0:free?2:1);if(g>=0){gap+=g;n++}}
    if(n)P.prop('cwfront',p.x,p.z,p.y,p.yaw,{w,d,h:p.a.h||10,shop:p.a.shop,S,gap:Math.max(.08,Math.min(.6,gap/n)),i:P.props.length})}}
// (hooked once the whole game has loaded, so it runs after every later addition to the plan and sees their stalls and doors)
setTimeout(()=>{const D=CW_SITE.def,o=D.plan;D.plan=function(H){const P=o.apply(this,arguments);try{if(IW_ART.on&&!P.props.some(p=>p.k==='cwapron'))cwGround(P)}catch(e){lrErr(e)}return P}},0);
{const B0=GB.prototype.box0,K=X=>{const{f}=X;return(x,y,z,W,Hh,D,c,em)=>B0.call(f(x,y,z),W,Hh,D,c,em)},hsh=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
IW_ART.draw.cwapron=X=>{const{a,g}=X,bx=K(X),c=mixC(a.fc,[.16,.17,.19],.6);for(const r of a.R)bx(r[0],-.2,r[1],r[2]+.02,.3,r[3]+.02,c);g.T=null};
IW_ART.draw.cwpave=X=>{const{a,g,f,S0}=X,bx=K(X),w=a.w,d=a.d,fc=a.fc,J=scaleC(fc,.74),KB=mixC(fc,[.66,.66,.63],.5),T=1.8,nx=Math.max(1,Math.round(w/T)),nz=Math.max(1,Math.round(d/T)),tx=w/nx,tz=d/nz;
  // worn and relaid slabs, then the joints over them, the kerb course round the edge, drain covers
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const h=hsh(i+a.i,j*1.7);if(h<.2)bx(-w/2+(i+.5)*tx,.006,-d/2+(j+.5)*tz,tx,.008,tz,scaleC(fc,h<.07?.84:h<.14?1.12:.93))}
  for(let i=1;i<nx;i++)bx(-w/2+i*tx,.011,0,.035,.012,d-.5,J);for(let j=1;j<nz;j++)bx(0,.011,-d/2+j*tz,w-.5,.012,.035,J);
  for(const s of[-1,1]){bx(s*(w/2-.15),.014,0,.3,.02,d,KB);bx(0,.014,s*(d/2-.15),w-.6,.02,.3,KB);bx(s*(w/2-.31),.015,0,.03,.02,d-.6,J);bx(0,.015,s*(d/2-.31),w-.64,.02,.03,J)}
  for(let k=0;k<Math.max(2,Math.round(w*d/260));k++){const x=(hsh(k+a.i,3)-.5)*(w-4),z=(hsh(k+a.i,7)-.5)*(d-4),gx=-w/2+(Math.floor((x+w/2)/tx)+.5)*tx,gz=-d/2+(Math.floor((z+d/2)/tz)+.5)*tz;
    if(k%2){bx(gx,.016,gz,.7,.02,.5,[.13,.14,.15]);for(let q=-2;q<=2;q++)bx(gx+q*.13,.018,gz,.05,.02,.4,[.03,.03,.04])}else{f(gx,.016,gz).cyl(.38,.38,.02,10,[.2,.21,.22]);f(gx,.02,gz).cyl(.3,.3,.02,10,[.15,.16,.17]);bx(gx,.024,gz,.42,.02,.05,[.09,.09,.1])}}
  g.T=null};
// a built wall across a corner between a plaza and the building behind (local +z faces the plaza)
IW_ART.draw.cwnook=X=>{const{a,g,f,S0,v,GL}=X,bx=K(X),w=a.w,h=a.h,MT=S0.metal,DK=S0.dark,ACC=S0.acc,lit=IW_ART.lit(S0),wall=v(mixC(S0.wall,S0.trim,.3),.04),L=S0.lightC||[1,.92,.76],k=S0.key;
  bx(0,h/2,-.1,w,h,.36,wall);bx(0,.3,.1,w,.6,.1,scaleC(S0.trim,.8));bx(0,h-.14,.1,w,.28,.1,S0.trim);for(let x=-w/2+1.5;x<w/2-.6;x+=1.5)bx(x,h/2,.085,.04,h-.9,.02,scaleC(wall,.8));for(let y=2.9;y<h-.6;y+=2.3)bx(0,y,.085,w,.04,.02,scaleC(wall,.8));
  const dx=Math.min(w/2-1,Math.max(-w/2+1,-w*.16));
  if(w>2.2){f(dx,1.13,.1).cbox(1.16,2.26,.12,MT,0,.03);f(dx,1.08,.15).cbox(.94,2.06,.05,scaleC(S0.trim,.62),0,.01);bx(dx,1.5,.18,.5,.3,.02,[.1,.14,.18],.15);bx(dx+.33,1.05,.185,.05,.18,.03,DK);bx(dx,2.4,.14,.96,.09,.05,lit,.9);bx(dx,.05,.36,1.4,.1,.5,DK);bx(dx+.76,1.4,.12,.12,.2,.03,[.35,1,.6],.9);
    bx(dx,2.95,.2,1.5,.07,.4,k==='varkesh'?DK:scaleC(ACC,.85),k==='halcyon'?.15:0);GL(dx,2.2,1.2,L,.5,5)}
  // pipes with brackets, a vent box, a meter cupboard, a sign plate, a wall lamp
  if(w>3.4){const px=w/2-.5;for(const q of[0,.22]){f(px-q,h/2,.2).cyl(.06,.06,h-.5,6,q?[.6,.32,.22]:v(MT));for(let y=1;y<h-.4;y+=1.7)bx(px-q,y,.14,.16,.05,.14,DK)}
    f(px-1.1,2.7,.24).cbox(.7,.6,.3,v(MT),0,.04);for(let j=0;j<4;j++)bx(px-1.1,2.52+j*.12,.4,.56,.05,.02,DK);f(px-1.15,1.05,.19).cbox(.6,.9,.2,scaleC(MT,.8),0,.03);bx(px-1.15,1.3,.3,.3,.12,.02,[.9,.7,.1],.2)}
  if(w>4.2&&h>3.6){const x=dx+1.7;bx(x,3.5,.14,1.5,.42,.05,DK);bx(x,3.5,.17,1.36,.3,.02,scaleC(ACC,.9),.5);bx(x-1.0,3.2,.22,.1,.1,.3,DK);bx(x-1.0,3.12,.34,.2,.06,.2,L,1)}
  if(S0.plants&&w>3){f(-w/2+.75,.3,.42).cbox(1,.6,.44,scaleC(S0.trim,.9),0,.04);for(let j=0;j<3;j++)f(-w/2+.45+j*.3,.74+.06*(j%2),.42).sphere(.2,5,4,[.16,.42+.06*j,.2])}else if(w>3){f(-w/2+.7,.4,.42).cbox(.8,.8,.42,v([.42,.33,.2],.1),0,.04)}
  g.T=null};
IW_SOL.cwnook=[1,.28];
// a column's dressing: a scuffed collar, a light band, two way signs high up
IW_ART.draw.cwpost=X=>{const{a,g,f,S0,GL}=X,bx=K(X),r=a.r,h=a.h,n=S0.arches||S0.curves?12:4,L=S0.lightC||[1,.92,.76],DK=S0.dark;
  f(0,.95,0).cyl(r+.05,r+.05,.7,n,mixC(S0.metal,DK,.45));f(0,1.33,0).cyl(r+.065,r+.065,.06,n,S0.acc,.25);f(0,.58,0).cyl(r+.065,r+.065,.06,n,DK);
  if(h>3.4){const yb=h-1.25;f(0,yb,0).cyl(r+.04,r+.04,.12,n,L,1);f(0,yb+.11,0).cyl(r+.08,r+.06,.1,n,DK);f(0,yb-.11,0).cyl(r+.06,r+.08,.1,n,DK);GL(0,yb-.4,0,L,.45,5.5);
    const y=Math.min(yb-.5,2.95);for(let j=0;j<4;j++){const an=j*Math.PI/2+(a.i%2)*.4,q=qAxis(0,1,0,an,q0()),c=Math.cos(an),sn=Math.sin(an),R=r+.4,yy=y-(j%2)*.3;f(R*c,yy,-R*sn,q).box(.72,.2,.05,DK);f(R*c,yy+.05,-R*sn,q).box(.6,.04,.06,j%2?S0.acc:L,.8);f(R*c,yy-.04,-R*sn,q).box(.4,.03,.06,[.85,.86,.84],.3)}}
  g.T=null};
// a building front's street furniture, in the strip between the wall and the paving (never on the walked floor)
IW_ART.draw.cwfront=X=>{const{a,g,f,S0,v,GL}=X,bx=K(X),w=a.w,z0=a.d/2,gp=a.gap,MT=S0.metal,DK=S0.dark,ACC=S0.acc,lit=IW_ART.lit(S0),L=S0.lightC||[1,.92,.76],k=S0.key,S=a.S,kerb=mixC(S0.floor,[.62,.62,.6],.55),pr=Math.min(.42,gp+.02);
  const at=u=>S[Math.max(0,Math.min(S.length-1,Math.round((u+w/2-.5)/.5)))]||0;
  // the kerb strip along every stretch that meets a floor
  {let s=null;for(let i=0;i<=S.length;i++){const on=i<S.length&&S[i];if(on){if(s===null)s=i}else if(s!==null){const u0=-w/2+.5+s*.5-.25,u1=-w/2+.5+(i-1)*.5+.25;bx((u0+u1)/2,.07,z0+gp/2,u1-u0,.14,gp+.04,kerb);bx((u0+u1)/2,.145,z0+gp-.03,u1-u0,.012,.05,scaleC(kerb,.7));s=null}}}
  const shopU=a.shop?w*.3:0;let n=0;
  for(let u=-w/2+2.2;u<w/2-1.6;u+=4.6,n++){if(at(u)<2||at(u-1)<1||at(u+1)<1)continue;const kind=(n+a.i)%5,inShop=Math.abs(u)<shopU-.8;
    if(inShop){// the shop band: mullions, and now and then a shop door with a lit bar and a hanging sign under the canopy
      for(const q of[-1.5,0,1.5])bx(u+q,1.5,z0+.07,.07,2.4,.05,MT);bx(u,.34,z0+.07,4.4,.08,.05,MT);
      if(n%2){f(u,1.1,z0+.09).cbox(1.1,2.2,.08,scaleC(MT,.9),0,.02);bx(u,1.2,z0+.14,.84,1.7,.02,[.25,.38,.48],.3);bx(u+.3,1.1,z0+.16,.04,.3,.03,L,.4);bx(u,2.32,z0+.13,.9,.1,.04,lit,.9)}
      else{bx(u,.62,z0+.1,1.6,.5,.12,scaleC(S0.trim,.8));for(const q of[-.5,0,.5])bx(u+q,1+.12*Math.abs(q),z0+.1,.26,.3,.1,v([.6,.5,.34],.2))}
      bx(u+1.9,2.72,z0+.36,.05,.3,.05,DK);bx(u+1.9,2.42,z0+.36,.6,.36,.05,DK);bx(u+1.9,2.42,z0+.36,.48,.2,.06,n%2?ACC:L,.7);continue}
    if(kind===0||kind===3){// a service door: frame, leaf, lit bar, keypad, a step, a small canopy
      f(u,1.13,z0+.05).cbox(1.16,2.26,.12,MT,0,.03);f(u,1.08,z0+.1).cbox(.94,2.06,.05,scaleC(S0.trim,.62),0,.01);bx(u,1.55,z0+.13,.46,.28,.02,[.1,.14,.18],.15);bx(u+.33,1.05,z0+.135,.05,.18,.03,DK);bx(u,2.4,z0+.09,.96,.09,.05,lit,.9);bx(u,.17,z0+pr/2,1.3,.06,pr,DK);bx(u+.76,1.4,z0+.07,.12,.2,.03,[.35,1,.6],.9);
      bx(u,2.85,z0+pr/2,1.5,.07,pr,k==='varkesh'?DK:scaleC(ACC,.85));GL(u,2.2,z0+1.1,L,.4,4.5)}
    else if(kind===1){// a shuttered window with a sill and, for those who keep plants, a box of them; elsewhere a grille
      f(u,1.75,z0+.04).cbox(1.7,1.3,.1,MT,0,.03);bx(u,1.75,z0+.09,1.5,1.1,.02,[.2,.3,.4],.3);for(let j=0;j<4;j++)bx(u,1.36+j*.26,z0+.11,1.5,.05,.03,scaleC(MT,.8));bx(u,1.06,z0+.1,1.8,.07,.2,S0.trim);
      if(S0.plants){bx(u,.98,z0+.16,1.4,.2,.2,scaleC(S0.trim,.8));for(let j=0;j<4;j++)f(u-.5+j*.33,1.14,z0+.16).sphere(.14,5,4,[.16,.4+.06*(j%2),.2])}else for(const q of[-.5,0,.5])bx(u+q,1.75,z0+.12,.04,1.1,.03,DK);
      if(k==='halcyon'||k==='freeport'){bx(u,2.56,z0+pr/2,1.9,.05,pr,scaleC(ACC,.85));bx(u,2.5,z0+pr,1.9,.14,.03,scaleC(ACC,.7))}}
    else if(kind===2){// service gear: two risers with brackets, a vent box, a meter cupboard with a hazard tag, a bin
      for(const q of[0,.22]){f(u+.9-q,2.6,z0+.1).cyl(.06,.06,5,6,q?[.6,.32,.22]:v(MT));for(let y=.8;y<5;y+=1.6)bx(u+.9-q,y,z0+.05,.16,.05,.1,DK)}
      f(u-.3,2.75,z0+.14).cbox(.7,.6,.28,v(MT),0,.04);for(let j=0;j<4;j++)bx(u-.3,2.57+j*.12,z0+.29,.56,.05,.02,DK);f(u-.4,1.1,z0+.1).cbox(.6,.9,.2,scaleC(MT,.8),0,.03);bx(u-.4,1.36,z0+.21,.3,.12,.02,[.9,.7,.1],.2);
      if(gp>.3){f(u-1.3,.64,z0+gp/2+.02).cyl(Math.min(.2,gp/2-.03),Math.min(.18,gp/2-.04),1,8,v([.26,.33,.31],.08));f(u-1.3,1.16,z0+gp/2+.02).cyl(Math.min(.22,gp/2-.02),Math.min(.22,gp/2-.02),.05,8,DK)}}
    else{// a wall lamp over a sign plate, a cable run
      bx(u,2.9,z0+.15,.1,.1,.3,DK);bx(u,2.82,z0+.3,.26,.06,.2,L,1);GL(u,2.3,z0+1,L,.45,5);bx(u,1.9,z0+.04,1.2,.5,.04,DK);bx(u,1.9,z0+.065,1.06,.36,.02,scaleC(ACC,.85),.4);bx(u,1.9,z0+.08,.8,.05,.02,[.95,.95,.9],.6);bx(u-1.2,3.3,z0+.03,2.6,.04,.04,[.06,.06,.07])}}
  g.T=null}}
