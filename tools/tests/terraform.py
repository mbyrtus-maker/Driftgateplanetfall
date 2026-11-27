# terraforming: starting tiers, needs and caps by tier, building an engine from the store, the run burning gases, the tier
# change, Lab halving the time, bombardment wiping progress, the AI building one; the ledger stays exact
import asyncio,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(!(Math.abs(l.tot[e]-S.ledger0.tot[e])<1e-6))b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(undock(),1)")
    print('tiers',await ev("Object.keys(PLANETS).filter(pfSolid).map(s=>PLANETS[s].name+':'+TF.name[tfTier(s)]).join(' ')"))
    print('needs',await ev("""(()=>{const c=S.cols.find(c=>tfTier(c.sid)===0);return c.name+' food/h '+coRate(c,'food').toFixed(2)+' (base '+(CO.need.food*c.pop).toFixed(2)+')'})()"""))
    # build an engine on a rock-world colony made ours, run it with gas in stock
    print('build',await ev("""(()=>{const c=S.cols.find(c=>tfTier(c.sid)===0);window._c=c;c.owner='player';c._own='player';c.stage=2;c.pop=40;S.player.colId=c.id;const a=tfBuild(c);devLedger(()=>{for(const k in TF.build)inv.add(c.store,k,TF.build[k]+40);for(const g of['hl','kr','nt'])inv.add(c.store,g,400);for(const k of coNeeds(c))inv.add(c.store,k,500)});const b2=tfBuild(c);return a+' | '+b2})()"""))
    print('ledger',await ev(LED))
    print('1h',await ev("""(()=>{for(let i=0;i<360;i++){S.T+=10;strategicTick()}const E=_c.tf;return Math.round(E.prog*100)+'% '+E.why+' gas left hl '+_c.store.hl+' kr '+_c.store.kr+' nt '+_c.store.nt})()"""))
    print('bomb',await ev("""(()=>{const w=pwOf(_c.sid);w.war={ph:'siege',att:'varkesh',def:'player',z:[{d:1}],fort:0,bombN:0,as:{}};pwBomb(_c,w,'varkesh',.1);w.war=null;return 'progress '+_c.tf.prog})()"""))
    print('lab 1h',await ev("""(()=>{const L=S.cols.find(x=>x!==_c);L.owner='player';L._own='player';L.stage=2;L.role='lab';for(let i=0;i<360;i++){S.T+=10;strategicTick();devLedger(()=>{for(const k of coNeeds(_c))if((_c.store[k]||0)<50)inv.add(_c.store,k,100);if((_c.store.plate||0)<20)inv.add(_c.store,'plate',50)})}return Math.round(_c.tf.prog*100)+'% '+_c.tf.why+' tier '+TF.name[tfTier(_c.sid)]})()"""))
    print('finish',await ev("""(()=>{devLedger(()=>{for(const g of['hl','kr','nt'])inv.add(_c.store,g,400)});for(let i=0;i<720&&tfTier(_c.sid)===0;i++){S.T+=10;strategicTick();devLedger(()=>{for(const k of coNeeds(_c))if((_c.store[k]||0)<50)inv.add(_c.store,k,100);if((_c.store.plate||0)<20)inv.add(_c.store,'plate',50)})}return 'tier '+TF.name[tfTier(_c.sid)]+' next step '+JSON.stringify(tfStep(_c))+' look '+JSON.stringify(pfLookOf(_c.sid).hor)})()"""))
    print('ledger',await ev(LED))
    print('ai',await ev("""(()=>{const c=S.cols.find(c=>FAC_IDS.includes(c.owner)&&pfSolid(c.sid));c.stage=2;const st=S.econ.stock[c.owner];devLedger(()=>{for(const g of['hl','kr','nt','sv'])inv.add(st,g,800);for(const k in TF.build)inv.add(st,k,TF.build[k])});tfAi();tfAi();return c.name+' engine '+!!c.tf+' convoy '+haulBusy('tf:'+c.id)})()"""))
    print('ledger',await ev(LED))
    print('errors',errs[:3]);await b.close()
asyncio.run(main())
