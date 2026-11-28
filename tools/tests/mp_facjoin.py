# usage: python3 tools/tests/mp_facjoin.py $PWD/index.html  (needs Playwright with Chromium)
# 28 Nov 2026: a guest applies to the host's declared faction over the faked link, the host accepts, the guest sees its
# membership; then leaves. Harness from mp_pilotxp.py.
# Beyond, 4 Nov 2026: a guest plays over the faked link. Combat through the real input path (the guest aims and holds fire;
# the host fires its guns, the raider dies, a power pays the bounty); drones (a Light Miner taken at the yard comes with its
# controller and drones, they launch on the host and show on the guest, lost ones refill at Rearm when it docks); every dock menu on the guest's screen (Market categories, Fabricate, Loadout's parts and Fit, the shipyard
# dropdown, Hangar, Jobs, Allegiance), Comms Jobs here in flight and the Company screen; no errors; the ledger stays exact
import asyncio,json,sys
from playwright.async_api import async_playwright
FILE=sys.argv[1]
LINK=r"""(to)=>{window.__mk=(peer,fn)=>({peer,open:true,dead:false,parts:{},n:'',r:{readyState:'open',send:s=>fn(s)},u:{readyState:'open',send:s=>fn(s)},pc:{close(){},connectionState:'connected'}});return 1}"""
async def boot(ctx,name,errs):
  pg=await ctx.new_page();pg.on('pageerror',lambda e:errs.append(name+': '+str(e.stack)[:500]))
  pg.on('console',lambda m:errs.append(name+' console: '+m.text[:400]) if m.type in ('error','warning') and 'TUNNEL' not in m.text and 'fonts' not in m.text else None)
  await pg.goto('file://'+FILE+'?name='+name,timeout=400000);await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=400000)
  await pg.evaluate("c=>__dg.ev(c)",f"(()=>{{$('mpName').value='{name}';legGrant('{name}','halcyon',true,'interceptor',null);if('{name}'==='Clie'){{const d=legLoad(),r=legRec('Clie',d);r.px={{xp:1234,plv:4,into:100,tok:2,perk:{{dmg:2}},ach:{{signed:1}},cnt:{{}},log:[]}};legSave(d)}}return 1}})()")
  return pg
async def ev(pg,code):
  return await pg.evaluate("c=>__dg.ev(c)",code)
async def main():
  errs=[]
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
    H=await boot(await b.new_context(viewport={'width':1200,'height':800}),'Hosty',errs);C=await boot(await b.new_context(viewport={'width':1200,'height':800}),'Clie',errs)
    async def toC(s):
      try:await C.evaluate("d=>{if(window.MPHOST_READY)__dg.ev('linkRecv(MP.host,'+JSON.stringify(d)+')')}",s)
      except Exception as e:errs.append('relay->C '+str(e)[:200])
    async def toH(s):
      try:await H.evaluate("d=>__dg.ev('linkRecv(window.__HL,'+JSON.stringify(d)+')')",s)
      except Exception as e:errs.append('relay->H '+str(e)[:200])
    await H.expose_function('__toClient',toC);await C.expose_function('__toHost',toH)
    await H.evaluate(LINK);await C.evaluate(LINK)
    print('host:',await ev(H,"(()=>{MP.pid='hostpid1';MP.name='Hosty';MP.code='crew';MP.cl={};MP.rp={};MP.inp={};MP.roster=[];hostBegin(false);selFac='halcyon';mpLaunch('halcyon','interceptor','mw');window.__HL=__mk('cli',s=>__toClient(s));return JSON.stringify({sworn:S.player.sworn,home:S.player.home,sector:S.player.sector})})()"))
    await H.wait_for_timeout(1500)
    await ev(C,"(()=>{NET.on=true;NET.cl=true;NET.host=false;MP.pid='clipid1';NET.me=MP.pid;MP.name='Clie';MP.code='crew';MP.roster=[];MP.host=__mk('host',s=>__toHost(s));window.MPHOST_READY=1;linkUp(MP.host);return 1})()")
    await C.wait_for_timeout(2500)
    await ev(C,"(()=>{selFac='varkesh';mpLaunch('varkesh','interceptor','ew');return 1})()");await C.wait_for_timeout(4000)
    G=lambda c:ev(C,c)
    Hh=lambda c:ev(H,c)
    LED="(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(1));return b.length?'DRIFT '+b:'exact'})()"
    print('guest joined:',await G("(()=>JSON.stringify({running,fac:S.player.faction,cls:S.player.cls,sector:S.player.sector,docked:S.player.docked,fit:fitOf(S.player).w}))()"))
    hk=await Hh("pkeyOf(S.player)")
    print('host key',hk,'| declare:',await Hh("(()=>{window._ms=myStations;myStations=Q=>Q===S.player?[{sid:'x'}]:[];S.player.decl={name:'Hosty Free Company',T:S.T};S.player.props=[];fsInit(S.player);return S.player.decl.name})()"))
    for i in range(30):
      await C.wait_for_timeout(1000)
      if await G("fjFounders().length>0"):break
    print('decl reached guest after ~',i+1,'s')
    print('guest debug:',await G("JSON.stringify({sworn:S.player.sworn,decl:!!S.player.decl,fmem:S.player.fmem||null,pilots:Object.keys(S.pilots||{}),founders:fjFounders().map(F=>F.name),unb:!!S.unb,tr:!!S.training})"))
    print('guest sees faction to apply to:',await G("allegianceHtml(S.player).includes('Apply to join')"))
    print('guest applies:',await G(f"(()=>{{coClick('fjoin','{hk}');return coErr}})()"))
    await C.wait_for_timeout(2500)
    print('host apps:',await Hh("JSON.stringify((S.player.decl.apps||[]).map(a=>a.k+':'+a.name))"))
    print('host accepts:',await Hh("(()=>{dockAction('fapp','clipid1:y');return dockErr+' | guest fmem='+S.pilots.clipid1.fmem})()"))
    await C.wait_for_timeout(3000)
    print('guest fmem:',await G("String(S.player.fmem)"),'| guest tab:',await G("(()=>{const h=allegianceHtml(S.player);return h.includes('You fly for')?'member':h.includes('Apply to join')?'applicant view':'none'})()"))
    print('guest feed:',await G("JSON.stringify((typeof FEED!=='undefined'?FEED:[]).slice(-4).map(f=>f.m||f.msg||f.t||f))").__str__()[:300] if False else '')
    print('guest leaves:',await G("(()=>{coClick('fleave','');return coErr})()"))
    await C.wait_for_timeout(2500)
    print('host roster after:',await Hh("JSON.stringify(Object.keys(S.player.decl.mem||{}))+' fmem='+S.pilots.clipid1.fmem"))
    print('ledger',await Hh(LED))
    print('errors',[e for e in errs if 'favicon' not in e][:5])
    await b.close()
asyncio.run(main())
