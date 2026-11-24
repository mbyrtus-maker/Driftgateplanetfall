# Planetfall phase 1: planets and planetary gates. The gate sits in a planet system; passing it in the speed band puts you
# on the surface, outside the band bounces you; lift, gravity and drag; ground strikes; the exit ring; autopilot through
# both rings; terrain line of sight (radar and AI); followers through the gate; a patrol losing you; ground landing with the
# Landing kit; a surface Lair (ledger exact); day and night; screenshots of space and surface.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT','/tmp')
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    W=lambda s:pg.wait_for_timeout(int(s*1000))
    print('title',await ev("document.title"))
    await ev("(()=>{undock();return 1})()")
    sid=os.environ.get('PSID','hu')
    print('planets',await ev("JSON.stringify({n:Object.keys(PLANETS).length,solid:Object.keys(PLANETS).filter(pfSurf).length,bad:Object.keys(PLANETS).filter(k=>!DEF[k])})"))
    print('geo',await ev(f"""(()=>{{const P=S.player;exitSector();P.sector='{sid}';P.docked=null;enterSector('{sid}');const g=pfGeo('{sid}');const gs=GATES['{sid}'].map(x=>Math.round(Math.acos(Math.max(-1,Math.min(1,(x.x*g.n.x+x.z*g.n.z)/Math.hypot(x.x,x.z))))*57));return JSON.stringify({{ring:g.ring,n:g.n,gateAngles:gs}})}})()"""))
    # put the player 900 m in front of the ring, nose and motion through it
    put="""((sp)=>{const g=pfGeo(W.sid),n=g.n,e=W.player;e.x=g.ring.x-n.x*300;e.y=g.ring.y-n.y*300;e.z=g.ring.z-n.z*300;e.vx=n.x*sp;e.vy=n.y*sp;e.vz=n.z*sp;qLook(n.x,n.y,n.z,0,1,0,e.q);apOn=false;return 1})"""
    await ev(put+"(W.player.st.maxSpd*1.8)");await W(.3)
    await pg.screenshot(path=OUT+'/pf_space_ring.png')
    await ev("keys.KeyW=false");
    for i in range(6):
      await W(1)
    print('too fast (1.8x top speed)',await ev("JSON.stringify({surface:pfIn(W.player),y:Math.round(W.player.y)})"))
    await ev(put+"(100)");
    for i in range(40):
      await W(.6)
      if await ev("pfIn(W.player)"):break
    await W(.5);await pg.screenshot(path=OUT+'/pf_space_ring2.png')
    print('in band (100 m/s)',await ev("JSON.stringify({surface:pfIn(W.player),agl:Math.round(pfAgl(W.player)),sub:$('hSub').textContent})"))
    await W(1.5);await pg.screenshot(path=OUT+'/pf_surface_arrive.png')
    print('falling without thrust',await ev("""(()=>{const e=W.player;const y0=e.y-PF.Y;e.vx=e.vy=e.vz=0;return y0})()"""))
    await W(2);print('  after 2 s',await ev("JSON.stringify({vy:Math.round(W.player.vy),agl:Math.round(pfAgl(W.player))})"))
    print('ground strike',await ev("""(()=>{const e=W.player,h=pfH(W.sid,e.x,e.z);e.y=PF.Y+h+40;e.vx=0;e.vz=0;e.vy=-160;window._h0=e.hull+e.shield;return 1})()"""))
    await W(1);print('  hull+shield lost',await ev("Math.round(window._h0-(W.player.hull+W.player.shield))"),'above ground',await ev("pfAgl(W.player)>0"))
    print('LOS',await ev("""(()=>{const sid=W.sid;let best=null;for(let x=-9000;x<=9000;x+=600)for(let z=-9000;z<=9000;z+=600){const h=pfH(sid,x,z);if(!best||h>best.h)best={x,z,h}}
      const a={id:'A',x:best.x-1500,y:PF.Y+pfH(sid,best.x-1500,best.z)+40,z:best.z},bb={id:'B',x:best.x+1500,y:PF.Y+pfH(sid,best.x+1500,best.z)+40,z:best.z},hi={id:'C',x:best.x+1500,y:PF.Y+best.h+900,z:best.z};
      return JSON.stringify({peak:Math.round(best.h),lowBothSides:pfLOS(a,bb),oneHigh:pfLOS(a,hi)})})()"""))
    print('terrain range',await ev("""(()=>{const g=pfGrid(W.sid);let mn=1e9,mx=-1e9;for(const v of g.h){mn=Math.min(mn,v);mx=Math.max(mx,v)}return JSON.stringify({min:Math.round(mn),max:Math.round(mx),underRing:Math.round(pfH(W.sid,0,0))})})()"""))
    # a hostile behind a ridge can't see you: radar and AI
    print('hostile behind ridge',await ev("""(()=>{const sid=W.sid,P=S.player;P.stand.halcyon=-80;let best=null;for(let x=-8000;x<=8000;x+=500)for(let z=-8000;z<=8000;z+=500){const h=pfH(sid,x,z);if(!best||h>best.h)best={x,z,h}}
      const e=W.player;e.x=best.x-1400;e.z=best.z;e.y=PF.Y+pfH(sid,e.x,e.z)+30;e.vx=e.vy=e.vz=0;
      const n=makeNPC('patrol','halcyon','striker',1,{},null);n.x=best.x+1400;n.z=best.z;n.y=PF.Y+pfH(sid,n.x,n.z)+30;W.ents.push(n);window._N=n;
      return JSON.stringify({los:pfLOS(e,n),seenByYou:seenShip(n),hidFromIt:mHid(e,n),found:findHostile(n,4000)===e})})()"""))
    print('  same pair, you climb above the ridge',await ev("""(()=>{const e=W.player;e.y=PF.Y+pfH(W.sid,e.x,e.z)+2200;W._pfl={};return JSON.stringify({los:pfLOS(e,_N),seenByYou:seenShip(_N),found:findHostile(_N,4000)===e})})()"""))
    print('  drop back behind (tracking memory 8 s)',await ev("""(()=>{const e=W.player;e.y=PF.Y+pfH(W.sid,e.x,e.z)+30;W._pfl={};pfMark(_N,e);return JSON.stringify({stillTracked:!mHid(e,_N)})})()"""))
    print('  9 s later',await ev("""(()=>{const e=W.player;_N._pfs[pfIdOf(e)]=W.t-9;W._pfl={};return JSON.stringify({hidden:mHid(e,_N)})})()"""))
    print('lost the patrol',await ev("""(()=>{const e=W.player;_N.ai.tgt=e;pfLostTick();_N.ai.tgt=null;pfLostTick();return JSON.stringify({role:_N.role})})()"""))
    await W(4);print('  it climbs out (on surface?)',await ev("JSON.stringify({surface:pfIn(_N),alive:_N.alive,agl:Math.round(pfAgl(_N))})"))
    await ev("(()=>{despawn(_N);S.player.stand.halcyon=0;return 1})()")
    # ground landing with the landing kit
    print('land',await ev("""(()=>{const e=W.player;e.y=PF.Y+pfH(W.sid,e.x,e.z)+e.st.radius+20;e.vx=e.vy=e.vz=0;const c=landCandidate();const ok=c&&landOn(c.a);return JSON.stringify({cand:!!c,ok,landed:!!e.landed,masked:e.masked})})()"""))
    await W(1);print('  sat on the ground',await ev("JSON.stringify({agl:Math.round(pfAgl(W.player)),vy:W.player.vy})"))
    print('  lift off',await ev("(()=>{liftOff();return JSON.stringify({landed:!!W.player.landed})})()"))
    # a surface Lair
    print('lair',await ev("""(()=>{const P=S.player;P.cls='freighter';fitOf(P);refreshPlayerStats();devLedger(()=>{P.cargo={frame:1,plate:6}});const e=W.player;e.y=PF.Y+pfH(W.sid,e.x,e.z)+120;const why=lairSpot(P).why;const m=lairBuildB();const L=lairsOf(P).find(x=>x.sid===W.sid);return JSON.stringify({why,msg:m,surf:L&&L.surf,agl:L&&Math.round(L.y-PF.Y-pfH(W.sid,L.x,L.z))})})()"""))
    print('ledger',await ev(LED))
    print('  scout 3 km away, then 1.5 km in sight',await ev("""(()=>{const P=S.player,L=lairsOf(P).find(x=>x.surf);S.T=L.build+1;P.stand.varkesh=-70;const s=makeNPC('scout','varkesh','scout',1,{},null);s.role='scout';s.x=L.x+3000;s.z=L.z;s.y=PF.Y+pfH(W.sid,s.x,s.z)+1500;W.ents.push(s);lairWorldB(.1);const a=JSON.stringify(L.seen);
      s.x=L.x+1500;s.y=PF.Y+pfH(W.sid,s.x,s.z)+700;W._pfl={};lairWorldB(.1);const b2=JSON.stringify(L.seen);despawn(s);L.seen={};P.stand.varkesh=0;return a+' → '+b2})()"""))
    # follower: a hostile chasing you in space comes through behind you
    print('follow',await ev("""(()=>{const P=S.player,S0=W.sid;exitSector();P.x=0;P.y=0;P.z=0;P.docked=null;enterSector(S0);const g=pfGeo(W.sid),e=W.player;e.x=g.ring.x-g.n.x*700;e.y=g.ring.y-g.n.y*700;e.z=g.ring.z-g.n.z*700;P.stand.halcyon=-80;
      const n=makeNPC('patrol','halcyon','striker',1,{},null);n.x=e.x-g.n.x*600;n.y=e.y-g.n.y*600;n.z=e.z-g.n.z*600;W.ents.push(n);n.ai.tgt=e;n.ai.hunt=e;n.ai.huntUntil=W.t+60;window._F=n;return pfIn(e)})()"""))
    await ev(put+"(100)")
    for i in range(80):
      await W(.5)
      if await ev("pfIn(_F)"):break
    print('  you and the chaser',await ev("JSON.stringify({you:pfIn(W.player),chaser:pfIn(_F),alive:_F.alive,feed:[...document.querySelectorAll('#cEv div span')].slice(0,3).map(s=>s.textContent)})"))
    await ev("(()=>{despawn(_F);S.player.stand.halcyon=0;return 1})()")
    # autopilot out through the exit ring
    print('autopilot to exit',await ev("""(()=>{const e=W.player;e.x=3500;e.z=-2600;e.y=PF.Y+pfH(W.sid,e.x,e.z)+300;e.vx=e.vy=e.vz=0;W.tgt=pfRingT();toggleAutopilot();return JSON.stringify({ap:apOn,tgt:W.tgt&&W.tgt.kind})})()"""))
    for i in range(180):
      await W(.5)
      if not await ev("pfIn(W.player)"):break
    print('  out',await ev("JSON.stringify({space:!pfIn(W.player),pos:[Math.round(W.player.x),Math.round(W.player.y),Math.round(W.player.z)],agl:pfIn(W.player)?Math.round(pfAgl(W.player)):null,hull:Math.round(W.player.hull)})"))
    # autopilot down through the space ring
    print('autopilot down',await ev("""(()=>{const e=W.player,g=pfGeo(W.sid);apOn=false;e.x=g.ring.x-g.n.x*2500+600;e.y=g.ring.y+300;e.z=g.ring.z-g.n.z*2500;e.vx=e.vy=e.vz=0;W.tgt=pfRingT();toggleAutopilot();return apOn})()"""))
    for i in range(300):
      await W(.5)
      if await ev("pfIn(W.player)"):break
    print('  down',await ev("JSON.stringify({surface:pfIn(W.player)})"))
    await ev("apOn=false");await W(2)
    await pg.screenshot(path=OUT+'/pf_surface_day.png')
    await ev("(()=>{const g=pfGeo(W.sid),A=g.sax,e=W.player;apOn=false;e.x=g.sring.x-A.x*1400;e.y=g.sring.y-A.y*1400;e.z=g.sring.z-A.z*1400;e.vx=e.vy=e.vz=0;qLook(A.x,A.y,A.z,0,1,0,e.q);cam.snap=true;return 1})()");await W(1.2);await pg.screenshot(path=OUT+'/pf_exit_ring.png')
    print('night',await ev("""(()=>{let k=0;for(let i=0;i<48;i++){S.T+=50;if(pfDay(W.sid).k<.1){k=1;break}}return JSON.stringify({night:pfNight(W.sid),clock:pfClock(W.sid)})})()"""))
    await W(1.5);await pg.screenshot(path=OUT+'/pf_surface_night.png')
    print('dusk',await ev("""(()=>{for(let i=0;i<200;i++){S.T+=15;const d=pfDay(W.sid);if(d.y>-.02&&d.y<.12&&d.hr>4&&d.hr<12)break}return pfClock(W.sid)})()"""))
    await W(1);await pg.screenshot(path=OUT+'/pf_surface_dawn.png')
    print('low canyon view',await ev("""(()=>{const sid=W.sid;let best=null;for(let x=-8000;x<=8000;x+=250)for(let z=-8000;z<=8000;z+=250){const h=pfH(sid,x,z),hh=Math.max(pfH(sid,x+600,z),pfH(sid,x-600,z),pfH(sid,x,z+600),pfH(sid,x,z-600));const d=hh-h;if(!best||d>best.d)best={x,z,d}}
      for(let i=0;i<200;i++){S.T+=15;if(pfDay(sid).k>.9)break}const e=W.player;e.x=best.x;e.z=best.z;e.y=PF.Y+pfH(sid,e.x,e.z)+60;e.vx=e.vy=e.vz=0;qLook(1,0,.2,0,1,0,e.q);return Math.round(best.d)})()"""))
    await W(.8);await pg.screenshot(path=OUT+'/pf_canyon.png')
    # a gas giant: gate into the upper atmosphere, cloud deck, pressure, no ground
    print('gas giant',await ev("""(()=>{const P=S.player,S0='cv';exitSector();P.sector=S0;P.docked=null;P.x=0;P.y=0;P.z=0;enterSector(S0);const g=pfGeo(S0),n=g.n,e=W.player;e.x=g.ring.x-n.x*1500;e.y=g.ring.y-n.y*1500+300;e.z=g.ring.z-n.z*1500;e.vx=e.vy=e.vz=0;qLook(n.x,n.y-.12,n.z,0,1,0,e.q);cam.snap=true;return JSON.stringify({ring:!!g.ring})})()"""))
    await W(1.5);await pg.screenshot(path=OUT+'/pf_gas_space.png')
    await ev(put+"(100)")
    for i in range(30):
      await W(.5)
      if await ev("pfIn(W.player)"):break
    print('  through',await ev("JSON.stringify({surface:pfIn(W.player),sub:$('hSub').textContent,land:!!landCandidate(),lair:lairSpot(S.player).why})"))
    await ev("(()=>{const e=W.player;e.y=PF.Y+400;e.vx=e.vy=e.vz=0;qLook(1,-.15,.3,0,1,0,e.q);cam.snap=true;return 1})()");await W(1.2);await pg.screenshot(path=OUT+'/pf_gas_above.png')
    print('  in the deck',await ev("(()=>{const e=W.player;e.y=PF.Y+pfH(W.sid,e.x,e.z)-900;e.vx=e.vy=e.vz=0;window._g0=e.hull+e.shield;return Math.round(pfAgl(e))})()"))
    await W(2);await pg.screenshot(path=OUT+'/pf_gas_deck.png')
    print('  pressure damage',await ev("Math.round(window._g0-(W.player.hull+W.player.shield))"))
    print('map',await ev("(()=>{toggleMap();mapSel=W.sid;renderMapSide();return $('mapSide').innerText.split('\\n').filter(l=>/Planet|Calder|world|giant/.test(l)).slice(0,3).join(' | ')})()"))
    await W(.6);await pg.screenshot(path=OUT+'/pf_map.png');await ev("toggleMap()")
    print('save/load position',await ev("(()=>{syncPlayer();const s=serialize();return JSON.stringify({y:Math.round(s.player?s.player.y:S.player.y)})})()"))
    print('ledger',await ev(LED))
    await W(10)
    print('after flight',await ev("JSON.stringify({T:Math.round(S.T),surface:pfIn(W.player),dgErr:(window.__dgErr||[]).slice(-4)})"))
    print('errors',errs[:6]);await b.close()
asyncio.run(main())
