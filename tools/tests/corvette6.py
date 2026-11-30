# corvette jobs (29 Nov 2026 rework): multi-step jobs of two or three tasks that need different modules, each task paid when
# done (data and ore when reported at the issuer's station), a completion bonus for all of them, the gold story job, dropping
# keeps what was paid; claim jobs tell a corvette pilot to use the Intel Suite; Act IV step; the ledger stays exact; screenshot
import asyncio,os
from playwright.async_api import async_playwright
G='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr '+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b:'exact'})()"""
BOARD="""(()=>{const L=jobsList(dockCtx(),S.player,[S.player.cargo]).filter(j=>j.ty==='corv');return L.map(j=>String(j.title).replace(/<[^>]+>/g,'')+' | '+j.pay+' | '+String(j.sub).replace(/<[^>]+>/g,'')).join('\\n  ')})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':900});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and 'Failed to load' not in m.text else None)
    await pg.goto(G+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("undock()");await pg.wait_for_timeout(800)
    await ev("devCvMe('ostrova',['intel','prospector','mining'])")
    sid=await ev("FAC_HOME('ostrova')")
    await ev(f"(()=>{{exitSector();S.player.sector='{sid}';enterSector('{sid}');S.player.docked='station';openDock('jobs')}})()");await pg.wait_for_timeout(800)
    print('board\n  '+await ev(BOARD))
    print(await ev(LED))
    # take a job with a market report in it
    print('take',await ev("(()=>{const L=jobsList(dockCtx(),S.player,[]).filter(j=>j.ty==='corv');const j=L.find(j=>CVJ_OFF[j.id]&&CVJ_OFF[j.id].steps.some(s=>s.k==='mkt'))||L[0];dockErr='';dockAction(j.btn[0],j.btn[1]);const J=S.player.cvj;return dockErr+' || steps '+J.steps.map(s=>s.k+':'+s.pay).join(',')+' bonus '+cvJobBonus(J)})()"))
    c0=await ev("S.player.credits")
    print('read the market (away) then report',await ev("""(()=>{const P=S.player,J=P.cvj,s=J.steps.find(s=>s.k==='mkt');if(!s)return'no mkt';P.docked=null;P.pintel=P.pintel||{};P.pintel[s.sid]={T:S.T+1};cvJobTick();const a=s.got+' '+s.done;P.docked='station';cvJobTick();return a+' → reported '+s.done+' paid '+s.paid})()"""))
    print('partial paid',await ev("S.player.credits")-c0,await ev(LED))
    await ev("(()=>{openDock('jobs');renderDock()})()");await pg.wait_for_timeout(300)
    await ev("(()=>{const id=S.player.cvj.id;const b=document.querySelector(`#dock [data-act=jsel][data-arg='${id}']`);if(b){b.scrollIntoView({block:'center'});b.click()}})()");await pg.wait_for_timeout(500)
    await pg.screenshot(path='/tmp/cvjob_multi.png')
    print('finish the rest',await ev("""(()=>{const P=S.player,J=P.cvj,c=P.credits;for(const s of J.steps)if(!s.done)cvStepDone(P,s,'test');return 'job '+(P.cvj?'still open':'complete')+' · paid '+(P.credits-c)})()"""),await ev(LED))
    print('gold paid',await ev("(pxOf(S.player).cnt||{}).cvgold"))
    print('drop keeps paid',await ev("""(()=>{const L=jobsList(dockCtx(),S.player,[]).filter(j=>j.ty==='corv');const j=L[0];dockAction(j.btn[0],j.btn[1]);const P=S.player,J=P.cvj,c=P.credits;cvStepDone(P,J.steps[0],'test');const got=P.credits-c;dockAction('cvjdrop','x');return 'paid '+got+' · '+dockErr+' · credits kept '+(P.credits-c===got)})()"""),await ev(LED))
    print('claim job for a corvette',await ev("""(()=>{const L=jobsList(dockCtx(),S.player,[]).filter(j=>String(j.id).startsWith('cl:'));return L.length?String(L[0].sub).replace(/<[^>]+>/g,'')+' | fix '+JSON.stringify(L[0].fix||null)+' | need '+L[0].need:'no claim jobs'})()"""))
    await ev("devCvMe('ostrova',['weapons','prospector','mining'])")
    print('claim job, no Intel',await ev("""(()=>{const L=jobsList(dockCtx(),S.player,[]).filter(j=>String(j.id).startsWith('cl:'));return L.length?String(L[0].sub).replace(/<[^>]+>/g,'')+' | need '+L[0].need:'no claim jobs'})()"""))
    print('freeport',await ev("""(()=>{const fp=Object.keys(S.stations).find(s=>S.stations[s].owner==='neutral'&&S.stations[s].kind==='free');exitSector();S.player.sector=fp;enterSector(fp);S.player.docked='station';devCvMe('ostrova',['tender','mining','cargo']);return jobsList(dockCtx(),S.player,[]).filter(j=>j.ty==='corv').map(j=>String(j.title).replace(/<[^>]+>/g,'')+' | '+j.pay+' | '+String(j.sub).replace(/<[^>]+>/g,'')).join(' || ')})()"""))
    print('act IV step',await ev("ACTS.find(a=>a.n===4).steps.some(s=>s[0]==='iv_corv')"))
    print('errors',errs[:4]);await b.close()
asyncio.run(main())
