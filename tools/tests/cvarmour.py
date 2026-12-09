# the Corvette's Armour Bay (9 Dec 2026): fabricated with the ledger exact, fitted at a dock, its stats on the flown ship
# (+25% hull and shields, +.04 damage reduction, mass 3 each, stacking), drawn on its socket, and on an AI corvette's fit
import asyncio,os
from playwright.async_api import async_playwright
G='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b:'exact'})()"""
ST="""(()=>{const s=W.player.st;return Math.round(s.hull)+' hull, '+Math.round(s.sCap)+' shield, dr '+(s.dr||0).toFixed(2)+', '+Math.round(s.maxSpd)+' m/s'})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':900});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and 'Failed to load' not in m.text else None)
    await pg.goto(G+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c);ok=[]
    def chk(name,cond,info=''):ok.append(bool(cond));print(('PASS ' if cond else 'FAIL ')+name,info)
    await ev("(()=>{devLedger(()=>{S.player.credits+=80000;S.player.lvl=8});return 1})()");await ev("(()=>{pxOf(S.player).plv=8;return 1})()")
    r=await ev("(()=>{dockErr='';dockAction('hull','corvette');return S.player.cls+' | '+dockErr})()")
    chk('in a corvette',r.startswith('corvette'),r)
    await ev("(()=>{devLedger(()=>{const v=S.player.vault||{};inv.add(v,'plate',40);inv.add(v,'lattice',6);inv.add(v,'coil',6)});return 1})()")
    r=await ev("(()=>{dockErr='';for(let i=0;i<3;i++)dockAction('make','cv_armour:1');return dockErr+' | '+countIn('cv_armour',[S.player.cargo,S.player.vault])})()")
    chk('fabricate 3',r.endswith('| 3'),r);chk('ledger after fabricate',await ev(LED)=='exact')
    s0=await ev(ST)
    fits=[]
    for i in range(3):
      fits.append(await ev(f"(()=>{{dockErr='';dockAction('cvfit','{i}:armour');return dockErr}})()"));
    chk('fit 3 (they stack)',await ev("JSON.stringify(S.player.cvm)")=='["armour","armour","armour"]',fits[-1])
    await ev("(()=>{dockTab='upg';renderDock();return 1})()")
    chk('loadout box lists it','Armour Bay' in await ev("(document.querySelector('#dBody .cvfit')||{}).textContent||''"))
    await ev("(()=>{undock();return 1})()");await pg.wait_for_timeout(800)
    s3=await ev(ST);print('bare:',s0,'| three bays:',s3)
    k=await ev("(()=>{const b=shipStats(S.player.faction,'corvette',S.player.tiers,S.player.tune),s=W.player.st;return [s.hull/b.hull,s.sCap/b.sCap,s.dr-(b.dr||0)].map(x=>+x.toFixed(3))})()")
    chk('stats +75% hull, +75% shield, +.12 dr',k==[1.75,1.75,0.12],str(k))
    chk('pod drawn',await ev("mdlHas('cvp_armour')"))
    chk('ledger fitted',await ev(LED)=='exact')
    await ev("(()=>{dockAction&&0;return 1})()")
    r=await ev("(()=>{devToggle();$('devSide').value='varkesh';$('devSide').dispatchEvent(new Event('change'));const s=[...document.querySelectorAll('#devCvm select')];s.forEach(x=>{x.value='armour'});$('devCvN').value=1;devDo('cvE');const e=W.ents.filter(x=>x.cls==='corvette'&&!x.isPlayer).pop();devToggle();return $('devMsg').textContent+' | '+JSON.stringify(e&&e.cvm)+' hull '+Math.round(e&&e.st.hull)})()");chk('AI corvette with three Armour Bays','"armour","armour","armour"' in r,r)
    await pg.wait_for_timeout(5000)
    chk('ledger end',await ev(LED)=='exact');chk('no errors',not errs,str(errs[:3]))
    print('ALL PASS' if all(ok) else 'SOME FAILED');await b.close()
asyncio.run(main())
