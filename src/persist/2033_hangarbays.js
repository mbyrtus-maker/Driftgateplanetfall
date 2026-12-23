//@src persist/2033_hangarbays.js
// ============================================================ Every pilot has their own hangar bay (Matt, 23 Dec 2026; persistent galaxy only)
// Matt, with a picture of a corvette sticking out of a hangar wall: "Its about the corvette bleeding through the walls, while its
// berthed", then: "Also each bay should be unique and able to see from the walk around. Depots should probably start with two
// bays.", and on a first version with a bay for each stored ship: "I mean each pilot would have their own bay that could be viewed
// when you walk around not that each berth ship was bayed. I dont need that".
// What the bleeding was: the Station hangar wing's Second deck was sized by the last two crews' ships. With a Mining Barge (225 m
// across) among them it grew over the whole hangar, and its west wall cut through the stored corvette.
//  - The hangar is your own bay: the ship you fly, and your stored ships on their cradles as before.
//  - Every other pilot docked at the same Depot or Station has a walled bay beside it, with the ship they fly at true size and in
//    their colours: the first to the west, the next to the east, and so on outward (HB.max at most). One bay always stands open for
//    the next pilot, so a Depot starts with two.
//  - The walls between bays have a wide doorway and long windows, so you see from bay to bay and walk through.
//  - Every bay has its own colour, clutter, painted name, docking field and sign.
//  - The Second deck takes only crews' ships that fit it, side by side, and stays behind the hangar. Bigger ones are named on its
//    sign as moored outside.
//  - Bays follow who is docked while you walk: when one fills or empties the place is laid out again round you, and you stay where
//    you stood in your room.
// Nothing here is saved, and nothing new is sent: every screen already has the other pilots' records (S.pilots, MP.roster). Each
// screen's hangar is its own pilot's bay, so 1817_walkpeers.js sends a place in a bay by whose bay it is, from the ship's middle.
const HB={on:true,cx:null,fit:38,wall:.4,door:7,dtop:5,win:[1.1,5.6],max:6,slot:{}};
const HB_COL=[[.35,.8,1],[1,.55,.12],[.35,1,.5],[1,.3,.42],[.72,.5,1],[1,.85,.2],[.2,1,.9],[1,.45,.85]];
// the other pilots docked here now, online (the galaxy server's own pilot, r[5], flies nothing and has no bay)
function hbPilots(sid){const o=[];if(!NET.on)return o;const me=drKey(pkeyOf(S.player));for(const r of MP.roster||[]){if(!r||r[0]===me||r[5]||r[3]!==sid||!r[4])continue;const Q=S.pilots&&S.pilots[r[0]];if(!Q||Q.docked!=='station'||Q.sector!==sid||!CLASSES[Q.cls])continue;o.push({pid:r[0],Q,name:String(r[1]||Q.name||'pilot')})}return o}
// which bay each has: a pilot keeps their bay while they stay, so nobody else's moves when one leaves
function hbSlots(sid){const L=hbPilots(sid),M=HB.slot[sid]||(HB.slot[sid]={}),used=new Set();for(const k in M)if(!L.some(p=>p.pid===k))delete M[k];else used.add(M[k]);
  const o=[];for(const p of L){if(M[p.pid]===undefined){let i=0;while(used.has(i))i++;if(i>=HB.max)continue;M[p.pid]=i;used.add(i)}o[M[p.pid]]=p}
  if(!o.length)o.push(null);for(let i=0;i<o.length;i++)if(!o[i])o[i]=null;if(o.every(Boolean)&&o.length<HB.max)o.push(null);return o}
// another pilot's ship, as it is drawn in flight (their faction's or company's hull and colour)
function hbHull(p){const Q=p.Q;try{const e={type:'ship',alive:true,rp:p.pid,side:Q.faction,fac:Q.faction,cls:Q.cls,tiers:Q.tiers||{},tune:Q.tune||{},cvm:Q.cvm};let f=Q.faction;try{f=meshFac(e)}catch(x){}
    let rad=CLASSES[Q.cls].radius||12;try{rad=shipStats(Q.faction,Q.cls,Q.tiers||{},Q.tune||{}).radius||rad}catch(x){}return lrHull(f,Q.cls,rad,Q.cls==='corvette'&&Q.cvm?{cvm:Q.cvm}:null)}catch(x){lrErr(x);return null}}
function hbName(Q){let n=Q.cls;try{n=hullName(Q.faction,Q.cls)||CLASSES[Q.cls].name}catch(e){try{n=CLASSES[Q.cls].name}catch(x){}}return n}
function hbSig(sid){return hbSlots(sid).map(p=>{if(!p)return'-';let c='';try{c=coCol(p.pid)}catch(e){}return[p.pid,p.name,p.Q.cls,p.Q.faction,p.Q.cvm?JSON.stringify(p.Q.cvm):'',c].join('~')}).join(',')}
// the bays beside the hangar: whose, their hull, and the bay's size (as wide as that pilot's own hangar is by 685_depotroom.js, stored
// ships and fighter racks aside, so a walker by its wall is drawn by the wall)
function hbList(R){const L=hbSlots(R.sid).map(p=>({p,h:p?hbHull(p):null,n:p?p.name:''}));
  L.forEach((q,i)=>{q.id=q.p?'bay_'+q.p.pid:'bay_o'+i;q.t=q.p?`${q.n}'s bay`:'Open bay';q.s=i%2?1:-1;q.i=i;q.col=HB_COL[(i+1)%HB_COL.length];q.X=q.h?Math.ceil(Math.max(Math.max(14.8,q.h.hw+1.2)+6.7,24)/2)*2:16;q.HH=Math.ceil(Math.max(17,q.h?q.h.top+6:0))});return L}
// where a doorway stands on the wall x = s*X between z0 and z1: clear of all that blocks the floor, as near the middle as may be
function hbDoorZ(P,x,z0,z1){const hw=HB.door/2+.9,mid=(z0+z1)/2;let best=null,bd=1e9;for(let z=z0+hw+1;z<=z1-hw-1;z+=.5){const d=Math.abs(z-mid);if(d>=bd)continue;
    if(P.sol.some(q=>Math.abs(q[4])<.5&&Math.abs(q[0]-x)<q[2]+4.2&&Math.abs(q[1]-z)<q[3]+hw)||P.dyn.some(q=>Math.abs(q[0]-x)<q[2]+3&&Math.abs(q[1]-z)<q[3]+hw))continue;best=z;bd=d}return best===null?mid:best}
// windows along the rest of that wall, in lengths of about 9 m with a pier between
function hbWins(dz,z0,z1){const o=[],hw=HB.door/2+1.4,run=(a,b)=>{const L=b-a;if(L<3)return;const n=Math.max(1,Math.round(L/10)),w=(L-(n-1)*1.4)/n;for(let i=0;i<n;i++)o.push([a+i*(w+1.4),a+i*(w+1.4)+w])};run(z0,dz-hw);run(dz+hw,z1);return o}
// open a wall between room A (its side sd) and room B (its side op): the doorway, the windows, and nothing standing before them
function hbOpen(P,A,B,sd,x,z0,z1,la,lb){const dz=hbDoorZ(P,x,z0,z1),op=sd==='e'?'w':'e',W=hbWins(dz,z0,z1);P.door(A.id,B.id,dz,HB.door,{top:HB.dtop,la,lb});
  for(const[a,b]of W){const g=[a,b,HB.win[0],HB.win[1],1];A.gaps[sd].push(g.slice());B.gaps[op].push(g.slice())}
  const O=W.map(w=>[w[0],w[1],HB.win[1]]);O.push([dz-HB.door/2-.5,dz+HB.door/2+.5,HB.dtop+1.2]);return{dz,W,O,x:(A.x0+A.x1)/2<(B.x0+B.x1)/2?(A.x1+B.x0)/2:(A.x0+B.x1)/2}}
function hbBays(P,c){const{X,D}=c,L=HB.cx.L,Hg=P.rooms.hangar,S0=P.S;c.hbO={'-1':[],'1':[]};P.hb=L;P.hbC=c;const last={'-1':{R:Hg,o:c},'1':{R:Hg,o:c}};
  for(const b of L){const s=b.s,near=last[s],x1=s<0?near.R.x0-HB.wall:near.R.x1+HB.wall,cx=x1+s*b.X,nm=b.t;b.from=near.R===Hg?'Your bay':near.b.t;b.fcol=near.R===Hg?S0.acc:near.b.col;b.cx=cx;b.D=D;
    const Rm=P.room(b.id,nm,cx-b.X,cx+b.X,-D,0,0,b.HH,{fcol:scaleC(mixC(S0.floor,b.col,.12),.62),wcol:mixC(S0.wall,scaleC(b.col,.6),.22),dcol:mixC(S0.dark,b.col,.4),nofl:1,cell:2.8,arm:Hg.arm,lsp:15,lk:1,lr:17,nolamp:1});P.names[b.id]=Rm.name;
    b.mw=Math.min(b.X-1.4,Math.max(11,b.h?b.h.hw+3:0));b.mh=Math.min(b.HH-2.5,Math.max(11,b.h?b.h.top+3:0));Rm.gaps.s.push([-b.mw+cx,b.mw+cx,0,b.mh]);
    b.c={X:b.X,D,HH:b.HH,mw:b.mw,mh:b.mh,S:Object.assign({},S0,{acc:b.col,key:S0.key==='unbound'?'unbound':'bay'}),keep:[{s:-s,z0:-D,z1:0}],back:6,hbO:{'-1':[],'1':[]}};
    const zb=near.R===Hg?-D+Math.max(3,(c.back||8)-2):-D+3,q=hbOpen(P,near.R,Rm,s<0?'w':'e',s<0?near.R.x0:near.R.x1,zb,-3,nm,b.from);b.op=q;
    near.o.hbO[s].push(...q.O);b.c.hbO[-s].push(...q.O);near.o.keep.push({s,z0:-D,z1:0});last[s]={R:Rm,o:b.c,b}}
  // what stands in each bay: the pilot's ship on its cradle or a painted berth, and its own clutter
  for(const b of L){const hl=b.h?b.h.hl:12,hw=b.h?b.h.hw:9,z=b.h?-Math.max(b.h.hl+9,Math.min(D*.5,b.h.hl+14)):-D*.5,sp={x:b.cx,z};b.sp=sp;
    if(b.h){P.hulls.push({sp,h:b.h});P.dyn.push([sp.x,sp.z,b.h.lw,b.h.ll]);P.prop('cradle',sp.x,sp.z,0,0,{w:Math.max(2,b.h.lw),d:b.h.ll});P.sign(sp.x,b.h.top+1.4,sp.z,b.n,{t2:hbName(b.p.Q),far:60,col:'#bfe9ff',room:b.id})}
    else{P.prop('outline',sp.x,sp.z,0,0,{w:18,d:24});P.sign(sp.x,1.8,sp.z,'Berth open',{t2:'the next pilot to dock has this bay',far:60,col:'#bfe9ff',room:b.id})}
    const Q={seed:(P.seed||7)+(b.i+2)*17,prop:(k,x,z1,y,yaw,a)=>P.prop(k,x+b.cx,z1,y,yaw,a)};HB.raw(Q,b.c);b.hw=hw;b.hl=hl}}
HB.raw=iwHangar;HB.shell=iwHangarShell;
{const o=iwHangar;iwHangar=function(P,c){if(HB.cx&&!HB.cx.done&&P.rooms&&P.rooms.hangar){HB.cx.done=1;try{hbBays(P,c)}catch(e){lrErr(e)}}return o.apply(this,arguments)}}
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
  // whose bay it is, large on the back wall, with the ship's name under it
  const T=(t,x,y,zz,ux,uz,nx,nz,h,m)=>iwText(g,t,x,y,zz,ux,uz,nx,nz,h,m,A);const yb=Math.min(HH-4,10.5);bx(cx,yb,-D+.5,Math.min(2*X-4,15),4.4,.9,scaleC(S0.dark,.8));bx(cx,yb-2.35,-D+.96,Math.min(2*X-4,15),.14,.12,A,.9);T(b.p?b.n:'OPEN BAY',cx,yb,-D+1,1,0,0,1,3,Math.min(2*X-6,13));glow.push([cx,yb,-D+3,A,.35,9]);
  if(b.p){const w=Math.min(2*X-4,15);bx(cx,yb-3.2,-D+.5,w,1.3,.86,scaleC(S0.dark,.8));T(hbName(b.p.Q),cx,yb-3.2,-D+.96,1,0,0,1,.75,w-1)}}
// the openings themselves: a deep frame through both walls, so the gap between them never shows, and the bay's name over the door
function hbFrames(g,K,P,b){const{bx}=K,q=b.op,DK=P.S.dark,MT=P.S.metal,x=q.x,[y0,y1]=HB.win,sg=b.s;for(const[a,e]of q.W){const m=(a+e)/2,l=e-a;bx(x,y0-.14,m,.86,.28,l+.3,MT);bx(x,y1+.14,m,.86,.28,l+.3,MT);for(const zz of[a-.14,e+.14])bx(x,(y0+y1)/2,zz,.86,y1-y0+.5,.28,MT);for(const s of[-1,1])bx(x+s*.44,y1+.14,m,.04,.08,l,b.col,.9)}
  // lettering on both faces, above the walkway: the hangar's side names this bay, this bay's side names where the door leads
  const y=11.4;for(const s of[-1,1]){const f=x+s*.42,t=s===-sg?(b.p?b.n:'OPEN BAY'):b.from,col=s===-sg?b.col:b.fcol;bx(f,y,q.dz,.1,2.3,8.6,scaleC(DK,.8));bx(f+s*.02,y-1.2,q.dz,.1,.1,8.6,col,.9);iwText(g,t,f+s*.08,y,q.dz,0,-s,s,0,1.6,8,col)}}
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
    try{const L=hbList(R);HB.cx={R,L,done:0};let hl=0;for(const b of L)if(b.h)hl=Math.max(hl,b.h.hl-4);
      if(me&&hl>me.hl)H.me=Object.assign({},me,{hl});if(crew&&crew.length){const l2=crew.slice(-2);big=l2.filter(c=>!hbFits(c));if(big.length)R.crew=crew.filter(hbFits)}
      P=o.apply(this,arguments)}finally{H.me=me;if(crew)R.crew=crew;HB.cx=null}
    try{if(P.hulls[0]&&me)P.hulls[0].h=me;hbDeck(P,R,big);
      const x0=P.extra;P.extra=function(g,gl,glow,fires,K){const r=x0.apply(this,arguments);for(const b of P.hb||[])try{hbDraw(g,gl,glow,K,P,b);hbFrames(g,K,P,b)}catch(e){lrErr(e)}
        return r}}catch(e){lrErr(e)}
    return P}}
{const o=DR_SITE.def.key;DR_SITE.def.key=function(H){let k=o.apply(this,arguments);try{const P=S.player,R=H.R,m=r=>r.cls+(r.cvm?JSON.stringify(r.cvm):'');k+='|hb:'+(P.cls==='corvette'&&P.cvm?JSON.stringify(P.cvm):'')+':'+(drRole(R,P)==='owner'||R.owner!=='player'?drStored(R,P).map(m).join(','):'')+':'+hbSig(R.sid)}catch(e){}return k}}
// ---- a place in a bay, by whose bay it is: the hangar on your own screen is your bay on everyone else's. Metres from the middle
// of its ship, which is the same ship on every screen; the walls and what else stands there may not be.
function hbSpot(Pl,room){if(!Pl)return null;if(room==='hangar')return Pl.ship&&Pl.rooms.hangar?[Pl.ship,Pl.rooms.hangar]:null;const b=(Pl.hb||[]).find(e=>e.id===room);return b&&b.sp?[b.sp,Pl.rooms[b.id]]:null}
function hbRoomOut(room){return room==='hangar'?'bay_'+drKey(pkeyOf(S.player)):room}
function hbRoomIn(Pl,rm){if(rm==='bay_'+drKey(pkeyOf(S.player)))return'hangar';if(/^bay_o\d+$/.test(rm)&&Pl&&!(Pl.rooms||{})[rm]){const b=(Pl.hb||[]).find(e=>!e.p);return b?b.id:rm}return rm}
function hbPlace(Pl,room,dx,dz){const q=hbSpot(Pl,room);if(!q)return null;const[s,r]=q;return[clamp(s.x+dx,r.x0+.6,r.x1-.6),clamp(s.z+dz,r.z0+.6,r.z1-.6)]}
// the place laid out again while you walk it (a bay filled or emptied, a ship changed): you stay where you stood in your room
{const o=DR_SITE.refresh;DR_SITE.refresh=function(H){const P0=H.Pl,rm=H.room,x=H.x,z=H.z,q=P0&&hbSpot(P0,rm),A=P0&&!q&&typeof wprAnchor==='function'?wprAnchor(P0,rm):null,r=o.apply(this,arguments);
    try{if(P0&&H.Pl!==P0&&x<1e8){let n=null;if(q){const to=H.Pl.rooms[rm]?rm:/^bay_/.test(rm)?((H.Pl.hb||[]).find(b=>b.i===(P0.hb.find(e=>e.id===rm)||{}).i)||{}).id:null;n=to&&hbPlace(H.Pl,to,x-q[0].x,z-q[0].z)}
        else if(A){const B=wprAnchor(H.Pl,rm);if(B)n=[B[0]+(x-A[0])/A[1]*B[1],B[2]+(z-A[2])/A[3]*B[3]]}
        const f=n&&lrFloorAt(H.Pl,n[0],n[1],H.y);if(f){H.x=n[0];H.z=n[1];H.room=f.room}else if(q&&/^bay_/.test(rm)){const s=H.Pl.spawn;H.x=s[0];H.z=s[1];H.y=s[3]||0;H.room='hangar'}}}catch(e){lrErr(e)}return r}}
// ---- each bay's own field across its mouth
{const o=lrFieldDraw;lrFieldDraw=function(H,F,rel,t){o.apply(this,arguments);const L=H.Pl&&H.Pl.hb;if(!L||F!==(H.rm&&H.rm.field))return;if(!H.hbF)H.hbF=L.map(b=>b.mw?lrFieldMesh(b.mw,b.mh,-.9,mixC(b.col,[.45,.8,1],.45)):null);
    L.forEach((b,i)=>{const f=H.hbF[i];if(f&&Math.abs(b.cx-H.x)<260)o(H,f,(x,y,z,q,a,c,d)=>rel(x+b.cx,y,z,q,a,c,d),t+(b.i+2)*1.7)})}}
{const o=lrFreeMeshes;lrFreeMeshes=function(H){if(H&&H.hbF){for(const f of H.hbF)if(f)for(const m of[f.pane,f.rim])try{G.deleteBuffer(m.buf)}catch(e){}H.hbF=null}return o.apply(this,arguments)}}
