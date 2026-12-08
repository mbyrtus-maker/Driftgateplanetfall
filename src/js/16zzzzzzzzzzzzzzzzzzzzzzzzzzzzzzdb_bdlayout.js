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
function bdLayout(M){const k=M&&M.kind||'escort';if(BDR.on&&!(M&&M.wreck)&&BDR.N[bdLayNk(M)]!=null)return bdLayRandom(M);if(k==='depot'||k==='station')return bdLayBase(M);const f=BDL[k]||BDL.escort,L=f();return L.seq?bdLayStrip(L,prHash('bdl'+(M&&M.name||k))):L}
// ---- a ship's compartments end to end along -z, each door offset to one side or the other (so a room is crossed, not run down
// its middle); cover in rows across each compartment with a lane down the middle; wall dressing between the rows
function bdLayStrip(L,seed){const rn=cvBrRng(seed||1),R=[],D=[],C=[],props=[],craft=[],robots=[],by={},lifts=[],deads=[];let z1=0,gi=0,prev=null,side=1,sec=null,obj=null;
  // (multi-floor, 7 Dec 2026) the route's heading (dz -1: on along -z, as every flat layout; +1 after a turn doubles it back), the
  // strip's centre line cx and the deck height y. A flat layout never changes them, so it comes out exactly as before.
  let dz=-1,cx=0,y=0;const near=r=>dz<0?r.z1:r.z0,far=r=>dz<0?r.z0:r.z1;
  for(let qi=0;qi<L.seq.length;qi++){const q=L.seq[qi];let r;
    if(q.par){
      // a side room off a compartment already placed: through its side wall (q.dir -1 west, 1 east), centred q.at of the way along it
      const Pa=by[q.par],zc=+(near(Pa)+dz*(Pa.z1-Pa.z0)*q.at).toFixed(2),ww=q.ww||18,x0=q.dir>0?Pa.x1+.4:Pa.x0-.4-ww;r={id:q.id,name:q.name,use:q.use,x0,x1:x0+ww,z1:zc+q.len/2,z0:zc-q.len/2,h:q.h,gw:q.gw,par:q.par};if(Pa.y)r.y=Pa.y;if(q.dead)r.dead=q.dead;
      const d={a:q.par,b:r.id,c:zc,w:q.dw||3.2,la:r.name,lb:Pa.name};if(q.door){d.gate='g'+(gi++);d.kind=q.door;d.stn=q.dir>0?[Pa.x1-1.1,zc-dz*2.4,Pa.x1,zc-dz*2.4]:[Pa.x0+1.1,zc-dz*2.4,Pa.x0,zc-dz*2.4]}D.push(d)}
    else if(q.turn&&prev){
      // a cross passage beside the far end of the last compartment, out past everything placed so far; the route comes back along it
      const so=q.turn>0?1:-1;let ahead=4;for(let k=qi+1;k<L.seq.length&&!L.seq[k].turn;k++)if(!L.seq[k].par)ahead=Math.max(ahead,L.seq[k].hw);
      const ext=so>0?Math.max(...R.map(o=>o.x1)):Math.min(...R.map(o=>o.x0)),ncx=+(ext+so*(.4+ahead)).toFixed(2),len=Math.min(q.len,prev.z1-prev.z0),w0=so>0?prev.x1+.4:ncx-Math.min(ahead,6),w1=so>0?ncx+Math.min(ahead,6):prev.x0-.4;
      r={id:q.id,name:q.name,use:q.use,x0:w0,x1:w1,z0:dz<0?prev.z0:prev.z1-len,z1:dz<0?prev.z0+len:prev.z1,h:q.h,gw:q.gw,turn:so};if(y)r.y=y;
      const c=+((r.z0+r.z1)/2).toFixed(2),wx=so>0?prev.x1:prev.x0,d={a:prev.id,b:r.id,c,w:q.dw||2.6,la:r.name,lb:prev.name};
      if(q.door){d.gate='g'+(gi++);d.kind=q.door;d.stn=[wx-so*1.1,c-dz*2.2,wx,c-dz*2.2]}D.push(d);dz=-dz;cx=ncx}
    else{const hw=q.hw,e0=prev?(dz<0?z1:z1):0;r={id:q.id,name:q.name,use:q.use,x0:+(cx-hw).toFixed(2),x1:+(cx+hw).toFixed(2),z1:dz<0?e0:e0+q.len,z0:dz<0?e0-q.len:e0,h:q.h,gw:q.gw};if(!cx){r.x0=-hw;r.x1=hw}
      if(q.stair){const y1=y+q.stair;r.stair={y0:y,y1,rise:q.stair};r.y=Math.min(y,y1);r.h=Math.abs(q.stair)+q.h}else if(y)r.y=y;
      if(prev){const lo=Math.max(prev.x0,r.x0),hi=Math.min(prev.x1,r.x1),mid=(lo+hi)/2,lim=(hi-lo)/2-1.8,st=q.stair||prev.stair,c=st?+((st===q.stair?(r.x0+r.x1):(prev.x0+prev.x1))/2).toFixed(2):+(mid+side*Math.min(lim,2+rn()*1.5)).toFixed(2);if(!st)side=-side;const d={a:prev.id,b:r.id,c,w:st?2.4:q.dw||2.4,la:r.name,lb:prev.name};
        if(q.door){d.gate='g'+(gi++);d.kind=q.door;const sx=c+1.9<prev.x1-.8?c+1.9:c-1.9;d.stn=[sx,far(prev)-dz*1.1,sx,far(prev)];if(q.door==='key')d.sname=r.name+' door'}D.push(d)}}
    if(q.win&&prev&&!q.par){r.win=q.win.slice();r.winTo=prev.id}
    if(dz>0&&!q.par&&!q.turn)r.back=1;R.push(r);by[r.id]=r;const rcx=(r.x0+r.x1)/2,hw=(r.x1-r.x0)/2,noWall=q.par?(q.dir>0?-1:1):0,yy=r.y||0;
    // cover: rows of two crates either side of a lane, alternately low and tall (none on a stair or in a cross passage)
    const lane=Math.max(1.6,Math.min(3,hw*.32));if(q.stair||q.turn){}else if(q.craft){
      // a hangar: rows of parked craft either side of the lane, crates by the walls
      const nc=q.craft===true||q.craft===1?99:q.craft;for(let z=r.z1-8;z>r.z0+6&&craft.length<nc;z-=11)for(const s of[-1,1])if(craft.length<nc)craft.push({cls:['interceptor','striker','heavy'][(craft.length)%3],x:+(rcx+s*hw*.5).toFixed(2),z});
      for(let z=r.z1-5;z>r.z0+3;z-=7)for(const s of[-1,1])C.push([+(rcx+s*(hw-1.6)).toFixed(2),+(z+rn()*1.5).toFixed(2),1.4+rn()*.8,1.2,rn()<.5?1.1:2.3])}
    else{let n=0;for(let z=r.z1-4.2;z>r.z0+3.4;z-=5.6,n++){for(const s of[-1,1]){const w=1.2+rn()*1.6,x=rcx+s*(lane+w/2+.2+rn()*.6);if(Math.abs(x-rcx)+w/2>hw-1.2)continue;C.push([+x.toFixed(2),+(z-rn()*.6).toFixed(2),+w.toFixed(2),1+rn()*.4,(n+(s>0?1:0))%2?2.3:1.1])}
        // the wall dressing, between this row and the next (never on a side room's doorway wall)
        if(q.wall&&hw>=6&&z-2.8>r.z0+1.6)for(const s of[-1,1]){if(s===noWall)continue;const k=q.wall[(n+(s>0?1:0))%q.wall.length];props.push([k,+(rcx+s*(hw-.75)).toFixed(2),+(z-2.8).toFixed(2),yy,-s*Math.PI/2,{}])}}}
    // a heavy laser emplacement at the far end, facing the way in, behind an armoured barrier (the lane kept clear of crates)
    if(q.emp){const ez=far(r)-dz*3.6;for(let i=C.length-1;i>=0;i--)if((dz<0?C[i][1]<ez+3.4&&C[i][1]>r.z0:C[i][1]>ez-3.4&&C[i][1]<r.z1)&&C[i][0]>r.x0&&C[i][0]<r.x1&&Math.abs(C[i][0]-rcx)<3.6)C.splice(i,1);robots.push({room:q.id,x:rcx,z:ez,face:null,emp:1,ei:robots.filter(b=>b.emp).length});C.push([rcx,ez-dz*1.7,3.4,.6,1.15])}
    if(q.robot)robots.push({room:q.id,x:+(rcx+rn()*2-1).toFixed(2),z:+(far(r)-dz*3.5).toFixed(2),face:null});
    if(q.sec){const e=q.par&&q.dir>0,sx=e?r.x1-1.2:r.x0+1.2,wx=e?r.x1-.2:r.x0+.2,sz=q.par?(r.z0+r.z1)/2:near(r)+dz*2.2;sec={x:sx,z:sz,p:[wx,sz,e?-Math.PI/2:Math.PI/2]}}
    if(q.obj){const ys=dz<0?0:Math.PI;obj={room:q.id,x:rcx,z:far(r)-dz*1.8,p:[rcx,far(r)-dz*.8,ys],name:q.objName||'Helm',sub:q.objSub||'take the ship',useTxt:q.objUse};props.push(['console',rcx-4,far(r)-dz*.7,yy,ys,{c:[.4,.7,1]}],['console',rcx+4,far(r)-dz*.7,yy,ys,{c:[.4,.7,1]}],['bigscreen',rcx,far(r)-dz*.12,yy,ys,{w:Math.min(10,hw*1.3),h:1.6,y0:2.7}])}
    // a dead end: what it holds (bdDeckUse): the armoury's racks, the strongroom's safe; the security office has the console (q.sec)
    if(q.dead&&q.dead!=='secoff'){const ox=q.dir>0?r.x1-1.3:r.x0+1.3,oz=(r.z0+r.z1)/2;deads.push({room:r.id,k:q.dead,x:+(ox-(q.dir>0?1.3:-1.3)).toFixed(2),z:oz,p:[ox,oz,q.dir>0?-Math.PI/2:Math.PI/2]})}
    // a lift beside a stairwell: a shaft from the compartment before it to the one after, on the other deck (bdDeck: the car)
    if(q.lift&&q.stair&&prev){const nx=L.seq.slice(qi+1).find(o=>!o.par&&!o.turn);const ls=q.lift.side||1,lw=q.lift.w||4.4,x0=ls>0?r.x1+.4:r.x0-.4-lw,x1=x0+lw,c=(x0+x1)/2,ok=nx&&Math.min(prev.x1,cx+nx.hw)>=c+1.8&&Math.max(prev.x0,cx-nx.hw)<=c-1.8;
      if(ok&&q.lift.drop){const dr={id:q.id+'_drop',name:q.lift.name||'Deck hole',use:'store',x0,x1,z0:r.z0,z1:r.z1,h:r.h,gw:0,par:prev.id,y:r.y,drop:{y0:r.stair.y0,y1:r.stair.y1,c,ladder:q.lift.ladder?1:0}};R.push(dr);by[dr.id]=dr;D.push({a:prev.id,b:dr.id,c,w:2.2,la:'',lb:prev.name,lift:1});(L.dropsOut=L.dropsOut||[]).push({id:dr.id,from:prev.id,nxt:nx.id,c})}
      else if(ok){const lr={id:q.id+'_lift',name:'Lift',use:'store',x0,x1,z0:r.z0,z1:r.z1,h:r.h,gw:0,par:prev.id,y:r.y,lift:{y0:r.stair.y0,y1:r.stair.y1}};R.push(lr);by[lr.id]=lr;lifts.push({id:lr.id,from:prev.id,nxt:nx.id,c});
        const d={a:prev.id,b:lr.id,c,w:2.4,la:'Lift',lb:prev.name,lift:1};const k=q.lift.door||q.door;if(k){d.gate='g'+(gi++);d.kind=k;const sx=c+1.9<prev.x1-.8?c+1.9:c-1.9;d.stn=[sx,+(far(prev)-dz*1.1).toFixed(2),sx,far(prev)];d.sname='Lift door'}D.push(d)}}
    if(q.stair)y=r.stair.y1;
    if(!q.par&&!q.turn){prev=r;z1=dz<0?r.z0-.4:r.z1+.4}
    else if(q.turn){prev=r;z1=dz<0?r.z0-.4:r.z1+.4}}
  // the lift's top door: from the shaft into the compartment after the stair (no gate: the car is the way through)
  for(const f of lifts){const lr=by[f.id],B=by[f.nxt];if(B)D.push({a:f.id,b:f.nxt,c:f.c,w:2.4,la:B.name,lb:'Lift',lift:1})}
  for(const f of L.dropsOut||[]){const B=by[f.nxt];if(B)D.push({a:f.id,b:f.nxt,c:f.c,w:2.2,la:'',lb:'',lift:1})}
  // the robots face the door they guard (the one into their compartment)
  for(const b of robots){const d=D.find(x=>x.b===b.room);if(d&&d.gate)b.face=d.gate}
  // nothing stands in a side room's doorway: wall dressing and cover clear of every side door
  for(const d of D){const Bm=by[d.b];if(!Bm||!Bm.par||Bm.lift)continue;const Pa=by[d.a],wx=Bm.x0>Pa.x1-.1?Pa.x1:Pa.x0,clear=(x,z,hw,hd)=>!(Math.abs(x-wx)<2.6+hw&&Math.abs(z-d.c)<d.w/2+1.2+hd);
    for(let i=props.length-1;i>=0;i--)if(!clear(props[i][1],props[i][2],.8,.8))props.splice(i,1);for(let i=C.length-1;i>=0;i--)if(!clear(C[i][0],C[i][1],C[i][2]/2,C[i][3]/2))C.splice(i,1)}
  // nor in a turn's or a lift's doorway
  for(const d of D){const A=by[d.a],Bm=by[d.b];if(!(Bm&&(Bm.turn||Bm.lift)||A&&A.lift))continue;const Dm=bdLayDoorAt(A,Bm,d.c),clear=(x,z,hw,hd)=>!(Math.abs(x-Dm[0])<(Dm[2]?1.6:d.w/2+1.4)+hw&&Math.abs(z-Dm[1])<(Dm[2]?d.w/2+1.4:1.6)+hd);
    for(let i=props.length-1;i>=0;i--)if(!clear(props[i][1],props[i][2],.8,.8))props.splice(i,1);for(let i=C.length-1;i>=0;i--)if(!clear(C[i][0],C[i][1],C[i][2]/2,C[i][3]/2))C.splice(i,1);for(let i=craft.length-1;i>=0;i--)if(!clear(craft[i].x,craft[i].z,2.5,3.5))craft.splice(i,1)}
  // nothing stands at a dead end's locker or safe, or at a side room's security console (where you stand, and what you face)
  {const spots=[];for(const q of deads)spots.push([q.x,q.z],[q.p[0],q.p[1]]);if(sec&&R.some(r=>r.par&&sec.x>r.x0&&sec.x<r.x1&&sec.z>r.z0&&sec.z<r.z1))spots.push([sec.x,sec.z],[sec.p[0],sec.p[1]]);
    const clear=(x,z,hw,hd)=>spots.every(([sx,sz])=>!(Math.abs(x-sx)<1.3+hw&&Math.abs(z-sz)<1.3+hd));for(let i=C.length-1;i>=0;i--)if(!clear(C[i][0],C[i][1],C[i][2]/2,C[i][3]/2))C.splice(i,1);for(let i=props.length-1;i>=0;i--)if(!clear(props[i][1],props[i][2],.9,.9))props.splice(i,1)}
  const last=R.filter(r=>!r.par&&!r.turn).pop();const out={kind:L.kind,keyRoom:L.keyRoom,rooms:R,doors:D,crates:C,craft,props,robots,sec,obj:obj||{room:last.id,x:0,z:last.z0+1.8,p:[0,last.z0+.8,0]},spawn:[0,-2.6,Math.PI,0],retreat:[0,-1.5,0,0,L.tube],ring:[0,0]};
  if(lifts.length)out.lifts=lifts;if(L.dropsOut)out.drops=L.dropsOut;if(deads.length)out.deads=deads;if(R.some(r=>r.y))out.decks=1;return out}
// where a door between two rooms stands: [x, z, 1 if in an east or west wall]
function bdLayDoorAt(A,B,c){if(Math.abs(A.x1-B.x0)<1.2)return[(A.x1+B.x0)/2,c,1];if(Math.abs(B.x1-A.x0)<1.2)return[(B.x1+A.x0)/2,c,1];if(Math.abs(A.z1-B.z0)<1.2)return[c,(A.z1+B.z0)/2,0];return[c,(B.z1+A.z0)/2,0]}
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

// ============================================================ random layouts, the objective a fixed number of rooms away (the user, 7 Dec 2026)
// "Randomize layouts of assaults but make sure the bridge is x rooms away from the entry point always (based on size)."
// Every boarding's layout is drawn afresh: which compartments, their order, the side branches and dead ends, where the stairwells
// and the cross passage fall, which way the decks go, the doors' kinds (and the extra doorways). It is seeded per boarding (M.seed:
// a real boarding's target record carries it, so a reload and every co-op pilot get the same ship; an exercise draws a new one each
// time) or, with no seed, by the target's name. The route is always exactly BDR.N rooms from the entry compartment to the objective
// (the objective counted, the entry not; stairwells, lifts and cross passages are connectors and do not count). Branches and dead
// ends hang off the route and lead nowhere, and extra doorways only join neighbours on it, so nothing shortens it.
// Kept on every draw (the art, the playtest jumps and the tests look for them): an escort's crew mess and engineering (either
// order); a destroyer's gun deck; a carrier's hangar deck with flight control after it
// (the window) and a stairwell with a lift before the hangar; a Station's stairwell and lift up or down to a lift lobby (its
// security office and armoury off it) and its private core at the end (private passage, office, command passage on level 3 and up,
// command centre; a strongroom off the office); a Depot's private core the same, smaller. UNTUNED: BDR.
// on: false keeps the fixed layouts (the older tests that walk them by name)
const BDR={on:true,N:{escort:3,corvette:3,destroyer:5,carrier:7,depot:6,station1:6,station2:7,station3:8,station4:9,station5:10},doorLock:.45,doorBulk:.12};
function bdLayNk(M){const k=M&&M.kind||'escort';return k==='station'?'station'+clamp((M.lvl)|0,1,5):k==='depot'||(k==='station'&&!(M.lvl|0))?'depot':k}
function bdLaySeed(M){if(M&&M.seed==null&&M.st&&M.st.seed!=null)M.seed=M.st.seed;if(M&&M.seed==null&&M.ex)M.seed=1+Math.floor(Math.random()*2e9);return M&&M.seed!=null?(M.seed>>>0)||1:prHash('bdr|'+bdLayNk(M)+'|'+((M&&M.name)||''))}
// the compartments a draw is made from
const BDR_SHIP={mess:{name:'Crew mess',use:'tavern',hw:7,len:15,h:3.6,gw:.9,wall:['vend','cabinet']},quarters:{name:'Crew quarters',use:'bed',hw:7,len:16,h:3.4,gw:1,wall:['bunk','locker']},
  armoury:{name:'Armoury',use:'store',hw:6,len:13,h:3.6,gw:.9,wall:['lockers','cabinet']},eng:{name:'Engineering',use:'shop',hw:8,len:19,h:4.2,gw:1.15,wall:['machine','toolrack','genset']},
  guns:{name:'Gun deck',use:'defence',hw:7,len:16,h:4,gw:1.3,wall:['gunseat','cyls'],emp:1},magazine:{name:'Magazine',use:'store',hw:6,len:13,h:3.6,gw:.8,wall:['lockers','cyls']},
  cic:{name:'Combat information centre',use:'office',hw:7,len:14,h:3.8,gw:1.1,wall:['servers','console']},medbay:{name:'Medical bay',use:'office',hw:6,len:12,h:3.6,gw:.8,wall:['bed','cabinet']},
  hangar:{name:'Hangar deck',use:'hangar',hw:15,len:38,h:8,gw:1.5,dw:3.2,craft:1},flight:{name:'Flight control',use:'office',hw:6,len:12,h:3.6,gw:.8,wall:['servers','cabinet']}};
const BDR_BASE={spine:{name:'Service passage',use:'store',hw:5,len:14,h:3.4,gw:.6},craft:{name:'Workshop',use:'shop',hw:8,len:14,h:4.4,gw:1,wall:['machine','toolrack','genset']},
  warehouse:{name:'Warehouse',use:'store',hw:10,len:18,h:6,gw:1,wall:['shelf','lockers']},crewdeck:{name:'Crew deck',use:'bed',hw:8,len:14,h:4,gw:.8,wall:['bunk','locker']},
  hall:{name:'Market hall',use:'market',hw:10,len:20,h:5,gw:1,wall:['stall']},arcade:{name:'Arcade',use:'conc',hw:8,len:18,h:5,gw:.9,wall:['bench','vend']}};
const BDR_WING=[['market','Market wing','market',['stall']],['store','External storage','store',['shelf','lockers']],['defence','Defence platform','defence',['gunseat','console']],['crew','Hangar wing','crew',['bunk','locker']],['yard','Shipyard overlook','yard',['console','servers']]];
const BDR_SIDE={stores:{name:'Stores',use:'store',wall:['shelf']},brig:{name:'Brig',use:'store',wall:['locker']},galley:{name:'Galley',use:'tavern',wall:['cabinet']}};
function bdLayRandom(M){const nk=bdLayNk(M),seed=bdLaySeed(M),rn=cvBrRng(seed),N=BDR.N[nk],k=M&&M.kind||'escort',lv=clamp((M&&M.lvl)|0,0,5),st=k==='station'&&lv>0,base=k==='depot'||k==='station',
    pick=a=>a.splice(Math.floor(rn()*a.length),1)[0],shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rn()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},room=(id,d,o)=>Object.assign({id},d,o||{}),R=BDK_RISE();
  // ---- the route: the entry, the rooms between, the objective (exactly N after the entry)
  let main=[],fixedEnd=[];
  if(!base){main.push(room('breach',{name:'Boarding breach',use:'store',hw:5,len:12,h:3.6,gw:.8}));
    const pool=Object.keys(BDR_SHIP).filter(i=>i!=='hangar'&&i!=='flight'&&!(k==='escort'&&(i==='guns'||i==='cic'||i==='magazine'))&&!(k==='carrier'&&i==='guns'));shuf(pool);
    // a destroyer always has her gun deck (its heavy laser emplacement)
    if(k==='destroyer'){pool.splice(pool.indexOf('guns'),1);pool.push('guns')}
    // an escort is her crew mess and engineering, in either order (the alarm runners' jumps and tests use them)
    if(k==='escort'){for(const id of['mess','eng']){pool.splice(pool.indexOf(id),1);pool.push(id)}}
    const mids=[];if(k==='carrier'){const n=N-1-2;for(let i=0;i<n;i++)mids.push(room(pool.pop(),BDR_SHIP[pool[pool.length]]||{}))}else for(let i=0;i<N-1;i++)mids.push(room(pool[pool.length-1],{}))&&pool.pop();
    for(const q of mids)Object.assign(q,BDR_SHIP[q.id],{id:q.id});
    if(k==='carrier'){// the hangar and flight control (the window onto it) somewhere after the first room
      const at=1+Math.floor(rn()*(mids.length-1));mids.splice(at,0,room('hangar',BDR_SHIP.hangar,{robot:1}),room('flight',BDR_SHIP.flight,{win:[-4.1,4.1,1.65,2.75]}));const pv=mids[at-1];pv.hw=Math.max(pv.hw,8)}
    main.push(...mids);main.push(room('bridge',{name:'Bridge',use:'cc',hw:k==='carrier'?7:k==='destroyer'?6.5:6,len:k==='escort'?12:14,h:k==='carrier'?4:3.8,gw:1.4,obj:1}))}
  else{main.push(room('hangar',{name:st?'Hangar · public berths':'Hangar',use:'hangar',hw:12+lv,len:24+2*lv,h:8,gw:1.2,craft:1+lv,robot:lv>=3?1:0}));
    const priv=[room('pass',{name:'Private passage',use:'store',hw:4.5,len:8,h:3.4,gw:.6,door:'key'}),room('office',{name:'Office',use:'office',hw:8,len:12,h:4.2,gw:.9,wall:['cabinet','servers'],door:null})];
    if(lv>=3)priv.push(room('hallu',{name:'Command passage',use:'store',hw:5,len:9,h:3.2,gw:.7,door:'lock'}));
    priv.push(room('cc',{name:'Command centre',use:'cc',hw:10,len:12,h:4.6,gw:1.6,door:lv>=3?'key':'lock',obj:1,objName:'Command console',objSub:st?'take the station':'take the depot',objUse:'Take the command console'}));
    const lobby=st?[room('lobby',{name:'Lift lobby',use:'conc',hw:9,len:10,h:4.2,gw:.6,wall:['planter','bench'],door:'lock'})]:[];
    const nPub=N-priv.length-lobby.length,pool=Object.keys(BDR_BASE);shuf(pool);const pub=[];
    if(st)pub.push(room('conc',{name:'Concourse',use:'conc',hw:9+lv,len:24+4*lv,h:6+.5*lv,gw:1.3,wall:['planter','bench']}));
    if(st&&lv>=4&&pub.length<nPub)pub.push(room('prom',{name:'Garden promenade',use:'conc',hw:8+lv,len:22+2*lv,h:6,gw:1.1,wall:['planter','bench']}));
    while(pub.length<nPub&&pool.length){const id=pool.pop();pub.push(room(id,BDR_BASE[id]))}shuf(pub);
    // before the lift: a wide compartment (the lift's doors need room either side of the stairwell)
    if(st){const wi=pub.findIndex(q=>q.hw>=8);if(wi>=0&&wi!==pub.length-1)pub.push(pub.splice(wi,1)[0]);if(pub[pub.length-1].hw<8)pub[pub.length-1].hw=8}
    main.push(...pub,...lobby,...priv)}
  // ---- the officer, the robots, the security console, the doors
  const mids=main.slice(1,-1).filter(q=>!['pass','office','hallu','lobby','flight'].includes(q.id));
  const keyRoom=(mids[Math.floor(rn()*mids.length)]||main[1]).id;
  {const rb=mids.filter(q=>!q.robot&&!q.emp);shuf(rb);const nr=k==='carrier'?1:1;for(let i=0;i<nr&&rb.length;i++)rb.pop().robot=1}
  const secHere=k==='carrier'||st;if(k==='escort')main.find(q=>q.id==='eng').sec=1;else if(!secHere){const sq=mids.filter(q=>!q.craft);(sq[Math.floor(rn()*sq.length)]||main[1]).sec=1}
  main.forEach((q,i)=>{if(i===0||q.door!==undefined&&base&&['pass','office','hallu','cc','lobby'].includes(q.id))return;if(i===1){q.door='bulk';return}if(q.obj){q.door=k==='depot'?'lock':'key';return}const r=rn();q.door=r<BDR.doorBulk?'bulk':r<BDR.doorBulk+BDR.doorLock?'lock':null});
  if(k==='carrier'){const f=main.find(q=>q.id==='flight');f.door=null}
  // ---- the side branches and dead ends: which, and off which compartment (the side a turn allows: below)
  const sides=[];if(k!=='escort'){
    if(k==='destroyer'){const c=shuf(['strong','arms','secoff','stores','brig']).slice(0,1+(rn()<.5?1:0));sides.push(...c)}
    else if(k==='carrier'){sides.push('arms','secoff');if(rn()<.6)sides.push(shuf(['strong','stores','brig','galley'])[0])}
    else{sides.push('tavern','arms','strong');if(st)sides.push('secoff');for(let i=0;i<Math.min(lv,5);i++)sides.push('wing'+i);if(!st&&rn()<.5)sides.push('stores')}}
  else if(rn()<.4)sides.push('stores');
  // ---- the decks: stairwells (taking over the door of the compartment after them) and, on the big ones, a cross passage
  const R0=R,up=rn()<.5?R0:-R0,second=rn()<.5?up:-up,seq=[];
  const stair=(id,rise,o)=>Object.assign({id,name:rise>0?'Stairs up':'Stairs down',use:'store',hw:3.2,len:14,h:3.6,gw:.35,stair:rise},o||{});
  let st1=-1,st2=-1,turn=-1;const n=main.length;
  if(k==='destroyer')st1=2+Math.floor(rn()*(n-3));
  else if(k==='carrier'){st1=main.findIndex(q=>q.id==='hangar');const fi=main.findIndex(q=>q.id==='flight');turn=fi+Math.floor(rn()*Math.max(1,n-2-fi));const c2=[];for(let i=turn+2;i<n;i++)c2.push(i);st2=c2.length?c2[Math.floor(rn()*c2.length)]:-1}
  else if(st){st1=main.findIndex(q=>q.id==='lobby');const pi=main.findIndex(q=>q.id==='pass');turn=pi;const c2=[];for(let i=pi+2;i<n;i++)c2.push(i);st2=c2.length?c2[Math.floor(rn()*c2.length)]:-1}
  else if(k==='depot'){const pi=main.findIndex(q=>q.id==='pass');st1=2+Math.floor(rn()*(pi-1));turn=pi}
  // the compartment just before the turn takes no side room on the turn's side; after the turn every side room goes outward (east)
  const turnSide=1;
  main.forEach((q,i)=>{if(i===st1||i===st2){const s0=stair(i===st1?'stairs':'stairs2',i===st1?up:second,i===st1&&(k==='carrier'||st)?{lift:{side:1}}:{});s0.door=q.door;if(q.door==='key')s0.sname=s0.name+' · officer\'s door';q.door=null;seq.push(s0)}
    seq.push(q);if(i===turn)seq.push({id:'xpass',name:'Cross passage',use:'store',turn:turnSide,len:Math.min(10,q.len),h:3.4,gw:.35,door:null})});
  // where each side room hangs: a compartment of the route with room for it, never the entry, never a stairwell
  
  const used={},put=(sid,par,o)=>{const pi=seq.findIndex(q=>q.id===par),tI=seq.findIndex(q=>q.turn),after=tI>=0&&pi>tI;let nx=pi+1;while(nx<seq.length&&seq[nx].par)nx++;const beforeTurn=tI>=0&&nx===tI;let dir=after?1:beforeTurn?-1:(rn()<.5?-1:1);const key=par+dir;if(used[key])dir=after||beforeTurn?null:-dir;if(dir==null||used[par+dir])return false;used[par+dir]=1;
      const P=seq[pi],len=Math.min(o.len||10,(P.len||12)-2);if(len<6)return false;let j=pi+1;while(j<seq.length&&seq[j].par)j++;seq.splice(j,0,Object.assign({par,dir,at:.5,ww:o.ww||12,len,h:o.h||3.6},o,{id:sid,len}));return true};
  const cand=()=>shuf(seq.filter((q,i)=>i>0&&!q.par&&!q.stair&&!q.turn).map(q=>q.id).filter(id=>!['pass','hallu','lobby','office'].includes(id)));
  // the fixed homes first (a Station's security office and armoury off the lift lobby, a strongroom off a base's office)
  sides.sort((a,b)=>(/^(secoff|arms|strong)$/.test(b)?1:0)-(/^(secoff|arms|strong)$/.test(a)?1:0));
  for(const sd of sides){let o;
    if(sd==='arms')o={name:'Armoury',use:'store',gw:.5,door:'lock',dead:'armoury',wall:['lockers','cabinet']};else if(sd==='secoff')o={name:'Security office',use:'office',gw:.5,door:null,dead:'secoff',sec:1,wall:['servers','console']};
    else if(sd==='strong')o={name:base?'Strongroom':'Captain\'s strongroom',use:'office',gw:.4,door:k==='depot'?'lock':'key',dead:'strong',wall:['cabinet']};else if(sd==='tavern')o={name:st?'Station tavern':'Tavern',use:'tavern',ww:14,len:12,h:4.2,gw:.8,wall:['kegs','booth','vend']};
    else if(sd.startsWith('wing')){const w=BDR_WING[+sd.slice(4)];o={name:w[1],use:w[2],ww:16,len:12,h:5,gw:.7,wall:w[3]}}else o=Object.assign({gw:.3,door:rn()<.5?'lock':null},BDR_SIDE[sd]);
    const sid=sd.startsWith('wing')?BDR_WING[+sd.slice(4)][0]:sd==='arms'?'arms':sd;
    // the fixed homes: a Station's security office and armoury off the lift lobby, a strongroom off the office
    const home=st&&(sd==='secoff'||sd==='arms')?['lobby']:base&&sd==='strong'?['office']:cand();for(const par of home)if(put(sid,par,o))break}
  const L={kind:k==='station'&&!lv?'depot':k,keyRoom,tube:base?'Docking collar':undefined,seq,decked:1,random:1};
  const out=bdLayStrip(L,seed);out.N=N;out.seed=seed;out.random=1;return out}
function BDK_RISE(){return typeof BDECK!=='undefined'?BDECK.rise:4.5}
// the rooms on the shortest way from the entry compartment to the objective (stairwells, lifts and cross passages not counted)
function bdLayRoute(L){const by={},adj={};for(const r of L.rooms){by[r.id]=r;adj[r.id]=[]}for(const d of L.doors){if(!adj[d.a]||!adj[d.b])continue;adj[d.a].push(d.b);adj[d.b].push(d.a)}
  const start=L.rooms.find(r=>r.id!=='bay').id,goal=L.obj.room,cost=id=>{const r=by[id];return r.stair||r.lift||r.turn?0:1},D={[start]:0},Q=[start];
  // 0-1 breadth first: a connector costs nothing
  while(Q.length){const u=Q.shift();for(const v of adj[u]){const c=D[u]+cost(v);if(D[v]==null||c<D[v]){D[v]=c;if(cost(v))Q.push(v);else Q.unshift(v)}}}return D[goal]}
