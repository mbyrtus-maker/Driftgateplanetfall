# The seam cutter on your own screen (1713_seamcutter.js), a quick look without the galaxy server: the persistent copy started on
# its own, a Varkesh wreck boarded on foot, the guards cleared. T draws the cutter, the right mouse scans a door from several
# metres, the seams show, and holding fire with the sight on them cuts the door open. (For screenshots use persist_seamcutter.py
# with DG_OUT: a walk started on its own here is not drawn from the walker's eye under the test browser.)
#   python3 tools/tests/persist_seamcutter_view.py     (build test/index.html first; DG_OUT=<folder> keeps screenshots)
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
OUT=os.environ.get('DG_OUT')
MK="""(()=>{const P=S.player;if(P.docked)undock();const p=W.player;p.vx=p.vy=p.vz=0;const s=S.sectors[W.sid],o={};
 for(const[k,n]of[['fe',200],['xc',60],['plate',20]])inv.add(o,k,n);
 const pts=wreckPts(o,false);for(const q of pts)Object.assign(q,{id:S.nextId++,wpt:1,x:p.x+100,y:p.y,z:p.z,heat:0,last:oreTotal(q),h0:oreTotal(q)});
 const w={id:S.nextId++,cls:'destroyer',mf:'varkesh',side:'varkesh',name:'Ironclad',x:p.x+100,y:p.y,z:p.z,q:q0(),R:60,born:S.T,until:S.T+9999,pts};s.wrecks=s.wrecks||[];s.wrecks.push(w);
 const t=wkNearWreck();if(!t)return JSON.stringify({near:0});const ok=wkWreckEnter(t);return JSON.stringify({ok:!!ok,in:!!LR})})()"""
# the shut door with the most room in front of it: stand back from it and look at it
SET="""(()=>{const H=LR,B=H.bd;for(const f of B.foes){f.dead=true;f.hp=0}const s=H.st.find(x=>x.gate&&H.gates[x.gate]&&!H.gates[x.gate].open&&bdGK(H,x.gate)!=='bulk');if(!s)return JSON.stringify(null);
 const D=H.Pl.doors.find(d=>d.gate===s.gate),ns=D.ax==='n'||D.ax==='s',sd=ns?Math.sign(s.z-D.z)||1:Math.sign(s.x-D.x)||1;H.x=s.x;H.z=s.z;H.y=s.y||H.y;let k0=0;
 for(let k=1.5;k<=7;k+=.25){const x=ns?D.x:D.x+sd*k,z=ns?D.z+sd*k:D.z;if(!lrFloorAt(H.Pl,x,z,H.y||0)||bdBlocked(H,x,(H.y||0)+1.2,z))break;k0=k}
 H.x=ns?D.x:D.x+sd*k0;H.z=ns?D.z+sd*k0:D.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;
 const e=bdEye(H);H.yaw=Math.atan2(D.x-e[0],D.z-e[2]);H.pitch=Math.atan2((D.y||0)+1.3-e[1],Math.hypot(D.x-e[0],D.z-e[2]));return JSON.stringify({gate:D.gate,k:k0})})()"""
TRACE="""(()=>{const H=LR,B=H.bd;window.__tr=setInterval(()=>{try{const c=B.cut;if(!c||!LR)return;const p=bdCutAt(c,c.d+.1),D=c.D,wx=c.ns?D.x+p[0]:D.x+c.sd*.12,wz=c.ns?D.z+c.sd*.12:D.z+p[0],wy=D.y+p[1],e=bdEye(H),dx=wx-e[0],dy=wy-e[1],dz=wz-e[2];H.yaw=Math.atan2(dx,dz);H.pitch=Math.asin(dy/Math.hypot(dx,dy,dz));B.trig=true}catch(x){}},16);return 1})()"""
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:500] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],**({'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}))
    pg=await b.new_page(viewport={'width':1200,'height':800});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=180000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=60000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{htLock=function(){};return 1})()")
    r=json.loads(await ev(MK));chk('in a wreck on foot',r.get('in'),r);await pg.wait_for_timeout(1500)
    d=json.loads(await ev(SET));chk('a shut door with room in front of it',d and d['k']>=3,d)
    if not d:return
    await pg.wait_for_timeout(800)
    if OUT:await pg.screenshot(path=os.path.join(OUT,'v0_gun.png'))
    await ev("(()=>{LR.site.def.onKey(LR,'KeyT');return 1})()");await pg.wait_for_timeout(150)
    if OUT:await pg.screenshot(path=os.path.join(OUT,'v1_swap.png'))
    await pg.wait_for_timeout(900)
    if OUT:await pg.screenshot(path=os.path.join(OUT,'v2_cutter.png'))
    chk('T: the cutter is out',await ev("!!LR.bd.sc"))
    await ev("(()=>{LR.site.def.onMouse(LR,2,1);return 1})()");await pg.wait_for_timeout(450)
    if OUT:await pg.screenshot(path=os.path.join(OUT,'v3_scanning.png'))
    for _ in range(30):
      await pg.wait_for_timeout(500)
      if await ev("!!LR.bd.cut"):break
    c=json.loads(await ev("JSON.stringify(LR.bd.cut&&{id:LR.bd.cut.id,len:LR.bd.cut.len})"));chk('the scan marks the door\'s seams',c and c['id']==d['gate'],[c,await ev("(()=>{const H=LR,D=H.Pl.doors.find(d=>d.gate==='"+d['gate']+"');return JSON.stringify({msg:H.bd.msg,x:H.x,z:H.z,y:H.y,yaw:H.yaw,pitch:H.pitch,D:{x:D.x,y:D.y,z:D.z,w:D.w,ax:D.ax},open:H.gates[D.gate].open,mode:H.mode})})()")])
    if OUT:await pg.screenshot(path=os.path.join(OUT,'v4_seams.png'))
    await ev(TRACE);await pg.wait_for_timeout(2500)
    if OUT:await pg.screenshot(path=os.path.join(OUT,'v5_cutting.png'))
    for _ in range(40):
      await pg.wait_for_timeout(1000)
      if await ev(f"!!LR.gates['{d['gate']}'].open"):break
    await ev("(()=>{clearInterval(window.__tr);LR.bd.trig=false;return 1})()")
    chk('holding fire on the seams from where you stand cuts the door open',await ev(f"!!LR.gates['{d['gate']}'].open"))
    chk('no page errors',not errs,errs[:4])
    await b.close()
asyncio.run(main())
print('FAILED: '+', '.join(fails) if fails else 'all ok')
