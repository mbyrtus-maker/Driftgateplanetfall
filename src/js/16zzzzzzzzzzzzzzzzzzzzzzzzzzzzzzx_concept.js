//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzx_concept.js
// ============================================================ CONCEPT ROOMS (graphics, 7 Dec 2026): a maker's corporate office and the powers' throne rooms
// The user asked to see them; assassinations are a later build step. These are rooms to look at and to build that step on,
// NOT part of normal play: nothing in the dock, the map or a station leads here. They open only from the playtest menu
// (?playtest=1: "Concept" entries) or by cnEnter(kind) from the console, while docked at a station.
//   kinds: 'ceo' (a maker's top-floor office), 'varkesh', 'halcyon', 'ostrova' (the three powers' throne rooms), 'unbound' (a warlord's hall).
// For the later logic, each plan carries P.cn = {kind, target:{x,z,y,room,n} (the ruler or the CEO: n is the plan's person),
// guards:[persons], posts:[[x,z]] (where guards stand), entry:[x,z] (the door into the hall), cover:[[x,z,hw,hd]] (what is
// solid enough to hide behind), room (the hall's id)}. Every standing piece is a prop with a solid (the interiors' rule).
// The designs are this game's own. CNR: sizes in one place.
const CNR={hall:{hw:9,len:32,h:9},office:{hw:10,len:20,h:5.6},ante:{hw:5,len:8}};
Object.assign(IW_SOL,{throne:[1.9,1.5],brazier:[.45,.45],trophy:[.9,.3],execdesk:[1.9,.75],lowtable:[.75,.45],guardpost:[.4,.4],lootpile:[1.1,.8]});Object.assign(IW_SOLH,{throne:3,brazier:1.3,trophy:2.4,execdesk:.85,lowtable:.45,guardpost:1.1,lootpile:1});
IW_ART.draw.throne=X=>{const B0=GB.prototype.box0,{f,g,S0,a}=X,k=a.k,MT=S0.metal,D=[.07,.075,.09],A=S0.acc,lit=IW_ART.lit(S0),bx=(x,y,z,w,h,d,c,em,q)=>{B0.call(f(x,y,z,q),w,h,d,c,em)},rx=cvRx(Math.PI/2);
  if(k==='varkesh'){   // plate and fire: a stepped dais of armour, a seat between two buttresses, a toothed half-wheel behind it lit from within
    bx(0,.12,0,3.8,.24,3,scaleC(MT,.5));bx(0,.33,-.15,3,.18,2.4,scaleC(MT,.62));for(let i=0;i<9;i++)bx(-1.6+i*.4,.25,1.46,.22,.02,.08,i%2?D:[.95,.72,.1],i%2?0:.4);
    bx(0,.72,-.2,1.1,.6,1,scaleC(MT,.8));bx(0,1.06,-.12,.9,.1,.8,[.17,.13,.11]);bx(0,1.9,-.7,1.2,2.2,.24,scaleC(MT,.7));bx(0,1.9,-.56,.7,1.7,.06,[.17,.13,.11]);for(const s of[-1,1]){bx(s*.72,1,-.2,.3,1.2,1.1,scaleC(MT,.6));bx(s*.72,1.64,-.1,.34,.1,.9,D);bx(s*1.25,1.3,-.8,.5,2.6,.5,scaleC(MT,.5),0,qAxis(0,0,1,-s*.12,q0()));bx(s*1.25,2.7,-.8,.3,.3,.3,[1,.5,.2],1)}
    for(let i=0;i<=10;i++){const an=Math.PI*i/10,cx=Math.cos(an)*1.9,cy=3+Math.sin(an)*1.9;bx(cx,cy,-1,.5,.5,.22,scaleC(MT,.55),0,qAxis(0,0,1,an,q0()));if(i%2)bx(cx*.82,3+Math.sin(an)*1.56,-.95,.16,.16,.1,[1,.5,.2],1)}
    f(0,3,-1.02,rx).torus(1.2,.12,16,4,D);f(0,3,-.98,rx).cyl(.5,.5,.1,8,[1,.45,.15],.9);bx(0,3.9,-.86,.4,1,.1,scaleC(A,.8),.15)}
  else if(k==='halcyon'){   // light and water: a round dais, a slim seat like a shell, three rings standing behind it, one within another
    f(0,.1,0).cyl(1.9,2,.2,24,[.82,.85,.88]);f(0,.26,0).cyl(1.5,1.6,.12,24,[.9,.92,.94]);f(0,.33,0).torus(1.5,.03,24,3,lit,.9);
    f(0,.62,-.1).cyl(.5,.3,.5,12,[.86,.89,.91]);bx(0,.92,-.05,.9,.1,.8,[.2,.5,.52]);bx(0,1.7,-.5,.86,1.6,.12,[.9,.92,.94],0,cvRx(-.1));bx(0,1.7,-.43,.5,1.2,.04,[.2,.5,.52],0,cvRx(-.1));for(const s of[-1,1])bx(s*.52,1.12,-.1,.1,.08,.7,[.86,.89,.91]);
    for(let i=0;i<3;i++){f(0,2.5,-1-.14*i,rx).torus(1.2+i*.5,.05,36,4,i===1?lit:[.9,.92,.94],i===1?.9:0)}for(const s of[-1,1]){bx(s*1.5,1.6,-1.1,.05,2.8,.5,[.6,.85,.9],.15);f(s*1.5,3.1,-1.1).sphere(.12,5,8,lit,1)}}
  else if(k==='ostrova'){   // vault and crystal: a stepped plinth, a high faceted back that narrows to a spire, a cluster of crystals at its head, brass
    const BR=[.62,.48,.22],V=[.24,.22,.34];bx(0,.1,0,3.6,.2,2.8,[.14,.13,.2]);bx(0,.28,-.1,2.9,.16,2.3,V);bx(0,.4,-.2,2.2,.1,1.8,[.14,.13,.2]);for(const s of[-1,1])bx(s*1.42,.3,1.1,.06,.2,.06,BR);
    bx(0,.75,-.25,1,.6,.9,V);bx(0,1.08,-.2,.84,.08,.74,[.4,.2,.5]);for(const s of[-1,1]){bx(s*.56,1.2,-.25,.14,.9,.9,[.14,.13,.2]);f(s*.56,1.8,.1).cyl(.07,0,.3,4,[.7,.5,1],.7)}
    f(0,2.6,-.75).cyl(.2,.7,3.6,4,V);f(0,4.9,-.75).cyl(0,.2,1,4,BR);bx(0,2,-.6,.5,1.6,.06,[.4,.2,.5]);for(let i=0;i<7;i++){const an=i/7*TAU,r=.35+(i%3)*.12;f(Math.cos(an)*r,4.2+(i%2)*.3,-.75+Math.sin(an)*r*.5,qMul(cvRy(an),qAxis(0,0,1,.5,q0()),q0())).cyl(.07,0,.6+(i%3)*.2,5,[.7,.5,1],.85)}
    for(const s of[-1,1])for(let i=0;i<4;i++)bx(s*(.9+i*.22),1.3+i*.5,-.9,.04,2.4-i*.5,.04,BR)}
  else{   // a warlord's seat: a fighter's ejection seat bolted to a stack of hull plate, an engine cowl behind it, trophies of other people's paint
    const P1=[.42,.24,.15],P2=[.3,.36,.34],P3=[.5,.47,.38];bx(0,.14,0,3.4,.28,2.6,P3,0,cvRy(.04));bx(.1,.4,-.1,2.6,.24,2,P1,0,cvRy(-.06));bx(-.1,.6,-.2,1.9,.16,1.5,P2,0,cvRy(.05));
    bx(0,.95,-.2,.8,.5,.8,[.2,.2,.22]);bx(0,1.24,-.15,.7,.1,.66,[.36,.21,.13]);bx(0,1.9,-.55,.74,1.3,.16,[.2,.2,.22],0,cvRx(-.12));bx(0,2.62,-.66,.5,.26,.2,[.36,.21,.13]);for(const s of[-1,1]){bx(s*.44,1.4,-.2,.08,.3,.6,[.5,.5,.52]);bx(s*.3,2.2,-.48,.06,1,.04,[.9,.72,.1],.2)}
    f(0,2.6,-1.2,rx).cyl(1.3,1.5,.7,10,P2);f(0,2.6,-.9,rx).torus(1.3,.1,10,4,[.2,.2,.22]);f(0,2.6,-1.1,rx).cyl(.5,.5,.5,8,[.1,.1,.1]);for(let i=0;i<6;i++){const an=i/6*TAU;bx(Math.cos(an)*.9,2.6+Math.sin(an)*.9,-.92,.08,.7,.04,[.5,.5,.52],0,qAxis(0,0,1,an,q0()))}
    for(const[s,c]of[[-1,[.9,.92,.94]],[1,[.82,.36,.12]]]){bx(s*1.5,1.5,-.9,.9,1.3,.06,c,0,qAxis(0,0,1,s*.15,q0()));bx(s*1.5,1.5,-.86,.5,.1,.02,[.07,.07,.07],0,qAxis(0,0,1,s*.15+.78,q0()))}bx(-1.2,.75,.7,.5,.5,.5,P1,0,cvRy(.4));bx(1.3,.7,.6,.3,.9,.3,[.5,.5,.52])}
  g.T=null};
// a hall's column in its power's own make (the stock pillar of these two styles is a scaffold tower)
IW_SOL.column=[.6,.6];IW_SOLH.column=9;
IW_ART.draw.column=X=>{const B0=GB.prototype.box0,{f,g,a,S0}=X,h=a.h||9,i=a.i|0,MT=S0.metal,D=[.07,.075,.09],bx=(x,y,z,w,hh,d,c,em,q)=>{B0.call(f(x,y,z,q),w,hh,d,c,em)};
  if(a.k==='varkesh'){   // heavy riveted plate: a splayed foot, an eight-sided shaft in three courses, lit bands between them, a corbelled head
    f(0,.3,0).cyl(.7,.95,.6,8,scaleC(MT,.5));f(0,.66,0).cyl(.74,.7,.12,8,D);const n=3,ch=(h-2)/n;for(let c=0;c<n;c++){const y=.72+ch*(c+.5);f(0,y,0).cyl(.56,.6,ch-.16,8,scaleC(MT,.62+.06*(c%2)));f(0,.72+ch*(c+1)-.04,0).cyl(.62,.62,.1,8,D);f(0,.72+ch*(c+1)-.04,0).cyl(.635,.635,.035,8,[1,.5,.2],1);
      for(let r=0;r<8;r++){const an=(r+.5)/8*TAU;for(const yy of[y-ch/2+.2,y+ch/2-.3])bx(Math.cos(an)*.585,yy,Math.sin(an)*.585,.05,.05,.05,[.4,.4,.42])}}
    f(0,h-.9,0).cyl(.95,.6,.6,8,scaleC(MT,.5));f(0,h-.3,0).cyl(1,1,.6,8,scaleC(MT,.45));for(let r=0;r<4;r++){const an=r/4*TAU+.39;bx(Math.cos(an)*.62,1.5,Math.sin(an)*.62,.1,.5,.3,[.95,.72,.1],.3,cvRy(-an))}}
  else{   // a pylon of welded hull beams: three mismatched beams leaning together, gusset plates, a collar, chains hanging from the head
    const C=[[.42,.24,.15],[.3,.36,.34],[.5,.47,.38]];for(let b=0;b<3;b++){const an=b/3*TAU+i,r=.3;bx(Math.cos(an)*r,h/2,Math.sin(an)*r,.34,h,.26,C[(b+i)%3],0,qMul(cvRy(-an),qAxis(0,0,1,(b-1)*.03,q0()),q0()))}
    for(const y of[.5,2.6,h*.55,h-1.2])bx(0,y,0,1,.3,1,[.2,.2,.22],0,cvRy(y+i));bx(0,.12,0,1.5,.24,1.5,[.25,.22,.2],0,cvRy(.3+i));bx(.1,1.4,.44,.5,.7,.05,[.5,.5,.52],0,cvRy(.2));bx(-.4,3.4,.1,.05,.6,.5,[.82,.36,.12]);
    for(let c=0;c<3;c++){const an=c*2.1+i,l=1.6+((c+i)%3)*.9;for(let j=0;j<Math.round(l/.16);j++)bx(Math.cos(an)*.75,h-1.3-j*.16,Math.sin(an)*.75,j%2?.07:.03,.13,j%2?.03:.07,[.3,.3,.32]);bx(Math.cos(an)*.75,h-1.4-l,Math.sin(an)*.75,.16,.2,.16,[.36,.21,.13])}
    bx(0,h-.4,0,1.5,.3,.4,[.2,.2,.22],0,cvRy(i));bx(0,h-.4,0,.4,.3,1.5,[.2,.2,.22],0,cvRy(i))}g.T=null};
IW_ART.draw.brazier=X=>{const{f,a,S0}=X,k=a.k,D=[.1,.1,.11];if(k==='halcyon'){f(0,.5,0).cyl(.12,.3,1,10,[.86,.89,.91]);f(0,1.06,0).cyl(.36,.14,.12,12,[.9,.92,.94]);f(0,1.2,0).sphere(.2,5,8,[.5,1,.95],1)}
  else if(k==='ostrova'){f(0,.45,0).cyl(.1,.3,.9,6,[.62,.48,.22]);for(let i=0;i<4;i++)f(Math.cos(i*1.6)*.12,1.2+i*.08,Math.sin(i*1.6)*.12,qAxis(0,0,1,(i-1.5)*.25,q0())).cyl(.08,0,.6,5,[.7,.5,1],.9)}
  else{f(0,.4,0).cyl(k==='unbound'?.36:.2,k==='unbound'?.34:.38,.8,k==='unbound'?10:6,k==='unbound'?[.3,.2,.14]:D);f(0,.86,0).cyl(.44,.3,.14,8,D);f(0,1,0).cyl(.3,.34,.1,8,[1,.45,.12],1);X.P.cnFire=(X.P.cnFire||[]).concat([[X.wx(0,0),(X.p.y||0)+1.05,X.wz(0,0)]])}X.g.T=null};
IW_ART.draw.trophy=X=>{const B0=GB.prototype.box0,{f,a,S0}=X,k=a.k,i=a.i|0,D=[.1,.1,.11];B0.call(f(0,.06,0),1.7,.12,.5,D);
  if(k==='varkesh'){B0.call(f(0,1.2,0),.1,2.2,.1,scaleC(S0.metal,.6));B0.call(f(0,1.6,.06),1.4,1.1,.06,[[.9,.92,.94],[.2,.19,.28],[.42,.3,.2]][i%3],0,qAxis(0,0,1,(i%2?.1:-.1),q0()));B0.call(f(0,1.6,.1),1,.08,.02,[.07,.07,.07],0,qAxis(0,0,1,.6,q0()));B0.call(f(0,2.3,0),1.6,.08,.14,scaleC(S0.metal,.5))}
  else if(k==='halcyon'){f(0,.5,0).cyl(.3,.34,.8,12,[.86,.89,.91]);f(0,1.5,0,qAxis(1,0,0,.4+i,q0())).torus(.4,.03,20,3,[.5,1,.95],.9);f(0,1.5,0).sphere(.16,5,8,[[.3,.6,.9],[.9,.7,.4],[.6,.9,.6]][i%3],.5)}
  else if(k==='ostrova'){B0.call(f(0,1.1,-.1),1.6,2,.3,[.14,.13,.2]);for(let r=0;r<4;r++)for(let c=0;c<6;c++)B0.call(f(-.62+c*.25,.4+r*.48,.06),.2,.38,.06,[[.4,.18,.16],[.2,.25,.4],[.5,.42,.2],[.2,.34,.26]][(r*5+c+i)%4]);f(0,2.25,-.1).cyl(.08,0,.4,4,[.7,.5,1],.8)}
  else{B0.call(f(0,1.1,0),.08,2,.08,[.5,.5,.52]);B0.call(f(0,1.5,.05),1.3,1,.05,[[.9,.92,.94],[.82,.36,.12],[.2,.19,.28],[.5,.54,.6]][i%4],0,qAxis(0,0,1,(i%2?.2:-.15),q0()));for(let j=0;j<3;j++)B0.call(f(-.4+j*.4,.9,.06),.03,.5+j*.1,.03,[.2,.2,.22])}X.g.T=null};
IW_ART.draw.execdesk=X=>{const B0=GB.prototype.box0,{f,S0,a}=X,C=a.c||S0.acc,W1=[.09,.09,.1];B0.call(f(0,.8,0),3.8,.07,1.5,[.12,.12,.13]);B0.call(f(0,.84,0),3.6,.012,1.3,[.05,.08,.1],.15);B0.call(f(0,.4,.6),3.4,.72,.1,W1);for(const s of[-1,1])B0.call(f(s*1.7,.4,0),.14,.76,1.3,W1);B0.call(f(0,.66,.66),3,.03,.02,C,.9);
  B0.call(f(-.9,1.1,-.2,cvRy(.3)),.9,.5,.04,[.07,.075,.09]);B0.call(f(-.9,1.1,-.22,cvRy(.3)),.8,.42,.012,[.1,.3,.4],.6);B0.call(f(.8,.87,.1),.5,.02,.36,[.86,.84,.78]);f(1.4,.95,-.2).cyl(.06,.08,.2,8,C,.3);X.g.T=null};
IW_ART.draw.lowtable=X=>{const B0=GB.prototype.box0,{f,S0}=X;B0.call(f(0,.4,0),1.5,.05,.9,[.12,.12,.13]);for(const sx of[-1,1])for(const sz of[-1,1])B0.call(f(sx*.65,.2,sz*.36),.05,.4,.05,S0.metal);f(.3,.48,0).cyl(.08,.1,.12,8,S0.acc,.2);B0.call(f(-.3,.44,.1),.4,.02,.28,[.86,.84,.78]);X.g.T=null};
IW_ART.draw.guardpost=X=>{const B0=GB.prototype.box0,{f,S0}=X;f(0,.02,0).cyl(.8,.8,.03,12,scaleC(S0.acc,.5));f(0,.035,0).torus(.8,.03,16,3,IW_ART.lit(S0),.8);B0.call(f(.3,.55,-.3),.12,1.1,.12,[.07,.075,.09]);B0.call(f(.3,1.14,-.3,cvRx(-.5)),.26,.03,.2,[.1,.3,.4],.6);X.g.T=null};
IW_ART.draw.lootpile=X=>{const{f}=X,C=[[.42,.33,.2],[.24,.33,.3],[.45,.24,.16],[.36,.36,.38]];IW_ART.crate(X,-.5,0,0,1,.8,1,C[0],0);IW_ART.crate(X,.55,0,.15,.9,.6,.9,C[1],1);IW_ART.crate(X,0,.8,-.1,.7,.5,.7,C[2],2);f(.9,.3,-.5).cyl(.28,.28,.6,8,[.3,.36,.34]);X.g.T=null};
function cnPlan(H){const k=H.cn||'varkesh',ceo=k==='ceo',own=ceo?'player':k==='unbound'?'pirate':k,S0=iwStyle(own,ceo?1:0,'me'),P=iwPlan(S0,prHash('cn'+k)%997),C=ceo?CNR.office:CNR.hall,A=CNR.ante,HP=Math.PI/2;
  let mk=null;if(ceo)try{const id=H.cnM&&MAKERS[H.cnM]?H.cnM:Object.keys(MAKERS)[0];mk={id,name:MAKERS[id].name,col:hexRGB(MAKERS[id].col||'#f0b24a')}}catch(e){mk={name:'The maker',col:[.94,.7,.3]}}
  const nmA=ceo?'Executive lobby':'Antechamber',nmH=ceo?`${mk.name} · the chair's office`:k==='unbound'?'The warlord\'s hall':`${FACTIONS[k]?FACTIONS[k].short:k} · the throne room`;P.names={ante:nmA,hall:nmH};
  const Ra=P.room('ante',nmA,-A.hw,A.hw,-A.len,0,0,3.6,{cell:2});Ra.use='lobby';const z1=-A.len-.4,z0=z1-C.len,Rh=P.room('hall',nmH,-C.hw,C.hw,z0,z1,0,C.h,Object.assign({cell:2,lsp:ceo?7:9,banner:1,nopane:1},ceo?{no:{n:1}}:{}));Rh.use=ceo?'office':'cc';
  P.door('ante','hall',0,ceo?2.6:3.6,{la:nmH,lb:nmA,top:ceo?2.7:3.3});P.stn('exit',0,-1.2,0,0,0,'Way out','leave the concept room',{leave:1,ly:2.4});P.spawn=[0,-2.6,Math.PI,0];
  const guards=[],posts=[],cover=[],G=(x,z,yaw)=>{P.prop('guardpost',x,z,0,yaw);posts.push([x,z]);const n={x:x-.0,z:z+.0,y:0,yaw,role:'guard',act:'idle',room:'hall',cn:'guard'};P.person(n);guards.push(n);return n},cov=(x,z,hw,hd)=>cover.push([x,z,hw,hd]);
  let tgt;
  if(ceo){const dz=z0+4.2;P.prop('execdesk',0,dz,0,0,{c:mk.col});cov(0,dz,1.9,.75);tgt={x:0,z:dz-1.5,y:0,yaw:0,role:'officer',act:'work',room:'hall',cn:'target',name:null};P.person(tgt);
    for(const[x,z,yw]of[[6.2,z1-5,-HP],[6.2,z1-9,-HP]]){P.prop('sofa',x,z,0,yw);cov(x,z,.5,1.2)}P.prop('sofa',3.2,z1-7,0,HP);P.prop('lowtable',4.7,z1-7,0,HP);P.prop('planter',8.6,z1-2,0,0);P.prop('planter',-8.6,z1-2,0,0);P.prop('cabinet',-9.3,z1-12,0,HP);P.prop('cabinet',-9.3,z1-14,0,HP);
    P.person({x:5.3,z:z1-5,y:0,yaw:-HP,role:'officer',act:'talk',room:'hall'});P.person({x:4.2,z:z1-8.6,y:0,yaw:0,role:'civ',act:'idle',room:'hall'});
    G(-2.6,z1-1.6,Math.PI);G(2.6,z1-1.6,Math.PI);G(-5,dz+1,HP*.5);G(5,dz+1,-HP*.5);P.prop('desk',-3.2,-5.6,0,HP);P.person({x:-4.3,z:-5.6,y:0,yaw:HP,role:'civ',act:'work',room:'ante'});P.prop('sofa',3.6,-5,0,-HP);
    P.sign(0,4.6,z1-.3,mk.name,{t2:'office of the chair',far:40,big:1,room:'hall'})}
  else{const tz=z0+3.4;P.prop('throne',0,tz,0,0,{k});cov(0,tz,1.9,1.5);tgt={x:0,z:tz-.15,y:k==='varkesh'?.62:k==='halcyon'?.44:k==='ostrova'?.6:.76,yaw:0,role:'officer',act:'sit',sit:true,room:'hall',cn:'target'};P.person(tgt);
    // the nave: pillars down both sides, lights or fires between them, trophies along the walls
    for(let i=0;i<5;i++){const z=z1-4-i*5.6;for(const s of[-1,1]){P.prop(k==='varkesh'||k==='unbound'?'column':'pillar',s*5.2,z,0,0,{r:k==='halcyon'?.4:.6,h:C.h,k,i:i*2+(s>0?1:0)});cov(s*5.2,z,.6,.6);if(i<4){P.prop('brazier',s*5.2,z-2.8,0,0,{k});P.prop('trophy',s*(C.hw-.5),z-2.8,0,-s*HP,{k,i:i*2+(s>0?1:0)})}}}
    G(-2.2,z1-1.8,Math.PI);G(2.2,z1-1.8,Math.PI);G(-2.6,tz+3.4,0);G(2.6,tz+3.4,0);G(-3.4,(z0+z1)/2,HP);G(3.4,(z0+z1)/2,-HP);
    P.person({x:-1.4,z:tz+2.2,y:0,yaw:Math.PI*.9,role:'officer',act:'talk',room:'hall'});
    if(k==='unbound'){P.prop('lootpile',-7,z1-3,0,.3);P.prop('lootpile',7.2,z0+6,0,-.4);P.prop('longtable',3,(z0+z1)/2+5,0,HP,{len:4,mess:1});cov(3,(z0+z1)/2+5,1.02,2)}
    P.prop('bench',-3.6,-4,0,HP);P.prop('bench',3.6,-4,0,-HP)}
  P.cn={kind:k,room:'hall',target:{x:tgt.x,z:tgt.z,y:tgt.y||0,room:'hall',n:tgt},guards,posts,entry:[0,z1],cover,maker:mk};
  P.extra=(g,gl,glow,fires,K)=>{try{cnDress(P,g,glow,S0,k,mk,z0,z1,C)}catch(e){lrErr(e)}};return P}
function cnDress(P,g,glow,S0,k,mk,z0,z1,C){const B0=GB.prototype.box0,MT=S0.metal,D=[.07,.075,.09],A=S0.acc,lit=IW_ART.lit(S0),hw=C.hw,h=C.h,cz=(z0+z1)/2,rx=cvRx(Math.PI/2),bx=(x,y,z,w,hh,d,c,em,q)=>{B0.call(g.set(x,y,z,q),w,hh,d,c,em)};
  if(k==='ceo'){const c=mk.col;
    // the glass wall to space: mullions, a sill rail, a brow; the brand's mark on the west wall (an abstract: a ring cut by three bars), lit
    for(let i=0;i<=8;i++)bx(-hw+i*hw/4,h/2,z0+.05,.1,h,.14,D);bx(0,.5,z0+.05,hw*2,.08,.16,D);bx(0,h-.3,z0+.2,hw*2,.6,.5,scaleC(S0.wall,.7));bx(0,1,z0+.12,hw*2,.05,.05,MT);bx(0,.012,z0+1.2,hw*2-1,.016,.08,c,.7);
    g.set(-hw+.08,3,cz,qAxis(0,0,1,Math.PI/2,q0())).torus(1.3,.1,28,4,c,.9);for(let i=0;i<3;i++)bx(-hw+.1,2.5+i*.5,cz,.06,.16,3.2-i*.5,c,.9);bx(-hw+.06,3,cz,.04,3.6,4.4,[.05,.055,.065]);glow.push([-hw+1.5,3,cz,c,.5,6]);
    // a long inlaid runner from the door to the desk, a lit ring under the desk, a coffered deckhead with one long lamp
    bx(0,.012,cz+2,1.6,.016,C.len-8,scaleC(c,.3));for(const s of[-1,1])bx(s*.82,.014,cz+2,.04,.016,C.len-8,c,.6);g.set(0,.02,z0+4.2).torus(3,.04,36,3,c,.8);
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)bx(-hw+2.5+i*5,h-.12,z0+3.5+j*6.5,4.2,.1,5.6,scaleC(S0.ceil,.8));bx(0,h-.3,cz,.4,.1,C.len-4,[1,.96,.9],1);glow.push([0,3.5,z0+4,[.6,.75,1],.35,9]);
    // lounge: a rug and a low screen; the lobby: the mark again, small, over the desk
    bx(5,.012,z1-7,5,.016,6.6,scaleC(c,.22));bx(hw-.06,2,z1-7,.05,1.3,3,D);bx(hw-.09,2,z1-7,.02,1.14,2.8,[.06,.14,.2],.5);g.set(-4.94,2.2,-5.6,qAxis(0,0,1,Math.PI/2,q0())).torus(.4,.04,20,3,c,.9);return}
  // the nave's runner, the deckhead's ribs, the far wall behind the throne
  const RC=k==='varkesh'?[.5,.14,.08]:k==='halcyon'?[.2,.5,.52]:k==='ostrova'?[.3,.14,.4]:[.36,.21,.13];bx(0,.012,cz,3.2,.016,C.len-2,RC);for(const s of[-1,1])bx(s*1.62,.014,cz,.06,.016,C.len-2,k==='ostrova'?[.62,.48,.22]:lit,.5);
  for(let i=0;i<6;i++){const z=z1-1.2-i*5.6;if(k==='halcyon'){g.set(0,h-.6,z-2.8).torus(2.2,.05,32,3,lit,1);g.set(0,h-.3,z-2.8).cyl(.05,.05,.6,5,[.9,.92,.94]);glow.push([0,h-2,z-2.8,[.7,1,.96],.3,7])}
    else if(k==='ostrova'){for(const s of[-1,1])bx(s*hw/2,h-1.2,z,hw+.4,.3,.4,[.14,.13,.2],0,qAxis(0,0,1,-s*.42,q0()));g.set(0,h-.5,z).cyl(0,.12,.5,5,[.7,.5,1],.9)}
    else{bx(0,h-.5,z,hw*2-.2,k==='varkesh'?1:.5,k==='varkesh'?.7:.3,scaleC(MT,k==='varkesh'?.5:.6));if(k==='varkesh'){bx(0,h-1.05,z,hw*2-3,.08,.3,[1,.5,.2],.9)}else for(let j=0;j<3;j++)bx(-5+j*5+(i%2),h-1.4,z,.03,1.6,.03,[.2,.2,.22])}}
  if(k==='varkesh'){bx(0,h/2,z0+.2,hw*2,h,.3,scaleC(MT,.45));for(const s of[-1,1]){bx(s*4.4,4,z0+.4,2.2,6.4,.12,scaleC(A,.8),.1);bx(s*4.4,5.4,z0+.48,1.2,.2,.02,D,0,qAxis(0,0,1,.78,q0()));bx(s*4.4,5.4,z0+.48,1.2,.2,.02,D,0,qAxis(0,0,1,-.78,q0()))}for(const s of[-1,1])for(let i=0;i<5;i++)bx(s*1.9,.02,z1-3-i*5.6,.3,.03,3.6,[1,.45,.12],.8);glow.push([0,3,z0+3,[1,.5,.2],.7,9])}
  else if(k==='halcyon'){for(const s of[-1,1]){bx(s*2.6,.02,cz,.9,.03,C.len-3,[.1,.4,.45],.35);bx(s*2.6,.04,cz,.5,.012,C.len-3,[.4,.9,.9],.5)}for(let i=0;i<7;i++)bx(-hw+1.5+i*(hw*2-3)/6,h/2,z0+.1,.1,h,.3,[.9,.92,.94]);bx(0,h/2,z0+.06,hw*2,h,.04,[.5,.8,.85],.25);glow.push([0,4,z0+3,[.7,1,.96],.7,10])}
  else if(k==='ostrova'){const BR=[.62,.48,.22];for(const s of[-1,1])for(let i=0;i<9;i++){bx(s*(1+i*.9),h*.45,z0+.2,.05,h*.9-i*.5,.05,BR);bx(s*(1+i*.9),2+i*.5,z0+.2,.9,.05,.05,BR)}g.set(0,6.4,z0+.3,rx).torus(1.6,.06,24,4,BR);g.set(0,6.4,z0+.26,rx).cyl(1.5,1.5,.04,24,[.4,.2,.6],.6);glow.push([0,5,z0+3,[.7,.5,1],.7,9])}
  else{for(let i=0;i<8;i++){const x=-hw+1.2+i*2.3;bx(x,h-2.2-(i%3)*.5,z0+.3,.03,3+(i%3),.03,[.2,.2,.22]);bx(x,h-4.2-(i%3)*1,z0+.3,.6,.5,.4,[[.42,.24,.15],[.3,.36,.34],[.5,.47,.38]][i%3],0,cvRy(i))}bx(0,5,z0+.15,7,3,.06,[.36,.21,.13],0,qAxis(0,0,1,.03,q0()));for(const[a,l]of[[.78,3.4],[-.78,3.4]])bx(0,5,z0+.2,l,.26,.03,[.07,.07,.07],0,qAxis(0,0,1,a,q0()));g.set(0,5,z0+.22,rx).torus(.8,.1,14,4,[.07,.07,.07]);glow.push([0,3,z0+3,[1,.6,.3],.6,9])}
  for(const f of P.cnFire||[])glow.push([f[0],f[1]+.6,f[2],[1,.55,.2],.5,4.5]);g.T=null}
// the fires' flames, each frame
function cnPost(H,rel,t){const L=H.Pl&&H.Pl.cnFire;if(!L)return;const fl=htUnit('flame');G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);for(let i=0;i<L.length;i++){const f=L[i],s=.55+.12*Math.sin(t*9+i*2)+.06*Math.sin(t*23+i);rel(f[0],f[1],f[2],H.q,s*.7,s,s*.7);drawMesh(fl,MM,[1,.55,.15],ZERO3,.9);rel(f[0],f[1]+.1,f[2],H.q,s*.4,s*.7,s*.4);drawMesh(fl,MM,[1,.9,.5],ZERO3,.8)}G.disable(G.BLEND);G.depthMask(true)}
const CN_SITE=iwSite({names:{ante:'Antechamber',hall:'Hall'},alive:H=>!!(S.player&&S.player.docked==='station'&&S.player.sector===H.sid),key:H=>'cn'+(H.cn||''),plan:cnPlan,role:H=>'owner',
  title:H=>`Concept room · ${H.Pl&&H.Pl.names?H.Pl.names.hall:''}`,status:H=>'not part of play yet',use:(H,s)=>{if(s.leave){lrLeave();return true}return false},post:cnPost});
function cnEnter(kind){const P=S.player;if(LR||(typeof HT!=='undefined'&&HT))return'';if(!P||P.docked!=='station'||!W||!W.player)return'Concept rooms open while docked at a station.';const R=S.stations[P.sector],fr=drFrame(R);
  return iwEnter(CN_SITE,{dk:'station',O:fr.O,q:fr.q,sid:R.sid,x:{cn:kind},hello:'A concept room: to look at, not yet part of play.'})}
if(typeof PT_J!=='undefined')for(const[k,nm]of[['ceo','A maker\'s corporate office (the chair\'s floor)'],['varkesh','Varkesh throne room'],['halcyon','Halcyon throne room'],['ostrova','Ostrova throne room'],['unbound','An Unbound warlord\'s hall']])
  PT_J.push(['cn_'+k,'Concept',nm,'a room to look at: not part of play yet (assassinations come later)',()=>{try{ptDock('mw')}catch(e){}return cnEnter(k)}]);
