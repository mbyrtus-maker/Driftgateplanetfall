# corvettes, stage 4 (hangar, tender, troops, intel, stealth, prospector, console); stage 1: the hull in the yard (Pilot level 8), bought for credits with the ledger exact; flown, fitted and drawn; dev spawns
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
    print('fly',await ev("(()=>{devToggle();$('devFac').value='halcyon';devShips();$('devShip').value='corvette';devDo('hull');devToggle();return S.player.cls+' '+JSON.stringify(S.player.cvm)+' drones cap '+CLASSES.corvette.drones+' bay '+(S.player.bay.drone||0)})()"),await ev(LED))
    print('stores',await ev("(()=>{devLedger(()=>{S.player.credits+=5000});const c0=S.player.credits;dockErr='';dockAction('cvstore');return dockErr+' paid '+(c0-S.player.credits)+' stores '+S.player.cvs})()"),await ev(LED))
    print('loadout box has stores',await ev("(()=>{const h=cvFitHtml(dockCtx(),S.player);return /Tender stores/.test(h)})()"))
    await ev("(()=>{undock();return 1})()");await pg.wait_for_timeout(1500)
    print('drones out',await ev("(W.player.drones||[]).filter(d=>d.alive).length"))
    print('console',await ev("(()=>{cvConToggle(true);const el=$('cvCon');return !el.hidden+' tabs '+[...el.querySelectorAll('[data-cv=tab]')].map(b=>b.textContent).join(',')})()"))
    print('berth switch',await ev("(()=>{cvConTab='hangar';cvConRender();const b=document.querySelector('#cvCon [data-cv=berth]');b.click();return 'cap '+cvDroneCap(S.player)+' fighter berth '+cvFighterBerth(S.player)})()"))
    # tender: a damaged friendly corvette beside us
    print('tender',await ev("(()=>{devCorvettes('',1,['weapons','cargo','intel'],true);const e=W.ents.filter(x=>x.cls==='corvette'&&x.order).slice(-1)[0];const p=W.player;e.x=p.x+150;e.y=p.y;e.z=p.z;e.hull=e.st.hull*.4;e.shield=0;W.cvT0=[e.hull,S.player.cvs];return 'set'})()"))
    print('h now',await ev("(()=>{const e=W.ents.filter(x=>x.cls==='corvette'&&x.order).slice(-1)[0];return Math.round(e.hull)+'/'+Math.round(e.st.hull)+' tendable '+cvTendable(W.player,e)+' d '+Math.round(d3(e,W.player))})()"))
    await pg.wait_for_timeout(4000)
    print('tended',await ev("(()=>{const e=W.ents.filter(x=>x.cls==='corvette'&&x.order).slice(-1)[0];return 'hull +'+Math.round(e.hull-W.cvT0[0])+' shield '+Math.round(e.shield)+' stores '+W.cvT0[1]+' -> '+Math.round(S.player.cvs)})()"),await ev(LED))
    # intel: radar on a masked ship; markets of this system
    print('radar',await ev("(()=>{devLedger(()=>{S.player.cvm=['intel','troops','stealth']});refreshPlayerStats();const e=W.ents.find(x=>x.npc&&x.alive&&x.type==='ship'&&x!==W.player);if(!e)return'no ship';const p=W.player;e.x=p.x+2000;e.y=p.y;e.z=p.z;e.masked=true;e.maskR=600;const a=mHid(e);const was=S.player.cvm;S.player.cvm=['troops',null,null];const b=mHid(e);S.player.cvm=was;e.masked=false;return 'with intel hidden='+a+' without='+b})()"))
    print('markets',await ev("intelSectors(S.player).has(S.player.sector)"))
    print('claim side',await ev("(()=>{S.player.cvCl=0;return cvClaimSide(S.player,{owner:null})+' / after use: '+(S.player.cvCl=S.T+100,cvClaimSide(S.player,{owner:null}))})()"))
    print('recon',await ev("(()=>{S.player.cvCl=0;const nb=NEIGH[S.player.sector][0];const a=cvReconSend(nb),b=cvReconSend(nb),c=cvReconSend(nb);S.T+=CVI.rec.go+1;cvReconTick();const has=intelSectors(S.player).has(nb);S.T-=CVI.rec.go+1;return [a,b,c].map(x=>x.slice(0,40)).join(' | ')+' | reads '+has})()"))
    # stealth
    print('stealth',await ev("(()=>{const p=W.player;p.energy=p.st.eCap;stealthOn();const r='on='+p.stealth+' R='+p.maskR;for(let i=0;i<30;i++)cvStealthTick(1);const e1=Math.round(p.energy/p.st.eCap*100);stealthOn();return r+' energy after 30 s '+e1+'% still='+p.stealth})()"))
    print('gunner breaks it',await ev("(()=>{const p=W.player;p.energy=p.st.eCap;if(!p.stealth)stealthOn();devLedger(()=>{S.player.cvm=['weapons','troops','stealth']});const s0=cvSock(p,0);cvShot(p,s0,{x:p.x+500,y:p.y,z:p.z,vx:0,vy:0,vz:0},1,SHOT_SPD);return 'stealth after shot '+p.stealth})()"))
    # troops: a beaten Ravager
    print('troops',await ev("(()=>{devLedger(()=>{S.player.cvm=['troops','troops',null]});refreshPlayerStats();S.player.troops=6;const m=devEnemyCap('pirate','carrier');const T=W.ents.find(x=>x.alive&&x.tok&&x.side==='pirate');if(!T)return'no ravager: '+m;const p=W.player;T.x=p.x+400;T.y=p.y;T.z=p.z;T.vx=T.vy=T.vz=0;T.shield=0;T.hull=T.st.hull*.2;W.tgt={kind:'ship',ref:T};W.cvTT=T;return m.slice(0,60)})()"))
    print('dbg',await ev("(()=>{const T=W.cvTT,p=W.player;return JSON.stringify({tok:!!T.tok,side:T.side,host:hostE(p.side,T),sh:T.shield,hf:T.hull/T.st.hull,d:Math.round(d3(T,p)),tgt:W.tgt&&W.tgt.kind,has:cvHas(S.player,'troops'),cvq:S.player.troops,dk:S.player.docked,dead:W.dead,b:cvBoardable(p,T)})})()"))
    print('direct',await ev("(()=>{try{for(let i=0;i<12;i++)cvTroops(W.player,1);return 'B.t='+W.cvB.t+' q='+S.player.troops+' boards='+W.cvTT.cvBoard}catch(e){return 'ERR '+e.message}})()"))
    await ev("(()=>{const o=worldUpdate;worldUpdate=function(dt){const T=W.cvTT,p=W.player;p.hull=p.st.hull;if(T&&T.alive){T.shield=0;T.hull=Math.min(Math.max(T.hull,T.st.hull*.12),T.st.hull*.2);T.x=p.x+400;T.y=p.y;T.z=p.z;T.vx=p.vx;T.vy=p.vy;T.vz=p.vz;if(T.tok){T.tok.spin=null;T.tok.dest=null}W.tgt={kind:'ship',ref:T}}return o.apply(this,arguments)};return 1})()")
    for i in range(40):
      await ev("(()=>{const T=W.cvTT,p=W.player;p.hull=p.st.hull;if(T&&T.alive){T.shield=0;T.hull=Math.min(T.hull,T.st.hull*.2);T.x=p.x+400;T.y=p.y;T.z=p.z;W.tgt={kind:'ship',ref:T}}return 1})()");await pg.wait_for_timeout(1000)
      st=await ev("(()=>{const T=W.cvTT;return T&&T.tok?T.tok.side:'gone'})()")
      if i<3:print('loop',await ev("JSON.stringify({al:W.cvTT.alive,inW:W.ents.includes(W.cvTT),ts:W.cvTT.tok.sector,ws:W.sid,hull:Math.round(W.cvTT.hull),fl:W.cvTT.fleeing||W.cvTT.tok.flee||null,b:W.cvB&&{t:W.cvB.t,tg:!!W.cvB.tgt},tgt:W.tgt&&W.tgt.kind,alive:W.player.alive,cls:W.player.cls,dk:S.player.docked,dead:W.dead,ok:cvBoardable(W.player,W.cvTT),sh:W.cvTT.shield})"))
      if st!='pirate':break
    print('captured',await ev("(()=>{const T=W.cvTT;W.cvTT=null;return (T&&T.tok?T.tok.side+' '+capName(T.tok):'gone')+' companies left '+S.player.troops+' boards '+(T&&T.cvBoard)})()"),await ev(LED))
    # prospector
    pid=await ev("(()=>{const sid=Object.keys(PLANETS).find(s=>NEIGH[S.player.sector].includes(s))||Object.keys(PLANETS)[0];return sid})()")
    print('planet system',pid)
    print('prospector',await ev(f"(()=>{{devLedger(()=>{{S.player.cvm=['prospector','intel',null]}});exitSector();S.player.sector='{pid}';enterSector('{pid}');const a=cvProStart();for(let i=0;i<25;i++)cvProTick(1);const L=prSites('{pid}');return a.slice(0,50)+' | charted '+L.filter(s=>s.kn&&s.kn.player).length+'/'+L.length+' again: '+cvProStart().slice(0,40)}})()"),await ev(LED))
    print('errors',errs[:4]);await b.close()
asyncio.run(main())
