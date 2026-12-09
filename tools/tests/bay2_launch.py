# Driftgate Planetfall: bays on station hangar works and planetary gates (2 Dec 2026). A headless check in the built game:
#  1. a depot's hangar fighters appear inside the outermost hall's bay mouth, heading out along its way out, and a
#     returning fighter is taken in from in front of the mouth, within 70 m of it, with a drawing of it flying into the bay;
#  2. a gate station's three defence fighters each appear in a bay of their own that faces the pilot, and fly out;
#  3. the Brood gate's swarm of five does the same from the hive masses' membranes.
# Usage: flock /tmp/dgplanetfall-browser.lock python3 tools/tests/bay2_launch.py [index.html]
import asyncio,json,os,sys
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__))
GAME='file://'+os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,'..','..','index.html'))
SETUP=r"""(()=>{const P=S.player;if(P.docked)undock();window.__L=[];window.__R=[];
 window.__rel=function(E,i,e){const w=bayWorld(E,i,{q:q0()}),x=e.x-w.x,y=e.y-w.y,z=e.z-w.z,f=x*w.nx+y*w.ny+z*w.nz,sp=Math.hypot(e.vx,e.vy,e.vz)||1;return{i,cls:e.cls,f:+f.toFixed(1),lat:+Math.hypot(x-w.nx*f,y-w.ny*f,z-w.nz*f).toFixed(1),w:+w.b.w.toFixed(1),out:+((e.vx*w.nx+e.vy*w.ny+e.vz*w.nz)/sp).toFixed(2),sp:+sp.toFixed(0)}};
 {const o=hgLive;hgLive=function(dt){const n0=W.ents.length,r=o.apply(this,arguments);for(let k=n0;k<W.ents.length;k++){const e=W.ents[k];if(e.hgSid)__L.push(__rel(hgWorks(),0,e))}return r}}
 {const o=despawn;despawn=function(e){try{if(e&&e.hgSid&&e.role==='hgret'){const r=__rel(hgWorks(),0,e);r.d=+Math.hypot(r.f,r.lat).toFixed(1);r.fx0=(W.bayFx||[]).length;__R.push(r)}}catch(x){}const r=o.apply(this,arguments);try{if(__R.length&&__R[__R.length-1].fx===undefined)__R[__R.length-1].fx=(W.bayFx||[]).filter(g=>g.E&&g.E.type==='works').length}catch(x){}return r}}
 window.__go=function(sid){exitSector();W=null;P.sector=sid;enterSector(sid);return 1};
 const wu=worldUpdate;worldUpdate=function(dt){const p=W.player;if(p){p.hull=p.st.hull;p.alive=true;if(window.__pp){p.x=__pp.x;p.y=__pp.y;p.z=__pp.z;p.vx=p.vy=p.vz=0}}return wu.apply(this,arguments)};
 return 1})()"""
async def main():
  fails=[]
  def ck(ok,what):
    print(('  ok   ' if ok else '  FAIL ')+what,flush=True)
    if not ok:fails.append(what)
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':960,'height':600});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(3500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev(SETUP)
    print('1. hangar works',flush=True)
    sid=await ev("Object.keys(S.stations).find(k=>S.stations[k].kind==='depot'&&S.stations[k].owner==='halcyon')")
    r=json.loads(await ev(f"""(()=>{{const R=S.stations['{sid}'];devOf(R).hangar=2;R.hg=[];for(const c of['interceptor','striker','interceptor'])R.hg.push({{cls:c,tier:1,load:loadout('patrol',1,c)}});__go('{sid}');worksSync();const SE=W.stationEnt,w=hgWorks(),p=W.player;window.__pp={{x:SE.x,y:SE.y+2500,z:SE.z}};
      for(const e of W.ents)if(e.type==='ship'&&e!==p)e.alive=false;W.ents=W.ents.filter(e=>e===p||e.type!=='ship');const D=bayDescs(w);
      const h=makeNPC('patrol','brood','striker',1,{{}},'stock:brood');h.x=SE.x+900;h.y=SE.y+900;h.z=SE.z;W.ents.push(h);window.__H=h;return JSON.stringify({{halls:w.parts.length,bays:D.map(b=>b.flank?'flank':'end'),sty:D[0].sty,hall0:D[0].hall}})}})()"""));print('  ',r,flush=True)
    ck(r['bays']==['end','flank','flank'] and r['hall0']==1 and r['sty']=='halcyon','two halls: the outer hall has the end bay (the launch bay), the inner hall a bay on each flank')
    for _ in range(40):
      await pg.wait_for_timeout(500)
      if len(json.loads(await ev("JSON.stringify(__L)")))>=2:break
    L=json.loads(await ev("JSON.stringify(__L)"));print('  ',L,flush=True)
    ck(len(L)>=2,'the hangar scrambled fighters at a hostile')
    ck(all(x['f']<=1 and x['f']>-30 and x['lat']<1 and x['out']>.98 and x['sp']==90 for x in L),'each appears inside the launch bay mouth, on its axis, heading out at 90 m/s')
    await ev("(()=>{__H.alive=false;W.ents=W.ents.filter(e=>e!==__H);for(const e of W.ents)if(e.hgSid&&e.ai)e.ai.tgt=null;W.hgCalm=19;return 1})()")
    for _ in range(120):
      await pg.wait_for_timeout(500)
      R=json.loads(await ev("JSON.stringify(__R)"))
      if len(R)>=len(L) or await ev("W.ents.filter(e=>e.hgSid&&e.alive).length")==0:break
    R=json.loads(await ev("JSON.stringify(__R)"));print('  ',R,flush=True)
    print('  ',await ev("JSON.stringify({t:W.t,calm:W.hgCalm,f:W.ents.filter(e=>e.hgSid).map(e=>({role:e.role,alive:e.alive,tgt:!!(e.ai.tgt&&e.ai.tgt.alive),r:__rel(hgWorks(),0,e)}))})"),flush=True)
    ck(len(R)>=1,'the fighters came back to the hangar')
    ck(all(x['f']>0 and x['d']<70 and x['fx']>=1 for x in R),'each is taken in from in front of the mouth, within 70 m, and drawn flying into the bay')
    print('2. gate station',flush=True)
    r=json.loads(await ev("""(()=>{const sid=Object.keys(PLANETS).find(k=>{const g=pfGeo(k);return g&&g.ring&&FAC_IDS.includes(sectorOwner(k))});__go(sid);const g=pfGeo(sid),p=W.player,E=bay2Gate();window.__pp={x:E.x-g.n.x*1500+200,y:E.y-g.n.y*1500+100,z:E.z-g.n.z*1500};p.x=__pp.x;p.y=__pp.y;p.z=__pp.z;
      for(const e of W.ents)if(e.type==='ship'&&e!==p)e.alive=false;W.ents=W.ents.filter(e=>e===p||e.type!=='ship');const fx0=W.fx.length;pfGateLaunch(E.fac);const N=W.ents.filter(e=>e.pfGate);window.__N=N;
      return JSON.stringify({sid,fac:E.fac,bays:bayDescs(E).length,flash:W.fx.filter(f=>f.flash).length,ships:N.map(e=>__rel(E,bayNearest(E,e),e)),toP:N.map(e=>{const w=bayWorld(E,bayNearest(E,e),{q:q0()});return+((p.x-w.x)*w.nx+(p.y-w.y)*w.ny+(p.z-w.z)*w.nz).toFixed(0)})})})()"""));print('  ',r,flush=True)
    Sx=r['ships']
    ck(r['bays']==12 and len(Sx)==3,'twelve bays; three defence fighters launched')
    ck(len(set(x['i'] for x in Sx))==3 and all(x['lat']<1 and x['f']<=1 and x['f']>-30 and x['out']>.98 and x['sp']==120 for x in Sx) and all(t>0 for t in r['toP']),'each in a bay of its own that faces the pilot, inside the mouth, heading out at 120 m/s')
    ck(r['flash']==0,'no jump flash in open space')
    await pg.wait_for_timeout(1500)
    a=json.loads(await ev("JSON.stringify(__N.map(e=>({alive:e.alive,f:__rel(bay2Gate(),bayNearest(bay2Gate(),e),e).f})))"));print('  ',a,flush=True)
    ck(all(x['alive'] and x['f']>20 for x in a),'a moment later they are out of the bays and alive')
    print('3. Brood gate',flush=True)
    r=json.loads(await ev("""(()=>{pfBroodGrow=function(){return 1};pfBroodGate=function(){return true};const p=W.player,E=bay2Gate();for(const e of W.ents)if(e.type==='ship'&&e!==p)e.alive=false;W.ents=W.ents.filter(e=>e===p||e.type!=='ship');p._brSw=0;
      const n=pfBroodSwarm(p,false),N=W.ents.filter(e=>e.pfGate);window.__N=N;return JSON.stringify({n,fac:E.fac,brood:E.brood,bays:bayDescs(E).length,sty:bayDescs(E)[0].sty,ships:N.map(e=>__rel(E,bayNearest(E,e),e))})})()"""));print('  ',r,flush=True)
    Sx=r['ships']
    ck(r['bays']==9 and r['sty']=='brood' and r['n']==5 and len(Sx)==5,'nine membranes; a swarm of five')
    ck(len(set(x['i'] for x in Sx))==5 and all(x['lat']<1 and x['f']<=1 and x['out']>.98 and x['sp']==120 for x in Sx),'each out of a membrane of its own, heading out at 120 m/s')
    await pg.wait_for_timeout(1500)
    a=json.loads(await ev("JSON.stringify(__N.map(e=>({alive:e.alive,f:__rel(bay2Gate(),bayNearest(bay2Gate(),e),e).f})))"));print('  ',a,flush=True)
    ck(all(x['alive'] and x['f']>20 for x in a),'a moment later they are out and alive')
    print('errors:',errs[:5],'frame errors:',await ev("JSON.stringify(window.__dgErr||[])"),flush=True);await b.close()
  print('PASS' if not fails else 'FAILED: '+'; '.join(fails));sys.exit(1 if fails else 0)
asyncio.run(main())
