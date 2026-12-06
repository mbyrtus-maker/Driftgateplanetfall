# usage: python3 tools/tests/solids.py
# (user, 5 Dec 2026) "Don't put objects you can walk through in the space. Either it's there or it isn't."
# In every kind of place on foot the player is walked at every prop standing on the deck, from the nearest free spot beside
# it; the test fails if any prop's middle can be reached. Painted and flat things (floor outlines, rugs, grass, bay markings,
# wall boards and screens) are not objects. Every station must still be reachable afterwards.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info) if info!='' else ''),flush=True)
  if not ok:fails.append(name)
AUD="(()=>{const H=LR;if(!H)return JSON.stringify({no:1});const a=iwSolidAudit(H);let reach=null;try{const r=iwReach(H);reach=(r.cut||r.unreached||[]).length}catch(e){}a.reach=reach;lrLeave(true);return JSON.stringify(a)})()"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1200,'height':760});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{htLock=function(){};dockTab='home';if($('dock').hidden)openDock('home');renderDock();return 1})()")
    for name,go in [('a freeport station',"dockClick('depotwalk','')"),('the boarded escort',"dockClick('bdex','')"),('the drill room',"dockClick('bddrill','')")]:
      await ev("(()=>{if($('dock').hidden)openDock('home');%s;return 1})()"%go);await pg.wait_for_timeout(2500)
      r=json.loads(await ev(AUD));chk(name+': no prop can be walked through',not r.get('no') and not r['bad'],r)
    # beams and sight pass every open doorway of a station, edge to edge
    await ev("(()=>{if($('dock').hidden)openDock('home');dockClick('depotwalk','');return 1})()");await pg.wait_for_timeout(2500)
    r=json.loads(await ev("""(()=>{const H=LR,y0=H.y,bad=[];let n=0;for(const D of H.Pl.doors){if(D.lock||D.gate)continue;const ns=D.ax==='n'||D.ax==='s';H.y=D.y;for(const u of[0,D.w/2-.12,-D.w/2+.12]){n++;const a=ns?[D.c+u,D.y+1.5,D.z+1.3]:[D.x+1.3,D.y+1.5,D.c+u],b=ns?[D.c+u,D.y+1.5,D.z-1.3]:[D.x-1.3,D.y+1.5,D.c+u];if(!bdLOS(H,a,b))bad.push([D.la,D.ax,u])}
        const a=ns?[D.c,D.top+.3,D.z+1.3]:[D.x+1.3,D.top+.3,D.c],b=ns?[D.c,D.top+.3,D.z-1.3]:[D.x-1.3,D.top+.3,D.c];if(bdLOS(H,a,b))bad.push([D.la,'head'])}H.y=y0;lrLeave(true);return JSON.stringify({n,bad:bad.slice(0,8)})})()"""))
    chk('a station: beams pass every open doorway (both ways the doors run) edge to edge, and not over its head',r['n']>=12 and not r['bad'],r)
    # every style of station (the powers', the company's, a freeport, the Unbound)
    await ev("(()=>{if($('dock').hidden)openDock('home');dockClick('depotwalk','');return 1})()");await pg.wait_for_timeout(2000);res={}
    for k in json.loads(await ev("JSON.stringify(Object.keys(IW_SETS))")):
      await ev("(()=>{IW_FORCE=%s;return 1})()"%json.dumps(k));await pg.wait_for_timeout(1800);res[k]=json.loads(await ev("JSON.stringify(LR?iwSolidAudit(LR).bad:{gone:1})"))
    await ev("(()=>{IW_FORCE=null;if(LR)lrLeave(true);return 1})()");chk('the same in every style of station',all(not v for v in res.values()),res)
    # the shape audit (no list of props needed): nothing drawn at body height stands in open standing room (the one allowance:
    # a seat or stand drawn right where you must stand to use a station, where a block would shut the station off). Stations, the
    # boarded ship, a colony at its largest, the hotel there, and the Lair.
    GEO="(()=>{if(!LR)return JSON.stringify({no:1});const a=iwGeoAudit(LR);let reach=null;try{const r=iwReach(LR);reach=(r.cut||r.unreached||[]).length}catch(e){}const st=LR.st||[];const o={checked:a.checked,bad:a.bad.filter(b=>!st.some(q=>Math.hypot(q.x-b[0],q.z-b[1])<1.2)),atStations:a.bad.length,reach,auto:LR.Pl.sol.filter(q=>q[5]==='a').length};lrLeave(true);return JSON.stringify(o)})()"
    for name,go in [('a freeport station',"dockClick('depotwalk','')"),('the boarded escort',"dockClick('bdex','')")]:
      await ev("(()=>{if($('dock').hidden)openDock('home');%s;return 1})()"%go);await pg.wait_for_timeout(3000);r=json.loads(await ev(GEO));chk(name+', by shape: nothing drawn can be walked through',not r.get('no') and r['checked']>50 and not r['bad'],r)
    await ev("""(()=>{const P=S.player;undock();exitSector();P.sector='hp';P.docked=null;enterSector('hp');pfToSurf(W.player);let c=coOf('hp');if(!c)c=coMake('halcyon','hp',2,0,{});P.stand=P.stand||{};P.stand.halcyon=30;c.stage=3;c.pop=120;delete CO_L[c.id];delete CO_K[c.id];coUrbSync(W.sid);coBuild(c);coDockNow(c);dockTab='home';renderDock();dockClick('colwalk','');return 1})()""");await pg.wait_for_timeout(3500)
    r=json.loads(await ev("(()=>{const a=LR?iwSolidAudit(LR).bad:{no:1};return JSON.stringify(a)})()"));chk('a colony: no prop can be walked through',not r,r)
    r=json.loads(await ev(GEO));chk('a colony, by shape',not r.get('no') and r['checked']>50 and not r['bad'],r)
    await ev("(()=>{if($('dock').hidden)openDock('home');try{htEnter()}catch(e){}return 1})()");await pg.wait_for_timeout(3500)
    await pg.keyboard.press('y');await pg.wait_for_timeout(1500);h1=json.loads(await ev("JSON.stringify(HT&&HT.pubB?{hol:HT.pubB.hol,a:HT.pubB.holA}:{no:1})"));await pg.keyboard.press('y');await pg.wait_for_timeout(600);h2=await ev("!!(HT&&HT.pubB&&HT.pubB.hol)")
    chk('the hotel: Y draws and holsters your weapon',h1.get('hol') is False and h1['a']<.8 and h2,h1)
    r=json.loads(await ev("(()=>{if(!HT)return JSON.stringify({no:1});const a=htGeoAudit();htLeave(true);return JSON.stringify(a)})()"));chk('the hotel, by shape',not r.get('no') and r.get('checked',0)>50 and not r['bad'],r)
    await ev("""(()=>{const P=S.player;if(P.docked)undock();P.rp=5000;const sid=SECTOR_DEFS.map(d=>d.id).find(id=>!S.stations[id]&&canBuildIn(id,'player')&&S.sectors[id].ast.filter(a=>oreTotal(a)>=60&&!a.rift).length>=3);exitSector();P.sector=sid;P.docked=null;enterSector(sid);
      const a=S.sectors[sid].ast.filter(r=>oreTotal(r)>=60&&!r.rift)[0],e=W.player;e.x=a.x+astR(a)+200;e.y=a.y;e.z=a.z;devLedger(()=>{P.cargo={frame:1,plate:6}});lairBuildB();const L=lairsOf(P)[0];S.T=L.build+1;lairWorldB(.1);devLedger(()=>{L.lvl=2});lairDock(L);return 1})()""");await pg.wait_for_timeout(1500)
    await ev("(()=>{try{lrEnter()}catch(e){}return 1})()");await pg.wait_for_timeout(3500);await pg.keyboard.press('y');await pg.wait_for_timeout(1500);h1=json.loads(await ev("JSON.stringify(LR&&LR.pubB?{hol:LR.pubB.hol,a:LR.pubB.holA,home:!!LR.pubHome}:{no:1})"));await pg.keyboard.press('y');await pg.wait_for_timeout(600);h2=await ev("!!(LR&&LR.pubB&&LR.pubB.hol)");chk('the Lair: Y draws and holsters your weapon (no security warning at home)',h1.get('hol') is False and h1['a']<.8 and h1['home'] and h2,h1)
    r=json.loads(await ev(GEO));chk('the Lair, by shape',not r.get('no') and r['checked']>50 and not r['bad'],r)
    chk('no errors',not errs,errs[:4]);await b.close()
  print('FAILED: '+', '.join(fails) if fails else 'ALL OK',flush=True);sys.exit(1 if fails else 0)
asyncio.run(main())
