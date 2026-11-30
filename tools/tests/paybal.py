# pay by activity and risk (29 Nov 2026): Freight jobs (offers sized to the hold, loading real goods from the store, unsellable,
# delivered and paid on docking at the destination, dropped only at the origin, dangerous routes paying 1.6x), the hauler fee
# retune, rare ores cutting slower, bounties x BOUNTY_K, survey data by band; the ledger stays exact throughout; screenshot
import asyncio,os
from playwright.async_api import async_playwright
G='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
LED="(()=>{const L=ledger();for(const e of RAWS)if(Math.abs(L.tot[e]-S.ledger0.tot[e])>1e-6)return 'DRIFT '+e+' '+(L.tot[e]-S.ledger0.tot[e]);return Math.abs(L.credits-S.ledger0.credits)<1e-6?'exact':'credits '+(L.credits-S.ledger0.credits)})()"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':900});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and 'Failed to load' not in m.text else None)
    await pg.goto(G+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("undock()");await pg.wait_for_timeout(400)
    await ev("(()=>{devToggle();$('devFac').value='halcyon';devShips();$('devShip').value='freighter';devDo('hull');devToggle()})()")
    sid=await ev("FAC_HOME('halcyon')")
    await ev(f"(()=>{{exitSector();S.player.sector='{sid}';enterSector('{sid}');S.player.docked='station';openDock('jobs')}})()");await pg.wait_for_timeout(500)
    print('hull',await ev("S.player.cls+' hold '+W.player.st.cargo"),await ev(LED))
    print('offers',await ev("frOffers(S.player.sector,S.player).map(o=>o.t+' t '+o.k+' → '+o.to+' '+o.h+'j '+(o.risky?'risky ':'')+o.pay+' cr').join(' | ')"))
    print('board rows',await ev("jobsList(dockCtx(),S.player,[]).filter(j=>String(j.id).startsWith('fr:')).length"))
    print('take',await ev("(()=>{const o=frOffers(S.player.sector,S.player)[0];dockAction('frtake',o.id);return dockErr+' | cargo '+JSON.stringify(S.player.cargo)})()"),await ev(LED))
    print('sell freight',await ev("(()=>{const x=S.player.frts[0];dockAction('sell',x.k+':'+x.n);return dockErr+' | still '+(S.player.cargo[x.k]||0)})()"),await ev(LED))
    await ev("renderDock()");await pg.wait_for_timeout(300)
    await ev("(()=>{const b=[...document.querySelectorAll('#dock .jbar [data-arg=haul]')][0];if(b)b.click()})()");await pg.wait_for_timeout(300)
    await ev("(()=>{const b=document.querySelector(`#dock [data-act=jsel][data-arg^='frm:']`);if(b)b.click()})()");await pg.wait_for_timeout(300);await pg.screenshot(path='/tmp/freight.png')
    print('deliver',await ev("(()=>{const x=S.player.frts[0],c0=S.player.credits;S.player.docked=null;exitSector();S.player.sector=x.to;enterSector(x.to);S.player.docked='station';openDock('home');return FEED.slice(-4).map(f=>JSON.stringify(f).slice(0,200)).join(' // ')+' || paid '+(S.player.credits-c0)+' of '+x.pay+' | left '+S.player.frts.length+' | cargo '+JSON.stringify(S.player.cargo)})()"),await ev(LED))
    print('drop at origin',await ev("(()=>{const o=frOffers(S.player.sector,S.player)[1]||frOffers(S.player.sector,S.player)[0];dockAction('frtake',o.id);const n=S.player.frts.length;dockAction('frdrop',o.id);return n+' → '+S.player.frts.length+' · '+dockErr+' · cargo '+JSON.stringify(S.player.cargo)})()"),await ev(LED))
    print('risky pays more',await ev("frPay(100,3,true)+' vs '+frPay(100,3,false)"))
    print('fees',await ev("JSON.stringify(HAUL_FEE)+' '+JSON.stringify(HAUL_MK)"))
    print('rare ore hard',await ev("['fe','cu','ir','xc','au','nu'].map(k=>k+' '+oreHard(k)).join(', ')"))
    print('bounty',await ev("BOUNTY_K+' · claim jobs '+FB.job"))
    print('survey bands',await ev("(()=>{const sid=Object.keys(PLANETS).find(s=>PLANETS[s].type==='gas');const L=prSites(sid);const by=[0,1,2].map(b=>{const i=L.findIndex(s=>s.m&&s.b===b);return i<0?'-':prDataPay([{x:{sid,i},s:L[i]}])});return sid+' upper/middle/deep: '+by.join(' / ')+(frRisk(sid)?' (risky system)':'')})()"))
    print('intel rates',await ev("'flip '+BCN_FLIP+' residual '+BCN_RES+'/min · mission '+BCN_MIS_PAY+' · anomaly '+ANOM_FEE+' · limpet '+JSON.stringify(PING_PAY)+' · seeder spot '+SPOT.pay+' · survey base '+JSON.stringify(PR.pay)+' bands '+BAND_K+' late '+SURV_LATE"))
    print('survey first vs late',await ev("(()=>{const sid=Object.keys(PLANETS).find(s=>PLANETS[s].type!=='gas');const L=prSites(sid);const s=L[0];const kn=s.kn;s.kn={};const a=prDataPay([{x:{sid,i:0},s}]);s.kn={halcyon:1};const b=prDataPay([{x:{sid,i:0},s}]);s.kn=kn;return a+' then '+b})()"))
    # a black-market run in a Hauler at a freeport: sized to the hold, paid by heat, delivered, ledger exact
    fp=await ev("Object.keys(S.stations).find(s=>S.stations[s].owner==='neutral'&&S.stations[s].kind==='free')")
    await ev(f"(()=>{{S.player.frts=[];exitSector();S.player.sector='{fp}';enterSector('{fp}');S.player.docked='station';S.player.cargo={{}};fixerTick();for(let i=0;i<30&&!(S.bm||[]).some(x=>x.from==='{fp}'&&!x.taken&&!x.kind);i++)fixerTick()}})()")
    print('bm board',await ev("jobsList(dockCtx(),S.player,[]).filter(j=>String(j.id).startsWith('bmr:')).map(j=>String(j.title).replace(/<[^>]+>/g,'')+' | '+j.pay+' | '+String(j.sub).replace(/<[^>]+>/g,'').slice(-30)).join(' || ')"))
    print('bm take',await ev("(()=>{const j=jobsList(dockCtx(),S.player,[]).find(j=>String(j.id).startsWith('bmr:'));if(!j)return'none';dockAction(j.btn[0],j.btn[1]);return dockErr+' | run '+JSON.stringify(S.player.run)})()"),await ev(LED))
    print('bm deliver',await ev("(()=>{const R=S.player.run;if(!R)return'no run';const c0=S.player.credits;S.econ.treasury.neutral=Math.max(S.econ.treasury.neutral,1e6);exitSector();S.player.sector=R.to;enterSector(R.to);S.player.docked='station';openDock('home');return 'paid '+(S.player.credits-c0)+' of '+R.pay+' · run '+!!S.player.run})()"))
    print('errors',errs[:4]);await b.close()
asyncio.run(main())
