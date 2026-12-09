# The persistent test copy's Queen pack (9 Dec 2026; tools/queen_pack.py -> src/persist/924_queenmdl.js): b_queen, b_queen_t1..t4
# and b_chrysalis are known to the game's renderer once the main pack has loaded, the main pack's models are unchanged, and
# the Queen and her chrysalis draw in the game's own renderer (screenshots to DG_OUT: queen_ingame_*.png). She is not in
# gameplay yet: the test stands a Brood capital in the sector and has it draw with her mesh (a wrapper in the test only).
#   DG_OUT=/tmp/queen flock /tmp/dgplanetfall-browser.lock python3 tools/tests/queenmdl.py      (loads test/index.html)
import asyncio,json,os
from playwright.async_api import async_playwright
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(ROOT,'test','index.html')))
OUT=os.environ.get('DG_OUT','/tmp/queen');os.makedirs(OUT,exist_ok=True)
CH='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'
NAMES=['b_queen','b_queen_t1','b_queen_t2','b_queen_t3','b_queen_t4','b_chrysalis']
FAILS=[]
def check(n,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+n+(' · '+str(info) if info!='' else ''),flush=True)
  if not ok:FAILS.append(n)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],**({'executable_path':CH} if os.path.exists(CH) else {}));pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await pg.wait_for_function('window.__dg&&__dg.ev("typeof QMDL!==\'undefined\'&&(QMDL.ready||!!QMDL.err)")',timeout=60000)
    r=json.loads(await ev("""(()=>{const N=%s,o={err:QMDL.err,names:QMDL.names,has:N.map(n=>mdlHas(n)),tris:{},sub:{},k:{},main:{}};
      for(const n of N){const g=mdlTris(n,'brood',1,new GB());o.tris[n]=[MDL.i[n].n,MDL.i[n].o%%4,MDL.i[n].o+MDL.i[n].n*20<=MDL.b.byteLength];o.sub[n]=MDL.i[n].sub?Object.keys(MDL.i[n].sub).map(k=>k+':'+MDL.i[n].sub[k].length).join(' '):'';o.k[n]=[MDL.i[n].k,MDL.i[n].s]}
      for(const n of ['b_hive','b_gullet','station','dz_rowel']){const M=MDL.i[n],P=new Int16Array(MDL.b,M.o,M.n*9);let mx=0,s=0;for(let i=0;i<P.length;i++){const a=Math.abs(P[i]);if(a>mx)mx=a;s=(s+P[i]*(i%%97+1))|0}o.main[n]=[M.n,mx,s]}
      o.n=Object.keys(MDL.i).length;return JSON.stringify(o)})()"""%json.dumps(NAMES)))
    check('the Queen pack joined the main pack without an error',not r['err'] and sorted(r['names'])==sorted(NAMES),r['err'] or r['names'])
    check('mdlHas is true for every Queen model',all(r['has']),dict(zip(NAMES,r['has'])))
    check('each model\'s triangles lie inside the joined buffer, on a 4-byte boundary',all(v[1]==0 and v[2] and v[0]>1000 for v in r['tris'].values()),{k:v[0] for k,v in r['tris'].items()})
    check('the Queen carries her organ points (bladder 4, maw 1, pd 12, bay 8, eng 3)',all(r['sub'][n]=='bladder:4 maw:1 pd:12 bay:8 eng:3' for n in NAMES[:5]),r['sub']['b_queen'])
    print('     kinds',r['k'],'· models in MDL.i',r['n'])
    check('the main pack\'s models still read whole (longest side reaches the box)',all(v[1]>=32700 for v in r['main'].values()),r['main'])
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player&&W&&W.player)")',timeout=30000)
    # a Brood capital far from everything, drawn with the Queen's mesh; the player parked beside it, harmless to each other
    print('     stage',await ev("""(()=>{relInit();undock();const g=makeDestroyer('brood',W.sid,{});let e=W.ents.find(x=>x.tok===g);if(!e){inW(W,()=>spawnFrigate(g,false));e=W.ents.find(x=>x.tok===g)}
      window.__q={e,mdl:'b_queen',fac:'brood',R:e.st.radius*1.25,M:{}};const Q=window.__q;e.x=0;e.y=9000;e.z=0;
      const o=shipMesh;shipMesh=function(fac,cls,x){if(x===Q.e){const k=Q.mdl+Q.fac;if(!Q.M[k]){const L=new GB();L.seg([0,0,0],[0,0,0],[0,0,0]);Q.M[k]={hull:mdlMesh(Q.mdl,Q.fac,1),rim:L.upload(true),eng:MDL.i[Q.mdl].e.map(v=>v.slice()),mdl:true}}return Q.M[k]}return o.apply(this,arguments)};
      window.__qpose=(yaw,pitch,dist,mdl,fac)=>{const p=W.player,e=Q.e;Q.mdl=mdl||'b_queen';Q.fac=fac||'brood';e.x=0;e.y=9000;e.z=0;e.vx=e.vy=e.vz=0;qLook(0,0,1,0,1,0,e.q);e.turrets=[];e.shield=0;
        const d=Q.R*dist,cy=Math.cos(pitch),dx=Math.sin(yaw)*cy,dy=Math.sin(pitch),dz=Math.cos(yaw)*cy;p.x=e.x+dx*d;p.y=e.y+dy*d;p.z=e.z+dz*d;p.vx=p.vy=p.vz=0;faceInstant(p,-dx,-dy,-dz);p.hull=p.st.hull;cam.snap=true;return 1};
      return JSON.stringify({radius:e.st.radius,cls:e.cls,ents:W.ents.length})})()"""))
    # a clean picture: the pilot's own ship and the HUD out of the way (the game still draws the scene itself)
    await ev("(()=>{cam.mode='cockpit';cam.snap=true;return 1})()")
    await pg.add_style_tag(content='#app>*:not(#gl){visibility:hidden!important}')
    shots=[('queen_ingame_front',.6,.12,2.5,'b_queen','brood'),('queen_ingame_side',1.55,.05,2.5,'b_queen','brood'),('queen_ingame_rear',2.6,.2,2.5,'b_queen','brood'),('queen_ingame_close',.35,.3,1.5,'b_queen','brood'),
           ('queen_ingame_torn4',.6,.5,1.9,'b_queen_t4','brood'),('queen_ingame_torn2_rear',2.5,.55,2.0,'b_queen_t2','brood'),('queen_ingame_chrysalis',.6,.15,2.5,'b_chrysalis','brood'),('queen_ingame_chrysalis_top',.9,.75,2.3,'b_chrysalis','brood')]
    for name,yaw,pitch,dist,mdl,fac in shots:
      for k in range(8):
        await ev("__qpose(%f,%f,%f,'%s','%s')"%(yaw,pitch,dist,mdl,fac));await pg.wait_for_timeout(120)
      f=os.path.join(OUT,name+'.png');await pg.screenshot(path=f);print('     wrote',f)
    r=json.loads(await ev("JSON.stringify({alive:__q.e.alive,keys:Object.keys(__q.M)})"))
    check('the renderer built and drew a mesh for each model shown',len(r['keys'])==4,r)
    check('no errors',not errs,errs[:4])
    await b.close()
  print('FAILED: '+', '.join(FAILS) if FAILS else 'ALL OK')
asyncio.run(main())
