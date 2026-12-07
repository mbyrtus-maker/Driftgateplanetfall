//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzdb_bdlayout.js
// ============================================================ STEP 4: boarding layouts by target type (6 Dec 2026)
// A boarding's interior is a LAYOUT, read by bdShipPlan (16…d_boarding.js). One level only (no stairs or lifts yet).
//   rooms   [{id,name,use,x0,x1,z0,z1,h,gw,par}] in route order (+z is the way you came in; the breach is at z 0). gw is the
//           share of the garrison a compartment takes (BRD.gar.w by id where none); par marks a side room off the main route.
//   doors   [{a,b,c,w,gate,kind,la,lb,stn:[x,z,ax,az],sname,ssub,ob,obClear,obOpen,clearMsg}]: a and b share a wall; kind is
//           'bulk' (opens when a is clear; a key ring opens it), 'lock' (hack it), 'key' (the officer's key, or a hack a tier harder);
//           no gate: an open doorway. Any shut door can be cut with the torch or blown with a charge.
//   crates  [[x,z,w,d,h]] cover; craft [{cls,x,z}] a hangar's parked craft (their hulls are cover); props [[kind,x,z,y,yaw,a]]
//   robots  [{room,x,z,face}] security robots (face: the gate they watch); sec {x,z,p:[x,z,yaw]} the security console
//   obj     {room,x,z,p:[x,z,yaw],name,sub,clearObj,useTxt}: the objective (the helm; a station's command console)
//   keyRoom the officer with the key; retreat [x,z,ax,az,name]; spawn [x,z,yaw,0]; ring [x,z] the boarding ring
// The garrison is today's (ASB.gar by type, x (0.4 + hull left)), four to a company, spread by gw; the posts are found by
// bdGarrison. Layouts change nothing of the garrison's size: a longer ship spreads the same defenders thinner until the user
// sets the per-type values in ASB.gar.
const BDL={
  // the escort, exactly as it was built by hand (5 Dec 2026)
  escort:()=>({kind:'escort',keyRoom:'eng',spawn:[0,-2.6,Math.PI,0],retreat:[0,-1.5,0,0],ring:[0,0],
    rooms:[{id:'breach',name:'Boarding breach',use:'store',x0:-5,x1:5,z0:-12,z1:0,h:3.6},{id:'mess',name:'Crew mess',use:'tavern',x0:-7,x1:7,z0:-28.4,z1:-12.4,h:3.6},
      {id:'eng',name:'Engineering',use:'shop',x0:-8,x1:8,z0:-46.8,z1:-28.8,h:4.2},{id:'bridge',name:'Bridge',use:'cc',x0:-6,x1:6,z0:-59.2,z1:-47.2,h:3.8}],
    doors:[{a:'breach',b:'mess',c:0,gate:'g0',kind:'bulk',la:'Crew mess',lb:'Breach',stn:[1.9,-10.9,1.9,-12],obClear:'Clear the breach compartment',clearMsg:'Breach clear: the bulkhead opens'},
      {a:'mess',b:'eng',c:3,gate:'g1',kind:'lock',la:'Engineering',lb:'Crew mess',stn:[4.9,-27.3,4.9,-28.4]},
      {a:'eng',b:'bridge',c:-3,gate:'g2',kind:'key',la:'Bridge',lb:'Engineering',stn:[-1.1,-45.7,-1.1,-46.8],sname:'Bridge door'}],
    crates:[[-2.6,-5,1.6,1,1.1],[2.8,-8,1.2,1.2,2.2],[-3.5,-17,3,1,1.05],[3.5,-21,3,1,1.05],[-5.5,-24.5,1.2,1.2,2.2],[1,-15.2,1.2,1.2,1.1],
      [-4,-33,1.4,2.4,1.1],[5.5,-32.4,1.6,1.2,2.4],[0,-38,3.4,1.2,1.1],[-6,-41,1.4,1.4,2.4],[5,-42,2.6,1,1.1],[-2.2,-51,2.6,.9,1.1],[3,-52.5,2.2,.9,1.1]],
    robots:[{room:'eng',x:1,z:-43.5,face:'g1'}],
    posts:{breach:[[3,-9.5],[-3,-10.5],[0,-6]],mess:[[-4.5,-19],[4,-23.5],[-2,-26.5],[5.5,-17]],eng:[[-5,-36],[6,-44],[-2,-40.5]],bridge:[[-3,-54],[3.5,-55.5],[0,-57.5],[-4.5,-57]]},
    sec:{x:-6,z:-30.6,p:[-7.2,-30.6,Math.PI/2]},obj:{room:'bridge',x:0,z:-57.2,p:[0,-58.4,0],name:'Helm',sub:'take the ship'},
    props:[['console',-4,-58.5,0,0,{c:[.4,.7,1]}],['console',4,-58.5,0,0,{c:[.4,.7,1]}],['bigscreen',0,-59.08,0,0,{w:8,h:1.6,y0:2.7}],['longtable',-3.5,-21.5,0,Math.PI/2,{len:4}],['machine',7,-37,0,-Math.PI/2,{t:1}],['machine',-7,-37.5,0,Math.PI/2,{t:2}]]}),
  // a destroyer: six compartments, four doors to get through (a bulkhead, two locks, the bridge's key door)
  destroyer:()=>({kind:'destroyer',keyRoom:'eng',seq:[
    {id:'breach',name:'Boarding breach',use:'store',hw:5,len:12,h:3.6,gw:.8},
    {id:'quarters',name:'Crew quarters',use:'bed',hw:7,len:16,h:3.4,gw:1,door:'bulk',wall:['bunk','locker']},
    {id:'armoury',name:'Armoury',use:'store',hw:6,len:13,h:3.6,gw:.9,door:'lock',wall:['lockers','cabinet']},
    {id:'eng',name:'Engineering',use:'shop',hw:8,len:19,h:4.2,gw:1.15,door:null,wall:['machine','toolrack','genset'],robot:1,sec:1},
    {id:'guns',name:'Gun deck',use:'defence',hw:7,len:16,h:4,gw:1.3,door:'lock',wall:['gunseat','cyls'],emp:1},
    {id:'bridge',name:'Bridge',use:'cc',hw:6.5,len:13,h:3.8,gw:1.4,door:'key',obj:1}]}),
  // a carrier: eight compartments, the hangar deck among them (its parked craft are cover); two robots
  carrier:()=>({kind:'carrier',keyRoom:'eng',seq:[
    {id:'breach',name:'Boarding breach',use:'store',hw:5,len:12,h:3.6,gw:.8},
    {id:'mess',name:'Crew mess',use:'tavern',hw:7,len:15,h:3.6,gw:.9,door:'bulk',wall:['vend','cabinet']},
    {id:'hangar',name:'Hangar deck',use:'hangar',hw:15,len:38,h:8,gw:1.5,door:'lock',dw:3.2,craft:1,robot:1},
    {id:'flight',name:'Flight control',use:'office',hw:6,len:12,h:3.6,gw:.8,door:null,wall:['servers','cabinet'],win:[-4.1,4.1,1.65,2.75]},
    {id:'eng',name:'Engineering',use:'shop',hw:8,len:19,h:4.2,gw:1.15,door:'lock',wall:['machine','genset','toolrack'],robot:1,sec:1},
    {id:'magazine',name:'Magazine',use:'store',hw:6,len:13,h:3.6,gw:.8,door:null,wall:['lockers','cyls']},
    {id:'cic',name:'Combat information centre',use:'office',hw:7,len:14,h:3.8,gw:1.1,door:'lock',wall:['servers','console']},
    {id:'bridge',name:'Bridge',use:'cc',hw:7,len:14,h:4,gw:1.4,door:'key',obj:1}]})};
// the layout for a boarding: M.kind ('escort', 'destroyer', 'carrier'; 'depot' or 'station' with M.lvl), M.name seeds the details
function bdLayout(M){const k=M&&M.kind||'escort';if(k==='depot'||k==='station')return bdLayBase(M);const f=BDL[k]||BDL.escort,L=f();return L.seq?bdLayStrip(L,prHash('bdl'+(M&&M.name||k))):L}
// ---- a ship's compartments end to end along -z, each door offset to one side or the other (so a room is crossed, not run down
// its middle); cover in rows across each compartment with a lane down the middle; wall dressing between the rows
function bdLayStrip(L,seed){const rn=cvBrRng(seed||1),R=[],D=[],C=[],props=[],craft=[],robots=[],by={};let z1=0,gi=0,prev=null,side=1,sec=null,obj=null;
  for(const q of L.seq){let r;
    if(q.par){
      // a side room off a compartment already placed: through its side wall (q.dir -1 west, 1 east), centred q.at of the way along it
      const Pa=by[q.par],zc=+(Pa.z1-(Pa.z1-Pa.z0)*q.at).toFixed(2),ww=q.ww||18,x0=q.dir>0?Pa.x1+.4:Pa.x0-.4-ww;r={id:q.id,name:q.name,use:q.use,x0,x1:x0+ww,z1:zc+q.len/2,z0:zc-q.len/2,h:q.h,gw:q.gw,par:q.par};
      const d={a:q.par,b:r.id,c:zc,w:q.dw||3.2,la:r.name,lb:Pa.name};if(q.door){d.gate='g'+(gi++);d.kind=q.door;d.stn=q.dir>0?[Pa.x1-1.1,zc+2.4,Pa.x1,zc+2.4]:[Pa.x0+1.1,zc+2.4,Pa.x0,zc+2.4]}D.push(d)}
    else{r={id:q.id,name:q.name,use:q.use,x0:-q.hw,x1:q.hw,z1,z0:z1-q.len,h:q.h,gw:q.gw};
      if(prev){const lim=Math.min(prev.x1,r.x1)-1.8,c=+(side*Math.min(lim,2+rn()*1.5)).toFixed(2);side=-side;const d={a:prev.id,b:r.id,c,w:q.dw||2.4,la:r.name,lb:prev.name};
        if(q.door){d.gate='g'+(gi++);d.kind=q.door;const sx=c+1.9<prev.x1-.8?c+1.9:c-1.9;d.stn=[sx,prev.z0+1.1,sx,prev.z0];if(q.door==='key')d.sname=r.name+' door'}D.push(d)}}
    if(q.win&&prev&&!q.par){r.win=q.win.slice();r.winTo=prev.id}
    R.push(r);by[r.id]=r;const cx=(r.x0+r.x1)/2,hw=(r.x1-r.x0)/2,noWall=q.par?(q.dir>0?-1:1):0;
    // cover: rows of two crates either side of a lane, alternately low and tall
    const lane=Math.max(1.6,Math.min(3,hw*.32));if(q.craft){
      // a hangar: rows of parked craft either side of the lane, crates by the walls
      const nc=q.craft===true||q.craft===1?99:q.craft;for(let z=r.z1-8;z>r.z0+6&&craft.length<nc;z-=11)for(const s of[-1,1])if(craft.length<nc)craft.push({cls:['interceptor','striker','heavy'][(craft.length)%3],x:+(cx+s*hw*.5).toFixed(2),z});
      for(let z=r.z1-5;z>r.z0+3;z-=7)for(const s of[-1,1])C.push([+(cx+s*(hw-1.6)).toFixed(2),+(z+rn()*1.5).toFixed(2),1.4+rn()*.8,1.2,rn()<.5?1.1:2.3])}
    else{let n=0;for(let z=r.z1-4.2;z>r.z0+3.4;z-=5.6,n++){for(const s of[-1,1]){const w=1.2+rn()*1.6,x=cx+s*(lane+w/2+.2+rn()*.6);if(Math.abs(x-cx)+w/2>hw-1.2)continue;C.push([+x.toFixed(2),+(z-rn()*.6).toFixed(2),+w.toFixed(2),1+rn()*.4,(n+(s>0?1:0))%2?2.3:1.1])}
        // the wall dressing, between this row and the next (never on a side room's doorway wall)
        if(q.wall&&hw>=6&&z-2.8>r.z0+1.6)for(const s of[-1,1]){if(s===noWall)continue;const k=q.wall[(n+(s>0?1:0))%q.wall.length];props.push([k,+(cx+s*(hw-.75)).toFixed(2),+(z-2.8).toFixed(2),0,-s*Math.PI/2,{}])}}}
    // a heavy laser emplacement at the far end, facing the way in, behind an armoured barrier (the lane kept clear of crates)
    if(q.emp){const ez=r.z0+3.6;for(let i=C.length-1;i>=0;i--)if(C[i][1]<ez+3.4&&C[i][1]>r.z0&&C[i][0]>r.x0&&C[i][0]<r.x1&&Math.abs(C[i][0]-cx)<3.6)C.splice(i,1);robots.push({room:q.id,x:cx,z:ez,face:null,emp:1,ei:robots.filter(b=>b.emp).length});C.push([cx,ez+1.7,3.4,.6,1.15])}
    if(q.robot)robots.push({room:q.id,x:+(cx+rn()*2-1).toFixed(2),z:+(r.z0+3.5).toFixed(2),face:null});
    if(q.sec)sec={x:r.x0+1.2,z:r.z1-2.2,p:[r.x0+.2,r.z1-2.2,Math.PI/2]};
    if(q.obj){obj={room:q.id,x:cx,z:r.z0+1.8,p:[cx,r.z0+.8,0],name:q.objName||'Helm',sub:q.objSub||'take the ship',useTxt:q.objUse};props.push(['console',cx-4,r.z0+.7,0,0,{c:[.4,.7,1]}],['console',cx+4,r.z0+.7,0,0,{c:[.4,.7,1]}],['bigscreen',cx,r.z0+.12,0,0,{w:Math.min(10,hw*1.3),h:1.6,y0:2.7}])}
    if(!q.par){prev=r;z1=r.z0-.4}}
  // the robots face the door they guard (the one into their compartment)
  for(const b of robots){const d=D.find(x=>x.b===b.room);if(d&&d.gate)b.face=d.gate}
  // nothing stands in a side room's doorway: wall dressing and cover clear of every side door
  for(const d of D){const Bm=by[d.b];if(!Bm||!Bm.par)continue;const Pa=by[d.a],wx=Bm.x0>Pa.x1-.1?Pa.x1:Pa.x0,clear=(x,z,hw,hd)=>!(Math.abs(x-wx)<2.6+hw&&Math.abs(z-d.c)<d.w/2+1.2+hd);
    for(let i=props.length-1;i>=0;i--)if(!clear(props[i][1],props[i][2],.8,.8))props.splice(i,1);for(let i=C.length-1;i>=0;i--)if(!clear(C[i][0],C[i][1],C[i][2]/2,C[i][3]/2))C.splice(i,1)}
  const last=R.filter(r=>!r.par).pop();
  return{kind:L.kind,keyRoom:L.keyRoom,rooms:R,doors:D,crates:C,craft,props,robots,sec,obj:obj||{room:last.id,x:0,z:last.z0+1.8,p:[0,last.z0+.8,0]},spawn:[0,-2.6,Math.PI,0],retreat:[0,-1.5,0,0,L.tube],ring:[0,0]}}
// ---- STAGE 3: a Depot's or a Station's boarding route, from its own rooms (the walk-around's: the hangar you dock in, the service
// passage, the workshop and tavern; on a Station the concourse and its wings; the private core behind its door: the office, the
// command centre and its command console, the objective). One level here (the walk-around's office and command centre are upstairs).
// Longer by level: a Depot is five compartments on the route; a level 1 Station seven; each level adds a wing, and the higher levels
// a second concourse and a locked command passage, so a level 5 Station is the longest boarding there is.
function bdLayBase(M){const L=clamp((M&&M.lvl)|0,0,5),st=L>0,seq=[];
  seq.push({id:'hangar',name:st?'Hangar · public berths':'Hangar',use:'hangar',hw:12+L,len:24+2*L,h:8,gw:1.2,craft:1+L,robot:L>=3?1:0});
  seq.push({id:'spine',name:'Service passage',use:'store',hw:5,len:14,h:3.4,gw:.6,door:'bulk'});
  seq.push({id:'tavern',name:st?'Station tavern':'Tavern',use:'tavern',par:'spine',dir:-1,at:.5,ww:14,len:12,h:4.2,gw:.8,wall:['kegs','booth','vend']});
  if(!st)seq.push({id:'craft',name:'Workshop',use:'shop',hw:8,len:14,h:4.4,gw:1,door:'lock',wall:['machine','toolrack','genset'],robot:1,sec:1});
  else{seq.push({id:'conc',name:'Concourse',use:'conc',hw:9+L,len:24+4*L,h:6+.5*L,gw:1.3,door:'lock',wall:['planter','bench'],robot:1,sec:1});
    const W=[['market','Market wing','market',['stall']],['store','External storage','store',['shelf','lockers']],['defence','Defence platform','defence',['gunseat','console']],['crew','Hangar wing','crew',['bunk','locker']],['yard','Shipyard overlook','yard',['console','servers']]];
    for(let i=0;i<Math.min(L,2);i++){const w=W[i];seq.push({id:w[0],name:w[1],use:w[2],par:'conc',dir:i%2?1:-1,at:.28,ww:16,len:14,h:5,gw:.7,wall:w[3]})}
    if(L>=4){seq.push({id:'prom',name:'Garden promenade',use:'conc',hw:8+L,len:22+2*L,h:6,gw:1.1,door:'lock',wall:['planter','bench']});for(let i=2;i<L;i++){const w=W[i];seq.push({id:w[0],name:w[1],use:w[2],par:'prom',dir:i%2?1:-1,at:i<4?.3:.78,ww:16,len:12,h:5,gw:.7,wall:w[3]})}}
    else for(let i=2;i<L;i++){const w=W[i];seq.push({id:w[0],name:w[1],use:w[2],par:'conc',dir:i%2?1:-1,at:.75,ww:16,len:12,h:5,gw:.7,wall:w[3]})}}
  seq.push({id:'pass',name:'Private passage',use:'store',hw:4.5,len:8,h:3.4,gw:.6,door:'key'});
  seq.push({id:'office',name:'Office',use:'office',hw:8,len:12,h:4.2,gw:.9,door:null,wall:['cabinet','servers']});
  if(L>=3)seq.push({id:'hallu',name:'Command passage',use:'store',hw:5,len:9,h:3.2,gw:.7,door:'lock'});
  seq.push({id:'cc',name:'Command centre',use:'cc',hw:10,len:12,h:4.6,gw:1.6,door:L>=3?'key':'lock',obj:1,objName:'Command console',objSub:st?'take the station':'take the depot',objUse:'Take the command console'});
  const out=bdLayStrip({kind:st?'station':'depot',keyRoom:st?'conc':'craft',tube:'Docking collar',seq},prHash('bdb'+((M&&M.name)||'')));
  // the private door's officer is the station's: his key also opens the command centre's door on the higher levels
  return out}
