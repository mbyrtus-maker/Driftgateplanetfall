# corvettes, stage 1: the hull in the yard (Pilot level 8), bought for credits with the ledger exact; flown, fitted and drawn; dev spawns
import asyncio,os
from playwright.async_api import async_playwright
G='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b:'exact'})()"""
CHK="""(()=>{const P=S.player,F=fitOf(P),p=W.player;const bad=[];for(const k in P.tiers)if(P.tiers[k]!==MK_TOP)bad.push('tier '+k);F.w.forEach((k,i)=>{if(!k)bad.push('empty w'+i);else if(F.g[i]!==MK_TOP)bad.push('grade w'+i)});F.u.forEach((k,i)=>{if(!k)bad.push('empty u'+i)});
 if(P.ammo!==ammoCap(P))bad.push('ammo');if(P.rack!==pRack(P))bad.push('rack');if((P.blN||0)!==blCap(P))bad.push('chg');if((P.bay.drone||0)!==(CLASSES[P.cls].drones||0))bad.push('drones');if(p.hull!==p.st.hull||p.shield!==p.st.sCap)bad.push('hp');
 return P.faction+'/'+P.cls+' w='+F.w.join(',')+' u='+F.u.join(',')+' '+(bad.length?'BAD '+bad:'full')})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':900});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and 'Failed to load' not in m.text else None)
    await pg.goto(G+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    print('docked',await ev("S.player.docked"),'yard lists',await ev("YARD_IDS.includes('corvette')"),'names',await ev("['halcyon','varkesh','ostrova','freehold'].map(f=>FAC(f).hulls.corvette).join(',')+','+PIRATE.hulls.corvette+','+FAC('brood').hulls.corvette"))
    await ev("(()=>{devLedger(()=>{S.player.credits+=40000;S.player.lvl=8});return 1})()")
    print('low level',await ev("(()=>{dockErr='';dockAction('hull','corvette');return S.player.cls+' | '+dockErr})()"),await ev(LED))
    await ev("(()=>{pxOf(S.player).plv=8;return 1})()")
    c0=await ev("S.player.credits")
    print('buy',await ev("(()=>{dockErr='';dockAction('hull','corvette');return S.player.cls+' | '+String(dockErr).slice(0,80)+' | '+JSON.stringify(S.player.cvm)})()"),'paid',c0-await ev("S.player.credits"),await ev(LED))
    print('yard text',await ev("yardPrice(S.player,'corvette')"),'| other pilot lvl1:',await ev("(()=>{const P=Object.assign({},S.player,{cls:'interceptor',px:{plv:1}});return yardPrice(P,'corvette')})()"))
    await ev("(()=>{undock();return 1})()");await pg.wait_for_timeout(800)
    print('flying',await ev("W.player.cls+' r='+W.player.st.radius+' hull='+Math.round(W.player.st.hull)+' mesh tris='+(shipMesh(S.player.faction,'corvette',W.player).hull.data?shipMesh(S.player.faction,'corvette',W.player).hull.data.length/30:0)"))
    t0=await ev("shipMesh(S.player.faction,'corvette',W.player).hull.data.length")
    await ev("(()=>{S.player.cvm=['weapons','cargo','intel'];refreshPlayerStats();return 1})()")
    print('fit drawn: more tris',await ev("shipMesh(S.player.faction,'corvette',W.player).hull.data.length")>t0,await ev("JSON.stringify(W.player.cvm)"))
    await ev("(()=>{devToggle();return 1})()");await pg.wait_for_timeout(300)
    print('cv selects',await ev("document.querySelectorAll('#devCvm select').length"),'opts',await ev("document.querySelector('#devCvm select').options.length"),'type box',await ev("[...document.querySelectorAll('#devTypes input')].some(x=>x.value==='corvette')"))
    for sd in ['varkesh','pirate','brood','ostrova']:
      print('enemy',sd,await ev(f"(()=>{{$('devSide').value='{sd}';$('devSide').dispatchEvent(new Event('change'));$('devCvN').value=2;devDo('cvE');return $('devMsg').textContent}})()"),await ev(LED))
    print('friendly',await ev("(()=>{$('devCvN').value=1;devDo('cvF');const e=W.ents.filter(x=>x.cls==='corvette'&&x.order&&x.order.kind==='escort');return $('devMsg').textContent+' | '+e.length+' '+JSON.stringify(e[0]&&e[0].cvm)})()"),await ev(LED))
    print('fly from dev',await ev("(()=>{$('devFac').value='ostrova';devShips();$('devShip').value='corvette';devDo('hull');return S.player.faction+'/'+S.player.cls+' '+JSON.stringify(S.player.cvm)})()"),await ev(LED))
    await pg.wait_for_timeout(20000)
    print('after 20 s: corvettes alive',await ev("W.ents.filter(x=>x.cls==='corvette'&&x.alive).length"),await ev(LED))
    print('errors',errs[:4]);await b.close()
asyncio.run(main())
