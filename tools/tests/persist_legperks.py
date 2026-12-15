# The Legend perks, redefined (Matt, 11 Dec 2026), on the persistent test copy (test/index.html): a level 10 callsign's package
# (+1 Rating, +10,000 cr, free medium hulls and Corvettes, three corvette modules) with the ledger exact; a free Medium Fighter at
# the yard; the Unbound declaration at Legend level 1; extra brand points; perk 8's Depot Kit; and the server's check of a guest's
# picks against the Legend level it works out itself.
import asyncio,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
REC="(pkg,extra)=>{localStorage.setItem(LEG_KEY,JSON.stringify({recs:{tester:Object.assign({name:'Tester',pts:0,wins:{},pkg,px:{xp:0,plv:1,ach:Object.fromEntries(PX_ACH.map(a=>[a[0],1]))}},extra||{})}}));$('mpName').value='Tester';try{localStorage.removeItem(SAVE_KEY)}catch(e){}return 1}"
async def launch(pg):
  await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
async def go(pg):
  await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
async def main():
  fails=[]
  def chk(name,ok,info=''):
    print(('PASS ' if ok else 'FAIL ')+name,info)
    if not ok: fails.append(name)
  async with async_playwright() as p:
    b=await p.chromium.launch(**({'executable_path':os.environ['DG_CHROME']} if os.environ.get('DG_CHROME') else {}),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);ctx=await b.new_context(viewport={'width':1400,'height':860});pg=await ctx.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await launch(pg);ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev(f"({REC})([1,2,3,4],{{g2Pick:'mods',cvMods:['hangar','intel','booster']}})")
    pick=await ev("(()=>{const x=stLegHtml();return x.h})()")
    chk('picker: Rating perks are automatic, not ticks','data-lg="pk1"' not in pick and 'data-lg="pk9"' not in pick)
    chk('picker shows perk 4 choice, no start hull',('data-lg="g2Pick"' in pick) and ('data-lg="cvMod2"' in pick) and ('medCls' not in pick) and ('+10,000' in pick))
    await ev("(()=>{legSet('cvMod1','armour');return 1})()")
    chk('module pick saved',await ev("legPeek('Tester').cvMods.join(',')")=='hangar,armour,booster')
    await ev("(()=>{$('legend').hidden=true;return 1})()");await go(pg)
    st=await ev("JSON.stringify({r:ratingOf(),cr:S.player.credits,free:S.player.legFreeHull,g2:fitOf(S.player).g,v:['cv_hangar','cv_armour','cv_booster'].map(k=>S.player.vault[k]||0),cls:S.player.cls,cvm:S.player.cvm,fac:S.player.faction})")
    print('start',st)
    import json;s=json.loads(st)
    chk('perks 1, 5, 9 at level 10: Rating 1 +2 +4 +5, capped at 10',s['r']==10);chk('perk 2: +10,000',s['cr']>=10000);chk('perk 3: free hulls',s['free']==1);chk('perk 4: a Corvette with the three modules fitted, the Yeoman (1706_startgear.js)',s['cls']=='corvette' and s['cvm']==['hangar','armour','booster'] and s['v']==[0,0,0] and s['fac']=='freehold')
    chk('ledger exact after start',await ev(LED)=='exact')
    buy=await ev("(()=>{const P=S.player,c0=P.credits;dockAction('hull','striker');return JSON.stringify({cls:P.cls,paid:c0-P.credits,hp:P.hullPaid,msg:dockErr})})()")
    print('buy',buy);s=json.loads(buy);chk('free Medium Fighter',s['cls']=='striker' and s['paid']<=0 and s['hp']==0)
    chk('ledger exact after the free hull',await ev(LED)=='exact')
    chk('Unbound declaration at level 1 with no jobs',await ev("ujOK(S.player)")==True)
    chk('perk 9: +2 brand points at level 10',await ev("brBudget(brSlot(S.player,true))")==2)
    # the server path: a guest's picks are checked against the level the server works out
    g=await ev("(()=>{S.pilots=S.pilots||{};LEGP.pend.g1={pkg:[10,9,8,1],g2Pick:'parts',cvMods:[]};const P=newPilot('g1','Guest1','halcyon','interceptor',{lvl:10,pts:999},null);delete LEGP.pend.g1;return JSON.stringify({pkg:P.legPkg,stations:myStations(P).length,r:ratingOf(P)})})()")
    print('guest lvl10',g);s=json.loads(g);chk('guest level 10: Station only (budget 10), Rating 10',s['pkg']==[10] and s['stations']==1 and s['r']==10)
    g=await ev("(()=>{LEGP.pend.g2={pkg:[8,1],g2Pick:'parts',cvMods:[]};const P=newPilot('g2','Guest2','halcyon','interceptor',{lvl:0,pts:0},null);delete LEGP.pend.g2;return JSON.stringify({pkg:P.legPkg,kit:P.vault.kit_depot||0})})()")
    print('guest lvl0',g);s=json.loads(g);chk('guest level 0: nothing',s['pkg']==[] and s['kit']==0)
    g=await ev("(()=>{const lv=LEGB.lv[8];LEGP.pend.g3={pkg:[8,1],g2Pick:'parts',cvMods:[]};const P=newPilot('g3','Guest3','halcyon','interceptor',{lvl:0,pts:lv},null);delete LEGP.pend.g3;return JSON.stringify({pkg:P.legPkg,kit:P.vault.kit_depot||0,r:ratingOf(P)})})()")
    print('guest lvl9',g);s=json.loads(g);chk('guest level 9: Depot Kit (perk 1 is not a pick), Rating 10',s['pkg']==[8] and s['kit']==1 and s['r']==10)
    g=await ev("(()=>{const lv=LEGB.lv[8];LEGP.pend.g4={pkg:[9],g2Pick:'parts',cvMods:[]};const P=newPilot('g4','Guest4','halcyon','interceptor',{lvl:0,pts:lv},null);delete LEGP.pend.g4;return JSON.stringify({r:ratingOf(P),b:P.legBrand})})()")
    print('guest perk 9',g);s=json.loads(g);chk('guest level 9: brand points',s['b']==2)
    g=await ev("(()=>{const lv=LEGB.lv[4];LEGP.pend.g5={pkg:[5],g2Pick:'parts',cvMods:[]};const P=newPilot('g5','Guest5','halcyon','interceptor',{lvl:0,pts:lv},null);delete LEGP.pend.g5;return JSON.stringify({r:ratingOf(P)})})()")
    chk('guest level 5: Rating 1 +2 +4 = 7',json.loads(g)['r']==7)
    g=await ev("(()=>{const P=S.pilots.g2;P.rp=RATING.need[3];const r0=ratingOf(P);legDevAch(P,'next');return JSON.stringify({r0,r:ratingOf(P),l:legLvOf(P)})})()")
    print('earned',g);s=json.loads(g);chk('reaching level 1 in play adds +2 to the Rating then (3 -> 5)',s['l']>=1 and s['r0']==3 and s['r']==5)
    lg=await ev(LED);chk('ledger exact after the guests',lg=='exact',lg)
    # perk 6: a level 2 Lair from the kit, in flight in a system with no station
    lr=await ev("(()=>{const P=S.player;P.lairKit=2;P.cargo={};const r=lairMake(P,{x:9000,y:0,z:9000});const L=S.lairs[S.lairs.length-1];return JSON.stringify({lvl:L&&L.lvl,kit:P.lairKit,msg:String(r).slice(0,160)})})()")
    print('lair',lr);s=json.loads(lr);chk('perk 6: a level 2 Lair, kit used',s['lvl']==2 and not s['kit'])
    lg=await ev(LED);chk('ledger exact after the Lair',lg=='exact',lg)
    print('errors',errs[:4]);await b.close()
  print('RESULT', 'all passed' if not fails else 'FAILED: '+', '.join(fails))
asyncio.run(main())
