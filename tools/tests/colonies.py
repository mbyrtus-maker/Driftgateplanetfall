# Planetfall stage 3: colonies. Starting Towns, needs and growth, decline, founding your own, a supply route, selling to a
# power's colony, blockade, biomass, the ledger, an old (stage 2) save, and screenshots.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT','/tmp')
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(!(Math.abs(l.tot[e]-S.ledger0.tot[e])<1e-6))b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
GO="""((sid,cls)=>{const P=S.player;if(P.docked)undock();exitSector();P.sector=sid;P.docked=null;enterSector(sid);if(cls&&P.cls!==cls){devHull(cls);W.player.cls=P.cls}const e=W.player;pfToSurf(e);return P.cls})"""
COLS="""JSON.stringify((S.cols||[]).map(c=>({n:c.name,o:c.owner,sid:c.sid,st:coStage(c),pop:+c.pop.toFixed(2),un:+c.unrest.toFixed(2),store:Object.fromEntries(Object.entries(c.store).filter(x=>x[1]>0)),blk:coBlocked(c),route:c.route&&c.route.st})))"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    W=lambda s:pg.wait_for_timeout(int(s*1000))
    print('new game',await ev("JSON.stringify({colV:S.colV,bio:S.bio,food:FAC_IDS.map(f=>S.econ.stock[f].food)})"))
    print('colonies',await ev(COLS))
    print('ledger',await ev(LED))
    print('food recipe',await ev("JSON.stringify({food:comp('food').bm,med:ITEMS.med.recipe,colkit:mass('colkit')})"))
    await ev("(()=>{undock();return 1})()")
    print('3 hours',await ev("""(()=>{for(let i=0;i<1080;i++){S.T+=10;strategicTick()}return 1})()"""),await ev(COLS))
    print('  ledger',await ev(LED))
    print('  convoys',await ev("""JSON.stringify((S.traders||[]).filter(t=>/^(col|colo|cb):/.test(t.key)).map(t=>[t.key,t.side,haulWhat(t)]))"""))
    # starve one: two needs gone for 40 minutes
    print('starve',await ev("""(()=>{const c=S.cols[0];devLedger(()=>{for(const k of ['food','plate','med'])c.store[k]=0});const f=c.owner,st=S.econ.stock[f],keep={};devLedger(()=>{for(const k of['food','plate','med']){keep[k]=st[k]||0;st[k]=0}});
      const p0=c.pop;for(let i=0;i<300;i++){S.T+=10;coTick(c)}const r={pop:[+p0.toFixed(2),+c.pop.toFixed(2)],un:c.unrest.toFixed(2),st:coStage(c),shortT:c.shortT};devLedger(()=>{for(const k in keep)st[k]=keep[k]});return JSON.stringify(r)})()"""))
    print('  ledger',await ev(LED))
    # found your own colony on a jungle world
    sid=await ev("""Object.keys(PLANETS).find(s=>PLANETS[s].type==='jungle'&&!coOf(s)&&!(S.stations[s]&&S.stations[s].owner&&S.stations[s].owner!=='neutral'&&hostile(sideNorm('player'),S.stations[s].owner)))||Object.keys(PLANETS).find(s=>pfSolid(s)&&!coOf(s))""")
    print('found on',sid,await ev(GO+f"('{sid}','bulker')"))
    print('  kit + food',await ev("""(()=>{const P=S.player;P.decl=P.decl||{name:'Tester Co',T:S.T};P.sworn=null;devLedger(()=>{P.cargo={};inv.add(P.cargo,'colkit',1);inv.add(P.cargo,'food',8);inv.add(P.cargo,'plate',6)});return invMass(P.cargo)})()"""))
    print('  land and F',await ev("""(()=>{const e=W.player;e.x=3000;e.z=2600;e.y=PF.Y+pfH(W.sid,e.x,e.z)+e.st.radius+15;e.vx=e.vy=e.vz=0;e.landed=null;const c=landCandidate();c&&landOn(c.a);const r=prKey();const C=coOf(W.sid);return JSON.stringify({landed:!!e.landed,handled:r,col:C&&{n:C.name,o:C.owner,store:C.store,pop:C.pop}})})()"""))
    print('  ledger',await ev(LED))
    await ev("""(()=>{const e=W.player,c=coOf(W.sid),q=coPos(c);e.landed=null;e.x=q.x+900;e.z=q.z+500;e.y=q.y+380;faceInstant(e,-900,-300,-500);e.vx=e.vy=e.vz=0;e.pfSpd=0;return 1})()""")
    await W(.5);await pg.screenshot(path=OUT+'/co_outpost.png')
    print('  dock',await ev("""(()=>{const e=W.player,c=coOf(W.sid),q=coPos(c);e.x=q.x+200;e.y=q.y+150;e.z=q.z;e.vx=e.vy=e.vz=0;const ok=tryDock();if(W.coAnim){const A=W.coAnim;A.t=A.dur;coAnimStep(A,W.player,.016);A.hold=W.t-1;coAnimStep(A,W.player,.016)}return JSON.stringify({ok,docked:S.player.docked,ctx:dockCtx().kind})})()"""))
    await W(.5);await pg.screenshot(path=OUT+'/co_dock.png')
    print('  route from vault',await ev("""(()=>{const P=S.player,L=coSources();if(!L.length)return 'no sources';const src=L[0];devLedger(()=>{const st=coSrcStore(src);inv.add(st,'food',60);inv.add(st,'plate',30)});dockAction('col','src:'+src);dockAction('col','hrs:6');return JSON.stringify({src,route:coOf(W.sid).route,msg:dockErr})})()"""))
    await ev("(()=>{undock();return 1})()")
    print('  2 hours',await ev("""(()=>{for(let i=0;i<720;i++){S.T+=10;strategicTick()}const c=coOf(W.sid);return JSON.stringify({pop:c.pop.toFixed(2),st:coStage(c),store:c.store,route:c.route,paid:c.paid,bio:S.bio[c.sid]})})()"""))
    print('  ledger',await ev(LED))
    print('  6 hours more',await ev("""(()=>{const c=coOf(W.sid);for(let i=0;i<2160;i++){S.T+=10;strategicTick();if(i%360===0){const s=coSrcStore(c.route.src);devLedger(()=>{inv.add(s,'food',40);inv.add(s,'plate',20);inv.add(s,'med',10)})}}return JSON.stringify({pop:c.pop.toFixed(2),st:coStage(c),store:c.store,route:c.route&&c.route.st,un:c.unrest})})()"""))
    print('  ledger',await ev(LED))
    # sell supplies to a power's colony
    ai=await ev("(S.cols.find(c=>c.owner!=='player')||{}).sid")
    print('to',ai,await ev(GO+f"('{ai}','bulker')"))
    print('  sell food',await ev("""(()=>{const P=S.player,c=coOf(W.sid),q=coPos(c);P.stand[c.owner]=10;devLedger(()=>{P.cargo={};inv.add(P.cargo,'food',20)});const e=W.player;e.x=q.x+150;e.y=q.y+100;e.z=q.z;e.vx=e.vy=e.vz=0;e.landed=null;const ok=tryDock();if(W.coAnim){const A=W.coAnim;A.t=A.dur;coAnimStep(A,W.player,.016);A.hold=W.t-1;coAnimStep(A,W.player,.016)}const cr=P.credits,price=coPrice(c,'food');dockAction('col','sell:food');return JSON.stringify({ok,price,got:P.credits-cr,left:P.cargo.food||0,msg:dockErr})})()"""))
    await W(.4);await pg.screenshot(path=OUT+'/co_ai_dock.png')
    print('  ledger',await ev(LED))
    await ev("(()=>{undock();const e=W.player,c=coOf(W.sid),q=coPos(c);e.x=q.x+1100;e.z=q.z+700;e.y=q.y+500;faceInstant(e,-1100,-400,-700);e.vx=e.vy=e.vz=0;e.pfSpd=0;return 1})()")
    await W(.5);await pg.screenshot(path=OUT+'/co_ai_town.png')
    # blockade: a hostile power takes the planet's system
    print('blockade',await ev("""(()=>{const c=S.cols.find(c=>c.owner!=='player');const f2=FAC_IDS.find(f=>f!==c.owner&&hostile(f,c.owner))||'brood';const had=S.stations[c.sid];S.stations[c.sid]=S.stations[c.sid]||{owner:f2,kind:'depot',sid:c.sid,stub:1};const o=S.stations[c.sid].owner;S.stations[c.sid].owner=f2;const b=coBlocked(c);S.stations[c.sid].owner=o;if(!had)delete S.stations[c.sid];return JSON.stringify({by:f2,blocked:b,after:coBlocked(c)})})()"""))
    # an older save (stage 2): no colonies, no biomass
    print('old save',await ev("""(()=>{const st=JSON.parse(JSON.stringify(S));delete st.colV;delete st.cols;delete st.bio;for(const id in st.sectors)delete st.sectors[id].debris.bm;delete st.drift.bm;delete st.ledger0.tot.bm;migrate(st);const l=ledger();return JSON.stringify({colV:S.colV,cols:S.cols.length,nan:RAWS.filter(e=>!isFinite(l.tot[e]))})})()"""))
    print('  ledger',await ev(LED),await ev("""(()=>{for(let i=0;i<60;i++){S.T+=10;strategicTick()}return 1})()"""),await ev(LED))
    print('errors',len(errs));[print(' ',e) for e in errs[:12]]
    await b.close()
asyncio.run(main())
