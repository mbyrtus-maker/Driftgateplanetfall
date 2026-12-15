# Kiosks are teleporters (1709_kiosktp.js), in one page across the plans the galaxy server's pilots walk: the freeport and the
# Unbound haven (whose back room must never show, known or not), your own Station at level 5 as its owner (the private rooms
# are yours, so they show), and a City colony (its tram districts show and the teleporter takes you there; the colony hall,
# locked to a visitor, does not). Plans are built by the same client code a guest of the server runs.
#   python3 tools/tests/kiosktp_places.py     (DG_OUT=<folder> keeps screenshots of the panels)
import asyncio,json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
from ktp_common import OPEN,CHECK,judge
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
OUT=os.environ.get('DG_OUT')
class K:
  fails=[]
  @staticmethod
  def check(name,ok,info=''):
    print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:600] if info!='' else ''),flush=True)
    if not ok:K.fails.append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000);await pg.evaluate("__dg.ev('coDefault(S.player)')")
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{htLock=function(){};S.ledger0=ledger();return 1})()")
    async def run(label,guest,shot=None):
      o=json.loads(await ev(OPEN))
      if OUT and shot:
        await pg.wait_for_timeout(800);await pg.screenshot(path=os.path.join(OUT,shot))
      c=json.loads(await ev(CHECK));judge(K,label,o,c,guest);return o
    L=json.loads(await ev("""(()=>{const o={};for(const sid in S.stations){const R=S.stations[sid];if(!R||!(R.hull>0))continue;if(!o[R.owner])o[R.owner]=sid}return JSON.stringify(o)})()"""))
    for key in('neutral','pirate'):
      sid=L[key]
      await ev("(()=>{if(LR)lrLeave(true);const P=S.player;if(P.docked)undock();exitSector();P.sector=%s;P.docked=null;enterSector(%s);const E=W.stationEnt,p=W.player;p.x=E.x;p.y=E.y;p.z=E.z;p.vx=p.vy=p.vz=0;P.docked='station';openDock('home');return 1})()"%(json.dumps(sid),json.dumps(sid)));await pg.wait_for_timeout(1500)
      await ev("dockClick('depotwalk','')");await pg.wait_for_timeout(2500)
      o=await run(key+' station, visiting',True,'kiosk_'+key+'.png' if key=='neutral' else None)
      hasbk=any(r[0]=='backroom' for r in o['rooms'])
      # learn of the hidden door: the back room still never shows
      await ev("(()=>{try{const P=S.player;P.bmKnown=P.bmKnown||{};for(const k in P.bmKnown)P.bmKnown[k]=1}catch(e){}return 1})()")
      K.check(key+': the place has a back room, and it is not on the list',hasbk and 'backroom' not in o['L'],o['L'])
    # your own Station, level 5, as its owner
    await ev("(()=>{if(LR)lrLeave(true);return 1})()");await pg.wait_for_timeout(800)
    await ev("""(()=>{const P=S.player;if(P.docked)undock();P.rp=5000;const sid=SECTOR_DEFS.map(d=>d.id).find(id=>!S.stations[id]&&canBuildIn(id,'player')&&S.sectors[id].ast.filter(a=>oreTotal(a)>=60&&!a.rift).length>=3);exitSector();P.sector=sid;P.docked=null;enterSector(sid);
      const a=S.sectors[sid].ast.filter(r=>oreTotal(r)>=60&&!r.rift)[0],e=W.player;e.x=a.x+astR(a)+200;e.y=a.y;e.z=a.z;P.cls='bulker';fitOf(P);refreshPlayerStats();devLedger(()=>{P.cargo={frame:3,plate:6,fe:20}});lairBuildB();const L=lairsOf(P)[0];S.T=L.build+1;lairWorldB(.1);lairDock(L);dockAction('mv','fe:in:all');dockAction('depotup');return 1})()""")
    await pg.wait_for_timeout(1500);await ev("dockClick('depotwalk','')");await pg.wait_for_timeout(2500)
    await ev("""(()=>{const P=S.player,R=S.stations[P.sector],d=devOf(R);devLedger(()=>{d.life=3;d.store=2;d.prod=2;d.def=3;d.armor=3;d.hangar=3;applyDev(R);inv.addAll(R.stock,STA.cost);inv.add(R.stock,'frame',6);inv.add(R.stock,'plate',120);inv.add(R.stock,'coil',30)});const H=LR,s=H.st.find(s=>s.id==='up');H.x=s.x;H.z=s.z;H.y=s.y;H.room='cc';lrUse();lrPanelKey(2);return 1})()""");await pg.wait_for_timeout(2000)
    await ev("(()=>{lrPanel(null);for(const k of['market','yard','storage','defence','hangar'])dockAction('stabld',S.player.sector+':'+k);return 1})()");await pg.wait_for_timeout(2000)
    o=await run('your own Station (level 5), as its owner',False,'kiosk_own_station.png')
    K.check('your own Station: your private rooms show (office, quarters or command centre)',any(i in o['L'] for i in('office','bed','cc')),o['L'])
    # a City colony as a visitor: districts by teleporter; the colony hall stays off
    await ev("(()=>{if(LR)lrLeave(true);return 1})()");await pg.wait_for_timeout(800)
    await ev("""(()=>{const P=S.player;if(P.docked)undock();exitSector();P.sector='hp';P.docked=null;enterSector('hp');pfToSurf(W.player);let c=coOf('hp');if(!c)c=coMake('halcyon','hp',2,0,{});P.stand=P.stand||{};P.stand.halcyon=30;c.stage=3;c.pop=120;c.owner='halcyon';c.domes=1;delete CO_L[c.id];delete CO_K[c.id];coUrbSync(W.sid);coBuild(c);coDockNow(c);return 1})()""");await pg.wait_for_timeout(1500)
    await ev("dockClick('colwalk','')");await pg.wait_for_timeout(2500)
    o=await run('a City colony, visiting',True,'kiosk_colony.png')
    K.check('the colony: its tram districts are on the list, the colony hall is not',len(o['dists'])>=1 and 'admin' not in o['L'],{'dists':o['dists'],'L':o['L']})
    d=o['dists'][0] if o['dists'] else None
    if d:
      await ev("(()=>{const H=LR,s=H.st.find(s=>s.kiosk);H.x=s.x;H.z=s.z;H.y=s.y;lrUseS(s);lrPanelAct('ktp','d:%s');return 1})()"%d);await pg.wait_for_timeout(2500)
      r=json.loads(await ev("(()=>{const H=LR;return JSON.stringify({dist:H.dist,floor:!!lrFloorAt(H.Pl,H.x,H.z,H.y),panel:H.panel})})()"))
      K.check('the teleporter takes you to another district (%s) and you stand on its floor'%d,r['dist']==d and r['floor'] and r['panel'] is None,r)
      o=await run('the colony\'s %s district'%d,True)
    led=await ev("""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);return b.length?'DRIFT '+b:'exact'})()""")
    K.check('ledger exact (the teleports move nothing)',led=='exact',led)
    K.check('no page errors',not errs,errs[:3])
    await b.close()
  print('ALL OK' if not K.fails else 'FAILED: '+'; '.join(K.fails))
asyncio.run(main())
