# corvette hangar: your own ship berthed, launched, corvette on autopilot, landing back, loss while out; stage 1: the hull in the yard (Pilot level 8), bought for credits with the ledger exact; flown, fitted and drawn; dev spawns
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
    # store a striker in the bay, then fly a corvette with a hangar
    print('setup',await ev("(()=>{const P=S.player;devLedger(()=>{P.ships=P.ships||[];P.ships.push({cls:'striker',tiers:baseTiers(),tune:{},bay:{},rack:1,swarm:0,hullInv:{}})});devToggle();$('devFac').value='halcyon';devShips();$('devShip').value='corvette';devDo('hull');devToggle();return P.cls+' '+JSON.stringify(P.cvm)+' ships '+P.ships.map(r=>r.cls)})()"),await ev(LED))
    print('berth w/o fighter berth',await ev("(()=>{dockErr='';dockAction('cvberth',String(S.player.ships.findIndex(r=>r.cls==='striker')));return dockErr})()"))
    await ev("(()=>{cvBerths(S.player,1)[0]='fighter';return 1})()")
    print('berth',await ev("(()=>{dockErr='';dockAction('cvberth',String(S.player.ships.findIndex(r=>r.cls==='striker')));const h=cvFitHtml(dockCtx(),S.player);return dockErr+' | box: '+/Fighter berth/.test(h)})()"),await ev(LED))
    print('bay fly refused',await ev("(()=>{dockErr='';dockAction('bfly',String(S.player.ships.findIndex(r=>r.cvBerth)));return dockErr.slice(0,60)})()"))
    await ev("(()=>{undock();return 1})()");await pg.wait_for_timeout(1200)
    print('launch',await ev("(()=>{const m=cvLaunchOwn();const e=cvOwnEnt();return m.slice(0,50)+' | now '+S.player.cls+' corvette ent '+!!e+' side '+(e&&e.side)+' fit '+JSON.stringify(e&&e.cvm)})()"),await ev(LED))
    await pg.wait_for_timeout(4000)
    print('autopilot follows',await ev("(()=>{const e=cvOwnEnt();return e?Math.round(d3(e,W.player))+' m, order '+(e.order&&e.order.kind):'none'})()"))
    print('land',await ev("(()=>{const e=cvOwnEnt(),p=W.player;p.x=e.x+100;p.y=e.y;p.z=e.z;p.vx=e.vx;p.vy=e.vy;p.vz=e.vz;const m=cvLandOwn();return m.slice(0,60)+' | now '+S.player.cls+' '+JSON.stringify(S.player.cvm)+' berthed '+(cvBerthed(S.player)||{}).cls})()"),await ev(LED))
    print('relaunch + loss',await ev("(()=>{cvLaunchOwn();const e=cvOwnEnt();e.hull=-1;e.alive=false;cvOwnTick();const cr=S.sectors[W.sid].crates.slice(-1)[0];return 'ships '+S.player.ships.map(r=>r.cls)+' crate '+Object.keys(cr?cr.inv:{}).filter(k=>k.startsWith('cv_')).join(',')})()"),await ev(LED))
    print('guest cand (sp)',await ev("String(cvGuestCand())"))
    print('errors',errs[:4]);await b.close()
asyncio.run(main())
