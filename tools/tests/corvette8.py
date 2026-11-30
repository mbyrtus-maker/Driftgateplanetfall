# the corvette bridge on foot: stand up, walk, the console, a gunner seat and back to the deck, the helm; stage 1: the hull in the yard (Pilot level 8), bought for credits with the ledger exact; flown, fitted and drawn; dev spawns
import asyncio,os
from playwright.async_api import async_playwright
G='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b:'exact'})()"""
CHK="""(()=>{const P=S.player,F=fitOf(P),p=W.player;const bad=[];for(const k in P.tiers)if(P.tiers[k]!==MK_TOP)bad.push('tier '+k);F.w.forEach((k,i)=>{if(!k)bad.push('empty w'+i);else if(F.g[i]!==MK_TOP)bad.push('grade w'+i)});F.u.forEach((k,i)=>{if(!k)bad.push('empty u'+i)});
 if(P.ammo!==ammoCap(P))bad.push('ammo');if(P.rack!==pRack(P))bad.push('rack');if((P.blN||0)!==blCap(P))bad.push('chg');if((P.bay.drone||0)!==(CLASSES[P.cls].drones||0))bad.push('drones');if(p.hull!==p.st.hull||p.shield!==p.st.sCap)bad.push('hp');
 return P.faction+'/'+P.cls+' w='+F.w.join(',')+' u='+F.u.join(',')+' '+(bad.length?'BAD '+bad:'full')})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and 'Failed to load' not in m.text else None)
    await pg.goto(G+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    print('fly',await ev("(()=>{devToggle();$('devFac').value='varkesh';devShips();$('devShip').value='corvette';devDo('hull');devToggle();undock();return S.player.cls})()"))
    await pg.wait_for_timeout(1500)
    print('walk',await ev("(()=>{cvConToggle(true);cvConTab='crew';cvConRender();const b=document.querySelector('#cvCon [data-cv=walk]');b.click();const p=W.player;W.v0=[p.vx,p.vy,p.vz,p.q.x];return JSON.stringify({br:!!W.cvBr,con:cvConOpen(),near:(cvBrNear()||{}).id})})()"))
    await pg.wait_for_timeout(1200);await pg.screenshot(path='/tmp/cvbr1.png')
    # walk aft to the console: hold S (yaw pi faces aft... yaw=pi looks aft: W walks aft)
    await pg.keyboard.down('KeyW');await pg.wait_for_timeout(900);await pg.keyboard.up('KeyW')
    print('walked',await ev("JSON.stringify({x:W.cvBr.x.toFixed(2),z:W.cvBr.z.toFixed(2),near:(cvBrNear()||{}).id,qheld:Math.abs(W.player.q.x-W.v0[3])<1e-6})"))
    await pg.screenshot(path='/tmp/cvbr2.png')
    print('console',await ev("(()=>{W.cvBr.x=0;W.cvBr.z=1.6;cvBrUse();return cvConOpen()+' tab '+cvConTab})()"))
    await pg.keyboard.press('Escape');await pg.wait_for_timeout(200)
    print('esc closes console, still on deck',await ev("!cvConOpen()&&!!W.cvBr"))
    print('gunner seat',await ev("(()=>{W.cvBr.x=0;W.cvBr.z=-4.4;cvBrUse();return JSON.stringify({seat:W.cvSeat&&W.cvSeat.i,br:!!W.cvBr})})()"))
    await pg.keyboard.press('KeyE');await pg.wait_for_timeout(200)
    print('back on deck',await ev("JSON.stringify({seat:!!W.cvSeat,br:!!W.cvBr})"))
    print('helm',await ev("(()=>{W.cvBr.x=0;W.cvBr.z=4.5;cvBrUse();return 'br '+!!W.cvBr})()"))
    print('esc on deck stays',await ev("(()=>{if(!W.cvBr)cvBrEnter();return 1})()"));await pg.keyboard.press('Escape');await pg.wait_for_timeout(200)
    print('  deck after esc',await ev("!!W.cvBr"))
    print('  E at helm',await ev("(()=>{W.cvBr.x=0;W.cvBr.z=3.6;return 1})()"));await pg.keyboard.press('KeyE');await pg.wait_for_timeout(200);print('  at helm',await ev("!W.cvBr"))
    # the leave-seat key (Minus by default)
    await pg.keyboard.press('Minus');await pg.wait_for_timeout(200)
    print('minus at helm',await ev("JSON.stringify({br:!!W.cvBr,seat:!!W.cvSeat})"))
    await pg.keyboard.press('Minus');await pg.wait_for_timeout(200)
    print('minus on deck',await ev("JSON.stringify({br:!!W.cvBr,seat:!!W.cvSeat})"))
    print('seat',await ev("(()=>{cvSeatTake(0);return !!W.cvSeat})()"))
    await pg.keyboard.press('Minus');await pg.wait_for_timeout(200)
    print('minus in seat',await ev("JSON.stringify({br:!!W.cvBr,seat:!!W.cvSeat})"),'key list',await ev("KEY_ACTS.find(g=>g[0]==='Corvette')[1].map(a=>a[0]+'='+a[1]).join(',')"))
    print('errors',errs[:4]);await b.close()
asyncio.run(main())
