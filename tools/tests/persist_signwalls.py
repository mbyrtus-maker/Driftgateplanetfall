# Signs stop at the walls (src/persist/2102_signwalls.js; Matt, 26 Dec 2026: his Station's concourse sign "bleeds through all the
# walls", "Fighter racks bleeds through the floor"). A guest on the real galaxy server walks their own level 5 Station with
# fighter racks. From spots in every room every hanging sign is drawn by itself, and points on it are compared with a walk along the line of
# sight, room by room (a way of its own, not the game's): behind a wall, ceiling or floor nothing may be drawn; in clear sight
# it must be. Another pilot's name follows the same rule.
#   python3 tools/tests/persist_signwalls.py     (build the test copy first; DG_OUT=<folder> keeps before and after pictures)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT')
LIB="""window.__sw={
  // the room a point is in (the command centre stands inside the hangar's box, so the smallest one counts)
  room(Pl,p){let b=null,v=1e18;for(const R of Pl.rl){if(p[0]>=R.x0&&p[0]<=R.x1&&p[2]>=R.z0&&p[2]<=R.z1&&p[1]>=R.y&&p[1]<=R.y+R.h){const w=(R.x1-R.x0)*(R.z1-R.z0)*R.h;if(w<v){v=w;b=R}}}return b},
  // in an opening: a doorway or a window of some wall within 0.7 m
  open(Pl,p){for(const R of Pl.rl)for(const sd of'nsew'){const hz=sd==='n'||sd==='s',f=sd==='n'?R.z0:sd==='s'?R.z1:sd==='w'?R.x0:R.x1;if(Math.abs((hz?p[2]:p[0])-f)>.7)continue;const a=hz?p[0]:p[2];for(const q of R.gaps[sd])if(a>=q[0]&&a<=q[1]&&p[1]>=q[2]&&p[1]<=q[3])return true}return false},
  clear(Pl,a,b){const l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=Math.ceil(l/.03);let r=this.room(Pl,a);for(let i=1;i<=n;i++){const t=i/n,p=[0,1,2].map(j=>a[j]+(b[j]-a[j])*t),q=this.room(Pl,p);if(q!==r&&!this.open(Pl,p))return false;r=q}return true}}"""
AUDIT="""(()=>{const H=LR,Pl=H.Pl,sv=[H.x,H.y,H.z,H.yaw,H.pitch,H.room],T=window.__sw,out={spots:0,looks:0,hid:0,seen:0,bleed:0,lost:0,ex:[],by:{}},c=octx,rooms=new Set();
  const spots=[];for(const id in Pl.rooms){const Z=Pl.zones.filter(z=>z.room===id&&!z.ramp).sort((a,b)=>(b[1]-b[0])*(b[3]-b[2])-(a[1]-a[0])*(a[3]-a[2]))[0];if(Z)for(const u of[.1,.5,.9])for(const v of[.12,.5,.88])spots.push([id,Z[0]+(Z[1]-Z[0])*u,Z.y||0,Z[2]+(Z[3]-Z[2])*v])}
  for(const[id,x,y,z]of spots){H.x=x;H.y=y;H.z=z;H.room=id;H.bob=0;out.spots++;rooms.add(id);const e=lrEye(H,{}),E=[e.x,e.y,e.z];
    for(const s of Pl.signs){if(s.room&&s.room!==id)continue;if(Math.hypot(s.x-e.x,s.y-e.y,s.z-e.z)>(s.far||26))continue;
      H.yaw=Math.atan2(s.x-e.x,s.z-e.z);H.pitch=Math.atan2(s.y-e.y,Math.hypot(s.x-e.x,s.z-e.z));updateCamera(0);
      let q=null;const o=lrScreen;lrScreen=function(H2,a,b,cc,w,h,fn){const r=o.apply(this,arguments);if(r!==false)q=[a,b,cc];return r};
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,c.canvas.width,c.canvas.height);try{iwSignBoard(H,s)}finally{lrScreen=o}if(!q)continue;out.looks++;
      for(const u of[.1,.3,.5,.7,.9])for(const v of[.2,.5,.8]){const p=[0,1,2].map(j=>q[0][j]+(q[1][j]-q[0][j])*u+(q[2][j]-q[0][j])*v),S2=lrProj(H,p[0],p[1],p[2],{});if(S2.behind)continue;
        const px=Math.round(S2.x*DPR),py=Math.round(S2.y*DPR);if(px<1||py<1||px>=c.canvas.width-1||py>=c.canvas.height-1)continue;
        // points at the very edge of an opening are left out: the four neighbours 6 cm off must agree
        const W=[0,1,2].map(j=>(q[1][j]-q[0][j])),wl=Math.hypot(...W),K=[p];for(const k of[-.06,.06]){K.push(p.map((g,j)=>g+W[j]/wl*k));K.push([p[0],p[1]+k,p[2]])}
        const V=K.map(g=>T.clear(Pl,E,g));if(V.some(g=>g!==V[0]))continue;const al=c.getImageData(px,py,1,1).data[3],dr=al>110;
        if(V[0])out.seen++;else out.hid++;if(V[0]!==dr){V[0]?out.lost++:out.bleed++;const n=typeof s.t==='string'?s.t:'?';out.by[n+(V[0]?' lost':' bleed')]=(out.by[n+(V[0]?' lost':' bleed')]||0)+1;if(out.ex.length<8)out.ex.push([n,id,V[0]?'lost':'bleed',+x.toFixed(1),y,+z.toFixed(1),u,v,al])}}}}
  [H.x,H.y,H.z,H.yaw,H.pitch,H.room]=sv;out.rooms=[...rooms];out.signs=Pl.signs.map(s=>String(s.t));return JSON.stringify(out)})()"""
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def GJ(js):return json.loads(await G(js))
  sid=await Hh("""(()=>{const P=S.pilots.clipid1;runAs('clipid1',()=>{devLedger(()=>coDefault(S.player))});P.co=P.co||{};P.co.ok=1;
    const sid=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]).sort((a,b)=>HOP[P.sector][a]-HOP[P.sector][b])[0];
    devLedger(()=>{const R=makeStation(sid,'player','depot',stationSite(sid),{});R.pid='clipid1';R.pst=1;R.bld=['yard','battery','forge','crew','storage'].filter(k=>STA.B[k]);for(const k in STA.B)if(R.bld.length<5&&!R.bld.includes(k))R.bld.push(k);R.dev=Object.assign(R.dev||{},{hangar:2,life:2,def:2,store:2,prod:2});R.name='Clue Station'});return sid})()""")
  await G("(()=>{htLock=function(){};return 1})()")
  await K.undock();chk('flew to '+sid,await K.goto(sid));await K.wait(3000);await K.dock();await K.wait(1500)
  e=await G("drEnter()");await K.wait(4000);print('walk',repr(e),flush=True)
  await K.C.evaluate(LIB)
  L=await GJ("JSON.stringify({lvl:staLvl(LR.R),signs:LR.Pl.signs.map(s=>[String(s.t),s.room||'']),rooms:Object.keys(LR.Pl.rooms)})");print(L,flush=True)
  chk('a level 5 Station with its concourse sign and the fighter racks',L['lvl']==5 and ['Clue Station',''] in L['signs'] and ['Fighter racks',''] in L['signs'],L)
  await G("(()=>{SGW.on=false;return 1})()");b=await GJ(AUDIT);print('without the fix:',b,flush=True)
  await G("(()=>{SGW.on=true;return 1})()");a=await GJ(AUDIT);print('with the fix:',a,flush=True)
  chk('without the fix signs show through walls and floors',b['bleed']>200,b['by'])
  chk('no sign shows through a wall, ceiling or floor, from any room',a['bleed']==0 and a['hid']>200 and len(a['rooms'])>=10,[a['bleed'],a['ex']])
  # (a board seen nearly edge on is a few pixels wide and faint with or without the walls: those looks count alike in both runs)
  chk('every sign in clear sight is drawn as before',a['lost']==b['lost'] and a['lost']<a['seen']*.05 and a['seen']>200,[a['lost'],b['lost'],a['seen']])
  # another pilot's name: behind the wall it is not written, in the same room it is
  r=await GJ("""(()=>{const H=LR,sv=[H.x,H.y,H.z,H.room,H.guests],t=H.Pl.rooms.tavern,cz=H.Pl.rooms.conc,got=[],o=octx.fillText;H.x=(t.x0+t.x1)/2;H.z=t.z1-3;H.y=0;H.room='tavern';
    octx.fillText=function(s){got.push(s);return o.apply(this,arguments)};const f=(x,y,z)=>{got.length=0;H.guests=[{name:'Zed',_x:x,_y:y,_z:z}];H.yaw=Math.atan2(x-H.x,z-H.z);H.pitch=0;updateCamera(0);iwOverlay(H,{title:()=>'',status:()=>'',hud:()=>{}});return got.includes('Zed')};
    const r={same:f(H.x+1,0,H.z-5),wall:f(8,0,H.z-5),kept:H.guests.length};delete octx.fillText;[H.x,H.y,H.z,H.room,H.guests]=sv;return JSON.stringify(r)})()""")
  chk("another pilot's name shows in the room, not through its wall",r=={'same':True,'wall':False,'kept':1},r)
  chk('no drawing errors on foot',await G("LR_ERR.n")==0)
  if OUT:
    for nm,room,sign in(('tavern','tavern','Clue Station'),('cc','cc','Fighter racks')):
      for on in(0,1):
        await G("""(()=>{const H=LR,Pl=H.Pl,z=Pl.zones.find(z=>z.room==='%s'),s=Pl.signs.find(s=>s.t==='%s');SGW.on=!!%d;H.x=(z[0]+z[1])/2;H.z=z[2]+(z[3]-z[2])*%s;H.y=z.y||0;H.room='%s';const e=lrEye(H,{});H.yaw=Math.atan2(s.x-e.x,s.z-e.z);H.pitch=Math.atan2(s.y-e.y,Math.hypot(s.x-e.x,s.z-e.z));return 1})()"""%(room,sign,on,.6 if nm=='tavern' else .3,room));await K.wait(2500)
        await K.C.screenshot(path=os.path.join(OUT,'%s_%s.png'%(nm,'after' if on else 'before')),timeout=60000)
pkit_run(body)
