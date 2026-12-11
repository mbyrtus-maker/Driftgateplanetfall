//@src 682_interior.js
// ============================================================ walk-around interiors: the shared kit (user, 5 Dec 2026)
// The Lair's walk (679_lairroom.js) hands a place that is not a Lair to a "site" (LR.site). This file
// is the kit every such place is built from: the Depot and the Station (…zb_depotroom.js) and the colonies (…zc_colwalk.js).
//  - A PLAN is rooms (boxes on a floor height), doors between rooms that share a wall, stairs (ramps), props, stations
//    (things you use with F), kiosks, signs, screens and people. iwPlan() is the builder; iwBuild() turns a plan into one mesh
//    with the lamps baked in (lrBake), in the plan's STYLE SET.
//  - A STYLE SET (IW_SETS) is the materials and the dressing of a place: wall, trim, floor and ceiling colours, the lamps, how
//    high the rooms stand, and which dressing goes on the walls (pipes, ribs, rivets, arches, coves, panels, neon, patches,
//    banners, planters). iwStyle(owner, rich) picks the set of whoever owns the place; props read the same set, so a new
//    style is one more entry in IW_SETS.
//  - Stations carry who may use them (perm: 'all', 'off' the owner and officers, 'own' the owner) and what they open: a dock
//    tab (the dock itself over the room, as at the Lair), a panel, or the site's own action. Nothing here holds goods or credits.
//  - Fast mode (lrFast in the Lair's file): Q, the on-screen button or a kiosk lists every station you may use.
const IW={F:5,gh:4.2,wt:.4};
let IW_FORCE=null;
const IW_SETS={
  company:{nm:'company works',wall:[.24,.27,.32],trim:[.13,.14,.17],floor:[.13,.14,.16],ceil:[.11,.12,.14],metal:[.3,.33,.38],dark:[.06,.065,.075],lightC:[.82,.93,1],lightK:.95,amb:.5,hK:1,vary:.05,dado:1.1,pipes:1,ribs:1,holo:1,wood:[.4,.3,.2]},
  companyHi:{nm:'company finish',wall:[.46,.49,.54],trim:[.2,.22,.26],floor:[.14,.15,.17],ceil:[.3,.32,.36],metal:[.44,.46,.5],dark:[.07,.07,.08],lightC:[.92,.97,1],lightK:.85,amb:.5,hK:1.12,vary:.02,holo:1,dado:1.1,panels:1,plants:1,banners:1,wood:[.5,.36,.22]},
  halcyon:{nm:'Halcyon',wall:[.66,.69,.72],trim:[.4,.5,.53],floor:[.24,.29,.32],ceil:[.6,.63,.66],metal:[.62,.66,.69],dark:[.1,.14,.16],lightC:[.8,1,.96],lightK:.7,amb:.46,hK:1.25,vary:.02,dado:.9,curves:1,glass:1,banners:1,plants:1,panels:1,holo:1,wood:[.8,.78,.72],
    names:{conc:'Charter concourse',market:'Market floor',tavern:'Charter lounge',plaza:'Banking floor'}},
  varkesh:{nm:'Varkesh',wall:[.3,.27,.25],trim:[.17,.15,.14],floor:[.2,.18,.17],ceil:[.14,.12,.11],metal:[.36,.33,.31],dark:[.06,.05,.05],lightC:[1,.5,.2],lightK:.95,amb:.4,hK:.82,vary:.08,dado:1.3,rivets:1,ribs:1,blast:1,notices:1,wood:[.3,.26,.22],
    names:{conc:'Muster hall',market:'Quartermaster stores',tavern:'Mess hall',plaza:'Drill yard'}},
  ostrova:{nm:'Ostrova',wall:[.17,.16,.2],trim:[.6,.45,.2],floor:[.13,.12,.15],ceil:[.1,.09,.13],metal:[.55,.42,.2],dark:[.05,.04,.07],lightC:[.72,.56,1],lightK:.85,amb:.42,hK:1.5,vary:.05,dado:1.4,arches:1,stacks:1,holo:1,wood:[.3,.2,.14],
    names:{conc:'Reading hall',market:'Archive exchange',tavern:'Refectory',plaza:'Drive shrine'}},
  freeport:{nm:'freeport',wall:[.28,.27,.28],trim:[.16,.19,.22],floor:[.15,.15,.16],ceil:[.13,.13,.15],metal:[.36,.37,.39],dark:[.06,.06,.07],lightC:[.9,.86,1],lightK:.9,amb:.5,holo:1,hK:1,vary:.2,dado:1.1,patch:1,neon:1,pipes:1,stalls:1,wood:[.42,.32,.22],
    names:{conc:'The crossways',market:'Bazaar',tavern:'Cantina',plaza:'Market square'}},
  unbound:{nm:'Unbound',wall:[.3,.24,.2],trim:[.18,.14,.12],floor:[.22,.19,.17],ceil:[.13,.11,.1],metal:[.34,.28,.22],dark:[.06,.05,.045],lightC:[1,.72,.4],lightK:.78,amb:.36,hK:.95,vary:.25,dado:1.2,patch:1,scrap:1,hang:1,wood:[.34,.24,.16],
    names:{conc:'The gut',market:'Fence row',tavern:'The Rusty Tankard',plaza:'Salvage yard'}}};
// the style of a place: its owner's set, in the owner's colour. rich (0..1) lifts the company's working metal toward finished
// panels (a Station rising with its level)
function iwStyle(owner,rich,pid){let k=owner==='player'?'company':owner==='neutral'?'freeport':owner==='pirate'?'unbound':IW_SETS[owner]?owner:'freeport';if(IW_FORCE&&IW_SETS[IW_FORCE])k=IW_FORCE;
  let acc=[.9,.7,.3];try{acc=hexRGB(owner==='player'?coCol(pid||'me'):sideCol(owner))}catch(e){}if(IW_FORCE&&IW_FORCE!=='company')try{acc=hexRGB(sideCol(IW_FORCE==='freeport'?'neutral':IW_FORCE==='unbound'?'pirate':IW_FORCE))}catch(e){}
  const B=IW_SETS[k],s=Object.assign({},B,{key:k,acc,rich:0});
  if(k==='company'&&rich>0){s.holo=1;const H=IW_SETS.companyHi,t=clamp(rich,0,1);for(const f of['wall','trim','floor','ceil','metal','lightC','wood'])s[f]=mixC(B[f],H[f],t);s.amb=B.amb+(H.amb-B.amb)*t;s.hK=B.hK+(H.hK-B.hK)*t;s.vary=B.vary+(H.vary-B.vary)*t;s.pipes=t<.45;s.ribs=t<.7;s.panels=t>=.3;s.plants=t>=.3;s.banners=1;s.rich=t}
  return s}
function iwName(S0,k,def){return S0.names&&S0.names[k]||def}
// ---- the plan builder
function iwPlan(S0,seed){const b=LRM.body,P={S:S0,seed:seed||7,zones:[],sol:[],rooms:{},rl:[],doors:[],stairs:[],props:[],st:[],kiosks:[],npc:[],signs:[],screens:[],hulls:[],dyn:[],gspots:[],shut:[]};
  P.room=(id,name,x0,x1,z0,z1,y,h,o)=>{const R=Object.assign({id,name,x0,x1,z0,z1,y:y||0,h:h||IW.gh,gaps:{n:[],s:[],e:[],w:[]},no:{}},o||{});P.rooms[id]=R;P.rl.push(R);if(!R.nozone)P.zone(id,x0+b,x1-b,z0+b,z1-b,R.y,R.lock);return R};
  P.zone=(room,x0,x1,z0,z1,y,lock,ramp)=>{const Z=[x0,x1,z0,z1];Z.y=y||0;Z.room=room;if(lock)Z.lock=1;if(ramp)Z.ramp=ramp;P.zones.push(Z);return Z};
  P.so=(x,z,hw,hd,y)=>P.sol.push([x,z,hw,hd,y||0]);
  // a door between two rooms that share a wall: c along the wall, w wide; o.lock: only the owner and officers pass
  P.door=(a,b2,c,w,o)=>{const A=P.rooms[a],B=P.rooms[b2];o=o||{};w=w||2.2;const y=o.y===undefined?Math.max(A.y,B.y):o.y,top=y+(o.top||2.7);let ax;
    if(Math.abs(A.x1-B.x0)<1.2)ax='e';else if(Math.abs(B.x1-A.x0)<1.2)ax='w';else if(Math.abs(A.z1-B.z0)<1.2)ax='s';else ax='n';
    const op={e:'w',w:'e',s:'n',n:'s'}[ax];A.gaps[ax].push([c-w/2,c+w/2,y,top]);B.gaps[op].push([c-w/2,c+w/2,y,top]);let Z,m;
    if(ax==='e'){Z=[A.x1-b-.15,B.x0+b+.15,c-w/2+.3,c+w/2-.3];m=[(A.x1+B.x0)/2,c]}else if(ax==='w'){Z=[B.x1-b-.15,A.x0+b+.15,c-w/2+.3,c+w/2-.3];m=[(B.x1+A.x0)/2,c]}
    else if(ax==='s'){Z=[c-w/2+.3,c+w/2-.3,A.z1-b-.15,B.z0+b+.15];m=[c,(A.z1+B.z0)/2]}else{Z=[c-w/2+.3,c+w/2-.3,B.z1-b-.15,A.z0+b+.15];m=[c,(B.z1+A.z0)/2]}
    {const Zd=P.zone(o.lock?b2:a,Z[0],Z[1],Z[2],Z[3],y,o.lock);if(o.gate)Zd.gate=o.gate}P.doors.push({gate:o.gate,A,B,ax,c,w,y,top,x:m[0],z:m[1],lock:o.lock,open:o.open,la:o.la===undefined?B.name:o.la,lb:o.lb===undefined?A.name:o.lb});};
  // a shut doorway (a wing not yet built): a shutter on A's wall with a sign
  P.shutter=(a,side,c,w,txt)=>{P.shut.push({R:P.rooms[a],side,c,w:w||3,txt})};
  // a stair: a ramp along z from the foot (zf, y0) to the top (zt, y1) in the strip x0..x1
  P.stair=(room,x0,x1,zf,zt,y0,y1,lock)=>{const lo=Math.min(zf,zt)-.7,hi=Math.max(zf,zt)+.7;P.zone(room,x0+.3,x1-.3,lo,hi,0,lock,z=>y0+(y1-y0)*clamp((z-zf)/(zt-zf),0,1));P.stairs.push({x0,x1,zf,zt,y0,y1})};
  P.prop=(k,x,z,y,yaw,a)=>{const n0=P.sol.length;P.prop0(k,x,z,y,yaw,a);const hh=IW_SOLH[k]===undefined?1:IW_SOLH[k];for(let i=n0;i<P.sol.length;i++)P.sol[i].h=k==='pillar'||k==='scaffold'?((a&&a.h)||6):k==='shelf'&&a&&a.h?a.h:hh};
  P.prop0=(k,x,z,y,yaw,a)=>{P.props.push({k,x,z,y:y||0,yaw:yaw||0,a:a||{}});if(k==='bar'){const sw=Math.abs(Math.sin(yaw||0))>.7,L=(a&&a.len||4)/2;P.so(x-Math.sin(yaw||0)*1.3,z-Math.cos(yaw||0)*1.3,sw?.3:L,sw?L:.3,y||0)}// (user, 5 Dec 2026: "don't put objects you can walk through in the space") the props whose size comes with them block too
    {const sw=Math.abs(Math.sin(yaw||0))>.7,bx=(hw,hd)=>P.so(x,z,sw?hd:hw,sw?hw:hd,y||0);if(k==='pillar')P.so(x,z,(a&&a.r)||.35,(a&&a.r)||.35,y||0);else if(k==='longtable')bx(((a&&a.len)||5)/2,1.02);else if(k==='scaffold')bx(((a&&a.w)||3)/2,((a&&a.d)||2)/2);else if(k==='vend')bx(.5,.4);else if(k==='cones')bx(.45,.25);else if(k==='fence')bx(((a&&a.len)||2)/2,.1)}
    const s=IW_SOL[k];if(s){const sw=Math.abs(Math.sin(yaw||0))>.7,m=a&&a.len?a.len/2:0;let hw=m||s[0],hd=s[1];if(a&&a.sw){hw=a.sw;hd=a.sd}P.so(x,z,sw?hd:hw,sw?hw:hd,y||0)}};
  // a station: where you stand (x, z, y) and what you face (ax, az)
  P.stn=(id,x,z,y,ax,az,name,sub,o)=>{const f=lrFloorAt(P,x,z,y||0),s=Object.assign({id,x,z,y:y||0,a:[ax,az],name,sub,perm:'all',room:f?f.room:''},o||{});P.st.push(s);return s};
  P.kiosk=(x,z,y,yaw)=>{const n=P.kiosks.length+1;P.kiosks.push([x,z,y||0,yaw||0,n]);P.so(x,z,.4,.35,y||0);P.stn('kiosk'+n,x+Math.sin(yaw||0)*.95,z+Math.cos(yaw||0)*.95,y||0,x,z,'Kiosk','every screen you may use here, from where you stand',{kiosk:1})};
  P.sign=(x,y,z,t,o)=>P.signs.push(Object.assign({x,y,z,t},o||{}));
  P.screen=(a,b2,c,w,h,fn,room)=>P.screens.push({a,b:b2,c,w,h,fn,room});
  P.person=(o)=>P.npc.push(Object.assign({ph:P.npc.length*1.37,sp:1.1},o));
  return P}
// what a prop takes up on the floor: [half-width, half-depth] before its turn
// how tall each solid prop stands (1 m where not listed): what a beam must clear
const IW_SOLH={lockers:2.1,locker:2,machine:2.3,servers:2.1,container:2.6,cabinet:1.6,forge:3.4,vend:2,bunk:2.3,toolrack:2,depboard:2.5,tram:3,facade:9,prefab:3,platform:.6,rollstairs:2,scissor:1.6,loader:2,genset:1.4,holobase:.5,flag:4,lamppost:4,infopost:1.6,worklight:2,tree:.55,planter:.7,fount:.8,cones:.6,fence:1.2,bar:1.15,booth:1.1,stall:2.2,shrine:2,gunseat:1.3,chg:1.6,kegs:1.1,rover:1.2,reel:1.3,cyls:1.5,bed:.7,sofa:.8,bench:.9};
const IW_SOL={kegs:[.75,.45],drinkcrates:[.7,.4],booth:[1.1,.75],toolrack:[1,.2],cabinet:[.6,.3],servers:[.75,.4],infopost:[.35,.35],chg:[.5,.45],genset:[1.05,.6],cyls:[.8,.35],toolcart:[.65,.4],lockers:[1.45,.3],rollstairs:[.6,1.5],scissor:[1.05,.65],reel:[.5,.75],rover:[.65,.95],barrels:[.7,.7],platform:[2.05,1.55],worklight:[.2,.2],container:[1.25,3.05],loader:[.95,1.6],holobase:[1.2,1.2],workbench:[1.6,.5],bench:[1,.3],facade:[6,5],flag:[.15,.15],depboard:[2.6,.15],machine:[1.3,1],forge:[1.6,1.8],console:[.9,.45],table:[.75,.75],bar:[2,.45],bed:[1.1,.85],desk:[1.1,.55],bunk:[1.05,.55],planter:[.8,.8],stall:[1.5,.9],shelf:[1.6,.35],shrine:[1,1],
  locker:[.5,.3],sofa:[1.2,.5],maptable:[1,1],gunseat:[.8,.9],prefab:[3,2.2],lamppost:[.2,.2],tree:[.5,.5],fount:[1.6,1.6],crates:[1.1,1.1],board:[0,0],rack:[0,0],tram:[1.5,5]};
function iwClear(R,sd,a,m){for(const q of R.gaps[sd])if(a>q[0]-(m||.7)&&a<q[1]+(m||.7))return false;return true}
// ---- (5 Dec 2026, user: "labels above doorways need to be done in art and flat against the top of the doorway") lettering in
// the mesh itself: a 5 by 7 face, each run of lit dots one flat quad on the sign's own plane (it does not turn to the viewer)
const IW_FONT={A:'ehhvhhh',B:'uhhuhhu',C:'ehggghe',D:'uhhhhhu',E:'vgguggv',F:'vgguggg',G:'ehgnhhe',H:'hhhvhhh',I:'e44444e',J:'72222ic',K:'hikokih',L:'ggggggv',M:'hrllhhh',N:'hplljhh',O:'ehhhhhe',P:'uhhuggg',Q:'ehhhlid',R:'uhhukih',S:'fgge11u',T:'v444444',U:'hhhhhhe',V:'hhhhha4',W:'hhhllrh',X:'hha4ahh',Y:'hha4444',Z:'v1248gv',0:'ehjlphe',1:'4c4444e',2:'eh1248v',3:'eh161he',4:'26aiv22',5:'vgu11he',6:'68guhhe',7:'v124888',8:'ehhehhe',9:'ehhf12c','·':'0004000','-':'000e000',"'":'4480000','&':'ciiclid',':':'0440440','.':'00000cc',',':'0000448','/':'122488g'};
function iwGlyph(ch){const r=IW_FONT[ch];if(!r)return null;const o=[];for(let i=0;i<7;i++)o.push(parseInt(r[i],32)||0);return o}
// text centred at (cx, cy, cz) on a wall: (ux, uz) the way it reads, (nx, nz) the way it faces; fitted to maxW
function iwText(g,str,cx,cy,cz,ux,uz,nx,nz,hgt,maxW,col){str=String(str).toUpperCase();let ps=hgt/7;const n=str.length;if(!n)return 0;if(n*6*ps-ps>maxW)ps=maxW/(n*6-1);const w=n*6*ps-ps,x0=-w/2,y0=cy+3.5*ps,K=[cx-nx*50,cy,cz-nz*50];g.T=null;
  for(let i=0;i<n;i++){const G0=iwGlyph(str[i]);if(!G0)continue;for(let r=0;r<7;r++){const bits=G0[r];let c=0;while(c<5){if(!(bits&(16>>c))){c++;continue}let e=c;while(e<5&&(bits&(16>>e)))e++;
        const a=x0+(i*6+c)*ps,b=x0+(i*6+e)*ps,yt=y0-r*ps,yb=yt-ps;g.quad([cx+ux*a,yb,cz+uz*a],[cx+ux*b,yb,cz+uz*b],[cx+ux*b,yt,cz+uz*b],[cx+ux*a,yt,cz+uz*a],col,1,K);c=e}}}return w}
// how far a door's sign stands out from the door's centre line: the frame's face, or clear of the room's wall face and of
// every pilaster, rib, arch or panel on that wall behind the sign (R.wd, recorded as the walls were dressed)
function iwSignOff(D,R2,o,hz,t,sc,bw,by){const sd=hz?(o>0?'n':'s'):(o>0?'w':'e'),face=hz?(o>0?R2.z0:R2.z1):(o>0?R2.x0:R2.x1),df=o*(face-(hz?D.z:D.x));let dp=0;
  for(const q of(R2.wd&&R2.wd[sd])||[])if(q[1]>sc-bw/2&&q[0]<sc+bw/2&&q[3]>by-.32&&q[2]<by+.32)dp=Math.max(dp,q[4]);
  return Math.max(t/2+.035,df+(dp>0?dp+.06:.05)+.035)}
// ---- the mesh of a plan
function iwBuild(P){const g=new GB(),gl=new GB(),S0=P.S,rn=cvBrRng(9000+(P.seed||7)*31),glow=[],fires=[];let sid=0;
  const ACC=S0.acc,MT=S0.metal,DK=S0.dark,BLK=[.05,.055,.065],v=(c,a)=>scaleC(c,1-(a===undefined?S0.vary:a)+rn()*(a===undefined?S0.vary:a)*2);
  const hsh=(i,j,s)=>{let h=(Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(s,1274126177))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
  const sheet=(P0,U,V,N,amp,cell,col,vr)=>{const nu=Math.max(1,Math.round(Math.hypot(U[0],U[1],U[2])/cell)),nv=Math.max(1,Math.round(Math.hypot(V[0],V[1],V[2])/cell)),s=++sid;
    const pt=(i,j)=>{const e=(i===0||j===0||i===nu||j===nv)?0:amp*(.1+.9*hsh(i,j,s)),a=i/nu,b=j/nv;return[P0[0]+U[0]*a+V[0]*b+N[0]*e,P0[1]+U[1]*a+V[1]*b+N[1]*e,P0[2]+U[2]*a+V[2]*b+N[2]*e]};
    g.T=null;for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1),k=[a[0]+N[0]*300,a[1]+N[1]*300,a[2]+N[2]*300],cc=v(col,vr);g.tri(a,b,c,cc,0,k);g.tri(a,c,d,cc,0,k)}};
  const bx=(x,y,z,w,h,d,col,em,q)=>g.set(x,y,z,q).box(w,h,d,col,em);
  const lamp=(x,y,z,k,rad,R)=>{const c=S0.lightC;k*=.42;if(R&&R.sky){bx(x,y,z,.5,.12,.5,c,1);glow.push([x,y-.8,z,c,k*S0.lightK,rad]);return}
    if(S0.hang){const dl=.9+rn()*.8;bx(x,y-dl/2,z,.03,dl,.03,BLK);bx(x,y-dl-.12,z,.26,.24,.26,c,1);bx(x,y-dl+.04,z,.4,.07,.4,DK);glow.push([x,y-dl-.6,z,c,k*S0.lightK,rad]);return}
    if(S0.curves||S0.panels){bx(x,y-.03,z,2.4,.05,.26,c,1);bx(x,y-.03,z,.26,.05,2.4,c,1)}else if(!S0.rivets&&!S0.arches){bx(x,y-.04,z,2.6,.06,.2,c,1);bx(x,y-.02,z,2.8,.05,.4,DK)}else if(S0.arches){bx(x,y-.5,z,.05,1,.05,S0.trim);bx(x,y-1.05,z,.3,.34,.3,c,1)}else{bx(x,y-.08,z,.5,.16,.5,c,1);bx(x,y+.04,z,.66,.1,.66,DK)}
    glow.push([x,y-(S0.arches?1.5:.6),z,c,k*S0.lightK,rad])};
  // ---- the shell of each room
  const wall=(R,sd)=>{if(R.no[sd])return;const hz=sd==='n'||sd==='s',a0=hz?R.x0:R.z0,a1=hz?R.x1:R.z1,f=sd==='n'?R.z0:sd==='s'?R.z1:sd==='w'?R.x0:R.x1,N=sd==='n'?[0,0,-1]:sd==='s'?[0,0,1]:sd==='w'?[-1,0,0]:[1,0,0],
      y0=R.y,y1=R.y+R.h,amp=R.rock?.8:0,cell=R.rock?3:Math.max(1.5,R.cell||1.8),da=R.dado===0||R.rock?0:S0.dado,wc=R.wcol||S0.wall,dc=R.dcol||S0.trim;
    const one=(a,b,ya,yb,col)=>{if(b-a<.03||yb-ya<.03)return;if(hz)sheet([a,ya,f],[b-a,0,0],[0,yb-ya,0],N,amp,cell,col);else sheet([f,ya,a],[0,0,b-a],[0,yb-ya,0],N,amp,cell,col)};
    const seg=(a,b,ya,yb)=>{if(da&&ya<=y0+.01&&yb>y0+da+.4){one(a,b,ya,y0+da,dc);one(a,b,y0+da,yb,wc)}else one(a,b,ya,yb,ya<y0+da-.01&&da?dc:wc)};
    const pan=(a,b)=>{if(typeof IW_ART==='object'&&IW_ART.on&&IW_ART.walls&&!R.rock&&!R.sky&&b-a>=1.6)IW_ART.walls({bx,S0,R,hz,f,N,a,b,y0,y1,rec:(p,q,ya,yb,d)=>{if(R.wd)R.wd[sd].push([p,q,ya,yb,d])}})};
    let c=a0;for(const q of R.gaps[sd].slice().sort((p,r)=>p[0]-r[0])){seg(c,q[0],y0,y1);pan(c,q[0]);seg(q[0],q[1],y0,q[2]);seg(q[0],q[1],q[3],y1);
      if(q[4]){const p=hz?[[q[0],q[2],f],[q[1],q[2],f],[q[1],q[3],f],[q[0],q[3],f]]:[[f,q[2],q[0]],[f,q[2],q[1]],[f,q[3],q[1]],[f,q[3],q[0]]];gl.T=null;gl.quad(p[0],p[1],p[2],p[3],[.4,.62,.8],1,[p[0][0]-N[0]*50,p[0][1],p[0][2]-N[2]*50]);
        const n=Math.max(1,Math.round((q[1]-q[0])/3.2));for(let i=0;i<=n;i++){const a=q[0]+(q[1]-q[0])*i/n;if(hz)bx(a,(q[2]+q[3])/2,f,.09,q[3]-q[2],.14,S0.trim);else bx(f,(q[2]+q[3])/2,a,.14,q[3]-q[2],.09,S0.trim)}
        if(hz){bx((q[0]+q[1])/2,q[2],f,q[1]-q[0],.1,.18,S0.trim);bx((q[0]+q[1])/2,q[3],f,q[1]-q[0],.1,.18,S0.trim)}else{bx(f,q[2],(q[0]+q[1])/2,.18,.1,q[1]-q[0],S0.trim);bx(f,q[3],(q[0]+q[1])/2,.18,.1,q[1]-q[0],S0.trim)}}
      c=q[1]}seg(c,a1,y0,y1);pan(c,a1)};
  // a point a little way in from a wall: along a, d metres into the room
  const at=(R,sd,a,d)=>sd==='n'?[a,R.z0+d]:sd==='s'?[a,R.z1-d]:sd==='w'?[R.x0+d,a]:[R.x1-d,a];
  const dress=R=>{const w=R.x1-R.x0,d=R.z1-R.z0,y0=R.y,y1=R.y+R.h,big=w*d>420,arm=R.arm||0;
    if(!R.sky&&!R.nolamp){const sp=R.lsp||(big?11:6),nx=Math.max(1,Math.round(w/sp)),nz=Math.max(1,Math.round(d/sp));for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)lamp(R.x0+w*(i+.5)/nx,y1-.04,R.z0+d*(j+.5)/nz,R.lk||.85,R.lr||Math.max(4.5,Math.min(sp*1.05,R.h*1.5+2)),R)}
    if(R.bare||R.sky)return;
    if(R.use)try{iwRoomTop(R,{bx,g,gl,glow,S0,rn,v})}catch(e){lrErr(e)}
    for(const sd of'nsew'){if(R.no[sd])continue;const hz=sd==='n'||sd==='s',a0=hz?R.x0:R.z0,a1=hz?R.x1:R.z1,L=a1-a0;
      const along=(sp,fn,hw)=>{const n=Math.max(1,Math.round(L/sp));for(let i=0;i<n;i++){const a=a0+L*(i+.5)/n;if(iwClear(R,sd,a,(hw||.45)+.25)&&a-(hw||0)>a0&&a+(hw||0)<a1)fn(a,i)}};
      const wb=(a,dd,y,ww,hh,th,col,em)=>{const p=at(R,sd,a,dd);if(hz)bx(p[0],y,p[1],ww,hh,th,col,em);else bx(p[0],y,p[1],th,hh,ww,col,em);if(R.wd)R.wd[sd].push([a-ww/2,a+ww/2,y-hh/2,y+hh/2,dd+th/2])};
      // (5 Dec 2026, user: "doesn't look very futuristic") a line of light at the foot of every wall in the owner's colour and a
      // cove of light at its head; panes of light with running lines on the walls of the larger rooms
      const N=sd==='n'?[0,0,-1]:sd==='s'?[0,0,1]:sd==='w'?[-1,0,0]:[1,0,0];
      {const G0=R.gaps[sd].filter(q=>q[2]<=y0+.3).sort((p,r)=>p[0]-r[0]).concat([[a1,a1]]),fc=S0.rivets?scaleC(S0.lightC,.9):S0.scrap?null:ACC,cc=S0.hang||S0.arches?null:S0.lightC;let c=a0;
        if(fc&&!R.dimw)for(const q of G0){if(q[0]-c>.5)wb((c+q[0])/2,.05,y0+.07,q[0]-c-.2,.05,.06,fc,S0.rivets?.7:.85);c=q[1]}
        if(cc&&!R.dimw&&!R.gaps[sd].some(q=>q[3]>=y1-.3))wb((a0+a1)/2,.07,y1-.09,L-.3,.06,.1,cc,1)}
      if(S0.holo&&L>9&&R.h>3.2&&!R.nopane)along(big?10:7,(a,i)=>{if(i%2)return;const p=at(R,sd,a,.12),yy=y0+2.05,w=1.7,hh=1,C=S0.arches?S0.lightC:mixC(ACC,[.5,.85,1],.45);gl.T=null;
        const Q=hz?[[p[0]-w/2,yy-hh/2,p[1]],[p[0]+w/2,yy-hh/2,p[1]],[p[0]+w/2,yy+hh/2,p[1]],[p[0]-w/2,yy+hh/2,p[1]]]:[[p[0],yy-hh/2,p[1]-w/2],[p[0],yy-hh/2,p[1]+w/2],[p[0],yy+hh/2,p[1]+w/2],[p[0],yy+hh/2,p[1]-w/2]];gl.quad(Q[0],Q[1],Q[2],Q[3],scaleC(C,3),1,[p[0]-N[0]*50,yy,p[1]-N[2]*50]);
        wb(a,.12,yy+hh/2,w,.03,.03,C,1);wb(a,.12,yy-hh/2,w,.03,.03,C,1);for(let k=0;k<4;k++)wb(a-.25+rn()*.3,.13,yy+.3-k*.2,.5+rn()*.7,.035,.02,C,.9);wb(a,.03,yy,w+.16,hh+.16,.04,DK);glow.push([p[0]-N[0]*.8,yy,p[1]-N[2]*.8,C,.16,2.6])},1);
      if(S0.ribs||arm)along(big?9:6,(a)=>{const t=.34+.22*arm;wb(a,t/2,y0+R.h/2,.5+.25*arm,R.h,t,v(MT));if(arm>=2)wb(a,t+.03,y0+1.2,.7+.25*arm,.5,.06,[.95,.64,.1],.25);if(arm>=3)wb(a,t/2+.2,y0+R.h-.4,1.6,.5,t+.4,v(S0.trim))});
      if(S0.pipes&&L>5){for(const[yy,r]of[[R.h-.5,.09],[R.h-.75,.06]]){let c=a0;const G=R.gaps[sd].filter(q=>q[3]>y0+yy-.2).sort((p,q)=>p[0]-q[0]);for(const q of G.concat([[a1,a1]])){if(q[0]-c>.3)wb((c+q[0])/2,r+.03,y0+yy,q[0]-c,r*2,r*2,yy>R.h-.6?v(MT):scaleC(ACC,.5));c=q[1]}}
        along(7,(a)=>{if(iwClear(R,sd,a+1.2,.4)&&a+1.2<a1-.3)wb(a+1.2,.16,y0+R.h-.5,.3,.34,.3,scaleC(ACC,.7))})}
      if(S0.rivets){for(const yy of[S0.dado,2.5])if(yy<R.h-.4)along(1.6,(a)=>wb(a,.03,y0+yy,.1,.1,.06,DK));along(4.5,(a)=>{if(iwClear(R,sd,a+2.2,.3)&&a+2.2<a1-.2)wb(a+2.2,.02,y0+R.h/2,.06,R.h,.04,DK)})}
      if(S0.arches)along(Math.max(4,R.h*.9),(a)=>{wb(a-1.6,.12,y0+R.h*.42,.16,R.h*.84,.16,S0.trim);wb(a+1.6,.12,y0+R.h*.42,.16,R.h*.84,.16,S0.trim);wb(a,.12,y0+R.h*.84,3.36,.16,.16,S0.trim);wb(a,.1,y0+R.h*.84+.3,1.8,.12,.14,S0.trim);if(!R.dimw)wb(a,.06,y0+R.h*.5,.12,R.h*.5,.04,S0.lightC,.7);if(!R.dimw)glow.push([...((p)=>[p[0],y0+R.h*.5,p[1]])(at(R,sd,a,.5)),S0.lightC,.22,3.2])},1.9);
      if(S0.curves&&!R.dimw){let c=a0;for(const q of R.gaps[sd].slice().sort((p,r)=>p[0]-r[0]).concat([[a1,a1,0,0]])){if(q[0]-c>.3){wb((c+q[0])/2,.03,y0+S0.dado+.03,q[0]-c,.05,.04,ACC,.75);wb((c+q[0])/2,.2,y1-.2,q[0]-c,.4,.4,S0.wall)}c=q[1]}}
      if(S0.panels&&!S0.curves){along(3,(a)=>{if(iwClear(R,sd,a+1.5,.3)&&a+1.5<a1-.2)wb(a+1.5,.02,y0+R.h/2+S0.dado/2,.04,R.h-S0.dado,.03,S0.trim)});let c=a0;for(const q of R.gaps[sd].slice().sort((p,r)=>p[0]-r[0]).concat([[a1,a1,0,0]])){if(q[0]-c>.3)wb((c+q[0])/2,.03,y0+S0.dado+.02,q[0]-c,.06,.04,ACC,.3);c=q[1]}}
      if(S0.neon&&L>4&&!R.dimw)along(5.5,(a,i)=>{const c=[[1,.25,.6],[.3,.9,1],[1,.8,.2],[.5,1,.4]][(i+sid)%4],yy=y0+2.3+rn()*Math.max(.2,R.h-3.2),ln=1+rn()*1.6;wb(a,.06,yy,ln,.1,.06,c,1);if(rn()<.5)wb(a,.06,yy+.3,ln*.6,.08,.06,c,1);glow.push([...((p)=>[p[0],yy,p[1]])(at(R,sd,a,.6)),c,.3,3])},1.4);
      if(S0.patch)along(3.4,(a)=>{if(rn()<.75){const ww=1.2+rn()*1.6,hh=.8+rn()*1.6;wb(a,.03,y0+.6+hh/2+rn()*(R.h-hh-1),ww,hh,.06,v(mixC(S0.wall,S0.scrap?[.42,.26,.16]:ACC,rn()*.35),.2));if(S0.scrap&&rn()<.5)wb(a,.07,y0+1.5+rn(),ww*.9,.07,.05,DK)}},1.5);
      if(S0.notices&&L>6)along(8,(a)=>{wb(a,.03,y0+1.9,1.1,.8,.04,[.75,.7,.6]);wb(a,.05,y0+2.1,.9,.1,.02,[.6,.15,.1]);for(let i=0;i<3;i++)wb(a,.05,y0+1.9-i*.14,.8,.04,.02,BLK)},0.7);
      if(S0.banners&&(big||R.banner)&&R.h>3.6)along(big?8:5,(a)=>{const hh=Math.min(3.2,R.h-2);wb(a,.05,y1-.5-hh/2,1,hh,.04,scaleC(ACC,.85),.08);wb(a,.07,y1-.5-hh/2,.5,.5,.03,[.92,.9,.84],.15);wb(a,.06,y1-.45,1.2,.08,.08,S0.trim)},0.75);
      if(S0.stacks&&R.stk&&L>6)along(4,(a)=>{for(let k=0;k<Math.floor((R.h-.6)/.62);k++){wb(a,.2,y0+.3+k*.62,2.6,.05,.4,S0.wood);for(let j=0;j<7;j++)if(rn()<.85)wb(a-1.1+j*.36,.2,y0+.56+k*.62,.26,.42,.3,v([[.4,.18,.16],[.2,.25,.4],[.5,.42,.2],[.2,.34,.26]][Math.floor(rn()*4)],.2))}},1.4);
    }
    if(big&&!R.nofl&&!S0.scrap){const lx=w>=d,n=Math.floor((lx?w:d)/3.2);for(let i=1;i<n;i++){const u=i/n;for(const o of[-.28,.28])bx(lx?R.x0+w*u:R.x0+w*(.5+o),y0+.012,lx?R.z0+d*(.5+o):R.z0+d*u,lx?1.2:.1,.02,lx?.1:1.2,S0.rivets?scaleC(S0.lightC,.8):S0.lightC,.75)}}
    if(S0.ribs&&big&&!R.nobeam){const n=Math.round(d/9);for(let i=1;i<n;i++)bx((R.x0+R.x1)/2,y1-.45,R.z0+d*i/n,w,.9,.6,v(MT))}
    if(S0.arches&&big){const n=Math.round(d/8);for(let i=1;i<n;i++){bx((R.x0+R.x1)/2,y1-.3,R.z0+d*i/n,w,.2,.2,S0.trim)}}
    if(S0.curves&&big){const n=Math.round(d/8);for(let i=1;i<n;i++)bx((R.x0+R.x1)/2,y1-.06,R.z0+d*i/n,w,.05,.12,ACC,.6)}
  };
  for(const R of P.rl){if(R.void){const C0=[.012,.014,.022];for(const k of['fcol','ccol','wcol','dcol'])R[k]=C0}const cell=R.cell||(Math.max(R.x1-R.x0,R.z1-R.z0)>44?3.2:1.9),y1=R.y+R.h;
    if(!R.nofloor)sheet([R.x0,R.y,R.z0],[R.x1-R.x0,0,0],[0,0,R.z1-R.z0],[0,-1,0],0,cell,R.fcol||S0.floor,.06);
    if(!R.sky&&!R.dome)sheet([R.x0,y1,R.z0],[R.x1-R.x0,0,0],[0,0,R.z1-R.z0],[0,1,0],R.rock?1.2:0,cell,R.ccol||S0.ceil,.05);
    // what stands out from each wall, by side ([a0,a1,y0,y1,depth]): a door's sign is set in front of it (11 Dec 2026)
    R.wd={n:[],s:[],e:[],w:[]};for(const sd of'nsew')wall(R,sd);dress(R);
    if(R.dome){const xm=(R.x0+R.x1)/2,zm=(R.z0+R.z1)/2,ya=y1+R.dome,C=[.45,.7,.8];gl.T=null;for(const[a,b]of[[[R.x0,y1,R.z0],[R.x1,y1,R.z0]],[[R.x1,y1,R.z0],[R.x1,y1,R.z1]],[[R.x1,y1,R.z1],[R.x0,y1,R.z1]],[[R.x0,y1,R.z1],[R.x0,y1,R.z0]]])gl.tri(a,b,[xm,ya,zm],C,1,[xm,-50,zm]);
      for(const[x,z]of[[R.x0,R.z0],[R.x1,R.z0],[R.x1,R.z1],[R.x0,R.z1],[xm,R.z0],[xm,R.z1],[R.x0,zm],[R.x1,zm]]){const dx=xm-x,dz=zm-z,l=Math.hypot(dx,dz,R.dome),q=qLook(dx,R.dome,dz,0,1,0,q0());bx((x+xm)/2,(y1+ya)/2,(z+zm)/2,.14,.14,l,S0.trim,0,q)}}
    if(R.slab){bx((R.x0+R.x1)/2,R.y-.22,(R.z0+R.z1)/2,R.x1-R.x0,.4,R.z1-R.z0,v(MT,.04));for(const sd of R.rail||[]){const hz=sd==='n'||sd==='s',f=sd==='n'?R.z0:sd==='s'?R.z1:sd==='w'?R.x0:R.x1,a0=hz?R.x0:R.z0,a1=hz?R.x1:R.z1;let c=a0;for(const q of R.gaps[sd].slice().sort((p,r)=>p[0]-r[0]).concat([[a1,a1]])){if(q[0]-c>.2){const m=(c+q[0])/2,L=q[0]-c;if(hz){bx(m,R.y+1.05,f,L,.07,.07,S0.trim);bx(m,R.y+.55,f,L,.9,.03,[.4,.6,.7],.15)}else{bx(f,R.y+1.05,m,.07,.07,L,S0.trim);bx(f,R.y+.55,m,.03,.9,L,[.4,.6,.7],.15)}}c=q[1]}}}
    if(R.ext)iwExt(R,{g,gl,bx,sheet,v,rn,glow,S0})}
  // ---- door frames, shutters, stairs
  for(const D of P.doors){const hz=D.ax==='n'||D.ax==='s',t=.55+(D.A.arm||0)*.12,col=D.lock?scaleC(ACC,.8):S0.blast?v(MT):S0.trim,h=D.top-D.y;if(typeof IW_ART==='object'&&IW_ART.on&&IW_ART.door)IW_ART.door({bx,D,hz,t,col,h,S0,ACC});
    for(const s of[-1,1]){if(hz)bx(D.c+s*(D.w/2+.12),D.y+h/2,D.z,.24,h,t,col);else bx(D.x,D.y+h/2,D.c+s*(D.w/2+.12),t,h,.24,col)}
    if(hz){bx(D.c,D.top+.12,D.z,D.w+.48,.24,t,col);bx(D.c,D.y+.01,D.z,D.w,.02,t,S0.trim);if(S0.blast||D.A.arm>=2)bx(D.c,D.top+.34,D.z,D.w+.3,.2,t+.06,[.95,.64,.1],.2)}
    else{bx(D.x,D.top+.12,D.c,t,.24,D.w+.48,col);bx(D.x,D.y+.01,D.c,t,.02,D.w,S0.trim);if(S0.blast||D.A.arm>=2)bx(D.x,D.top+.34,D.c,t+.06,.2,D.w+.3,[.95,.64,.1],.2)}
    {const gc=D.lock?[1,.35,.25]:S0.rivets?S0.lightC:mixC(ACC,[.6,.9,1],.4),bw=Math.max(2.6,Math.min(D.w+.4,5)),by=D.top+.62;for(const s of[-1,1]){if(hz)bx(D.c+s*(D.w/2-.02),D.y+h/2,D.z,.04,h,t+.04,gc,.9);else bx(D.x,D.y+h/2,D.c+s*(D.w/2-.02),t+.04,h,.04,gc,.9)}
      for(const o of[-1,1]){const R2=o<0?(D.ax==='s'||D.ax==='e'?D.A:D.B):(D.ax==='s'||D.ax==='e'?D.B:D.A);let lab=R2===D.A?D.la:D.lb;if(!lab)continue;if(by+.4>R2.y+R2.h&&!R2.sky)continue;if(D.lock)lab+=' · PRIVATE';
        // the sign: a dark panel flat on the lintel, its name lettered on it in light
        // kept inside the room it faces (9 Dec 2026): a door near a corner slid its sign through the side wall into the next room
        // and set in front of whatever stands out from that wall behind it (11 Dec 2026, Matt: "columns over signs": the walk look's
        // pilasters beside a door stood proud of the sign, and where the rooms stand apart the wall's face is nearer the sign)
        const tw=Math.min(6.4,String(lab).length*.26+.5),lo=(hz?R2.x0:R2.z0)+.15,hi=(hz?R2.x1:R2.z1)-.15,bw2=Math.min(Math.max(bw,tw),hi-lo),sc=Math.max(lo+bw2/2,Math.min(hi-bw2/2,D.c)),tc=mixC(gc,[1,1,1],.55),off=o*iwSignOff(D,R2,o,hz,t,sc,bw2,by);
        if(hz){bx(sc,by,D.z+off,bw2,.56,.07,BLK);bx(sc,by+.3,D.z+off,bw2,.04,.09,gc,1);bx(sc,by-.3,D.z+off,bw2,.04,.09,gc,1);iwText(g,lab,sc,by,D.z+off+o*.04,o,0,0,o,.3,bw2-.3,tc)}
        else{bx(D.x+off,by,sc,.07,.56,bw2,BLK);bx(D.x+off,by+.3,sc,.09,.04,bw2,gc,1);bx(D.x+off,by-.3,sc,.09,.04,bw2,gc,1);iwText(g,lab,D.x+off+o*.04,by,sc,0,-o,o,0,.3,bw2-.3,tc)}}}
    {const n=Math.max(2,Math.round(D.w/.5));for(let i=0;i<n;i++){if(i&1)continue;const a=D.c-D.w/2+D.w*(i+.5)/n;for(const o of[-1,1]){if(hz)bx(a,D.y+.013,D.z+o*(t/2+.22),D.w/n,.02,.3,[.95,.72,.1],.3);else bx(D.x+o*(t/2+.22),D.y+.013,a,.3,.02,D.w/n,[.95,.72,.1],.3)}}}
    if(D.lock){const c=[1,.3,.2];if(hz){bx(D.c+D.w/2+.12,D.y+1.5,D.z+t/2+.01,.1,.16,.03,c,1);bx(D.c+D.w/2+.12,D.y+1.5,D.z-t/2-.01,.1,.16,.03,c,1)}else{bx(D.x+t/2+.01,D.y+1.5,D.c+D.w/2+.12,.03,.16,.1,c,1);bx(D.x-t/2-.01,D.y+1.5,D.c+D.w/2+.12,.03,.16,.1,c,1)}}}
  for(const Sh of P.shut){const R=Sh.R,p=at(R,Sh.side,Sh.c,.08),hz=Sh.side==='n'||Sh.side==='s';if(hz){bx(p[0],R.y+1.45,p[1],Sh.w,2.9,.12,v(MT,.04));for(let i=0;i<7;i++)bx(p[0],R.y+.3+i*.4,p[1],Sh.w,.05,.16,DK);bx(p[0],R.y+3,p[1],Sh.w+.4,.2,.2,[.95,.64,.1],.2)}
    else{bx(p[0],R.y+1.45,p[1],.12,2.9,Sh.w,v(MT,.04));for(let i=0;i<7;i++)bx(p[0],R.y+.3+i*.4,p[1],.16,.05,Sh.w,DK);bx(p[0],R.y+3,p[1],.2,.2,Sh.w+.4,[.95,.64,.1],.2)}}
  for(const St of P.stairs){const n=Math.max(4,Math.round(Math.abs(St.y1-St.y0)/.25)),xm=(St.x0+St.x1)/2,w=St.x1-St.x0;for(let i=0;i<n;i++){const u=(i+.5)/n,z=St.zf+(St.zt-St.zf)*u,y=St.y0+(St.y1-St.y0)*u;bx(xm,y-.14,z,w-.1,.1,Math.abs(St.zt-St.zf)/n+.04,v(MT,.04))}
    const ln=Math.hypot(St.zt-St.zf,St.y1-St.y0),an=Math.atan2(St.y1-St.y0,St.zt-St.zf),q=qAxis(1,0,0,-an,q0());for(const s of[-1,1]){bx(xm+s*(w/2-.08),(St.y0+St.y1)/2+.95,(St.zf+St.zt)/2,.06,.06,ln,S0.trim,0,q);bx(xm+s*(w/2-.08),(St.y0+St.y1)/2-.3,(St.zf+St.zt)/2,.08,.3,ln,DK,0,q)}
    glow.push([xm,(St.y0+St.y1)/2+2.4,(St.zf+St.zt)/2,S0.lightC,.5,6])}
  for(const k of P.kiosks)lrKioskMesh(g,k[0],k[2],k[1],k[3],glow,mixC(ACC,[.5,.9,1],.5));
  // a holo label over every station: a pane of light with its name on it (the overlay writes the name), in the station's colour
  for(const s of P.st){if(s.kiosk||s.nolabel||s.id==='bed')continue;const q=cvRy(Math.atan2(s.x-s.a[0],s.z-s.a[1])),y=s.y+(s.ly||2.2),c=s.hc||mixC(ACC,[.55,.9,1],.55),w=Math.max(1.5,Math.min(4.2,(s.label||s.name).length*.165+.5));
    gl.set(s.a[0],y,s.a[1],q).box(w,.5,.02,scaleC(c,2.4),1);gl.T=null;g.set(s.a[0],y+.27,s.a[1],q).box(w,.03,.03,c,1);g.set(s.a[0],y-.27,s.a[1],q).box(w,.03,.03,c,1);g.set(s.a[0],y-.27-.12,s.a[1],q).box(.03,.24,.03,c,.8);g.T=null}
  try{iwProps(g,gl,P,glow,fires,rn,v)}catch(e){lrErr(e)}
  if(P.extra)try{P.extra(g,gl,glow,fires,{bx,sheet,lamp,v,rn})}catch(e){lrErr(e)}
  lrBake(g.d,glow,P.amb===undefined?S0.amb:P.amb);const rm=g.upload();rm.glass=gl.upload();rm.fires=fires;if(P.field)rm.field=lrFieldMesh(P.field.mw,P.field.mh,P.field.z,P.field.c);return rm}
// ---- the outside of a building that stands on a street: outward walls with the room's own doorways, upper storeys with lit
// windows, a roof and its owner's crown (a dome, bastions, a spire, a neon board, welded plates)
function iwCrown(K,x,y,z,w,d,big){const{bx,g,S0,rn,glow}=K,k=S0.key,m=Math.min(w,d),A=S0.acc;
  if(k==='halcyon'){g.set(x,y+.3,z).cyl(m*.3,m*.3,.6,12,[.93,.95,.97]);g.set(x,y+.6,z,null,1,.7,1).sphere(m*.28,5,12,[.5,.84,.86],.2);bx(x,y+.75,z,m*.66,.1,m*.66,[.4,1,.95],.8)}
  else if(k==='varkesh'){for(const sx of[-1,1])for(const sz of[-1,1])bx(x+sx*w*.42,y+.9,z+sz*d*.42,w*.18,2.6,d*.18,[.2,.16,.15]);if(big){g.set(x+w*.2,y+3,z-d*.2).cyl(m*.05,m*.07,6,8,[.18,.15,.14]);bx(x+w*.2,y+6.2,z-d*.2,m*.1,.4,m*.1,[1,.55,.2],1)}}
  else if(k==='ostrova'){bx(x,y+.4,z,w*.4,.8,d*.4,S0.trim);g.set(x,y+.8+m*.5,z).cyl(m*.17,.05,m,4,[.21,.2,.26]);bx(x,y+.9+m,z,.3,.3,.3,[.75,.55,1],1)}
  else if(k==='freeport'){const c=[[1,.5,.82],[.5,.85,1],[1,.78,.42],[.5,1,.45]][Math.floor(rn()*4)];bx(x,y+1.6,z+d*.4,w*.6,2.6,.2,[.1,.1,.12]);bx(x,y+1.6,z+d*.4+.12,w*.52,2,.05,c,1);bx(x-w*.2,y+.6,z-d*.1,1.8,1.2,1.2,[.75,.32,.2]);bx(x+w*.2,y+.5,z-d*.2,1.6,1,1.2,[.2,.5,.6]);bx(x+w*.35,y+2.5,z-d*.35,.08,5,.08,S0.metal)}
  else if(k==='unbound'){bx(x-w*.15,y+1,z,w*.4,2,d*.5,[.3,.22,.17]);bx(x+w*.5,y-2,z,.3,3,d*.5,[.44,.27,.16]);bx(x+w*.3,y+1.6,z-d*.3,.06,3.2,.06,[.1,.1,.1]);bx(x+w*.3,y+3.3,z-d*.3,.3,.3,.3,S0.lightC,1)}
  else{bx(x,y+.5,z,w*.3,1,d*.3,S0.trim);bx(x,y+1.1,z,w*.34,.12,d*.34,A,.7)}}
function iwWinRows(K,hz,f,a0,a1,y0,y1,out){const{bx,rn,S0}=K,n=Math.max(1,Math.floor((a1-a0)/2.6)),rows=Math.max(0,Math.floor((y1-y0)/3.1)),WC=[[1,.84,.54],[.74,.87,1],[1,.95,.84]];
  for(let r=0;r<rows;r++)for(let i=0;i<n;i++){if(rn()<.3)continue;const a=a0+(a1-a0)*(i+.5)/n,y=y0+1.7+r*3.1,c=WC[Math.floor(rn()*3)],e=rn()<.6?.75:.12;if(hz)bx(a,y,f+out*.03,1.5,1.5,.05,e>.5?c:[.2,.26,.32],e);else bx(f+out*.03,y,a,.05,1.5,1.5,e>.5?c:[.2,.26,.32],e)}}
function iwExt(R,K){const{bx,sheet,v,S0}=K,o=.34,eh=R.h+.5+(R.up||0),y0=R.y,y1=R.y+eh,wc=R.ecol||mixC(S0.wall,S0.trim,.25),cell=3;
  for(const sd of'nsew'){if(R.noext&&R.noext[sd])continue;const hz=sd==='n'||sd==='s',a0=(hz?R.x0:R.z0)-o,a1=(hz?R.x1:R.z1)+o,f=sd==='n'?R.z0-o:sd==='s'?R.z1+o:sd==='w'?R.x0-o:R.x1+o,N=sd==='n'?[0,0,1]:sd==='s'?[0,0,-1]:sd==='w'?[1,0,0]:[-1,0,0],out=sd==='n'||sd==='w'?-1:1;
    const one=(a,b,ya,yb,col)=>{if(b-a<.03||yb-ya<.03)return;if(hz)sheet([a,ya,f],[b-a,0,0],[0,yb-ya,0],N,0,cell,col||wc);else sheet([f,ya,a],[0,0,b-a],[0,yb-ya,0],N,0,cell,col||wc)};
    let c=a0;for(const q of R.gaps[sd].slice().sort((p,r)=>p[0]-r[0])){one(c,q[0],y0,y1);one(q[0],q[1],y0,q[2]);one(q[0],q[1],q[3],y1);const m=(q[0]+q[1])/2,L=q[1]-q[0];if(!q[4]){if(hz)bx(m,q[3]+.45,f+out*.06,L+1.2,.5,.1,S0.acc,.8);else bx(f+out*.06,q[3]+.45,m,.1,.5,L+1.2,S0.acc,.8)}c=q[1]}one(c,a1,y0,y1);
    // (5 Dec 2026, user: "lower walls blocking all the entrances and exits") the trim band at the wall's foot stops at every doorway
    {let c2=a0;for(const q of R.gaps[sd].filter(q=>q[2]<y0+S0.dado).sort((p,r)=>p[0]-r[0]).concat([[a1,a1]])){if(q[0]-c2>.05){const m=(c2+q[0])/2,L=q[0]-c2;if(hz)bx(m,y0+S0.dado*.5,f+out*.02,L,S0.dado,.05,S0.trim);else bx(f+out*.02,y0+S0.dado*.5,m,.05,S0.dado,L,S0.trim)}c2=q[1]}}
    if(R.up)iwWinRows(K,hz,f,a0+.6,a1-.6,R.y+R.h+.4,y1-.3,out);
    if(hz)bx((a0+a1)/2,y1+.15,f,a1-a0+.3,.3,.3,S0.trim);else bx(f,y1+.15,(a0+a1)/2,.3,.3,a1-a0+.3,S0.trim)}
  if(R.dome)return;sheet([R.x0-o,y1,R.z0-o],[R.x1-R.x0+2*o,0,0],[0,0,R.z1-R.z0+2*o],[0,-1,0],0,4,S0.trim);
  iwCrown(K,(R.x0+R.x1)/2,y1,(R.z0+R.z1)/2,R.x1-R.x0,R.z1-R.z0,(R.up||0)>6)}
// ---- (5 Dec 2026, user: the hangar art pass) a bay's working clutter and its shell. iwHangar (plan time) stands clusters of
// kit along both side walls, each in a painted square, clear of what the plan says to keep clear (c.keep: {s: side or 0, z0,
// z1}); iwHangarShell (build time) dresses the bay itself: a lit grid in the dark deck with marker lights down the lane, a
// hazard sill and a bright rim round the mouth, tall wall panels with a line of light and big risers, a truss grid with
// recessed light panels, ducts and hanging cables, a gantry with its grab, and a walkway with railings along each wall.
const IW_HG=[[['chg',.7,-1.7,0],['chg',.7,-.5,0],['toolcart',2,1.5,.4],['worklight',2.7,-2.7,.5],['bay',1.9,.2,0,{w:3,d:6}]],
  [['genset',1,-1,0],['cyls',.62,1.7,0],['cones',2.7,.6,0],['hatch',2.4,-2.2,0]],
  [['scissor',1.7,-.8,0],['barrels',1,2.2,0],['bay',1.7,-.8,0,{w:3,d:3.6}]],
  [['lockers',.5,-.9,0],['reel',1.3,2.1,0],['cones',2.6,-2.4,0],['worklight',2.6,2.9,-.5]],
  [['rollstairs',1.4,-1.7,0],['rover',2,1.3,.5],['bay',2,1.3,0,{w:2.6,d:3.4}]],
  [['platform',1.9,0,0],['barrels',1,3,0],['chg',.7,-3,0]]];
function iwHangar(P,c){const{X,D}=c,free=(s,z)=>!c.keep.some(k=>(!k.s||k.s===s)&&z+3.4>k.z0&&z-3.4<k.z1);let n=0;
  for(const s of[1,-1])for(let z=-5.5,i=0;z>-D+(c.back||6)+3.4;z-=7.6,i++){if(!free(s,z))continue;const T=IW_HG[(prHash('hg'+P.seed)+(n++)*5+(s>0?0:3))%IW_HG.length];
    for(const[k,w,du,yr,a]of T)P.prop(k,s*(X-w),z+du,0,(s>0?-Math.PI/2:Math.PI/2)+yr,Object.assign({},a||{}))}}
function iwHangarShell(g,gl,glow,K,c){const{bx,v,rn}=K,S0=c.S,{X,D,HH,mw,mh}=c,k=S0.key,LC=S0.lightC,DK=S0.dark,MT=S0.metal,HZ=[.95,.72,.1],BK=[.05,.05,.06],hard=k==='varkesh',scr=k==='unbound',
    strip=hard?[1,.5,.2]:k==='ostrova'?[.7,.5,1]:k==='halcyon'?[.5,1,.95]:scr?[1,.7,.35]:c.lair?[.5,.9,1]:mixC(S0.acc,[.6,.9,1],.5),RIM=hard?[1,.75,.5]:k==='ostrova'?[.85,.75,1]:[.8,.97,1],back=c.back||8;
  // the deck: a lit grid, marker lights down the lane, a hazard sill at the mouth
  if(!scr){const sp=8;for(let x=-Math.floor((X-2)/sp)*sp;x<=X-2;x+=sp)bx(x,.011,-D/2,.05,.02,D-3,strip,.3);for(let z=-sp;z>-D+2;z-=sp)bx(0,.011,z,2*X-3,.02,.05,strip,.3)}
  for(let z=-6;z>-D+back;z-=8)for(const s of[-1,1]){const x=s*(mw-2.2);bx(x,.22,z,.12,.44,.12,BK);bx(x,.48,z,.15,.08,.15,[1,.6,.2],1);glow.push([x,.6,z,[1,.6,.2],.12,1.7])}
  for(let x=-mw+.6,i=0;x<mw;x+=1.2,i++)bx(x,.013,-1.55,.62,.02,.5,i&1?HZ:BK,i&1?.3:0);
  if(!c.lair){for(const s of[-1,1]){bx(s*(mw-.2),mh/2,-.74,.4,mh,.3,RIM,1);g.set(s*(mw-1.05),mh-1.05,-.74,qAxis(0,0,1,s*Math.PI/4,q0())).box(.4,3,.3,RIM,1);g.T=null;glow.push([s*(mw-2.5),mh*.5,-3,RIM,.35,9])}bx(0,mh-.2,-.74,2*mw,.4,.3,RIM,1);bx(0,.03,-.74,2*mw,.06,.3,RIM,.9);glow.push([0,mh-2,-4,RIM,.3,12])}
  // the walls: tall panels with a line of light, risers with collars (the Unbound: welded plates)
  const n=Math.max(2,Math.round(D/7)),ph=Math.min(HH-3,11);
  if(!c.lair)for(let i=0;i<n;i++){const z=-D*(i+.5)/n;for(const s of[-1,1]){const x=s*(X-.14);bx(x,ph/2+.6,z,.16,ph,3.6,v(scaleC(S0.wall,hard?.7:.85),.04));
      if(!scr){bx(x-s*.1,ph/2+.6,z,.05,ph-1.6,.14,strip,.95);glow.push([x-s*1.2,3,z,strip,.12,4])}else bx(x-s*.1,ph*.4,z+.8,.05,1.6+rn()*2,1.8,v([.42,.27,.17],.15));
      if(hard)for(const yy of[.9,ph])bx(x-s*.1,yy,z,.06,.5,3.6,i&1?HZ:BK,.15)}}
  for(let i=0;i<n;i+=2){const z=-D*(i+.5)/n+2.7;if(z<-D+back||c.lair&&z<-D+14)continue;for(const s of c.lair?[1]:[-1,1]){const px=s*(X-.8),pr=hard?.5:.36,pc=k==='ostrova'?S0.trim:v(MT,.05),top=Math.min(HH*.76,13);g.set(px,top/2,z).cyl(pr,pr,top,8,pc);g.T=null;bx(px-s*.9,top,z,2.2,pr*1.8,pr*1.8,pc);for(const yy of[1.6,top*.6])bx(px,yy,z,pr*2.3,.16,pr*2.3,DK)}}
  // overhead: trusses, recessed light panels, ducts, cables, the gantry and its grab
  if(!c.lair){const ty=HH-1.1,m=Math.max(2,Math.round(X/7));for(let i=1;i<n;i++){const z=-D*i/n;bx(0,ty,z,2*X,.14,.14,BK);bx(0,ty-.9,z,2*X,.1,.1,BK);for(let x=-X+1.5;x<X;x+=3)bx(x,ty-.45,z,.06,.9,.06,BK);if(typeof IW_ART==='object'&&IW_ART.on)for(let x=-X+1.5,sg=1;x<X-3;x+=3,sg=-sg){g.set(x+1.5,ty-.45,z,qAxis(0,0,1,sg*1.28,q0())).box(.05,3.1,.05,BK);g.T=null}}
    for(let j=1;j<m;j++){const x=-X+2*X*j/m;bx(x,ty,-D/2,.14,.14,D,BK);bx(x,ty-.9,-D/2,.1,.1,D,BK)}
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){if((i+j)&1)continue;const x=-X+2*X*(j+.5)/m,z=-D*(i+.5)/n;bx(x,HH-.22,z,2.6,.1,2.6,BK);bx(x,HH-.3,z,2.2,.06,2.2,LC,1);glow.push([x,HH-3.5,z,LC,.42*S0.lightK*(scr?.5:1),15])}
    for(const s of[-1,1]){g.set(s*(X-2.3),HH-2.5,-D/2,cvRx(Math.PI/2)).cyl(.7,.7,D-4,10,v(MT,.05));g.T=null;for(let z=-4;z>-D+3;z-=6)bx(s*(X-2.3),HH-2.5,z,1.56,1.56,.2,DK)}
    for(let i=0;i<10;i++){const x=(rn()*2-1)*(X-5),z=-3-rn()*(D-8),len=1.5+rn()*3;if(Math.abs(x)<10.6&&z<-D+11)continue;bx(x,HH-1.6-len/2,z,.04,len,.04,BK);if(scr||i%3===0){bx(x,HH-1.6-len,z,.24,.22,.24,[1,.8,.5],1);glow.push([x,HH-2.4-len,z,[1,.75,.45],.3,6])}}
    const gz=-D*.3,gy=HH-3.4,YB=hard?[.5,.4,.18]:[.85,.62,.1],tx=2;bx(0,gy,gz,2*X-1.6,.7,.5,v(YB,.05));bx(0,gy,gz+1.4,2*X-1.6,.7,.5,v(YB,.05));for(const s of[-1,1]){bx(s*(X-.7),gy-.6,-D/2,.4,.3,D-4,MT);bx(s*(X-.9),gy,gz+.7,.5,.9,2,DK)}
    for(let x=-X+2,i=0;x<X-2;x+=1.6,i++)if(i&1)bx(x,gy,gz-.26,.8,.7,.02,BK);bx(tx,gy-.5,gz+.7,1.8,.5,1.9,DK);bx(tx+.95,gy-.5,gz+.7,.06,.3,.3,[1,.6,.1],1);for(const a of[-.6,.6])for(const b of[.3,1.1])bx(tx+a,gy-1.55,gz+b,.03,1.6,.03,BK);
    bx(tx,gy-2.4,gz+.7,1.9,.24,1.2,v(YB,.05));for(const a of[-.85,.85])bx(tx+a,gy-2.85,gz+.7,.18,.8,1.2,DK)}
  // a walkway along each wall, with its railing and a ladder
  if(!c.lair){const my=c.mez||6.4;for(const s of[-1,1]){const cuts=c.keep.filter(q=>q.tall&&(!q.s||q.s===s)).sort((a,b)=>b.z1-a.z1);let z1=-7;const segs=[];for(const q of cuts.concat([{z0:-D+back,z1:-D+back-1}])){if(z1-q.z1>6)segs.push([z1,q.z1+.5]);z1=Math.min(z1,q.z0-.5)}
      for(const[a,b]of segs){const zc=(a+b)/2,len=a-b,x=s*(X-1.05);bx(x,my,zc,1.8,.12,len,v(MT,.04));bx(s*(X-1.95),my+.08,zc,.1,.06,len,HZ,.25);bx(s*(X-1.95),my+1.05,zc,.05,.05,len,HZ);bx(s*(X-1.95),my+.58,zc,.03,.03,len,MT);for(let z=a;z>=b;z-=2)bx(s*(X-1.95),my+.55,z,.05,1,.05,HZ);
        for(let z=a-1;z>=b;z-=4){g.set(s*(X-.9),my-.75,z,qAxis(0,0,1,s*.75,q0())).box(.08,2,.08,DK);g.T=null}bx(x,my-.08,zc,.06,.04,len,strip,.6);
        for(const o of[-.25,.25])bx(s*(X-2.1),my/2+.5,b+.6+o,.05,my+1,.05,MT);for(let y=.4;y<my;y+=.36)bx(s*(X-2.1),y,b+.6,.04,.04,.5,MT)}}}}
// ---- (5 Dec 2026, batch 7: "push that style onto all the walk-around screens") every room with a use keeps that use's kit along
// its walls. iwFit runs when a plan is finished: for each such room it walks the walls and stands small clusters wherever
// nothing is in the way: clear of doors and windows, of everything already placed, of where you stand at a station and what
// you face there, of screens, people and stairs. Every prop it stands is solid and hugs its wall, so the floor stays open.
const IW_USE={tavern:['kegs','drinkcrates','booth','vend','barrels','booth','cabinet'],shop:['toolrack','toolcart','cyls','genset','chg','lockers','toolrack','barrels','worklight'],office:['cabinet','planter','servers','cabinet'],bed:['cabinet','locker','planter'],
  cc:['servers','cabinet','servers','chg'],conc:['bench','planter','infopost','vend','bench','chg'],market:['drinkcrates','barrels','kegs','shelf','vend','cabinet'],store:['barrels','toolcart','cyls','lockers','genset','reel'],crew:['lockers','cabinet'],
  hall:['bench','vend','infopost','planter','chg','bench'],defence:['servers','lockers','cyls','cabinet'],yard:['toolcart','servers','chg','toolrack'],admin:['cabinet','servers','planter','bench','cabinet'],exch:['servers','infopost','bench','planter','servers'],lobby:['planter','bench','vend']};
const IW_GAP={conc:5.5,hall:4.5,exch:4,lobby:3,office:3,bed:3.2,admin:3};
function iwFit(P,uses){for(const id in uses){const R=P.rooms[id];if(!R)continue;R.use=uses[id];const L=IW_USE[R.use];if(!L||R.sky)continue;const gap=IW_GAP[R.use]||2.2;let n=prHash('fit'+P.seed+id)%L.length;
    const st=P.st.filter(s=>Math.abs(s.y-R.y)<1),sc=P.screens.map(q=>({x:(q.a[0]+q.b[0])/2,z:(q.a[2]+q.b[2])/2,y:q.c[1],r:Math.hypot(q.a[0]-q.b[0],q.a[2]-q.b[2])/2})).filter(q=>Math.abs(q.y-R.y)<3),D=P.doors.filter(d=>d.A===R||d.B===R);
    const ok=(x,z,hw,hd)=>{const dr=(px,pz,m)=>Math.abs(px-x)<hw+m&&Math.abs(pz-z)<hd+m;
      for(const q of P.sol)if(Math.abs(q[4]-R.y)<.6&&Math.abs(q[0]-x)<q[2]+hw+.35&&Math.abs(q[1]-z)<q[3]+hd+.35)return false;
      for(const s of st)if(dr(s.x,s.z,1.25)||dr(s.a[0],s.a[1],.9))return false;for(const d of D)if(dr(d.x,d.z,1.5+d.w/2))return false;for(const q of sc)if(dr(q.x,q.z,q.r+.3))return false;
      for(const q of P.npc){const px=q.path?q.path[0][0]:q.x,pz=q.path?q.path[0][1]:q.z;if(Math.abs((q.y||0)-R.y)<1&&dr(px,pz,.8))return false}
      for(const q of P.props)if(Math.abs(q.y-R.y)<1&&dr(q.x,q.z,(q.a.w?q.a.w/2:q.a.len?q.a.len/2:.7)+.3))return false;
      for(const q of P.stairs)if(x+hw>q.x0-.5&&x-hw<q.x1+.5&&z+hd>Math.min(q.zf,q.zt)-.5&&z-hd<Math.max(q.zf,q.zt)+.5)return false;return true};
    for(const sd of'nwse'){if(R.no[sd])continue;const hz=sd==='n'||sd==='s',a0=(hz?R.x0:R.z0)+1,a1=(hz?R.x1:R.z1)-1,yaw=sd==='n'?0:sd==='s'?Math.PI:sd==='w'?Math.PI/2:-Math.PI/2;let a=a0,run=0;
      while(a<a1){const k=L[n%L.length],F=IW_SOL[k]||[.6,.4],hw=F[0],hd=F[1],c=a+hw;if(c+hw>a1)break;
        if(!R.gaps[sd].some(q=>c+hw>q[0]-1.1&&c-hw<q[1]+1.1)){const dd=hd+.1,x=hz?c:(sd==='w'?R.x0+dd:R.x1-dd),z=hz?(sd==='n'?R.z0+dd:R.z1-dd):c;
          if(ok(x,z,hz?hw:hd,hz?hd:hw)){P.prop(k,x,z,R.y,yaw,{fit:1});n++;run++;a=c+hw+(run%3?.3:gap);continue}}
        a+=.9;run=0}}}}
// the head of a room with a use: slim trusses with recessed light panels between them, a duct and a cable tray along a wall,
// short drops of cable, upright lines of light on the walls, and in the tallest halls a railed gallery along each long wall
function iwRoomTop(R,K){const{bx,g,gl,glow,S0,rn,v}=K,u=R.use,w=R.x1-R.x0,d=R.z1-R.z0,y1=R.y+R.h,BK=[.05,.05,.06],k=S0.key,soft=u==='office'||u==='bed'||u==='lobby'||u==='admin',HZ=[.95,.72,.1],
    tc=k==='halcyon'?[.8,.84,.86]:k==='ostrova'?S0.trim:BK,strip=k==='varkesh'?[1,.5,.2]:k==='ostrova'?[.7,.5,1]:k==='halcyon'?[.5,1,.95]:k==='unbound'?[1,.7,.35]:mixC(S0.acc,[.6,.9,1],.5);if(R.h<3.3)return;
  const sp=soft?5:3.6,nx=Math.max(1,Math.round(w/sp)),nz=Math.max(1,Math.round(d/sp)),ty=y1-.26;
  if(!soft||R.h>=3.8){for(let i=1;i<nx;i++)bx(R.x0+w*i/nx,ty,(R.z0+R.z1)/2,.08,.16,d-.3,tc);for(let j=1;j<nz;j++)bx((R.x0+R.x1)/2,ty,R.z0+d*j/nz,w-.3,.16,.08,tc);if(typeof IW_ART==='object'&&IW_ART.on&&IW_ART.truss)IW_ART.truss({bx,R,nx,nz,ty,w,d,tc,S0,strip})}
  if(!soft&&k!=='ostrova'){const lx=w>=d,L=(lx?w:d)-1.2,r=R.h>=5?.3:.2,py=y1-.5-r,pz=lx?R.z1-.6-r:R.x1-.6-r,gaps=R.gaps[lx?'s':'e'];if(!gaps.some(q=>q[3]>py-r-.1)){if(lx)bx((R.x0+R.x1)/2,py,pz,L,r*2,r*2,v(S0.metal,.04));else bx(pz,py,(R.z0+R.z1)/2,r*2,r*2,L,v(S0.metal,.04));
      for(let a=1;a<L;a+=2.4){if(lx)bx(R.x0+.6+a,py,pz,.12,r*2+.1,r*2+.1,BK);else bx(pz,py,R.z0+.6+a,r*2+.1,r*2+.1,.12,BK)}}
    if(u==='cc'||u==='shop'||u==='defence'||u==='yard'||u==='store'){const tz=lx?R.z0+.5:R.x0+.5,g2=R.gaps[lx?'n':'w'];if(!g2.some(q=>q[3]>y1-1)){if(lx)bx((R.x0+R.x1)/2,y1-.72,tz,L,.05,.4,BK);else bx(tz,y1-.72,(R.z0+R.z1)/2,.4,.05,L,BK);
        for(let a=.8;a<L;a+=1.1){const c=[[.75,.2,.15],[.2,.4,.7],[.8,.65,.2]][Math.floor(rn()*3)],dl=.2+rn()*.5;if(lx)bx(R.x0+.6+a,y1-.72-dl/2,tz+.1,.03,dl,.03,c);else bx(tz+.1,y1-.72-dl/2,R.z0+.6+a,.03,dl,.03,c)}}}}
  if(!soft&&R.h>=4)for(let i=0;i<Math.min(8,Math.round(w*d/40));i++){const x=R.x0+1.5+rn()*(w-3),z=R.z0+1.5+rn()*(d-3),dl=.3+rn()*(R.h>5?1.2:.5);bx(x,y1-dl/2,z,.03,dl,.03,BK);if(i%2===0)bx(x,y1-dl-.06,z,.1,.1,.1,strip,1)}
  // upright lines of light on the walls
  for(const sd of'nsew'){if(R.no[sd]||R.dimw)continue;const hz=sd==='n'||sd==='s',a0=hz?R.x0:R.z0,a1=hz?R.x1:R.z1,L=a1-a0,n=Math.max(1,Math.round(L/(soft?6:4.2)));for(let i=0;i<n;i++){const a=a0+L*(i+.5)/n+1.05;if(a>a1-.4||!iwClear(R,sd,a,.5))continue;const y0=R.y+S0.dado+.25,hh=R.h-S0.dado-.9;if(hh<1)continue;
      const f=sd==='n'?R.z0+.05:sd==='s'?R.z1-.05:sd==='w'?R.x0+.05:R.x1-.05;if(hz)bx(a,y0+hh/2,f,.07,hh,.05,strip,.9);else bx(f,y0+hh/2,a,.05,hh,.07,strip,.9)}}
  // a railed gallery along each long wall of the tallest halls
  if((u==='conc'||u==='exch')&&R.h>=7&&w*d>420){const my=R.y+4.5,lx=w>=d;for(const s of[0,1]){const sd=lx?(s?'s':'n'):(s?'e':'w');if(R.gaps[sd].some(q=>q[3]>my-.4))continue;const f=lx?(s?R.z1-.9:R.z0+.9):(s?R.x1-.9:R.x0+.9),e=lx?(s?R.z1-1.75:R.z0+1.75):(s?R.x1-1.75:R.x0+1.75),a0=(lx?R.x0:R.z0)+1.5,a1=(lx?R.x1:R.z1)-1.5,m=(a0+a1)/2,L=a1-a0;
      const B2=(c,y,th,hh,col,em)=>{if(lx)bx(m,y,c,L,hh,th,col,em);else bx(c,y,m,th,hh,L,col,em)};B2(f,my,1.7,.12,v(S0.metal,.04));B2(e,my+.07,.1,.06,HZ,.25);B2(e,my+1.05,.05,.05,k==='halcyon'||k==='ostrova'?S0.trim:HZ);B2(e,my+.55,.03,.9,[.4,.6,.7],.12);B2(f,my-.09,.06,.04,strip,.7);
      for(let a=a0;a<=a1;a+=2.5){if(lx){bx(a,my+.55,e,.05,1,.05,tc);g.set(a,my-.7,f+(s?.5:-.5),qAxis(1,0,0,(s?-1:1)*.75,q0())).box(.07,1.9,.07,BK)}else{bx(e,my+.55,a,.05,1,.05,tc);g.set(f+(s?.5:-.5),my-.7,a,qAxis(0,0,1,(s?1:-1)*.75,q0())).box(.07,1.9,.07,BK)}g.T=null}}}}
// ---- props, in the plan's style
function iwProps(g,gl,P,glow,fires,rn,v){const S0=P.S,ACC=S0.acc,MT=S0.metal,DK=S0.dark,WD=S0.wood,BLK=[.05,.055,.065],HZ=[.95,.64,.1],CR=[[.42,.33,.2],[.24,.33,.3],[.36,.36,.38],[.45,.24,.16],[.2,.27,.4]];
  for(const p of P.props){const q=cvRy(p.yaw),a=p.a,y=p.y,T={x:0,y:0,z:0};
    const f=(lx,ly,lz,lq)=>{qRot(q,lx,ly,lz,T);return g.set(p.x+T.x,y+T.y+ly*0,p.z+T.z,lq?qMul(q,lq,q0()):q)},B=(lx,ly,lz,w,h,d,col,em)=>typeof IW_ART==='object'&&IW_ART.on?f(lx,ly,lz).cbox(w,h,d,col,em):f(lx,ly,lz).box(w,h,d,col,em),W=(lx,ly,lz)=>{qRot(q,lx,ly,lz,T);return[p.x+T.x,y+ly,p.z+T.z]},GL=(lx,ly,lz,c,k,r)=>{const w=W(lx,ly,lz);glow.push([w[0],w[1],w[2],c,k,r])};
    let crN=0;const crate=(lx,ly,lz,w,h,d,col)=>{if(typeof IW_ART==='object'&&IW_ART.on&&IW_ART.crate){IW_ART.crate({f},lx,ly,lz,w,h,d,col,crN++);return}B(lx,ly+h/2,lz,w,h,d,v(col,.1));B(lx,ly+h-.04,lz,w+.05,.07,d+.05,scaleC(col,.6));B(lx,ly+.05,lz,w+.05,.08,d+.05,scaleC(col,.6))};
    if(typeof IW_ART==='object'&&IW_ART.on&&IW_ART.draw[p.k]){IW_ART.draw[p.k]({g,gl,p,a,f,B,W,GL,S0,v,rn,P,seed:P.seed,wx:(lx,lz)=>W(lx,0,lz)[0],wz:(lx,lz)=>W(lx,0,lz)[2]});g.T=null;continue}
    switch(p.k){
    case'crates':{const n=a.n||3;for(let i=0;i<n;i++){const lx=(i%3-1)*1.25*(a.sp||1),lz=(Math.floor(i/3)%3-1)*1.25*(a.sp||1),ly=Math.floor(i/9)*1.12;crate(lx,ly,lz,1.1,1.05,1.1,S0.scrap?mixC(CR[i%5],[.4,.25,.15],.5):CR[(i*7+P.seed)%5])}break}
    case'pallet':{B(0,.08,0,a.w||2.6,.16,a.d||2.6,WD);const n=a.n||0,cols=Math.max(1,Math.floor((a.w||2.6)/1.25)),rows=Math.max(1,Math.floor((a.d||2.6)/1.25));for(let i=0;i<n;i++){const c=i%cols,r=Math.floor(i/cols)%rows,l=Math.floor(i/(cols*rows));crate((c-(cols-1)/2)*1.25,.16+l*1.12,(r-(rows-1)/2)*1.25,1.1,1.05,1.1,CR[(i*3+c)%5])}break}
    case'outline':{const w=a.w||2.6,d=a.d||2;for(const s of[-1,1]){B(s*w/2,.012,0,.08,.02,d,HZ,.35);B(0,.012,s*d/2,w,.02,.08,HZ,.35)}break}
    case'workbench':{B(0,.9,0,3.2,.08,1,WD);for(const sx of[-1,1])for(const sz of[-1,1])B(sx*1.5,.45,sz*.42,.08,.9,.08,MT);B(0,.3,0,3,.05,.8,MT);if(a.tools){B(-.9,1.02,.1,.5,.16,.3,[.6,.2,.15]);B(.6,1,0,.3,.12,.5,MT);B(1.2,1.25,-.3,.08,.6,.08,BLK);B(1.2,1.55,-.1,.3,.1,.3,S0.lightC,1);GL(1.2,1.4,.2,S0.lightC,.35,2.4)}break}
    case'machine':{const t=a.t||0,c=[[.3,.36,.42],[.4,.36,.28],[.28,.38,.34]][t%3];B(0,1.1,0,2.6,2.2,2,v(c));B(0,2.3,0,2.2,.2,1.6,DK);B(0,1.4,1.02,1.4,.8,.05,BLK);B(0,1.4,1.05,1.2,.6,.02,ACC,.7);B(-.95,.7,1.02,.3,.3,.06,HZ,.5);B(.95,2.6,0,.3,.8,.3,MT);B(.95,3.05,0,.5,.12,.5,DK);
      for(let i=0;i<3;i++)B(-1+i*.3,2.45,.6,.12,.12,.12,[.3,1,.5],1);GL(0,1.6,1.8,ACC,.4,3);break}
    case'forge':{B(0,1.2,0,3.2,2.4,2.8,v([.28,.24,.22]));B(0,2.9,0,1.2,1,1.2,DK);B(0,3.9,0,.8,1.2,.8,BLK);B(0,.9,1.42,1.6,.9,.06,BLK);B(0,.56,1.58,1.3,.08,.34,MT);const w=W(0,.62,1.5);qRot(q,1,0,0,T);const ax=T.x,az=T.z;qRot(q,0,0,1,T);fires.push({x:w[0],y:w[1],z:w[2],w:.5,ax,az,nx:T.x,nz:T.z});GL(0,1,2.2,[1,.5,.15],.9,4.5);B(1.9,.45,.8,.6,.9,.6,MT);break}
    case'console':{B(0,.5,0,1.8,1,.8,v(MT));B(0,1.25,-.18,1.7,.6,.06,BLK,0);f(0,1.25,-.14,cvRx(-.2)).box(1.56,.5,.02,a.c||ACC,.75);B(0,1.02,.2,1.5,.04,.34,DK);for(let i=0;i<5;i++)B(-.6+i*.3,1.05,.2,.14,.03,.1,[[.3,1,.5],[1,.7,.2],[.4,.7,1]][i%3],1);GL(0,1.4,.8,a.c||ACC,.35,2.6);break}
    case'bigscreen':{const w=a.w||4,h=a.h||2.2;B(0,a.y0||1.9,0,w+.2,h+.2,.08,BLK);B(0,a.y0||1.9,.05,w,h,.02,a.c||[.08,.14,.26],.55);GL(0,a.y0||1.9,1.2,a.c||[.4,.6,.9],.3,4);break}
    case'board':{const w=a.w||2.4,tc=a.c?mixC(a.c,ACC,.3):mixC(ACC,[.6,.9,1],.5);B(0,1.75,0,w,1.5,.06,S0.scrap?WD:BLK);B(0,1.75,.04,w-.14,1.36,.02,[.05,.07,.1],.25);B(0,2.47,.05,w-.14,.04,.03,tc,1);
      for(let i=0;i<(a.n||6);i++){const cx=-w/2+.42+(i%4)*(w-.84)/3,cy=2.08-Math.floor(i/4)*.62;B(cx,cy,.055,.42,.5,.012,[.1,.14,.2],.3);B(cx,cy+.16,.065,.32,.035,.01,tc,.9);for(let k=0;k<3;k++)B(cx-.04+rn()*.04,cy+.04-k*.09,.065,.2+rn()*.12,.02,.01,[.7,.8,.9],.6)}
      GL(0,1.8,.9,tc,.18,2.4);break}
    case'table':{B(0,.74,0,1.3,.06,1.3,WD);B(0,.37,0,.14,.74,.14,MT);B(0,.03,0,.6,.06,.6,MT);const n=a.n===undefined?3:a.n;for(let i=0;i<n;i++){const an=i/n*TAU+.4;B(Math.cos(an)*1.05,.24,Math.sin(an)*1.05,.4,.48,.4,S0.rich>.4||S0.curves?scaleC(ACC,.6):MT)}if(a.mug){B(.2,.83,.1,.1,.14,.1,[.7,.6,.3]);B(-.3,.82,-.2,.1,.12,.1,[.5,.55,.6])}break}
    case'longtable':{const L=a.len||5;B(0,.74,0,L,.07,1,WD);for(const s of[-1,1]){B(s*(L/2-.3),.37,0,.1,.74,.8,MT);B(0,.42,s*.85,L,.06,.36,WD);B(s*(L/2-.3),.21,.85,.08,.42,.3,MT);B(s*(L/2-.3),.21,-.85,.08,.42,.3,MT)}break}
    case'bar':{const L=a.len||4,top=S0.rich>.4||S0.curves?[.2,.18,.16]:WD;B(0,.55,0,L,1.1,.6,v(S0.trim));B(0,1.13,.05,L+.2,.07,.8,top);B(0,.1,.42,L,.06,.12,S0.metal);for(let i=0;i<Math.floor(L/1.1);i++)B(-L/2+.6+i*1.1,.38,.95,.36,.76,.36,MT);
      B(0,1.5,-1.3,L,3,.3,v(S0.trim));for(let k=0;k<3;k++){B(0,1.2+k*.55,-1.1,L-.2,.04,.3,WD);for(let i=0;i<Math.floor(L/.28);i++)if(rn()<.8)B(-L/2+.25+i*.28,1.36+k*.55,-1.1,.09,.28,.09,[[.3,.7,.4],[.8,.5,.2],[.5,.6,.9],[.8,.3,.3]][Math.floor(rn()*4)],.35)}
      if(S0.rich>.3||S0.curves||S0.neon)B(0,2.95,-1.12,L,.06,.06,ACC,1);GL(0,2,.4,S0.lightC,.5,4);break}
    case'bed':{B(0,.3,0,2.2,.3,1.6,v(S0.rich>.4?WD:MT));B(0,.52,0,2.1,.18,1.5,[.8,.78,.72]);B(-.8,.66,0,.5,.12,1.1,[.9,.9,.88]);B(.3,.63,0,1.4,.06,1.52,scaleC(ACC,.6));B(-1.12,.7,0,.08,1.1,1.6,S0.rich>.4?WD:MT);break}
    case'bunk':{for(const yy of[.4,1.9]){B(0,yy,0,2.05,.1,1,MT);B(0,yy+.12,0,1.95,.14,.9,[.6,.6,.56]);B(-.75,yy+.24,0,.4,.1,.7,[.85,.85,.82]);B(.3,yy+.21,0,1.2,.05,.92,scaleC(ACC,.5))}for(const sx of[-1,1])for(const sz of[-1,1])B(sx*1,1.2,sz*.48,.07,2.4,.07,MT);B(1.06,1.15,0,.05,1.5,.4,MT);break}
    case'locker':{B(0,1,0,.9,2,.5,v(MT));B(0,1,.26,.02,1.9,.01,DK);B(.2,1.2,.27,.06,.14,.02,BLK);break}
    case'desk':{B(0,.76,0,2.2,.07,1,S0.rich>.4?WD:v(MT));B(-.9,.38,0,.3,.76,.9,S0.trim);B(.9,.38,0,.3,.76,.9,S0.trim);B(0,1.22,-.3,1.1,.6,.04,BLK);f(0,1.22,-.27,cvRx(-.12)).box(1,.5,.02,ACC,.7);B(.75,.85,.2,.2,.12,.14,[.7,.6,.3]);B(0,.3,1,.6,.6,.6,scaleC(ACC,.5));B(0,.8,1.28,.6,.7,.08,scaleC(ACC,.5));GL(0,1.3,.6,ACC,.3,2.4);break}
    case'sofa':{B(0,.3,0,2.4,.4,.9,scaleC(ACC,.55));B(0,.7,-.38,2.4,.5,.16,scaleC(ACC,.5));for(const s of[-1,1])B(s*1.15,.5,0,.14,.5,.9,scaleC(ACC,.45));break}
    case'rug':{B(0,.012,0,a.w||3,.02,a.d||2,scaleC(ACC,.45));B(0,.016,0,(a.w||3)-.4,.02,(a.d||2)-.4,scaleC(ACC,.3));break}
    case'planter':{B(0,.3,0,1.5,.6,1.5,S0.curves?[.8,.82,.84]:v(S0.trim));B(0,.6,0,1.3,.04,1.3,[.2,.14,.1]);for(let i=0;i<7;i++){const an=i/7*TAU,r=.3+rn()*.25,hh=.5+rn()*.7;f(Math.cos(an)*r,.6+hh/2,Math.sin(an)*r,cvRx((rn()-.5)*.5)).box(.08,hh,.3,v([.18,.5,.24],.2))}B(0,1.3,0,.5,.5,.5,v([.2,.55,.26],.2));break}
    case'tree':{B(0,.25,0,1,.5,1,v(S0.trim));B(0,1.4,0,.16,2,.16,[.3,.22,.15]);for(let i=0;i<5;i++){const an=i/5*TAU;B(Math.cos(an)*.5,2.5+rn()*.4,Math.sin(an)*.5,.9,.7,.9,v([.16,.46,.22],.25))}B(0,3.1,0,1,.8,1,v([.2,.52,.26],.2));break}
    case'grass':{B(0,.05,0,a.w||4,.1,a.d||4,v([.16,.4,.2],.1));for(let i=0;i<(a.n||10);i++){const lx=(rn()-.5)*((a.w||4)-.4),lz=(rn()-.5)*((a.d||4)-.4);B(lx,.25,lz,.3,.4,.3,v([.2,.5,.24],.3));if(rn()<.3)B(lx,.5,lz,.12,.12,.12,[[1,.8,.3],[.9,.4,.6],[.8,.8,1]][i%3],.3)}break}
    case'fount':{f(0,.3,0).cyl(1.6,1.6,.6,12,S0.curves?[.8,.82,.85]:v(S0.trim));f(0,.56,0).cyl(1.4,1.4,.1,12,[.2,.5,.7],.35);f(0,1,0).cyl(.2,.3,1.4,8,S0.trim);f(0,1.75,0).cyl(.5,.2,.14,8,S0.trim);GL(0,1.2,0,[.4,.7,1],.4,4);break}
    case'banner':{const hh=a.h||3;B(0,hh/2+(a.y0||1.4),0,1.2,hh,.04,scaleC(ACC,.85),.1);B(0,hh+(a.y0||1.4)+.05,0,1.4,.08,.08,S0.trim);B(0,hh/2+(a.y0||1.4)+.4,.03,.6,.6,.02,[.92,.9,.84],.2);break}
    case'stall':{const c=[[.8,.3,.25],[.25,.5,.75],[.8,.65,.2],[.3,.65,.4],[.6,.35,.7]][(a.i||0)%5];B(0,.5,0,2.8,1,1.4,v(S0.scrap?[.34,.26,.2]:S0.trim));B(0,1.03,0,3,.06,1.6,WD);for(const sx of[-1,1])B(sx*1.4,1.5,-.7,.07,3,.07,MT);B(0,2.8,-.1,3.2,.06,1.9,S0.curves?[.9,.92,.94]:v(c,.1));B(0,2.6,.82,3.2,.34,.04,S0.curves?scaleC(ACC,.9):c,S0.neon?.6:.1);
      for(let i=0;i<6;i++)B(-1.1+i*.44,1.2,(i%2)*.3-.1,.3,.26,.3,v(CR[(i+(a.i||0))%5],.2));if(S0.neon){B(0,3.1,.4,2,.1,.06,[c[0],c[1],c[2]],1);GL(0,2.6,1.4,c,.35,3.2)}if(S0.hang||S0.scrap){B(1.2,2.3,.6,.03,.6,.03,BLK);B(1.2,1.95,.6,.2,.2,.2,S0.lightC,1);GL(1.2,1.8,.8,S0.lightC,.4,3)}break}
    case'shelf':{const hh=a.h||2.4,L=a.len||3.2;for(const s of[-1,1])B(s*L/2,hh/2,0,.08,hh,.6,MT);for(let k=0;k<Math.floor(hh/.6);k++){B(0,.2+k*.6,0,L,.05,.6,MT);for(let i=0;i<Math.floor(L/.5);i++)if(rn()<(a.fill===undefined?.8:a.fill))B(-L/2+.35+i*.5,.42+k*.6,0,.4,.38,.46,v(S0.stacks?[.34,.2,.16]:CR[(i+k)%5],.2))}break}
    case'shrine':{f(0,.2,0).cyl(1,1.15,.4,8,S0.trim);f(0,1.2,0).cyl(.34,.5,1.6,8,v(S0.wall,.04));f(0,2.35,0).torus(.55,.05,14,4,S0.trim);f(0,2.35,0,cvRx(Math.PI/2)).torus(.55,.05,14,4,S0.trim);f(0,2.35,0).sphere(.24,6,8,S0.lightC,1);GL(0,2.4,0,S0.lightC,.8,5);break}
    case'maptable':{f(0,.45,0).cyl(.9,1,.9,10,v(MT));f(0,.93,0).cyl(1.05,1.05,.06,14,BLK);f(0,.97,0).cyl(.92,.92,.02,14,[.2,.5,.8],.8);GL(0,1.4,0,[.3,.6,1],.5,3.2);break}
    case'gunseat':{B(0,.3,0,1.2,.6,1.4,v(MT));B(0,.9,-.4,.9,1,.2,DK);B(0,.55,.1,.8,.14,.8,[.2,.2,.24]);B(0,1.2,.9,1.4,.8,.08,BLK);f(0,1.2,.86,cvRx(.15)).box(1.26,.66,.02,[.9,.35,.2],.7);for(const s of[-1,1])B(s*.55,.95,.5,.1,.3,.1,HZ,.3);GL(0,1.3,.2,[1,.4,.2],.3,2.4);break}
    case'scaffold':{const w=a.w||6,hh=a.h||8,d=a.d||2;for(const sx of[-1,1])for(const sz of[-1,1])B(sx*w/2,hh/2,sz*d/2,.12,hh,.12,HZ);for(let yy=2.5;yy<hh;yy+=2.5){B(0,yy,0,w,.08,d,MT);for(const sz of[-1,1])B(0,yy+1,sz*d/2,w,.05,.05,HZ)}break}
    case'fence':{const L=a.len||6;for(let i=0;i<=Math.round(L/2);i++)B(-L/2+i*2,.55,0,.07,1.1,.07,HZ);B(0,1.05,0,L,.05,.05,HZ);B(0,.6,0,L,.04,.04,MT);break}
    case'lamppost':{B(0,(a.h||5)/2,0,.14,a.h||5,.14,MT);B(.5,(a.h||5),0,1.1,.1,.2,MT);B(.9,(a.h||5)-.1,0,.5,.1,.3,S0.lightC,1);GL(.9,(a.h||5)-1.2,0,S0.lightC,(a.k||.9)*S0.lightK,a.r||9);break}
    case'flood':{B(0,(a.h||7)/2,0,.2,a.h||7,.2,MT);for(const s of[-1,1])f(s*.4,(a.h||7)+.1,0,cvRx(.5)).box(.6,.4,.3,[1,.97,.9],1);GL(0,(a.h||7)-2,1.5,[1,.97,.9],1.1,a.r||14);break}
    case'prefab':{const c=v(S0.wall,.05);B(0,1.5,0,6,3,4.4,c);B(0,3.08,0,6.3,.16,4.7,S0.trim);B(0,1.1,2.22,1.2,2.2,.06,DK);B(1.9,1.8,2.22,1.2,.7,.05,[.5,.7,.9],.5);B(-2.2,3.6,0,.5,.9,.5,MT);for(const sx of[-1,1])for(const sz of[-1,1])B(sx*2.7,-.05,sz*1.9,.4,.3,.4,DK);B(0,2.75,2.25,2.4,.3,.04,ACC,.5);GL(0,2,3.2,S0.lightC,.4,4);break}
    case'catwalk':{const L=a.len||8;B(0,-.06,0,a.w||2,.1,L,v(MT,.04));for(const s of[-1,1]){B(s*((a.w||2)/2),.5,0,.05,1,L,HZ,0);B(s*((a.w||2)/2),1,0,.07,.07,L,HZ)}break}
    case'tram':{B(0,1.5,0,2.6,2.4,9,S0.curves?[.9,.92,.94]:v(S0.metal));B(0,1.9,0,2.64,.9,8,[.2,.3,.4],.35);B(0,.2,0,2.2,.3,8.4,DK);B(0,2.76,0,2.2,.12,8.6,scaleC(ACC,.9),.2);for(const s of[-1,1])B(0,1.2,s*4.52,1.6,.5,.04,ACC,.7);B(0,-.05,0,.5,.1,40,DK);GL(0,2,5.5,S0.lightC,.5,6);break}
    case'facade':{const w=a.w||12,d=a.d||10,hh=a.h||12,c=v(mixC(S0.wall,S0.trim,.25+.3*rn()),.08),K={bx:(x2,y2,z2,w2,h2,d2,col,em)=>g.set(x2,y2,z2).box(w2,h2,d2,col,em),g,S0,rn,glow};B(0,hh/2,0,w,hh,d,c);B(0,hh+.15,0,w+.3,.3,d+.3,S0.trim);B(0,S0.dado/2,d/2+.02,w,S0.dado,.05,S0.trim);
      {const sw=Math.abs(Math.sin(p.yaw))>.7,fx=p.x+Math.sin(p.yaw)*(d/2),fz=p.z+Math.cos(p.yaw)*(d/2),out=(sw?Math.sin(p.yaw):Math.cos(p.yaw))>0?1:-1;iwWinRows(K,!sw,sw?fx:fz,(sw?p.z:p.x)-w/2+.6,(sw?p.z:p.x)+w/2-.6,y+(a.shop?3.2:.4),y+hh-.3,out)}
      if(a.shop){B(0,1.5,d/2+.03,w*.6,2.4,.05,[.2,.3,.4],.35);B(0,3,d/2+.3,w*.7,.12,.7,scaleC(ACC,.8),S0.neon?.5:.1);if(S0.neon)B(0,3.6,d/2+.1,w*.4,.5,.06,[[1,.25,.6],[.3,.9,1],[1,.8,.2]][Math.floor(rn()*3)],1)}
      iwCrown(K,p.x,y+hh+.3,p.z,sw?d:w,sw?w:d,hh>16);break}
    case'bench':{B(0,.45,0,2,.08,.5,WD);B(0,.8,-.22,2,.5,.06,WD);for(const s of[-1,1])B(s*.9,.22,0,.08,.45,.5,MT);break}
    case'flag':{B(0,4,0,.1,8,.1,MT);B(.9,7,0,1.7,1.1,.04,scaleC(ACC,.9),.15);break}
    case'depboard':{const w=a.w||5;B(0,2.4,0,w+.3,2.6,.12,BLK);B(0,2.4,.07,w,2.3,.02,[.06,.1,.18],.5);for(const s of[-1,1])B(s*w*.45,.6,0,.14,1.2,.14,MT);GL(0,2.4,1.4,[.4,.6,.9],.35,4);break}
    case'container':{const c=a.c||CR[(a.i||0)%5],L=a.len||6;B(0,1.3,0,2.4,2.6,L,v(c,.06));for(let i=0;i<Math.floor(L/.6);i++)B(1.21,1.3,-L/2+.3+i*.6,.03,2.3,.12,scaleC(c,.7));for(let i=0;i<Math.floor(L/.6);i++)B(-1.21,1.3,-L/2+.3+i*.6,.03,2.3,.12,scaleC(c,.7));B(0,1.3,L/2+.01,2.2,2.4,.03,scaleC(c,.8));B(.5,1.3,L/2+.04,.05,1.8,.03,MT);B(-.5,1.3,L/2+.04,.05,1.8,.03,MT);B(0,2.63,0,2.44,.06,L+.04,scaleC(c,.6));B(.9,2.2,L/2+.05,.3,.2,.02,ACC,.8);break}
    case'loader':{const Y=[.9,.66,.12];B(0,.75,-.3,1.5,.9,2.2,v(Y,.05));B(0,1.6,-.9,1.4,.9,.9,[.16,.17,.2]);B(0,1.75,-.55,1.2,.5,.04,[.3,.5,.6],.35);for(const sx of[-1,1]){B(sx*.8,.35,.5,.3,.7,.7,BLK);B(sx*.8,.35,-1.1,.3,.7,.7,BLK);B(sx*.45,1.5,.95,.1,3,.12,MT);B(sx*.4,.12,1.9,.14,.08,1.6,MT)}B(0,2.9,.95,1,.1,.12,MT);B(0,.6,1.05,1.1,.9,.08,MT);B(0,2.15,-.9,.2,.16,.2,[1,.6,.1],1);B(0,1.24,-1.42,1.2,.1,.04,[1,.2,.15],.8);GL(0,2,.5,[1,.7,.2],.2,2.5);break}
    case'holobase':{f(0,.2,0).cyl(1.1,1.25,.4,14,v(MT));f(0,.42,0).cyl(.95,.95,.05,16,BLK);f(0,.46,0).torus(.8,.03,18,4,ACC,1);f(0,.46,0).torus(.45,.02,14,4,[.5,.9,1],1);for(let i=0;i<4;i++){const an=i/4*TAU+.4;B(Math.cos(an)*1.02,.5,Math.sin(an)*1.02,.1,.3,.1,[.5,.9,1],1)}GL(0,1.6,0,[.4,.8,1],.5,3.5);break}
    // ---- (5 Dec 2026, user: the hangar art pass) the working kit of a bay, in clusters along its walls
    case'chg':{const BD=S0.scrap?mixC(MT,[.42,.27,.17],.5):v(MT,.06),SC=[.3,1,.7];B(0,1.1,0,.8,2.2,.7,BD);B(0,2.25,0,.86,.1,.76,DK);B(0,1.55,.36,.5,.5,.02,BLK);B(0,1.55,.375,.4,.38,.01,SC,.9);B(0,.95,.36,.34,.12,.03,HZ,.4);B(0,.3,.36,.6,.3,.02,DK);B(.46,.6,.2,.06,1,.06,BLK);B(.46,.12,.55,.06,.06,.7,BLK);B(-.3,2.4,0,.08,.2,.08,ACC,1);GL(0,1.5,.9,SC,.2,1.8);break}
    case'genset':{const YL=S0.rivets?[.5,.42,.2]:[.85,.6,.12];B(0,.75,0,2,1.2,1.1,v(YL,.06));B(0,1.38,0,2.06,.1,1.16,DK);B(-.5,.85,.56,.6,.5,.02,BLK);B(-.5,.85,.57,.5,.4,.01,[.3,1,.7],.8);for(let i=0;i<4;i++)B(.5,.5+i*.2,.56,.7,.06,.02,DK);B(.8,1.7,-.3,.14,.6,.14,DK);for(const s of[-1,1])B(0,.07,s*.45,2.1,.14,.12,DK);B(.95,.35,.56,.1,.1,.02,[1,.3,.2],1);GL(-.5,.9,1.1,[.3,1,.7],.15,1.6);break}
    case'cyls':{B(0,.95,-.28,1.5,.07,.07,MT);B(0,.4,-.28,1.5,.07,.07,MT);for(const sx of[-1,1])B(sx*.74,.7,-.28,.07,1.4,.07,MT);[[.75,.3,.2],[.3,.5,.7],[.7,.7,.72]].forEach((c,i)=>{f(i*.46-.46,.75,0).cyl(.2,.2,1.5,8,v(c,.06));f(i*.46-.46,1.56,0).cyl(.1,.16,.14,6,DK);B(i*.46-.46,1.1,.2,.2,.14,.02,[.9,.9,.85])});break}
    case'toolcart':{const RD=S0.curves?[.2,.6,.62]:[.72,.2,.15];B(0,.72,0,1.2,.5,.66,v(RD,.05));B(0,1,0,1.26,.05,.7,DK);for(let i=0;i<3;i++)B(0,.56+i*.15,.34,1.1,.02,.02,BLK);B(.66,.95,0,.04,.5,.5,MT);for(const sx of[-1,1])for(const sz of[-1,1])B(sx*.5,.22,sz*.26,.12,.44,.12,BLK);B(-.3,1.07,.05,.4,.08,.14,MT);B(.25,1.08,-.1,.14,.1,.3,HZ);break}
    case'lockers':{for(let i=0;i<3;i++){B(i*.96-.96,1.05,0,.92,2.1,.56,v(mixC(MT,ACC,.12),.05));B(i*.96-.96,1.05,.29,.02,2,.01,DK);for(let k=0;k<3;k++)B(i*.96-.96-.2,1.75-k*.08,.29,.3,.03,.01,BLK);B(i*.96-.66,1.2,.29,.05,.14,.02,i===1?[1,.3,.2]:[.3,1,.5],1)}B(0,2.14,0,2.96,.06,.6,DK);break}
    case'rollstairs':{for(let i=0;i<7;i++)B(0,.2+i*.3,-1.2+i*.34,.9,.06,.36,v(MT,.04));B(0,2.06,1.35,1,.07,.6,v(MT,.04));for(const sx of[-1,1]){f(sx*.48,1.55,-.05,cvRx(-.72)).box(.05,.05,3,HZ);B(sx*.48,2.6,1.35,.05,1.1,.05,HZ);B(sx*.48,3.1,1.35,.05,.05,.6,HZ);B(sx*.48,1,1.55,.06,2,.06,MT);B(sx*.48,.1,-1.3,.14,.2,.14,BLK);B(sx*.48,.1,1.5,.14,.2,.14,BLK)}break}
    case'scissor':{const YL=[.88,.62,.12];B(0,.3,0,2,.4,1.2,v(YL,.05));for(const sx of[-1,1])for(const sz of[-1,1])B(sx*.8,.14,sz*.5,.3,.28,.2,BLK);for(const sz of[-1,1])for(const k of[0,1])for(const d of[-1,1])f(0,1+k*.9,sz*.45,qAxis(0,0,1,d*.5,q0())).box(1.9,.08,.08,k?MT:DK);B(0,2.42,0,2.1,.12,1.3,v(MT,.04));for(const sx of[-1,1])for(const sz of[-1,1])B(sx*1,2.95,sz*.6,.05,1,.05,YL);for(const sz of[-1,1])B(0,3.44,sz*.6,2.05,.05,.05,YL);for(const sx of[-1,1])B(sx*1,3.44,0,.05,.05,1.2,YL);B(.5,2.75,0,.5,.5,.4,v(CR[2],.1));break}
    case'reel':{const qz=qAxis(0,0,1,Math.PI/2,q0());for(const sx of[-1,1])f(sx*.4,.72,0,qz).cyl(.72,.72,.08,12,v(WD,.06));f(0,.72,0,qz).cyl(.42,.42,.74,10,BLK);f(0,.72,0,qz).cyl(.2,.2,.9,6,MT);B(0,.05,.5,.6,.1,.2,WD);B(0,.05,-.5,.6,.1,.2,WD);break}
    case'rover':{const BD=S0.scrap?mixC(MT,[.42,.27,.17],.5):v(mixC(MT,[.2,.22,.26],.5),.05);B(0,.52,0,1.2,.36,1.8,BD);B(0,.76,-.3,1,.16,.9,DK);B(0,.36,0,1.24,.06,1.84,HZ,.15);B(0,1.15,.5,.1,.66,.1,MT);B(0,1.56,.55,.42,.3,.5,[.85,.86,.9]);B(0,1.56,.81,.2,.2,.02,[.3,.8,1],1);B(-.3,1.02,-.5,.03,.5,.03,BLK);for(const sx of[-1,1])for(const sz of[-1,1])B(sx*.66,.26,sz*.6,.22,.52,.52,BLK);for(const sx of[-1,1])B(sx*.4,.56,.91,.16,.1,.02,[1,.9,.7],1);break}
    case'hatch':{B(0,.016,0,1.6,.03,1.6,DK);f(0,.04,0).torus(.58,.04,12,3,MT);B(0,.04,0,.5,.03,.08,MT);for(const sx of[-1,1])for(const sz of[-1,1]){B(sx*.72,.034,sz*.5,.14,.01,.5,HZ,.3);B(sx*.5,.034,sz*.72,.5,.01,.14,HZ,.3)}break}
    case'barrels':{const C=S0.scrap?[[.42,.27,.17],[.3,.3,.3]]:[[.2,.4,.6],[.7,.25,.15],[.75,.6,.15],[.3,.32,.36]];[[-.35,-.3],[.35,-.3],[-.35,.4],[.38,.42]].forEach((q,i)=>{const c=v(C[i%C.length],.08);f(q[0],.45,q[1]).cyl(.3,.3,.9,8,c);f(q[0],.45,q[1]).cyl(.32,.32,.06,8,DK);f(q[0],.86,q[1]).cyl(.32,.32,.05,8,DK);if(i===1)B(q[0],.6,q[1]+.31,.22,.22,.01,HZ,.3)});break}
    case'cones':{[[-.5,0],[.1,.4],[.6,-.2]].forEach(q=>{B(q[0],.03,q[1],.36,.05,.36,BLK);f(q[0],.33,q[1]).cyl(.15,.03,.56,6,[1,.45,.1],.25);f(q[0],.36,q[1]).cyl(.11,.08,.1,6,[.95,.95,.9],.3)});break}
    case'worklight':{B(0,.95,0,.05,1.9,.05,MT);for(let i=0;i<3;i++){const an=i/3*TAU;f(Math.cos(an)*.3,.3,Math.sin(an)*.3,qAxis(Math.sin(an),0,-Math.cos(an),.5,q0())).box(.04,.7,.04,MT)}B(0,1.95,.04,.56,.5,.1,DK);B(0,1.95,.1,.48,.42,.02,[1,.93,.75],1);GL(0,1.7,1.4,[1,.75,.45],.7,5.5);break}
    case'platform':{B(0,2.2,0,4,.14,3,v(MT,.04));for(const sx of[-1,1])for(const sz of[-1,1])B(sx*1.9,1.1,sz*1.4,.14,2.2,.14,MT);for(const sx of[-1,1])f(sx*1.9,1.1,0,qAxis(1,0,0,.95,q0())).box(.06,3.4,.06,DK);B(0,2.3,1.5,4,.08,.1,HZ,.2);for(let i=0;i<5;i++)B(-2+i*1,2.29,1.52,.5,.1,.04,BLK);
      for(const sx of[-1,1]){B(sx*2,2.8,0,.05,1.1,.05,HZ);B(sx*2,3.3,0,.05,.05,3,HZ);B(sx*2,2.8,-1.45,.05,1.1,.05,HZ)}B(0,3.3,-1.48,4,.05,.05,HZ);crate(-1.1,2.27,-.5,1.1,1.05,1.1,CR[0]);crate(.2,2.27,-.6,1.1,1.05,1.1,CR[4]);crate(-.5,3.32,-.55,1.1,1.05,1.1,CR[1]);crate(1.3,2.27,.3,.9,.8,.9,CR[3]);
      for(const sx of[-.25,.25])B(1.55+sx,1.2,1.62,.05,2.4,.05,MT);for(let i=0;i<7;i++)B(1.55,.3+i*.32,1.62,.5,.04,.04,MT);B(-1,.5,.2,1.2,1,1,v(CR[2],.1));GL(0,1.4,.5,S0.lightC,.25,3);break}
    // ---- (5 Dec 2026, batch 7) what each kind of room keeps along its walls
    case'kegs':{const qz=qAxis(0,0,1,Math.PI/2,q0());for(const[lx,ly]of[[-.38,.36],[.38,.36],[0,1.02]]){f(lx,ly,0,qz).cyl(.36,.36,.8,10,v(S0.scrap?[.4,.3,.2]:[.5,.52,.56],.06));for(const o of[-.3,.3])f(lx+0,ly,0,qz).cyl(.375,.375,.06,10,DK);B(lx,ly,.41,.12,.12,.03,ACC,.6)}B(0,.03,0,1.6,.06,.9,WD);break}
    case'drinkcrates':{const C=[[.2,.45,.3],[.55,.3,.2],[.25,.35,.55]];for(let i=0;i<5;i++){const lx=(i%2)*.7-.35,ly=Math.floor(i/2)*.42;if(i===4){B(0,.84+.2,0,.62,.4,.5,v(C[2],.08));for(let k=0;k<6;k++)B(-.2+(k%3)*.2,1.3,-.1+Math.floor(k/3)*.2,.07,.16,.07,[.3,.7,.4],.3);break}B(lx,ly+.2,0,.64,.4,.5,v(C[i%3],.08));B(lx,ly+.2,.26,.4,.12,.01,[.9,.88,.8])}break}
    case'booth':{const c=scaleC(ACC,.5);B(0,.24,-.5,2.1,.48,.5,c);B(0,.75,-.7,2.1,.7,.12,scaleC(ACC,.42));B(0,.72,.1,1.5,.06,.7,WD);B(0,.36,.1,.12,.72,.12,MT);for(const sx of[-1,1])B(sx*1.06,.5,-.3,.06,1,.9,S0.trim);B(.3,.8,.1,.1,.12,.1,[.7,.6,.3]);B(0,1.14,-.74,2,.04,.04,ACC,.9);break}
    case'toolrack':{B(0,1.5,-.12,1.9,1.5,.06,DK);B(0,2.27,-.1,1.96,.05,.1,ACC,.8);for(let i=0;i<7;i++)B(-.78+i*.26,1.9-((i*3)%4)*.12,-.06,.07,.4+((i*5)%3)*.14,.05,i%3?MT:[.75,.25,.15]);for(let i=0;i<4;i++)B(-.6+i*.4,1.12,-.06,.26,.1,.07,i%2?HZ:MT);B(0,.45,0,1.9,.9,.36,v(MT,.05));B(0,.92,0,1.96,.05,.4,DK);for(let i=0;i<3;i++)B(-.6+i*.6,.5,.19,.5,.2,.01,BLK);break}
    case'cabinet':{B(0,.8,0,1.2,1.6,.56,v(S0.rich>.4||S0.curves?mixC(S0.wall,[.8,.8,.82],.3):MT,.04));for(let i=0;i<4;i++){B(0,.24+i*.38,.285,1.1,.02,.01,DK);B(0,.38+i*.38,.29,.3,.04,.02,ACC,.5)}B(0,1.63,0,1.26,.05,.6,DK);B(-.3,1.76,0,.3,.2,.24,v(CR[0],.1));break}
    case'servers':{for(const sx of[-.4,.4]){B(sx,1.05,0,.74,2.1,.76,v([.13,.14,.17],.04));B(sx,1.05,.385,.6,1.9,.01,BLK);for(let i=0;i<12;i++)B(sx-.2+(i%4)*.13,.4+Math.floor(i/4)*.55,.39,.05,.05,.01,[[.3,1,.5],[1,.6,.2],[.4,.7,1]][(i+(sx>0?1:0))%3],1);B(sx,2.13,0,.76,.05,.78,ACC,.7)}GL(0,1.2,.9,[.3,.8,.6],.14,2);break}
    case'infopost':{f(0,.9,0).cyl(.16,.22,1.8,8,v(MT,.04));f(0,.05,0).cyl(.34,.34,.1,10,DK);f(0,1.84,0).cyl(.3,.3,.05,10,ACC,1);gl.set(p.x,y+2.5,p.z,q).box(.9,1.1,.02,scaleC(mixC(ACC,[.5,.9,1],.5),2.2),1);gl.T=null;B(0,3.06,0,.9,.03,.03,ACC,1);B(0,1.94,0,.9,.03,.03,ACC,1);GL(0,2.4,.6,ACC,.2,2.4);break}
    case'bay':{const w=a.w||3,d=a.d||4,c=a.c||ACC;for(const s of[-1,1]){B(s*w/2,.012,0,.06,.02,d,c,.6);B(0,.012,s*d/2,w,.02,.06,c,.6)}for(const sx of[-1,1])for(const sz of[-1,1]){B(sx*(w/2-.3),.014,sz*(d/2-.05),.6,.02,.16,HZ,.5);B(sx*(w/2-.05),.014,sz*(d/2-.3),.16,.02,.6,HZ,.5)}break}
    case'pillar':{f(0,(a.h||6)/2,0).cyl(a.r||.5,a.r||.5,a.h||6,S0.arches||S0.curves?12:4,S0.arches?v(S0.wall,.04):S0.curves?[.9,.91,.93]:v(MT));f(0,.2,0).cyl((a.r||.5)+.2,(a.r||.5)+.2,.4,8,S0.trim);f(0,(a.h||6)-.2,0).cyl((a.r||.5)+.2,(a.r||.5)+.2,.4,8,S0.trim);break}
    case'cradle':{const w=a.w||4,d=a.d||6;for(const s of[-1,1]){B(s*w*.6,.25,0,.5,.5,d*1.2,MT);B(s*w*.6,.7,d*.4,.4,.5,.4,HZ,.2);B(s*w*.6,.7,-d*.4,.4,.5,.4,HZ,.2)}break}
    case'rackframe':{const w=a.w||6,hh=a.h||6,d=a.d||8;for(const sx of[-1,1])for(const sz of[-1,1])B(sx*w,hh/2,sz*d,.3,hh,.3,MT);for(const yy of a.ys||[hh]){B(0,yy,-d,2*w,.24,.3,MT);B(0,yy,d,2*w,.24,.3,MT);for(const sx of[-1,1])B(sx*w,yy,0,.3,.24,2*d,MT);B(0,yy-.2,0,.5,.3,2*d,DK)}B(0,.012,d+.8,2*w,.02,.2,HZ,.4);break}
    case'statue':{f(0,.5,0).cyl(.8,.9,1,8,S0.trim);f(0,2.2,0).cyl(.1,.5,2.4,6,S0.curves?[.9,.91,.93]:v(MT));f(0,3.6,0).sphere(.4,6,8,ACC,.4);GL(0,3.6,0,ACC,.4,4);break}
    case'vend':{B(0,1,0,1,2,.7,v(S0.trim));B(0,1.2,.36,.8,1.2,.02,[.3,.8,.9],.6);GL(0,1.2,1,[.3,.8,.9],.25,2.2);break}
    case'holo':{f(0,.3,0).cyl(.7,.8,.6,10,v(MT));f(0,.62,0).cyl(.6,.6,.04,12,ACC,.9);GL(0,1.4,0,ACC,.5,3.5);break}
    }}}
// ---- people (5 Dec 2026, user: "Here's your people upgrade"). Every figure is a suited low-poly body of eleven jointed parts
// (pelvis, torso, head, two upper arms, forearms with gloves, thighs, shins with boots), built once per SUIT (crew: bulky
// suit, visored helmet, backpack on spacers, chest unit, hose; pilot: slim flight suit, harness, visored helmet or bare
// head; civ: jacket and trousers, bare head, cap or hood, satchel; bar: shirt and apron; officer: long coat, sash, cap;
// guard: plated vest, shoulder plates, slit-visor helmet) and LIVERY (the owner's style: Halcyon pale and teal, Varkesh
// orange-red and heavy, Ostrova dark with violet and brass, the freeports patchwork, the Unbound mismatched scrap, a
// company its own colour; four variants each), and posed each frame from a handful of joint angles: idle (weight shifting,
// looking round), a walk cycle, sitting, drinking, leaning on a bar, working a console, talking, carrying a crate, waving.
// Cost: the nearest IW_PPL.cap figures within IW_PPL.near metres are jointed (11 draws each); the rest are one merged
// figure each (standing or seated), and none is drawn beyond IW_PPL.far.
const IW_PPL={cap:22,near:26,far:95,ms:0,n:0,anim:0};
const IW_SUITPAL={company:{A:[.5,.54,.6],B:[.2,.22,.26]},lair:{A:[.42,.4,.38],B:[.2,.2,.22]},halcyon:{A:[.9,.92,.94],B:[.28,.7,.72]},varkesh:{A:[.82,.36,.12],B:[.2,.17,.16]},ostrova:{A:[.2,.19,.28],B:[.62,.48,.22]},freeport:{A:[.55,.5,.42],B:[.25,.3,.34]},unbound:{A:[.42,.3,.2],B:[.2,.17,.15]}};
const IW_CIVC=[[.3,.4,.55],[.55,.35,.28],[.34,.5,.4],[.6,.55,.4],[.42,.36,.52],[.5,.5,.52]],IW_PATCH=[[.7,.5,.2],[.25,.5,.6],[.6,.3,.3],[.4,.55,.35]],IW_SCRAP=[[.44,.3,.18],[.3,.3,.3],[.5,.38,.2],[.26,.22,.2],[.4,.2,.14]],IW_SKIN=[[.92,.72,.58],[.72,.52,.4],[.5,.36,.28],[.85,.66,.5]],IW_HAIR=[[.12,.1,.09],[.4,.26,.14],[.7,.6,.4],[.5,.5,.52]];
function iwLivery(style,role,vi,acc){const P0=IW_SUITPAL[style]||IW_SUITPAL.company;let A=P0.A,B=P0.B,C=style==='halcyon'?[.3,.95,.9]:style==='varkesh'?[1,.6,.2]:style==='ostrova'?[.7,.5,1]:style==='unbound'?[.9,.6,.25]:acc||[.9,.7,.3],mis=null;
  if(style==='freeport')A=IW_PATCH[vi%4];if(style==='unbound')mis=IW_SCRAP;
  if(role==='civ'||role==='bar')A=mixC(IW_CIVC[(vi*3+(role==='bar'?1:0))%6],A,style==='ostrova'||style==='varkesh'?.55:.3);else if(role==='officer'){A=mixC(B,[.1,.1,.14],.4);B=C}else if(role==='guard'){A=mixC(A,[.14,.15,.18],.7)}
  else if(role==='crew'){if(style==='company'||style==='lair'||style==='freeport')A=mixC(A,[.9,.5,.12],vi&1?.75:.15)}else A=[A,mixC(A,B,.3),mixC(A,[1,1,1],.25),mixC(A,C,.18)][vi%4];
  return{A,B,C,D:[.09,.09,.11],V:[.04,.06,.1],S:IW_SKIN[vi%4],Hh:IW_HAIR[(vi*3+1)%4],mis,vi,role,style}}
// the parts, each about its own joint. o: where the joint is and how it is turned (a merged figure is the same parts set at a pose)
function iwPart(g,k,L,o){const q=o?o.q:q0(),T={x:0,y:0,z:0},limb=k==='farm'||k==='thigh'||k==='shin'||k==='uarmL'||k==='uarmR',
    // (user: "still a bit too blocky. Smooth the edges") anything with body to it is a tapered eight-sided prism with a chamfered
    // top and foot, shaded smooth round its sides (iwSmooth); thin plates, straps and lights stay flat; heads and helmets are balls
    B=(x,y,z,w,h,d,col,em)=>{qRot(q,x,y,z,T);const px=(o?o.x:0)+T.x,py=(o?o.y:0)+T.y,pz=(o?o.z:0)+T.z;if(em||Math.min(w,h,d)<.085||w>d*3.2||d>w*3.2){g.set(px,py,pz,q).box(w,h,d,col,em);return}
      const t1=limb&&h>.2?.84:k==='torso'&&h>.4?.88:1,c=Math.min(h*.22,.05),v={x:0,y:0,z:0},seg=(yy,hh,r1,r2)=>{qRot(q,x,y+yy,z,v);g.set((o?o.x:0)+v.x,(o?o.y:0)+v.y,(o?o.z:0)+v.z,q,w*.55,1,d*.55).cyl(r1,r2,hh,8,col,0,true)};
      seg(0,h-2*c,t1,1);seg(h/2-c/2,c,1,.8);seg(-h/2+c/2,c,t1*.8,t1)},
    SP=(x,y,z,rx,ry,rz,col,em)=>{qRot(q,x,y,z,T);g.set((o?o.x:0)+T.x,(o?o.y:0)+T.y,(o?o.z:0)+T.z,q,rx,ry,rz).sphere(1,5,8,col,em||0)},
    r=L.role,pi={pelvis:0,torso:1,head:2,uarmL:3,uarmR:4,farm:5,thigh:6,shin:7}[k]||0,
    A=L.mis?L.mis[(L.vi+pi)%L.mis.length]:L.A,A2=scaleC(A,.82),Bc=L.B,C=L.C,D=L.D,heavy=r==='crew'||r==='guard'||L.style==='varkesh',fat=heavy?1.14:1;
  if(k==='pelvis'){B(0,.02,0,.34*fat,.2,.22*fat,A2);B(0,.1,0,.36*fat,.05,.24*fat,r==='civ'||r==='bar'?D:Bc);if(r==='crew'||r==='pilot')B(.16,.02,.06,.07,.12,.1,D);if(r==='officer')B(0,-.2,-.02,.4,.36,.26,A);if(r==='bar')B(0,-.14,.115,.3,.36,.02,[.86,.84,.78])}
  else if(k==='torso'){B(0,.3,0,.42*fat,.5,.25*fat,A);B(0,.52,0,.3*fat,.08,.22*fat,r==='civ'?A2:Bc);
    if(r==='crew'){B(0,.3,.14,.2,.16,.06,[.8,.8,.82]);B(-.05,.31,.172,.05,.05,.01,C,1);B(.05,.31,.172,.05,.05,.01,[.3,1,.5],1);B(0,.32,-.21,.34,.44,.16,scaleC(Bc,1.2));B(0,.56,-.21,.26,.06,.12,D);B(.12,.14,-.3,.06,.1,.03,C,.8);B(.17,.2,.02,.04,.3,.04,D);B(0,.08,0,.44*fat,.05,.27*fat,[.95,.72,.1],.2)}
    else if(r==='pilot'){for(const sx of[-1,1]){B(sx*.1,.3,.13,.04,.46,.01,D);B(sx*.19,.47,0,.1,.06,.27,C,.15)}B(0,.2,.13,.3,.04,.012,D);B(.08,.36,.132,.07,.05,.01,C,.9);B(0,.3,-.14,.2,.24,.05,Bc)}
    else if(r==='guard'){B(0,.3,.02,.46,.36,.3,L.D);B(0,.36,.175,.2,.1,.01,C,.7);B(0,.1,0,.44,.06,.28,Bc)}
    else if(r==='officer'){B(0,.28,.128,.06,.5,.01,C,.3);f2(B,C);B(0,.5,0,.44,.06,.27,C,.2)}
    else if(r==='bar'){B(0,.24,.13,.3,.4,.012,[.86,.84,.78]);B(0,.47,.13,.04,.1,.012,[.86,.84,.78])}
    else{B(0,.3,.128,.03,.5,.01,D);B(-.12,.36,.13,.08,.06,.01,scaleC(A,.6));if(L.vi&1){B(.24,.1,-.02,.08,.26,.2,scaleC(Bc,1.1));B(.02,.4,.0,.5,.03,.03,D)}}
    if(L.style==='unbound'){const TP=[.75,.72,.62],m=L.mis;B(-.1,.36,.135,.18,.16,.025,m[(L.vi+2)%5]);B(.12,.16,.135,.14,.12,.025,[.5,.52,.55]);B(-.1,.44,.15,.2,.02,.01,TP);B(.03,.2,.15,.02,.2,.01,TP);B(.2,.4,.06,.1,.2,.2,[.82,.36,.12]);
      B(-.16,.5,.1,.05,.05,.16,D);B(-.16,.4,.17,.05,.24,.05,D);B(-.16,.28,.15,.07,.07,.07,[.6,.5,.2]);if(r!=='crew')B(0,.3,-.18,.28,.3,.1,m[(L.vi+1)%5]);B(.1,.5,-.2,.06,.2,.06,[.5,.52,.55])}}
  else if(k==='head'&&L.style==='unbound'&&L.vi!==2){const m=L.mis,hc=[[.5,.52,.55],[.82,.36,.12],[.9,.92,.94],m[1]][L.vi%4],TP=[.75,.72,.62];B(0,.03,0,.14,.08,.14,D);SP(0,.2,0,.17,.17,.165,hc);B(.02,.35,0,.2,.05,.22,m[(L.vi+2)%5]);B(0,.06,0,.28,.07,.27,m[(L.vi+3)%5]);
    if(L.vi%4===1){SP(-.06,.22,.11,.07,.07,.06,[.9,.5,.1],.4);SP(.08,.2,.12,.05,.05,.05,L.V,.2)}else SP(.02,.2,.06,.13,.1,.12,L.vi?[.1,.3,.2]:L.V,.25);B(-.13,.3,.15,.1,.02,.01,TP);B(.155,.16,.02,.02,.14,.12,[.3,.3,.3]);B(.17,.08,.1,.05,.05,.14,D);B(-.1,.4,-.06,.03,.12,.03,D)}
  else if(k==='head'){B(0,.03,0,.13,.08,.13,r==='crew'||r==='pilot'||r==='guard'?D:L.S);const helm=r==='crew'||r==='guard'||(r==='pilot'&&!(L.vi&1));
    if(helm){const hc=r==='guard'?scaleC(L.B,.9):L.mis?L.mis[(L.vi+4)%5]:mixC(L.A,[1,1,1],r==='crew'?.35:.15);SP(0,.2,0,.175,.18,.175,hc);if(r==='guard')SP(0,.22,.07,.135,.045,.125,L.V,.2);else SP(0,.2,.055,.14,.125,.135,L.V,.12);B(0,.06,0,.26,.06,.26,D);for(const sx of[-1,1])SP(sx*.165,.2,0,.035,.06,.06,C,.5);if(r==='crew')B(-.1,.37,.1,.06,.05,.06,[1,.95,.8],1)}
    else{SP(0,.19,0,.105,.13,.115,L.S);B(0,.21,.112,.12,.025,.01,[.1,.08,.08]);if(r==='officer'){B(0,.33,0,.24,.07,.25,L.A);B(0,.3,.14,.2,.02,.1,D);B(0,.33,.127,.08,.04,.01,C,.5)}else if(L.style==='ostrova'&&r==='civ'){SP(0,.21,-.04,.14,.16,.14,L.A)}
      else if(L.vi%4===2){B(0,.32,-.01,.22,.06,.24,scaleC(L.B,1.2));B(0,.3,.13,.2,.02,.08,scaleC(L.B,1.2))}else{SP(0,.25,-.025,.115,.1,.12,L.Hh)}}}
  else if(k==='uarmL'||k==='uarmR'){const sx=k==='uarmL'?1:-1;B(0,-.15,0,.12*fat,.3,.13*fat,A);if(heavy||r==='pilot')SP(sx*.01,-.02,0,.095*fat,.075,.1*fat,r==='guard'?L.D:Bc);if(r==='crew')B(0,-.2,0,.13*fat,.04,.14*fat,C,.2);if(L.style==='unbound'){if(sx>0)B(.02,-.03,0,.2,.12,.2,[.5,.52,.55]);else B(0,-.16,0,.135,.05,.145,[.75,.72,.62]);B(sx*.065,-.2,0,.02,.12,.1,L.mis[(L.vi+4)%5])}}
  else if(k==='farm'){SP(0,.0,-.012,heavy?.078:.066,.07,heavy?.085:.072,r==='civ'||r==='bar'?A2:D);B(0,-.13,0,.1*fat,.26,.11*fat,r==='bar'||(r==='civ'&&L.vi%3===0)?L.S:A2);B(0,-.25,0,.115*fat,.04,.125*fat,r==='civ'||r==='bar'?A2:Bc);const gl=r==='civ'||r==='bar'||r==='officer'?L.S:D;SP(0,-.32,.005,heavy?.075:.06,.065,heavy?.08:.065,gl)}
  else if(k==='thigh'){B(0,-.21,0,.15*fat,.42,.17*fat,r==='civ'||r==='bar'?scaleC(Bc,1.3):A2);if(heavy||r==='pilot')B(0,-.4,.07,.12,.1,.05,r==='crew'?[.95,.72,.1]:Bc);if(L.style==='unbound'){B(.02,-.18,.09,.1,.12,.02,L.mis[(L.vi+3)%5]);B(0,-.3,0,.16,.03,.18,[.75,.72,.62])}}
  else if(k==='shin'){SP(0,.0,.03,.085*fat,.085,.095*fat,r==='civ'||r==='bar'?scaleC(Bc,1.05):D);if(heavy||r==='pilot')B(0,-.02,.085,.11,.13,.03,r==='crew'?[.95,.72,.1]:Bc);B(0,-.2,0,.13*fat,.4,.15*fat,r==='civ'||r==='bar'?scaleC(Bc,1.3):A);B(0,-.34,0,.15*fat,.14,.17*fat,D);SP(0,-.43,.045,.085*fat,.06,.15*fat,D);if(heavy)B(0,-.47,.04,.17,.03,.3,[.2,.2,.22]);if(L.style==='unbound'){B(0,-.1,.08,.12,.14,.03,[.5,.52,.55]);B(0,-.26,0,.14,.03,.16,[.75,.72,.62])}}
  if(L.kit&&typeof IW_ART==='object'&&IW_ART.kit)IW_ART.kit(k,L,B,SP);   // (graphics) what marks a rumour talker, a dealer, a giver by role, a receiver
  function f2(B2,C2){B2(.1,.42,.132,.08,.03,.01,C2,.6);B2(.1,.37,.132,.08,.03,.01,[.9,.85,.6],.3)}}
// smooth shading: corners that meet at less than about 55 degrees share a normal, so prisms and balls read as round
function iwSmooth(g){const d=g.d,M=new Map(),n=d.length/10;for(let i=0;i<n;i++){const o=i*10,k=Math.round(d[o]*500)+','+Math.round(d[o+1]*500)+','+Math.round(d[o+2]*500);let a=M.get(k);if(!a)M.set(k,a=[]);a.push(o)}
  const out=new Float32Array(n*3);for(const a of M.values())for(const o of a){let x=0,y=0,z=0;for(const p of a)if(d[o+3]*d[p+3]+d[o+4]*d[p+4]+d[o+5]*d[p+5]>.57){x+=d[p+3];y+=d[p+4];z+=d[p+5]}const l=Math.hypot(x,y,z)||1,i=o/10*3;out[i]=x/l;out[i+1]=y/l;out[i+2]=z/l}
  for(let i=0;i<n;i++){d[i*10+3]=out[i*3];d[i*10+4]=out[i*3+1];d[i*10+5]=out[i*3+2]}}
function iwSuit(L){const key='iwp3|'+L.style+'|'+L.role+'|'+L.vi+'|'+(L.kit||'')+'|'+L.C.map(v=>Math.round(v*15)).join('');if(MESH[key])return MESH[key];const M={};for(const k of['pelvis','torso','head','uarmL','uarmR','farm','thigh','shin']){const g=new GB();iwPart(g,k,L,null);g.T=null;iwSmooth(g);M[k]=g.upload()}
  // the merged figures for the far crowd: standing and seated
  for(const pose of['std','sit']){const g=new GB(),J=iwJoints({x:0,y:0,z:0,yaw:0},iwPose(pose==='sit'?'sit':'still',0,0),1,q0());for(const j of J)iwPart(g,j.k,L,j);g.T=null;iwSmooth(g);M[pose]=g.upload()}
  return MESH[key]=M}
// joint angles of an activity at time t (ph: the person's own phase). s*: shoulders forward, a*: arms out, e*: elbows, h*: hips forward, k*: knees
function iwPose(act,t,ph){const P={dy:0,lean:0,sway:0,hy:0,hp:0,sL:0,sR:0,aL:.07,aR:.07,eL:.32,eR:.32,hL:.04,hR:.04,kL:.1,kR:.1,seat:0,tw:0},S=Math.sin,u=t+ph;
  if(act==='still')return P;
  if(act==='walk'||act==='carry'){const w=u,a=S(w);P.hL=.44*a+.04;P.hR=-.44*a+.04;P.kL=.1+Math.max(0,-S(w+.75))*1.15;P.kR=.1+Math.max(0,S(w+.75))*1.15;P.dy=-.035+.035*Math.abs(Math.cos(w));P.lean=.07;P.tw=.11*a;P.sway=.035*Math.cos(w);P.hy=-.08*a;
    if(act==='carry'){P.sL=P.sR=.75;P.eL=P.eR=1.1;P.aL=P.aR=-.08;P.lean=-.04}else{P.sL=-.4*a;P.sR=.4*a;P.eL=.45+.6*Math.max(0,-a);P.eR=.45+.6*Math.max(0,a);P.aL=P.aR=.1}return P}
  const br=S(u*1.1)*.012;P.dy=br;P.hy=.5*S(u*.31)+.25*S(u*.83+1);P.hp=.06*S(u*.5);
  if(act==='sitwork'){P.seat=1;P.hL=P.hR=1.5;P.kL=P.kR=1.45;P.lean=.14;P.sL=.95+.05*S(u*2.3);P.sR=.95+.05*S(u*1.7+1);P.eL=.55+.12*S(u*3.1);P.eR=.55+.12*S(u*2.7+2);P.aL=P.aR=-.06;P.hy*=.25;P.hp=.12;return P}
  if(act==='sit'||act==='drink'){P.seat=1;P.hL=P.hR=1.5;P.kL=P.kR=1.45;P.lean=.08+.03*S(u*.4);P.sL=.5;P.sR=.5;P.eL=1.15;P.eR=1.15;P.aL=P.aR=.12;
    if(act==='drink'){const c=(u*.16)%1,k=c<.12?c/.12:c<.3?1:c<.42?1-(c-.3)/.12:0;P.sR=.5+.55*k;P.eR=1.15+1.1*k;P.hp-=.18*k;P.hy*=1-k}return P}
  // reactions. t here is the time since the act began (iwAnim sees to that)
  if(act==='stagger'){const d=Math.exp(-t*.9),w=S(t*7);P.lean=.3*d+.05;P.sway=.3*w*d;P.dy=-.1*d;P.aL=P.aR=.55*d+.1;P.sL=-.3*w*d;P.sR=.3*w*d;P.eL=P.eR=.7;P.hL=.35*Math.max(0,w)*d+.15;P.hR=.35*Math.max(0,-w)*d+.15;P.kL=.7*Math.max(0,w)*d+.4;P.kR=.7*Math.max(0,-w)*d+.4;P.hp=.3*d;P.hy=.3*S(t*4)*d;P.tw=.2*w*d;return P}
  if(act==='blinded'){const w=S(t*5.5);P.lean=-.12;P.sway=.14*w;P.dy=-.08;P.sR=1.35;P.eR=2.0;P.aR=-.25;P.sL=.5+.2*w;P.eL=1.2;P.aL=.5;P.hp=.35;P.hy=-.3;P.hL=.25*Math.max(0,w)+.1;P.hR=.25*Math.max(0,-w)+.1;P.kL=.5*Math.max(0,w)+.35;P.kR=.5*Math.max(0,-w)+.35;P.tw=.15*w;return P}
  if(act==='knockdown'||act==='getup'){const lie={dy:0,lean:-.05,sway:0,hy:.5,hp:-.2,sL:-.5,sR:-.3,aL:1.1,aR:.9,eL:.5,eR:.9,hL:.25,hR:.6,kL:.5,kR:1.2,seat:0,tw:.25,bp:-1.5,lift:.13},
      air={dy:.12,lean:-.3,sway:.1,hy:0,hp:-.5,sL:-1.1,sR:-.9,aL:1.0,aR:1.2,eL:.4,eR:.5,hL:.9,hR:.5,kL:1.1,kR:.6,seat:0,tw:.2,bp:-.8,lift:.3},mix=(a,b,k)=>{for(const f in a)P[f]=a[f]+((b[f]||0)-a[f])*k;return P},sm=k=>k*k*(3-2*k);
    if(act==='knockdown'){const k=clamp(t/.5,0,1);if(k<.5)return mix(Object.assign({bp:0,lift:0},P),air,sm(k*2));return mix(air,lie,sm(k*2-1))}
    const prop={dy:-.5,lean:.45,sway:.1,hy:0,hp:.2,sL:-.7,sR:.2,aL:.5,aR:.2,eL:.3,eR:.9,hL:1.3,hR:1.0,kL:1.7,kR:1.5,seat:0,tw:0,bp:-.55,lift:.05},kn={dy:-.5,lean:.35,sway:0,hy:0,hp:.1,sL:.3,sR:.9,aL:.1,aR:.1,eL:.8,eR:.9,hL:1.35,hR:.35,kL:1.75,kR:1.9,seat:0,tw:0,bp:0,lift:0},
      up=Object.assign({bp:0,lift:0},iwPose('idle',0,0)),k=clamp(t/1.5,0,1);if(k<.35)return mix(lie,prop,sm(k/.35));if(k<.65)return mix(prop,kn,sm((k-.35)/.3));return mix(kn,up,sm((k-.65)/.35))}
  if(act==='crouch'){P.dy=-.5;P.lean=.3;P.hL=1.35;P.kL=1.75;P.hR=.35;P.kR=1.9;P.sR=1.0;P.eR=.7;P.aR=-.1;P.sL=.9;P.eL=.9;P.aL=-.3;P.hy=0;P.hp=-.1;return P}
  if(act==='aim'){P.lean=.12;P.dy=-.05;P.sR=.95;P.eR=.62;P.aR=-.2;P.sL=1.02;P.eL=.72;P.aL=-.42;P.hy=0;P.hp=0;P.hL=.34;P.kL=.5;P.hR=-.16;P.kR=.3;return P}
  if(act==='bar'){P.lean=.3;P.sL=P.sR=.62;P.eL=P.eR=1.25;P.aL=P.aR=.22;P.hL=.12;P.kR=.12;P.hy*=.7;return P}
  if(act==='work'){P.lean=.1;P.sL=.75+.08*S(u*3.1);P.sR=.75+.08*S(u*2.3+1);P.eL=.9+.25*S(u*4.3);P.eR=.9+.25*S(u*3.7+2);P.hy*=.3;P.hp=.2;return P}
  if(act==='talk'){const g1=Math.max(0,S(u*.9)),g2=Math.max(0,S(u*.63+2));P.sway=.04*S(u*.5);P.sR=.35*g1;P.eR=.3+1.3*g1+.2*S(u*5)*g1;P.aR=.1+.25*g1;P.sL=.2*g2;P.eL=.3+.9*g2;P.hy=.2*S(u*.4);P.hp=.08*S(u*2.2);return P}
  if(act==='wave'){const c=(u*.11)%1,k=c<.08?c/.08:c<.3?1:c<.38?1-(c-.3)/.08:0;P.sway=.05*S(u*.45);P.sR=.3*k;P.aR=.07+2.3*k;P.eR=.12+(.5+.5*S(u*9))*k;P.hL=.05*S(u*.45);return P}
  // idle: the weight shifts from foot to foot, the head looks round
  {const w=S(u*.37);P.sway=.07*w;P.hL=.06*Math.max(0,w);P.kL=.14*Math.max(0,w);P.hR=.06*Math.max(0,-w);P.kR=.14*Math.max(0,-w);P.hL+=.04;P.hR+=.04;P.kL+=.1;P.kR+=.1;P.sL=.05*S(u*.6);P.sR=-.05*S(u*.6);P.eL=.38;P.eR=.38;if(ph%3>2){P.sL=P.sR=-.35;P.eL=P.eR=.5;P.aL=P.aR=-.12}}return P}
// ---- (6 Dec 2026, user: "movement of guards and allies is still really stiff") every figure's pose is eased, never snapped:
// from one act to the next over about a quarter of a second; the stride keeps step with the ground actually covered (so feet
// do not slide) and lengthens into a run; the body leans into its turns and its starts and stops; a figure aiming while it
// moves keeps its upper body on its aim and steps with its legs the way it is going; any hit can add a flinch.
// HOOKS for the game's logic (set on n.fig): act = 'stagger' | 'blinded' | 'knockdown' | 'getup' | 'ready' | 'raise' | 'aimfire' | 'lower' (as well as the old ones);
// armed = true/false (guards and your soldiers are by default); aimP = how far up or down the target is (radians); shot = the time of a shot (taken from H.bd.fx by itself); n._mz = where the drawn muzzle is, in the place's frame (null when no weapon is drawn);
// flinch = the time (W.t) of a hit; kdir = the way a knockdown throws the body (a yaw; default straight back).
const IW_ANIM={blend:.1,hold:.035,stride:4.6,run:3.2,flinchT:.32},_iwPF=['dy','lean','sway','hy','hp','sL','sR','aL','aR','eL','eR','hL','hR','kL','kR','tw','bp','lift'];
function iwAnim(n,F,o,t){const A=F.an||(F.an={P:null,t:t,act:'',t0:t,x:o.x,z:o.z,yaw:o.yaw,sp:0,wph:(n.ph||0)*2,rate:0,acc:0}),dt=t-A.t,ok=dt>0&&dt<.5,act=F.act;if(A.act!==act){A.prev=A.act;A.act=act;A.t0=t}
  // how it is moving: speed, the way it goes, how fast it turns
  let sp=A.sp,mvYaw=o.yaw;if(ok){const dx=o.x-A.x,dz=o.z-A.z,d=Math.hypot(dx,dz),v=d/dt,k=Math.min(1,dt*9);A.acc+=((v-A.sp)/Math.max(dt,.016)-A.acc)*Math.min(1,dt*5);A.sp+=(v-A.sp)*k;sp=A.sp;if(d>1e-4){mvYaw=Math.atan2(dx,dz);A.mv=mvYaw}else if(A.mv!==undefined)mvYaw=A.mv;
    A.wph+=d*IW_ANIM.stride;const dy=Math.atan2(Math.sin(o.yaw-A.yaw),Math.cos(o.yaw-A.yaw));A.rate+=(dy/dt-A.rate)*Math.min(1,dt*6)}A.x=o.x;A.z=o.z;A.yaw=o.yaw;A.t=t;
  const timed=act==='stagger'||act==='blinded'||act==='knockdown'||act==='getup',walk=act==='walk'||act==='carry',base=act==='ready'||act==='lower'?'idle':act==='raise'||act==='aimfire'?'aim':act,
    armed=F._armed=F.armed!==undefined?!!F.armed:(F.L.role==='guard'||F.L.style==='ally'||base==='aim'||act==='crouch');let P;
  if(timed)P=iwPose(act,t-A.t0,0);else if(walk)P=iwPose(act,A.wph,0);else P=iwPose(base,t,F.ph);
  // an armed figure carries its weapon at the low ready (both hands, muzzle down and forward); 'lower' lets it hang to vent
  if(armed&&!timed&&act!=='carry'&&(base==='idle'||walk||base==='still'||base==='talk')){const b=walk?.05*Math.sin(A.wph*2):0;if(act==='lower'){P.sR=-.05;P.eR=.45;P.aR=.05;P.sL=.05;P.eL=.5;P.aL=.1;P.hp=.25;P.lean+=.05}else{P.sR=.12+b;P.eR=.95;P.aR=-.22;P.sL=.5+b;P.eL=.95;P.aL=-.48}}
  // at the aim: the arms follow the target up and down (F.aimP, radians), and each shot kicks
  if(base==='aim'||act==='crouch'){const ap=clamp(F.aimP||0,-.7,.7);P.sR+=ap;P.sL+=ap;P.hp-=ap*.5;if(F.shot!==undefined){const u=(t-F.shot)/.13;if(u>=0&&u<1){const k=1-u;P.sR+=.1*k;P.sL+=.07*k;P.eR+=.14*k;P.lean-=.05*k;P.hp-=.05*k}}}
  if(walk){const m=clamp(sp/1.7,.55,1.7),run=clamp((sp-IW_ANIM.run)/1.5,0,1);P.hL=(P.hL-.04)*m+.04;P.hR=(P.hR-.04)*m+.04;P.sL*=m*(1+run*.6);P.sR*=m*(1+run*.6);P.lean+=.05*(m-1)+.12*run;P.eL+=.5*run;P.eR+=.5*run;P.kL*=1+.25*run;P.kR*=1+.25*run}
  // aiming (or crouched) on the move: the legs of a walk under the aiming body, turned the way it is going
  else if((base==='aim')&&sp>.45){const Wk=iwPose('walk',A.wph,0),m=clamp(sp/1.7,.5,1.3);P.hL=(Wk.hL-.04)*m+.1;P.hR=(Wk.hR-.04)*m+.1;P.kL=Wk.kL+.15;P.kR=Wk.kR+.15;P.dy=Wk.dy-.05;P.tw=clamp(Math.atan2(Math.sin(mvYaw-o.yaw),Math.cos(mvYaw-o.yaw)),-1,1);if(Math.abs(P.tw)>.99){P.hL=-P.hL+.2;P.hR=-P.hR+.2;P.tw=0}}
  // into turns, starts and stops
  if(!timed&&!P.seat){P.sway+=clamp(-A.rate*.035*Math.min(1,sp/1.5+.3),-.14,.14);P.lean+=clamp(A.acc*.012,-.1,.14)}
  if(P.bp===undefined){P.bp=0;P.lift=0}if(act==='knockdown'||act==='getup'){}
  // a hit: the body jerks back and the head ducks, then recovers
  if(F.flinch!==undefined){const u=(t-F.flinch)/IW_ANIM.flinchT;if(u>=0&&u<1){const k=Math.sin(Math.PI*Math.sqrt(u)),sg=((F.flinch*977)%2|0)?1:-1;P.lean-=.22*k;P.sway+=.16*k*sg;P.hp+=.3*k;P.tw+=.25*k*sg;P.dy-=.05*k;P.aL+=.2*k;P.aR+=.2*k}}
  // eased, never snapped (slower just after a change of act; quick while one act runs, so a stride keeps its snap)
  if(!A.P||!ok||P.seat!==A.P.seat){A.P=Object.assign({},P);return A.P}const tau=timed?.03:t-A.t0<.4?IW_ANIM.blend:IW_ANIM.hold,k=1-Math.exp(-dt/tau),Q=A.P;for(const f of _iwPF)Q[f]+=((P[f]||0)-(Q[f]||0))*k;Q.seat=P.seat;return Q}
// ---- deaths (6 Dec 2026, user: "death animations are just standing to lying on the floor; may want to perfect that")
// A figure that dies (n.fall above nothing, as before, or fig.act='die') takes the hit, buckles, and goes down one of six ways,
// then lies there as a body with its weapon beside it:
//   back (thrown onto its back) · fwd (pitches onto its face: shot from behind) · spin (turned by the hit, then down) ·
//   slump (driven against the wall or crate right behind it and slides down to sit) · crumple (folds over its knees where
//   it stood: melee, a crouching figure, or no room to fall) · blast (lifted and thrown: a grenade)
// The way is picked from which side the hit came (fig.kdir: the yaw it is thrown toward; without it, guards are thrown away
// from you and anyone else straight back), what did it (fig.cause: 'shot' | 'blast' | 'melee'), what is in the way (a body
// never falls through a wall or a crate: a way with no room is passed over) and some chance, so a room of them differs.
// HOOKS (on n.fig, all optional): act='die' · kdir · cause · variant (force one of the six) · dieT (when it began, W.t).
const _iwo2={x:0,y:0,z:0};
function iwDieInit(H,n,F,o,t){const yaw=o.yaw,fr=v=>v-Math.floor(v),seed=fr(Math.sin((n.ph||0)*12.9898+o.x*78.233+o.z*37.719)*43758.5453),sg=seed<.5?-1:1,guard=F.L.role==='guard'&&F.L.style!=='ally',
    kd=F.kdir!==undefined?F.kdir:guard&&Math.hypot(o.x-H.x,o.z-H.z)>.3?Math.atan2(o.x-H.x,o.z-H.z):yaw+Math.PI,cause=F.cause||'shot',was=F.an&&(F.an.act==='crouch'||F.an.prev==='crouch'&&t-F.an.t0<.5);
  const free=(x,z)=>{try{const f=lrFloorAt(H.Pl,x,z,o.y);return!!f&&Math.abs(f.y-o.y)<.4&&lrFreeAt(H,x,z,f.y)}catch(e){return true}},dist=(a,mx)=>{for(let d=.15;d<=mx;d+=.15)if(!free(o.x+Math.sin(a)*d,o.z+Math.cos(a)*d))return d-.15;return mx},room=a=>dist(a,1.65)>=1.6;
  const rel=Math.cos(kd-yaw),wall=dist(kd,1.05);let order;
  if(F.variant)order=[F.variant];else if(cause==='blast')order=['blast','back','fwd','crumple'];else if(cause==='melee')order=seed<.6?['crumple','fwd']:['fwd','crumple'];
  else if(was)order=['crumple'];else if(wall<.9&&rel<.4)order=['slump'];else if(rel>.35)order=['fwd','crumple'];else if(rel<-.35)order=seed<.45?['back','spin','crumple']:seed<.75?['spin','back','crumple']:['crumple'];else order=['spin','back','fwd','crumple'];
  const D={t0:F.dieT!==undefined?F.dieT:n.fall>=.99&&F.act!=='die'?t-99:t,seed,sg,yaw0:yaw,yawF:yaw,bp:0,dx:0,dz:0,v:'crumple',gun:guard||F.L.style==='ally'||!!F._armed,start:F.an&&F.an.P?Object.assign({},F.an.P):null};
  for(const v of order){const forced=!!F.variant;
    if(v==='back'){const y=yaw+sg*.35*seed;if(forced||room(y+Math.PI)){D.v=v;D.yawF=y;D.bp=-1.47;break}}
    else if(v==='fwd'){const y=yaw+sg*.3*seed;if(forced||room(y)){D.v=v;D.yawF=y;D.bp=1.47;break}}
    else if(v==='spin'){let ok=false;for(const s2 of[sg,-sg]){const y=yaw+s2*(1.7+seed);if(forced||room(y+Math.PI)){D.v=v;D.yawF=y;D.bp=-1.47;ok=true;break}}if(ok)break}
    else if(v==='blast'){const d=dist(kd,3.3);if(forced||d>=1.7){const sft=clamp(d-1.75,0,1.5);D.v=v;D.yaw0=D.yawF=kd+Math.PI;D.bp=-1.47;D.dx=Math.sin(kd)*sft;D.dz=Math.cos(kd)*sft;break}}
    else if(v==='slump'){const sft=Math.max(0,Math.min(wall,.9)-.32);D.v=v;D.yawF=kd+Math.PI;D.dx=Math.sin(kd)*sft;D.dz=Math.cos(kd)*sft;break}
    else{D.v='crumple';break}}
  return D}
function iwDiePose(D,u){const sg=D.sg,sm=k=>{k=clamp(k,0,1);return k*k*(3-2*k)},K=o=>Object.assign({dy:0,lean:0,sway:0,hy:0,hp:0,sL:0,sR:0,aL:.07,aR:.07,eL:.3,eR:.3,hL:.04,hR:.04,kL:.1,kR:.1,tw:0,bp:0,lift:0,seat:0},o),P={},mix=(a,b,k)=>{for(const f in b)if(f!=='seat')P[f]=(a[f]||0)+((b[f]||0)-(a[f]||0))*k;P.seat=0;return P},
    st=K(D.start||{}),fw=D.v==='fwd'?1:-1;st.seat=0;st.bp=0;st.lift=0;
  const hit=K(Object.assign({},st,{lean:st.lean+.28*fw,hp:-.3*fw,aL:.5,aR:.45,sway:.12*sg,tw:.2*sg,dy:st.dy-.04})),
    buckle=K({dy:-.3,lean:.22*fw,sway:.15*sg,hp:.25,hy:.3*sg,sL:-.25,sR:-.1,aL:.45,aR:.3,eL:.5,eR:.7,hL:.75,hR:.5,kL:1.35,kR:1.05,tw:.15*sg}),
    lieB=K({bp:-1.47,lift:.02,hy:.6*sg,hp:-.15,sL:-.12,sR:-.2,aL:1.0,aR:.7,eL:.5,eR:.95,hL:.12,hR:.32,kL:.3,kR:.8,tw:.15*sg,lean:-.03}),
    lieF=K({bp:1.47,lift:.04,hy:.9*sg,hp:-.25,sL:-.08,sR:-.12,aL:1.3,aR:.85,eL:.2,eR:.15,hL:.05,hR:.02,kL:.15,kR:.6,tw:.12*sg});
  if(D.v==='slump'){const lean=K({dy:-.1,lean:-.2,hp:-.2,sL:-.2,sR:-.1,aL:.4,aR:.35,hL:.3,hR:.2,kL:.5,kR:.35}),sit=K({dy:-.78,lean:-.24,hp:.1,sL:.15,sR:.1,aL:.3,aR:.35,eL:.35,eR:.2,hL:1.45,hR:1.3,kL:.12,kR:.55,sway:.08*sg});
    if(u<.1)mix(st,hit,sm(u/.1));else if(u<.35)mix(hit,lean,sm((u-.1)/.25));else{const k=(u-.35)/.65;mix(lean,sit,k>=1?1:k*k)}P.hp+=.5*sm((u-.85)/.4);P.hy=.35*sg*sm((u-.85)/.5);P.sway+=.1*sg*sm((u-1.1)/.6);return P}
  if(D.v==='crumple'){const kn=K({dy:-.5,lean:.2,hp:.3,sL:-.1,sR:.1,aL:.25,aR:.25,eL:.4,eR:.5,hL:1.35,hR:1.2,kL:1.9,kR:1.8,sway:.05*sg}),heap=K({dy:-.64,lean:.95,hp:.5,hy:.5*sg,sway:.3*sg,sL:.55,sR:.3,aL:.3,aR:.5,eL:.4,eR:.7,hL:1.55,hR:1.3,kL:2.3,kR:2.1,tw:.2*sg});
    if(u<.1)mix(st,hit,sm(u/.1));else if(u<.45){const k=(u-.1)/.35;mix(hit,kn,k*k)}else mix(kn,heap,sm((u-.45)/.5));if(u>.45&&u<.8)P.lift=.03*Math.abs(Math.sin((u-.45)*18))*Math.exp(-(u-.45)*8);return P}
  if(D.v==='blast'){const air=K({dy:.1,lean:-.3,sway:.12*sg,hp:-.5,sL:-1.1,sR:-.8,aL:1.0,aR:1.25,eL:.4,eR:.5,hL:.9,hR:.45,kL:1.1,kR:.6,tw:.25*sg,bp:-.85});
    if(u<.6){const k=u/.6;mix(st,air,sm(k*2.2));P.bp=-1.2*k*k-.1*k;P.lift=.55*Math.sin(Math.PI*k)}else mix(Object.assign({},air,{bp:-1.3}),lieB,sm((u-.6)/.3));
    if(u>.6)P.lift+=.09*Math.abs(Math.sin((u-.6)*13))*Math.exp(-(u-.6)*6);return P}
  // back, fwd and spin: the hit, the knees going, the fall (quickening, as a fall does), the floor, a small bounce, the limbs coming to rest
  const lie=D.v==='fwd'?lieF:lieB;if(u<.1)return mix(st,hit,sm(u/.1));if(u<.34)mix(hit,buckle,sm((u-.1)/.24));else mix(buckle,lie,sm((u-.34)/.42));
  {const k=clamp((u-.26)/.48,0,1);P.bp=D.bp*k*k}if(u>.74)P.lift=(P.lift||0)+.06*Math.abs(Math.sin((u-.74)*15))*Math.exp(-(u-.74)*7);
  if(u>.74){const r=sm((u-.74)/.6);P.hy=lie.hy*(.3+.7*r);P.kR=lie.kR*(.6+.4*r);P.aL=lie.aL*(.8+.2*r)}return P}
// a walking robot's end: 0 to about 1.6 s. Its legs give one side at a time and it grinds down, shuddering, throwing sparks.
// Returns [pitch, roll, drop (m), sparking (0/1)] for the one who draws it.
function iwRobotDie(u){const sm=k=>{k=clamp(k,0,1);return k*k*(3-2*k)},a=sm(u/.5),b=sm((u-.45)/.6),c=sm((u-1)/.6),sh=u<1.5?Math.sin(u*47)*.025*(1-u/1.5):0;return[.16*a+.42*b+.14*c+sh,.22*a-.1*b+.1*c+sh*.7,.1*a+.18*b+.1*c,u<2.4?1:0]}
// sparks (an EMP on a robot or drone, a cut cable): call while the effect lasts, with its age in seconds
function iwFxSparks(H,rel,x,y,z,age,n){const cube=htUnit('cube');G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);for(let i=0;i<(n||8);i++){const u=(age*(1.6+i*.23)+i*.37)%1,a=i*2.4+Math.floor(age*(1.6+i*.23)+i*.37)*1.9,r=.15+u*.55;rel(x+Math.cos(a)*r,y+.25*Math.sin(a*1.7)+u*.5-u*u*.9,z+Math.sin(a)*r,H.q,.035*(1-u)+.012);_iwC[0]=.6;_iwC[1]=.85;_iwC[2]=1;drawMesh(cube,MM,_iwC,ZERO3,1-u)}G.disable(G.BLEND);G.depthMask(true)}
// where each part's joint is, and how it is turned (in the place's own frame): 11 parts
const _iwJ=[];
function iwJoints(o,P,sc,qy,bw){bw=(bw||1)*sc;const J=_iwJ.length?_iwJ:(()=>{for(let i=0;i<11;i++)_iwJ.push({k:'',x:0,y:0,z:0,q:{x:0,y:0,z:0,w:1}});return _iwJ})(),v={x:0,y:0,z:0},Rx=a=>qAxis(1,0,0,a,{x:0,y:0,z:0,w:1}),Rz=a=>qAxis(0,0,1,a,{x:0,y:0,z:0,w:1});
  let ox=o.x,oz=o.z,py=(P.seat?Math.max(.52,.44*sc+.1):(.92+P.dy)*sc);if(P.bp){qy=qMul(qy,Rx(P.bp),{x:0,y:0,z:0,w:1});qRot(qy,0,py,0,v);ox+=v.x;oz+=v.z;py=v.y+Math.abs(Math.sin(P.bp))*.12*sc}py+=o.y+(P.lift||0);const qR=P.tw?qMul(qy,qAxis(0,1,0,P.tw,{x:0,y:0,z:0,w:1}),{x:0,y:0,z:0,w:1}):qy;o={x:ox,y:o.y,z:oz};let n=0;const put=(k,x,y,z,q)=>{const j=J[n++];j.k=k;j.x=x;j.y=y;j.z=z;j.q.x=q.x;j.q.y=q.y;j.q.z=q.z;j.q.w=q.w;return j};
  put('pelvis',o.x,py,o.z,qR);const qT=qMul(qy,qMul(Rz(P.sway),Rx(P.lean),{x:0,y:0,z:0,w:1}),{x:0,y:0,z:0,w:1});qRot(qR,0,.1*sc,0,v);const tx=o.x+v.x,ty=py+v.y,tz=o.z+v.z;put('torso',tx,ty,tz,qT);
  qRot(qT,0,.58*sc,0,v);put('head',tx+v.x,ty+v.y,tz+v.z,qMul(qT,qMul(qAxis(0,1,0,P.hy,{x:0,y:0,z:0,w:1}),Rx(P.hp),{x:0,y:0,z:0,w:1}),{x:0,y:0,z:0,w:1}));
  for(const s of[1,-1]){const L=s>0,qU=qMul(qT,qMul(Rz(s*(L?P.aL:P.aR)),Rx(-(L?P.sL:P.sR)),{x:0,y:0,z:0,w:1}),{x:0,y:0,z:0,w:1});qRot(qT,s*.275*bw,.47*sc,0,v);const sx=tx+v.x,sy=ty+v.y,sz=tz+v.z;put(L?'uarmL':'uarmR',sx,sy,sz,qU);
    qRot(qU,0,-.3*sc,0,v);put('farm',sx+v.x,sy+v.y,sz+v.z,qMul(qU,Rx(-(L?P.eL:P.eR)),{x:0,y:0,z:0,w:1}));
    const qH=qMul(qR,Rx(-(L?P.hL:P.hR)),{x:0,y:0,z:0,w:1});qRot(qR,s*.1*bw,0,0,v);const hx=o.x+v.x,hy=py+v.y,hz=o.z+v.z;put('thigh',hx,hy,hz,qH);qRot(qH,0,-.44*sc,0,v);put('shin',hx+v.x,hy+v.y,hz+v.z,qMul(qH,Rx(L?P.kL:P.kR),{x:0,y:0,z:0,w:1}))}
  return J}
// (user, 5 Dec 2026) bodies by people: Halcyon ordinary human proportions; Varkesh larger and bulkier; Ostrova thinner and a
// little taller; a company's people, the freeports' and the Unbound's every size and build. [breadth, height]
function iwBody(style,h){const a=((h>>4)%100)/100,b=((h>>12)%100)/100;if(style==='halcyon')return[.98+.05*a,.98+.04*b];if(style==='varkesh')return[1.22+.1*a,1.09+.05*b];if(style==='ostrova')return[.8+.06*a,1.08+.05*b];
  const k=h%5;return k===0?[1.2+.08*a,1.08+.04*b]:k===1?[.82+.06*a,1.06+.05*b]:k===2?[1.08+.1*a,.92+.04*b]:[.92+.12*a,.95+.1*b]}
// who a person is: the suit, livery and activity of the role they have in the room they are in
function iwCast(H,n,i){const Pl=H.Pl,S0=Pl.S,R=Pl.rooms[n.room]||{},u=R.use||n.room,h=prHash('cast'+Pl.seed+':'+i+':'+(n.name||'')),r1=(h%1000)/1000,r2=((h>>10)%1000)/1000;let role=n.role,act=n.act;const lk=typeof IW_ART==='object'&&IW_ART.on&&IW_ART.folk?IW_ART.folk(H,n):null;if(lk){role=lk.role||role;act=lk.act||act}
  if(!role){if(n.name)role='pilot';else if(n.sc>1)role='officer';else if(u==='tavern')role=n.tint&&!n.sit&&!n.path?'bar':r1<.45?'pilot':r1<.8?'civ':'crew';else if(u==='shop'||u==='yard'||u==='store'||u==='hangar'||u==='crew')role='crew';else if(u==='defence'||(n.tint&&u==='square'))role='guard';
    else if(u==='market'||u==='markt'||u==='exch')role=r1<.8?'civ':'pilot';else role=r1<.5?'civ':r1<.72?'pilot':r1<.84?'crew':r1<.93?'guard':'officer'}
  if(!act){if(n.name)act='wave';else if(n.sit)act=r2<.5?'drink':'sit';else if(n.path)act=role==='crew'&&r2<.5?'carry':'walk';else if(role==='bar')act='bar';else if(u==='shop'||u==='exch'||u==='defence')act='work';else act=r2<.35?'talk':'idle'}
  let acc=S0.acc;if(n.name&&n.tint)acc=n.tint;const style=lk&&lk.style?lk.style:n.name?'company':S0.key==='lair'?'lair':S0.key;
  const bd=iwBody(style,h);n.fig={L:Object.assign(iwLivery(style,role,lk&&lk.vi!==undefined?lk.vi:h%4,acc),lk?{kit:lk.kit}:{}),act,sc:(n.sc||1)*bd[1],bw:bd[0]/bd[1],tint:new Float32Array([.9+.2*r1,.9+.2*r2,.9+.2*((h>>20)%100)/100]),ph:(h%628)/100,sit:act==='sit'||act==='drink'||act==='sitwork'};if(lk&&lk.armed)n.fig.armed=true;return n.fig}
function iwPersonAt(n,t,o){if(!n.path){o.x=n.x;o.z=n.z;o.y=n.y||0;o.yaw=n.yaw||0;return o}const p=n.path;let L=0;const seg=[];for(let i=1;i<p.length;i++){const d=hyp(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);seg.push(d);L+=d}
  let u=((t*n.sp+n.ph*7)%(2*L)+2*L)%(2*L),back=false;if(u>L){u=2*L-u;back=true}let i=0;while(i<seg.length-1&&u>seg[i]){u-=seg[i];i++}const k=seg[i]?clamp(u/seg[i],0,1):0;
  o.x=p[i][0]+(p[i+1][0]-p[i][0])*k;o.z=p[i][1]+(p[i+1][1]-p[i][1])*k;o.y=n.y||0;{const yw=Math.atan2(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1])+(back?Math.PI:0);if(n._yw===undefined||Math.abs(t-(n._yt||0))>.5)n._yw=yw;else n._yw+=Math.atan2(Math.sin(yw-n._yw),Math.cos(yw-n._yw))*Math.min(1,Math.abs(t-n._yt)*7);n._yt=t;o.yaw=n._yw}return o}
const _iwo=[],_iwq={x:0,y:0,z:0,w:1},_iwq2={x:0,y:0,z:0,w:1},_iwq3={x:0,y:0,z:0,w:1},_iwC=new Float32Array([1,1,1]);
function iwPeople(H,rel,t){if(IW_PPL.tfix!=null)t=IW_PPL.tfix;const t0=performance.now(),L=(H.Pl.npc||[]).concat(H.guests||[]),V=[];G.uniform3f(PM.u.uSun,.34,.32,.3);G.uniform3f(PM.u.uAmb,.62,.62,.63);
  for(let i=0;i<L.length;i++){const n=L[i],o=_iwo[i]||(_iwo[i]={});iwPersonAt(n,t,o);n._x=o.x;n._z=o.z;n._y=o.y;const dy=Math.abs(o.y-H.y),d=hyp(o.x-H.x,o.z-H.z);if(dy>9||d>IW_PPL.far)continue;o.d=d+dy*2;o.n=n;o.i=i;V.push(o)}
  V.sort((a,b)=>a.d-b.d);let na=0;
  // a shot just fired by a figure (the fight keeps its beams in H.bd.fx): its kick and its muzzle flash
  if(H.bd&&H.bd.fx)for(const q of H.bd.fx){const nn=q.src&&q.src.n;if(nn&&nn.fig&&!(nn.fig.shot>=q.t))nn.fig.shot=q.t}
  for(const o of V){const n=o.n,F=n.fig||iwCast(H,n,o.i),M=iwSuit(F.L),sc=F.sc,qy=qAxis(0,1,0,o.yaw,_iwq);
    if(n.fall||F.act==='die'){const D=F.die||(F.die=iwDieInit(H,n,F,o,t)),u=t-D.t0,sm=k=>{k=clamp(k,0,1);return k*k*(3-2*k)},sh=D.v==='blast'?1-Math.pow(1-clamp(u/.6,0,1),2):sm((u-.08)/.3),px=o.x+D.dx*sh,pz=o.z+D.dz*sh,yw=D.yaw0+(D.yawF-D.yaw0)*sm((u-.08)/.5),sw=sc*(F.bw||1);
      if(na<IW_PPL.cap&&o.d<IW_PPL.near){na++;_iwo2.x=px;_iwo2.y=o.y;_iwo2.z=pz;const J=iwJoints(_iwo2,iwDiePose(D,u),sc,qAxis(0,1,0,yw,_iwq),F.bw);for(let j=0;j<11;j++){const p=J[j];qMul(H.q,p.q,_iwq2);rel(p.x,p.y,p.z,_iwq2,sw,sc,sw);drawMesh(M[p.k],MM,F.tint)}}
      else{const k=sm(u/.7),flat=D.bp?-Math.sign(D.bp)*-1:0;if(D.bp){qMul(H.q,qMul(qAxis(0,1,0,yw,_iwq),qAxis(1,0,0,D.bp*k*1.06,_iwq3),_iwq3),_iwq2);rel(px,o.y+.16*k,pz,_iwq2,sw,sc,sw);drawMesh(M.std,MM,F.tint)}else{qMul(H.q,qAxis(0,1,0,yw,_iwq),_iwq2);rel(px,o.y-.3*k*sc,pz,_iwq2,sw,sc,sw);drawMesh(M.sit||M.std,MM,F.tint)}}
      // the weapon, dropped beside the body
      if(D.gun&&u>.3&&o.d<IW_PPL.near){const k=sm((u-.3)/.25),a=yw+D.sg*1.3;qMul(H.q,qMul(qAxis(0,1,0,yw+D.seed*3,_iwq),qAxis(0,0,1,Math.PI/2*k,_iwq3),_iwq3),_iwq2);rel(px+Math.sin(a)*.55,o.y+.04+(1-k)*.8,pz+Math.cos(a)*.55,_iwq2,sc);drawMesh(iwGunMesh(F.L),MM,ONE3)}
      n._mz=null;continue}
    if(na<IW_PPL.cap&&o.d<IW_PPL.near){na++;const act=F.act,P=iwAnim(n,F,o,t),J=iwJoints(o,P,sc,act==='knockdown'&&F.kdir!==undefined?qAxis(0,1,0,F.kdir+Math.PI,_iwq):qy,F.bw),sw=sc*(F.bw||1);
      for(let j=0;j<11;j++){const p=J[j];qMul(H.q,p.q,_iwq2);rel(p.x,p.y,p.z,_iwq2,sw,sc,sw);drawMesh(M[p.k],MM,F.tint)}
      if(act==='carry'){const a=J[4],b=J[7];qMul(H.q,qy,_iwq2);const v={x:0,y:0,z:0};qRot(qy,0,-.05,.42*sc,v);rel((a.x+b.x)/2+v.x,(a.y+b.y)/2+v.y-.1,(a.z+b.z)/2+v.z,_iwq2,.42*sc);drawMesh(iwUnitCrate(),MM,DR_CT[o.i%5])}
      if(F._armed&&(P.seat||act==='work'||act==='bar'||act==='carry'||act==='drink')){const p=J[1],v={x:0,y:0,z:0},qg=qMul(p.q,qMul(qAxis(0,0,1,.5,_iwq3),qAxis(1,0,0,-Math.PI/2,_iwq2),_iwq3),_iwq3);qRot(p.q,.05*sc,.5*sc,-.17*sc,v);qMul(H.q,qg,_iwq2);rel(p.x+v.x,p.y+v.y,p.z+v.z,_iwq2,sc);drawMesh(iwGunMesh(F.L),MM,ONE3);n._mz=null}
      else if(F._armed&&act!=='knockdown'){const p=J[8],v={x:0,y:0,z:0},qg=qMul(p.q,qAxis(1,0,0,Math.PI/2,_iwq3),_iwq3);qRot(p.q,0,-.3*sc,.035*sc,v);const gx=p.x+v.x,gy=p.y+v.y,gz=p.z+v.z;qMul(H.q,qg,_iwq2);rel(gx,gy,gz,_iwq2,sc);drawMesh(iwGunMesh(F.L),MM,ONE3);
        qRot(qg,0,.055*sc,IW_GUN_MZ*sc,v);const mz=n._mz||(n._mz=[0,0,0]);mz[0]=gx+v.x;mz[1]=gy+v.y;mz[2]=gz+v.z;
        if(F.shot!==undefined&&t-F.shot>=0&&t-F.shot<.07){const k=1-(t-F.shot)/.07;G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);rel(mz[0],mz[1],mz[2],_iwq2,.07*sc*(.6+k),.07*sc*(.6+k),.2*sc*(.6+k));_iwC[0]=1;_iwC[1]=.6;_iwC[2]=.35;drawMesh(htUnit('cube'),MM,_iwC,ZERO3,k);G.disable(G.BLEND);G.depthMask(true)}}else n._mz=null;
      if(act==='drink'){const p=J[7],v={x:0,y:0,z:0};qRot(p.q,0,-.36*sc,.07*sc,v);qMul(H.q,p.q,_iwq2);rel(p.x+v.x,p.y+v.y,p.z+v.z,_iwq2,.07*sc,.11*sc,.07*sc);_iwC[0]=.8;_iwC[1]=.7;_iwC[2]=.35;drawMesh(htUnit('cube'),MM,_iwC)}}
    else if(F.act==='knockdown'){qMul(H.q,qMul(qy,qAxis(1,0,0,-Math.PI/2,_iwq3),_iwq3),_iwq2);rel(o.x,o.y+.16,o.z,_iwq2,sc*(F.bw||1),sc,sc*(F.bw||1));drawMesh(M.std,MM,F.tint)}
    else{qMul(H.q,qy,_iwq2);const bob=n.path?Math.abs(Math.sin(t*n.sp*3.4+n.ph*2))*.03:0;rel(o.x,o.y+bob,o.z,_iwq2,sc*(F.bw||1),sc,sc*(F.bw||1));drawMesh(M[F.sit?'sit':'std'],MM,F.tint)}}
  IW_PPL.ms=IW_PPL.ms*.95+(performance.now()-t0)*.05;IW_PPL.n=V.length;IW_PPL.anim=na}
// a figure's long gun, in its makers' colours: z ahead along the barrel, the grip at the origin; its muzzle is IW_GUN_MZ ahead
const IW_GUN_MZ=.6;
function iwGunMesh(L){const key='iwgun|'+L.style+'|'+L.C.map(v=>Math.round(v*15)).join('');if(MESH[key])return MESH[key];const g=new GB(),D=[.09,.09,.11],M=L.style==='halcyon'?[.8,.82,.85]:L.style==='ostrova'?[.22,.2,.3]:L.style==='unbound'?[.4,.3,.22]:[.3,.32,.36],rx=qAxis(1,0,0,Math.PI/2,{x:0,y:0,z:0,w:1});
  g.set(0,.05,.12).box(.05,.09,.34,M);g.set(0,.035,-.14).box(.04,.07,.2,D);g.set(0,.02,-.25).box(.045,.11,.04,D);g.set(0,-.03,.02,qAxis(1,0,0,.3,{x:0,y:0,z:0,w:1})).box(.035,.1,.045,D);g.set(0,-.01,.2).box(.04,.05,.09,D);g.set(0,.055,.42,rx).cyl(.02,.024,.3,6,D);g.set(0,.055,.585,rx).cyl(.026,.026,.03,6,D);g.set(0,.055,.602,rx).cyl(.014,.014,.004,6,L.C,1);
  g.set(0,.105,.1).box(.02,.02,.14,D);for(const s of[-1,1])g.set(s*.026,.06,.14).box(.003,.012,.26,L.C,.8);g.T=null;return MESH[key]=g.upload()}
// ---- (5 Dec 2026, user: "Add flying drones and low to the ground RC robots to add more life") small machines about the place:
// drones that drift between points overhead, hover, turn a scanning fan on things or carry a parcel; and low robots on the
// floor (cleaners, couriers, little carts, maintenance bots) that run from point to point and stop a while at each. Each
// room has a few by its use (most in concourses, markets, hangars and streets; one cleaner in quarters), IW_BOT.cap at most,
// none drawn beyond IW_BOT.far. Their routes are laid over floor a walker could stand on; they are not solid, and one
// that comes within a stride of you swerves round. One mesh a kind in each owner's style.
const IW_BOT={cap:26,far:60,n:0},IW_BOTN={conc:[5,4],market:[3,3],hangar:[4,3],tavern:[1,1],shop:[1,2],store:[1,2],hall:[2,2],exch:[2,2],yard:[2,1],street:[4,3],office:[0,1],bed:[0,1],admin:[0,1],crew:[0,1],cc:[1,0],lobby:[0,1],defence:[1,1]};
function iwBotMesh(kind,S0){const k=S0.key,key='iwbot|'+kind+'|'+k+'|'+S0.acc.map(v=>Math.round(v*15)).join('');if(MESH[key])return MESH[key];const g=new GB(),A=S0.acc,D=[.1,.1,.12],scr=k==='unbound',
    BD=k==='halcyon'?[.92,.94,.96]:k==='varkesh'?[.35,.3,.27]:k==='ostrova'?[.2,.19,.27]:scr?[.42,.3,.2]:k==='freeport'?[.6,.55,.4]:[.55,.58,.63],LT=k==='varkesh'?[1,.55,.2]:k==='ostrova'?[.7,.5,1]:k==='halcyon'?[.4,1,.95]:scr?[1,.7,.3]:mixC(A,[.5,.9,1],.5);
  if(kind==='drone'){if(k==='halcyon'){g.set(0,0,0).cyl(.2,.26,.1,10,BD);g.set(0,.07,0).cyl(.1,.2,.06,10,BD)}else if(k==='ostrova'){g.set(0,0,0,null,1,.5,1).sphere(.2,4,6,BD);g.set(0,-.12,0).cyl(.02,.1,.14,4,S0.trim)}else g.set(0,0,0).box(scr?.34:.3,.12,scr?.26:.3,BD);
    for(const sx of[-1,1])for(const sz of[-1,1]){const r=k==='varkesh'?.3:.26;g.set(sx*r*.5,.02,sz*r*.5,cvRy(Math.atan2(sx,sz))).box(.04,.03,r*1.1,scr?[.3,.3,.3]:D);g.set(sx*r,.08,sz*r).cyl(.13,.13,.012,8,[.5,.55,.6],.15);g.set(sx*r,.04,sz*r).cyl(.03,.03,.08,5,D);if(k==='varkesh')g.set(sx*r,.08,sz*r).torus(.14,.015,8,3,D)}
    g.set(0,-.04,.16).box(.1,.07,.04,LT,1);g.set(0,-.09,0).box(.08,.06,.08,D);g.set(0,.09,-.1).box(.03,.03,.03,[1,.25,.2],1);if(scr){g.set(.1,.08,0).box(.12,.03,.1,[.5,.52,.55]);g.set(-.14,-.02,.05).box(.03,.2,.03,D)}}
  else{const w=k==='varkesh'?.5:.42,l=k==='varkesh'?.7:.6;if(k==='halcyon'){g.set(0,.14,0).cyl(.26,.3,.16,10,BD);g.set(0,.24,0).cyl(.14,.24,.06,10,BD)}else{g.set(0,.16,0).box(w,.16,l,BD);g.set(0,.27,-.06).box(w*.8,.07,l*.6,scr?[.5,.52,.55]:scaleC(BD,.8))}
    for(const sx of[-1,1])for(const sz of[-1,1])g.set(sx*w*.52,.08,sz*l*.33,qAxis(0,0,1,Math.PI/2,q0())).cyl(k==='varkesh'?.1:.08,k==='varkesh'?.1:.08,.07,8,D);
    g.set(0,.2,l*.5+.005).box(w*.6,.05,.02,LT,1);g.set(0,.36,-.1).box(.03,.14,.03,D);g.set(0,.44,-.1).box(.05,.04,.05,k==='ostrova'?[.7,.5,1]:[1,.6,.15],1);if(k==='ostrova'){g.set(0,.31,-.06).box(w*.7,.02,l*.5,S0.trim)}if(scr){g.set(.1,.3,.1).box(.14,.1,.16,[.3,.3,.3]);g.set(-w*.5,.22,0).box(.03,.1,l*.6,[.82,.36,.12])}}
  g.T=null;return MESH[key]=g.upload()}
function iwBotRooms(H){if(H.site)return H.Pl.rl.filter(R=>!R.nozone).map(R=>({R,use:R.use||(R.id==='hangar'?'hangar':R.sky?'street':'')}));const Pl=H.Pl;return[{R:{id:'hangar',x0:-Pl.X,x1:Pl.X,z0:-Pl.D,z1:-3,y:0,h:12},use:'hangar'}]}
function iwBotsMake(H){if(H.site&&H.site.def.combat)return[];const L=[],rn=cvBrRng(4711+(H.Pl.seed||H.lid||1)*13);for(const{R,use}of iwBotRooms(H)){const N=IW_BOTN[use];if(!N)continue;const ar=(R.x1-R.x0)*(R.z1-R.z0),k=clamp(ar/500,.5,1.4);
    for(let kind=0;kind<2;kind++)for(let i=0;i<Math.round(N[kind]*k)&&L.length<IW_BOT.cap;i++){const pts=[];let tries=0;while(pts.length<(kind?3:4)&&tries++<40){const x=R.x0+1.4+rn()*(R.x1-R.x0-2.8),z=R.z0+1.4+rn()*(R.z1-R.z0-2.8);if(kind){const f=lrFloorAt(H.Pl,x,z,R.y);if(!f||Math.abs(f.y-R.y)>.1||!lrFreeAt(H,x,z,R.y))continue;
            const q=pts[pts.length-1];if(q){let ok=true;for(let u=.1;u<1;u+=.1){const px=q[0]+(x-q[0])*u,pz=q[1]+(z-q[1])*u;if(!lrFloorAt(H.Pl,px,pz,R.y)||!lrFreeAt(H,px,pz,R.y)){ok=false;break}}if(!ok)continue}}pts.push([x,z,kind?0:Math.min(2.3+rn()*2.2,Math.max(2.3,(R.h||5)-1))])}
        if(pts.length<2)continue;const seg=[];let T=0;for(let j=0;j<pts.length;j++){const a=pts[j],b=pts[(j+1)%pts.length],len=hyp(b[0]-a[0],b[1]-a[1]),mv=len/(kind?1.5+rn():1.1+rn()*.8),dw=kind?1.5+rn()*4:1+rn()*3;seg.push([T,mv,dw]);T+=mv+dw}
        L.push({kind,y:R.y,pts,seg,T,ph:rn()*T,job:Math.floor(rn()*3),room:R.id})}}return L}
const _ibq={x:0,y:0,z:0,w:1},_ibq2={x:0,y:0,z:0,w:1},_ibc=new Float32Array([.3,.8,1]);
function iwBots(H,rel,t){const key=(H.key||'')+'|'+(H.Pl.key||'');if(H.botK!==key||!H.bots){H.botK=key;try{H.bots=iwBotsMake(H)}catch(e){lrErr(e);H.bots=[]}}const S0=H.site?H.Pl.S:Object.assign({},IW_SETS.company,{key:'company',acc:[.95,.64,.1]});let n=0;const beams=[];
  G.uniform3f(PM.u.uSun,.34,.32,.3);G.uniform3f(PM.u.uAmb,.62,.62,.63);
  for(const b of H.bots){const u=((t+b.ph)%b.T+b.T)%b.T;let j=b.seg.length-1;for(let i=0;i<b.seg.length;i++)if(u<b.seg[i][0]+b.seg[i][1]+b.seg[i][2]){j=i;break}const sg=b.seg[j],a=b.pts[j],c=b.pts[(j+1)%b.pts.length],k0=clamp((u-sg[0])/sg[1],0,1),k=k0*k0*(3-2*k0),still=k0>=1;
    let x=a[0]+(c[0]-a[0])*k,z=a[1]+(c[1]-a[1])*k,y=b.y+a[2]+(c[2]-a[2])*k;const yaw=Math.atan2(c[0]-a[0],c[1]-a[1])+(still&&!b.kind?Math.sin(t*.7+b.ph)*1.2:0);
    if(Math.abs(b.y-H.y)>9)continue;const dx=x-H.x,dz=z-H.z,d=hyp(dx,dz);if(d>IW_BOT.far)continue;
    // one that comes within a stride of you swerves round (a drone lifts over your head)
    if(d<1.3&&Math.abs(b.y-H.y)<1){if(b.kind){const f=(1.3-d)/Math.max(d,.05);x+=dx*f;z+=dz*f}else y=Math.max(y,H.y+2.3)}
    if(!b.kind)y+=.08*Math.sin(t*2.1+b.ph);{const dy0=b._yw===undefined||Math.abs(t-(b._yt||0))>.5?0:Math.atan2(Math.sin(yaw-b._yw),Math.cos(yaw-b._yw));if(b._yw===undefined||Math.abs(t-(b._yt||0))>.5)b._yw=yaw;else b._yw+=dy0*Math.min(1,Math.abs(t-b._yt)*(b.kind?5:3.5));b._yt=t;b._bk=dy0}qMul(H.q,qAxis(0,1,0,b._yw,_ibq),_ibq2);if(!b.kind){if(!still)qMul(_ibq2,qAxis(1,0,0,.16*Math.sin(Math.PI*k0),_ibq),_ibq2);qMul(_ibq2,qAxis(0,0,1,clamp(-b._bk*.6,-.35,.35),_ibq),_ibq2)}b._sx=x;b._sy=y;b._sz=z;b._st=W.t;rel(x,y,z,_ibq2,1);drawMesh(iwBotMesh(b.kind?'rc':'drone',S0),MM);n++;
    if(b.job===1&&d<35){if(b.kind){rel(x,y+.42,z,_ibq2,.3,.22,.34);drawMesh(iwUnitCrate(),MM,DR_CT[n%5])}else{rel(x,y-.28,z,_ibq2,.2,.18,.2);drawMesh(iwUnitCrate(),MM,DR_CT[n%5])}}
    if(!b.kind&&b.job===2&&still&&d<35)beams.push([x,y,z,yaw])}
  if(beams.length){G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);G.depthMask(false);try{const cube=htUnit('cube');for(const q of beams){const h=q[1]-(H.y<q[1]-6?q[1]-6:0);qMul(H.q,qAxis(0,1,0,q[3]+Math.sin(t*1.3)*.5,_ibq),_ibq2);rel(q[0],q[1]-1.1,q[2],_ibq2,.9,2.2,.03);drawMesh(cube,MM,_ibc,ZERO3,.12)}}finally{G.disable(G.BLEND);G.depthMask(true)}}
  IW_BOT.n=n}
// ---- the site: what the Lair's walk asks of a place. def gives: alive(H), key(H), plan(H), role(H), title(H), and may give
// use(H,s), panelHtml/panelAct/panelKey, live(H,rel,t), overlay(H,c,o), light(H), names (room names), coolTxt, cool2
function iwSite(def){const site={def,rooms:def.names||{},coolTxt:def.coolTxt,cool2:def.cool2};
  site.alive=H=>{try{return!!def.alive(H)}catch(e){lrErr(e);return false}};
  site.refresh=H=>{const key=def.key(H);if(H.key!==key||!H.Pl){H.key=key;if(H.rm)try{lrFreeMeshes(H)}catch(e){}H.me=lrMine();H.Pl=def.plan(H);H.st=H.Pl.st;H.rampAt=H.Pl.rampAt||null;site.rooms=H.Pl.names||def.names||{};
      if(H.x>1e8||!lrFloorAt(H.Pl,H.x,H.z,H.y)){const s=H.Pl.spawn;H.x=s[0];H.z=s[1];H.y=s[3]||0;H.yaw=s[2]||0;const f=lrFloorAt(H.Pl,H.x,H.z,H.y);H.room=f?f.room:H.room}}
    H.dyn=H.Pl.dyn;const role=def.role(H);H.role=role;H.priv=role!=='guest';
    for(const s of H.st){const ok=s.perm==='all'||(s.perm==='off'&&role!=='guest')||(s.perm==='own'&&role==='owner');s.shut=!ok||!!s.off;if(s.shut)s.why=s.off||(s.perm==='own'?'That is the owner\'s alone.':'That is for the owner and the officers.')}
    if(def.tick)try{def.tick(H)}catch(e){lrErr(e)}};
  site.build=H=>iwBuild(H.Pl);
  site.hulls=H=>H.Pl.hullsNow?H.Pl.hullsNow(H):H.Pl.hulls;
  site.live=(H,rel,t)=>{iwPeople(H,rel,t);try{iwBots(H,rel,t)}catch(e){lrErr(e)}if(def.live)def.live(H,rel,t)};
  site.use=(H,s)=>{if(def.use&&def.use(H,s))return;if(s.tab){if(s.hsub)try{coHSub=s.hsub}catch(e){}lrDock(s.tab);return}if(s.panel)lrPanel(s.panel)};
  site.panelHtml=(H,k)=>{try{return def.panelHtml?def.panelHtml(H,k):''}catch(e){lrErr(e);return'<div class="note">That screen is out just now.</div><div class="act" style="justify-content:center"><button class="btn" type="button" data-lr="x">Close <kbd>F</kbd></button></div>'}};
  site.panelAct=(H,a,arg)=>{try{if(def.panelAct)def.panelAct(H,a,arg)}catch(e){lrErr(e)}};
  site.panelKey=(H,n)=>{try{if(def.panelKey)def.panelKey(H,n)}catch(e){lrErr(e)}};
  site.overlay=H=>iwOverlay(H,def);
  site.light=def.light||null;
  return site}
// going in: the frame (where the place stands and which way +z looks), then the Lair's own walk takes over
function iwEnter(site,o){if(LR)return'';const H={site,dk:o.dk,O:o.O,q:o.q,sid:o.sid,x:2e9,z:0,y:0,yaw:0,pitch:0,keys:{},mode:'walk',panel:null,bob:0,mx:-1,my:-1,sel:o.sid,room:'',t0:S.T,mapT:-9,bay:false,lv:2,L:o.L||{sid:o.sid,stash:{}}};Object.assign(H,o.x||{});
  if(LR_LAST&&LR_LAST.k===lrPlaceKey(H)&&LR_LAST.dist)H.dist=LR_LAST.dist;LR=H;try{site.refresh(H);lrResume(H)}catch(e){LR=null;throw e}
  $('dock').hidden=true;try{$('hud').classList.add('htroom')}catch(e){}cam.snap=true;try{SFX.clunk&&SFX.clunk()}catch(e){}htLock();
  flash((o.hello||'On foot.')+' W A S D walk (Shift runs), the mouse looks, F uses what you stand at. Q brings the dock menu back; the ☰ button and the kiosks list every screen here.');return''}
// ---- the overlay of a site: screens, signs, door names, stations, people's names, the top line and the prompt
function iwOverlay(H,def){const c=octx,P=S.player,p=W.player,Pl=H.Pl,o={x:0,y:0,d:0,behind:false},SF='"Saira Semi Condensed",sans-serif';c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,VW,VH);
  if(H.flash>0){c.fillStyle=`rgba(225,232,255,${.35*clamp(H.flash/.3,0,1)})`;c.fillRect(0,0,VW,VH)}
  const walk=H.mode==='walk'&&!H.panel,nopanel=H.panel!=='dock'&&H.panel!=='co'&&H.panel!=='news';
  if(nopanel)for(const s of Pl.screens){if(s.room&&s.room!==H.room&&!(s.rooms&&s.rooms.includes(H.room)))continue;lrScreen(H,s.a,s.b,s.c,s.w,s.h,(cc,w,h)=>s.fn(cc,w,h,H,SF))}
  c.setTransform(DPR,0,0,DPR,0,0);c.textAlign='center';
  if(walk){
    for(const s of Pl.signs){if(s.room&&s.room!==H.room)continue;if(Math.abs(s.y-H.y)>(s.far?40:6))continue;const q=lrProj(H,s.x,s.y,s.z,o);if(q.behind||q.d>(s.far||26)||q.d<1.2)continue;if(typeof iwSignBoard==='function'&&IW_ART.on){iwSignBoard(H,s);c.setTransform(DPR,0,0,DPR,0,0);c.textAlign='center';continue}c.font=`700 ${s.big?15:12}px ${SF}`;c.fillStyle=s.col||'rgba(236,228,207,.85)';c.fillText(String(s.t).toUpperCase(),q.x,q.y);if(s.t2){c.font=`500 11px ${SF}`;c.fillStyle='rgba(200,210,225,.75)';c.fillText(typeof s.t2==='function'?s.t2(H):s.t2,q.x,q.y+14)}}
    for(const Sh of Pl.shut){if(Sh.R.id!==H.room)continue;const hz=Sh.side==='n'||Sh.side==='s',x=hz?Sh.c:(Sh.side==='w'?Sh.R.x0:Sh.R.x1),z=hz?(Sh.side==='n'?Sh.R.z0:Sh.R.z1):Sh.c,q=lrProj(H,x,Sh.R.y+3.4,z,o);if(q.behind||q.d>30)continue;if(typeof iwBoard==='function'&&IW_ART.on){iwBoard(H,x,Sh.R.y+3.4,z,Sh.side==='w'?1:Sh.side==='e'?-1:0,Sh.side==='n'?1:Sh.side==='s'?-1:0,Sh.txt,'',{col:'rgba(240,178,74,.95)'});c.setTransform(DPR,0,0,DPR,0,0);c.textAlign='center';continue}c.font=`600 11px ${SF}`;c.fillStyle='rgba(240,178,74,.7)';c.fillText(Sh.txt.toUpperCase(),q.x,q.y)}
    for(const n of(H.guests||[])){if(n._x===undefined)continue;const q=lrProj(H,n._x,n._y+1.98,n._z,o);if(q.behind||q.d>30)continue;c.font=`700 12px ${SF}`;c.fillStyle='#bfe9ff';c.fillText(n.name,q.x,q.y);c.font=`500 10px ${SF}`;c.fillStyle='rgba(200,210,225,.75)';c.fillText(n.sub||'pilot',q.x,q.y+12)}
    if(def.signs)try{def.signs(H,c,o,SF)}catch(e){lrErr(e)}}
  const near=lrNear();
  // over a head or a station: the name only when you stand at it (the prompt below carries the detail), and never a person's role line
  if(walk)for(const s of H.st||[]){if(s.ovHide||Math.abs(s.y-H.y)>2.6||(s.room&&H.room&&s.room!==H.room&&!s.wide))continue;const q=lrProj(H,s.a[0],s.y+(s.id==='bed'?1.3:s.ly||2.2)-.06,s.a[1],o);if(q.behind||q.d>(s.wide||30))continue;const on=near===s;c.font=`700 ${on?15:q.d<16?13:11}px ${SF}`;c.fillStyle=on?'#ffd27a':s.shut?'rgba(170,176,190,.6)':s.hcs||'rgba(235,245,255,.95)';c.fillText((s.label||s.name).toUpperCase(),q.x,q.y);if(!on&&!s.wkGiver&&q.d<12){c.font=`500 11px ${SF}`;c.fillStyle='rgba(200,210,225,.75)';c.fillText(s.shut?s.why:s.sub,q.x,q.y+25)}}
  if(!H.panel){c.fillStyle='rgba(240,240,240,.75)';c.fillRect(VW/2-1.5,VH/2-1.5,3,3)}
  c.font=`600 13px ${SF}`;c.fillStyle='rgba(236,228,207,.92)';let ti='';try{ti=def.title(H)}catch(e){}c.fillText(`${ti} · ${(H.site.rooms[H.room]||'').toLowerCase()}`,VW/2,28);
  if(def.hud){try{def.hud(H,c,SF,near)}catch(e){lrErr(e)}return}
  if(H.panel)return;c.fillStyle='#f0b24a';let pr;
  if(H.mode==='lie')pr='F — get up';else pr=near?(near.shut?`${near.name}: ${near.why}`:`F — ${near.name.toLowerCase()}: ${near.sub}`):'W A S D walk (Shift runs) · the mouse looks · F uses what you stand at · Q the dock menu · ☰ every screen here';
  c.fillText(pr,VW/2,VH*.84);c.font=`500 12px ${SF}`;c.fillStyle='rgba(207,214,228,.85)';
  let ln='';try{ln=H.mode==='lie'?`Resting · ${NET.on?'':`the galaxy's clock ×${LRM.warp} · `}heat cools ${H.site.coolTxt||''} · ${lrHeatLine(P)} · rested ${fmtT(Math.max(0,S.T-(H.lieT||S.T)))}`:def.status(H)}catch(e){}c.fillText(ln,VW/2,VH*.84+18)}
// ---- the quick-menu button (every walk-around interior; the Lair too)
function iwFastBtn(on){let b=document.getElementById('lrFastBtn');if(!on){if(b)b.hidden=true;return}
  if(!b){b=document.createElement('button');b.id='lrFastBtn';b.type='button';b.className='btn pri';b.innerHTML='☰ Quick list';b.title='Every room and screen you may use here: pick one to be taken to it';
    b.style.cssText='position:absolute;right:16px;top:16px;z-index:6';b.addEventListener('click',ev=>{ev.stopPropagation();try{if(LR&&!LR.panel)lrFast(false);else if(HT&&!HT.panel&&HT.mode==='walk')htPanel('fast')}catch(e){lrErr(e)}});b.addEventListener('mousedown',ev=>ev.stopPropagation());htHost().appendChild(b)}
  b.hidden=false}
{const o=drawOverlay;drawOverlay=function(){const r=o.apply(this,arguments);try{const cb=!!(LR&&LR.site&&LR.site.def.combat);iwFastBtn(!cb&&!!(W&&S&&S.player&&((LR&&!LR.panel&&LR.mode==='walk')||(HT&&!HT.panel&&HT.mode==='walk'))));iwMini(cb)}catch(e){}return r}}
// the dock menu, minimised while you walk: the place's name and the way back (Q, or a click)
function iwMini(off){let el=document.getElementById('lrMini');const on=!off&&!!(W&&S&&S.player&&(LR||HT));if(!on){if(el)el.hidden=true;return}let nm='';
  try{if(LR)nm=LR.site?String(LR.site.def.title(LR)).split(' · ').slice(0,2).join(' · '):`${lrOwner(LR.L)?'Your Lair':'A Lair'} · ${DEF[LR.L.sid].name}`;else{const c=coById(HT.cid);nm=`${c?c.name:'Colony'} · hotel room`}}catch(e){}
  if(!el){el=document.createElement('button');el.id='lrMini';el.type='button';el.title='Bring the dock menu back';el.style.cssText='position:absolute;left:14px;top:14px;z-index:6;text-align:left;background:rgba(8,10,16,.88);border:1px solid rgba(240,178,74,.55);border-radius:8px;padding:7px 12px;color:#ece4cf;cursor:pointer;font:inherit;max-width:280px';
    el.addEventListener('click',ev=>{ev.stopPropagation();try{if(LR)lrMenu();else if(HT)htLeave()}catch(e){lrErr(e)}});el.addEventListener('mousedown',ev=>ev.stopPropagation());htHost().appendChild(el)}
  const h=`<div style="font-size:11px;letter-spacing:.08em;opacity:.7">DOCK MENU · MINIMISED</div><div style="font-weight:700;font-size:14px;margin:1px 0 2px">${esc(nm)}</div><div style="font-size:12px;color:#f0b24a"><kbd>Q</kbd> menu</div>`;if(el._h!==h){el.innerHTML=h;el._h=h}el.hidden=false}
// a system's traffic and threats in words (the taverns' rumours, the command centres' boards)
function iwTrafficLine(sid){let n=0,th=0;try{const T=lrTraffic(sid);n=T.length;th=T.filter(e=>e.th).length}catch(e){}return{n,th}}
// a test's check: every station can be walked to from where you start (a flood over the floor, as lrTry walks it)
function iwReach(H){return lrSolWith(H,()=>iwReach0(H))}
function iwReach0(H){const Pl=H.Pl,seen=new Set(),Q=[],st=.5,key=(x,z,y)=>Math.round(x/st)+','+Math.round(z/st)+','+Math.round(y*2),sv={x:H.x,z:H.z,y:H.y,room:H.room};
  const push=(x,z,y)=>{const k=key(x,z,y);if(seen.has(k))return;seen.add(k);Q.push([x,z,y])};push(Pl.spawn[0],Pl.spawn[1],Pl.spawn[3]||0);const rooms=new Set();
  while(Q.length&&seen.size<400000){const[x,z,y]=Q.pop();for(const[dx,dz]of[[st,0],[-st,0],[0,st],[0,-st]]){const f=lrFloorAt(Pl,x+dx,z+dz,y);if(!f||!lrFreeAt(H,x+dx,z+dz,f.y))continue;rooms.add(f.room);push(x+dx,z+dz,f.y)}}
  const miss=[];for(const s of H.st){let ok=false;for(const[dx,dz]of[[0,0],[st,0],[-st,0],[0,st],[0,-st],[st,st],[-st,-st],[st,-st],[-st,st]])if(seen.has(key(s.x+dx,s.z+dz,s.y))){ok=true;break}if(!ok)miss.push(s.id)}
  Object.assign(H,sv);return{cells:seen.size,rooms:[...rooms],miss}}

// a review lineup: every role of one style in a row across the floor in front of you (tools/tests/people_shots.py)
function iwLineup(H,style,act){const roles=['crew','pilot','pilot','civ','civ','bar','officer','guard'],L=[];roles.forEach((role,i)=>{const h=prHash('line'+style+i),vi=role==='pilot'?(i===2?1:0):role==='civ'&&i===4?2:(i*3)%4,bd=iwBody(style,h);
    L.push({x:H.x-(i-3.5)*1.12,z:H.z+6.4,y:H.y,yaw:Math.PI,room:H.room,sp:1,ph:i,fig:{L:iwLivery(style,role,vi,H.Pl.S.acc),act:act||['idle','wave','talk','idle','carry','idle','talk','idle'][i],sc:bd[1],bw:bd[0]/bd[1],tint:new Float32Array([1,1,1]),ph:i*1.7,sit:false}})});H.Pl.npc=L;H.guests=[];return L.length}

// a test's check: nothing of the mesh stands in a doorway (between its jambs, from ankle to head height, through the wall)
function iwDoorBlock(H){const d=H.rm&&H.rm.data,out=[];if(!d)return['no mesh'];for(const D of H.Pl.doors){const hz=D.ax==='n'||D.ax==='s',hw=D.w/2-.2;let n=0;for(let i=0;i<d.length;i+=10){const y=d[i+1];if(y<D.y+.2||y>D.y+Math.min(2,D.top-D.y-.3))continue;const a=hz?d[i]-D.c:d[i+2]-D.c,b=hz?d[i+2]-D.z:d[i]-D.x;if(Math.abs(a)<hw&&Math.abs(b)<.6)n++}
    if(n)out.push(D.A.id+'>'+D.B.id+':'+n)}return out}

const IW_FLAT={outline:1,rug:1,grass:1,bay:1,board:1,rack:1,bigscreen:1};
// walk at a prop from the nearest free spot beside it: true if you can reach its middle
function iwWalkInto(H,p){const f=lrFloorAt(H.Pl,p.x,p.z,p.y);if(!f||Math.abs(f.y-p.y)>.6)return false;const sv=[H.x,H.z,H.y,H.room];let got=false;for(let a=0;a<8&&!got;a++)for(const r of[1.2,2,3,4.5]){const x=p.x+Math.cos(a*Math.PI/4)*r,z=p.z+Math.sin(a*Math.PI/4)*r,g=lrFloorAt(H.Pl,x,z,f.y);if(!g||Math.abs(g.y-f.y)>.3||!lrFreeAt(H,x,z,g.y))continue;H.x=x;H.z=z;H.y=g.y;let ok=true;for(let i=0;i<80&&ok;i++){const dx=p.x-H.x,dz=p.z-H.z,d=Math.hypot(dx,dz);if(d<.12){got=true;break}ok=lrTry(H,H.x+dx/d*Math.min(.1,d),H.z+dz/d*Math.min(.1,d))}break}
  H.x=sv[0];H.z=sv[1];H.y=sv[2];H.room=sv[3];return got}
function iwSolidAudit(H){const bad={},kinds={};for(const p of H.Pl.props||[]){kinds[p.k]=1;if(IW_FLAT[p.k])continue;if(iwWalkInto(H,p))bad[p.k]=(bad[p.k]||0)+1}return{bad,kinds:Object.keys(kinds).length,props:(H.Pl.props||[]).length}}

// ---- a second audit, by the drawn shape itself (it needs no list of props, so it covers the Lair and the hotel too): any
// drawn corner at body height (0.35 to 1.4 m above the deck) in open standing room, with standing room all round it, belongs
// to something you could walk through. Returns the places, gathered to one a metre.
function iwGeoAudit(H){return lrSolWith(H,()=>iwGeoAudit0(H))}
function iwGeoAudit0(H){const d=H.rm&&H.rm.data;if(!d)return{err:'no mesh'};const st=(x,z,y)=>{const f=lrFloorAt(H.Pl,x,z,y);return!!f&&Math.abs(f.y-y)<.5&&lrFreeAt(H,x,z,f.y)?f:null},seen={},out=[];let n=0;
  for(let i=0;i<d.length;i+=10){const x=d[i],y=d[i+1],z=d[i+2];if(d[i+9]>.5)continue;const f=lrFloorAt(H.Pl,x,z,y);if(!f)continue;const h=y-f.y;if(h<.35||h>1.4)continue;n++;if(!lrFreeAt(H,x,z,f.y))continue;let all=true;for(const[a,b]of[[.3,0],[-.3,0],[0,.3],[0,-.3],[.21,.21],[-.21,.21],[.21,-.21],[-.21,-.21]])if(!st(x+a,z+b,f.y)){all=false;break}if(!all)continue;
    const k=Math.round(x)+'|'+Math.round(z)+'|'+Math.round(f.y);if(!seen[k]){seen[k]=1;out.push([Math.round(x*10)/10,Math.round(z*10)/10,Math.round(f.y*10)/10,f.room||''])}}return{checked:n,bad:out}}
function htGeoAudit(){const H=HT;if(!H||!H.rm||!H.rm.data)return{err:'no hotel'};const d=H.rm.data,L=H.L,Pl=htPlan(H.li),S0=L.stair,ax=S0.ax==='x',st=(x,z)=>Math.abs(x)<L.X-.4&&Math.abs(z)<L.Z-.4&&htFreeAt(L,x,z,Pl.g),seen={},out=[];let n=0;
  for(let i=0;i<d.length;i+=10){const x=d[i],y=d[i+1],z=d[i+2];if(y<.35||y>1.4)continue;const l=ax?z:x;if(l>=S0.lo-.4&&l<=S0.hi+.4)continue;n++;if(!st(x,z))continue;let all=true;for(const[a,b]of[[.3,0],[-.3,0],[0,.3],[0,-.3]])if(!st(x+a,z+b)){all=false;break}if(!all)continue;const k=Math.round(x)+'|'+Math.round(z);if(!seen[k]){seen[k]=1;out.push([Math.round(x*10)/10,Math.round(z*10)/10])}}return{checked:n,bad:out}}

// "Either it's there or it isn't": whatever the shape audit still finds once a place is built is made solid where it stands
// (a post, a rib, a leg that was drawn without a block of its own), so nothing drawn at body height can be walked through.
function iwAutoSolid(H){const Pl=H.Pl;if(!H.rm||!H.rm.data||Pl._autoFor===H.rm)return 0;Pl._autoFor=H.rm;Pl.sol=Pl.sol.filter(q=>q[5]!=='a');let n=0;for(let pass=0;pass<5;pass++){const a=iwGeoAudit(H);if(!a.bad||!a.bad.length)break;for(const b of a.bad){const near=(H.st||[]).some(q=>Math.abs((q.y||0)-b[2])<1&&Math.hypot(q.x-b[0],q.z-b[1])<1.2);Pl.sol.push([b[0],b[1],near?.14:.3,near?.14:.3,b[2],'a',near?1:0]);n++}}
  // never at the cost of a place you must be able to stand: if a station can no longer be reached, the blocks beside stations go again
  try{if(H.st&&H.st.length&&Pl.spawn){for(const hs of[.06,.02]){if(!iwReach(H).miss.length)break;for(const q of Pl.sol)if(q[5]==='a'&&q[6]){q[2]=hs;q[3]=hs}}if(iwReach(H).miss.length){Pl.sol=Pl.sol.filter(q=>!(q[5]==='a'&&q[6]));Pl._kept=1}}}catch(e){}Pl._nav=null;return n}
{const o=lrDrawRoom;lrDrawRoom=function(){const had=LR&&LR.rm;const r=o.apply(this,arguments);try{if(LR&&LR.rm&&(!had||LR.Pl._autoFor!==LR.rm))iwAutoSolid(LR)}catch(e){lrErr(e)}return r}}
function htAutoSolid(){const H=HT;if(!H||!H.rm||H._autoFor===H.rm)return 0;H._autoFor=H.rm;const Pl=htPlan(H.li);let n=0;for(let pass=0;pass<5;pass++){const a=htGeoAudit();if(!a.bad||!a.bad.length)break;for(const b of a.bad){if(!Pl.g.some(q=>q[4]==='a'&&q[0]===b[0]&&q[1]===b[1])){Pl.g.push([b[0],b[1],.3,.3,'a']);n++}}}return n}
{const o=step;step=function(dt){const r=o.apply(this,arguments);try{if(HT&&HT.rm&&HT._autoFor!==HT.rm)htAutoSolid()}catch(e){}return r}}
