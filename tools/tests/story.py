# the Pilot storyline: acts open at their Pilot levels; steps complete from what the pilot does (already done counts); XP and
# Varga's pay (from the Compact's treasury: ledger exact); act completion; the journal; the side choice; carried by the callsign
import asyncio,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(!(Math.abs(l.tot[e]-S.ledger0.tot[e])<1e-6))b.push(e);if(Math.abs(l.credits-S.ledger0.credits)>.01)b.push('cr '+(l.credits-S.ledger0.credits).toFixed(2));return b.length?'DRIFT '+b:'exact'})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1300,'height':820});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player&&W&&W.player)")',timeout=90000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    print('level 1',await ev("(()=>{stTick();return JSON.stringify({acts:stActs(S.player).length,j:stHtml(S.player).includes('opens at Pilot level 2')})})()"))
    print('level 2',await ev("(()=>{const P=S.player,X=pxOf(P);X.plv=2;stTick();return JSON.stringify({acts:stActs(P).map(a=>a.n),journal:stHtml(P).includes('Dark gate')})})()"))
    print('steps',await ev("""(()=>{const P=S.player,X=pxOf(P),c0=P.credits,xp0=X.xp;stEv(P,'cnt:jobs');stEv(P,'scoutsys',2);stEv(P,'ok:intelfor');stTick();
      const St=stOf(P);return JSON.stringify({done:Object.keys(St.done),paid:P.credits-c0,xp:X.xp-xp0,act1:!!St.acts[1]})})()"""))
    print('ledger',await ev(LED))
    print('distress',await ev("""(()=>{const P=S.player;S.distress=S.distress||[];S.distress.push({key:P.sector+':Somebody',T2:S.T,T:S.T});stTick();const St=stOf(P);return JSON.stringify({dist:!!St.done.i_dist,act1:!!St.acts[1]})})()"""))
    print('level 11 choose',await ev("""(()=>{const P=S.player,X=pxOf(P);X.plv=11;const St=stOf(P);for(const A of ACTS.slice(0,4)){St.acts[A.n]=1;for(const q of A.steps)St.done[q[0]]=1}stTick();const h=stHtml(P);dockAction('ststay');stTick();return JSON.stringify({open:stActs(P).map(a=>a.n),stayBtn:h.includes('ststay'),msg:dockErr,chosen:!!stOf(P).done.v_choose,side:stSide(P)})})()"""))
    print('carry',await ev("""(()=>{const P=S.player,p=pxClean(JSON.parse(JSON.stringify(P.px)));return JSON.stringify({acts:p.story.acts,done:Object.keys(p.story.done).length,stay:p.story.stay})})()"""))
    print('pilot page',await ev("(()=>{const h=pxHtml(S.player);const St=stOf(S.player);return h.includes('Story · The Silent Gates')+' only current:'+(h.split('class=\"rcard\"').length-1)+' completed line:'+h.includes('Completed:')+' shown done (docked, expected):'+ACTS.flatMap(A=>A.steps).filter(q=>St.done[q[0]]&&stHtml(S.player).includes(esc(q[1]))).map(q=>q[0]).join(',')})()"))
    print('ledger',await ev(LED))
    print('errors',errs[:3]);await b.close()
asyncio.run(main())
