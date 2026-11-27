# ruins, wrecks and relics: seeding (ledger exact), finding by a Scout, digging with a mining laser (Light vs Heavy), the core cut,
# the hold check, relic variants fitted, blueprints built into Patterns, the Vault clue chain, the deep band, AI digs and guard jobs
import asyncio,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
OUT=os.environ.get('DG_OUT','/tmp')
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(!(Math.abs(l.tot[e]-S.ledger0.tot[e])<1e-6))b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
GO="""((sid,cls)=>{const P=S.player;if(P.docked)undock();exitSector();P.sector=sid;P.docked=null;enterSector(sid);if(cls&&P.cls!==cls){devHull(cls);W.player.cls=P.cls}const e=W.player;pfToSurf(e);return P.cls})"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1200,'height':760});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    print('sites',await ev("""(()=>{const L=ruL(),n={};for(const s of L){const k=(s.sid?(pfGas(s.sid)?'gas':'solid'):'pool')+':'+s.sz;n[k]=(n[k]||0)+1}const rel=L.filter(s=>Object.keys(s.loot).some(k=>k.startsWith('v_'))).length,bp=L.filter(s=>Object.keys(s.loot).some(k=>k.startsWith('bp'))).length;return JSON.stringify(n)+' with relic '+rel+' with blueprint '+bp+' relic mass '+mass('v_rshrike')+' pattern '+mass('v_prshrike')})()"""))
    print('ledger',await ev(LED))
    s=await ev("""(()=>{const s=ruL().find(s=>s.sid==='hp'&&s.sz==='S');return s.id})()""")
    print('go scout',await ev(GO+"('hp','scout')"))
    print('find',await ev(f"""(()=>{{const s=ruById({s}),e=W.player;e.x=s.x+800;e.z=s.z;e.y=PF.Y+pfH('hp',e.x,e.z)+150;e.vx=e.vy=e.vz=0;ruFindTick();return 'found '+!!s.found[pkeyOf(S.player)]}})()"""))
    print('go miner',await ev(GO+"('hp','skiff')"))
    await ev("(()=>{const P=S.player;devLedger(()=>{P.fit={cls:P.cls,d:null,w:['mlaser','charge'],u:['land'],g:[1,1],ug:[1],wi:[null,null],ui:[null]}});P.mtool='mlaser';return 1})()")
    print('fit',await ev("mtools(S.player).join(',')+' tool '+mtoolOf(S.player)"))
    # aim at the site and hold F
    dig=f"""(n,dt,hit)=>{{const s=ruById({s}),e=W.player,q=ruPos(s);e.x=q.x+220;e.z=q.z;e.y=q.y+120;e.vx=e.vy=e.vz=0;faceInstant(e,q.x-e.x,q.y+15-e.y,q.z-e.z);keys.KeyF=true;for(let i=0;i<n;i++){{W.t+=dt;e.energy=e.st.eCap;if(hit&&i===hit)e.hull-=5;blPilotUpdate(e,S.player,e.st,S.sectors[W.sid],dt)}}keys.KeyF=false;return Math.round(s.dig*100)+'% core '+s.core+' spent '+s.spent}}"""
    print('dig 2 min light',await ev(f"({dig})(1200,.1,0)"))
    print('dig more',await ev(f"({dig})(3000,.1,0)"))
    print('hold',await ev("JSON.stringify(Object.fromEntries(Object.entries(S.player.cargo).filter(x=>x[1]>0)))"))
    print('ledger',await ev(LED))
    await ev("(()=>{keys.KeyF=false;return 1})()")
    # core crack on a Large site with a relic: force the relic in the loot
    L=await ev("""(()=>{const s=ruL().find(s=>s.sid==='hp'&&s.sz==='L')||ruL().find(s=>s.sid&&pfSolid(s.sid)&&s.sz==='L');return s?s.id+':'+s.sid:''})()""")
    print('large',L)
    if L:
      lid,lsid=L.split(':')
      print(' go',await ev(GO+f"('{lsid}','dredger')"))
      await ev(f"""(()=>{{const s=ruById({lid});s.found[pkeyOf(S.player)]=1;devLedger(()=>{{s.loot['v_rwake']=1}});const P=S.player;devLedger(()=>{{P.cargo={{}};P.fit={{cls:P.cls,d:null,w:['mlaser','charge','charge'],u:['land'],g:[1,1,1],ug:[1],wi:[null,null,null],ui:[null]}}}});P.mtool='mlaser';return 1}})()""")
      dig2=dig.replace(f"ruById({s})",f"ruById({lid})")
      print(' dig to core',await ev(f"({dig2})(3900,.1,0)"))
      print(' hit in core',await ev(f"({dig2})(2000,.1,5)"))
      print(' hold',await ev("JSON.stringify(Object.fromEntries(Object.entries(S.player.cargo).filter(x=>x[1]>0)))"))
      print(' ledger',await ev(LED))
    # relic fitted and a pattern built from a blueprint at a station of ours
    print('relic fit',await ev("""(()=>{const P=S.player;devLedger(()=>{inv.add(P.cargo,'v_raegis',1)});const has=(VAR_BY_SLOT.shield||[]).includes('raegis');const c0=P.docked;return 'listed '+has+' mass '+mass('v_raegis')})()"""))
    print('vault chain',await ev("""(()=>{const P=S.player,V=ruVault();devLedger(()=>{inv.add(P.cargo,'alog',1)});P.credits+=0;const s0=P.sector,d0=P.docked;const fp=FREEPORTS[0].sid;P.sector=fp;P.docked='station';const r=ruDecode(P);P.sector=s0;P.docked=d0;return r+' | vault on '+PLANETS[V.sid].name})()"""))
    vs=await ev("ruVault().sid")
    print(' go',await ev(GO+f"('{vs}','scout')"))
    print(' echoes',await ev("""(()=>{const P=S.player,E=P.vclue&&P.vclue.pts[W.sid];if(!E)return 'no echoes here';const e=W.player;for(let i=0;i<3;i++){const q=E.L[E.i];e.x=q.x;e.z=q.z;e.y=PF.Y+pfH(W.sid,q.x,q.z)+100;ruEchoTick()}const V=ruVault();return 'vault found '+!!V.found[pkeyOf(P)]+' hidden '+V.hidden})()"""))
    await ev("""(()=>{const V=ruVault(),e=W.player,q=ruPos(V);e.x=q.x+500;e.z=q.z+300;e.y=q.y+220;faceInstant(e,q.x-e.x,q.y-e.y,q.z-e.z);return 1})()""")
    await pg.wait_for_timeout(2500);await pg.screenshot(path=f'{OUT}/ru_vault.png')
    print('ai dig',await ev("""(()=>{S.ruAiT={};ruAiTick();const s=ruL().find(s=>s.ai);const j=pjxL().find(j=>j.kind==='guard');return (s?ruName(s)+' by '+s.ai.f:'none')+' job '+(j?j.title:'none')})()"""))
    print('ledger',await ev(LED))
    print('errors',errs[:3]);await b.close()
asyncio.run(main())
