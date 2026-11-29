# corvettes, stage 3 (weapons, payload, smuggling, booster, hold fire); stage 1: the hull in the yard (Pilot level 8), bought for credits with the ledger exact; flown, fitted and drawn; dev spawns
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
    print('fly',await ev("(()=>{devToggle();$('devFac').value='halcyon';devShips();$('devShip').value='corvette';devDo('hull');devToggle();return S.player.cls+' '+JSON.stringify(S.player.cvm)})()"))
    # set options at the dock: weapons -> point defence laser? keep cannon; payload missiles
    print('options',await ev("(()=>{devLedger(()=>{S.player.cvm=['weapons','payload','weapons']});S.player.cvo=[null,'msl','pdl'];cvRearm(S.player);refreshPlayerStats();return JSON.stringify(S.player.cva)})()"),await ev(LED))
    print('loadout opts html',await ev("(()=>{const c={storage:S.player.vault,storageName:'Vault'};const h=cvFitHtml(c,S.player);return (h.match(/data-act=\"cvopt\"/g)||[]).length})()"))
    await ev("(()=>{undock();return 1})()");await pg.wait_for_timeout(600)
    sock=await ev("(()=>{const e=W.player;return [0,1,2].map(i=>{const s=cvSock(e,i);return s?Math.round(d3(s,e))+'m n=('+[s.nx,s.ny,s.nz].map(v=>v.toFixed(2))+')':'none'}).join(' | ')})()")
    print('sockets',sock)
    await ev("(()=>{devSquad('pirate',6,['interceptor','bomber']);W.shotsN=0;const o=W.shots.push.bind(W.shots);W.shots.push=function(x){if(x&&x.tur&&x.src===W.player)W.shotsN++;return o(x)};return 1})()")
    m0=await ev("W.missiles.filter(m=>m.src===W.player).length")
    await pg.wait_for_timeout(9000)
    print('after 9 s: module shots',await ev("W.shotsN"),'payload left',await ev("JSON.stringify(S.player.cva)"),'enemies hurt',await ev("W.ents.filter(e=>e.side==='pirate'&&e.npc&&e.lastHit>0).length"),await ev(LED))
    print('pd vs missiles',await ev("(()=>{const e=W.player;const f=W.ents.find(x=>x.side==='pirate'&&x.alive);if(!f)return'no foe';let n=0;for(let i=0;i<5;i++){launchMissile(f,e,1,'missile',0,true);const m=W.missiles[W.missiles.length-1];const s=cvSock(e,2);m.x=s.x+s.nx*300;m.y=s.y+s.ny*300;m.z=s.z+s.nz*300;n++}const before=W.missiles.filter(m=>m.tgt===e).length;e.cvg[2].cd=0;for(let k=0;k<60;k++)cvGunners(e,1/30);return before+' -> '+W.missiles.filter(m=>m.tgt===e).length})()"))
    print('hold fire',await ev("(()=>{cvHoldToggle();const n=W.shotsN;for(let k=0;k<60;k++)cvGunners(W.player,1/30);const a=W.shotsN-n;cvHoldToggle();return a+' shots while holding; hold now '+!!S.player.cvHold})()"))
    print('npc corvettes duel',await ev("(()=>{devCorvettes('ostrova',1,['weapons','payload','weapons'],false);devCorvettes('pirate',1,[],false);devCorvettes('brood',1,[],false);devCorvettes('varkesh',1,['weapons','payload','weapons'],false);return W.ents.filter(e=>e.cls==='corvette'&&!e.isPlayer).map(e=>e.side+':'+JSON.stringify(e.cva||[])).join(' ')})()"))
    await pg.wait_for_timeout(6000)
    print('npc fired',await ev("W.ents.filter(e=>e.cls==='corvette'&&!e.isPlayer).map(e=>e.side+':'+JSON.stringify(e.cva||[])+' g='+!!e.cvg).join(' ')"),await ev(LED))
    print('smuggling',await ev("(()=>{devLedger(()=>{S.player.cvm=['smuggling','booster',null]});refreshPlayerStats();return 'hide '+hideCap(S.player)+' grade '+hideGrade(S.player)+' hold '+W.player.st.cargo+' gate '+unbGateHold().toFixed(2)+'/'+GATE_HOLD})()"),await ev(LED))
    print('fab refused',await ev("(()=>{dockErr='';const d=S.player.docked;S.player.docked='station';dockAction('make','cv_smuggling:1');S.player.docked=d;return dockErr})()"))
    print('haven stock',await ev("(()=>{const t=S.T;S.T=999;const r=Math.random;Math.random=()=>.01;for(let i=0;i<4;i++)cvHavenTick();Math.random=r;S.T=t;return S.econ.stock.pirate.cv_smuggling||0})()"),await ev(LED))
    print('fp stock never smuggling',await ev("(()=>{const t=S.T;S.T=999;const r=Math.random;Math.random=()=>.01;for(let i=0;i<60;i++)cvStockTick();Math.random=r;S.T=t;return FAC_IDS.some(f=>(S.econ.stock[f].cv_smuggling||0)>0)?'BAD':'ok'})()"),await ev(LED))
    await ev("(()=>{dock&&0;return 1})()")
    print('errors',errs[:4]);await b.close()
asyncio.run(main())
