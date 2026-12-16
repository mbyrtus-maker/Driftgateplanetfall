# A teleporter kiosk where you step off your ship (1784_spawnkiosk.js; Matt, 16 Dec 2026), in one page across the places a
# galaxy server pilot walks from a dock: a power's station and the freeport (visiting, small hull), your own Station with a
# corvette and with a heavy hauler, and a City colony. In each, "Walk around" stands you near a kiosk (within 4.5 m, same room),
# you can walk to its use spot from where you appear, and its teleporter lists the place's areas. Plans are built by the same
# client code a guest of the server runs. Also the Lair's own walk.  python3 tools/tests/spawnkiosk_places.py   (DG_OUT=<folder> keeps screenshots)
import asyncio,json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
from ktp_common import OPEN
from skk_common import NEAR
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
OUT=os.environ.get('DG_OUT')
fails=[]
def check(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:600] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
# where "Walk around" put you, the nearest kiosk, and a walk (flood over the floor) from you to its use spot
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000);await pg.evaluate("__dg.ev('coDefault(S.player)')")
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{htLock=function(){};S.ledger0=ledger();return 1})()")
    async def judge(label,shot=None):
      n=json.loads(await ev(NEAR))
      if OUT and shot:
        await ev("(()=>{const H=LR,k=H.st.filter(s=>s.kiosk).sort((a,b)=>hyp(a.x-H.x,a.z-H.z)-hyp(b.x-H.x,b.z-H.z))[0];if(k){H.yaw=Math.atan2(k.a[0]-H.x,k.a[1]-H.z);H.pitch=-.12}return 1})()")
        await pg.wait_for_timeout(1200);await pg.screenshot(path=os.path.join(OUT,shot))
      check(f'{label}: a kiosk {n.get("d")} m from where you appear, in the same room ({n.get("room")}), and you can walk to it',not n.get('err') and n['d']<=4.5 and n['room']==n['kroom'] and n['walk'] and n['free'],n)
      o=json.loads(await ev(OPEN))
      check(f'{label}: it opens the teleporter with {len(o.get("L",[]))} areas',o.get('panel')=='fast' and o.get('html') and len(o.get('L',[]))>=2,o.get('names',o))
      await ev("(()=>{lrPanel(null);return 1})()");return n
    L=json.loads(await ev("""(()=>{const o={};for(const sid in S.stations){const R=S.stations[sid];if(!R||!(R.hull>0)||R.kind==='depot'||R.pst)continue;if(!o[R.owner])o[R.owner]=sid}return JSON.stringify(o)})()"""))
    for key in('halcyon','neutral'):
      sid=L[key]
      await ev("(()=>{if(LR)lrLeave(true);const P=S.player;if(P.docked)undock();exitSector();P.sector=%s;P.docked=null;enterSector(%s);const E=W.stationEnt,p=W.player;p.x=E.x;p.y=E.y;p.z=E.z;p.vx=p.vy=p.vz=0;P.docked='station';openDock('home');return 1})()"%(json.dumps(sid),json.dumps(sid)));await pg.wait_for_timeout(1500)
      await ev("dockClick('depotwalk','')");await pg.wait_for_timeout(2500)
      await judge(key+' station, visiting in a '+await ev("W.player.cls"),'spawnkiosk_'+key+'.png' if key=='halcyon' else None)
    # your own Station, as its owner: a heavy hull then a corvette (the longest walk)
    await ev("(()=>{if(LR)lrLeave(true);return 1})()");await pg.wait_for_timeout(800)
    await ev("""(()=>{const P=S.player;if(P.docked)undock();P.rp=5000;const sid=SECTOR_DEFS.map(d=>d.id).find(id=>!S.stations[id]&&canBuildIn(id,'player')&&S.sectors[id].ast.filter(a=>oreTotal(a)>=60&&!a.rift).length>=3);exitSector();P.sector=sid;P.docked=null;enterSector(sid);
      const a=S.sectors[sid].ast.filter(r=>oreTotal(r)>=60&&!r.rift)[0],e=W.player;e.x=a.x+astR(a)+200;e.y=a.y;e.z=a.z;P.cls='bulker';fitOf(P);refreshPlayerStats();devLedger(()=>{P.cargo={frame:3,plate:6,fe:20}});lairBuildB();const L=lairsOf(P)[0];S.T=L.build+1;lairWorldB(.1);lairDock(L);dockAction('mv','fe:in:all');dockAction('depotup');return 1})()""")
    await pg.wait_for_timeout(1500);await ev("dockClick('depotwalk','')");await pg.wait_for_timeout(2500)
    await judge('your own Station, in a heavy hauler','spawnkiosk_own_bulker.png')
    await ev("(()=>{if(LR)lrLeave(true);const P=S.player,p=W.player;P.cls='corvette';p.cls='corvette';fitOf(P);refreshPlayerStats();try{refreshPlayerMesh&&refreshPlayerMesh()}catch(e){}return 1})()");await pg.wait_for_timeout(800)
    await ev("dockClick('depotwalk','')");await pg.wait_for_timeout(2500)
    await judge('your own Station, in a corvette','spawnkiosk_own_corvette.png')
    # the Lair, walked at the same base (lrEnter, its own plan)
    await ev("(()=>{if(LR)lrLeave(true);return 1})()");await pg.wait_for_timeout(800)
    print('lair',await ev("""(()=>{const P=S.player;undock();P.rp=5000;const sid=SECTOR_DEFS.map(d=>d.id).find(id=>!S.stations[id]&&canBuildIn(id,'player')&&S.sectors[id].ast.filter(a=>oreTotal(a)>=60&&!a.rift).length>=3);exitSector();P.sector=sid;P.docked=null;enterSector(sid);
      const a=S.sectors[sid].ast.filter(r=>oreTotal(r)>=60&&!r.rift)[0],e=W.player;e.x=a.x+astR(a)+200;e.y=a.y;e.z=a.z;devLedger(()=>{P.cargo={frame:1,plate:6}});lairBuildB();const L=lairsOf(P).find(l=>l.sid===sid)||lairsOf(P)[0];S.T=L.build+1;lairWorldB(.1);devLedger(()=>{L.lvl=2});lairDock(L);return JSON.stringify({sid,lvl:L.lvl,docked:P.docked})})()"""))
    await pg.wait_for_timeout(1500)
    m=await ev("(()=>{try{return lrEnter()||'in'}catch(e){return 'err '+e.message}})()");await pg.wait_for_timeout(2500)
    check('the Lair walk opens',m=='in',m)
    if m=='in':await judge('the Lair, in a corvette','spawnkiosk_lair.png')
    # a City colony, visiting
    await ev("(()=>{if(LR)lrLeave(true);return 1})()");await pg.wait_for_timeout(800)
    await ev("""(()=>{const P=S.player,p=W.player;P.cls='interceptor';p.cls='interceptor';fitOf(P);refreshPlayerStats();if(P.docked)undock();exitSector();P.sector='hp';P.docked=null;enterSector('hp');pfToSurf(W.player);let c=coOf('hp');if(!c)c=coMake('halcyon','hp',2,0,{});P.stand=P.stand||{};P.stand.halcyon=30;c.stage=3;c.pop=120;c.owner='halcyon';c.domes=1;delete CO_L[c.id];delete CO_K[c.id];coUrbSync(W.sid);coBuild(c);coDockNow(c);return 1})()""");await pg.wait_for_timeout(1500)
    await ev("dockClick('colwalk','')");await pg.wait_for_timeout(2500)
    await judge('a City colony, visiting','spawnkiosk_colony.png')
    led=await ev("""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);return b.length?'DRIFT '+b:'exact'})()""")
    check('ledger exact',led=='exact',led)
    check('no page errors',not errs,errs[:3])
    await b.close()
  print('ALL OK' if not fails else 'FAILED: '+'; '.join(fails))
asyncio.run(main())
