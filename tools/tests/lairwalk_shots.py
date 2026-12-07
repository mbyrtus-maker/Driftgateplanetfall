# usage: DG_OUT=<folder> DG_TAG=<before|after> python3 tools/tests/lairwalk_shots.py
# The single-player Lair walk (5 Dec 2026): a level 2 Lair built by the game's own code, walked: every station reachable by
# the quick menu, the stations open their screens, the bed, the map screen; screenshots of the bay mouth (the field), the
# control room's map from two places, the Lair console, the quarters. Ledger exact.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT');TAG=os.environ.get('DG_TAG','after')
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info) if info!='' else ''),flush=True)
  if not ok:fails.append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    async def shot(name,wait=1500):
      if OUT:
        await pg.wait_for_timeout(wait)
        try:await pg.screenshot(path=os.path.join(OUT,'%s_%s.png'%(TAG,name)),timeout=90000)
        except Exception as e:print('  (no screenshot: %s)'%str(e)[:80],flush=True)
    await ev("(()=>{htLock=function(){};return 1})()")
    print('lair',await ev("""(()=>{const P=S.player;undock();P.rp=5000;const sid=SECTOR_DEFS.map(d=>d.id).find(id=>!S.stations[id]&&canBuildIn(id,'player')&&S.sectors[id].ast.filter(a=>oreTotal(a)>=60&&!a.rift).length>=3);exitSector();P.sector=sid;P.docked=null;enterSector(sid);
      const a=S.sectors[sid].ast.filter(r=>oreTotal(r)>=60&&!r.rift)[0],e=W.player;e.x=a.x+astR(a)+200;e.y=a.y;e.z=a.z;devLedger(()=>{P.cargo={frame:1,plate:6}});lairBuildB();const L=lairsOf(P)[0];S.T=L.build+1;lairWorldB(.1);devLedger(()=>{L.lvl=2});lairDock(L);return JSON.stringify({sid,lvl:L.lvl,docked:P.docked})})()"""))
    await pg.wait_for_timeout(1500)
    m=await ev("(()=>{try{return lrEnter()||'in'}catch(e){return 'err '+e.stack}})()");await pg.wait_for_timeout(2500)
    r=json.loads(await ev("JSON.stringify({in:!!LR,lv:LR&&LR.lv,st:LR?LR.st.map(s=>s.id):null})"))
    chk('walking the level 2 Lair',m=='in' and r['in'] and r['lv']==2,r)
    await ev("(()=>{const H=LR;H.x=H.Pl.ship.x-9;H.z=-22;H.y=0;H.yaw=.1;H.pitch=.1;H.room='hangar';return 1})()");await shot('lair_bay_mouth_field',2500)
    await ev("(()=>{const H=LR;H.x=H.Pl.ship.x-9;H.z=-H.Pl.D+12;H.y=0;H.yaw=.25;H.pitch=.14;H.room='hangar';return 1})()");await shot('lair_hangar',1500)
    await ev("(()=>{const H=LR,t=H.Pl.term;H.x=t.x-2.5;H.z=t.z+7;H.y=0;H.yaw=Math.atan2(t.x+1-H.x,t.z-.5-H.z);H.pitch=.1;H.room='hangar';return 1})()");await shot('lair_ship_terminal',1500)
    await ev("(()=>{const H=LR,Pl=H.Pl;H.x=-1.5;H.z=Pl.zc0-2.5;H.y=Pl.F;H.yaw=Math.PI+.35;H.pitch=.05;H.room='ctl';return 1})()");await shot('lair_map_from_the_door',1500)
    await ev("(()=>{const H=LR,Pl=H.Pl;H.x=5;H.z=Pl.zc1+3.2;H.y=Pl.F;H.yaw=Math.PI+1.05;H.pitch=.05;H.room='ctl';return 1})()");await shot('lair_map_from_the_side',1200)
    await ev("(()=>{const H=LR,Pl=H.Pl;H.x=Pl.up.x-2.6;H.z=Pl.up.z-1.2;H.y=Pl.F;H.yaw=1.2;H.pitch=-.15;H.room='ctl';return 1})()");await shot('lair_console',1200)
    await ev("(()=>{const H=LR,Pl=H.Pl;H.x=3.4;H.z=Pl.zb1-1.2;H.y=Pl.F;H.yaw=Math.PI+.75;H.pitch=-.12;H.room='bed';return 1})()");await shot('lair_quarters',1200)
    # the quick menu takes you to every station; each opens what it says
    r=json.loads(await ev("""(()=>{const H=LR,o={},L0=lrFastList(H).map(s=>s.id);for(const id of L0){if(id==='ramp'||id==='bed')continue;const L=lrFastList(H),i=L.findIndex(s=>s.id===id);if(i<0)continue;H.fastK=false;lrFastGo(i);o[id]=H.panel==='dock'?'dock:'+dockTab:H.panel;if(H.panel==='co'){$('company').hidden=true;$('map').hidden=true}lrPanel(null);$('dock').hidden=true}return JSON.stringify({o,n:L0.length})})()"""))
    print('  stations',r,flush=True)
    o=r['o'];chk('the stations open their screens (terminal, cargo, bench, berth, workshop, map table, Lair console)',o.get('term')=='dock:upg' and o.get('cargo')=='dock:storage' and o.get('scrub')=='scrub' and o.get('berth')=='berth' and o.get('shop')=='dock:fab' and o.get('map')=='map' and o.get('up')=='up',o)
    chk('the quarters: the console is the Company screen, the wall screen the news',o.get('con')=='co' and o.get('news')=='news',o) if TAG!='before' else None
    r=json.loads(await ev("(()=>{const H=LR,s=H.st.find(s=>s.id==='lockr');if(!s)return JSON.stringify({s:false});lrUseS(s);const el=document.getElementById('lrMenu'),o={s:true,panel:H.panel,txt:el&&!el.hidden?el.textContent.slice(0,15):''};lrPanel(null);return JSON.stringify(o)})()"))
    chk('the loadout locker in your quarters opens the loadout panel',r['s'] and r['panel']=='loadout' and 'Loadout' in r['txt'],r)
    r=json.loads(await ev("(()=>{const H=LR,s=H.st.find(s=>s.id==='bed');H.x=s.x;H.z=s.z;H.y=s.y;H.room='bed';S.player.heat={halcyon:50};lrUse();return JSON.stringify({lie:lrResting()})})()"));await pg.wait_for_timeout(2500)
    h=await ev("(S.player.heat||{}).halcyon||0");chk('the bed: lying down, heat cools',r['lie'] and h<50,h);await shot('lair_bed_lying',300)
    await ev("(()=>{lrStand();return 1})()")
    r=json.loads(await ev("(()=>{const H=LR,s=H.st.find(s=>s.id==='ramp');H.x=s.x;H.z=s.z;H.y=0;H.room='hangar';lrUse();return JSON.stringify({out:!LR,dock:!$('dock').hidden})})()"))
    chk('the boarding steps bring the dock back',r['out'] and r['dock'],r)
    led=await ev(LED);chk('ledger exact',led=='exact',led);chk('no errors',not errs,errs[:5]);await b.close()
  print('FAILED: '+', '.join(fails) if fails else 'ALL OK',flush=True);sys.exit(1 if fails else 0)
asyncio.run(main())
