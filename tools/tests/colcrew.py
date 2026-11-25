# crews and posted jobs at your colony: hire a hauler and a fighter there (not a miner), the hauler's supply run buys what the
# colony is shortest of and brings it home, guards slow a siege, Supply/Sell/Guard jobs post and finish (no Mine), the
# Holdings colony views and the colony dock's Manage tab render, and the ledger stays exact
import asyncio,os,json
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits).toFixed(0));return b.length?'DRIFT '+b:'exact'})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':900});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append('console: '+m.text[:200]) if m.type=='error' and 'Failed to load' not in m.text else None)
    await pg.goto(GAME+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("coDefault(S.player)")
    print('colony',await ev("""(()=>{const P=S.player;P.rp=5000;devLedger(()=>{P.credits+=60000});const ps=Object.keys(PLANETS).find(s=>!coOf(s)&&PLANETS[s].type!=='gas'&&!(S.stations[s]&&hostile(sideNorm('player'),S.stations[s].owner)));const c=devLedger(()=>{const c=coMake('player',ps,3,0,{});inv.add(c.store,'plate',20);inv.add(c.store,'food',2);return c});window._C=c;c.recr=4;return c.name+' '+ps+' key '+ccKey(c)})()"""))
    K="ccKey(_C)"
    print('hire miner',await ev(f"(()=>{{dockAction('crewhire',{K}+':skiff');return dockErr}})()"))
    print('hire hauler',await ev(f"(()=>{{dockAction('crewhire',{K}+':courier');return dockErr}})()"))
    print('hire fighter',await ev(f"(()=>{{dockAction('crewhire',{K}+':interceptor');return dockErr}})()"))
    print('crew',await ev("JSON.stringify(_C.crew.map(m=>m.cls+':'+m.job))"),await ev(LED))
    print('fighter to guard',await ev(f"(()=>{{dockAction('crewjob',{K}+':'+_C.crew[1].id+':guard');return dockErr+' k='+ccGuardK(_C).toFixed(2)}})()"))
    print('supply run',await ev("""(()=>{const f0=_C.store.food||0;for(let i=0;i<40;i++){S.T+=DEP.crewT;crewTick()}return JSON.stringify({food:[f0,_C.store.food||0],med:_C.store.med||0,plate:_C.store.plate||0,runs:ccRuns().length,eco:(_C.eco||[]).slice(-3).map(e=>e.w)})})()"""),await ev(LED))
    print('post mine',await ev(f"(()=>{{dockAction('pjpost',{K}+':mine:ore:20:medium');return dockErr}})()"))
    print('post supply',await ev(f"(()=>{{dockAction('pjpost',{K}+':supply:med:10:fast');return dockErr}})()"))
    print('post sell',await ev(f"(()=>{{dockAction('pjpost',{K}+':haul:plate:5:fast');return dockErr}})()"))
    print('post guard',await ev(f"(()=>{{dockAction('pjpost',{K}+':guard:x:0:fast');return dockErr}})()"))
    print('jobs run',await ev(f"""(()=>{{for(let i=0;i<200;i++){{S.T+=10;pjTick()}}return JSON.stringify(pjList().filter(j=>j.sid==={K}).map(j=>pjTitle(j)+' → '+j.state+' '+(j.msg||'')))}})()"""),await ev(LED))
    print('holdings views',await ev("""(()=>{$('company').hidden=false;const out=[];for(const v of['status','store','crews','post']){coClick('uxgo','holdings:C:'+_C.id+':'+v);out.push(v+':'+$('coBody').querySelector('.codet').innerText.slice(0,70).replace(/\\n/g,' | '))}return out.join(' ### ')})()"""))
    await pg.screenshot(path='/tmp/colcrew_post.png')
    print('company hire button',await ev("(()=>{coClick('uxgo','holdings:C:'+_C.id+':crews');const b=document.querySelector('#coBody [data-co=crewhire]:not([disabled])');const n=_C.crew.length;b.click();return n+' -> '+_C.crew.length+' '+$('coErr').textContent})()"))
    await ev("(()=>{coClick('uxgo','holdings:C:'+_C.id+':crews');return 1})()");await pg.screenshot(path='/tmp/colcrew_crews.png')
    # guards at the gate: in the colony's system the guard flies at the ring
    print('guard at gate',await ev("""(()=>{$('company').hidden=true;$('dock').hidden=true;const P=S.player,c=_C;if(P.docked)undock();exitSector();P.sector=c.sid;P.docked=null;enterSector(c.sid);crewSync();const g=pfGeo(c.sid);return JSON.stringify(W.ents.filter(e=>e.crewId&&e.alive).map(e=>e.job+'@'+Math.round(d3(e,g.ring))+'m'))})()"""))
    await pg.wait_for_timeout(3000)
    print('  after 3 s',await ev("(()=>{const g=pfGeo(_C.sid);return JSON.stringify(W.ents.filter(e=>e.crewId&&e.alive&&e.job==='guard').map(e=>Math.round(d3(e,g.ring))+'m'))})()"))
    # recruits: a depot elsewhere has none; take them aboard at the colony, dock at the depot, hire from the ship; let go returns one
    print('depot elsewhere',await ev("""(()=>{const P=S.player,sid=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]&&id!==_C.sid)[0];exitSector();P.sector=sid;P.docked=null;enterSector(sid);devLedger(()=>{P.cargo={kit_depot:1}});depFresh(P);window._D=sid;dockAction('crewhire',sid+':courier');return dockErr})()"""))
    print('take aboard',await ev("""(()=>{const P=S.player,c=_C;exitSector();P.sector=c.sid;enterSector(c.sid);P.docked='col';P.colId=c.id;c.recr=3;dockAction('crpaboard','5');return dockErr+' aboard='+P.crewAboard})()"""))
    print('hire at depot from ship',await ev("""(()=>{const P=S.player;undock();exitSector();P.sector=_D;enterSector(_D);P.docked='station';dockAction('crewhire',_D+':courier');const a=dockErr;dockAction('crpashore');return a+' | '+dockErr+' quarters='+S.stations[_D].recr})()"""))
    print('let go returns',await ev("""(()=>{const R=S.stations[_D],id=R.crew[0].id;dockAction('crewfire',_D+':'+id);return dockErr+' quarters='+R.recr})()"""))
    print('power colony recruit',await ev("""(()=>{const P=S.player,c=S.cols.find(x=>FAC_IDS.includes(x.owner));c.recr=5;P.stand[c.owner]=20;undock();exitSector();P.sector=c.sid;enterSector(c.sid);P.docked='col';P.colId=c.id;P.crewAboard=0;const cr=P.credits;dockAction('crpaboard','2');return dockErr+' paid '+(cr-P.credits)})()"""))
    print('recruits grow',await ev("(()=>{const c=_C;c.recr=0;devLedger(()=>{c.store.food=50});for(let i=0;i<360;i++)recTick();return c.recr.toFixed(2)+' of '+CRQ.cap[c.stage]})()"))
    print('dock manage',await ev("""(()=>{$('company').hidden=true;const P=S.player,c=_C;if(P.docked)undock();exitSector();P.sector=c.sid;enterSector(c.sid);P.docked='col';P.colId=c.id;$('dock').hidden=false;dockTab='manage';coHSub='crews';renderDock();return dockTab+' | '+[...document.querySelectorAll('#dTabs button')].map(b=>b.textContent).join(',')+' | '+$('dBody').innerText.slice(0,120).replace(/\\n/g,' | ')})()"""))
    print('ledger',await ev(LED));print('errors',errs[:5]);await b.close()
asyncio.run(main())
