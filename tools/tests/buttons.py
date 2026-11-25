# every button on the Company screen's sections and views and on the dock's Manage views: click each one (from a fresh
# view each time) and report the ones that change nothing (no redraw, no message, no state change) or throw
import asyncio,os,json
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
SETUP="""(()=>{const P=S.player;undock();P.rp=5000;transfer('halcyon','player',20000);const ids=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]);const a=ids[0],c=ids[1];
  for(const sid of[a,c]){exitSector();P.sector=sid;P.docked=null;enterSector(sid);devLedger(()=>{P.cargo={frame:2}});depFresh(P)}
  const R=S.stations[a];devLedger(()=>{inv.addAll(R.stock,{keel:1,frame:4,seal:1,plate:60,coil:8,fe:300,cu:120,wire:40,lattice:10})});dockAction('staup',a);for(const Q of Object.values(S.stations))if(Q.owner==='player')Q.recr=9;window._A=a;
  R.crew=[{id:S.nextId++,name:'Dorran Sorel',cls:'prospector',job:'mine',laid:false,hired:S.T},{id:S.nextId++,name:'Kessa Vahl',cls:'striker',job:'guard',laid:false,hired:S.T}].filter(x=>CLASSES[x.cls]);R.sell={fe:100};R.buy={plate:80};
  exitSector();P.sector=a;enterSector(a);P.docked='station';return a})()"""
SNAP="""(()=>{const h=x=>{let n=0;for(const ch of x)n=(n*31+ch.charCodeAt(0))|0;return n};const co=$('company'),d=$('dock');
  return JSON.stringify({co:co.hidden?'':h($('coTabs').innerHTML+$('coBody').innerHTML)+'|'+$('coErr').textContent,d:d.hidden?'':h($('dTabs').innerHTML+$('dBody').innerHTML)+'|'+$('dErr').textContent,
   st:h(JSON.stringify([S.player.credits,S.player.cargo,S.player.vault,Object.values(S.stations).filter(R=>R.owner==='player').map(R=>[R.stock,R.crew,R.sell,R.buy,R.fee,R.dev,R.bld]),pjList().length,typeof pjForm!=='undefined'?pjForm:0,coPk,coV,typeof uxMk!=='undefined'?uxMk:0,typeof coHSub!=='undefined'?coHSub:0,typeof coSec!=='undefined'?coSec:0,coSel,coHire,dockTab])),cohid:co.hidden,dt:dockTab,coTab})})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':900});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append('console: '+m.text[:200]) if m.type=='error' and 'Failed to load' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000);await pg.evaluate("__dg.ev('coDefault(S.player)')")
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    print('setup',await ev(SETUP))
    views=[]
    ONLY=os.environ.get('ONLY','')
    for sec,subs in [('overview',['summary','income']),('holdings',[]),('jobs',['crews','bm']),('products',['']),('identity',['profile','allegiance'])]:
      for sub in subs or ['']:
        views.append(('co',f"(()=>{{$('dock').hidden=true;$('company').hidden=false;coClick('uxgo','{sec}{':'+sub if sub else ''}');return 1}})()",f'{sec}/{sub}'))
    for hs in ['status','modules','market','crews','store']:
      views.append(('co',f"(()=>{{$('dock').hidden=true;$('company').hidden=false;coClick('uxgo','holdings:D:'+_A+':{hs}');return 1}})()",f'holdings/{hs}'))
    for hs in ['status','modules','market','crews','store','post']:
      views.append(('dock',f"(()=>{{$('company').hidden=true;S.player.docked='station';$('dock').hidden=false;dockTab='manage';coHSub='{hs}';renderDock();return 1}})()",f'manage/{hs}'))
    views=[v for v in views if ONLY in v[2]]
    dead=[];total=0
    for kind,nav,name in views:
      await ev(nav);root='#company' if kind=='co' else '#dock'
      n=await ev(f"document.querySelectorAll('{root} button:not([disabled])').length")
      for i in range(n):
        await ev(nav)
        lab=await ev(f"(()=>{{const b=document.querySelectorAll('{root} button:not([disabled])')[{i}];return b?(b.textContent.trim().slice(0,30)+' ['+(b.dataset.co||b.dataset.act||b.dataset.close||'')+':'+(b.dataset.arg||'')+']'):null}})()")
        if not lab:continue
        if any(x in lab for x in ['Close','Save & quit','Launch','Let go','[quit','[launch','[close','[repair']):continue
        before=await ev(SNAP);e0=len(errs)
        await ev(f"(()=>{{const b=document.querySelectorAll('{root} button:not([disabled])')[{i}];b.click();return 1}})()");await pg.wait_for_timeout(30)
        after=await ev(SNAP);total+=1
        if before==after or len(errs)>e0:dead.append((name,lab,errs[e0:e0+1]))
    print('clicked',total)
    for d in dead:print('DEAD',d)
    print('errors',errs[:5]);await b.close()
asyncio.run(main())
