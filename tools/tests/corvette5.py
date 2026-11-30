# corvettes, stage 5 (crew seats and autopilot, Brigand clamp and kit, Matron ovipositor and mites, AI corvettes); stage 1: the hull in the yard (Pilot level 8), bought for credits with the ledger exact; flown, fitted and drawn; dev spawns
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
    print('fly',await ev("(()=>{devToggle();$('devFac').value='varkesh';devShips();$('devShip').value='corvette';devDo('hull');devToggle();undock();return S.player.cls+' '+JSON.stringify(S.player.cvm)})()"))
    await pg.wait_for_timeout(1000)
    print('crew tab',await ev("(()=>{cvConToggle(true);cvConTab='crew';cvConRender();return [...document.querySelectorAll('#cvCon [data-cv=seat]')].length+' seats; tabs '+[...document.querySelectorAll('#cvCon [data-cv=tab]')].map(b=>b.textContent).join(',')})()"))
    print('take seat',await ev("(()=>{document.querySelector('#cvCon [data-cv=seat]').click();return JSON.stringify({seat:W.cvSeat&&W.cvSeat.i,k:W.cvSeat&&W.cvSeat.k,con:cvConOpen()})})()"))
    await ev("(()=>{devSquad('pirate',4,['interceptor']);const p=W.player;W.v0=[p.vx,p.vy,p.vz];return 1})()")
    await pg.mouse.move(700,430);await pg.keyboard.down('Space');await pg.wait_for_timeout(2500);await pg.keyboard.up('Space')
    await pg.screenshot(path='/tmp/cv_seat.png')
    print('seated fire',await ev("(()=>{const p=W.player;return 'shots '+W.shots.filter(s=>s.src===p&&s.tur).length+' beams '+W.beams.filter(b=>b.src===p).length+' q held '+(Math.abs(p.q.x-W.cvSeat.q.x)<1e-6)})()"))
    await pg.keyboard.press('Escape');await pg.wait_for_timeout(300)
    print('left seat',await ev("!!W.cvSeat"))
    print('brigand clamp',await ev("(()=>{devCorvettes('pirate',1,[],false);const B=W.ents.filter(e=>e.cls==='corvette'&&e.side==='pirate').slice(-1)[0];const v=W.ents.find(e=>e.npc&&e.alive&&e.side!=='pirate'&&e.side!=='brood'&&!e.tok&&e.cls!=='corvette'&&hostE('pirate',e));if(!v)return'no victim';devLedger(()=>{v.cargo=v.cargo||{};inv.add(v.cargo,'plate',5)});v.x=B.x+120;v.y=B.y;v.z=B.z;for(let i=0;i<10;i++)cvClamp(B,1);return 'jam '+B.jamMode+' took plate '+((B.load||{}).plate||0)+' left '+(v.cargo.plate||0)})()"),await ev(LED))
    print('matron',await ev("(()=>{devCorvettes('brood',1,[],false);const M=W.ents.filter(e=>e.cls==='corvette'&&e.side==='brood').slice(-1)[0];const v=W.player;M.x=v.x+40;M.y=v.y;M.z=v.z;const h=v.hull;cvOvi(M,1);M.ai.tgt=v;cvMites(M,1);return 'ovipositor -'+Math.round(h-v.hull)+' mites '+(M.cvMi||[]).length})()"))
    print('ai patrol corvettes',await ev("(()=>{const t=S.T;S.T=Math.max(S.T,700);const r=CVK.ai;let n=0,m=0;CVK.ai=1;try{for(let i=0;i<4;i++){const e=makeNPC('patrol','halcyon','interceptor',2,{},'stock:halcyon');if(e.cls==='corvette'){n++;m+=Object.keys(e.load||{}).filter(k=>k.startsWith('cv_')).length;W.ents.push(e);const p=W.player;e.x=p.x+3000+i*200;e.y=p.y;e.z=p.z}}}finally{CVK.ai=r;S.T=t}return n+' corvettes with '+m+' module kinds in their loads'})()"),await ev(LED))
    await pg.wait_for_timeout(5000)
    print('after 5 s',await ev("W.ents.filter(e=>e.cls==='corvette'&&e.alive).length+' corvettes alive'"),await ev(LED))
    print('errors',errs[:4]);await b.close()
asyncio.run(main())
