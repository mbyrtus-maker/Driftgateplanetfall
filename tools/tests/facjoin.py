# joining a player's declared faction: apply, the founder accepts or turns down, a member's hostility follows the faction,
# its standing feeds the faction's, it can't declare or take a flag, leave, remove, bar, and a dissolved faction frees members
import asyncio,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1300,'height':820});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player&&W&&W.player)")',timeout=90000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("""(()=>{const P=S.player;window._ms=myStations;myStations=Q=>Q===S.player?[{sid:'x'}]:[];P.decl={name:'Tester Free Company',T:S.T};P.props=[];fsInit(P);
      const G={name:'Mate',stand:{halcyon:0,varkesh:0,ostrova:0,neutral:0},sworn:null,sector:P.sector,cls:'interceptor',faction:'halcyon'};S.pilots=S.pilots||{};S.pilots.g1=G;return 1})()""")
    print('mate sees',await ev("allegianceHtml(S.pilots.g1).includes('Apply to join')"))
    print('apply',await ev("fjApply(S.pilots.g1,pkeyOf(S.player))"))
    print('again',await ev("fjApply(S.pilots.g1,pkeyOf(S.player))"))
    print('founder sees',await ev("allegianceHtml(S.player).includes('applies to join')"))
    print('accept',await ev("fjAnswer(S.player,'g1',true)+' | fmem='+S.pilots.g1.fmem+' | roster='+JSON.stringify(S.player.decl.mem)"))
    print('member share',await ev("(()=>{const a=facStand(S.player,'halcyon');standAdd('halcyon',-20,'shot a freighter',S.pilots.g1);return a+' -> '+facStand(S.player,'halcyon')})()"))
    print('hostile via faction',await ev("(()=>{const G=S.pilots.g1,b=pilotHostile(G,'varkesh');S.player.decl.stand.varkesh=-70;const a=pilotHostile(G,'varkesh');S.player.decl.stand.varkesh=0;return b+' -> '+a})()"))
    print('member declares',await ev("(()=>{declOK(S.pilots.g1)})()===undefined?String(declOK(S.pilots.g1)):''"))
    print('member tab',await ev("allegianceHtml(S.pilots.g1).includes('You fly for Tester Free Company')"))
    print('leave',await ev("fjLeave(S.pilots.g1)+' | fmem='+S.pilots.g1.fmem"))
    print('reapply+deny',await ev("fjApply(S.pilots.g1,pkeyOf(S.player))+' | '+fjAnswer(S.player,'g1',false)"))
    print('reapply+accept+remove',await ev("fjApply(S.pilots.g1,pkeyOf(S.player))+' | '+fjAnswer(S.player,'g1',true)+' | '+fjRemove(S.player,'g1',false)+' | fmem='+S.pilots.g1.fmem"))
    print('bar',await ev("fjApply(S.pilots.g1,pkeyOf(S.player))+' | '+fjAnswer(S.player,'g1',true)+' | '+fjRemove(S.player,'g1',true)+' | '+fjApply(S.pilots.g1,pkeyOf(S.player))"))
    print('dissolve frees',await ev("(()=>{delete S.player.decl.ban.g1;fjApply(S.pilots.g1,pkeyOf(S.player));fjAnswer(S.player,'g1',true);const r=dissolveDecl(S.player);return r.slice(0,40)+' | fmem='+S.pilots.g1.fmem})()"))
    print('errors',errs[:3]);await b.close()
asyncio.run(main())
