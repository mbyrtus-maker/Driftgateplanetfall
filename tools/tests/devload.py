# dev menu: Freehold line and Lodestar in the picker; every hull flown from it arrives fully loaded; ledger exact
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
    await ev("(()=>{undock();devToggle();return 1})()");await pg.wait_for_timeout(300)
    print('factions',await ev("[...$('devFac').options].map(o=>o.value).join(',')"))
    await ev("(()=>{$('devFac').value='freehold';devShips();return 1})()")
    print('freehold hulls',await ev("[...$('devShip').options].map(o=>o.value).join(',')"))
    for f,c in [('freehold','lodestar'),('freehold','heavy'),('freehold','dredger'),('varkesh','bombard'),('halcyon','interceptor'),('pirate','plunderer'),('freehold','gunboat')]:
      m=await ev(f"(()=>{{$('devFac').value='{f}';devShips();$('devShip').value='{c}';devDo('hull');return $('devMsg').textContent}})()")
      await pg.wait_for_timeout(200)
      print(f,c,'|',m[:90],'|',await ev(CHK),await ev(LED))
    await ev("(()=>{$('devFac').value='freehold';devShips();$('devShip').value='lodestar';devDo('hull');return 1})()")
    await ev("(()=>{strategicTick();return 1})()");print('after tick',await ev("S.player.faction+'/'+S.player.cls"))
    print('load btn',await ev("(()=>{S.player.ammo=0;devLedger(()=>{S.player.tiers.engine=1});devDo('load');return $('devMsg').textContent})()"),await ev(CHK),await ev(LED))
    print('buttons gone',await ev("['gunboat','scout','wraith'].every(k=>!document.querySelector('#dev [data-dev=\"'+k+'\"]'))"),'cr label',await ev("document.querySelector('#dev [data-dev=\"cr\"]').textContent"))
    for f in ['halcyon','varkesh','ostrova','freehold','pirate']:
      print('list',f,await ev(f"(()=>{{$('devFac').value='{f}';devShips();const v=[...$('devShip').options].map(o=>o.value);return ['gunboat','scout','wraith'].filter(k=>!v.includes(k)).join(',')||'all three'}})()"))
    c0=await ev("S.player.credits");await ev("(()=>{devDo('cr');return 1})()");print('credits +',await ev("S.player.credits")-c0,await ev(LED))
    print('types',await ev("[...document.querySelectorAll('#devTypes input')].map(x=>x.value).join(',')"))
    c0=await ev("S.player.credits");await pg.keyboard.press('Control+Alt+KeyD');await pg.keyboard.press('Control+Alt+KeyD');print('toggle adds',await ev("S.player.credits")-c0,'open',await ev("!$('dev').hidden"))
    for sd in ['varkesh','pirate','brood']:print('kinds',sd,await ev(f"(()=>{{$('devSide').value='{sd}';$('devSide').dispatchEvent(new Event('change'));return [...$('devCapK').options].map(o=>o.textContent).join(',')}})()"))
    for sd,kind,n in [('varkesh','carrier',3),('ostrova','escort',2),('halcyon','destroyer',2),('pirate','carrier',1),('pirate','escort',1),('brood','carrier',2),('brood','destroyer',1),('brood','escort',1)]:
      print('caps',sd,kind,n,await ev(f"(()=>{{const a=S.frigates.length;$('devSide').value='{sd}';$('devCapK').innerHTML='<option value=\\'{kind}\\'>x</option>';$('devCapN').value={n};devDo('ecaps');return $('devMsg').textContent+' | +'+(S.frigates.length-a)}})()"),await ev(LED))
    for k in ['car','esc','dst']:print('friendly cap',k,await ev(f"(()=>{{undock();$('devFCapK').value='{k}';devDo('fcap');return $('devMsg').textContent}})()"),await ev(LED))
    print('old buttons gone',await ev("['frig','fesc','gbwing'].every(k=>!document.querySelector('#dev [data-dev=\"'+k+'\"]'))"),'fit',await ev("$('dev').scrollWidth<=$('dev').clientWidth"))
    print('squads',await ev("(()=>{const a=W.ents.length;$('devSide').value='pirate';$('devSq').value=3;$('devN').value=5;document.querySelectorAll('#devTypes input').forEach(x=>x.checked=['heavy','wraith','scout2'].includes(x.value));devDo('squads');const nw=W.ents.slice(a);return $('devMsg').textContent+' | +'+nw.length+' '+[...new Set(nw.map(e=>e.cls))].join(',')})()"),await ev(LED))
    print('brood squad',await ev("(()=>{const a=W.ents.length;$('devSide').value='brood';$('devSq').value=2;$('devN').value=3;devDo('squads');const nw=W.ents.slice(a);return $('devMsg').textContent+' | +'+nw.length+' '+[...new Set(nw.map(e=>e.cls))].join(',')})()"),await ev(LED))
    await pg.wait_for_timeout(1500)
    print('errors',errs[:4]);await b.close()
asyncio.run(main())
