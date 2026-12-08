//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_travart.js
// ============================================================ traversal and zero-g, dressed (graphics, 8 Dec 2026)
// For 16…zz_trav.js and 16…zzz_zerog.js. Looks only: no plan, solid, zone or number of theirs is changed.
//  TRAVERSAL
//   debris lines (P.vaults): a heap of wreckage inside the line's own footprint and height, an amber hand-hold strip along its
//     top edge on both sides (IW_ART.travArt tells the layout the art draws it, so its stand-in crate is left out);
//   collapsed decks (climb rooms): no stair rails; buckled plates down both walls, hand-hold marks, cables; nothing within
//     TVA.clear of either end, so its doorways stay clear;
//   deck holes (P.drops): the deck torn round the opening (plates bent down, bars, cables), scorch below; a ladder where there
//     is one (rails and rungs by the owner's style, grab hoops over the ledge; a derelict's has a rung or two gone);
//   crawlspaces (P.vents): a frame round the low mouth; its grille hangs by a corner until someone crawls in, then pops off
//     and lies on the deck; conduits along the crawlspace's walls;
//   moves: a unit's .trav sets its pose (clambering over, climbing bent to the slope, crawling prone); yours show as your
//     arms (planting on the debris for a vault, hand over hand on a ladder) in place of the weapon.
//  ZERO-G
//   IW_ART.zgDeb draws the drifting pieces (panel, crate, cable, shard, pipe), tumbling; with them a dead crewman adrift in each
//     dead compartment, sparks off a broken conduit, and dust hanging in the air that lights where your torch or your
//     drone's falls; mag-boots glow at the feet of everyone on them (yours brighter as they take hold); scavengers and rivals
//     flagged zgGear wear sealed suits with a thruster pack; IW_ART.zgFx: a puff off the surface you push from, a flash at
//     your boots as they clamp or let go, a jolt on a bump, a slow roll of the view while you float; and a small NO GRAVITY
//     tag with your height off the deck.
//  Known: a co-op guest's floating pilot is shown standing on the deck to the others (height is not replicated).
// TVA: sizes and rates in one place.
const TVA={clear:1.3,dust:46,dustR:9,roll:.035,grille:.9};
IW_ART.travArt=1;
const _tvq={x:0,y:0,z:0,w:1},_tvq2={x:0,y:0,z:0,w:1},_tvq3={x:0,y:0,z:0,w:1},_tvc=new Float32Array(3),_tvv={x:0,y:0,z:0};
function tvStyle(S0){const k=S0.key;return k==='halcyon'?'h':k==='varkesh'?'v':k==='ostrova'?'o':'f'}
function tvFr(i,k){const v=Math.sin(i*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)}
// a collapsed deck's flight takes no rails or deck signs (16…v_deckart.js): it is dressed here
{const o=dkStairs;dkStairs=function(P,g,glow){const C=((P.lay&&P.lay.rooms)||[]).filter(r=>r.climb);if(!C.length)return o.apply(this,arguments);const all=P.stairs;P.stairs=all.filter(St=>!C.some(r=>Math.abs(St.x0-r.x0)<.05&&Math.abs(St.x1-r.x1)<.05&&Math.min(St.zf,St.zt)>r.z0-1.5&&Math.max(St.zf,St.zt)<r.z1+1.5));try{return o.apply(this,arguments)}finally{P.stairs=all}}}
function tvDress(P,g,glow){const S0=P.S,B0=GB.prototype.box0||GB.prototype.box,st=tvStyle(S0),wk=!!P.wk,MT=S0.metal,D=[.07,.075,.09],HZ=[.95,.72,.1],GR=[1,.62,.15],lit=IW_ART.lit(S0),rn=cvBrRng(prHash('tva'+(P.seed||1))),
    PL=[scaleC(MT,.55),scaleC(MT,.4),[.3,.2,.14],scaleC(S0.floor,.9)],bx=(x,y,z,w,h,d,c,em,q)=>{B0.call(g.set(x,y,z,q),w,h,d,c,em)},rx=cvRx(Math.PI/2);
  // ---- debris lines
  for(const v of P.vaults||[]){const zc=(v.z0+v.z1)/2,dz=v.z1-v.z0,n=Math.round((v.x1-v.x0)/.75);
    // (every piece inside the line's own footprint: nothing pokes out of what is solid)
    for(let i=0;i<n;i++){const cw=(v.x1-v.x0)/n,x=v.x0+cw*(i+.5),h=v.h*(.55+rn()*.4);bx(x,v.y+h/2,zc,cw-.02,h,dz*(.7+rn()*.28),PL[i%4]);
      if(rn()<.6)bx(x,v.y+h+.03,zc,cw*.8,.06,dz*.8,PL[(i+1)%4],0,qAxis(0,0,1,(rn()-.5)*.3,q0()));if(rn()<.35)g.set(x,v.y+h*.6,zc,qAxis(0,0,1,Math.PI/2,q0())).cyl(.07,.07,cw*.9,6,[.42,.24,.15])}
    bx((v.x0+v.x1)/2,v.y+.05,zc,v.x1-v.x0,.1,dz,D);
    // the hand-hold: a lit strip along the top edge both sides, grip marks on it
    for(const s of[-1,1]){bx((v.x0+v.x1)/2,v.y+v.h-.04,zc+s*(dz/2-.03),v.x1-v.x0-.2,.05,.05,GR,.75);for(let x=v.x0+.8;x<v.x1-.5;x+=1.6){bx(x,v.y+v.h-.16,zc+s*(dz/2-.012),.3,.14,.02,D);for(const o of[-.08,0,.08])bx(x+o,v.y+v.h-.16,zc+s*(dz/2),.03,.1,.02,GR,.9)}}}
  // ---- collapsed decks
  for(const r of((P.lay&&P.lay.rooms)||[]).filter(r=>r.climb)){const St=(P.stairs||[]).find(s=>Math.abs(s.x0-r.x0)<.05&&Math.abs(s.x1-r.x1)<.05&&Math.min(s.zf,s.zt)>r.z0-1.5&&Math.max(s.zf,s.zt)<r.z1+1.5);if(!St)continue;const dz=St.zt-St.zf,dy=St.y1-St.y0,L=Math.hypot(dz,dy),a=Math.atan2(-dy,dz),q=qAxis(1,0,0,a,q0()),u0=TVA.clear/Math.abs(dz);
    for(const s of[-1,1]){const x=(s>0?St.x1:St.x0)-s*.22;for(let u=u0+.04;u<1-u0;u+=.16){const z=St.zf+dz*u,y=St.y0+dy*u;bx(x,y+.1+rn()*.2,z,.4,.06,Math.abs(dz)*.15,PL[Math.floor(rn()*4)],0,qMul(q,qAxis(0,0,1,s*(.3+rn()*.5),_tvq3),q0()));
        // hand-holds up the wall: a bar and its lit mark
        bx(x+s*.14,y+1.05,z,.05,.05,.34,[.5,.5,.52],0,q);bx(x+s*.17,y+1.05,z,.02,.1,.2,GR,.85,q);if(rn()<.5){const l=.4+rn()*.9;bx(x+s*.1,y+2.6-l/2,z+rn()*.3,.03,l,.03,D)}}}
    const zm=(St.zf+St.zt)/2,ym=(St.y0+St.y1)/2;bx((St.x0+St.x1)/2,ym+2.9,zm,St.x1-St.x0-.3,.1,.5,scaleC(MT,.4),0,qMul(q,qAxis(0,0,1,.12,_tvq3),q0()));glow.push([(St.x0+St.x1)/2,ym+1.6,zm,GR,.22,4])}
  // ---- deck holes and ladders
  for(const d of P.drops||[]){const hiZ1=Math.abs(d.lz1-d.z1)<Math.abs(d.lz0-d.z0),ez=hiZ1?d.lz0:d.lz1,sg=hiZ1?-1:1,w=d.x1-d.x0,xm=(d.x0+d.x1)/2,hz=hiZ1?d.z0:d.z1;
    // the torn edge of the ledge, and the far lip of the hole
    for(let i=0;i<Math.round(w/.45);i++){const x=d.x0+.25+i*.45,l=.25+rn()*.45;if(d.ladder&&Math.abs(x-d.lad.x)<.55)continue;bx(x,d.hi-.05-l*.3,ez+sg*l*.38,.36+rn()*.1,.05,l,PL[i%4],0,cvRx(sg*(.6+rn()*.7)));if(rn()<.4)bx(x,d.hi-.3-rn()*.5,ez+sg*.1,.03,.6+rn()*.6,.03,rn()<.5?D:[.5,.3,.15])}
    bx(xm,d.hi-.1,ez+sg*.03,w-.1,.2,.06,scaleC(MT,.35));for(const x of[d.x0+.06,d.x1-.06])for(let k=0;k<4;k++){const z=ez+sg*(.5+k*(Math.abs(hz-ez)-.6)/3);bx(x,d.hi-.08-rn()*.2,z,.12,.05,.4,PL[k%4],0,qAxis(0,0,1,(x<xm?-1:1)*.5,q0()))}
    for(let k=0;k<5;k++)bx(d.x0+.3+k*(w-.6)/4,d.hi+.006,ez-sg*.12,.3,.012,.14,k%2?D:HZ,k%2?0:.4);
    // below: scorch and flat plates where it came down; ribs up the shaft
    bx(xm,d.lo+.011,(ez+hz)/2,w*.8,.014,Math.abs(hz-ez)*.7,[.03,.03,.03]);for(let k=0;k<4;k++)bx(d.x0+.5+rn()*(w-1),d.lo+.03,ez+sg*(.5+rn()*(Math.abs(hz-ez)-1)),.5+rn()*.4,.04,.4+rn()*.4,PL[k],0,cvRy(rn()*3));
    for(const y of[d.lo+2.2,d.hi-.9])for(const x of[d.x0+.05,d.x1-.05])bx(x,y,(ez+hz)/2,.08,.12,Math.abs(hz-ez)-.2,scaleC(MT,.4));glow.push([xm,d.lo+2,(ez+hz)/2,[.5,.6,.8],.18,4]);
    if(d.ladder){const L=d.lad,x=L.x,z=L.z-L.up*.07,y0=d.lo,y1=d.hi,H=y1-y0,RC=st==='o'?[.62,.48,.22]:st==='h'?[.84,.87,.9]:st==='v'?scaleC(MT,.6):scaleC(MT,.75),hw=st==='v'?.3:.25;
      for(const s of[-1,1]){bx(x+s*hw,y0+(H+1.05)/2,z,st==='v'?.09:.06,H+1.05,st==='v'?.09:.06,RC);bx(x+s*hw,y1+1.05,z+L.up*.25,.06,.06,.56,RC);bx(x+s*hw,y1+.52,z+L.up*.5,.06,1.05,.06,RC);if(st==='o')g.set(x+s*hw,y1+1.2,z).cyl(.04,0,.18,4,[.7,.5,1],.6)}
      const nr=Math.round(H/.3);for(let k=1;k<=nr;k++){if(wk&&(k===3||k===nr-4))continue;const y=y0+k*H/(nr+.5);bx(x,y,z,hw*2,st==='v'?.06:.035,st==='v'?.08:.035,st==='h'?lit:RC,st==='h'?.5:0);if(st==='v'&&k%4===0)bx(x,y,z-L.up*.045,hw*2-.1,.04,.012,HZ,.3)}
      for(const y of[y0+H*.33,y0+H*.66])for(const s of[-1,1])bx(x+s*hw,y,z+L.up*.05,.1,.1,.14,D);
      if(st!=='h')bx(x,y0+1.5,z-L.up*.03,.02,.3,.012,GR,.8);bx(x,y0+.012,z-L.up*.5,hw*2+.5,.014,.5,HZ,.3);bx(x,y1+.012,z+L.up*.55,hw*2+.5,.014,.4,HZ,.3)}}
  // ---- crawlspace mouths and their runs
  for(const v of P.vents||[]){const ns=v.ax==='n'||v.ax==='s',w=v.w||1.4,e=ns?[1,0]:[0,1],nrm=ns?[0,1]:[1,0],FR=scaleC(MT,.5);
    for(const fc of[-1,1]){const ox=nrm[0]*fc*.24,oz=nrm[1]*fc*.24;for(const s of[-1,1])bx(v.x+e[0]*s*(w/2+.06)+ox,v.y+.52,v.z+e[1]*s*(w/2+.06)+oz,ns?.1:.06,1.04,ns?.06:.1,FR);bx(v.x+ox,v.y+1.06,v.z+oz,ns?w+.22:.06,.1,ns?.06:w+.22,FR);
      for(const s of[-1,1])bx(v.x+e[0]*s*(w/2+.06)+ox*1.1,v.y+.9,v.z+e[1]*s*(w/2+.06)+oz*1.1,.05,.05,.05,[.5,.5,.52]);bx(v.x+ox*1.1,v.y+1.2,v.z+oz*1.1,ns?.5:.02,.1,ns?.02:.5,HZ,.3)}
    const R=P.rooms[v.room];if(R){for(const y of[.3,.85])for(const s of[-1,1]){if(ns)bx(s>0?R.x1-.08:R.x0+.08,R.y+y,(R.z0+R.z1)/2,.08,.08,R.z1-R.z0-.3,y<.5?[.42,.24,.15]:scaleC(MT,.5));else bx((R.x0+R.x1)/2,R.y+y,s>0?R.z1-.08:R.z0+.08,R.x1-R.x0-.3,.08,.08,y<.5?[.42,.24,.15]:scaleC(MT,.5))}glow.push([(R.x0+R.x1)/2,R.y+.6,(R.z0+R.z1)/2,[1,.5,.2],.12,3])}}
  g.T=null}
{const o=iwBuild;iwBuild=function(P){try{if(typeof IW_ART==='object'&&IW_ART.on&&!P._tvX&&((P.vaults&&P.vaults.length)||(P.drops&&P.drops.length)||(P.vents&&P.vents.length)||(P.climbs&&P.climbs.length))){P._tvX=1;const e0=P.extra;P.extra=function(g,gl,glow,fires,K){if(e0)e0.apply(this,arguments);try{tvDress(P,g,glow)}catch(e){lrErr(e)}}}}catch(e){}return o.apply(this,arguments)}}
// ---- meshes drawn each frame
function tvMesh(k,S0){const key='tva_'+k+(k==='gear'?'':'');if(MESH[key])return MESH[key];const g=new GB(),B0=GB.prototype.box0||GB.prototype.box,bx=(x,y,z,w,h,d,c,em,q)=>{B0.call(g.set(x,y,z,q),w,h,d,c,em)},M=[.34,.36,.4],D=[.07,.075,.09],rx=cvRx(Math.PI/2);
  if(k==='grille'){bx(0,0,0,1.3,.9,.04,D);for(let i=0;i<7;i++)bx(-.52+i*.175,0,.01,.05,.78,.05,M);for(const y of[-.42,.42])bx(0,y,.01,1.3,.06,.06,M);for(const[x,y]of[[-.6,-.4],[.6,-.4],[-.6,.4],[.6,.4]])bx(x,y,.03,.05,.05,.03,[.6,.6,.62])}
  else if(k==='panel'){bx(0,0,0,1,.05,.7,M);bx(.1,.03,0,.6,.02,.4,[.2,.22,.26]);bx(-.42,0,.1,.12,.07,.4,D,0,cvRy(.3));for(let i=0;i<3;i++)bx(-.3+i*.3,.035,-.28,.1,.02,.06,[.95,.72,.1],.2)}
  else if(k==='crate'){bx(0,0,0,.8,.7,.8,[.3,.33,.24]);for(const s of[-1,1]){bx(s*.41,0,0,.03,.74,.84,D);bx(0,s*.36,0,.84,.03,.84,D)}bx(0,0,.41,.3,.2,.02,[.75,.72,.6])}
  else if(k==='cable'){for(let i=0;i<7;i++){const a=i*.5;bx(Math.cos(a)*.3,i*.09-.3,Math.sin(a)*.3,.05,.05,.34,i%3?D:[.5,.3,.15],0,cvRy(-a))}bx(.3,.36,0,.1,.1,.1,[.6,.6,.62])}
  else if(k==='shard'){g.set(0,0,0,qAxis(0,0,1,.4,q0())).cyl(.02,.3,.9,3,[.4,.42,.46]);bx(.1,-.2,0,.3,.04,.2,M,0,cvRy(.6))}
  else if(k==='pipe'){g.set(0,0,0,rx).cyl(.1,.1,1.2,7,[.42,.24,.15]);g.set(0,0,.5,rx).torus(.13,.03,8,3,D);g.set(0,0,-.62,rx).cyl(.13,.1,.08,7,D)}
  else if(k==='puff'){g.set(0,0,0).sphere(.5,5,8,[1,1,1],1)}
  g.T=null;return MESH[key]=g.upload()}
// the vent grilles: hanging by a corner until someone crawls in, then off and down
IW_ART.travFx=(H,ev,info)=>{if(!H)return;const X=H._tva||(H._tva={pop:{},vault:-9,drop:-9,lad:-9,ladUp:1,push:-9,mag:-9,magOn:0,bump:-9,land:-9,float:-9});const t=W.t;info=info||{};
  if(ev==='crawl'){for(const v of(H.Pl&&H.Pl.vents)||[])if(X.pop[v.room]==null&&Math.hypot(v.x-H.x,v.z-H.z)<3)X.pop[v.room]=t}else if(ev==='vault')X.vault=t;else if(ev==='drop')X.drop=t;else if(ev==='ladder'){X.lad=t;X.ladUp=info.up?1:0}};
IW_ART.zgFx=(H,ev,info)=>{if(!H)return;IW_ART.travFx(H,'',null);const X=H._tva,t=W.t;if(ev==='push'){X.push=t;X.pp=[H.x,(H.y||0)+((H.zg&&H.zg.h)||0)+.9,H.z]}else if(ev==='mag'){X.mag=t;X.magOn=info&&info.on?1:0}else if(ev==='bump')X.bump=t;else if(ev==='land')X.land=t;else if(ev==='float')X.float=t};
IW_ART.zgDeb=(H,rel,list,t)=>{G.disable(G.BLEND);G.depthMask(true);for(const q of list){const p=wzDebAt(H,q,t);qAxis(1,0,0,p.rx,_tvq);qMul(qAxis(0,1,0,p.ry,_tvq3),_tvq,_tvq);qMul(H.q,_tvq,_tvq2);rel(p.x,p.y,p.z,_tvq2,.6+p.w*.7);drawMesh(tvMesh(q.k),MM,[.7,.72,.76])}return true};
function tvPost(H,rel,t){const P=H.Pl,B=H.bd;if(!P)return;const cube=htUnit('cube'),X=H._tva||(IW_ART.travFx(H,'',null),H._tva);
  // grilles
  G.disable(G.BLEND);G.depthMask(true);for(const v of P.vents||[]){const ns=v.ax==='n'||v.ax==='s',R=P.rooms[v.room],into=R?(ns?Math.sign((R.z0+R.z1)/2-v.z):Math.sign((R.x0+R.x1)/2-v.x)):1,yaw=ns?(into>0?Math.PI:0):(into>0?-Math.PI/2:Math.PI/2),ox=ns?0:-into*.3,oz=ns?-into*.3:0,t0=X.pop[v.room];
    // some crawled before you came by: a seeded half are already off
    const off0=tvFr(Math.round(v.x*7+v.z*3),5)<.5&&t0==null;let u=t0==null?(off0?9:-1):t-t0;qAxis(0,1,0,yaw,_tvq);
    if(u<0){qMul(_tvq,qAxis(0,0,1,.5+.02*Math.sin(t*1.3+v.x),_tvq3),_tvq);qMul(H.q,_tvq,_tvq2);rel(v.x+ox,v.y+.5,v.z+oz,_tvq2,1);drawMesh(tvMesh('grille'),MM,[.8,.8,.82])}
    else{const k=Math.min(1,u/TVA.grille),fall=k*k,out=1.1*Math.min(1,u*2.2),y=v.y+.5-(.47)*fall+(k<1?.25*Math.sin(Math.PI*k):0);qMul(_tvq,qAxis(1,0,0,-(Math.PI/2)*fall,_tvq3),_tvq);qMul(_tvq,qAxis(0,0,1,.5+k*.9,_tvq3),_tvq);qMul(H.q,_tvq,_tvq2);rel(v.x+ox*(1+out*3)+(ns?.5*k:0),y,v.z+oz*(1+out*3)+(ns?0:.5*k),_tvq2,1);drawMesh(tvMesh('grille'),MM,[.8,.8,.82]);
      if(u<.5&&typeof iwFxSparks==='function')iwFxSparks(H,rel,v.x+ox,v.y+.9,v.z+oz,u,5)}}
  // units on the move: poses; zero-g gear and boots
  if(B){for(const u of(B.foes||[]).concat(B.allies||[])){const n=u&&u.n,F=n&&n.fig;if(!n||u.dead)continue;if(n.zgGear&&F&&!n._zgC){n._zgC=1;n.fig=null;continue}if(F&&u.trav&&F.act!=='die')F.act=u.trav==='vault'?'tvault':u.trav==='climb'?'tclimb':'tcrawl'}}
  const zg=P.zg&&P.zg.length;if(!zg&&!(X.drop>t-1))return;
  G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);
  if(zg){const Z=H.zg,e=lrEye(H,_tvv),ex=e.x,ey=e.y,ez=e.z,cp=Math.cos(H.pitch||0),fx=Math.sin(H.yaw)*cp,fy=Math.sin(H.pitch||0),fz=Math.cos(H.yaw)*cp,D=B&&B.drone,L=H._wkDL;
    // mag-boots: pads of light under everyone on them
    if(B)for(const u of(B.foes||[]).concat(B.allies||[])){if(!u||u.dead||!u.zg)continue;const y=(u.y||(P.rooms[bdRoomAt(H,u.x,u.z)]||{}).y||0)+.03;for(const s of[-1,1]){rel(u.x+Math.cos(u.yaw||0)*s*.12,y,u.z-Math.sin(u.yaw||0)*s*.12,H.q,.16,.02,.3);_tvc[0]=.25;_tvc[1]=.7;_tvc[2]=1;drawMesh(cube,MM,_tvc,ZERO3,.55+.25*Math.sin(t*5+u.x))}}
    if(Z&&Z.mag){const a=t-X.mag,k=a<.4?1+2*(1-a/.4):1;for(const s of[-1,1]){rel(H.x+Math.cos(H.yaw)*s*.14+Math.sin(H.yaw)*.1,(H.y||0)+.03,H.z-Math.sin(H.yaw)*s*.14+Math.cos(H.yaw)*.1,H.q,.2*k,.02,.34*k);_tvc[0]=.25;_tvc[1]=.7;_tvc[2]=1;drawMesh(cube,MM,_tvc,ZERO3,Math.min(1,.6*k))}}
    else if(X.mag>t-.4){const a=(t-X.mag)/.4;rel(H.x,(H.y||0)+.03,H.z,H.q,.5+a,.02,.5+a);_tvc[0]=.25;_tvc[1]=.7;_tvc[2]=1;drawMesh(cube,MM,_tvc,ZERO3,(1-a)*.6)}
    // a puff of dust off whatever you pushed from
    if(X.push>t-.9&&X.pp){const a=(t-X.push)/.9;for(let i=0;i<6;i++){rel(X.pp[0]+(tvFr(i,1)-.5)*a*1.2,X.pp[1]+(tvFr(i,2)-.5)*a*1.2-.6,X.pp[2]+(tvFr(i,3)-.5)*a*1.2,H.q,.12+a*.4);_tvc[0]=_tvc[1]=_tvc[2]=.5;drawMesh(tvMesh('puff'),MM,_tvc,ZERO3,(1-a)*.3)}}
    for(const id of P.zg){const R=P.rooms[id];if(!R)continue;const y0=R.y||0,hh=(R.h||3.6),near=ex>R.x0-6&&ex<R.x1+6&&ez>R.z0-6&&ez<R.z1+6&&Math.abs(ey-y0-1.5)<4;if(!near)continue;
      // dust: hangs in the air, drifts; bright where a torch falls on it
      for(let i=0;i<TVA.dust;i++){const px=R.x0+.3+((tvFr(i,11)*(R.x1-R.x0-.6)+t*.05*(tvFr(i,14)-.5))%(R.x1-R.x0-.6)+(R.x1-R.x0-.6))%(R.x1-R.x0-.6),pz=R.z0+.3+((tvFr(i,12)*(R.z1-R.z0-.6)+t*.05*(tvFr(i,15)-.5))%(R.z1-R.z0-.6)+(R.z1-R.z0-.6))%(R.z1-R.z0-.6),py=y0+.2+tvFr(i,13)*(hh-.4)+.1*Math.sin(t*.3+i);
        const dx=px-ex,dy=py-ey,dz=pz-ez,dl=Math.hypot(dx,dy,dz);if(dl>TVA.dustR||dl<.4)continue;let br=.06,c0=1,c1=.95,c2=.85;const dt=(dx*fx+dy*fy+dz*fz)/dl;if(dt>.86)br+=(dt-.86)/.14*.8/(1+dl*.12);
        if(L&&t-L[5]<.3){const lx=px-L[0],ly=py-L[1],lz=pz-L[2],ll=Math.hypot(lx,ly,lz),ld=(lx*Math.sin(L[3])*Math.cos(L[4])+ly*Math.sin(L[4])+lz*Math.cos(L[3])*Math.cos(L[4]))/(ll||1);if(ld>.88&&ll<10){br+=(ld-.88)/.12*.7/(1+ll*.12);c0=.6;c1=.85;c2=1}}
        rel(px,py,pz,H.q,.02+.012*tvFr(i,16));_tvc[0]=c0;_tvc[1]=c1;_tvc[2]=c2;drawMesh(cube,MM,_tvc,ZERO3,Math.min(1,br))}
      // a broken conduit on the deckhead, sparking now and then; the sparks drift, they do not fall
      {const sx=R.x0+(R.x1-R.x0)*(.3+.4*tvFr(R.x0,21)),sz=R.z0+(R.z1-R.z0)*(.3+.4*tvFr(R.z0,22)),u=(t*.35+tvFr(R.x0,23))%1;if(u<.3)for(let i=0;i<7;i++){const a=u/.3,an=i*.9+Math.floor(t*.35)*2;rel(sx+Math.cos(an)*a*1.1,y0+hh-.2-a*(.3+tvFr(i,24)),sz+Math.sin(an)*a*1.1,H.q,.03);_tvc[0]=.7;_tvc[1]=.85;_tvc[2]=1;drawMesh(cube,MM,_tvc,ZERO3,1-a)}}}
    G.disable(G.BLEND);G.depthMask(true);
    // a dead crewman adrift in each dead compartment, turning slowly
    try{for(const id of P.zg){const R=P.rooms[id];if(!R)continue;const s=tvFr(R.x0+R.z0,31),L2=iwLivery('lair','crew',Math.floor(s*4),[.6,.6,.6]),M=iwSuit(L2);if(!M||!M.std)continue;const x=wzFold(R.x0+2+s*(R.x1-R.x0-4)+t*.07,R.x0+1.2,R.x1-1.2),z=wzFold(R.z0+2+tvFr(R.z0,32)*(R.z1-R.z0-4)-t*.05,R.z0+1.2,R.z1-1.2),y=(R.y||0)+1.5+.5*Math.sin(t*.11+s*6);
        qAxis(1,0,0,1.2+t*.09,_tvq);qMul(qAxis(0,1,0,s*6+t*.06,_tvq3),_tvq,_tvq);qMul(_tvq,qAxis(0,0,1,.4,_tvq3),_tvq);qMul(H.q,_tvq,_tvq2);qRot(_tvq,0,-.9,0,_tvv);rel(x+_tvv.x,y+_tvv.y,z+_tvv.z,_tvq2,1);drawMesh(M.std,MM,[.5,.5,.52])}}catch(e){}
    return}
  G.disable(G.BLEND);G.depthMask(true)}
for(const ST of[BD_SHIP,BD_WRK]){const p=ST.def.post;ST.def.post=function(H,rel,t){const r=p?p.apply(this,arguments):undefined;try{if(IW_ART.on)tvPost(H,rel,t)}catch(e){lrErr(e)}return r}}
// ---- poses: over the debris, up the slope, through the crawlspace
{const o=iwPose;iwPose=function(act,t,ph){if(act!=='tvault'&&act!=='tclimb'&&act!=='tcrawl')return o.apply(this,arguments);const P=o.call(this,'still',t,ph),S=Math.sin,w=t*6+(ph||0),a=S(w);
  if(act==='tvault'){P.lean=.75;P.dy=.25+.1*S(w*.5);P.sL=1.5;P.sR=1.3;P.eL=.5;P.eR=.7;P.aL=.2;P.aR=.2;P.hL=1.5;P.kL=1.6;P.hR=-.5;P.kR=.4;P.hp=-.3;P.tw=.25;return P}
  if(act==='tclimb'){P.lean=.6;P.dy=-.12+.05*Math.abs(a);P.hL=.9*Math.max(0,a)+.35;P.hR=.9*Math.max(0,-a)+.35;P.kL=1.3*Math.max(0,a)+.5;P.kR=1.3*Math.max(0,-a)+.5;P.sL=1.6-1.1*Math.max(0,a);P.sR=1.6-1.1*Math.max(0,-a);P.eL=.7+.6*Math.max(0,a);P.eR=.7+.6*Math.max(0,-a);P.aL=P.aR=.2;P.hp=-.4;return P}
  P.bp=1.32;P.lift=.2;P.lean=.05;P.hp=-.75;P.hy=.2*a;P.sL=2.5+.4*a;P.sR=2.5-.4*a;P.eL=1.1-.5*a;P.eR=1.1+.5*a;P.aL=P.aR=.35;P.hL=.5*Math.max(0,a);P.hR=.5*Math.max(0,-a);P.kL=.25+1.1*Math.max(0,a);P.kR=.25+1.1*Math.max(0,-a);P.sway=.08*a;return P}}
// ---- scavengers and rivals in zero-g gear: sealed suits, a thruster pack, lit boot plates
{const o=IW_ART.folk;IW_ART.folk=function(H,n){if(n&&n.zgGear&&(n.role==='guard'||n.role==='rival'))return{role:'crew',style:'lair',vi:n.role==='rival'?1:3,kit:n.role==='rival'?'zgR':'zg',armed:1};return o.apply(this,arguments)}}
{const o=IW_ART.kit;IW_ART.kit=function(k,L,B,SP){const K=L.kit;if(K!=='zg'&&K!=='zgR')return o.apply(this,arguments);const D=L.D,J=[.5,.52,.55],C=[.3,.75,1],T=K==='zgR'?[.7,.16,.12]:[.95,.72,.1];
  if(k==='torso'){B(0,.32,-.27,.4,.5,.2,J);for(const s of[-1,1]){B(s*.24,.3,-.3,.1,.36,.14,D);B(s*.24,.1,-.3,.07,.06,.07,C,.9);B(s*.26,.5,-.2,.08,.08,.16,D)}B(0,.6,-.27,.3,.06,.16,D);B(0,.36,.15,.26,.14,.05,D);B(-.06,.37,.18,.05,.05,.012,C,1);B(.06,.37,.18,.05,.05,.012,[.3,1,.5],1);B(0,.08,0,.46,.06,.3,T,.25)}
  if(k==='head'){SP(0,.2,.1,.13,.11,.1,[.06,.1,.16],.2);B(0,.07,0,.3,.07,.3,D);B(.12,.36,.05,.05,.05,.07,[1,.95,.8],1)}
  if(k==='shin'){B(0,-.46,.04,.19,.05,.34,D);B(0,-.49,.04,.15,.012,.28,C,.9);B(0,-.2,.08,.1,.2,.03,J)}if(k==='uarmL')B(.06,-.14,0,.03,.14,.12,T,.3);if(k==='farm')B(0,-.14,0,.12,.05,.13,J)}}
// ---- yours: arms on the debris and the rungs; a slow roll of the view while you float; jolts
{const o=bdViewGun;bdViewGun=function(H,B,t,at){if(!(typeof IW_ART==='object'&&IW_ART.on&&H&&(H.vlt||H.lad)))return o.apply(this,arguments);try{const arm=bdGunMesh('arm');
    if(H.vlt){const u=clamp((t-H.vlt.t0)/H.vlt.dur,0,1),k=Math.sin(Math.PI*u);for(const s of[-1,1]){qMul(cam.q,qAxis(1,0,0,.5+.5*k,_tvq),_tvq2);qMul(_tvq2,qAxis(0,1,0,-s*.25,_tvq),_tvq2);at(s*.24,-.34-.1*k,.54-.08*k,_tvq2,.55);drawMesh(arm,MM,BD_ARM)}}
    else{const V=H.lad,u=clamp((t-V.t0)/V.dur,0,1),ph=u*6*Math.PI;for(const s of[-1,1]){const a=Math.sin(ph+(s>0?0:Math.PI));qMul(cam.q,qAxis(1,0,0,-.95,_tvq),_tvq2);qMul(_tvq2,qAxis(0,1,0,-s*.12,_tvq),_tvq2);at(s*.26,-.26+.1*a,.56,_tvq2,.55);drawMesh(arm,MM,BD_ARM)}}}catch(e){}}}
{const o=updateCamera;updateCamera=function(dt){const r=o.apply(this,arguments);try{const H=LR,X=H&&H._tva;if(H&&X&&typeof IW_ART==='object'&&IW_ART.on){const t=W.t;let roll=0,pit=0;if(H.zg&&H.zg.f){roll+=TVA.roll*Math.sin(t*.37)+TVA.roll*.5*Math.sin(t*.83+1);pit+=TVA.roll*.5*Math.sin(t*.29+2)}
      for(const[t0,amp,d]of[[X.bump,.03,.3],[X.push,.02,.35],[X.land,.035,.3],[X.drop,.04,.35]]){const a=t-t0;if(a>=0&&a<d){const k=(1-a/d)*amp;roll+=k*Math.sin(t*50);pit+=k*Math.sin(t*41+1)}}
      if(H.lad){const u=clamp((t-H.lad.t0)/H.lad.dur,0,1);roll+=.025*Math.sin(u*6*Math.PI);cam.y+=.03*Math.abs(Math.sin(u*6*Math.PI))}
      if(roll||pit){qMul(cam.q,qAxis(0,0,1,roll,_tvq),cam.q);qMul(cam.q,qAxis(1,0,0,pit,_tvq),cam.q)}}}catch(e){}return r}}
// ---- NO GRAVITY: a small tag at the top right, your height off the deck beside it
for(const ST of[BD_WRK,BD_SHIP]){const d=ST.def,o=d.bdHud;d.bdHud=function(H,c,SF){const r=o.apply(this,arguments);try{if(typeof IW_ART!=='object'||!IW_ART.on||H.panel||!H.Pl||!H.Pl.zg||!H.Pl.zg.length)return r;const Z=H.zg,inZ=wzIn(H,bdRoomAt(H,H.x,H.z));if(!inZ&&!(Z&&Z.f))return r;
    const t=W.t,x=VW-28,y=128,fl=Z&&Z.f,mag=Z&&Z.mag;c.save();c.textAlign='right';c.font=`700 11px ${SF}`;c.fillStyle=mag?'rgba(120,200,255,.9)':`rgba(159,216,255,${.65+.25*Math.sin(t*2)})`;c.fillText(mag?'MAG-BOOTS':'NO GRAVITY',x,y);
    // three dots adrift (or clamped in a row when the boots are on); the height bar
    for(let i=0;i<3;i++){const dx=x-96-i*9,dy=y-4+(mag?0:Math.sin(t*1.3+i*2)*3.5);c.beginPath();c.arc(dx,dy,2,0,TAU);c.fill()}
    if(fl){const R=H.Pl.rooms[bdRoomAt(H,H.x,H.z)],hh=R?(R.h||3.6):3.6,k=clamp(Z.h/Math.max(.5,hh-1.85),0,1);c.strokeStyle='rgba(159,216,255,.5)';c.lineWidth=1;c.strokeRect(x-3.5,y+6.5,4,34);c.fillStyle='rgba(159,216,255,.9)';c.fillRect(x-3,y+7+(1-k)*30,3,3);c.font=`500 9px ${SF}`;c.fillStyle='rgba(159,216,255,.7)';c.fillText(Z.h.toFixed(1)+' m',x-8,y+40)}
    // a faint drifting vignette at the corners
    if(fl){const g=c.createRadialGradient(VW/2,VH/2,VH*.45,VW/2,VH/2,VH*.8);g.addColorStop(0,'rgba(120,180,255,0)');g.addColorStop(1,`rgba(120,180,255,${.05+.02*Math.sin(t*.7)})`);c.fillStyle=g;c.fillRect(0,0,VW,VH)}c.restore()}catch(e){}return r}}
