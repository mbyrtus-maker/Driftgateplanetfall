# the corvette's Mining Bay: mining drones (not guard drones) fan out to rocks with the ore picked in the console, cut it
# with lasers, bring it into the hold; recall racks them; the ledger stays exact throughout; screenshots
import asyncio,os
from playwright.async_api import async_playwright
G='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b:'exact'})()"""
ST="""(()=>{const p=W.player,M=cvMiners(p),G=(p.drones||[]).filter(d=>d.alive&&!d.cvMine);return JSON.stringify({guards:G.length,miners:M.length,bay:S.player.bay.drone,st:M.map(d=>d.ai.mst).join(','),hop:M.reduce((a,d)=>a+invMass(d.cargo),0),hold:S.player.cargo,got:S.player.cvMined||{},beams:M.filter(d=>d.mining).length,rocks:[...new Set(M.map(d=>d.ai.ast&&d.ai.ast.x))].length})})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and 'Failed to load' not in m.text else None)
    await pg.goto(G+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("undock()");await pg.wait_for_timeout(800)
    print('fit',await ev("(()=>{const m=devCvMe('halcyon',['hangar','mining','weapons']);return m+' cap '+cvMineCap(S.player)+' guard '+cvGuardCap(S.player)+' bay '+S.player.bay.drone})()"))
    # take the ship to the biggest ore field here, everything hostile away
    print('field',await ev("""(()=>{const s=S.sectors[W.sid],p=W.player;const A=s.ast.filter(a=>!a.wpt&&oreTotal(a)>0);let best=null,bn=-1;for(const a of A){const n=A.filter(b=>d3(a,b)<3000).length;if(n>bn){bn=n;best=a}}
      p.x=best.x+900;p.y=best.y+300;p.z=best.z;p.vx=p.vy=p.vz=0;for(const e of W.ents)if(e.type==='ship'&&e.alive&&hostE('player',e))despawn(e);recallPlayerDrones();launchPlayerDrones();
      const near={};for(const a of A)if(d3(a,p)<6000)for(const k in a.ore)near[k]=(near[k]||0)+a.ore[k];return bn+' rocks · '+JSON.stringify(near)})()"""))
    print('launched',await ev(ST),await ev(LED))
    ore=await ev("(()=>{const p=W.player,s=S.sectors[W.sid],t={};for(const a of s.ast)if(!a.wpt&&d3(a,p)<6000)for(const k in a.ore)if(ORES.includes(k))t[k]=(t[k]||0)+a.ore[k];return Object.keys(t).sort((a,b)=>t[b]-t[a])[0]})()")
    await ev("(()=>{cvConToggle(true);cvConTab='mining';cvConRender()})()");await pg.wait_for_timeout(300)
    await pg.click('#cvCon [data-cv=mnore][data-arg=%s]'%ore);await pg.click('#cvCon [data-cv=mngo]');await pg.wait_for_timeout(300)
    print('deployed for',ore,await ev(ST),await ev(LED))
    for i in range(6):
      await ev("W.player.vx=W.player.vy=W.player.vz=0");await pg.wait_for_timeout(5000)
      print(' t+%ds'%(5*(i+1)),await ev(ST),await ev(LED))
      if i==1:await pg.screenshot(path='/tmp/cvmine_work.png')
    await ev("cvConRender()");await pg.wait_for_timeout(300);await pg.screenshot(path='/tmp/cvmine_con.png')
    print('only',ore,await ev("JSON.stringify(Object.keys(S.player.cvMined||{}))"))
    await pg.click('#cvCon [data-cv=mnrec]')
    for i in range(4):
      await pg.wait_for_timeout(4000);print(' recall',await ev(ST),await ev(LED))
    # dock with drones out: the hoppers come home
    await pg.click('#cvCon [data-cv=mngo]');await pg.wait_for_timeout(8000);print('out again',await ev(ST))
    await ev("(()=>{recallPlayerDrones()})()");print('racked by recall-all',await ev(ST),await ev(LED))
    print('errors',errs[:4]);await b.close()
asyncio.run(main())
