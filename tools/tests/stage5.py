# Assault Bay and boarding (station, outpost, capital ship), Brood creep on a planet (gate down, spread, rigs, nests, colony war),
# and the Unbound hidden market (job, contraband kit, setting it down, docking, colony buying). Ledger exact throughout.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT','/tmp')
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(!(Math.abs(l.tot[e]-S.ledger0.tot[e])<1e-6))b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+' | '.join(str(a) for a in [m.text[:1500]])+' @'+json.dumps(m.location)) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.add_init_script("(()=>{const ce=console.error.bind(console);console.error=(...a)=>ce(...a.map(x=>x&&x.stack?x.stack.split('\\n').slice(0,10).join(' | '):x))})()");await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(2500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    W=lambda s:pg.wait_for_timeout(int(s*1000))
    await ev("(()=>{undock();return 1})()")
    # ---- assault bay
    print('bay',await ev("""(()=>{const P=S.player;const c0=pwCap();devHull('bulker');W.player.cls=P.cls;const c1=pwCap();P.fit=P.fit||{};const ok=(typeof fitSet==='function');return JSON.stringify({noBay:c0,bulkerNoBay:c1,item:!!ITEMS.pt_abay,util:!!UTIL.abay,stocked:Object.values(S.stations).some(R=>R.owner==='neutral'&&(mkStock(R).pt_abay||0)>0)})})()"""))
    print('fit',await ev("""(()=>{const P=S.player;const f0=fitHas;window._fh=fitHas;fitHas=function(P2,k){return k==='abay'?true:f0.apply(this,arguments)};return JSON.stringify({cap:pwCap()})})()"""))
    # board a hostile depot with its shields down
    r=await ev("""(()=>{const P=S.player;const f=FAC_IDS[0];P.sworn=FAC_IDS[1];try{relAdd(f,P.sworn,-200,'test')}catch(e){};(P.aggro||(P.aggro={}))[f]=S.T+9999;
      const sid=Object.keys(S.stations).find(k=>S.stations[k].owner===f&&S.stations[k].kind==='depot'&&!PLANETS[k])||Object.keys(S.stations).find(k=>S.stations[k].owner===f&&!PLANETS[k]);exitSector();P.sector=sid;enterSector(sid);const E=W.stationEnt,e=W.player;E.shield=0;
      P.troops=pwCap();const T=asbTargets();e.x=E.x+E.r+40;e.y=E.y;e.z=E.z;e.vx=e.vy=e.vz=0;asbAlertTick();const k=asbKey();return JSON.stringify({sid,kind:E.rec.kind,targets:T.map(t=>t.k),key:k,asb:!!W.asb,troops:P.troops})})()""")
    print('board depot',r)
    await W(.5);await pg.screenshot(path=OUT+'/s5_board.png')
    print(' result',await ev("""(()=>{W.asb.t0=W.t-99;asbTick();const R=S.stations[S.player.sector];return JSON.stringify({owner:R.owner,sworn:S.player.sworn})})()"""))
    print('  ledger',await ev(LED))
    # ---- Brood creep: the Brood holds a planet system
    sid=await ev("""(()=>{const sid=Object.keys(PLANETS).find(s=>PLANETS[s].type==='jungle'&&coOf(s))||Object.keys(PLANETS).find(s=>coOf(s));const R=S.stations[sid];window._RO=R&&R.owner;if(R)R.owner='brood';
      const c=coOf(sid);let rg=null;devLedger(()=>{rg=prMakeRig(c.owner,sid,prSites(sid)[0]);inv.add(rg.silo,'hy',10)});return sid})()""")
    print('creep on',sid)
    for k in range(10):
      await ev(f"(()=>{{const R=S.stations['{sid}'];if(R)R.owner='brood';for(let i=0;i<60;i++){{S.T+=10;strategicTick()}}return 1}})()")
      print(' ',(k+1)*10,'min',await ev(f"""(()=>{{const w=S.pw['{sid}'],c=coOf('{sid}');return JSON.stringify({{hp:Math.round(w.hp),dark:w.dark>S.T,creep:+(w.creep||0).toFixed(3),R:Math.round(crpR(w)),nests:crpNests('{sid}',w).length,rigs:S.rigs.filter(R=>R.sid==='{sid}').length,col:c&&{{o:c.owner,un:+c.unrest.toFixed(2),medx:+(coRate(c,'med')/Math.max(1e-9,CO.need.med*c.pop)).toFixed(1)}},war:w.war&&[w.war.att,w.war.z.map(z=>[+z.a.toFixed(1),+z.d.toFixed(1)])],bio:S.bio['{sid}']&&S.bio['{sid}'].amt}})}})()"""))
    print('  ledger',await ev(LED))
    print('surface',await ev(f"""(()=>{{const P=S.player;exitSector();P.sector='{sid}';enterSector('{sid}');pfToSurf(W.player);const w=S.pw['{sid}'],N=crpNests('{sid}',w),n=N[0],e=W.player;if(!n)return 'no nests';const g=coGround('{sid}',n.x,n.z);e.x=n.x+500;e.z=n.z+300;e.y=PF.Y+g+260;faceInstant(e,-500,-240,-300);e.vx=e.vy=e.vz=0;e.pfSpd=0;
      window._PI=setInterval(()=>{{e.vx=e.vy=e.vz=0;e.pfSpd=0;e.hull=e.st.hull}},16);return JSON.stringify({{nests:N.length}})}})()"""))
    await W(4);await pg.screenshot(path=OUT+'/s5_creep.png')
    print(' burn a nest',await ev(f"""(()=>{{const w=S.pw['{sid}'],e=W.player,c0=w.creep,n=crpNests('{sid}',w)[0],g=coGround('{sid}',n.x,n.z);for(let j=0;j<20;j++){{W.shots.push({{x:n.x+60,y:PF.Y+g+30,z:n.z,vx:-2500,vy:-200,vz:0,dmg:60,side:'player',src:e,ttl:1,col:'#ffcc66'}});shotsUpdate(.02)}}return JSON.stringify({{creep:[+c0.toFixed(3),+w.creep.toFixed(3)],nests:crpNests('{sid}',w).length}})}})()"""))
    await ev("clearInterval(window._PI);1")
    print('  ledger',await ev(LED))
    # ---- hidden market
    print('hm job',await ev("""(()=>{const P=S.player;exitSector();const hv=Object.keys(S.stations).find(k=>S.stations[k].owner==='pirate');P.sector=hv;enterSector(hv);P.docked='station';openDock('jobs');const c=dockCtx();const L=jobsList(c,P,[P.cargo],false,false).filter(j=>String(j.id).startsWith('hm:'));
      if(L[0])dockAction('hmjob',L[0].sid);const r={haven:hv,haveHaven:!!c.haven,jobs:L.map(j=>j.title),kit:P.cargo.hmkit||0,hmj:P.hmj,contra:contraFor(P,FAC_IDS[0]).map(x=>x.k)};undock();return JSON.stringify(r)})()"""))
    print('  ledger',await ev(LED))
    print('set down',await ev("""(()=>{const P=S.player;if(!P.hmj)return 'no job';const sid=P.hmj.sid,c=coOf(sid);exitSector();P.sector=sid;enterSector(sid);pfToSurf(W.player);const e=W.player,a=1.3;e.x=c.x+Math.cos(a)*4200;e.z=c.z+Math.sin(a)*4200;e.x=clamp(e.x,-10000,10000);e.z=clamp(e.z,-10000,10000);e.y=PF.Y+(pfGas(sid)?coDeck(sid,e.x,e.z):coGround(sid,e.x,e.z))+e.st.radius+15;e.vx=e.vy=e.vz=0;e.landed=null;const L=landCandidate();L&&landOn(L.a);
      const r=prKey();return JSON.stringify({sid,landed:!!e.landed,r,hm:S.hmk&&S.hmk[sid]&&{x:S.hmk[sid].x},kit:P.cargo.hmkit||0,cr:P.credits})})()"""))
    print('  ledger',await ev(LED))
    print('dock hm',await ev("""(()=>{const P=S.player,sid=W.sid,H=S.hmk&&S.hmk[sid];if(!H)return 'none';const e=W.player;e.landed=null;e.x=H.x+150;e.z=H.z;e.y=PF.Y+coGround(sid,e.x,e.z)+80;e.vx=e.vy=e.vz=0;const ok=tryDock();const c=dockCtx();const r={ok,docked:P.docked,kind:c.kind,market:!!c.market};for(const t of['home','trade','market'])try{dockTab=t;renderDock()}catch(err){r.err=String(err)}return JSON.stringify(r)})()"""))
    await W(.5);await pg.screenshot(path=OUT+'/s5_hm.png')
    print(' colony buys',await ev("""(()=>{const P=S.player;undock();const sid=W.sid,c=coOf(sid),H=S.hmk[sid];devLedger(()=>{inv.add(S.econ.stock.pirate,'food',40);c.store.food=0});for(let i=0;i<30;i++){S.T+=10;strategicTick()}return JSON.stringify({hm:H.stock,food:c.store.food,un:c.unrest})})()"""))
    print('  ledger',await ev(LED))
    print('errors',len(errs));[print(' ',e) for e in errs[:12]]
    await b.close()
asyncio.run(main())
