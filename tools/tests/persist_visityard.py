# A visitor at another pilot's Station (2057_visityard.js; Matt, 23 Dec 2026: "Alex can't purchase hulls at Dusk lanes station -
# Ship - Hulls nothin shows" / "it shows as Crimson for him rather than the color i chose"). Two guests on the real galaxy server:
# Clue owns a Cobalt company with a Station (Orbital Shipyard); Clie, with no company, flies there and docks.
#   python3 tools/tests/persist_visityard.py     (build the test copy first; DG_OUT=<folder> keeps screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT');COB='#4775e1';RGB='rgb(71, 117, 225)'
async def body(K):
  G,chk=K.G,K.check
  async def shot(n):
    if OUT:await K.C.screenshot(path=os.path.join(OUT,n))
  sid=await K.Hh("""(()=>{const P=S.pilots.clipid2;runAs('clipid2',()=>{devLedger(()=>coDefault(S.player))});const N=brSlot(P,true);S.brands[N].col=cpCol(cpOfHue(222));S.brands[N].name='Harbingers';P.co=P.co||{};P.co.ok=1;P.co.fund=1;
    const sid=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]).sort((a,b)=>HOP.mw[a]-HOP.mw[b])[0];
    devLedger(()=>{const R=makeStation(sid,'player','depot',stationSite(sid),{});R.pid='clipid2';R.pst=1;R.bld=['yard'];R.name='Clue Station'});S.pilots.clipid1.credits=21094;S.pilots.clipid1.rp=0;return sid})()""")
  mine=await G("(()=>{coSync();return JSON.stringify([PLAYER_COL,sideCol('player')])})()")
  chk('at a freeport, with no company, nothing changes',json.loads(mine)==['#e14766','#e14766'],mine)
  await K.undock();chk('flew to '+sid,await K.goto(sid));await K.wait(3000)
  r=json.loads(await G("""(()=>{const E=W.stationEnt,ct=[...document.querySelectorAll('#contacts button')].find(b=>/Clue Station/.test(b.textContent)),i=ct&&ct.querySelector('i');
    return JSON.stringify({fac:E&&E.fac,side:sideCol('player'),me:PLAYER_COL,sw:i&&getComputedStyle(i).backgroundColor})})()"""))
  chk("in flight the Station is the owner's colour (radar, name, Contacts), the visitor's own marker is not",r['side']==COB and r['sw']==RGB and r['me']=='#e14766',r)
  await shot('visitor_flight.png')
  await K.dock();await G("(()=>{openDock();return 1})()")
  await K.C.evaluate("(()=>{const f=t=>[...document.querySelectorAll('#dTabs button')].find(b=>t.test(b.innerText)).click();f(/^ship/i);f(/^hulls/i)})()");await K.wait(1500)
  r=json.loads(await G("JSON.stringify({role:dockCtx().drRole,tab:dockTab,n:document.querySelectorAll('#dBody .vyd').length,t:$('dBody').innerText,col:getComputedStyle($('dTitle')).color})"));print(r)
  chk("the dock's title is the owner's colour",r['col']==RGB,r['col'])
  t=r['t'].lower()
  chk('Hulls says why nothing is sold, once',r['tab']=='ship' and r['role']=='guest' and r['n']==1 and "belongs to clue" in t and "doesn't sell hulls to visitors" in t,r)
  chk('and names the nearest yards, what the pilot can take, and the next Rating','nearest yards: ' in t and 'jump' in t and 'light miner (free)' in t and 'contractor rating 2' in t and 'medium fighter (6,000 cr)' in t,r)
  await shot('visitor_hulls.png')
  y=json.loads(await G("(()=>{const L=vydNear(S.player,3);return JSON.stringify(L.map(x=>x[0].sid))})()"))
  ok=await K.Hh("(()=>{const P=S.pilots.clipid1,s0=P.sector,d0=P.docked;const r=%s.map(id=>{P.sector=id;P.docked='station';try{return runAs('clipid1',()=>!!dockCtx().hulls)}finally{P.sector=s0;P.docked=d0}});return JSON.stringify(r)})()"%json.dumps(y))
  chk('every yard it names does sell hulls to this pilot',len(y)==3 and json.loads(ok)==[True]*3,[y,ok])
  # as an Officer of the company the yard opens, the note goes, and the pilot's own colour is the company's
  await K.Hh("(()=>{const D=cmData();D.clipid2=D.clipid2||{m:{},inv:{}};D.clipid2.m=D.clipid2.m||{};D.clipid2.m.clipid1={r:3,t:Math.round(S.T),wd:[]};return 1})()")
  for i in range(40):
    if await G("cmMemberOf('clipid1')==='clipid2'"):break
    await K.wait(500)
  await K.wait(1000)
  r=json.loads(await G("(()=>{renderDock();coSync();return JSON.stringify({role:dockCtx().drRole,n:document.querySelectorAll('#dBody .vyd').length,sel:!!$('yardSelEl'),me:PLAYER_COL})})()"))
  chk("a company Officer gets the yard, no note, and the company's colour as their own",r=={'role':'officer','n':0,'sel':True,'me':COB},r)
pkit_run(body,gport='mw',two={'port':'mw'})
