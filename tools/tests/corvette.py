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
    # ---- stage 2: modules as parts, fitting, mass
    await ev("(()=>{devLedger(()=>{const v=S.player.vault||{};inv.add(v,'plate',80);inv.add(v,'wire',40);inv.add(v,'coil',40)});return 1})()")
    print('fab',await ev("(()=>{dockErr='';dockAction('make','cv_cargo:1');const a=dockErr;dockAction('make','cv_booster:1');dockAction('make','cv_intel:1');dockAction('make','cv_intel:1');return a+' | '+['cv_cargo','cv_booster','cv_intel'].map(k=>k+'='+countIn(k,[S.player.cargo,S.player.vault])).join(' ')})()"),await ev(LED))
    print('fab group',await ev("(()=>{dockTab='fab';fabKind='cvp';renderDock();return [...document.querySelectorAll('#dBody [data-act=fabk]')].map(b=>b.textContent).join(' / ')+' | rows '+document.querySelectorAll('#dBody [data-act=make]').length})()"))
    s0=await ev("W.player.st.maxSpd");h0=await ev("W.player.st.cargo")
    print('fit',await ev("(()=>{dockErr='';dockAction('cvfit','0:cargo');const a=dockErr;dockAction('cvfit','1:intel');const b=dockErr;dockAction('cvfit','2:intel');const c=dockErr;dockAction('cvfit','2:booster');return [a,b,c,dockErr].join(' | ')+' '+JSON.stringify(S.player.cvm)})()"),await ev(LED))
    print('stats: speed x',round(await ev("W.player.st.maxSpd")/s0,3),'hold +',await ev("W.player.st.cargo")-h0)
    print('loadout box',await ev("(()=>{dockTab='upg';renderDock();const b=document.querySelector('#dBody .cvfit');return b?b.textContent.slice(0,140):'none'})()"))
    print('remove',await ev("(()=>{dockErr='';dockAction('cvrm','2');return dockErr+' '+JSON.stringify(S.player.cvm)+' vault booster '+(S.player.vault.cv_booster||0)})()"),await ev(LED))
    print('switch hull strips',await ev("(()=>{dockErr='';dockAction('hull','interceptor');return S.player.cls+' '+JSON.stringify(S.player.cvm)+' vault cargo/intel '+(S.player.vault.cv_cargo||0)+'/'+(S.player.vault.cv_intel||0)})()"),await ev(LED))
    print('buy back (owned?)',await ev("(()=>{dockErr='';devLedger(()=>{S.player.credits+=25000});dockAction('hull','corvette');dockAction('cvfit','0:cargo');return S.player.cls+' '+JSON.stringify(S.player.cvm)})()"),await ev(LED))
    print('stock tick',await ev("(()=>{const t=S.T;S.T=Math.max(S.T,400);const r0=Math.random;Math.random=()=>0.01;for(let i=0;i<30;i++)cvStockTick();Math.random=r0;S.T=t;return FAC_IDS.map(f=>Object.keys(S.econ.stock[f]).filter(k=>k.startsWith('cv_')).length).join(',')})()"),await ev(LED))
    print('market group',await ev("(()=>{dockTab='market';mkFilter='cvp';renderDock();return [...document.querySelectorAll('#dBody [data-act=mkf]')].map(b=>b.textContent.trim()).join(' / ')})()"))
    print('market tiles',await ev("(()=>{dockTab='market';mkView='tiles';mkFilter='cvp';renderDock();return document.querySelectorAll('#dBody [data-act=mksel]').length})()"))
    print('yard text',await ev("yardPrice(S.player,'corvette')"),'| other pilot lvl1:',await ev("(()=>{const P=Object.assign({},S.player,{cls:'interceptor',px:{plv:1}});return yardPrice(P,'corvette')})()"))
    await ev("(()=>{undock();return 1})()");await pg.wait_for_timeout(800)
    print('flying',await ev("W.player.cls+' r='+W.player.st.radius+' hull='+Math.round(W.player.st.hull)+' mesh tris='+(shipMesh(S.player.faction,'corvette',W.player).hull.data?shipMesh(S.player.faction,'corvette',W.player).hull.data.length/30:0)"))
    t0=await ev("shipMesh(S.player.faction,'corvette',W.player).hull.data.length")
    await ev("(()=>{devLedger(()=>{S.player.cvm=['weapons','cargo','intel']});refreshPlayerStats();return 1})()")
    print('fit drawn: more tris',await ev("shipMesh(S.player.faction,'corvette',W.player).hull.data.length")>t0,await ev("JSON.stringify(W.player.cvm)"))
    await ev("(()=>{devToggle();return 1})()");await pg.wait_for_timeout(300)
    print('cv selects',await ev("document.querySelectorAll('#devCvm select').length"),'opts',await ev("document.querySelector('#devCvm select').options.length"),'type box',await ev("[...document.querySelectorAll('#devTypes input')].some(x=>x.value==='corvette')"))
    for sd in ['varkesh','pirate','brood','ostrova']:
      print('enemy',sd,await ev(f"(()=>{{$('devSide').value='{sd}';$('devSide').dispatchEvent(new Event('change'));$('devCvN').value=2;devDo('cvE');return $('devMsg').textContent}})()"),await ev(LED))
    print('friendly',await ev("(()=>{$('devCvN').value=1;devDo('cvF');const e=W.ents.filter(x=>x.cls==='corvette'&&x.order&&x.order.kind==='escort');return $('devMsg').textContent+' | '+e.length+' '+JSON.stringify(e[0]&&e[0].cvm)})()"),await ev(LED))
    print('fly from dev',await ev("(()=>{$('devFac').value='ostrova';devShips();$('devShip').value='corvette';devDo('hull');return S.player.faction+'/'+S.player.cls+' '+JSON.stringify(S.player.cvm)})()"),await ev(LED))
    print('death spills modules',await ev("(()=>{$('devFac').value='halcyon';devShips();$('devShip').value='corvette';devDo('hull');const fit=JSON.stringify(S.player.cvm);const n0=W.ents.length;playerDeath();const cr=S.sectors[W.sid].crates.slice(-1)[0];return fit+' -> '+S.player.cls+' crate '+Object.keys(cr?cr.inv:{}).filter(k=>k.startsWith('cv_')).join(',')})()"),await ev(LED))
    await pg.wait_for_timeout(20000)
    print('after 20 s: corvettes alive',await ev("W.ents.filter(x=>x.cls==='corvette'&&x.alive).length+' of '+W.ents.filter(x=>x.cls==='corvette').length+' dead='+W.dead+' docked='+S.player.docked"),await ev(LED))
    print('errors',errs[:4]);await b.close()
asyncio.run(main())
