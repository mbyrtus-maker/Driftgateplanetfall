# A posted job's contractor is never stuck "live" without a ship (Matt, 11 Dec 2026): after a reload the run flies on and
# delivers; a live ship is not doubled; the Company Jobs page shows where the contractor is, not 10^12 s. Runs on test/index.html.
import asyncio,os,json,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':900});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load' not in m.text else None)
    await pg.goto(GAME+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    r0=await ev(r"""(()=>{const P=S.player;devLedger(()=>{P.credits+=160000});let hh=40;while(coHueClash(hh))hh+=11;coSave(P,`name=Tester%20Works;logo=2;design=2;hue=${hh};tx=0.05;svc=100;dock=0`);undock();const sid=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id])[0];exitSector();P.sector=sid;P.docked=null;enterSector(sid);devLedger(()=>{P.cargo={kit_depot:1}});depFresh(P);window._S=sid;devLedger(()=>{S.econ.treasury[P.co.w]+=60000});
      dockAction('pjpost',sid+':supply:wire:20:medium');const j=pjList()[pjList().length-1];j.claimAt=S.T;
      for(let i=0;i<400;i++){S.T+=1;strategicTick(1);const r=j.run!=null&&pjRunOf(j.run);if(r&&r.live)break}const r=pjRunOf(j.run);
      if(!r||!r.live)return 'not live: '+JSON.stringify({st:j.state,r,msg:j.msg});
      for(let i=0;i<5;i++){S.T+=1;strategicTick(1)}const ships=Object.values(WORLDS).reduce((a,w)=>a+w.ents.filter(e=>e.pjRun===r.id).length,0);
      coPk.crews='all';const pg=jbHtml(P);const txt=/\d{6,}:\d\d left/.test(pg)?'BAD':(pg.match(/an independent · ([^<]*)/)||[])[1];
      if(ships!==1||txt==='BAD')return 'FAIL live ship '+ships+' text '+txt;
      const c=serialize();c.player.sector=Object.keys(S.sectors).find(s=>s!==sid&&!(r.path||[]).includes(s)&&S.stations[s]&&S.stations[s].owner==='neutral')||c.player.sector;c.player.docked=null;window._J=j.id;window._C=c;
      return 'ok   live ship stays single, the Jobs page says: '+txt+'; load in save '+JSON.stringify(c.pjRuns.find(x=>x.id===r.id).load)})()""")
    print(r0)
    if r0.startswith('FAIL') or r0.startswith('not live'):
      print('FAILED');await b.close();return
    print(await ev("(()=>{try{for(const k in WORLDS)delete WORLDS[k];W=null;LW=null;startWith(_C)}catch(e){return 'ERR '+e.message}return 'reloaded at '+S.player.sector})()"))
    await pg.wait_for_timeout(1500)
    r=await ev("""(()=>{const j=pjList().find(x=>x.id===_J);const out=[];for(let i=0;i<1200;i++){S.T+=1;strategicTick(1);if(j.state==='done')break}const r=j.run!=null&&pjRunOf(j.run);return JSON.stringify({st:j.state,msg:j.msg,r:r&&{live:r.live,sec:r.sector,leg:r.leg,load:r.load},stock:S.stations[_S].stock.wire||0,ships:Object.values(WORLDS).map(w=>w.sid+':'+w.ents.filter(e=>e.pjRun).length)})})()""")
    print(r);o=json.loads(r);ok=o['st']=='done' and 'brought in' in (o['msg'] or '')
    print(('ok   ' if ok else 'FAIL ')+'after a reload, the stuck contractor flies on and delivers');print('ok   no errors' if not errs else 'FAIL errors '+str(errs[:3]))
    print('ALL OK' if ok and not errs else 'FAILED');await b.close()
asyncio.run(main())
