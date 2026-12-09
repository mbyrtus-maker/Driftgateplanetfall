//@src 907_broodwreck.js
// ============================================================ Brood wrecks on foot (Matt's playtest, 9 Dec 2026: "Had the wreck of a
// gullet brood ship. Boarded used the wrong tileset should've been a brood tileset, failed the hack and the torch didn't work")
// A wreck of a Brood ship (a Gullet, a Hive Ship, a Prowler: S.sectors[].wrecks with side 'brood') is grown, not built:
//  - INSIDE   the flesh and chitin of the Queen's insides (the approved art in 905_broodfootmdl.js, drawn the way the test copy's
//             933_queenart.js draws her): each compartment dressed with rib arches, skin, a roof spine, veins and hanging sacs whose
//             dim glow is the only light, cover as cysts; no wall panels, deck plates, door signs or human wreck dressing.
//  - DOORS    every shut way is a living membrane: no lock to hack (no hacking puzzle, so no failed hack and no alarm from one);
//             T cuts it with the torch (the short line round a lock, never the whole frame, even after an alarm), or a breaching
//             charge blows it. A bought access code still opens every way (the dealer's route through the hulk).
//  - NO       security robots and no security console: the Brood build neither. Scavengers and rival crews still come aboard.
// The layout, the caches, the loot, the traps and the traversal are the wreck walk's own (718_wrecks.js), unchanged.
// (The torch itself: the lock at the top of a collapsed deck stood at the slope's foot height, out of reach, so neither F nor T
// worked there; fixed where the boarding places its door locks, 691_boarding.js.)
const BWK={
  // the flesh set: the Queen's insides (933_queenart.js QA.set), a little darker: this one is dead
  set:{nm:'a Brood hulk',wall:[.26,.12,.15],trim:[.55,.5,.4],floor:[.23,.11,.14],ceil:[.17,.08,.11],metal:[.17,.2,.14],dark:[.05,.06,.04],lightC:[.66,.95,.52],lightK:.3,amb:.32,hK:1,vary:.2,dado:1.1,wood:[.45,.4,.32]},
  // each compartment's dressing: the Queen's room model nearest its shape (half-width, length), stretched to fit
  rooms:{breach:[6,12],gut:[7,18],nursery:[10,22],spine:[4.5,20],cells:[8,18]},
  sty:0,ob:0,M:{},far:75};
IW_SETS.brood=BWK.set;
function bwkWreck(t){if(!t||!t.wr)return false;const w=wkWreckOf(t.sid,t.wr);return!!(w&&w.side==='brood')}
function bwkIs(H){const M=H&&H.mis;return!!(M&&M.wreck&&(M.brood||(M.lay&&M.lay.brood)))}
function bwkArt(){return typeof QFM==='object'&&QFM.ready&&!!QFM.i}
// ---- the layout: membranes for doors, no robots, no console (the wreck's seeded layout otherwise unchanged)
{const o=wkLay;wkLay=function(t,M){const L=o.apply(this,arguments);try{if(bwkWreck(t)){L.brood=1;if(M)M.brood=1;
    for(const d of L.doors)if(d.gate){d.kind='membrane';d.sname='Membrane';d.ssub='living tissue · T: torch it, or a breaching charge';d.ob=`Cut the membrane into the ${(d.la||'next compartment').toLowerCase()} (T: torch or charge)`}
    L.robots=[];L.sec=null}}catch(e){lrErr(e)}return L}}
// ---- going through: no lock to hack
{const o=bdShipUse;bdShipUse=function(H,s){if(bwkIs(H)&&s&&s.gate&&H.gates&&H.gates[s.gate]&&!H.gates[s.gate].open&&bdGK(H,s.gate)==='membrane'){
    bdSnd('doorNo');bdSay(H.bd,'A living membrane: T cuts it with the torch, or set a breaching charge');return true}return o.apply(this,arguments)}}
{const o=bdHackStart;bdHackStart=function(H,what){if(bwkIs(H)&&H.gates&&H.gates[what]&&bdGK(H,what)==='membrane')return;return o.apply(this,arguments)}}
// the torch: the short line, sealed or not (an alarm seals no tissue)
{const o=bdTorch;bdTorch=function(H){if(!bwkIs(H)||!H.gates)return o.apply(this,arguments);const s=lrNear(),g=s&&s.gate&&H.gates[s.gate];if(!g||!g.sealed||bdGK(H,s.gate)!=='membrane')return o.apply(this,arguments);
  g.sealed=false;try{return o.apply(this,arguments)}finally{g.sealed=true}}}
// the line at the top: the membrane's own words, read as a lock's (so the lines added after it, such as which deck the core is on, stay)
{const o=bdObjective;bdObjective=function(H){if(!bwkIs(H))return o.apply(this,arguments);BWK.ob=1;try{return o.apply(this,arguments)}finally{BWK.ob=0}}}
{const o=bdGK;bdGK=function(H,id){const k=o.apply(this,arguments);return BWK.ob&&k==='membrane'?'lock':k}}
// a word on the way in
{const o=wkWreckInit;wkWreckInit=function(H){const r=o.apply(this,arguments);try{if(bwkIs(H)&&H.bd)bdSay(H.bd,'A Brood hulk: grown, not built. No locks to pick: T torches a membrane, or set a charge')}catch(e){lrErr(e)}return r}}
// ---- the look: the flesh set while its plan is made, the Queen's dressing, no human art
{const o=iwStyle;iwStyle=function(owner){if(BWK.sty){let acc=[.6,.9,.35];try{acc=hexRGB(sideCol('brood'))}catch(e){}return Object.assign({},BWK.set,{key:'brood',acc,rich:0})}return o.apply(this,arguments)}}
// a model's triangles into a mesh builder (as 933_queenart.js's qaTris: metres, placed, turned, stretched; the Brood palette)
function bwkTris(name,g,x,y,z,yaw,sx,sy,sz){const M=QFM.i[name];if(!M)return g;const n=M.n,P=new Int16Array(QFM.b,M.o,n*9),R=new Uint8Array(QFM.b,M.o+n*18,n),SH=new Uint8Array(QFM.b,M.o+n*19,n),
    Q=BWK.pal||(BWK.pal=broodPal(hexRGB(sideCol('brood')))),k=M.h/32767,c=M.c,sn=Math.sin(yaw||0),cs=Math.cos(yaw||0),X=sx===undefined?1:sx,Y=sy===undefined?X:sy,Z=sz===undefined?X:sz,v=[0,0,0,0,0,0,0,0,0],d=g.d;x=x||0;y=y||0;z=z||0;
  for(let t=0;t<n;t++){const o=t*9;for(let j=0;j<3;j++){const lx=(P[o+j*3]*k+c[0])*X,ly=(P[o+j*3+1]*k+c[1])*Y,lz=(P[o+j*3+2]*k+c[2])*Z;v[j*3]=x+lx*cs+lz*sn;v[j*3+1]=y+ly;v[j*3+2]=z-lx*sn+lz*cs}
    const ux=v[3]-v[0],uy=v[4]-v[1],uz=v[5]-v[2],wx=v[6]-v[0],wy=v[7]-v[1],wz=v[8]-v[2];let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    const r=R[t],col=Q.c[r]||Q.c[0],sh=SH[t]/100,em=Q.e[r]||0,cr=col[0]*sh,cg=col[1]*sh,cb=col[2]*sh;for(let j=0;j<3;j++)d.push(v[j*3],v[j*3+1],v[j*3+2],nx,ny,nz,cr,cg,cb,em)}
  return g}
function bwkMesh(name){return BWK.M[name]||(BWK.M[name]=QFM.i[name]?bwkTris(name,new GB()).upload():null)}
// a model's size (as qaExt): x centred, y from the floor, z from 0
function bwkExt(n){const I=QFM.i[n];if(I.bwExt)return I.bwExt;const k=I.h/32767,P=new Int16Array(QFM.b,I.o,I.n*9);let x=0,y=0,z=0;for(let i=0;i<P.length;i+=3){x=Math.max(x,Math.abs(P[i]*k+I.c[0]));y=Math.max(y,P[i+1]*k+I.c[1]);z=Math.max(z,P[i+2]*k+I.c[2])}return I.bwExt=[Math.round(x*2),Math.round(y*2)/2,Math.round(z)]}
function bwkRoomModel(R){const w=(R.x1-R.x0)/2,d=R.z1-R.z0;let best='breach',bd=1e9;for(const k in BWK.rooms){const[hw,len]=BWK.rooms[k],e=Math.abs(Math.log(w/hw))+Math.abs(Math.log(d/len));if(e<bd){bd=e;best=k}}return'qf_room_'+best}
function bwkExtra(P){return(g,gl,glow,fires,K)=>{const{bx}=K,S0=P.S;g.T=null;
  // the compartments (not the collapsed decks, deck holes or crawlspaces: their own slopes and ledges stay bare flesh)
  for(const R of P.rl){const Lr=P.lay&&P.lay.rooms.find(q=>q.id===R.id);if(!Lr||Lr.stair||Lr.climb||Lr.crawl||Lr.drop||Lr.lift)continue;const n=bwkRoomModel(R),I=QFM.i[n];if(!I)continue;
    const w=R.x1-R.x0,d=R.z1-R.z0,cx=(R.x0+R.x1)/2,mw=bwkExt(n),sx=w/mw[0],sy=R.h/mw[1],sz=d/mw[2];bwkTris(n,g,cx,R.y||0,R.z0,0,sx,sy,sz);
    // its sacs, dimmed: the hulk is dying
    for(const q of I.lamps||[])glow.push([cx+q[0]*sx,(R.y||0)+q[1]*sy,R.z0+q[2]*sz,S0.lightC,q[3]*S0.lightK,q[4]])}
  for(const c of P.cv||[]){const[x,z,w,d,h,y0]=c;bwkTris('qf_cyst',g,x,y0||0,z,0,w*1.06,h,d*1.06)}
  // every doorway: a collar of bone over the frame
  for(const D of P.doors){const hz=D.ax==='n'||D.ax==='s',h=D.top-D.y,w=D.w,C=[.48,.45,.36];for(const s of[-1,1]){if(hz)bx(D.c+s*(w/2+.13),D.y+h/2,D.z,.42,h,.68,C);else bx(D.x,D.y+h/2,D.c+s*(w/2+.13),.68,h,.42,C)}
    if(hz)bx(D.c,D.top+.16,D.z,w+.68,.36,.68,C);else bx(D.x,D.top+.16,D.c,.68,.36,w+.68,C)}
  // the way out: the torn hull you came in by, your ship's light beyond it
  {const r=P.lay&&P.lay.ring||[0,0];bwkTris('qf_tear',g,r[0],0,r[1]-.1,0,1,1,1);glow.push([r[0],1.6,r[1]-1.2,[1,.5,.2],.7,5])}}}
{const o=bdShipPlan;bdShipPlan=function(H){if(!bwkIs(H))return o.apply(this,arguments);let P;BWK.sty=1;try{P=o.apply(this,arguments)}finally{BWK.sty=0}
  try{P.bw=1;if(bwkArt()){for(const R of P.rl){R.bare=1;R.nolamp=1;R.dcol=P.S.metal}for(const D of P.doors){D.la=null;D.lb=null}P.props=P.props.filter(p=>p.k!=='console');P.extra=bwkExtra(P)}}catch(e){lrErr(e)}return P}}
// the room mesh: no prop art, wall forms or painted plates (the flesh is the dressing); no wall textures
{const o=iwBuild;iwBuild=function(P){if(!P||!P.bw||!bwkArt()||typeof IW_ART!=='object')return o.apply(this,arguments);const on=IW_ART.on;IW_ART.on=false;try{return o.apply(this,arguments)}finally{IW_ART.on=on}}}
{const o=lrDrawRoom;lrDrawRoom=function(){if(!(LR&&LR.Pl&&LR.Pl.bw&&bwkArt()&&typeof WKLOOK==='object'))return o.apply(this,arguments);const k=WKLOOK.tx,a=k[0];k[0]=0;try{return o.apply(this,arguments)}finally{k[0]=a}}}
// ---- the membranes (as 933_queenart.js draws hers): whole, cut through, or torn by a charge; the torch's line on the one being cut
{const o=bdGateOpen;bdGateOpen=function(H,id){try{if(bwkIs(H)&&H.gates&&H.gates[id]&&!H.gates[id].open){const c=H.bd&&H.bd.cut;H.gates[id].bwHow=c&&c.id===id?'cut':'blown';if(arguments[2]==='Cut through: the panel drops')arguments[2]='Cut through: the membrane falls open';else if(arguments[2]==='The door is blown')arguments[2]='The membrane is torn open'}}catch(e){}return o.apply(this,arguments)}}
function bwkMembranes(H,rel,t){const B=H.bd,cube=htUnit('cube'),q1={x:0,y:0,z:0,w:1},q2={x:0,y:0,z:0,w:1},em=new Float32Array(3);
  for(const D of H.Pl.doors){if(!D.gate||bdGK(H,D.gate)!=='membrane')continue;const g=H.gates[D.gate];if(!g||Math.hypot(D.x-H.x,D.z-H.z)>BWK.far||Math.abs((D.y||0)-H.y)>7)continue;
    const m=bwkMesh(g.open?(g.bwHow==='cut'?'qf_door_cut':'qf_door_blown'):'qf_door');if(!m)continue;const ns=D.ax==='n'||D.ax==='s',top=(D.top||2.7)-(D.y||0),pu=g.open?0:.02+.015*Math.sin(t*1.1+D.x);
    qMul(H.q,qAxis(0,1,0,ns?0:Math.PI/2,q1),q2);rel(D.x,D.y||0,D.z,q2,((D.w||2.4)/2+.42)/1.7,(top+.5)/3.3,1.7);em[0]=pu*.5;em[1]=pu;em[2]=pu*.2;drawMesh(m,MM,ONE3,em);
    const c=B&&B.cut;if(c&&c.id===D.gate&&!g.open){const off=c.sd*.16,at=(u,v,sx,sy,col,e)=>{if(c.ns)rel(D.x+u,D.y+v,D.z+off,H.q,sx,sy,.02);else rel(D.x+off,D.y+v,D.z+u,H.q,.02,sy,sx);drawMesh(cube,MM,col,e)};
      for(let i=1;i<c.P.length;i++){const a=c.P[i-1],b=c.P[i],hz=Math.abs(b[0]-a[0])>Math.abs(b[1]-a[1]),L0=c.L[i-1],L1=c.L[i],k=clamp((c.d-L0)/(L1-L0),0,1);
        for(let j=0;j<8;j++){const u0=(j+.25)/8,u1=(j+.75)/8;if(u1<=k)continue;const mm=(Math.max(u0,k)+u1)/2,ln=(u1-Math.max(u0,k))*(L1-L0);at(a[0]+(b[0]-a[0])*mm,a[1]+(b[1]-a[1])*mm,hz?ln:.035,hz?.035:ln,[.8,1,.5],[.3,.5,.12])}
        if(k>0){const mm=k/2,ln=k*(L1-L0);at(a[0]+(b[0]-a[0])*mm,a[1]+(b[1]-a[1])*mm,hz?ln:.07,hz?.07:ln,[.1,.05,.04],[.5,.9,.2])}}
      const p=bdCutAt(c,c.d),f=c.on?1+.5*Math.sin(t*40):.5;at(p[0],p[1],.1*f,.1*f,[1,1,.8],[1,.9,.6]);if(c.on)for(let j=0;j<5;j++){const a=(t*13+j*1.7)%1,an=j*2.4+t*3;at(p[0]+Math.cos(an)*a*.35,p[1]-a*.5+Math.sin(an)*a*.15,.025,.025,[1,.8,.4],[1,.7,.3])}}}}
// the live pass: the membranes read open for the stand-in slabs' and the door leaves' draw, then are drawn here
{const d=BD_WRK.def,o=d.live;d.live=function(H,rel,t){if(!bwkIs(H)||!bwkArt()||!H.gates||!H.Pl)return o?o.apply(this,arguments):undefined;const hid=[];
  for(const D of H.Pl.doors){const g=D.gate&&H.gates[D.gate];if(g&&!g.open&&bdGK(H,D.gate)==='membrane'){g.open=true;hid.push(g)}}let r;try{r=o?o.apply(this,arguments):undefined}finally{for(const g of hid)g.open=false}
  try{bwkMembranes(H,rel,t)}catch(e){lrErr(e)}return r}}
