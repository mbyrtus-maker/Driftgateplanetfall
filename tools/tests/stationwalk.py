# usage: python3 tools/tests/stationwalk.py   (DG_OUT=<folder> keeps screenshots)
# Every power's stations, the freeports and the Unbound haven on foot, as a visitor, each in its own style set (5 Dec 2026):
# the walk offered on the Overview; the public rooms reachable (hangar, concourse, tavern, market), the private rooms shut;
# the stations open the dock's own tabs; the Brood's hive offers no walk; ledger exact.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT')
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
        try:await pg.screenshot(path=os.path.join(OUT,name),timeout=90000)
        except Exception as e:print('  (no screenshot: %s)'%str(e)[:80],flush=True)
    await ev("(()=>{htLock=function(){};return 1})()")
    L=json.loads(await ev("""(()=>{const o={};for(const sid in S.stations){const R=S.stations[sid];if(!R||!(R.hull>0))continue;const k=R.owner+(R.kind==='core'?':core':R.kind==='hive'?':hive':'');if(!o[k])o[k]=sid}return JSON.stringify(o)})()"""))
    print('stations',L,flush=True)
    for key,style in(('halcyon:core','halcyon'),('varkesh:core','varkesh'),('ostrova:core','ostrova'),('neutral','freeport'),('pirate','unbound')):
      sid=L.get(key) or L.get(key.split(':')[0])
      if not sid:print('  (no %s station in this galaxy)'%key,flush=True);continue
      await ev("(()=>{if(LR)lrLeave(true);const P=S.player;if(P.docked)undock();exitSector();P.sector=%s;P.docked=null;enterSector(%s);const E=W.stationEnt,p=W.player;p.x=E.x;p.y=E.y;p.z=E.z;p.vx=p.vy=p.vz=0;P.docked='station';openDock('home');return 1})()"%(json.dumps(sid),json.dumps(sid)));await pg.wait_for_timeout(1500)
      r=json.loads(await ev("(()=>{dockTab='home';renderDock();return JSON.stringify({walk:$('dock').innerHTML.includes('data-act=\"depotwalk\"')})})()"))
      m=await ev("(()=>{try{dockClick('depotwalk','');return LR?'in':dockErr}catch(e){return 'err '+e.stack}})()");await pg.wait_for_timeout(2500)
      q=json.loads(await ev("(()=>{const H=LR;if(!H)return '{}';const rc=iwReach(H);const o={};for(const id of['term','jobs','mkt','cargo','fab']){const s=H.st.find(s=>s.id===id);if(!s||s.shut)continue;lrUseS(s);o[id]=H.panel==='dock'?dockTab:H.panel;lrPanel(null);$('dock').hidden=true}if(!H.rm)H.rm=H.site.build(H);return JSON.stringify({doors:iwDoorBlock(H),role:H.role,style:H.Pl.S.key,rooms:rc.rooms,miss:rc.miss.length,tabs:o,name:H.R.name})})()"))
      chk('%s (%s): walked as a visitor in the %s style; public rooms open, private rooms shut'%(q.get('name'),key,style),r['walk'] and m=='in' and q.get('role')=='guest' and q.get('style')==style and all(k in q['rooms'] for k in('hangar','conc','tavern')) and not any(k in q['rooms'] for k in('office','cc','bed')) and q['tabs'].get('term')=='upg' and q.get('doors')==[],q)
      await ev("(()=>{const H=LR,R=H.Pl.rooms.conc;H.x=0;H.z=R.z1-3;H.y=0;H.yaw=Math.PI;H.pitch=0;H.room='conc';return 1})()");await shot('s3_%s_station_concourse.png'%style,2200)
      await ev("(()=>{const H=LR,R=H.Pl.rooms.tavern;H.x=R.x1-3;H.z=R.z1-3;H.y=0;H.yaw=3.5;H.pitch=-.05;H.room='tavern';return 1})()");await shot('s3_%s_station_tavern.png'%style,900)
      if H_mk:=('market' in q['rooms']):
        await ev("(()=>{const H=LR,R=H.Pl.rooms.market;H.x=R.x1-2;H.z=(R.z0+R.z1)/2;H.y=0;H.yaw=-1.57;H.pitch=-.05;H.room='market';return 1})()");await shot('s3_%s_station_market.png'%style,900)
    hv=L.get('brood:hive') or L.get('brood')
    if hv:
      r=await ev("(()=>{const R=S.stations[%s];return JSON.stringify({kind:R.kind,owner:R.owner})})()"%json.dumps(hv))
      ok=await ev("(()=>{if(LR)lrLeave(true);const P=S.player,s0=P.sector;P.sector=%s;const a=!drAny(Object.assign({},P,{docked:'station'}));P.sector=s0;return a})()"%json.dumps(hv))
      chk('the Brood\'s hive has no interior',ok,r)
    await ev("(()=>{if(LR)lrLeave(true);return 1})()")
    led=await ev(LED);chk('ledger exact',led=='exact',led)
    chk('no errors',not errs,errs[:5]);await b.close()
  print('FAILED: '+', '.join(fails) if fails else 'ALL OK',flush=True);sys.exit(1 if fails else 0)
asyncio.run(main())
