# the regrouped Company screen (Overview, Holdings, Jobs, Products, Identity) and the dock's Manage tab at your own base:
# every section and base view renders without errors, the market filters narrow the list, a crew's job changes from
# Crews & guards, Hire goes to the hire form, the dock's Manage replaces Works/Jobs/Company; the ledger stays exact
import asyncio,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_SHOTS','/tmp/coux')
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b:'exact'})()"""
async def main():
  os.makedirs(OUT,exist_ok=True)
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':900});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000);await pg.evaluate("__dg.ev('coDefault(S.player)')")
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    txt=lambda:ev("$('coBody').innerText.replace(/\\n/g,' | ').slice(0,160)")
    async def shot(n):await pg.wait_for_timeout(150);await pg.screenshot(path=f'{OUT}/{n}.png')
    print('setup',await ev("""(()=>{const P=S.player;undock();P.rp=5000;transfer('halcyon','player',20000);const ids=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]);const a=ids[0],c=ids[1];
      for(const sid of[a,c]){exitSector();P.sector=sid;P.docked=null;enterSector(sid);devLedger(()=>{P.cargo={frame:2}});depFresh(P)}
      const R=S.stations[a];devLedger(()=>{inv.addAll(R.stock,{keel:1,frame:4,seal:1,plate:60,coil:8,fe:300,cu:120})});dockAction('staup',a);for(const Q of Object.values(S.stations))if(Q.owner==='player')Q.recr=9;window._A=a;window._C=c;
      R.crew=[{id:S.nextId++,name:'Dorran Sorel',cls:'prospector',job:'mine',laid:false,hired:S.T},{id:S.nextId++,name:'Kessa Vahl',cls:'striker',job:'guard',laid:false,hired:S.T}].filter(x=>CLASSES[x.cls]);
      R.sell={fe:100};R.buy={plate:80};
      if(typeof coMake==='function'){const ps=Object.keys(PLANETS).find(s=>!coOf(s)&&PLANETS[s].type!=='gas');if(ps){const c=devLedger(()=>coMake('player',ps,3,0,{}));}}
      $('company').hidden=false;coTab='holdings';coSec=null;coUxTab=null;renderCompany();return dockErr})()"""))
    print('sections',await ev("[...$('coTabs').children].map(b=>b.textContent+(b.getAttribute('aria-selected')==='true'?'*':'')).join(',')"))
    for sec in ['overview','holdings','jobs','products','identity']:
      await ev(f"coClick('sec','{sec}')");print(sec,await txt());await shot('sec_'+sec)
    await ev("coClick('uxgo','overview:income')");print('income',await txt());await shot('overview_income')
    await ev("coClick('uxgo','identity:allegiance')");print('allegiance',await txt())
    await ev("coClick('uxgo','jobs:bm')");print('bm',await txt())
    await ev("coClick('uxgo','holdings:D:'+_A+':status')")
    for v in ['status','modules','market','crews','store']:
      await ev(f"coClick('hsub','{v}')");print('base',v,await ev("$('coBody').querySelector('.codet').innerText.replace(/\\n/g,' | ').slice(0,180)"));await shot('base_'+v)
    await ev("coClick('hsub','market')")
    print('market rows trading',await ev("$('uxMkList').querySelectorAll('.uxmk').length"))
    await ev("coClick('uxmk','mode:all')");print('all',await ev("$('uxMkList').querySelectorAll('.uxmk').length"))
    await pg.fill('#uxMkQ','ferr');print('search ferr',await ev("[...$('uxMkList').querySelectorAll('.uxmk')].map(r=>r.innerText.split('\\n')[0]).join(',')"),'focus',await ev("document.activeElement.id"))
    await ev("renderCompany()");print('focus after redraw',await ev("document.activeElement.id"),await ev("$('uxMkQ').value"))
    await ev("coClick('uxmk','clear')");await ev("coClick('uxmk','kind:comp')");await ev("coClick('uxmk','mode:all')");print('components',await ev("$('uxMkList').querySelectorAll('.uxmk').length"));await shot('base_market_filtered')
    print('mkset',await ev("(()=>{coClick('mkset',_A+':fe:sell:120');return JSON.stringify(S.stations[_A].sell)})()"))
    print('crew job',await ev("(()=>{coClick('hsub','crews');const b=document.querySelector('#coBody [data-co=crewjob][data-arg$=\":idle\"]');b.click();return S.stations[_A].crew.map(c=>c.job).join(',')})()"))
    print('hire inline',await ev("(()=>{const n=S.stations[_A].crew.length;const b=document.querySelector('#coBody [data-co=crewhire]:not([disabled])');if(!b)return 'no hire button';b.click();return n+' -> '+S.stations[_A].crew.length+' '+$('coErr').textContent})()"))
    cols=await ev("uxCols(S.player).length");print('colonies',cols)
    if cols:
      await ev("coClick('uxgo','holdings:C:'+uxCols(S.player)[0].id+':status')");print('colony',await ev("$('coBody').querySelector('.codet').innerText.replace(/\\n/g,' | ').slice(0,160)"));await shot('base_colony')
    await ev("coClick('uxgo','overview:summary')");await shot('overview_after')
    # the dock at your own base
    print('dock',await ev("""(()=>{$('company').hidden=true;const P=S.player;exitSector();P.sector=_A;enterSector(_A);P.docked='station';dockTab='works';$('dock').hidden=false;renderDock();return dockTab+' | '+[...document.querySelectorAll('#dTabs button')].map(b=>b.textContent).join(',')})()"""))
    for v in ['status','modules','market','crews','store','post']:
      r=await ev(f"(()=>{{const b=document.querySelector('#dcoBody [data-co=hsub][data-arg={v}]');if(!b)return'MISSING';b.click();return $('dBody').innerText.replace(/\\n/g,' | ').slice(0,140)}})()");print('manage',v,r);await shot('dock_'+v)
    await ev("(()=>{const b=document.querySelector('#dcoBody [data-co=hsub][data-arg=market]');b.click()})()")
    await pg.fill('#uxMkQ','pla');print('dock search',await ev("[...$('uxMkList').querySelectorAll('.uxmk')].map(r=>r.innerText.split('\\n')[0]).join(',')"),await ev("document.activeElement.id"))
    print('dock build module',await ev("(()=>{const b=document.querySelector('#dcoBody [data-co=hsub][data-arg=modules]');b.click();const x=document.querySelector('#dBody [data-act=dev]:not([disabled])');if(!x)return'none enabled';x.click();return $('dErr').textContent})()"))
    print('ledger',await ev(LED));print('errors',errs[:6]);await b.close()
asyncio.run(main())
