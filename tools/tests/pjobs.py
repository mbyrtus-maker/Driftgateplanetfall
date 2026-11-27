# planet jobs: triggers, taking, doing and paying for relief, evac, rig, pod, survey, recon and envoy; the ledger stays exact
import asyncio,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(!(Math.abs(l.tot[e]-S.ledger0.tot[e])<1e-6))b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
GO="""((sid,cls)=>{const P=S.player;if(P.docked)undock();exitSector();P.sector=sid;P.docked=null;enterSector(sid);if(cls&&P.cls!==cls){devHull(cls);W.player.cls=P.cls}const e=W.player;pfToSurf(e);return P.cls})"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1300,'height':820});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(undock(),1)")
    tick=lambda n:ev(f"(()=>{{for(let i=0;i<{n};i++){{S.T+=10;strategicTick()}}return 1}})()")
    # relief: starve a colony's plate for 10+ min
    await ev("""(()=>{const c=S.cols[0];window._c=c;devLedger(()=>{c.store.plate=0;S.econ.stock[c.owner].plate=0});return 1})()""")
    for i in range(7):
      await ev("(()=>{devLedger(()=>{_c.store.plate=0;S.econ.stock[_c.owner].plate=0});return 1})()");await tick(10)
    await ev("(()=>{_c.shS={plate:S.T-700};devLedger(()=>{_c.store.plate=0});pjxTriggers();return 1})()")
    print('jobs',await ev("JSON.stringify(pjxL().map(j=>[j.kind,j.title]))"))
    print('relief',await ev("""(()=>{const P=S.player,j=pjxL().find(j=>j.kind==='relief'&&j.colId===_c.id);if(!j)return 'none';P.docked='col';P.colId=_c.id;dockAction('pjxtake',j.id);const t=dockErr;devLedger(()=>inv.add(P.cargo,j.k,j.n));const cr=P.credits;dockAction('pjxdo',j.id);const r=t+' | '+dockErr+' | paid '+(P.credits-cr)+' mine '+P.pjx;P.docked=null;return r})()"""))
    print('ledger',await ev(LED))
    # evac: a rioting colony
    await ev("(()=>{_c.loy=15;_c._uSet=_c.unrest=.85;return 1})()");await tick(1)
    print('evac',await ev("""(()=>{const P=S.player,j=pjxL().find(j=>j.kind==='evac'&&j.colId===_c.id);if(!j)return 'none';P.docked='col';P.colId=_c.id;dockAction('pjxtake',j.id);dockAction('pjxdo',j.id);const a=dockErr;const sid=pjxOwnerStation(j.by,_c.sid);P.docked='station';const s0=P.sector;P.sector=sid;const cr=P.credits;pjxOnDock();const r=a+' | at '+sid+' paid '+(P.credits-cr)+' trips '+j.trips;P.sector=s0;P.docked=null;dockAction('pjxdrop',j.id);return r})()"""))
    print('ledger',await ev(LED))
    # rig repair
    print('rig',await ev("""(()=>{const R=(S.rigs||[]).find(R=>FAC_IDS.includes(R.owner));if(!R)return 'no AI rig';R.worn=1;pjxTriggers();const j=pjxL().find(j=>j.kind==='rig'&&j.rigId===R.id);if(!j)return 'no job';const P=S.player;P.docked='station';dockAction('pjxtake',j.id);P.docked='rig';P.rigId=R.id;devLedger(()=>{inv.add(P.cargo,'plate',6);inv.add(P.cargo,'hy',20)});const cr=P.credits;dockAction('pjxdo',j.id);const r=dockErr+' paid '+(P.credits-cr)+' worn '+R.worn;P.docked=null;return r})()"""))
    print('ledger',await ev(LED))
    # envoy
    print('envoy',await ev("""(()=>{const c=S.cols[1];c.owner='neutral';c._own='neutral';c.fav={halcyon:20,ostrova:25};pjxTriggers();const js=pjxL().filter(j=>j.kind==='envoy'&&j.colId===c.id);if(js.length<2)return 'jobs '+js.length;const j=js.find(j=>j.side==='ostrova'),P=S.player;P.docked='col';P.colId=c.id;dockAction('pjxtake',j.id);dockAction('pjxdo',j.id);const a=dockErr;const sid=pjxOwnerStation('ostrova',c.sid);const s0=P.sector;P.sector=sid;P.docked='station';const cr=P.credits;pjxOnDock();const r=a+' | paid '+(P.credits-cr)+' fav '+JSON.stringify(c.fav);P.sector=s0;P.docked=null;return r})()"""))
    print('ledger',await ev(LED))
    # survey: a Scout over three areas
    sv=await ev("""(()=>{S.pjx.svT={};pjxTriggers();const j=pjxL().find(j=>j.kind==='survey'&&!j.taken);return j?j.id+':'+j.sid:''})()""")
    print('survey job',sv)
    if sv:
      jid,sid=sv.split(':')
      print(' go',await ev(GO+f"('{sid}','scout')"))
      print(' take',await ev(f"(()=>{{S.player.docked='station';dockAction('pjxtake',{jid});S.player.docked=null;return dockErr}})()"))
      for i in range(3):
        await ev(f"""(()=>{{const j=pjxById({jid}),q=j.pts[{i}],e=W.player;e.x=q.x;e.z=q.z;e.y=PF.Y+pfH(W.sid,q.x,q.z)+150;e.vx=e.vy=e.vz=0;return 1}})()""");await pg.wait_for_timeout(700)
      print(' done',await ev(f"(()=>{{const j=pjxById({jid});return j?'still open got '+j.got:'finished, credits '+S.player.credits}})()"))
    print('ledger',await ev(LED))
    # pod: kill an AI ship on this surface
    print('pod2',await ev("""(()=>{const p0=W.player;pjxAdd({kind:'pod',key:'t1',by:'neutral',sid:W.sid,x:p0.x+400,y:PF.Y+pfH(W.sid,p0.x+400,p0.z)+4,z:p0.z,pay:400,title:'Downed pilot test'});const p=W.player;const s=(W.ents||[]).find(x=>x!==p&&x.alive&&x.kind!=='station'&&x.cls&&FAC_IDS.includes(x.side));let e=s;if(!e){return 'no AI ship in system'}e.x=p.x+300;e.z=p.z;e.y=p.y;killShip(e,p,null);const j=pjxL().find(j=>j.kind==='pod'&&!j.taken);return j?j.title:'no pod job'})()"""))
    print('pod pick',await ev("""(()=>{const j=pjxL().find(j=>j.kind==='pod'&&!j.taken);if(!j)return 'none';const P=S.player;P.pjx=null;P.docked='station';dockAction('pjxtake',j.id);P.docked=null;const e=W.player;e.x=j.x+20;e.z=j.z;e.y=j.y+10;e.vx=e.vy=e.vz=0;pjxFly(.1);const a=j.aboard;P.docked='station';const cr=P.credits;pjxOnDock();P.docked=null;return 'aboard '+a+' paid '+(P.credits-cr)})()"""))
    print('ledger',await ev(LED))
    print('recon',await ev("""(()=>{const sid=W.sid,w=pwOf(sid);w.war={ph:'siege',att:'varkesh',def:'halcyon',z:[],as:{}};pjxTriggers();const j=pjxL().find(j=>j.kind==='recon');w.war=null;if(!j)return 'no recon';const P=S.player;P.pjx=null;P.docked='station';dockAction('pjxtake',j.id);P.docked=null;const e=W.player;
      for(const q of j.pts){e.x=q.x;e.z=q.z;e.y=PF.Y+pfH(sid,q.x,q.z)+100;for(let i=0;i<60;i++)pjxFly(.1)}const got=j.got.length;e.y=0;const cr=P.credits;pjxFly(.1);return dockErr+' | points '+got+' paid '+(P.credits-cr)+' open '+!!pjxById(j.id)})()"""))
    print('ledger',await ev(LED))
    print('errors',errs[:3]);await b.close()
asyncio.run(main())
