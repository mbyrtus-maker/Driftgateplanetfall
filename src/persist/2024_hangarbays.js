//@src persist/2024_hangarbays.js
// ============================================================ Every ship has its own hangar bay (Matt, 23 Dec 2026; persistent galaxy only)
// Matt, with a picture of a corvette sticking out of a hangar wall: "Its about the corvette bleeding through the walls, while its
// berthed", then: "Also each bay should be unique and able to see from the walk around. Depots should probably start with two
// bays."
// What it was: the Station hangar wing's Second deck was sized by the last two crews' ships. With a Mining Barge (225 m across)
// among them it grew over the whole hangar, and its west wall cut through the stored corvette.
//  - Bay 1 is the hangar, for the ship you fly. Each stored ship has a walled bay of its own beside it: Bay 2 to the west, Bay 3 to
//    the east, and so on outward. Bay 2 always stands, empty (or with a visiting hull at a public station) when you store nothing.
//  - The walls between bays have a wide doorway and long windows, so you see from bay to bay and walk through.
//  - Every bay has its own colour, clutter, painted number, docking field, sign and berth console (Ship > Shipyard).
//  - The Second deck takes only crews' ships that fit it, side by side, and stays behind the hangar. Bigger ones are named on its
//    sign as moored outside.
// Nothing here is saved or sent: every screen lays the bays out from its own pilot's stored ships, as before.
const HB={on:true,cx:null,fit:38,wall:.4,door:7,dtop:5,win:[1.1,5.6]};
const HB_COL=[[.35,.8,1],[1,.55,.12],[.35,1,.5],[1,.3,.42],[.72,.5,1],[1,.85,.2],[.2,1,.9],[1,.45,.85]];
function hbShips(R,P,own){return own?(P.ships||[]).filter(r=>r&&(!r.at||r.at===R.sid)):[]}
function hbOwn(R,P){return R.owner!=='player'||drRole(R,P)==='owner'}
function hbName(P,r){let n=r.cls;try{n=hullName(P.faction,r.cls)||CLASSES[r.cls].name}catch(e){try{n=CLASSES[r.cls].name}catch(x){}}return n}
// the bays beside the hangar: whose ship, its hull, and the bay's size
function hbList(R,P){const own=hbOwn(R,P),L=hbShips(R,P,own).map(r=>({r,h:drHull(r.cls,r.tiers,r.tune,r.cvm),n:hbName(P,r)})).filter(q=>q.h);
  if(!L.length){let v=null;if(R.owner!=='player'){const c=['striker','freighter','heavy'].filter(k=>CLASSES[k]);v=drHull(c[prHash('hb'+R.sid)%c.length])}L.push({h:v,vis:!!v,n:v?'A visiting ship':''})}
  L.forEach((q,i)=>{q.id='bay'+(i+2);q.no=i+2;q.s=i%2?1:-1;q.col=HB_COL[(i+1)%HB_COL.length];q.X=q.h?Math.max(15,Math.ceil(q.h.hw+6.5)):16;q.HH=Math.ceil(Math.max(17,q.h?q.h.top+6:0))});return L}
// where a doorway stands on the wall x = s*X between z0 and z1: clear of all that blocks the floor, as near the middle as may be
function hbDoorZ(P,x,z0,z1){const hw=HB.door/2+.9,mid=(z0+z1)/2;let best=null,bd=1e9;for(let z=z0+hw+1;z<=z1-hw-1;z+=.5){const d=Math.abs(z-mid);if(d>=bd)continue;
    if(P.sol.some(q=>Math.abs(q[4])<.5&&Math.abs(q[0]-x)<q[2]+4.2&&Math.abs(q[1]-z)<q[3]+hw))continue;best=z;bd=d}return best===null?mid:best}
// windows along the rest of that wall, in lengths of about 9 m with a pier between
function hbWins(dz,z0,z1){const o=[],hw=HB.door/2+1.4,run=(a,b)=>{const L=b-a;if(L<3)return;const n=Math.max(1,Math.round(L/10)),w=(L-(n-1)*1.4)/n;for(let i=0;i<n;i++)o.push([a+i*(w+1.4),a+i*(w+1.4)+w])};run(z0,dz-hw);run(dz+hw,z1);return o}
// open a wall between room A (its side sd) and room B (its side op): the doorway, the windows, and nothing standing before them
function hbOpen(P,A,B,sd,x,z0,z1,la,lb){const dz=hbDoorZ(P,x,z0,z1),op=sd==='e'?'w':'e',W=hbWins(dz,z0,z1);P.door(A.id,B.id,dz,HB.door,{top:HB.dtop,la,lb});
  for(const[a,b]of W){const g=[a,b,HB.win[0],HB.win[1],1];A.gaps[sd].push(g.slice());B.gaps[op].push(g.slice())}
  const O=W.map(w=>[w[0],w[1],HB.win[1]]);O.push([dz-HB.door/2-.5,dz+HB.door/2+.5,HB.dtop+1.2]);return{dz,W,O,x:(A.x0+A.x1)/2<(B.x0+B.x1)/2?(A.x1+B.x0)/2:(A.x0+B.x1)/2}}
function hbBays(P,c){const{X,D}=c,L=HB.cx.L,Hg=P.rooms.hangar,S0=P.S;c.hbO={'-1':[],'1':[]};P.hb=L;P.hbC=c;const last={'-1':{R:Hg,o:c},'1':{R:Hg,o:c}};
  for(const b of L){const s=b.s,near=last[s],x1=s<0?near.R.x0-HB.wall:near.R.x1+HB.wall,cx=x1+s*b.X,nm=`Bay ${b.no}`;b.cx=cx;b.D=D;
    const Rm=P.room(b.id,b.n?`${nm} · ${b.n}`:nm,cx-b.X,cx+b.X,-D,0,0,b.HH,{fcol:scaleC(mixC(S0.floor,b.col,.12),.62),wcol:mixC(S0.wall,scaleC(b.col,.6),.22),dcol:mixC(S0.dark,b.col,.4),nofl:1,cell:2.8,arm:Hg.arm,lsp:15,lk:1,lr:17,nolamp:1});P.names[b.id]=Rm.name;
    b.mw=Math.min(b.X-1.4,Math.max(11,b.h?b.h.hw+3:0));b.mh=Math.min(b.HH-2.5,Math.max(11,b.h?b.h.top+3:0));Rm.gaps.s.push([-b.mw+cx,b.mw+cx,0,b.mh]);
    b.c={X:b.X,D,HH:b.HH,mw:b.mw,mh:b.mh,S:Object.assign({},S0,{acc:b.col,key:S0.key==='unbound'?'unbound':'bay'}),keep:[{s:-s,z0:-D,z1:0}],back:6,hbO:{'-1':[],'1':[]}};
    const zb=near.R===Hg?-D+Math.max(3,(c.back||8)-2):-D+3,q=hbOpen(P,near.R,Rm,s<0?'w':'e',s<0?near.R.x0:near.R.x1,zb,-3,nm,near.R===Hg?'Bay 1 · your ship':near.R.name);b.op=q;
    near.o.hbO[s].push(...q.O);b.c.hbO[-s].push(...q.O);near.o.keep.push({s,z0:-D,z1:0});last[s]={R:Rm,o:b.c}}
  // what stands in each bay: the ship on its cradle or a painted berth, the berth console by the door, and its own clutter
  for(const b of L){const hl=b.h?b.h.hl:12,hw=b.h?b.h.hw:9,z=b.h?-Math.max(b.h.hl+9,Math.min(D*.5,b.h.hl+14)):-D*.5,sp={x:b.cx,z};b.sp=sp;const own=!!b.r;
    if(b.h){P.hulls.push({sp,h:b.h});P.dyn.push([sp.x,sp.z,b.h.lw,b.h.ll]);P.prop('cradle',sp.x,sp.z,0,0,{w:Math.max(2,b.h.lw),d:b.h.ll});P.sign(sp.x,b.h.top+1.4,sp.z,b.n,{t2:own?`Bay ${b.no} · ${R0own()?'your ship':'your ship, stored here'}`:`Bay ${b.no} · public berth`,far:60,col:'#bfe9ff',room:b.id})}
    else{P.prop('outline',sp.x,sp.z,0,0,{w:18,d:24});P.sign(sp.x,1.8,sp.z,'Berth open',{t2:`Bay ${b.no} · store a ship and it stands here`,far:60,col:'#bfe9ff',room:b.id})}
    const tx=b.cx-b.s*(b.X-2.6),tz=-D+1.3;P.prop('console',tx,tz,0,0,{c:b.col});P.stn(b.id+'t',tx,tz+1.2,0,tx,tz,`Bay ${b.no} console`,b.r?`${b.n} · fly, sell or fit a stored ship`:'your stored ships and the yard\'s hulls',{tab:'ship',label:'Shipyard',ly:2.4,hc:b.col,hcs:'#cfe8ff'});
    const Q={seed:(P.seed||7)+b.no*17,prop:(k,x,z1,y,yaw,a)=>P.prop(k,x+b.cx,z1,y,yaw,a)};HB.raw(Q,b.c);b.hw=hw;b.hl=hl}}
function R0own(){return HB.cx&&HB.cx.R.owner==='player'}
HB.raw=iwHangar;HB.shell=iwHangarShell;
{const o=iwHangar;iwHangar=function(P,c){if(HB.cx&&!HB.cx.done&&P.rooms&&P.rooms.hangar){HB.cx.done=1;try{hbBays(P,c)}catch(e){lrErr(e)}}return o.apply(this,arguments)}}
{const o=drStored;drStored=function(){return HB.cx?[]:o.apply(this,arguments)}}
// ---- the hangar's shell, kept off the doorways and windows (c.hbO: [z0, z1, top] by side), and moved to a bay's own place
function hbShellK(g,glow,K,c,cx){const X=c.X,hit=(x,z,d)=>{const O=c.hbO&&c.hbO[x<0?-1:1];let t=0;if(O)for(const q of O)if(z+d/2>q[0]-.15&&z-d/2<q[1]+.15)t=Math.max(t,q[2]);return t};
  const bx=(x,y,z,w,h,d,col,em,q)=>{if(Math.abs(x)+w/2>X-1.45&&w<3&&d<6){const t=hit(x,z,d);if(t){if(w>2)return NUL;const a=y-h/2,b=y+h/2;if(a<t+.2){if(b<t+1)return NUL;h=b-t-.2;y=b-h/2}}}return K.bx(x+cx,y,z,w,h,d,col,em,q)},NUL={box(){return NUL},cyl(){return NUL},cone(){return NUL},set(){return NUL}};
  const g2={set:(x,y,z,q)=>Math.abs(x)>X-1&&y<9&&hit(x,z,1)&&y>1&&!q?NUL:g.set(x+cx,y,z,q),get T(){return g.T},set T(v){g.T=v}};
  return[g2,{push:q=>glow.push([q[0]+cx,...q.slice(1)])},Object.assign({},K,{bx})]}
{const o=iwHangarShell;iwHangarShell=function(g,gl,glow,K,c){if(!c||!c.hbO)return o.apply(this,arguments);const[g2,gw,K2]=hbShellK(g,glow,K,c,0);return o.call(this,g2,gl,gw,K2,c)}}
// a bay's shell, mouth, floor paint and lettering
function hbDraw(g,gl,glow,K,P,b){const{bx,lamp,v}=K,S0=P.S,c=b.c,{X,D,HH,mw,mh}=c,cx=b.cx,A=b.col,ST=S0.metal,WM=S0.lightC;const[g2,gw,K2]=hbShellK(g,glow,K,c,cx);HB.shell(g2,gl,gw,K2,c);
  for(const s of[-1,1])bx(cx+s*(mw+.9),mh/2,-.5,1.8,mh,1,ST);bx(cx,mh+.9,-.5,2*mw+3.6,1.8,1,ST);bx(cx,mh+.9,-1.02,mw*1.2,.5,.06,A,.85);
  const n=Math.max(2,Math.round(D/15));for(const s of[-1,1])for(let i=0;i<n;i++)lamp(cx+s*(X-1.2),7.5,-D*(i+.5)/n,.8,11);
  // the berth, painted in the bay's own colour, and the lane out
  const w=b.hw+1.2,l=b.hl+1.2,z=b.sp.z;for(const s of[-1,1]){bx(cx+s*w,.014,z,.22,.02,2*l,A,.85);bx(cx,.014,z+s*l,2*w,.02,.22,A,.85)}for(let q=-4;q>z+l+1;q-=3)bx(cx,.012,q,.2,.02,1.5,WM,.8);
  // the number, large on the back wall and either side of the doorways, small over each window run
  const T=(t,x,y,zz,ux,uz,nx,nz,h,m)=>iwText(g,t,x,y,zz,ux,uz,nx,nz,h,m,A);const yb=Math.min(HH-4,10.5);bx(cx,yb,-D+.5,Math.min(2*X-4,15),4.4,.9,scaleC(S0.dark,.8));bx(cx,yb-2.35,-D+.96,Math.min(2*X-4,15),.14,.12,A,.9);T(`BAY ${b.no}`,cx,yb,-D+1,1,0,0,1,3,Math.min(2*X-6,13));glow.push([cx,yb,-D+3,A,.35,9]);
  if(b.n){const w=Math.min(2*X-4,15);bx(cx,yb-3.2,-D+.5,w,1.3,.86,scaleC(S0.dark,.8));T(b.n,cx,yb-3.2,-D+.96,1,0,0,1,.75,w-1)}}
// the openings themselves: a deep frame through both walls, so the gap between them never shows, and the bay's name over the door
function hbFrames(g,K,P,b){const{bx}=K,q=b.op,DK=P.S.dark,MT=P.S.metal,x=q.x,[y0,y1]=HB.win,sg=b.s;for(const[a,e]of q.W){const m=(a+e)/2,l=e-a;bx(x,y0-.14,m,.86,.28,l+.3,MT);bx(x,y1+.14,m,.86,.28,l+.3,MT);for(const zz of[a-.14,e+.14])bx(x,(y0+y1)/2,zz,.86,y1-y0+.5,.28,MT);for(const s of[-1,1])bx(x+s*.44,y1+.14,m,.04,.08,l,b.col,.9)}
  // lettering on both faces, above the walkway: the hangar's side names this bay, this bay's side names where the door leads
  const y=11.4;for(const s of[-1,1]){const f=x+s*.42,t=s===-sg?`BAY ${b.no}`:(b.no<4?'BAY 1':`BAY ${b.no-2}`),col=s===-sg?b.col:b.no<4?P.S.acc:(P.hb.find(e=>e.no===b.no-2)||b).col;bx(f,y,q.dz,.1,2.3,8.6,scaleC(DK,.8));bx(f+s*.02,y-1.2,q.dz,.1,.1,8.6,col,.9);iwText(g,t,f+s*.08,y,q.dz,0,-s,s,0,1.6,8,col)}}
// ---- the plan
function hbFits(q){const h=q&&drHull(q.cls);return!!h&&h.hw<=HB.fit&&h.hl<=HB.fit-3}
function hbDeck(P,R,big){const dk=P.rooms.deck2;if(!dk)return;const E=P.hulls.filter(e=>e.sp.x>dk.x0&&e.sp.z>dk.z0&&e.sp.z<dk.z1&&e.sp.z<P.rooms.hangar.z0&&!e.hb),zm=(dk.z0+dk.z1)/2,back=P.rooms.hangar.z0;
  let l=10;const ws=E.map(e=>{l=Math.max(l,e.h.hl+2);return Math.max(8,e.h.hw+2)}),Ld=2*l+6,z=Math.min(back-1.5-Ld/2,Math.max(zm,back-88.5+Ld/2)),old=E.map(e=>[e.sp.x,e.sp.z]);let x=dk.x0+3;
  E.forEach((e,i)=>{e.sp.x=x+ws[i];e.sp.z=z;x+=2*ws[i]});dk.x1=x+3;dk.z0=z-Ld/2;dk.z1=z+Ld/2;const mx=(dk.x0+dk.x1)/2;
  for(const p of P.props){if(p.k==='cradle'&&p.y===-3){const i=old.findIndex(q=>Math.abs(q[0]-p.x)<.01&&Math.abs(q[1]-p.z)<.01);if(i>=0){p.x=E[i].sp.x;p.z=z;old[i]=[1e9,0]}}
    else if(p.k==='deckdress'){p.x=mx;p.z=z;p.a.hw=(dk.x1-dk.x0)/2;p.a.hl=Ld/2;p.a.pads=E.map(e=>[e.sp.x-mx,0,e.h.hw+1,e.h.hl+1])}}
  P.deck2={x0:dk.x0,x1:dk.x1,z0:dk.z0,z1:dk.z1,y:-3,h:dk.h};
  if(big.length){const s=P.signs.find(q=>q.t==='Second deck');if(s){const t=big.map(c=>c.name).join(' · ')+(big.length>1?' are moored outside, too big for the deck':' is moored outside, too big for the deck');s.t2=s.t2==='no crews yet'?t:`${s.t2} · ${t}`}}}
{const o=DR_SITE.def.plan;DR_SITE.def.plan=function(H){const R=H.R;if(!HB.on||!R)return o.apply(this,arguments);const me=H.me,crew=R.crew;let P=null,big=[];
    try{const L=hbList(R,S.player);HB.cx={R,L,done:0};let hl=0;for(const b of L)if(b.h)hl=Math.max(hl,b.h.hl-4);
      if(me&&hl>me.hl)H.me=Object.assign({},me,{hl});if(crew&&crew.length){const l2=crew.slice(-2);big=l2.filter(c=>!hbFits(c));if(big.length)R.crew=crew.filter(hbFits)}
      P=o.apply(this,arguments)}finally{H.me=me;if(crew)R.crew=crew;HB.cx=null}
    try{if(P.hulls[0]&&me)P.hulls[0].h=me;hbDeck(P,R,big);
      const x0=P.extra;P.extra=function(g,gl,glow,fires,K){const r=x0.apply(this,arguments);for(const b of P.hb||[])try{hbDraw(g,gl,glow,K,P,b);hbFrames(g,K,P,b)}catch(e){lrErr(e)}
        try{const D=P.hgc.D,A=P.S.acc,sx=Math.min(P.hgc.X-7,18);for(const s of[-1,1])iwText(g,'BAY 1',s*(P.hgc.mw+(P.hgc.X-P.hgc.mw)/2),Math.min(P.hgc.HH-3,9),-1.15,-1,0,0,-1,1.6,Math.max(4,P.hgc.X-P.hgc.mw-1),A)}catch(e){lrErr(e)}return r}}catch(e){lrErr(e)}
    return P}}
{const o=DR_SITE.def.key;DR_SITE.def.key=function(H){let k=o.apply(this,arguments);try{const P=S.player,R=H.R,m=r=>r.cls+(r.cvm?JSON.stringify(r.cvm):'');k+='|hb:'+(P.cls==='corvette'&&P.cvm?JSON.stringify(P.cvm):'')+':'+hbShips(R,P,hbOwn(R,P)).map(m).join(',')}catch(e){}return k}}
// ---- each bay's own field across its mouth
{const o=lrFieldDraw;lrFieldDraw=function(H,F,rel,t){o.apply(this,arguments);const L=H.Pl&&H.Pl.hb;if(!L||F!==(H.rm&&H.rm.field))return;if(!H.hbF)H.hbF=L.map(b=>b.mw?lrFieldMesh(b.mw,b.mh,-.9,mixC(b.col,[.45,.8,1],.45)):null);
    L.forEach((b,i)=>{const f=H.hbF[i];if(f&&Math.abs(b.cx-H.x)<260)o(H,f,(x,y,z,q,a,c,d)=>rel(x+b.cx,y,z,q,a,c,d),t+b.no*1.7)})}}
{const o=lrFreeMeshes;lrFreeMeshes=function(H){if(H&&H.hbF){for(const f of H.hbF)if(f)for(const m of[f.pane,f.rim])try{G.deleteBuffer(m.buf)}catch(e){}H.hbF=null}return o.apply(this,arguments)}}
