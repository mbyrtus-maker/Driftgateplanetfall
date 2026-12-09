//@src 688_colwalk.js
// ============================================================ colonies, on foot (user, 5 Dec 2026): "the most expansive and public"
// Docked at a colony, "Walk the colony" on the Overview takes you through the spaceport's terminal hall onto its streets.
// Built from the interior kit (…za_interior.js) on the Lair's walk, under the open sky: the world is drawn as always (the
// colony's own skyline, the planet's sky at its hour, its weather), then the district you stand in is drawn over it in the
// owner's style set. Air traffic passes overhead and storms fall as they do past the hotel's windows (the hotel's own code).
//  - You walk ONE DISTRICT at a time; the tram stops (stations, so they are on the quick menu too) take you to the others.
//    Each district stands on its own spot of the real colony (cwSpot: clear of the towers, or decked over them), so the
//    skyline round you is the colony's own.
//      Outpost     the pad yard: prefab modules round it (cantina, colony hall), stalls, a hotel pod, floodlights, catwalks.
//      Town        the Spaceport district: terminal hall, main street (cantina, hotel, market hall and street stalls, colony
//                  hall, the biodome park where the colony has domes) and the town square.
//      City        + the Exchange district by tram: plaza, the Exchange's trading floor, the Shipyard gallery over its slips.
//      Metropolis  + the Heights by tram: a two-level plaza with a sky bridge, terraces and the sky garden.
//  - Every colony is walkable, whoever owns it. The colony hall (the administrator's office: this base, crews, jobs,
//    upgrades, the store) opens only to the colony's owner and its officers (faction rank Officer or above).
//  - Every screen is one of the dock's own tabs; the hotel is the hotel (its fee as always). Nothing here holds goods or credits.
const CW_C={},CW_DN={port:'Spaceport district',exchange:'Exchange district',heights:'The Heights'};
function cwCol(P){return P&&P.docked==='col'&&S&&!S.unb?coById(P.colId):null}
function cwRole(c,P){P=P||S.player;if(!c||c.owner!=='player')return'guest';const ow=drKey(c.pid),me=drKey(pkeyOf(P));if(me===ow)return'owner';if(P.fmem&&drKey(P.fmem)===ow&&(P.frank|0)>=3)return'officer';return'guest'}
function cwDists(c){return c.stage>=3?['port','exchange','heights']:c.stage>=2?['port','exchange']:['port']}
function cwOpenOK(){return!!(S&&W&&W.player&&S.player&&!S.training&&cwCol(S.player))}
// a spot for a district: near (cx, cz), about r0 out toward a0, where the least stands in a square of hw; if anything stands
// there the district is a deck over it
function cwSpot(c,cx,cz,r0,a0,hw){try{coBuild(c)}catch(e){}const L=CO_L[c.id],grid=L&&L.grid;
  const top=(x,z)=>{let t=0;if(grid)for(let gx=Math.floor((x-hw)/200);gx<=Math.floor((x+hw)/200);gx++)for(let gz=Math.floor((z-hw)/200);gz<=Math.floor((z+hw)/200);gz++)for(const b of grid.get(gx+','+gz)||[])if(b.x1>x-hw&&b.x0<x+hw&&b.z1>z-hw&&b.z0<z+hw)t=Math.max(t,b.y1);return t};
  let best=null;for(const da of[0,.5,-.5,1,-1,1.6,-1.6,2.4,-2.4,Math.PI])for(const k of[1,1.4]){const a=a0+da,x=cx+Math.cos(a)*r0*k,z=cz+Math.sin(a)*r0*k;if(Math.abs(x)>PF.EDGE-300||Math.abs(z)>PF.EDGE-300)continue;const t=top(x,z);let gy=0;
      try{gy=pfGas(c.sid)?coDeck(c.sid,x,z):Math.max(coGround(c.sid,x,z),coGround(c.sid,x+60,z+60),coGround(c.sid,x-60,z-60),coGround(c.sid,x+60,z-60),coGround(c.sid,x-60,z+60))}catch(e){}
      const y=Math.max(gy+2,t?t+2:-1e9),sc=t+Math.abs(da)*5+(k>1?3:0);if(!best||sc<best.sc)best={x,z,y,sc,a,t}}
  return best||{x:cx,z:cz,y:60,a:a0,t:0}}
function cwFrame(c,dist,P){const pi=P.colPad||0,key=c.id+':'+c.stage+':'+dist+':'+pi+':'+c.x+':'+c.z,C=CW_C[key];if(C)return C;let q=null;try{const Lp=coPads(c);if(Lp[pi])q={x:Lp[pi].x,y:Lp[pi].y,z:Lp[pi].z}}catch(e){}if(!q)q=coPos(c);
  const pa=Math.atan2(c.z-q.z,c.x-q.x),R=CO_R[c.stage]||1500;let s;
  if(dist==='port')s=cwSpot(c,q.x,q.z,170,pa,90);else if(dist==='exchange')s=cwSpot(c,c.x,c.z,Math.max(420,R*.11),pa+2.2,70);else s=cwSpot(c,c.x,c.z,Math.max(900,R*.2),pa-2,80);
  const fx=dist==='port'?s.x-q.x:c.x-s.x,fz=dist==='port'?s.z-q.z:c.z-s.z,yaw=Math.atan2(fx,fz);
  return CW_C[key]={O:{x:s.x,y:PF.Y+s.y,z:s.z},q:qAxis(0,1,0,yaw,q0()),yaw,pad:q,deck:s.t>0}}
function cwHull(fac,cls){try{const f=fac==='player'?S.player.faction:fac==='neutral'||!FACTIONS[fac]?S.player.faction:fac;let rad=CLASSES[cls]&&CLASSES[cls].radius||14;try{rad=shipStats(f,cls,{},{}).radius}catch(e){}return lrHull(f,cls,rad)}catch(e){lrErr(e);return null}}
function cwGoods(c){let s='';try{s=coNeeds(c).slice(0,4).map(k=>ITEMS[k].name).join(' · ')}catch(e){}return s}
// ---- the plan of the district you stand in
function cwPlan(H){const c=H.c,P0=S.player,st=c.stage,role=cwRole(c,P0),mine=c.owner==='player',S0=iwStyle(c.owner,mine?.2+.22*st:0,c.pid||'me'),P=iwPlan(S0,prHash('cw'+c.id+H.dist)%997),D=cwDists(c),nm=(k,d)=>iwName(S0,k,d);
  const fr=cwFrame(c,H.dist,P0);H.O=fr.O;H.q=fr.q;H.ryaw=fr.yaw;H.tr=null;cam.snap=true;{const d=fr.pad,dx=d.x-H.O.x,dy=d.y-H.O.y,dz=d.z-H.O.z,cy=Math.cos(-fr.yaw),sy=Math.sin(-fr.yaw);H.padL={x:dx*cy+dz*sy,y:dy,z:-dx*sy+dz*cy}}
  const pave=mixC(S0.floor,[.36,.36,.38],.55),OUT={sky:1,no:{n:1,s:1,e:1,w:1},fcol:pave,cell:3.6,nolamp:1,dado:0},pop=clamp(Math.round(4+(c.pop||1)*.5+st*4),4,44),ACC=S0.acc,hK=Math.max(.9,Math.min(1.25,S0.hK));
  const T=(id,k,x,z,y,yaw,name,sub,o,a)=>{P.prop(k,x,z,y,yaw,a);return P.stn(id,x+Math.sin(yaw)*1.2,z+Math.cos(yaw)*1.2,y,x,z,name,sub,Object.assign({ly:k==='board'?2.95:k==='bar'?3.45:2.2},o))};
  const fac=(x,z,yaw,w,d,h,shop)=>P.prop('facade',x,z,0,yaw,{w,d,h,shop,sw:w/2,sd:d/2});
  const walk=(room,pts,n)=>{for(let i=0;i<n;i++){const o=(i%5-2)*.5;P.person({path:pts.map(p=>[p[0]+o,p[1]+((i*3)%7-3)*.4]),sp:.8+(i%5)*.14,ph:i*2.3,room})}};
  const tram=(x,z,yaw)=>{P.prop('tram',x,z,0,yaw,{sw:1.5,sd:5});P.sign(x,4,z,'Tram',{t2:'the other districts',big:1,far:50});const sx=Math.sin(yaw+Math.PI/2),sz=Math.cos(yaw+Math.PI/2),ax=Math.sin(yaw),az=Math.cos(yaw);let i=0;
    for(const d of D){if(d===H.dist)continue;const k=i*2.4-1.2;P.stn('tram_'+d,x+sx*2.7+ax*k,z+sz*2.7+az*k,0,x+ax*k,z+az*k,'Tram · '+CW_DN[d],'ride to the '+CW_DN[d],{tram:d,wide:30});i++}};
  P.names={hall:'Spaceport hall',yard:'Pad yard',street:nm('street','Main street'),cantina:nm('tavern','Cantina'),lobby:'Hotel lobby',markt:nm('market','Market hall'),admin:'Colony hall',park:c.domes>0?'Biodome park':'Sky garden',square:nm('plaza',st>=2?'Port square':'Town square'),
    plaza:nm('plaza','Exchange plaza'),exch:'Exchange floor',cyard:'Shipyard gallery',lower:'Lower plaza',terE:'East terrace',terW:'West terrace',bridge:'Sky bridge'};
  const N=P.names;P.amb=.82;
  const adminRoom=(x0,x1,z0,z1,h,dc,side)=>{const A=P.room('admin',N.admin,x0,x1,z0,z1,0,h,{ext:1,up:st?5+3*st:0,lock:1,banner:1});P.door(side,'admin',dc,2.4,{lock:1,la:mine?'Colony hall · administration':'Colony hall',lb:''});const xm=(x0+x1)/2,w=x1-x0;
    T('admin','desk',x0+3,(z0+z1)/2,0,Math.PI/2,'Administrator\'s desk','the colony: supplies and its route',{tab:'home',perm:'off'});T('acrew','console',xm,z0+1,0,0,'Crew office','the colony\'s crews',{tab:'manage',hsub:'crews',perm:'off'});
    T('ajobs','console',xm+3,z0+1,0,0,'Jobs office','post jobs from here',{tab:'manage',hsub:'post',perm:'off'});T('aup','console',xm,z1-1,0,Math.PI,'Works office','upgrades',{tab:'manage',hsub:'modules',perm:'off'});T('astore','console',xm+3,z1-1,0,Math.PI,'Stores office','the colony\'s store',{tab:'storage',perm:'off'});
    if(!mine)for(const s of P.st)if(/^a(dmin|crew|jobs|up|store)$/.test(s.id))s.off='This colony\'s administration is its owner\'s.'};
  const cantina=(x0,x1,z0,z1,side,dc,big)=>{const Rm=P.room('cantina',N.cantina,x0,x1,z0,z1,0,Math.min(5,4.4*hK),{ext:1,up:big?4+3*st:0,banner:1}),zm=(z0+z1)/2,L=Math.min(8,z1-z0-6);P.door(side,'cantina',dc,2.4);
    T('barkeep','bar',x1-1.8,zm,0,-Math.PI/2,'The bar · rumours','what they say of the lanes round here',{panel:'rumour',ly:2.4},{len:L});P.person({x:x1-.9,z:zm,yaw:-Math.PI/2,tint:scaleC(ACC,.8),room:'cantina'});
    T('jobs','board',x0+4,z0+.12,0,0,'Job board','the work on offer here',{tab:'bmjobs',alt:'jobs'},{n:8});T('hire','board',x0+8,z0+.12,0,0,'Hiring board','recruits for your crews are taken aboard here',{tab:'home'},{n:4,c:[.7,.74,.8]});
    P.prop('bigscreen',x0+5,z1-.12,0,Math.PI,{w:3.6,h:2});P.stn('news',x0+5,z1-2,0,x0+5,z1,'News screen','the galaxy\'s news',{panel:'news'});P.kiosk(x0+1.2,dc-3.4,0,Math.PI/2);
    let k=0;const seats=[];for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=x1-4.9-i*3.5,z=z0+4.5+j*3.7;if(x<x0+2.4||z>z1-4.6||k>=3+3*st||Math.abs(z-dc)<1.6&&x<x0+4)continue;P.prop('table',x,z,0,k*.7,{mug:1});seats.push([x,z]);k++}
    for(let i=0;i<Math.min(seats.length*2,3+st*4+Math.floor(pop/6));i++){const s=seats[i%seats.length],an=(i<seats.length?0:1)/3*TAU+.4+(i%seats.length)*.7;P.person({x:s[0]+Math.cos(an)*1.05,z:s[1]+Math.sin(an)*1.05,yaw:Math.atan2(-Math.cos(an),-Math.sin(an)),sit:1,room:'cantina'})}
    for(let i=0;i<4;i++)P.gspots.push([x1-3.4,zm-L/2+1+i*1.5]);return Rm};
  const parkIn=(Rm,dome)=>{const xm=(Rm.x0+Rm.x1)/2,zm=(Rm.z0+Rm.z1)/2,w=Rm.x1-Rm.x0,d=Rm.z1-Rm.z0;for(const[fx,fz]of[[.25,.25],[.75,.25],[.25,.75],[.75,.75]]){const x=Rm.x0+w*fx,z=Rm.z0+d*fz;P.prop('grass',x,z,0,0,{w:w*.34,d:d*.34,n:14});P.prop('tree',x,z,0,0,{});P.prop('tree',x+2.4,z-1.6,0,0,{})}
    P.prop(S0.key==='ostrova'?'shrine':'fount',xm,zm,0,0,{});for(const s of[-1,1]){P.prop('bench',xm+s*3.4,zm,0,s>0?-Math.PI/2:Math.PI/2,{});P.prop('planter',xm,zm+s*5,0,0,{})}P.kiosk(Rm.x1-1.2,zm+4,0,-Math.PI/2);
    P.sign(xm,5,zm,dome?'Biodome park':'Sky garden',{t2:dome?`under glass · ${c.domes} dome${c.domes===1?'':'s'} round ${c.name}`:'open to the sky',big:1,far:40,room:'park'});walk('park',[[Rm.x0+2,Rm.z0+2],[Rm.x1-2,Rm.z0+2.5],[Rm.x1-2.5,Rm.z1-2],[Rm.x0+2.5,Rm.z1-2.5]],3+st)};
  if(H.dist==='port'){
    // ---- the terminal hall: the way back to your ship, the board, ship services
    P.room('hall',N.hall,-9,9,-22,-2,0,Math.min(7,6*hK),{ext:1,up:st>=2?10:st?4:0,banner:1,noext:{n:1}});
    T('ship','console',0,-20.6,0,0,'Gate to the pad','back aboard: the dock screen',{leave:1});P.prop('depboard',-5,-21.6,0,0,{w:5});P.stn('board',-5,-19.6,0,-5,-21.6,'Arrivals and departures','who is in the system',{panel:'board'});
    P.screen([-7.5,3.55,-21.5],[-2.5,3.55,-21.5],[-7.5,1.25,-21.5],600,276,(cc,w,h,Hh,SF)=>cwBoard(cc,w,h,Hh,SF),'hall');
    T('svc','console',7.8,-12,0,-Math.PI/2,'Ship services','your ship\'s layout and fit',{tab:'upg',label:'Ship · layout & fit',ly:3.5,hc:[1,.62,.15],hcs:'#ffc878'});P.fit={x:8,y:2.3,z:-12,yaw:-Math.PI/2};P.kiosk(6,-4.2,0,Math.PI);for(let i=0;i<3;i++){P.prop('bench',-6,-14+i*4,0,Math.PI/2,{});if(i<1+st)P.person({x:-5.6,z:-14+i*4,yaw:Math.PI/2,sit:1,room:'hall'})}
    if(S0.plants)P.prop('planter',7.4,-19,0,0,{});walk('hall',[[2,-18],[2,-4]],1+st);
    if(st===0){
      // ---- an Outpost: prefab modules round the pad yard
      P.room('yard',N.yard,-16,16,-1.6,30,0,9,OUT);P.door('hall','yard',0,4,{top:3.4,la:N.yard,lb:N.hall});
      cantina(16.4,28.4,3,17,'yard',10,false);adminRoom(-28.4,-16.4,4,16,3.4,10,'yard');
      P.prop('prefab',-9,25,0,Math.PI,{sw:3,sd:2.2});P.stn('hotel',-9,21.6,0,-9,25,'Hotel pod',`a room for ${HTL.fee} cr`,{hotel:1});P.prop('prefab',8,25,0,Math.PI,{sw:3,sd:2.2});
      for(let i=0;i<2;i++){P.prop('stall',-3+i*5,23,0,Math.PI,{i});P.person({x:-3+i*5,z:24.2,yaw:Math.PI,room:'yard'})}P.stn('market',0,20.6,0,-0.5,23,'Market stalls','the outpost\'s trade · '+cwGoods(c),{tab:'trade',wide:26});
      for(const[x,z]of[[-15,0],[15,0],[-15,29],[15,29]])P.prop('flood',x,z,0,x>0?Math.PI:0,{h:8});P.prop('catwalk',-12,10,.02,0,{len:14,w:1.6,sw:.01,sd:.01});P.prop('crates',11,3,0,.3,{n:5});P.prop('crates',-12,22,0,.6,{n:3});P.kiosk(4,2,0,0);
      walk('yard',[[-5,2],[-6,18],[5,19],[6,3]],pop);P.sign(0,6,14,c.name,{t2:`Outpost · ${PLANETS[c.sid].name}`,big:1,far:60,col:'#f0d28c'})}
    else{
      // ---- a Town and up: the main street and the square
      const L=st>=2?92:72;P.room('street',N.street,-7,7,-1.6,L,0,10,OUT);P.door('hall','street',0,4,{top:3.4,la:N.street,lb:N.hall});
      cantina(7.4,23.4,6,26,'street',16,true);
      const lb=P.room('lobby',N.lobby,7.4,17.4,30.4,40.4,0,3.8,{ext:1,up:9+7*st,banner:1});P.door('street','lobby',35.4,2.4);T('hotel','desk',14.6,35.4,0,-Math.PI/2,'Hotel desk',`a room for ${HTL.fee} cr`,{hotel:1});P.prop('sofa',10,31.4,0,0,{});if(S0.plants||st>=2)P.prop('planter',9,39,0,0,{});
      const mk=P.room('markt',N.markt,7.4,27.4,44.8,68.8,0,Math.min(6.5,5.5*hK),{ext:1,up:st>=2?6:0,banner:1});P.door('street','markt',56.8,4,{top:3.4});
      for(let i=0;i<6;i++){const x=12+(i%3)*5,z=i<3?47:66.6;P.prop('stall',x,z,0,i<3?0:Math.PI,{i});P.person({x,z:z+(i<3?-1.3:1.3),yaw:i<3?0:Math.PI,room:'markt'})}
      T('market','console',25.8,54,0,-Math.PI/2,'Market desk','the colony\'s market · '+cwGoods(c),{tab:'trade'});T('supply','console',25.8,60,0,-Math.PI/2,'Supply office','sell the colony what it needs',{tab:'home'});walk('markt',[[10,52],[22,52],[22,61],[10,61]],3+2*st);
      for(let i=0;i<3;i++){const z=46+i*7.2;if(Math.abs(z-56.8)<3.4)continue;P.prop('stall',4.9,z,0,-Math.PI/2,{i:i+3});P.person({x:6.1,z,yaw:-Math.PI/2,room:'street'})}P.sign(4.9,3.6,50,'Street food',{t2:PLANETS[c.sid].type+' specialities',room:'street'});
      adminRoom(-23.4,-7.4,6,24,Math.min(5,4.6*hK),15,'street');
      if(c.domes>0){const pk=P.room('park',N.park,-35.4,-7.4,28.4,58.4,0,8,{ext:1,dome:7,fcol:mixC(pave,[.2,.4,.24],.35),nolamp:1,bare:1,lk:.5});P.door('street','park',43.4,4,{top:3.4});parkIn(pk,true);P.prop('lamppost',-9,30,0,Math.PI/2,{h:5});P.prop('lamppost',-9,57,0,Math.PI/2,{h:5})}
      else fac(-13.4,43.4,Math.PI/2,30,12,10+6*st,1);
      fac(13.4,(69.6+L)/2,-Math.PI/2,L-69.6,12,9+5*st,1);fac(-13.4,(59.2+L)/2,Math.PI/2,L-59.2,12,12+6*st,1);fac(-15,-12,Math.PI/2,20,11,8+5*st,0);fac(15,-12,-Math.PI/2,20,11,10+5*st,0);fac(22.4,35.4,-Math.PI/2,9.6,9.2,16+7*st,0);
      for(let z=4;z<L;z+=13)for(const s of[-1,1]){if(s>0&&z>44&&z<70)continue;P.prop('lamppost',s*6.4,z,0,s>0?Math.PI:0,{h:5.5,k:.8})}
      for(let z=10;z<L;z+=22)P.prop(S0.plants?'planter':'bench',-5.6,z+3,0,Math.PI/2,{});if(S0.banners||S0.key==='varkesh')for(let z=8;z<L;z+=18)P.prop('flag',6.2,z+5,0,0,{});
      walk('street',[[-3.5,1],[-3.5,L-2]],Math.ceil(pop*.5));walk('street',[[1,L-2],[1,1]],Math.floor(pop*.5));
      const sq=P.room('square',N.square,-15,15,L+.4,L+30.4,0,10,OUT);P.door('street','square',0,12,{la:'',lb:''});const zq=L+15.4;
      P.prop(S0.key==='ostrova'?'shrine':S0.key==='varkesh'?'flag':S0.key==='unbound'?'crates':'fount',0,zq,0,0,{n:9});if(S0.key==='varkesh')for(let i=0;i<8;i++)P.person({x:-5.25+(i%4)*3.5,z:zq+4+Math.floor(i/4)*2,yaw:Math.PI,tint:scaleC(ACC,.7),room:'square'});
      for(const s of[-1,1]){fac(s*21.4,zq,s>0?-Math.PI/2:Math.PI/2,30,12,14+8*st,1);P.prop('bench',s*6.4,zq+6,0,s>0?-Math.PI/2:Math.PI/2,{});P.prop('lamppost',s*13.6,L+3,0,s>0?Math.PI:0,{h:6});P.prop('lamppost',s*13.6,L+28,0,s>0?Math.PI:0,{h:6})}
      for(let i=0;i<1+st;i++){const x=-9+i*6,z=L+22+((i*5)%3);P.person({x,z,yaw:Math.PI/2,act:'talk',room:'square'});P.person({x:x+1.1,z:z+.15,yaw:-Math.PI/2,act:'talk',room:'square'})}
      fac(0,L+36.8,Math.PI,42,12,18+12*st,1);walk('square',[[-10,L+4],[10,L+5],[10,L+26],[-10,L+25]],Math.ceil(pop*.4));P.kiosk(11,L+2.4,0,0);
      P.sign(0,7.5,zq,c.name,{t2:`${coStage(c)} · ${PLANETS[c.sid].name} · ${sideName(c.owner==='player'?'player':c.owner)}`,big:1,far:80,col:'#f0d28c'});
      if(D.length>1)tram(-11.5,L+15.4,0)}
    P.spawn=[0,-16,0,0]}
  else if(H.dist==='exchange'){
    // ---- the Exchange district: the plaza, the trading floor in its tower, the Shipyard gallery over the slips
    P.room('plaza',N.plaza,-18,18,0,36,0,12,OUT);const ex=P.room('exch',N.exch,-14,14,36.4,58.4,0,Math.min(9.5,8*hK),{ext:1,up:34+22*(st-2),banner:1,cell:2.4});P.door('plaza','exch',0,5,{top:3.8});
    T('exch','console',0,45,0,Math.PI,'Trading desk','the Exchange: the colony\'s market',{tab:'trade'});for(const s of[-1,1])for(let i=0;i<3;i++){P.prop('console',s*8,42+i*5,0,s>0?-Math.PI/2:Math.PI/2,{c:[.3,.9,.6]});P.person({x:s*6.7,z:42+i*5,yaw:s>0?Math.PI/2:-Math.PI/2,room:'exch'})}
    P.prop('bigscreen',0,58.28,0,Math.PI,{w:12,h:3.4,y0:4.6,c:[.06,.16,.12]});P.screen([6,6.3,58.2],[-6,6.3,58.2],[6,2.9,58.2],900,255,(cc,w,h,Hh,SF)=>cwPrices(cc,w,h,Hh,SF),'exch');P.kiosk(11,38,0,0);walk('exch',[[-4,39],[4,40],[5,55],[-5,54]],5+2*st);
    if(S0.plants)for(const s of[-1,1])P.prop('planter',s*12.4,57,0,0,{});
    const hs=['freighter','heavy','bulker','interceptor'].filter(k=>CLASSES[k]).slice(0,2).map(k=>cwHull(c.owner,k)).filter(Boolean);let hw=10,hl=12,ht=8;for(const h of hs){hw=Math.max(hw,h.hw+2);hl=Math.max(hl,h.hl+2);ht=Math.max(ht,h.top+5)}
    const cy=P.room('cyard',N.cyard,18.4,26.4,4,32,0,5,{ext:1,noext:{e:1},up:20+10*(st-2)});P.door('plaza','cyard',18,4,{top:3.4});cy.gaps.e.push([6,30,.9,4.3,1]);const SL=Math.max(28,hs.length*(2*hl+3)+4);
    P.room('cslip','Slips',26.8,26.8+2*hw+8,18-SL/2,18+SL/2,-4,ht+8,{nozone:1,no:{w:1},cell:4,lsp:14,lk:1.1,bare:1,dado:0});hs.forEach((h,i)=>{const sp={x:26.8+hw+4,z:18+(hs.length>1?(i?1:-1)*(hl+1.5):0)};P.hulls.push({sp,h:Object.assign({},h,{y:h.y-4})});P.prop('cradle',sp.x,sp.z,-4,0,{w:Math.max(2,h.lw),d:h.ll});P.prop('scaffold',sp.x-h.hw-2,sp.z,-4,0,{w:3,h:h.top+3,d:h.hl})});
    T('yard','console',25.2,18,0,-Math.PI/2,'Shipyard desk','hulls on the slips · the yard',{tab:'ship'});P.sign(25,4.6,18,'The slips',{t2:'hulls building for '+sideName(c.owner==='player'?'player':c.owner),room:'cyard'});
    P.prop(S0.key==='ostrova'?'shrine':'statue',0,18,0,0,{});for(const s of[-1,1])for(const z of[8,28]){P.prop('lamppost',s*16.6,z,0,s>0?Math.PI:0,{h:7});P.prop(S0.plants?'planter':'bench',s*6,z,0,0,{})}
    fac(-24.4,18,Math.PI/2,36,12,30+14*(st-2),1);fac(0,-6.4,0,60,12,22+8*(st-2),1);fac(-22.3,47,Math.PI/2,22,15,44+20*(st-2),0);
    walk('plaza',[[-12,3],[12,4],[12,32],[-12,31]],Math.ceil(pop*.6));walk('plaza',[[0,3],[0,33]],Math.ceil(pop*.3));tram(-13.5,7,0);P.kiosk(13,2.4,0,0);
    P.sign(0,8,18,N.plaza,{t2:`${c.name} · ${coStage(c)}`,big:1,far:80,col:'#f0d28c'});P.spawn=[-9,8,.4,0]}
  else{
    // ---- the Heights: a two-level plaza, a sky bridge between its terraces, the garden
    P.room('lower',N.lower,-20,20,0,30,0,14,OUT);const F=5;
    const tE=P.room('terE',N.terE,13,20,0,30,F,10,Object.assign({},OUT,{slab:1,rail:['w']})),tW=P.room('terW',N.terW,-20,-13,0,30,F,10,Object.assign({},OUT,{slab:1,rail:['e']}));
    P.room('bridge',N.bridge,-13,13,13,17,F,10,Object.assign({},OUT,{slab:1,rail:['n','s']}));P.door('terE','bridge',15,3.4,{la:'',lb:''});P.door('terW','bridge',15,3.4,{la:'',lb:''});
    for(const s of[-1,1]){const x0=s>0?10.4:-13,x1=s>0?13:-10.4;P.stair(s>0?'terE':'terW',x0,x1,28.6,19,0,F);P.zone(s>0?'terE':'terW',Math.min(x0,s*13.8)+.3,Math.max(x1,s*13.8)-.3,17.3,19.6,F);P.sign((x0+x1)/2,2.6,29,'Stairs · terrace',{room:'lower'})}
    const pk=P.room('park',N.park,-16,16,30.4,58.4,0,9,c.domes>0?{ext:1,dome:8,fcol:mixC(pave,[.2,.4,.24],.35),nolamp:1,bare:1}:Object.assign({},OUT,{fcol:mixC(pave,[.2,.4,.24],.35)}));P.door('lower','park',0,6,{top:3.6});parkIn(pk,c.domes>0);
    P.prop('fount',0,8,0,0,{});for(const s of[-1,1]){P.prop('pillar',s*13.4,6,0,0,{h:F-.4,r:.4});P.prop('pillar',s*13.4,24,0,0,{h:F-.4,r:.4});for(const x of[-9,9])P.prop('pillar',x,15,0,0,{h:F-.4,r:.35});P.prop('bench',s*16.5,8,F,s>0?-Math.PI/2:Math.PI/2,{});P.prop('planter',s*18.6,27,F,0,{});P.prop('lamppost',s*19.2,3,F,s>0?Math.PI:0,{h:4.5});P.prop('lamppost',s*19.2,15,F,s>0?Math.PI:0,{h:4.5});P.prop('lamppost',s*8,2,0,0,{h:6})}
    fac(-27,15,Math.PI/2,34,13,60,1);fac(27,15,-Math.PI/2,34,13,72,1);fac(0,-7,0,44,13,48,1);fac(-25,45,Math.PI/2,26,16,90,0);fac(25,45,-Math.PI/2,26,16,80,0);
    walk('lower',[[-9,3],[9,4],[9,27],[-9,26]],Math.ceil(pop*.5));walk('terE',[[16.5,2],[16.5,28]],3);walk('terW',[[-16.5,28],[-16.5,2]],3);walk('bridge',[[-12,15],[12,15]],2);
    tram(-7,3.2,-Math.PI/2);tE.gaps.w.push([17.2,19.7,F,F+2.7]);tW.gaps.e.push([17.2,19.7,F,F+2.7]);P.kiosk(6,2.4,0,0);P.kiosk(16.5,13,F,-Math.PI/2);P.sign(0,9,15,'The Heights',{t2:`${c.name} · the skyline from the bridge`,big:1,far:80,col:'#f0d28c'});
    P.extra=(g,gl,glow,fires,K)=>{const{bx}=K;for(const s of[-1,1]){bx(s*12,F-.22,18.4,3.4,.4,2.8,S0.metal);bx(s*23.2,F+8,15,6.6,.5,3,S0.metal);bx(s*23.2,F+9,15,6.6,.06,.1,ACC,.8)}};P.spawn=[4,6,0,0]}
  try{iwFit(P,{hall:'hall',cantina:'tavern',lobby:'lobby',markt:'market',admin:'admin',exch:'exch',cyard:'yard'})}catch(e){lrErr(e)}
  // (6 Dec 2026, a user's screenshot of a broken alley) the gaps between neighbouring buildings along a street are made
  // proper service alleys, closed by a gate at the mouth and a back wall with a door: nothing unfinished shows at their end
  try{let ai=0;const FC=P.props.filter(p=>p.k==='facade').map(p=>{const sw=Math.abs(Math.sin(p.yaw))>.7,hx=(sw?p.a.d:p.a.w)/2,hz=(sw?p.a.w:p.a.d)/2;return{x0:p.x-hx,x1:p.x+hx,z0:p.z-hz,z1:p.z+hz,y:p.y,h:Math.min(12,p.a.h||10),fh:p.a.h||10}});for(const R0 of Object.values(P.rooms)){if(!R0.sky)continue;const B=Object.values(P.rooms).filter(r=>r.ext&&r!==R0&&r.y===R0.y).concat(FC.filter(r=>r.y===R0.y));
      // along each of the open room's four sides: neighbours standing on that side, in order, and the gaps between them
      for(const[ax,sd]of[['x',1],['x',-1],['z',1],['z',-1]]){const lo=ax==='x'?'z0':'x0',hi=ax==='x'?'z1':'x1',e0=ax==='x'?'x0':'z0',e1=ax==='x'?'x1':'z1',edge=sd>0?R0[e1]:R0[e0];
        const L=B.filter(r=>Math.abs((sd>0?r[e0]:r[e1])-edge)<1&&r[hi]>R0[lo]+.5&&r[lo]<R0[hi]-.5).sort((a,b)=>a[lo]-b[lo]);
        for(let i=0;i+1<L.length;i++){const a=L[i],b=L[i+1],w=b[lo]-a[hi];if(w<.25||w>9)continue;const plug=w<1.2?1:0,hh=Math.min(60,Math.max(a.h+(a.up||0),b.h+(b.up||0),a.fh||0,b.fh||0))+.8;
          // nothing stands in an alley's mouth: a street lamp there moves along to the building's corner
          if(!plug)for(const q of P.props){if(q.k!=='lamppost'||Math.abs((ax==='x'?q.x:q.z)-edge)>1.6)continue;const u=ax==='x'?q.z:q.x;if(u<a[hi]-.7||u>b[lo]+.7)continue;const nu=b[lo]+1.5,ox=q.x,oz=q.z;if(ax==='x')q.z=nu;else q.x=nu;for(const so of P.sol)if(so[0]===ox&&so[1]===oz){so[0]=q.x;so[1]=q.z}}{const mm=(a[hi]+b[lo])/2,e2=edge+sd*1.6;if(ax==='x'?lrFloorAt(P,e2,mm,R0.y):lrFloorAt(P,mm,e2,R0.y))continue}const dp=Math.min(8,Math.min(a[e1]-a[e0],b[e1]-b[e0])-.6),m=(a[hi]+b[lo])/2,at=edge+sd*.4;
          if(ax==='x')P.prop('alleyfill',at,m,R0.y,sd>0?Math.PI/2:-Math.PI/2,{w,d:dp,h:hh,fc:pave,i:ai++,plug,sw:w/2,sd:.2});else P.prop('alleyfill',m,at,R0.y,sd>0?0:Math.PI,{w,d:dp,h:hh,fc:pave,i:ai++,plug,sw:w/2,sd:.2})}}}}catch(e){lrErr(e)}
  return P}
// ---- screens
function cwBoard(c,w,h,H,SF){const C=H.c;c.fillStyle='#060a12';c.fillRect(0,0,w,h);c.textAlign='left';c.fillStyle='#f0d28c';c.font=`700 30px ${SF}`;c.fillText(`${C.name.toUpperCase()} · ARRIVALS AND DEPARTURES`.slice(0,40),14,34);let T=[];try{T=lrTraffic(C.sid).filter(e=>!e.me).slice(0,5)}catch(e){}
  c.font=`500 22px ${SF}`;T.forEach((e,i)=>{c.fillStyle='#cfd6e4';c.fillText(`${e.name||(e.big?'capital ship':e.kind==='traders'?'freighter':'ship')}`.slice(0,24),14,72+i*30);c.fillStyle=e.th?'#ff8f6b':'#7fe3a0';c.fillText(e.th?'HOSTILE · HOLD':e.live?'IN THE SYSTEM':'ON THE LANES',330,72+i*30)});if(!T.length){c.fillStyle='#8c93a3';c.fillText('No ships in the system.',14,72)}
  c.fillStyle='#9fb4cf';c.font=`500 20px ${SF}`;let wx='';try{wx=htWxLine(H)}catch(e){}c.fillText(`${wx} · ${coStage(C)}, ${coPop(C)} people`.slice(0,64),14,h-14)}
function cwPrices(c,w,h,H,SF){const C=H.c;c.fillStyle='#04100a';c.fillRect(0,0,w,h);c.textAlign='left';c.fillStyle='#7fe3a0';c.font=`700 34px ${SF}`;c.fillText(`${C.name.toUpperCase()} EXCHANGE`,16,40);let ns=[];try{ns=coNeeds(C)}catch(e){}
  c.font=`500 26px ${SF}`;ns.slice(0,10).forEach((k,i)=>{const x=16+(i%2)*440,y=84+Math.floor(i/2)*34;let hr=0,pr=0;try{hr=coHours(C,k);pr=coPrice(C,k)}catch(e){}c.fillStyle='#cfe8d6';c.fillText(ITEMS[k].name.slice(0,16),x,y);c.fillStyle=hr<1?'#ff8f6b':hr<3?'#f0b24a':'#7fe3a0';c.fillText(`${C.store[k]||0} t${C.owner==='player'?'':' · '+fmt(pr)+' cr'}`,x+230,y)})}
// ---- panels
function cwPanelHtml(H,k){const c=H.c,T=(t,s)=>`<div class="c-title" style="font-size:19px">${t}</div><div class="c-sub" style="margin:4px 0 12px">${s}</div>`,X=`<div class="act" style="justify-content:center;margin-top:10px"><button class="btn" type="button" data-lr="x">Close <kbd>F</kbd></button></div>`;
  if(k==='rumour'){const N=[c.sid,...(NEIGH[c.sid]||[])];return T('The bar · rumours','What the crews and traders say of the lanes round here.')+`<div style="text-align:left">${N.map(s=>{const t=iwTrafficLine(s);return`<div class="note" style="margin:3px 0"><b>${esc(DEF[s].name)}</b>${s===c.sid?' (overhead)':''}: ${t.n?`${t.n} ship${t.n===1?'':'s'} about`:'quiet'}${t.th?` · <span style="color:var(--amber)">${t.th} threat${t.th===1?'':'s'}</span>`:''}</div>`}).join('')}</div>`+X}
  if(k==='board'){let L=[];try{L=lrTraffic(c.sid).filter(e=>!e.me)}catch(e){}let wx='';try{wx=htWxLine(H)}catch(e){}return T('Arrivals and departures',`${esc(c.name)} · ${esc(PLANETS[c.sid].name)} · ${esc(wx)}`)+`<div style="text-align:left">${L.slice(0,12).map(e=>`<div class="note" style="margin:3px 0">${esc(e.name||(e.big?'A capital ship':'A ship'))} · ${e.th?'<span style="color:var(--amber)">hostile</span>':e.live?'in the system':'on the lanes'}</div>`).join('')||'<div class="note" style="margin:0">No ships in the system.</div>'}</div>`+X}
  return''}
// ---- the sky over the streets: your ship on its pad, the hotel's air traffic, the storm
const CW_UP=46,_cwP={x:0,y:0,z:0},_cwP2={x:0,y:0,z:0},_cwv={x:0,y:0,z:0},_cwq={x:0,y:0,z:0,w:1},_cwq2={x:0,y:0,z:0,w:1};
function cwDrawWorld(H){const c=H.c,p=W.player;if(!c)return;useMesh();if(!CAMREL)return;CAMREL=false;
  try{const t=W.t,Lk=W.pfLook,hz=Lk?Lk.hor:ZERO3,tn=new Float32Array(3),em=new Float32Array(3);
    // your ship on its pad is drawn in the world's space, so a big hull reached through the walls of the buildings beside the
    // pad (the user, 9 Dec 2026: "Bleed from the ship's rings into the store"): it is left out while you are indoors
    const Rin=H.Pl&&H.Pl.rooms&&H.room&&H.Pl.rooms[H.room],indoors=!!(Rin&&!Rin.sky);
    try{if(p&&MDL.ready&&!indoors){const sc=p.st.radius*1.25,m=shipMesh(meshFac(p),p.cls,p);if(m&&m.hull){htMM(H,p.x,p.y,p.z,p.q,sc);drawMesh(m.hull,MM);if(m.rim)drawMesh(m.rim,MM)}}}catch(e){lrErr(e)}
    if(!H.tr){H.L={X:14,Z:14,aim:0};H.tr=htTraffic(H,c)}
    for(const o of H.tr){if(o.k===3)continue;const Q=htTrafPos(o,t,_cwP),N=htTrafPos(o,t+.3,_cwP2),up=o.k===2?0:CW_UP;let yaw=o.yaw||0,pt=0;const dx=N.x-Q.x,dy=N.y-Q.y,dz=N.z-Q.z,hl=hyp(dx,dz);if(hl>.4){yaw=Math.atan2(dx,dz);o.hd=yaw;pt=clamp(Math.atan2(dy,hl),-.4,.4)}else yaw=o.hd||0;
      qRot(H.q,Q.x,Q.y+up,Q.z,_cwv);const wx=H.O.x+_cwv.x,wy=H.O.y+_cwv.y,wz=H.O.z+_cwv.z;o.wx=wx;o.wy=wy;o.wz=wz;if(!coSee(wx,wy,wz,20))continue;qMul(H.q,qAxis(0,1,0,yaw,_cwq),_cwq2);if(pt)qMul(_cwq2,qAxis(1,0,0,-pt,_cwq),_cwq2);
      const Fg=coFogAt(wx,wy,wz),k=1-Fg;tn[0]=o.tint[0]*k;tn[1]=o.tint[1]*k;tn[2]=o.tint[2]*k;em[0]=hz[0]*Fg;em[1]=hz[1]*Fg;em[2]=hz[2]*Fg;htMM(H,wx,wy,wz,_cwq2,1);drawMesh(htCraft(o.m),MM,tn,em)}
  }finally{CAMREL=true;curMesh=null}
  try{const t=W.t,ni=htNight();for(const o of H.tr||[]){if(o.wx===undefined||o.k===3||!coSee(o.wx,o.wy,o.wz,10))continue;const d=hyp(o.wx-cam.x,o.wy-cam.y,o.wz-cam.z);if(d<9)continue;sprite(o.wx,o.wy,o.wz,2.2+d*.012,[1,.95,.8],(.15+.75*ni)*((t*1.3+o.ph*7)%1<.12?1:.45))}htWeather(H,t)}catch(e){lrErr(e)}}
{const o=pfScene;pfScene=function(){const r=o.apply(this,arguments);try{const H=LR;if(H&&H.site===CW_SITE&&H.c&&W&&pfSurf(W.sid)&&cam.y<PF.Y/2){useMesh();G.enable(G.DEPTH_TEST);G.depthMask(true);G.disable(G.BLEND);cwDrawWorld(H);useMesh()}}catch(e){lrErr(e);try{useMesh()}catch(e2){}}return r}}
// ---- the site
const CW_SITE=iwSite({coolTxt:`${LRM.cool} times faster`,
  alive:H=>{const P=S.player,c=cwCol(P);if(!c||c.id!==H.cid||W.sid!==c.sid)return false;H.c=c;if(!cwDists(c).includes(H.dist))H.dist='port';return true},
  key:H=>{const c=H.c,P=S.player;return[c.id,c.stage,c.owner,c.domes||0,H.dist,P.colPad||0,cwRole(c,P),c.owner==='player'?coCol(c.pid||'me'):'',Math.round((c.pop||0)/8),IW_FORCE||''].join('|')},
  plan:cwPlan,role:H=>cwRole(H.c,S.player),
  title:H=>`${H.c.name} · ${coStage(H.c)} · ${CW_DN[H.dist]}${H.role==='owner'?' · yours':H.role==='officer'?' · officer':''}`,
  status:H=>{const P=S.player,p=W.player;let wx='';try{wx=htWxLine(H)}catch(e){}return`${fmt(P.credits)} cr · hold ${invMass(P.cargo)}/${p?p.st.cargo:0} t · ${wx}`},
  use:(H,s)=>{if(s.leave){lrLeave();return true}if(s.id==='news'){lrPanel('news');return true}
    if(s.tram){H.dist=s.tram;H.x=2e9;H.y=0;H.flash=.3;try{SFX.clunk&&SFX.clunk()}catch(e){}flash(`The tram: ${CW_DN[s.tram]}.`);return true}
    if(s.hotel){lrLeave(true);let m='';try{m=htEnter()}catch(e){lrErr(e);m='The hotel is closed just now.'}if(m){dockErr=m;try{if($('dock').hidden)openDock('home');else renderDock()}catch(e){}flash(m,true)}return true}
    if(s.tab&&s.alt){lrDock(s.tab);if(dockTab!==s.tab&&H.panel==='dock')try{dockTab=s.alt;renderDock()}catch(e){}return true}return false},
  panelHtml:cwPanelHtml,
  tick:H=>{if(!(S.T-(H.gT||-9)<1)){H.gT=S.T;const me=drKey(pkeyOf(S.player)),G0=[];try{if(NET.on&&H.dist==='port')for(const r of MP.roster||[]){if(r[0]===me||r[3]!==H.sid||!r[4])continue;const Q=S.pilots&&S.pilots[r[0]];if(Q&&Q.docked==='col'&&Q.colId!=null&&Q.colId!==H.cid)continue;const sp=H.Pl.gspots[G0.length];if(!sp)break;let col=[.7,.8,.9];try{col=hexRGB(coCol(r[0]))}catch(e){}G0.push({x:sp[0],z:sp[1],y:0,yaw:-Math.PI/2,name:String(r[1]||'pilot'),sub:'pilot',tint:mixC(col,[.8,.8,.8],.4),room:'cantina'})}}catch(e){}H.guests=G0}},
  light:(H,fl)=>{const ni=htNight(),day=1-ni,st=htStorm(H)?.65:1,Lk=W.pfLook,Ld=Lk?Lk.L:{x:.3,y:.8,z:.3},sc=Lk&&Lk.sunC?Lk.sunC:[1,1,1],k=.5*day*st,a=(.44+.5*day*st)*fl;G.uniform3f(PM.u.uL,Ld.x,Ld.y,Ld.z);G.uniform3f(PM.u.uSun,sc[0]*k,sc[1]*k,sc[2]*k);G.uniform3f(PM.u.uAmb,a,a,a*1.02)}});
function cwEnter(){const P=S.player,c=cwCol(P);if(LR||HT)return'';if(!c||!W||!W.player)return'Land at a colony to walk it.';if(S.training)return'Not during training.';if(CTX&&CTX!==NET.me)return'The walk is for the pilot at the dock.';
  try{coBuild(c)}catch(e){}const fr=cwFrame(c,'port',P);return iwEnter(CW_SITE,{dk:'col',O:fr.O,q:fr.q,sid:c.sid,x:{c,cid:c.id,dist:'port'},hello:`${c.name}: the ${CW_DN.port.toLowerCase()}, on foot.`})}
function cwCardHtml(c,role){const D=cwDists(c);return`<div class="rcard" style="margin-top:12px"><div class="rt"><span>${esc(c.name)} · on foot</span><span class="rv">${esc(coStage(c))}${role==='owner'?' · yours':role==='officer'?' · officer':''}</span></div><div class="note" style="margin:0">Step off through the terminal hall onto the streets: the cantina, the market, the hotel${c.stage?', the square':''}${c.domes>0&&c.stage?', the biodome park':''}${D.length>1?`; the tram runs to ${D.slice(1).map(d=>'the '+CW_DN[d]).join(' and ')}`:''}. The colony hall is its owner's and their officers'. <b>Q</b> brings this dock menu back at any time; the ☰ button and the kiosks list every place and screen.</div><div class="act"><button class="btn pri" type="button" data-act="colwalk">Walk around</button></div></div>`}
{const o=homeHtml;homeHtml=function(c,P,srcs,p){let h=o.apply(this,arguments);try{if(c&&c.kind==='col'&&c.col&&!LR&&!HT&&P===S.player&&cwOpenOK()&&!(CTX&&CTX!==NET.me))h+=cwCardHtml(c.col,cwRole(c.col,P))}catch(e){lrErr(e)}return h}}
{DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='colwalk'){dockErr='';let m='';try{m=cwEnter()}catch(e){lrErr(e);LR=null;m='The streets are closed just now.'}if(m){dockErr=m;try{renderDock()}catch(e){}}return}return o.apply(this,arguments)},'688_colwalk');}
