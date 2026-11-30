# corvettes, stage 6 (corvette jobs, the gold story job, Act IV step); stage 1: the hull in the yard (Pilot level 8), bought for credits with the ledger exact; flown, fitted and drawn; dev spawns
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
    print('at',await ev("S.player.sector+' docked '+S.player.docked+' owner '+dockCtx().owner"))
    print('fly',await ev("(()=>{devToggle();$('devFac').value='ostrova';devShips();$('devShip').value='corvette';devDo('hull');devToggle();devLedger(()=>{S.player.cvm=['intel','prospector','tender']});refreshPlayerStats();return S.player.cls+' '+JSON.stringify(S.player.cvm)})()"))
    # dock at a power station: move to a power home
    sid=await ev("FAC_HOME('ostrova')")
    print('to',sid,await ev(f"(()=>{{exitSector();S.player.sector='{sid}';enterSector('{sid}');S.player.docked='station';return dockCtx().owner}})()"))
    print('board',await ev("(()=>{const L=jobsList(dockCtx(),S.player,[S.player.cargo,S.player.vault]).filter(j=>j.ty==='corv');return L.map(j=>j.title+' | '+j.pay).join(' || ')})()"))
    print('take mkt',await ev("(()=>{const j=jobsList(dockCtx(),S.player,[]).find(j=>j.id.startsWith('cvj:mkt'));if(!j)return'none';dockErr='';dockAction(j.btn[0],j.btn[1]);return dockErr})()"))
    c0=await ev("S.player.credits")
    print('read + report',await ev("(()=>{const j=S.player.cvj;S.player.pintel=S.player.pintel||{};S.player.pintel[j.sid]={T:S.T+1,b:{},s:{},n:{}};cvJobTick();const a=j.prog;cvJobTick();return a+' | job now '+(S.player.cvj?S.player.cvj.k:'done')})()"),'paid',await ev("S.player.credits")-c0,await ev(LED))
    print('gold done',await ev("!!(pxOf(S.player).cnt.cvgold)"),'xp',await ev("S.player.px.xp"))
    print('board gold mark gone',await ev("jobsList(dockCtx(),S.player,[]).filter(j=>j.ty==='corv'&&j.gold).length"))
    print('nrec',await ev("(()=>{const j=jobsList(dockCtx(),S.player,[]).find(j=>j.id.startsWith('cvj:nrec'));if(!j)return'none';dockAction(j.btn[0],j.btn[1]);const J=S.player.cvj;cvRecon(S.player)[0]=({sid:J.sid,at:S.T-1,until:S.T+50,ready:S.T+200});cvJobTick();cvJobTick();return S.player.cvj?'still '+S.player.cvj.prog:'done'})()"),await ev(LED))
    print('surv',await ev("(()=>{const j=jobsList(dockCtx(),S.player,[]).find(j=>j.id.startsWith('cvj:surv'));if(!j)return'none';dockAction(j.btn[0],j.btn[1]);const J=S.player.cvj;for(const s of prSites(J.sid)){s.kn=s.kn||{};s.kn.player=1}S.player.cvPro=S.T+100;cvJobTick();cvJobTick();return (S.player.cvj?'still '+S.player.cvj.prog:'done')+' power charts '+prSites(J.sid).filter(s=>s.kn.ostrova).length+'/'+prSites(J.sid).length})()"),await ev(LED))
    print('ord',await ev("(()=>{const j=jobsList(dockCtx(),S.player,[]).find(j=>j.id.startsWith('cvj:ord'));if(!j)return'none (no capitals)';dockAction(j.btn[0],j.btn[1]);return 'taken '+S.player.cvj.k})()"))
    print('drop',await ev("(()=>{dockAction('cvjdrop','x');return dockErr+' '+!!S.player.cvj})()"))
    print('freeport road',await ev("(()=>{const fp=Object.keys(S.stations).find(s=>S.stations[s].owner==='neutral'&&S.stations[s].kind==='free');exitSector();S.player.sector=fp;enterSector(fp);S.player.docked='station';const j=jobsList(dockCtx(),S.player,[]).find(j=>j.id.startsWith('cvj:road'));if(!j)return'none';dockAction(j.btn[0],j.btn[1]);return dockErr})()"))
    print('road progress',await ev("(()=>{undock();const p=W.player;const x=W.ents.find(e=>e.alive&&e.type==='ship'&&!e.isPlayer&&(e.indId||e.role==='ind'||e.side==='neutral'));if(!x)return'no independent here';x.x=p.x+100;x.y=p.y;x.z=p.z;x.hull=x.st.hull*.3;S.player.cvs=100;const c0=S.player.credits;for(let i=0;i<40;i++){x.x=p.x+100;x.y=p.y;x.z=p.z;cvTender(p,.5)}return 'acc '+Math.round(S.player.cvj.acc)+' fee '+(S.player.credits-c0)})()"),await ev(LED))
    print('act IV step',await ev("ACTS.find(a=>a.n===4).steps.some(s=>s[0]==='iv_corv')"))
    print('errors',errs[:4]);await b.close()
asyncio.run(main())
