# usage: python3 tools/tests/colclear.py   (DG_OUT=<folder> keeps before/after screenshots; DG_GAME=<file> tests another build)
# Tests the persistent test copy, test/index.html (src/persist/1049_colclear.js; build with tools/build.py --persist).
# Wall columns stand clear of screens, panes and seating (Matt, 11 Dec 2026: "columns shouldn't be over screens", "or using
# couches"): every power's Station, the freeport and the Unbound haven as a visitor, your own Depot raised to a level 5 Station,
# and the colonies. For each, the plan is built once with the pass off (IW_CCLR.off) to list the ribs that stood on a screen,
# a pane or something against the wall, then with it on: none is left, every station can still be walked to, ledger exact.
# Since 12 Dec 2026 (src/persist/1106_dresscols.js, Matt: "Columns blocking screens") the room's own risers count too: the
# layout check iwColAudit lists every column-like piece on any wall of any room that touches a screen, board, desk, pane or
# seat, and must find none. A Depot with Life support 2 and a Fighter Hangar (Matt's) has no bunks in its tavern; they stand
# in its Quarters (src/persist/1109_tavbunks.js).
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
OUT=os.environ.get('DG_OUT')
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info) if info!='' else ''),flush=True)
  if not ok:fails.append(name)
AUD="""(()=>{const c=LR.Pl._cc||{hit:[],moved:0,gone:0};return JSON.stringify({n:c.hit.length,moved:c.moved,gone:c.gone,first:c.hit[0]||null,rooms:[...new Set(c.hit.map(h=>h.room))]})})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**({'executable_path':os.environ['DG_CHROME']} if os.environ.get('DG_CHROME') else {}),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000);await pg.evaluate("__dg.ev('coDefault(S.player)')")
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    async def shot(name,wait=1800):
      if OUT:
        await pg.wait_for_timeout(wait)
        try:await pg.screenshot(path=os.path.join(OUT,name),timeout=90000)
        except Exception as e:print('  (no screenshot: %s)'%str(e)[:80],flush=True)
    async def rebuild(off):
      await ev("(()=>{IW_CCLR.off=%d;IW_DCOL.off=IW_CCLR.off;const H=LR;H.key=null;H.rm=null;H.site.refresh(H);return 1})()"%(1 if off else 0));await pg.wait_for_timeout(1200)
      await ev("(()=>{const H=LR;if(!H.rm)H.rm=H.site.build(H);return 1})()")
    async def cam(h):
      await ev("(()=>{const H=LR;H.x=%f;H.z=%f;H.y=%f;H.yaw=%f;H.pitch=-.05;const f=lrFloorAt(H.Pl,H.x,H.z,H.y);if(f)H.room=f.room;return 1})()"%(h['x']+h['nx']*3.6,h['z']+h['nz']*3.6,h['y'],__import__('math').atan2(-h['nx'],-h['nz'])))
    async def place(name):
      await rebuild(True);before=json.loads(await ev(AUD));aud0=len(json.loads(await ev("JSON.stringify(iwColAudit(LR.Pl))")));miss0=json.loads(await ev("JSON.stringify(iwReach(LR).miss)"))
      h=before['first']
      if h:await cam(h);await shot('%s_before.png'%name)
      await rebuild(False);after=json.loads(await ev(AUD));aud=json.loads(await ev("JSON.stringify(iwColAudit(LR.Pl))"))
      if h:await cam(h);await shot('%s_after.png'%name)
      r=json.loads(await ev("JSON.stringify(iwReach(LR).miss)"))
      print('  %s: before %d ribs on screens/panes/seating in %s; after %d (moved %d, left out %d)'%(name,before['n'],before['rooms'],after['n'],after['moved'],after['gone']),flush=True)
      print('  %s: layout check before %d column pieces on screens/boards/panes/seating, after %d'%(name,aud0,len(aud)),flush=True)
      chk('%s: no wall column over a screen, pane or seat; every station reachable as before'%name,after['n']==0 and not aud and sorted(r)==sorted(miss0),{'after':after,'audit':aud[:4],'miss':r})
    await ev("(()=>{htLock=function(){};return 1})()")
    L=json.loads(await ev("""(()=>{const o={};for(const sid in S.stations){const R=S.stations[sid];if(!R||!(R.hull>0))continue;const k=R.owner+(R.kind==='core'?':core':R.kind==='hive'?':hive':'');if(!o[k])o[k]=sid}return JSON.stringify(o)})()"""))
    for key in('halcyon:core','varkesh:core','ostrova:core','halcyon','varkesh','ostrova','neutral','pirate'):
      sid=L.get(key)
      if not sid:print('  (no %s station in this galaxy)'%key,flush=True);continue
      await ev("(()=>{if(LR)lrLeave(true);const P=S.player;if(P.docked)undock();exitSector();P.sector=%s;P.docked=null;enterSector(%s);const E=W.stationEnt,p=W.player;p.x=E.x;p.y=E.y;p.z=E.z;p.vx=p.vy=p.vz=0;P.docked='station';openDock('home');return 1})()"%(json.dumps(sid),json.dumps(sid)));await pg.wait_for_timeout(1500)
      m=await ev("(()=>{try{dockClick('depotwalk','');return LR?'in':dockErr}catch(e){return 'err '+e.stack}})()");await pg.wait_for_timeout(2500)
      if m!='in':chk(key+': walk opens',False,m);continue
      await place(key.replace(':','_'))
    # your own Depot, raised to a level 5 Station
    await ev("(()=>{if(LR)lrLeave(true);return 1})()");await pg.wait_for_timeout(800)
    print('lair',await ev("""(()=>{const P=S.player;if(P.docked)undock();P.rp=5000;const sid=SECTOR_DEFS.map(d=>d.id).find(id=>!S.stations[id]&&canBuildIn(id,'player')&&S.sectors[id].ast.filter(a=>oreTotal(a)>=60&&!a.rift).length>=3);exitSector();P.sector=sid;P.docked=null;enterSector(sid);
      const a=S.sectors[sid].ast.filter(r=>oreTotal(r)>=60&&!r.rift)[0],e=W.player;e.x=a.x+astR(a)+200;e.y=a.y;e.z=a.z;P.cls='bulker';fitOf(P);refreshPlayerStats();devLedger(()=>{P.cargo={frame:3,plate:6,fe:20}});lairBuildB();const L=lairsOf(P)[0];S.T=L.build+1;lairWorldB(.1);lairDock(L);dockAction('mv','fe:in:all');dockAction('depotup');const R=S.stations[P.sector];return JSON.stringify({sid,owner:R&&R.owner,kind:R&&R.kind})})()"""))
    await pg.wait_for_timeout(1500)
    m=await ev("(()=>{try{dockClick('depotwalk','');return LR?'in':dockErr}catch(e){return 'err '+e.stack}})()");await pg.wait_for_timeout(2500)
    await place('own_depot')
    # Matt's Depot: Life support 2, Defence 1, a Fighter Hangar: no bunks in the tavern, two in the Quarters
    await ev("(()=>{const R=S.stations[S.player.sector],d=devOf(R);d.life=2;d.def=1;d.hangar=1;applyDev(R);return 1})()")
    await place('own_depot_life2')
    bk=json.loads(await ev("(()=>{const P=LR.Pl,in_=(n,p)=>{const R=P.rooms[n];return R&&Math.abs((p.y||0)-(R.y||0))<.5&&p.x>R.x0&&p.x<R.x1&&p.z>R.z0&&p.z<R.z1};const B=P.props.filter(p=>p.k==='bunk');return JSON.stringify({tav:B.filter(p=>in_('tavern',p)).length,bed:B.filter(p=>in_('bed',p)).length})})()"))
    chk("Depot with Life support 2: no bunks in the tavern, two in the Quarters",bk['tav']==0 and bk['bed']==2,bk)
    await ev("""(()=>{const P=S.player,R=S.stations[P.sector],d=devOf(R);devLedger(()=>{d.life=3;d.store=2;d.prod=2;d.def=3;d.armor=3;d.hangar=3;applyDev(R);inv.addAll(R.stock,STA.cost);inv.add(R.stock,'frame',6);inv.add(R.stock,'plate',120);inv.add(R.stock,'coil',30)});const H=LR,s=H.st.find(s=>s.id==='up');H.x=s.x;H.z=s.z;H.y=s.y;H.room='cc';lrUse();lrPanelKey(2);return 1})()""");await pg.wait_for_timeout(2000)
    await ev("(()=>{lrPanel(null);dockAction('stabld',S.player.sector+':market');return dockErr})()");await pg.wait_for_timeout(2000)
    await place('own_station_L1')
    await ev("(()=>{for(const k of['yard','storage','defence','hangar'])dockAction('stabld',S.player.sector+':'+k);return 1})()");await pg.wait_for_timeout(2000)
    await place('own_station_L5')
    bk=json.loads(await ev("(()=>{const P=LR.Pl,R=P.rooms.tavern;return JSON.stringify({tav:P.props.filter(p=>p.k==='bunk'&&(p.y||0)<.5&&p.x>R.x0&&p.x<R.x1&&p.z>R.z0&&p.z<R.z1).length,all:P.props.filter(p=>p.k==='bunk').length})})()"))
    chk("Station: no bunks in the tavern (crews sleep in the Hangar wing)",bk['tav']==0,bk)
    chk('ledger exact',await ev(LED)=='exact')
    # the colonies on foot (Outpost to City), each power's style
    await ev("(()=>{if(LR)lrLeave(true);return 1})()");await pg.wait_for_timeout(800)
    await ev("""(()=>{const P=S.player;if(P.docked)undock();exitSector();P.sector='hp';P.docked=null;enterSector('hp');pfToSurf(W.player);let c=coOf('hp');if(!c)c=coMake('halcyon','hp',2,0,{});P.stand=P.stand||{};P.stand.halcyon=30;return 1})()""")
    for owner in('halcyon','varkesh','ostrova'):
      for stage in(1,2,3):
        await ev("(()=>{if(LR)lrLeave(true);if(HT)htLeave(true);const P=S.player;if(P.docked)undock();return 1})()");await pg.wait_for_timeout(800)
        await ev("(()=>{const c=coOf('hp');c.stage=%d;c.pop=[3,12,40,120][%d];c.owner=%s;c.domes=0;delete CO_L[c.id];delete CO_K[c.id];coUrbSync(W.sid);coBuild(c);coDockNow(c);return 1})()"%(stage,stage,json.dumps(owner)));await pg.wait_for_timeout(1200)
        m=await ev("(()=>{try{dockClick('colwalk','');return LR?'in':dockErr}catch(e){return 'err '+e.stack}})()");await pg.wait_for_timeout(2500)
        if m!='in':chk('colony %s %d: walk opens'%(owner,stage),False,m);continue
        await place('colony_%s_%d'%(owner,stage))
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('PASS' if not fails else 'FAILED: '+', '.join(fails),flush=True)
asyncio.run(main())
