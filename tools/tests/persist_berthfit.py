# Buying a hull berths the ship you fly (Matt, 12 Dec 2026), on the persistent test copy (test/index.html): the upgraded starter
# goes into the Hangar whole (grades and fit), the new hull comes with standard gear, flying and selling berthed ships keep or
# return their parts, a purchase that fails puts you back in your own ship, and the ledger stays exact throughout.
import asyncio,os,json
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
ST="JSON.stringify({cls:S.player.cls,tiers:S.player.tiers,fit:fitOf(S.player),ships:(S.player.ships||[]).map(r=>({cls:r.cls,tiers:r.tiers,fit:r.fit||null,at:r.at})),msg:dockErr,cr:S.player.credits})"
async def main():
  fails=[]
  def chk(name,ok,info=''):
    print(('PASS ' if ok else 'FAIL ')+name,info)
    if not ok: fails.append(name)
  async with async_playwright() as p:
    b=await p.chromium.launch(**({'executable_path':os.environ['DG_CHROME']} if os.environ.get('DG_CHROME') else {}),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await (await b.new_context(viewport={'width':1400,'height':860})).new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await pg.evaluate("localStorage.clear();document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    print('start',await ev("JSON.stringify({cls:S.player.cls,docked:S.player.docked,sec:S.player.sector,hulls:!!(dockCtx()||{}).hulls})"))
    # upgrade the starter: a system grade and a part grade, and plenty of credits and Rating
    await ev("(()=>{const P=S.player;devLedger(()=>{P.credits+=80000;P.tiers.weapon=2;const F=fitOf(P);F.g[0]=2});P.rp=1e7;S.ledger0=(()=>{const l=ledger();return{tot:l.tot,credits:l.credits}})();return 1})()")
    s0=json.loads(await ev(ST));print('before',json.dumps(s0)[:400])
    chk('ledger exact before',await ev(LED)=='exact')
    hull=await ev("(()=>{const P=S.player;return YARD_IDS.find(k=>k!==P.cls&&!START_HULLS.includes(k)&&hullRatingOK(P,k)&&!DOCKS_ONLY.includes(k)&&k!=='corvette')})()")
    print('buying',hull)
    await ev("(()=>{const c=dockCtx(),P=S.player;devLedger(()=>{for(const k in baseKit())for(const st of kitSrcs(c.storage,c.wallet,c.market))delete st[k]});return 1})()")
    s=json.loads(await ev(f"(()=>{{dockAction('hull','{hull}');return {ST}}})()"));print('after buy',json.dumps(s)[:700])
    chk('flying the new hull',s['cls']==hull,s['msg'])
    chk('new hull: grade 1 systems',all(v<=1 for v in s['tiers'].values()))
    chk('new hull: standard parts at grade 1',all((g or 1)==1 for g in s['fit']['g']+s['fit']['ug']) and not any(s['fit'].get('wi') or []))
    old=[r for r in s['ships'] if r['cls']==s0['cls']]
    chk('old ship berthed whole',len(old)==1 and old[0]['tiers'].get('weapon')==2 and old[0]['fit'] and old[0]['fit']['g'][0]==2,json.dumps(old)[:300])
    chk('message says berthed','berthed in the Hangar' in s['msg'],s['msg'])
    lg=await ev(LED);chk('ledger exact after the buy',lg=='exact',lg)
    # fly the old ship again: its fit comes back, the bought hull is berthed with its own fit
    i=await ev(f"hgHere(S.player).findIndex(r=>r.cls==='{s0['cls']}')")
    s=json.loads(await ev(f"(()=>{{dockAction('bfly','{i}');return {ST}}})()"));print('after bfly',json.dumps(s)[:500])
    chk('back in the upgraded starter with its fit',s['cls']==s0['cls'] and s['tiers'].get('weapon')==2 and s['fit']['g'][0]==2,s['msg'])
    nb=[r for r in s['ships'] if r['cls']==hull];chk('bought hull berthed with its fit',len(nb)==1 and nb[0]['fit'] is not None)
    lg=await ev(LED);chk('ledger exact after flying the berthed ship',lg=='exact',lg)
    # a purchase that fails leaves you in your own ship
    s=json.loads(await ev(f"(()=>{{const P=S.player;const c0=P.credits;devLedger(()=>{{P.credits=0}});S.ledger0=(()=>{{const l=ledger();return{{tot:l.tot,credits:l.credits}}}})();dockAction('hull','{hull}');return {ST}}})()"));print('broke',s['msg'])
    chk('refused purchase (no credits): back in the upgraded starter',s['cls']==s0['cls'] and s['tiers'].get('weapon')==2 and s['fit']['g'][0]==2 and len(s['ships'])==1,s['msg'])
    lg=await ev(LED);chk('ledger exact after a refused purchase',lg=='exact',lg)
    # sell the berthed hull: its parts go to the Hangar
    j=await ev(f"hgHere(S.player).findIndex(r=>r.cls==='{hull}')")
    s=json.loads(await ev(f"(()=>{{dockAction('bsell','{j}');return {ST}}})()"));print('sold',s['msg'])
    chk('berthed hull sold',not any(r['cls']==hull for r in s['ships']),s['msg'])
    lg=await ev(LED);chk('ledger exact after selling a berthed ship',lg=='exact',lg)
    # storing the upgraded starter: it keeps its fit; the fresh starter comes standard
    s=json.loads(await ev(f"(()=>{{dockAction('bstore','');return {ST}}})()"));print('stored',s['msg'])
    st=[r for r in s['ships'] if r['cls']==s0['cls']]
    chk('stored ship keeps its fit',len(st)==1 and st[0]['fit'] and st[0]['fit']['g'][0]==2,s['msg'])
    chk('fresh starter at grade 1',all((g or 1)==1 for g in s['fit']['g']))
    lg=await ev(LED);chk('ledger exact after storing',lg=='exact',lg)
    note=await ev("(()=>{dockTab='ship';renderDock();const n=[...$('dBody').querySelectorAll('.note')].map(x=>x.textContent).find(t=>/Starter hulls are free/.test(t))||'';return n})()")
    chk('Hulls note describes berthing','berths the ship you fly' in note and 'trades a bought hull' not in note,note[:160])
    print('errors',errs[:4]);await b.close()
  print('RESULT', 'all passed' if not fails else 'FAILED: '+', '.join(fails))
asyncio.run(main())
