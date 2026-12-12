# Unknown signals and what they open into lie inside the space edge, so a ship can fly up to them (Matt, 12 Dec 2026:
# "it kept shoving me back"). Persistent test copy: python3 tools/tests/anomedge.py [test/index.html]
import asyncio,os,sys
from playwright.async_api import async_playwright
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
G='file://'+os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(ROOT,'test','index.html'))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(G+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c);fails=[]
    def chk(n,ok,i=''):
      print(('ok   ' if ok else 'FAIL ')+n,i);ok or fails.append(n)
    edge=await ev("3300*SPACE");print('edge',edge)
    far=await ev("(()=>{let m=0,n=0;for(const sid of anomSects())for(let i=0;i<40;i++){const p=anomPos(sid);m=Math.max(m,hyp(p.x,p.y,p.z));n++}return Math.round(m)})()")
    chk('new signals inside the edge',far<edge-450,'farthest %s m'%far)
    await ev("devCvMe('ostrova',['weapons','intel','payload'])")
    v=await ev("anomSects()[0]")
    await ev(f"(()=>{{undock();exitSector();S.player.sector='{v}';enterSector('{v}');S.anoms={{}};anomSpawn('{v}');return 1}})()");await pg.wait_for_timeout(800)
    # an old signal past the edge (as saved galaxies hold): the host brings it in, and the autopilot reaches it
    await ev(f"(()=>{{const A=anomsIn('{v}')[0];const k={edge}*1.06/hyp(A.x,A.y,A.z);A.x*=k;A.y*=k;A.z*=k;A.kind='hulk';anomTick();return 1}})()")
    r=await ev("(()=>{const A=anomsIn(W.sid)[0];return Math.round(hyp(A.x,A.y,A.z))})()")
    chk('old signal moved inside',r<edge-450,'%s m'%r)
    async def fly(T,label,within,secs=90):
      await ev(f"(()=>{{const T={T},p=W.player,d=hyp(T.x,T.y,T.z)||1;p.x=T.x-T.x/d*1800;p.y=T.y-T.y/d*1800;p.z=T.z-T.z/d*1800;p.vx=p.vy=p.vz=0;return 1}})()")
      best=1e9
      for i in range(secs):
        d=await ev(f"(()=>{{const T={T};if(!T)return -1;const p=W.player;W.tgt={{kind:'{label}',ref:T}};if(!apOn)toggleAutopilot();return Math.round(d3(T,p))}})()")
        if d<0:break
        best=min(best,d)
        if d<within:break
        await pg.wait_for_timeout(1000)
      return best
    await ev("S.drift=S.drift||rawZ();S.drift.fe=(S.drift.fe||0)+600;S.drift.cu=(S.drift.cu||0)+300;1")
    best=await fly("anomsIn(W.sid)[0]",'anom',250)
    chk('autopilot closes on the signal',best<250,'closest %s m'%best)
    await ev("(()=>{const A=anomsIn(W.sid)[0];if(A)anomOpen(W.sid,A,pkey(),W.player);return 1})()")
    w=await ev("(()=>{const w=(S.sectors[W.sid].wrecks||[]).find(x=>x.pts&&x.pts.some(p=>p.wpt));return w?Math.round(hyp(w.x,w.y,w.z))+' R'+Math.round(w.R):'none'})()")
    print('hulk',w)
    if w!='none':
      best=await fly("(S.sectors[W.sid].wrecks||[]).find(x=>x.pts&&x.pts.some(p=>p.wpt)).pts.find(p=>p.wpt)",'wpt',120)
      chk('autopilot closes on the hulk',best<120,'closest %s m'%best)
    # a derelict cache left past the edge is brought in too
    c=await ev(f"(()=>{{const s=S.sectors[W.sid];const c={{id:S.nextId++,x:Math.round({edge}*1.05),y:0,z:0,inv:{{}},until:S.T+600,derelict:1}};s.crates.push(c);anomTick();return Math.round(hyp(c.x,c.y,c.z))}})()")
    chk('old cache moved inside',c<edge-450,'%s m'%c)
    chk('no page errors',not errs,errs[:3])
    await b.close()
    print('FAILED' if fails else 'PASS',fails);sys.exit(1 if fails else 0)
asyncio.run(main())
