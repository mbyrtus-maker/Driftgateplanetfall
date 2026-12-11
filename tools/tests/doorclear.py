# usage: python3 tools/tests/doorclear.py   (DG_OUT=<folder> keeps before/after screenshots; DG_GAME=<file> tests another build)
# Tests the persistent test copy, test/index.html (src/persist/981_doorclear.js; build with tools/build.py --persist).
# Doorways keep their approach clear (Matt, 11 Dec 2026: a planter stood in the doorway into a Station's market): every
# power's Station, the freeport and the Unbound haven as a visitor, and your own Depot raised to a level 5 Station. For each,
# the plan is built once with the clearing pass off (IW_DCLR.off) to list what stood in a doorway's keep-clear box, then with
# it on: no loose prop is left in any box, every station can still be walked to, nothing of the mesh is in a doorway, ledger exact.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
OUT=os.environ.get('DG_OUT')
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info) if info!='' else ''),flush=True)
  if not ok:fails.append(name)
# the props in keep-clear boxes, and a camera on the first one's side of its door, looking through the door
AUD="""(()=>{const H=LR,L=iwDoorProps(H.Pl);const mv=L.filter(o=>IW_DCLR.move[o.p.k]);const pick=mv.find(o=>o.p.k==='planter'&&o.d.B.id==='market')||mv.find(o=>o.p.k==='planter')||mv[0];let cam=null;
  if(pick){const D=pick.d,hz=D.ax==='n'||D.ax==='s',p=pick.p,sb=(hz?p.z-D.z:p.x-D.x)>=0?1:-1,sa=(hz?p.x:p.z)>=D.c?1:-.6,x=hz?D.c+sa*.9:D.x+sb*6,z=hz?D.z+sb*6:D.c+sa*.9;cam={x,z,y:D.y,yaw:Math.atan2(D.x-x,D.z-z),door:D.A.id+'>'+D.B.id,k:p.k}}
  return JSON.stringify({all:L.map(o=>o.p.k+'@'+o.d.A.id+'>'+o.d.B.id),loose:mv.length,cam})})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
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
      await ev("(()=>{IW_DCLR.off=%d;const H=LR;H.key=null;H.site.refresh(H);return 1})()"%(1 if off else 0));await pg.wait_for_timeout(1200)
      await ev("(()=>{const H=LR;if(!H.rm)H.rm=H.site.build(H);return 1})()")
    async def place(name):
      before=None
      await rebuild(True);before=json.loads(await ev(AUD));miss0=json.loads(await ev("JSON.stringify(iwReach(LR).miss)"))
      cam=before['cam']
      if cam:
        await ev("(()=>{const H=LR;H.x=%f;H.z=%f;H.y=%f;H.yaw=%f;H.pitch=-.12;const f=lrFloorAt(H.Pl,H.x,H.z,H.y);if(f)H.room=f.room;return 1})()"%(cam['x'],cam['z'],cam['y'],cam['yaw']));await shot('%s_before.png'%name)
      await rebuild(False);after=json.loads(await ev(AUD))
      if cam:
        await ev("(()=>{const H=LR;H.x=%f;H.z=%f;H.y=%f;H.yaw=%f;H.pitch=-.12;const f=lrFloorAt(H.Pl,H.x,H.z,H.y);if(f)H.room=f.room;return 1})()"%(cam['x'],cam['z'],cam['y'],cam['yaw']));await shot('%s_after.png'%name)
      r=json.loads(await ev("(()=>{const H=LR,rc=iwReach(H);return JSON.stringify({miss:rc.miss,doors:iwDoorBlock(H),log:H.Pl._dclrLog||[]})})()"))
      print('  %s: before %d loose props in doorways %s; cleared: %s'%(name,before['loose'],before['all'][:12],r['log']),flush=True)
      chk('%s: no loose prop left in a doorway\'s approach; every station reachable as before (a visitor still kept out of private rooms); no mesh in a doorway'%name,after['loose']==0 and sorted(r['miss'])==sorted(miss0) and r['doors']==[],{'after':after['all'],'miss':r['miss'],'doors':r['doors'],'cam':cam})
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
    await ev("""(()=>{const P=S.player,R=S.stations[P.sector],d=devOf(R);devLedger(()=>{d.life=3;d.store=2;d.prod=2;d.def=3;d.armor=3;d.hangar=3;applyDev(R);inv.addAll(R.stock,STA.cost);inv.add(R.stock,'frame',6);inv.add(R.stock,'plate',120);inv.add(R.stock,'coil',30)});const H=LR,s=H.st.find(s=>s.id==='up');H.x=s.x;H.z=s.z;H.y=s.y;H.room='cc';lrUse();lrPanelKey(2);return 1})()""");await pg.wait_for_timeout(2000)
    await ev("(()=>{lrPanel(null);dockAction('stabld',S.player.sector+':market');return dockErr})()");await pg.wait_for_timeout(2000)
    await place('own_station_L1')
    await ev("(()=>{for(const k of['yard','storage','defence','hangar'])dockAction('stabld',S.player.sector+':'+k);return 1})()");await pg.wait_for_timeout(2000)
    await place('own_station_L5')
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
