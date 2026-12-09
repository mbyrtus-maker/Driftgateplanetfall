# Colony art: each stage on a rock world, and colonies on ice, jungle, ocean and gas-giant worlds, by day and at night, from
# the air, from mid height and from between the towers; landing and take-off frames; tower collision.
# Screenshots to /tmp/coart_*.png (DG_OUT). Run under flock /tmp/dgplanetfall-browser.lock. Arguments filter the shots by name
# (e.g. `rock_s3 ocean`); DG_OWNER=<halcyon|varkesh|ostrova|neutral|pirate|player> builds the colony as that owner's; `land` runs the landing, take-off and collision part. DG_HUD=1 keeps the HUD in the pictures.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT','/tmp')
HUD=os.environ.get('DG_HUD')=='1'
GO="""((sid)=>{const P=S.player;if(P.docked)undock();exitSector();P.sector=sid;P.docked=null;enterSector(sid);pfToSurf(W.player);return sid})"""
# the camera is taken over (window._CAM) so a shot never depends on the chase camera; the ship is parked high above it
HOOK="""(()=>{if(window._coHook)return 1;window._coHook=1;const o=updateCamera;updateCamera=function(dt){const r=o.apply(this,arguments);const C=window._CAM;if(C){cam.x=C.x;cam.y=C.y;cam.z=C.z;qLook(C.lx-C.x,C.ly-C.y,C.lz-C.z,0,1,0,cam.q);qRot(cam.q,1,0,0,cX);qRot(cam.q,0,1,0,cY);qRot(cam.q,0,0,1,cZ)}return r};return 1})()"""
# set a colony's stage, time a full rebuild, place the camera: A.cam=[dx,dz,agl] and A.look=[dx,dz,agl] are relative to the
# colony's centre (or to its pad when A.pad), heights above the highest ground near that spot; A.night picks the darkest hour
SHOT="""((A)=>{let c=coOf(A.sid);if(!c)c=coMake('halcyon',A.sid,2,0,{});c.stage=A.stage;c.pop=[3,12,40,120][A.stage];if(A.owner)c.owner=A.owner;
  if(window._dT){S.T-=window._dT;window._dT=0}
  if(A.night){let best=0,bk=9;for(let d=0;d<PF.DAY;d+=40){S.T+=d;const k=pfDay(A.sid).y;S.T-=d;if(k<bk){bk=k;best=d}}S.T+=best;window._dT=best}
  else{let best=0,bk=-9;for(let d=0;d<PF.DAY;d+=40){S.T+=d;const D=pfDay(A.sid),k=D.y>.75?1-Math.abs(D.y-.8):D.y-1;S.T-=d;if(k>bk){bk=k;best=d}}S.T+=best;window._dT=best}
  delete CO_L[c.id];delete CO_K[c.id];const t0=performance.now();coUrbSync(W.sid);const M=coBuild(c);const ms=performance.now()-t0;
  let o=A.pad?coPadSpot(c):{x:c.x,z:c.z};const gas=pfGas(A.sid),gy=(x,z)=>{if(gas)return coDeck(A.sid,x,z);let g=-1e9;for(const[u,v]of[[0,0],[60,0],[-60,0],[0,60],[0,-60]])g=Math.max(g,coGround(A.sid,x+u,z+v));return g};
  // a district camera: centred on the middle lot of that district (A.zone)
  if(A.zone){const Z=CO_L[c.id].B.filter(b=>b.zn===A.zone&&!b.skip&&(!A.wet||b.wet));if(Z.length)o=Z[Math.floor(Z.length*(A.pick||.5))]}
  let cx=clamp(o.x+A.cam[0],-PF.EDGE+300,PF.EDGE-300),cz=clamp(o.z+A.cam[1],-PF.EDGE+300,PF.EDGE-300);const lx=o.x+A.look[0],lz=o.z+A.look[1],L=CO_L[c.id];
  // a street-level camera: the spot within 500 m with the most room between the buildings at its height
  if(A.street){let best=null;for(let u=-500;u<=500;u+=25)for(let v=-500;v<=500;v+=25){const x=cx+u,z=cz+v,yy=gy(x,z)+A.cam[2];let m=300;for(let gx=-1;gx<=1;gx++)for(let gz=-1;gz<=1;gz++)for(const b of L.grid.get((Math.floor(x/200)+gx)+','+(Math.floor(z/200)+gz))||[]){if(yy<b.y0-20||yy>b.y1+20)continue;m=Math.min(m,Math.max(b.x0-x,x-b.x1,b.z0-z,z-b.z1))}
      const sc=Math.min(m,80)-Math.hypot(u,v)*.02;if(!best||sc>best.sc)best={sc,x,z}}cx=best.x;cz=best.z}
  // an avenue camera: over avenue A.ave[0], A.ave[1] m out from the centre, A.ave[2] m above its deck, looking in along it
  if(A.ave){const K=coCfg(c),an=K.rad[A.ave[0]%K.rad.length];cx=c.x+Math.cos(an)*A.ave[1];cz=c.z+Math.sin(an)*A.ave[1];A.cam[2]=26+A.ave[2]}
  let cy=PF.Y+gy(cx,cz)+A.cam[2];
  // never start inside a building: lift the camera over any collision box it sits in
  const a=L.grid.get(Math.floor(cx/200)+','+Math.floor(cz/200))||[];let moved=0;for(const b of a)if(cx>b.x0-12&&cx<b.x1+12&&cz>b.z0-12&&cz<b.z1+12&&cy-PF.Y>b.y0&&cy-PF.Y<b.y1+15){cy=PF.Y+b.y1+25;moved=1}
  window._CAM={x:cx,y:cy,z:cz,lx,ly:PF.Y+gy(lx,lz)+A.look[2],lz};
  clearInterval(window._PI);window._PI=setInterval(()=>{const e=W.player,C=window._CAM;if(!e||!C)return;e.x=C.x;e.y=C.y+900;e.z=C.z;e.vx=e.vy=e.vz=0;e.pfSpd=0;e.hull=e.st.hull;e.landed=null},16);
  let sn=0,qn=0;for(const h of M.ch){sn+=h.sn;qn+=h.qn}
  return JSON.stringify({name:c.name,stage:coStage(c),verts:M.n,walls:sn,lights:qn,tiles:M.ch.length,lots:L.B.length,ms:Math.round(ms),night:pfNight(W.sid),clock:pfClock(W.sid),moved})})"""
HIDE="""(()=>{const cv=G.canvas;for(const e of document.body.querySelectorAll('*')){if(e!==cv&&!e.contains(cv))e.style.visibility='hidden'}return 1})()"""
AIR={0:([1900,1900,900],[0,0,60]),1:([3400,3400,1700],[0,0,100]),2:([4800,4800,2600],[0,0,200]),3:([5600,5600,3400],[0,0,200])}
def shots():
  L=[]
  def add(name,sid,stage,cam,look,night=False,pad=False,street=False,ave=None,zone=None,wet=False,pick=.5):L.append(dict(name=name,sid=sid,stage=stage,cam=cam,look=look,night=night,pad=pad,street=street,ave=ave,zone=zone,wet=wet,pick=pick))
  for st in range(4):add(f'rock_s{st}','hp',st,*AIR[st])
  add('rock_s0_low','hp',0,[700,500,160],[0,0,40])
  add('rock_s1_low','hp',1,[1500,900,330],[0,0,90])
  add('rock_s2_mid','hp',2,[2600,1500,650],[0,0,220])
  add('rock_s3_mid','hp',3,[3600,2200,900],[0,0,380])
  add('rock_s3_street','hp',3,[-900,-1150,60],[0,0,420],street=True)
  add('rock_s3_avenue','hp',3,[0,0,0],[0,0,330],ave=[2,1900,75])
  add('rock_s1_avenue','hp',1,[0,0,0],[0,0,90],ave=[1,900,45])
  add('rock_s3_spire','hp',3,[-1700,-1300,600],[0,0,520])
  add('rock_s3_industry','hp',3,[900,700,620],[0,0,20],zone='ind')
  add('rock_s3_homes','hp',3,[800,600,520],[0,0,20],zone='res',pick=.3)
  add('rock_s3_edge','hp',3,[6200,-5200,500],[2500,-2000,60])
  add('rock_s3_port','hp',3,[420,-300,170],[0,0,20],pad=True)
  add('rock_s2_night','hp',2,*AIR[2],night=True)
  add('rock_s3_night','hp',3,*AIR[3],night=True)
  add('rock_s3_night_mid','hp',3,[3600,2200,900],[0,0,380],night=True)
  add('rock_s3_night_avenue','hp',3,[0,0,0],[0,0,330],night=True,ave=[2,1900,75])
  add('ice_s0','hu',0,*AIR[0]);add('ice_s2','hu',2,*AIR[2]);add('ice_s2_mid','hu',2,[2600,1500,650],[0,0,220]);add('ice_s3_night','hu',3,[3600,2200,900],[0,0,380],night=True)
  add('jungle_s1','vb',1,*AIR[1]);add('jungle_s3','vb',3,*AIR[3]);add('jungle_s3_farms','vb',3,[700,500,260],[0,0,10],zone='agri');add('jungle_s3_farms_night','vb',3,[700,500,260],[0,0,10],zone='agri',night=True);add('jungle2_s2_mid','ci',2,[2600,1500,650],[0,0,220])
  add('ocean_s1','os',1,*AIR[1]);add('ocean_s3','os',3,*AIR[3]);add('ocean_s3_mid','os',3,[3600,2200,900],[0,0,380]);add('ocean_s2_night','os',2,[2600,1500,650],[0,0,220],night=True);add('ocean2_s1_low','sh',1,[1500,900,330],[0,0,90]);add('ocean_s3_pens','os',3,[500,400,200],[0,0,5],zone='agri',wet=True)
  add('gas_s0','cv',0,[900,700,260],[0,0,40]);add('gas_s2','cv',2,*AIR[2]);add('gas_s3_mid','cv',3,[3600,2200,900],[0,0,380]);add('gas_s2_night','cv',2,[2600,1500,650],[0,0,220],night=True)
  return L
async def main():
  only=sys.argv[1:]
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    W=lambda s:pg.wait_for_timeout(int(s*1000))
    await ev("(()=>{undock();W.player.hull=W.player.st.hull;return 1})()")
    await ev(HOOK)
    cur=None
    for A in shots():
      name=A['name']
      if only and not any(o in name for o in only):continue
      if cur!=A['sid']:await ev(GO+f"('{A['sid']}')");cur=A['sid']
      A['owner']=os.environ.get('DG_OWNER') or None
      info=await ev(SHOT+'('+json.dumps(A)+')')
      if not HUD:await ev(HIDE)
      await W(2.2);f=f"{OUT}/coart_{name}.png";await pg.screenshot(path=f);print(name,info,f,flush=True)
    await ev("(()=>{clearInterval(window._PI);window._CAM=null;if(window._dT){S.T-=window._dT;window._dT=0}for(const e of document.body.querySelectorAll('*'))e.style.visibility='';return 1})()")
    if not only or 'land' in only:
      # landing and take-off on a Town
      print('land',await ev(GO+"('hp')"),await ev("""(()=>{const c=coOf('hp');c.stage=1;c.pop=12;const q=coPos(c),e=W.player;e.x=q.x+1800;e.y=q.y+500;e.z=q.z+900;faceInstant(e,-1,-.2,-.5);e.vx=-150;e.vy=-20;e.vz=-70;e.pfSpd=170;S.player.stand[c.owner]=20;const ok=tryDock();return JSON.stringify({ok,anim:W.coAnim&&W.coAnim.dur})})()"""))
      await W(1.2);await pg.screenshot(path=OUT+'/coart_land_a.png')
      await W(2.5);await pg.screenshot(path=OUT+'/coart_land_b.png')
      # the approach is 10 s of game time; under a software renderer and a loaded machine that can be a minute or two
      for i in range(150):
        await W(1)
        if await ev("S.player.docked==='col'"):break
      print('  docked',await ev("""(()=>{const c=coOf('hp'),q=coPad(c),p=W.player;return JSON.stringify({docked:S.player.docked,anim:!!W.coAnim,abovePad:Math.round((p.y-q.y)*10)/10,offPad:Math.round(hyp(p.x-q.x,p.z-q.z))})})()"""))
      await W(1.5);await pg.screenshot(path=OUT+'/coart_docked.png')
      await ev("(()=>{undock();return 1})()");await W(1.5);await pg.screenshot(path=OUT+'/coart_takeoff_a.png')
      for i in range(30):
        await W(1)
        if await ev("!W.coAnim"):break
      print('  after takeoff',await ev("JSON.stringify({anim:!!W.coAnim,agl:Math.round(pfAgl(W.player)),spd:Math.round(W.player.pfSpd||0)})"))
      await pg.screenshot(path=OUT+'/coart_takeoff_b.png')
      # fly into a tower
      print('collide',await ev("""(()=>{const c=coOf('hp');c.stage=3;c.pop=120;coBuild(c);const L=CO_L[c.id];let best=null;for(const a of L.grid.values())for(const b of a)if(!best||b.y1>best.y1)best=b;const e=W.player;
        e.x=(best.x0+best.x1)/2;e.z=(best.z0+best.z1)/2;e.y=PF.Y+(best.y0+best.y1)/2;coCollide(e);return JSON.stringify({box:[Math.round(best.x1-best.x0),Math.round(best.y0),Math.round(best.y1),Math.round(best.z1-best.z0)],pushed:[Math.round(e.x-(best.x0+best.x1)/2),Math.round(e.y-PF.Y-(best.y0+best.y1)/2),Math.round(e.z-(best.z0+best.z1)/2)]})})()"""))
      # nothing stands over the pad (collision boxes), and no lot floats: under every built lot the mesh reaches down to
      # the lowest ground inside its footprint or below (read from the vertex buffer as it is uploaded)
      print('checks [verts, boxes, boxes over the pad, floating lots / lots built]',await ev("""(()=>{const out={},bd=G.bufferData;for(const sid of['hp','hu','vb','os','cv'])for(const st of[0,1,2,3]){let c=coOf(sid);if(!c)c=coMake('halcyon',sid,2,0,{});c.stage=st;delete CO_L[c.id];delete CO_K[c.id];
          let arr=null;G.bufferData=function(t,a,u){if(a&&a.length>2e4)arr=a;return bd.apply(this,arguments)};const M=coBuild(c);G.bufferData=bd;const L=CO_L[c.id],s=coPadSpot(c),py=coPad(c).y-PF.Y,w=CO_PAD.w/2;let over=0,fl=0,nb=0,nl=0;const seen=new Set();
          for(const a of L.grid.values())for(const b of a){if(seen.has(b))continue;seen.add(b);nb++;if(b.x1>s.x-w&&b.x0<s.x+w&&b.z1>s.z-w&&b.z0<s.z+w&&b.y1>py+3)over++}
          if(!pfGas(sid)&&arr){const lo=new Map();for(let i=0;i<arr.length;i+=10){const k=Math.floor(arr[i]/20)*4096+Math.floor(arr[i+2]/20),v=lo.get(k);if(v===undefined||arr[i+1]<v)lo.set(k,arr[i+1])}
            for(const b of L.B){if(b.skip)continue;nl++;let m=1e9;for(let gx=Math.floor((b.x-b.w/2-2)/20);gx<=Math.floor((b.x+b.w/2+2)/20);gx++)for(let gz=Math.floor((b.z-b.d/2-2)/20);gz<=Math.floor((b.z+b.d/2+2)/20);gz++){const v=lo.get(gx*4096+gz);if(v!==undefined&&v<m)m=v}
              if(m>coFoot(sid,b.x,b.z,b.w,b.d).mn+.5)fl++}}
          out[sid+st]=[M.n,nb,over,fl+'/'+nl]}return JSON.stringify(out)})()"""))
    print('errors',len(errs));[print(' ',e) for e in errs[:10]]
    await b.close()
asyncio.run(main())
