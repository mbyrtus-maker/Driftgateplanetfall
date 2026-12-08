//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzv_deckart.js
// ============================================================ decks, dressed (graphics, 7 Dec 2026): stairwells, lifts, the dead ends' locker and safe
// For 16…u_decks.js's layouts. Looks only; nothing here is solid or changes a plan (the arms locker and the safe stand on the
// props the layout already put there).
//   STAIRS  every flight in P.stairs of a boarding layout gets stringers, handrails on posts (their infill by the owner's
//           style: Halcyon pale glass, Varkesh plate and hazard, Ostrova brass spindles, others a mid rail), a lit line under
//           the rail, nosings, a landing slab at the head, and a deck sign at each end (the deck's number as bars, and which
//           way the flight goes).
//   LIFTS   IW_ART.liftDraw(H,rel,lift,t): the car (deck plate, caged sides, a roof frame with its lamp, kick plates), the
//           shaft (guide rails, ties at each deck, the cable, a counterweight that runs the other way), and a lamp over each
//           landing: green where the car is, amber and blinking while it moves, red where it is not.
//   EVENTS  IW_ART.deckFx(H,ev,info): 'lift'/'liftStop' (sparks off the guides as it starts, a blink as it stops), 'arms' (the
//           locker's doors stand open, its lamp out), 'safe' (the door swings open; gold light if it paid, info.got).
// DKA: sizes in one place.
const DKA={railH:.98,post:1.25,carH:2.5,land:.75};
const _dqA={x:0,y:0,z:0,w:1},_dqB={x:0,y:0,z:0,w:1},_dqC={x:0,y:0,z:0,w:1},_dqK=new Float32Array(3);
function dkStyle(S0){const k=S0.key;return k==='halcyon'?'h':k==='varkesh'?'v':k==='ostrova'?'o':'f'}
function dkStairs(P,g,glow){const S0=P.S,B0=GB.prototype.box0||GB.prototype.box,st=dkStyle(S0),MT=S0.metal,D=[.07,.075,.09],HZ=[.95,.72,.1],lit=IW_ART.lit(S0),RL=st==='o'?[.62,.48,.22]:st==='h'?[.86,.89,.91]:scaleC(MT,.75),
    bx=(x,y,z,w,h,d,c,em,q)=>{B0.call(g.set(x,y,z,q),w,h,d,c,em)},decks=P.decks||[0],dn=y=>{let b=0;decks.forEach((v,i)=>{if(Math.abs(v-y)<Math.abs(decks[b]-y))b=i});return b+1};
  for(const St of P.stairs||[]){const dz=St.zt-St.zf,dy=St.y1-St.y0,L=Math.hypot(dz,dy),a=Math.atan2(-dy,dz),q=qAxis(1,0,0,a,q0()),zm=(St.zf+St.zt)/2,ym=(St.y0+St.y1)/2,dir=Math.sign(dz)||1,w=St.x1-St.x0,xm=(St.x0+St.x1)/2,H=DKA.railH;
    for(const s of[-1,1]){const x=(s>0?St.x1:St.x0)-s*.14;
      bx(x,ym-.12,zm,.08,.34,L,scaleC(MT,.6),0,q);bx(x,ym+H,zm,.07,.07,L,RL,0,q);bx(x-s*.02,ym+H-.07,zm,.03,.025,L,lit,.8,q);
      const n=Math.max(2,Math.round(L/DKA.post));for(let i=0;i<=n;i++){const u=i/n,z=St.zf+dz*u,y=St.y0+dy*u;bx(x,y+H/2,z,.06,H,.06,RL);if(st==='o')g.set(x,y+H+.1,z).cyl(.04,0,.16,4,[.7,.5,1],.6)}
      if(st==='h')bx(x,ym+H*.5,zm,.02,H*.62,L,[.6,.85,.9],.12,q);else if(st==='v'){bx(x,ym+H*.45,zm,.03,H*.6,L,scaleC(MT,.55),0,q);bx(x-s*.02,ym+H*.72,zm,.012,.07,L-.3,HZ,.3,q)}
      else if(st==='o'){const m=Math.round(L/.28);for(let i=1;i<m;i++){const u=i/m;bx(x,St.y0+dy*u+H*.5,St.zf+dz*u,.025,H*.9,.025,RL)}}else bx(x,ym+H*.5,zm,.04,.04,L,RL,0,q);
      // deck signs on the wall at each end: the deck's number in bars over a chevron the way the flight goes
      for(const[ze,ye,sg,up]of[[St.zf,St.y0,-dir,dy>0],[St.zt,St.y1,dir,dy<0]]){const wx=(s>0?St.x1:St.x0)-s*.03,zz=ze-sg*.7,n2=dn(ye);bx(wx,ye+1.95,zz,.03,.62,.62,D);bx(wx-s*.02,ye+1.95,zz,.012,.54,.54,[.06,.1,.14],.3);
        for(let k=0;k<n2;k++)bx(wx-s*.03,ye+2.1,zz-(n2-1)*.06+k*.12,.012,.2,.06,lit,.95);for(const o of[-1,1])bx(wx-s*.03,ye+1.78,zz+o*.07,.012,.04,.2,HZ,.7,qAxis(1,0,0,o*(up?.6:-.6),q0()))}}
    // nosings on the treads, the head's landing slab, a lit strip across each end
    const nt=Math.max(4,Math.round(Math.abs(dy)/.25));for(let i=0;i<nt;i+=2){const u=(i+.5)/nt;bx(xm,St.y0+dy*u-.085,St.zf+dz*u-dir*Math.abs(dz)/nt/2,w-.3,.012,.05,i%4?[.9,.9,.85]:HZ,.35)}
    {const top=dy>0?[St.zt,St.y1,dir]:[St.zf,St.y0,-dir],lo=dy>0?[St.zf,St.y0,-dir]:[St.zt,St.y1,dir];/* (the flight fills its well from wall to wall: the doorways are its landings, so nothing is laid past its ends) */bx(xm,top[1]-.12,top[0]-top[2]*.12,w-.3,.014,.1,HZ,.45);bx(xm,lo[1]+.012,lo[0]-lo[2]*.25,w-.3,.014,.1,lit,.6);
      glow.push([xm,ym+2,zm,S0.lightC||[1,.95,.85],.35,6])}}
  g.T=null}
// the arms locker and the safe, on the layout's own props
function dkDeadProps(P){const L=P.lay;for(const q of(L&&L.deads)||[]){const p=(P.props||[]).find(p=>Math.abs(p.x-q.p[0])<.05&&Math.abs(p.z-q.p[1])<.05&&(p.k==='cabinet'||p.k==='lockers'));if(p)p.a=Object.assign({},p.a,{dk:q.k,room:q.room});if(q.k==='strong'&&P.rooms[q.room]){P.rooms[q.room].nolamp=1;P.rooms[q.room].dimw=1}}}
{const o=IW_ART.draw.cabinet;IW_ART.draw.cabinet=function(X){const a=X.a;if(!a||a.dk!=='strong')return o.apply(this,arguments);const B0=GB.prototype.box0,f=X.f,S0=X.S0,ST=[.2,.21,.24],D=[.07,.075,.09],BR=[.75,.62,.3];
  // a vault safe: a heavy case with a banded round port (the door itself is drawn each frame: shut, or swung open on its hinge)
  B0.call(f(0,1,-.02),1.2,1.96,.56,ST);B0.call(f(0,.05,0),1.26,.1,.6,D);B0.call(f(0,2,0),1.26,.08,.6,D);for(const s of[-1,1]){B0.call(f(s*.58,1,.24),.08,1.9,.08,D);for(let k=0;k<5;k++)B0.call(f(s*.58,.3+k*.36,.29),.05,.05,.02,BR)}
  f(0,1.05,.27,cvRx(Math.PI/2)).torus(.56,.06,20,4,D);B0.call(f(0,1.05,.2),.94,.94,.02,[.02,.02,.025]);for(let k=0;k<3;k++)B0.call(f(0,.75+k*.3,.14),.8,.03,.26,scaleC(ST,.7));for(const y of[.75,1.35])B0.call(f(-.62,y,.3),.1,.2,.1,BR);B0.call(f(0,1.86,.27),.5,.1,.02,D);B0.call(f(0,1.86,.285),.4,.04,.012,[.8,.2,.15],.6);X.g.T=null}}
{const o=iwBuild;iwBuild=function(P){try{if(typeof IW_ART==='object'&&IW_ART.on&&P.lay&&!P._dkX&&((P.stairs&&P.stairs.length)||P.lay.deads)){P._dkX=1;dkDeadProps(P);const e0=P.extra;P.extra=function(g,gl,glow,fires,K){if(e0)e0.apply(this,arguments);try{dkStairs(P,g,glow)}catch(e){lrErr(e)}}}}catch(e){}return o.apply(this,arguments)}}
// ---- the lift
function dkCar(f,S0){const w=f.x1-f.x0-.1,d=f.z1-f.z0-.1,key='dkcar_'+(S0.key||'x')+Math.round(w*10)+'_'+Math.round(d*10);if(MESH[key])return MESH[key];const g=new GB(),B0=GB.prototype.box0||GB.prototype.box,st=dkStyle(S0),MT=S0.metal,D=[.07,.075,.09],HZ=[.95,.72,.1],
    FR=st==='o'?[.62,.48,.22]:st==='h'?[.84,.87,.9]:scaleC(MT,.7),bx=(x,y,z,ww,h,dd,c,em,q)=>{B0.call(g.set(x,y,z,q),ww,h,dd,c,em)},Hc=DKA.carH;
  bx(0,-.08,0,w,.16,d,scaleC(MT,.6));bx(0,.004,0,w-.5,.012,d-.3,scaleC(S0.floor,.9));for(const s of[-1,1]){bx(0,.006,s*(d/2-.12),w-.2,.014,.14,HZ,.4);bx(0,-.2,s*(d/2-.3),w-.4,.1,.12,D)}
  for(const sx of[-1,1]){const x=sx*(w/2-.06);for(const sz of[-1,1])bx(x,Hc/2,sz*(d/2-.06),.1,Hc,.1,FR);bx(x,.14,0,.05,.28,d-.2,D);for(let k=0;k<5;k++)bx(x-sx*.03,.14,-d/2+.3+k*(d-.6)/4,.012,.2,.16,k%2?D:HZ,k%2?0:.3);
    bx(x,1.05,0,.06,.07,d-.2,FR);bx(x,Hc-.04,0,.08,.08,d-.2,FR);
    if(st==='h')bx(x,1.1,0,.02,1.9,d-.3,[.6,.85,.9],.1);else if(st==='v'){bx(x,.62,0,.03,.8,d-.3,scaleC(MT,.5));for(let k=0;k<4;k++)bx(x,1.75,-d/2+.5+k*(d-1)/3,.04,1.3,.04,FR)}
    else{const n=Math.max(4,Math.round(d/.45));for(let k=1;k<n;k++)bx(x,1.25,-d/2+k*d/n,.03,Hc-.2,.03,FR);if(st==='o')for(const sz of[-1,1])g.set(x,Hc+.12,sz*(d/2-.06)).cyl(.05,0,.24,4,[.7,.5,1],.6)}}
  for(const sz of[-1,1])bx(0,Hc-.04,sz*(d/2-.06),w-.1,.08,.08,FR);for(const o of[-1,1])bx(o*w*.22,Hc-.04,0,.06,.06,d-.2,FR);bx(0,Hc+.06,0,.5,.16,.5,D);bx(0,Hc+.3,0,.1,.3,.1,D);
  // the control post inside, by the starboard cage
  bx(w/2-.34,.6,0,.1,1.2,.1,D);bx(w/2-.36,1.22,0,.2,.24,.3,D,0,qAxis(0,0,1,.4,q0()));g.T=null;return MESH[key]=g.upload()}
IW_ART.liftDraw=(H,rel,f,t)=>{const S0=H.Pl.S,cube=htUnit('cube'),w=f.x1-f.x0,d=f.z1-f.z0,mov=Math.abs(f.y-f.to)>.02,lo=Math.min(f.y0,f.y1),hi=Math.max(f.y0,f.y1),top=hi+DKA.carH+1,MT=scaleC(S0.metal,.55),D=[.07,.075,.09],lit=IW_ART.lit(S0),X=H._dkFx||(H._dkFx={lift:{},stop:{},arms:{},safe:{}});
  G.disable(G.BLEND);G.depthMask(true);
  // the shaft: guides, ties at each deck and the head, the cable, the counterweight
  for(const sx of[-1,1])for(const sz of[-1,1]){rel(f.cx+sx*(w/2-.05),(lo-.3+top)/2,f.cz+sz*(d/2-.05),H.q,.08,top-lo+.3,.08);drawMesh(cube,MM,MT)}
  for(const y of[lo-.25,hi-.25,top]){for(const sx of[-1,1]){rel(f.cx+sx*(w/2-.05),y,f.cz,H.q,.1,.14,d-.1);drawMesh(cube,MM,MT)}}rel(f.cx,top,f.cz,H.q,w-.1,.14,.3);drawMesh(cube,MM,MT);rel(f.cx,top-.16,f.cz,H.q,.5,.3,.5);drawMesh(cube,MM,D);
  {const cy=f.y+DKA.carH+.4;rel(f.cx,(cy+top)/2,f.cz,H.q,.04,Math.max(.1,top-cy),.04);drawMesh(cube,MM,D);const wy=lo+hi-f.y+1.2;rel(f.cx+(w/2-.14),wy,f.cz+d*.3,H.q,.14,1.3,.5);drawMesh(cube,MM,[.2,.2,.22]);rel(f.cx+(w/2-.14),(wy+.65+top)/2,f.cz+d*.3,H.q,.03,Math.max(.1,top-wy-.65),.03);drawMesh(cube,MM,D)}
  // the car
  rel(f.cx,f.y,f.cz,H.q,1);drawMesh(dkCar(f,S0),MM);
  {const bl=mov?((t*5%1)<.5?1:.2):1,c=mov?[1,.7,.2]:[.3,1,.5];_dqK[0]=c[0]*bl;_dqK[1]=c[1]*bl;_dqK[2]=c[2]*bl;rel(f.cx,f.y+DKA.carH-.12,f.cz,H.q,.36,.05,.36);drawMesh(cube,MM,_dqK,_dqK);rel(f.cx+w/2-.42,f.y+1.27,f.cz,H.q,.04,.1,.18);drawMesh(cube,MM,_dqK,_dqK)
    for(const sx of[-1,1]){rel(f.cx+sx*(w/2-.1),f.y+DKA.carH-.14,f.cz,H.q,.03,.03,d-.4);drawMesh(cube,MM,lit,lit)}}
  // a lamp over each landing, both ends of the shaft
  for(const y of[f.y0,f.y1]){const lk=IW_ART.lockdownOn&&IW_ART.lockdownOn(H),here=Math.abs(f.y-y)<.06&&!mov,c=lk?[1,.16,.1]:here?[.3,1,.5]:mov?[1,.7,.2]:[1,.25,.2],bl=lk?.55+.45*Math.sin(t*6):mov?((t*5%1)<.5?1:.25):1;_dqK[0]=c[0]*bl;_dqK[1]=c[1]*bl;_dqK[2]=c[2]*bl;for(const sz of[-1,1]){rel(f.cx,y+2.72,f.cz+sz*(d/2+.02),H.q,.9,.14,.1);drawMesh(cube,MM,D);rel(f.cx,y+2.72,f.cz+sz*(d/2+.08),H.q,.6,.07,.03);drawMesh(cube,MM,_dqK,_dqK)}}
  // it starts: sparks off the guides; it stops: a blink of white under the roof
  const a=t-(X.lift[f.id]||-9),b=t-(X.stop[f.id]||-9);if(a>=0&&a<.9&&typeof iwFxSparks==='function')for(const sx of[-1,1])iwFxSparks(H,rel,f.cx+sx*(w/2-.1),f.y+.1,f.cz+sx*(d/2-.2),a,4);
  if(b>=0&&b<.35){G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);rel(f.cx,f.y+DKA.carH-.2,f.cz,H.q,w-.4,.04,d-.4);drawMesh(cube,MM,ONE3,ZERO3,(1-b/.35)*.5);G.disable(G.BLEND);G.depthMask(true)}};
IW_ART.deckFx=(H,ev,info)=>{if(!H)return;const X=H._dkFx||(H._dkFx={lift:{},stop:{},arms:{},safe:{}}),t=W.t;info=info||{};if(ev==='lift')X.lift[info.id]=t;else if(ev==='liftStop')X.stop[info.id]=t;else if(ev==='arms')X.arms[info.room]=t;else if(ev==='safe')X.safe[info.room]={t,got:info.got||0}};
// the vault's door: its hinge at the origin, the door out along +x, its face to +z: a banded disc, bolts, a spoked wheel, a dial
function dkVault(){if(MESH.dk_vault)return MESH.dk_vault;const g=new GB(),B0=GB.prototype.box0||GB.prototype.box,ST=[.3,.31,.35],D=[.07,.075,.09],BR=[.75,.62,.3],rx=cvRx(Math.PI/2);
  g.set(.5,0,0,rx).cyl(.52,.52,.14,20,ST);g.set(.5,0,.07,rx).torus(.47,.04,20,4,D);g.set(.5,0,.08,rx).cyl(.36,.36,.03,16,scaleC(ST,.8));for(let i=0;i<10;i++){const a=i/10*TAU;g.set(.5+Math.cos(a)*.42,Math.sin(a)*.42,.09,rx).cyl(.03,.03,.04,6,BR)}
  g.set(.5,0,.16,rx).torus(.2,.025,16,4,BR);for(let i=0;i<3;i++)B0.call(g.set(.5,0,.16,qAxis(0,0,1,i*Math.PI/3,q0())),.4,.03,.03,BR);g.set(.5,0,.14,rx).cyl(.05,.05,.1,8,D);
  g.set(.78,.26,.1,rx).cyl(.07,.07,.04,10,[.86,.84,.78]);B0.call(g.set(.78,.3,.125),.012,.06,.01,[.8,.2,.15]);B0.call(g.set(.02,0,0),.08,.5,.1,D);g.T=null;return MESH.dk_vault=g.upload()}
// each frame: the locker's lamp and doors, the safe's door
function dkPost(H,rel,t){const P=H.Pl,L=P&&P.lay;if(!L||!L.deads)return;const cube=htUnit('cube'),X=H._dkFx||(H._dkFx={lift:{},stop:{},arms:{},safe:{}});let used={};try{used=bdDeckOf0(H).used||{}}catch(e){}
  for(const q of L.deads){const y=(P.rooms[q.room]&&P.rooms[q.room].y)||0,yaw=q.p[2]||0,sn=Math.sin(yaw),cs=Math.cos(yaw),at=(a,v,n)=>[q.p[0]+a*cs+n*sn,y+v,q.p[1]-a*sn+n*cs];qAxis(0,1,0,yaw,_dqA);qMul(H.q,_dqA,_dqB);G.disable(G.BLEND);G.depthMask(true);
    if(q.k==='armoury'){const ev=X.arms[q.room],open=ev!=null||used[q.room],k=ev!=null?clamp((t-ev)/.4,0,1):open?1:0;
      // a marked band and a lamp over the locker; its two middle doors swing out when it is used, cells and a pack on the shelf until then
      const p=at(0,2.2,.32);rel(p[0],p[1],p[2],_dqB,1.6,.1,.03);drawMesh(cube,MM,[.07,.075,.09]);const c=open?[.2,.07,.06]:[.3,1,.5],bl=open?1:.6+.4*Math.sin(t*3);_dqK[0]=c[0]*bl;_dqK[1]=c[1]*bl;_dqK[2]=c[2]*bl;const p2=at(0,2.2,.34);rel(p2[0],p2[1],p2[2],_dqB,1.2,.05,.02);drawMesh(cube,MM,_dqK,open?ZERO3:_dqK);
      if(k>0){const pi=at(0,1.05,.3);rel(pi[0],pi[1],pi[2],_dqB,.9,1.8,.02);drawMesh(cube,MM,[.03,.03,.035])}
      if(k>0)for(const s of[-1,1]){qMul(_dqA,qAxis(0,1,0,-s*k*1.9,_dqC),_dqC);qMul(H.q,_dqC,_dqC);const hx=s*.48,r=.23,pp=at(hx-s*r*Math.cos(k*1.9),1.05,.33+r*Math.sin(k*1.9));rel(pp[0],pp[1],pp[2],_dqC,.46,1.8,.03);drawMesh(cube,MM,scaleC(H.Pl.S.metal,.8));const ph=at(hx-s*r*1.7*Math.cos(k*1.9),1.05,.36+r*1.7*Math.sin(k*1.9));rel(ph[0],ph[1],ph[2],_dqC,.04,.2,.04);drawMesh(cube,MM,[.95,.72,.1])}
      if(k>0&&!used[q.room+'_x']){const e=ev!=null&&t-ev>.5;for(let i=0;i<4;i++){const pc=at(-.3+i*.2,1.25,.22);rel(pc[0],pc[1],pc[2],_dqB,.1,.22,.1);_dqK[0]=.3;_dqK[1]=.8;_dqK[2]=1;drawMesh(cube,MM,e||!ev?[.1,.12,.14]:_dqK,e||!ev?ZERO3:_dqK)}}}
    else if(q.k==='strong'){const ev=X.safe[q.room],open=!!ev||used[q.room],k=ev?clamp((t-ev.t)/.9,0,1):open?1:0,e=k*k*(3-2*k)*1.7;
      qMul(_dqA,qAxis(0,1,0,-e,_dqC),_dqC);qMul(H.q,_dqC,_dqC);const ph=at(-.5,1.05,.31);rel(ph[0],ph[1],ph[2],_dqC,1);drawMesh(dkVault(),MM);qAxis(0,1,0,yaw,_dqA);
      const pl=at(.3,1.86,.3);if(!open){const b=(t*1.2%1)<.5?1:.2;_dqK[0]=b;_dqK[1]=.2*b;_dqK[2]=.15*b;rel(pl[0],pl[1],pl[2],_dqB,.05);drawMesh(cube,MM,_dqK,_dqK)}
      else if(ev&&ev.got>0){G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);const g2=Math.max(.25,1-(t-ev.t)/6),pg=at(0,1.05,.3);_dqK[0]=1;_dqK[1]=.78;_dqK[2]=.3;rel(pg[0],pg[1],pg[2],_dqB,.86,.86,.06);drawMesh(cube,MM,_dqK,ZERO3,.5*g2);for(let i=0;i<4;i++){const pc=at(-.3+i*.2,.82,.3);rel(pc[0],pc[1],pc[2],_dqB,.16,.08,.22);drawMesh(cube,MM,_dqK,ZERO3,.9)}G.disable(G.BLEND);G.depthMask(true)}}}}
{const d=BD_SHIP.def,o=d.post;d.post=function(H,rel,t){const r=o?o.apply(this,arguments):undefined;try{if(typeof IW_ART==='object'&&IW_ART.on)dkPost(H,rel,t)}catch(e){lrErr(e)}return r}}
// ============================================================ the deck map (graphics, 7 Dec 2026)
// A small panel at the right of the boarding's HUD: the layout deck by deck (the top deck uppermost), the deck you are on
// brighter. On it: you (an arrow, the way you face), the objective (a star), your soldiers by team and co-op pilots, the
// stairs (hatched, an arrow up or down) and lifts (a square, the car's dot on the deck it is at) that link the decks, doors
// (a tick: amber locked, red sealed by the lockdown, blinking amber jammed open; nothing when open), and the alarm panels
// of compartments you have been in (red when ringing, grey-blue when dead). K cycles small, large, off. Reads only.
const DKM={mode:1,w:[0,250,430],key:'KeyK',pad:8,gap:6,foot:112};
function dkMap(H,c,SF){const P=H.Pl,L=P&&P.lay,B=H.bd;if(!L||!B||B.hide||!DKM.mode||!P.rooms)return;const t=W.t,decks=P.decks&&P.decks.length?P.decks:[0],seen=H._dkSeen||(H._dkSeen={});if(H.room)seen[H.room]=1;
  const yAt=o=>{if(o.y)return o.y;try{const R=P.rooms[bdRoomAt(H,o.x,o.z)];return R&&!L.rooms.find(r=>r.id===R.id&&(r.stair||r.lift))?R.y||0:(o.y||0)}catch(e){return 0}};const dOf=y=>{let b=0;decks.forEach((v,i)=>{if(Math.abs(v-y)<Math.abs(decks[b]-y))b=i});return b};let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const r of L.rooms){x0=Math.min(x0,r.x0);x1=Math.max(x1,r.x1);z0=Math.min(z0,r.z0);z1=Math.max(z1,r.z1)}
  // the long axis (z) across the panel, the bow of the route to the right
  // as wide as the mode allows, but never taller than the space between the DECK n OF m line and the weapon readout
  const n=decks.length,py=104,maxH=VH-DKM.foot-py,k=Math.min((DKM.w[DKM.mode]-DKM.pad*2)/(z1-z0),(maxH-DKM.pad*2-14-n*DKM.gap)/(n*(x1-x0))),Wp=Math.max(120,(z1-z0)*k+DKM.pad*2),dh=(x1-x0)*k,Hp=n*(dh+DKM.gap)+DKM.pad*2+14,px=VW-28-Wp,my=dOf(H.y),big=DKM.mode===2;
  const X=z=>px+DKM.pad+(z1-z)*k,Y=(x,d)=>py+14+DKM.pad+(n-1-d)*(dh+DKM.gap)+(x-x0)*k;
  c.save();c.fillStyle='rgba(8,12,22,.9)';c.fillRect(px,py,Wp,Hp);c.strokeStyle='rgba(120,140,170,.45)';c.lineWidth=1;c.strokeRect(px+.5,py+.5,Wp-1,Hp-1);c.font=`600 10px ${SF}`;c.textAlign='left';c.fillStyle='rgba(207,214,228,.8)';c.fillText('DECK MAP',px+DKM.pad,py+12);c.textAlign='right';c.fillStyle='rgba(207,214,228,.45)';c.fillText('K',px+Wp-DKM.pad,py+12);
  for(let d=0;d<n;d++){const on=d===my,a=on?1:.45;c.globalAlpha=a;c.font=`700 9px ${SF}`;c.textAlign='left';c.fillStyle='#9fb4d6';if(n>1)c.fillText(String(d+1),px+2,Y(x0,d)+9);
    for(const r of L.rooms){const lo=r.stair?dOf(Math.min(r.stair.y0,r.stair.y1)):r.lift?dOf(Math.min(r.lift.y0,r.lift.y1)):dOf(r.y||0),hi=r.stair?dOf(Math.max(r.stair.y0,r.stair.y1)):r.lift?dOf(Math.max(r.lift.y0,r.lift.y1)):lo;if(d<lo||d>hi)continue;
      const rx=X(r.z1),ry=Y(r.x0,d),rw=(r.z1-r.z0)*k,rh=(r.x1-r.x0)*k,here=H.room===r.id,obj=P.obj&&P.obj.room===r.id;
      c.fillStyle=r.id==='bay'?'rgba(70,120,90,.55)':r.stair?'rgba(90,100,60,.55)':r.lift?'rgba(60,90,110,.6)':r.dead?'rgba(90,70,110,.5)':seen[r.id]?'rgba(70,84,110,.6)':'rgba(44,52,70,.55)';c.fillRect(rx,ry,rw,rh);c.strokeStyle=here?'#f0d28c':obj?'rgba(240,178,74,.8)':'rgba(150,165,190,.55)';c.lineWidth=here?1.6:1;c.strokeRect(rx+.5,ry+.5,rw-1,rh-1);
      if(r.stair){c.strokeStyle='rgba(220,210,140,.7)';c.lineWidth=1;c.beginPath();for(let u=3;u<rw-1;u+=3){c.moveTo(rx+u,ry+2);c.lineTo(rx+u,ry+rh-2)}c.stroke();c.fillStyle='#f0e6a0';c.font=`700 ${big?11:9}px ${SF}`;c.textAlign='center';c.fillText(d===lo?'▲':'▼',rx+rw/2,ry+rh/2+3)}
      else if(r.lift){const f=P.lifts&&P.lifts[r.id];c.fillStyle='#9fd0ff';c.font=`700 ${big?10:8}px ${SF}`;c.textAlign='center';c.fillText('L',rx+rw/2,ry+rh/2+3);if(f&&dOf(f.y)===d){c.fillStyle=Math.abs(f.y-f.to)>.02&&(t*5%1)<.5?'#ffb84a':'#7fe3a0';c.fillRect(rx+rw/2-2,ry+2,4,4)}}
      else if(big&&rw>26){c.fillStyle='rgba(220,226,238,.75)';c.font=`500 8px ${SF}`;c.textAlign='center';c.fillText(String(r.name||r.id).slice(0,Math.max(3,Math.floor(rw/5))).toUpperCase(),rx+rw/2,ry+rh-3)}}
    // doors on this deck
    for(const D of P.doors||[]){if(dOf(D.y||0)!==d)continue;const g=D.gate&&H.gates&&H.gates[D.gate];if(!g||(g.open&&!g.jam))continue;const col=g.jam?((t*4%1)<.5?'#ffb84a':'rgba(255,184,74,.3)'):(g.sealed||g.ld)?'#ff5d4f':'#f0b24a',ns=D.ax==='n'||D.ax==='s',w=Math.max(3,(D.w||2.4)*k);c.fillStyle=col;if(ns)c.fillRect(X(D.z)-1.5,Y(D.x,d)-w/2,3,w);else c.fillRect(X(D.z)-w/2,Y(D.x,d)-1.5,w,3)}
    // the alarm panels you know
    for(const q of P.alarmPanels||[]){const R=P.rooms[q.room];if(!R||!seen[q.room]||dOf(R.y||0)!==d)continue;const s=(H._almS&&H._almS[q.room]&&H._almS[q.room].s)||'idle';c.fillStyle=s==='on'?((t*3%1)<.5?'#ff3b2f':'#7a1d18'):s==='idle'?'#c0453c':'#6f8fb8';const ax=X(q.z),ay=Y(q.x,d);c.beginPath();c.moveTo(ax,ay-3.5);c.lineTo(ax+3.5,ay+3);c.lineTo(ax-3.5,ay+3);c.closePath();c.fill()}
    // the objective, your people, you
    if(P.obj&&P.rooms[P.obj.room]&&dOf(P.rooms[P.obj.room].y||0)===d){c.fillStyle='#f0b24a';c.font=`700 ${big?13:11}px ${SF}`;c.textAlign='center';c.fillText('★',X(P.obj.z),Y(P.obj.x,d)+4)}
    for(const al of B.allies||[]){if(al.dead||dOf(yAt(al))!==d)continue;c.fillStyle=al.team?'#7fe3a0':'#7fc8ff';c.fillRect(X(al.z)-1.5,Y(al.x,d)-1.5,3,3)}
    try{for(const m of bdMates(B)){if(dOf(yAt(m))!==d)continue;c.fillStyle=m.down?'#ff5d4f':'#c9a0ff';c.beginPath();c.arc(X(m.z),Y(m.x,d),2.5,0,TAU);c.fill()}}catch(e){}
    // (step 6) a stealth run's sight cones, patrol routes and cameras, as far as you know them (16…y_stealth.js)
    if(typeof stlMapDraw==='function')try{stlMapDraw(H,c,X,Y,d,k,dOf,yAt,big)}catch(e){}
    if(on){const ux=X(H.z),uy=Y(H.x,d),a2=Math.atan2(Math.sin(H.yaw),-Math.cos(H.yaw));c.save();c.translate(ux,uy);c.rotate(a2);c.fillStyle='#ffffff';c.strokeStyle='#070b16';c.lineWidth=1;c.beginPath();c.moveTo(6,0);c.lineTo(-4,-4);c.lineTo(-2,0);c.lineTo(-4,4);c.closePath();c.fill();c.stroke();c.restore()}}
  c.globalAlpha=1;if(IW_ART.lockdownOn&&IW_ART.lockdownOn(H)){c.fillStyle=(t*2%1)<.5?'#ff5d4f':'#ff9a8a';c.font=`700 10px ${SF}`;c.textAlign='center';c.fillText('LOCKDOWN',px+Wp/2,py+12)}c.restore()}
{const d=BD_SHIP.def,o=d.bdHud;d.bdHud=function(H,c,SF){const r=o.apply(this,arguments);try{if(typeof IW_ART==='object'&&IW_ART.on)dkMap(H,c,SF)}catch(e){}return r}}
{const d=BD_SHIP.def,o=d.onKey;d.onKey=function(H,c){if(c===DKM.key&&H&&H.bd&&!H.panel){DKM.mode=(DKM.mode+1)%3;try{bdSay(H.bd,DKM.mode?'Deck map: '+(DKM.mode===2?'large':'small'):'Deck map off')}catch(e){}return}return o.apply(this,arguments)}}
