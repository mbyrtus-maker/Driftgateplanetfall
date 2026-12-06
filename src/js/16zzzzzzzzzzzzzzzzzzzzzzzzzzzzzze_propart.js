//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzze_propart.js
// ============================================================ prop art pass: SAMPLE (5 Dec 2026)
// The user: "The quality of people has improved but the scenery, terminals, chairs, robots haven't been upgraded to match;
// please make a matching aesthetic." This is the sample for review, behind one switch (IW_ART.on, off in play until the
// user has seen it): every box of every prop gets chamfered edges; terminals, tables and stools, the security robot, the
// combat drone and the ambient drones and floor robots are reshaped. Collision is unchanged (the shapes keep their footprints).
// Original designs; the user's drone references were for qualities only (white shells, dark joints, ducted rotors with lit
// rings, light bars, walkers and crawlers).
const IW_ART={on:false,sheet:false,bevel:.03,draw:{}};
// a box with every edge and corner cut back by b: 6 faces, 12 edge strips, 8 corners
GB.prototype.cbox=function(w,h,d,col,em,b){const m=Math.min(w,h,d);if(b===undefined)b=Math.min(IW_ART.bevel,m*.22);if(m<.05||b<.004)return this.box(w,h,d,col,em);const x=w/2,y=h/2,z=d/2,c=[0,0,0],e=scaleC(col,.86);
  for(const s of[-1,1]){this.quad([s*x,-y+b,-z+b],[s*x,y-b,-z+b],[s*x,y-b,z-b],[s*x,-y+b,z-b],col,em,c);this.quad([-x+b,s*y,-z+b],[x-b,s*y,-z+b],[x-b,s*y,z-b],[-x+b,s*y,z-b],col,em,c);this.quad([-x+b,-y+b,s*z],[x-b,-y+b,s*z],[x-b,y-b,s*z],[-x+b,y-b,s*z],col,em,c)}
  for(const sx of[-1,1])for(const sy of[-1,1]){this.quad([sx*x,sy*(y-b),-z+b],[sx*x,sy*(y-b),z-b],[sx*(x-b),sy*y,z-b],[sx*(x-b),sy*y,-z+b],e,em,c)}
  for(const sx of[-1,1])for(const sz of[-1,1]){this.quad([sx*x,-y+b,sz*(z-b)],[sx*x,y-b,sz*(z-b)],[sx*(x-b),y-b,sz*z],[sx*(x-b),-y+b,sz*z],e,em,c)}
  for(const sy of[-1,1])for(const sz of[-1,1]){this.quad([-x+b,sy*y,sz*(z-b)],[x-b,sy*y,sz*(z-b)],[x-b,sy*(y-b),sz*z],[-x+b,sy*(y-b),sz*z],e,em,c)}
  for(const sx of[-1,1])for(const sy of[-1,1])for(const sz of[-1,1])this.tri([sx*x,sy*(y-b),sz*(z-b)],[sx*(x-b),sy*y,sz*(z-b)],[sx*(x-b),sy*(y-b),sz*z],e,em,c);return this};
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
// ---- the long mess table: a chamfered top on two shaped trestles, benches either side
IW_ART.draw.longtable=X=>{const{f,a,S0,v,g}=X,MT=S0.metal,WD=S0.wood,L=(a&&a.len)||4;f(0,.76,0).cbox(L,.07,.9,WD);f(0,.71,0).cbox(L-.3,.04,.7,scaleC(WD,.7));for(const s of[-1,1]){f(s*(L/2-.5),.38,0).cbox(.1,.66,.6,MT);f(s*(L/2-.5),.04,0).cbox(.16,.08,.84,[.1,.1,.12]);f(s*(L/2-.5),.5,0).cbox(.12,.06,.74,scaleC(MT,.7))}f(0,.3,0).cbox(L-1,.05,.06,MT);g.T=null};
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
    for(const sx of[-1,1])for(const sz of[-1,1]){const x=sx*.27,z=sz*.2;g.set(sx*.14,.01,sz*.12,cvRy(Math.atan2(sx,sz*.7))).cbox(.05,.03,.2,DK,0,.01);g.set(x,.03,z).torus(.125,.022,10,4,SH);g.set(x,.012,z).torus(.118,.008,10,3,C,1);g.set(x,.03,z).cyl(.025,.025,.05,6,DK)}}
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
