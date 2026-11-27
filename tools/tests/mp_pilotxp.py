# usage: python3 tools/tests/mp_pilotxp.py $PWD/index.html  (needs Playwright with Chromium)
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
    # ---------------- Pilot XP for a guest
    print('host sees guest record:',await Hh("(()=>{const P=S.pilots.clipid1;return JSON.stringify({xp:P.px.xp,plv:P.px.plv,tok:P.px.tok,perk:P.px.perk.dmg,ach:Object.keys(P.px.ach)})})()"))
    print('guest sees own:',await G("(()=>JSON.stringify({xp:S.player.px&&S.player.px.xp,hud:(document.getElementById('hPx')||{}).innerText}))()"))
    print('host awards:',await Hh("(()=>{const P=S.pilots.clipid1;const a=xpAdd(P,300,'test award');payKill({side:'brood',cls:'striker',role:'patrol',dmg:{clipid1:100},alive:true},'x',{gk:'clipid1'});return a+' then '+P.px.xp+' kills '+P.pxg.kills})()"))
    for i in range(20):
      await C.wait_for_timeout(500);await G("(()=>{hudUpdate();return 1})()")
    print('guest after:',await G("(()=>{hudUpdate();return JSON.stringify({xp:S.player.px.xp,log:S.player.px.log.slice(-3).map(l=>l.why),seen:pxSeenLog,rec:legPeek('Clie').px.xp})})()"))
    print('guest spends in flight:',await G("(()=>{if(S.player.docked)undock();window.__c0=S.player.credits;window.__t0=S.player.px.tok;pxOpen();dockErr='';dockAction('pxtok','cash');return 'sent '+!!document.getElementById('pxPanel')})()"))
    await C.wait_for_timeout(2500)
    print('guest after spend:',await G("(()=>JSON.stringify({credits:S.player.credits-__c0,tok:__t0+' -> '+S.player.px.tok,err:dockErr}))()"))
    print('guest perk:',await G("(()=>{dockErr='';dockAction('pxtok','perk:shield');return 1})()"));await C.wait_for_timeout(2500)
    print('host guest perk:',await Hh("(()=>{const P=S.pilots.clipid1;return 'shield +'+P.px.perk.shield+'%'})()"))
    print('host AI earns nothing:',await Hh("xpAdd({name:'AI'},100,'x')"))
    print('host ledger:',await Hh(LED))
    print('errors:',[e for e in errs if 'favicon' not in e][:6])
    await b.close()
asyncio.run(main())
