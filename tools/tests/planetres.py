# Planetfall stage 2: gases, deposits, surveys, probes, rigs (yours and the powers'), survey data, the ledger and an old save.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT','/tmp')
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(!(Math.abs(l.tot[e]-S.ledger0.tot[e])<1e-6))b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
GO="""((sid,cls)=>{const P=S.player;if(P.docked)undock();exitSector();P.sector=sid;P.docked=null;enterSector(sid);if(cls&&P.cls!==cls){devHull(cls);W.player.cls=P.cls}const e=W.player;pfToSurf(e);return P.cls})"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    W=lambda s:pg.wait_for_timeout(int(s*1000))
    print('new game',await ev("""JSON.stringify({gasV:S.gasV,raws:RAWS.length,sites:Object.keys(S.pres).length,solidDeps:prSites('hu').length,wells:prSites('cv').length,well0:prSites('cv')[0],dep0:prSites('hu')[0],
      stock:FAC_IDS.map(f=>[f,S.econ.stock[f].fcell,S.econ.stock[f].hy]),tier:FAC_IDS.map(f=>factionTier(f))})"""))
    print('ledger at start',await ev(LED))
    print('recipes',await ev("""JSON.stringify({eng2:upgRecipe('engine',2),sh2:upgRecipe('shield',2),wp4:upgRecipe('weapon',4),pw5:upgRecipe('power',5),arm2:upgRecipe('armor',2),part2:partUpg(2),part5:partUpg(5),fcellMass:mass('fcell'),rigkit:mass('rigkit'),fcellVal:baseValue('fcell')})"""))
    await ev("(()=>{undock();return 1})()")
    # survey on a solid world in a Scout
    print('to Rime in a scout',await ev(GO+"('hu','scout')"))
    s0=json.loads(await ev("JSON.stringify(prSites('hu')[0])"))
    print('  fly low over deposit 0',await ev(f"""(()=>{{const e=W.player,s=prSites('hu')[0];e.x=s.x+900;e.z=s.z;e.y=PF.Y+pfH('hu',e.x,e.z)+250;e.vx=e.vy=e.vz=0;prSurveyTick();return JSON.stringify({{rev:s.rev,smp:s.smp,svd:S.player.svd}})}})()"""))
    print('  F in the air (needs landing)',await ev("""(()=>{const r=prKey();return JSON.stringify({handled:r,smp:prSites('hu')[0].smp})})()"""))
    print('  land beside it, F',await ev("""(()=>{const e=W.player,s=prSites('hu')[0];e.x=s.x+120;e.z=s.z;e.y=PF.Y+pfH('hu',e.x,e.z)+e.st.radius+15;e.vx=e.vy=e.vz=0;const c=landCandidate();const ok=c&&landOn(c.a);const r=prKey();return JSON.stringify({landed:!!e.landed,handled:r,smp:s.smp,amt:s.amt,k:s.k})})()"""))
    await W(1.5);await pg.screenshot(path=OUT+'/pr_survey.png')
    # a gas giant: the bands and a probe
    print('to Coldlight Major',await ev(GO+"('cv','scout')"))
    print('  above the clouds, F',await ev("""(()=>{const e=W.player;e.y=PF.Y+400;const r=prKey();return JSON.stringify({handled:r,probe:!!W.prProbe})})()"""))
    print('  dive into a band at well 1',await ev("""(()=>{const e=W.player,s=prSites('cv')[1];const d=(PR.bands[s.b][0]+PR.bands[s.b][1])/2;e.x=s.x+600;e.z=s.z;e.y=PF.Y-d;W.prProbe=null;const r=prKey();return JSON.stringify({band:prBand(e),want:s.b,handled:r,probe:!!W.prProbe})})()"""))
    await W(5);print('  probe result',await ev("""JSON.stringify(prSites('cv').map(s=>[s.b,s.smp,Math.round(prAmt(s))]))"""))
    await pg.screenshot(path=OUT+'/pr_band.png')
    # deploy a rig on the sampled deposit in a Heavy Hauler
    print('to Rime in a heavy hauler',await ev(GO+"('hu','bulker')"))
    print('  rig kit + supplies',await ev("""(()=>{const P=S.player;devLedger(()=>{inv.add(P.cargo,'rigkit',1);inv.add(P.cargo,'hy',40);inv.add(P.cargo,'plate',8)});return JSON.stringify({hold:invMass(P.cargo),cap:W.player.st.cargo})})()"""))
    print('  land at deposit 0 and F',await ev("""(()=>{const e=W.player,s=prSites('hu')[0];e.x=s.x+100;e.z=s.z+60;e.y=PF.Y+pfH('hu',e.x,e.z)+e.st.radius+15;e.vx=e.vy=e.vz=0;e.landed=null;const c=landCandidate();const ok=c&&landOn(c.a);const r=prKey();const R=S.rigs.find(R=>R.owner==='player');return JSON.stringify({landed:!!e.landed,handled:r,rig:R&&{id:R.id,silo:R.silo},claimed:s.rig})})()"""))
    print('  ledger',await ev(LED))
    print('  a minute of work',await ev("""(()=>{for(let i=0;i<6;i++)strategicTick();const R=S.rigs.find(R=>R.owner==='player');return JSON.stringify({silo:R.silo,st:R.st,left:prSites('hu')[0].amt})})()"""))
    print('  ledger',await ev(LED))
    await ev("""(()=>{const e=W.player;e.landed=null;const R=S.rigs.find(R=>R.owner==='player'),q=prRigPos(R);e.x=q.x+500;e.z=q.z+300;e.y=q.y+260;faceInstant(e,-500,-200,-300);e.vx=e.vy=e.vz=0;e.pfSpd=0;return 1})()""")
    await W(.4);await pg.screenshot(path=OUT+'/pr_rig_ground.png')
    print('  dock',await ev("""(()=>{const e=W.player,R=S.rigs.find(R=>R.owner==='player'),q=prRigPos(R);e.x=q.x+150;e.y=q.y+120;e.z=q.z;e.vx=e.vy=e.vz=0;const ch=dockChoice();const ok=tryDock();return JSON.stringify({ch:ch&&ch.k,ok,docked:S.player.docked,ctx:dockCtx().kind,tab:dockTab})})()"""))
    await W(.6);await pg.screenshot(path=OUT+'/pr_rig_dock.png')
    print('  load the output',await ev("""(()=>{const P=S.player,R=prRig(P.rigId),k=R.silo.fe?'fe':Object.keys(R.silo).find(k=>k!=='hy'&&k!=='plate');dockAction('mv',k+':out:all');return JSON.stringify({k,hold:P.cargo[k],silo:R.silo})})()"""))
    print('  ledger',await ev(LED))
    await ev("(()=>{dockTab='home';renderDock();return 1})()");await W(.4);await pg.screenshot(path=OUT+'/pr_rig_home.png')
    print('  undock',await ev("""(()=>{undock();const e=W.player;return JSON.stringify({docked:S.player.docked,agl:Math.round(pfAgl(e)),spd:Math.round(e.pfSpd)})})()"""))
    await W(2);print('  flying after',await ev("JSON.stringify({agl:Math.round(pfAgl(W.player)),alive:W.player.alive})"))
    # the powers run their own rigs: an hour of strategic ticks
    print('AI planets',await ev("""JSON.stringify(Object.fromEntries(FAC_IDS.map(f=>[f,prAiPlanets(f)])))"""))
    print('an hour',await ev("""(()=>{const t0=Date.now();for(let i=0;i<360;i++){S.T+=10;strategicTick()}return JSON.stringify({ms:Date.now()-t0,rigs:S.rigs.map(R=>[R.owner,R.sid,R.st,invMass(R.silo)]),conv:(S.traders||[]).filter(t=>/^(rig|rkit|rb):/.test(t.key)).length,
      stock:FAC_IDS.map(f=>[f,S.econ.stock[f].fcell||0,S.econ.stock[f].cpack||0,S.econ.stock[f].hy||0,factionTier(f)]),drift:GASES.map(g=>Math.round(S.drift[g]||0))})})()"""))
    print('  ledger',await ev(LED))
    print('two hours more',await ev("""(()=>{for(let i=0;i<720;i++){S.T+=10;strategicTick()}return JSON.stringify({rigs:S.rigs.map(R=>[R.owner,R.sid,R.st,invMass(R.silo)]),stock:FAC_IDS.map(f=>[f,S.econ.stock[f].fcell||0,S.econ.stock[f].cpack||0,S.econ.stock[f].pcell||0,S.econ.stock[f].hy||0,factionTier(f)])})})()"""))
    print('  ledger',await ev(LED))
    # an AI rig on screen, raided and sabotaged
    ai=await ev("""(()=>{const R=S.rigs.find(R=>R.owner!=='player');return R?R.sid:''})()""")
    if ai:
      print('to an AI rig',ai,await ev(GO+f"('{ai}','bulker')"))
      await ev(f"""(()=>{{const e=W.player,R=S.rigs.find(R=>R.owner!=='player'&&R.sid==='{ai}'),q=prRigPos(R);e.x=q.x+420;e.z=q.z+260;e.y=q.y+180;faceInstant(e,-420,-120,-260);e.vx=e.vy=e.vz=0;e.pfSpd=0;window._AR=R;return 1}})()""")
      await W(.5);await pg.screenshot(path=OUT+'/pr_rig_ai.png')
      print('  raid',await ev("""(()=>{const e=W.player,R=_AR,q=prRigPos(R);e.x=q.x+100;e.y=q.y+80;e.z=q.z;e.vx=e.vy=e.vz=0;tryDock();const k=Object.keys(R.silo).find(k=>R.silo[k]>0);const st0=S.player.stand[R.owner];if(k)dockAction('mv',k+':out:1');return JSON.stringify({docked:S.player.docked,k,stand:[st0,S.player.stand[R.owner]]})})()"""))
      print('  sabotage',await ev("""(()=>{dockAction('prig','sab');return JSON.stringify({gone:!S.rigs.includes(_AR),docked:S.player.docked})})()"""))
      print('  ledger',await ev(LED))
    # survey data sold at a power's station
    print('sell data',await ev("""(()=>{const P=S.player,f=FAC_IDS[1];exitSector();P.sector=FAC_HOME(f);enterSector(P.sector);P.docked='station';openDock('home');const L=prSellable(f,P),cr=P.credits;const html=document.getElementById('dock').innerHTML.includes('Survey data');dockAction('prig','sell');return JSON.stringify({sites:L.length,shown:html,paid:P.credits-cr,left:prSellable(f,P).length,msg:dockErr})})()"""))
    print('  ledger',await ev(LED))
    await ev("(()=>{undock();return 1})()")
    # an older save (phase 1): no gases anywhere; it loads, gets its sites and seed stocks, and balances
    print('old save',await ev("""(()=>{const st=JSON.parse(JSON.stringify(S));delete st.gasV;delete st.pres;delete st.rigs;const strip=o=>{if(o)for(const g of GASES)delete o[g]};for(const id in st.sectors)strip(st.sectors[id].debris);strip(st.drift);strip(st.ledger0.tot);for(const id in st.outposts)strip(st.outposts[id].fort);
      for(const f in st.econ.stock)for(const k of [...GASES,'fcell','cpack','pcell','catal','fcore'])delete st.econ.stock[f][k];migrate(st);const l=ledger();const nan=RAWS.filter(e=>!isFinite(l.tot[e]));return JSON.stringify({gasV:S.gasV,sites:Object.keys(S.pres).length,nan,fcell:S.econ.stock[FAC_IDS[0]].fcell})})()"""))
    print('  ledger',await ev(LED))
    print('  ticks after',await ev("""(()=>{for(let i=0;i<30;i++){S.T+=10;strategicTick()}return 1})()"""),await ev(LED))
    print('errors',len(errs));[print(' ',e) for e in errs[:12]]
    await b.close()
asyncio.run(main())
