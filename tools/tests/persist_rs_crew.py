# On a copy of the server's galaxy (rskit.py): Smaggler and GMan dock at the Cinder Reach Depot, see each other walking, no dock tab
# or Company section scrolls sideways, GMan joins Smaggler's Mining/Cargo/Mining corvette's crew, boards at launch, and runs a Mining
# Bay seat (1907_cvjcall.js, 1910_tabsfit.js). RS_SAVE=<folder> CHROME=<chromium> python3 tools/tests/persist_rs_crew.py
import asyncio,json,sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rskit import run,SM,GM
OUT=os.environ.get('RS_OUT','/tmp/rs_shots/');os.makedirs(OUT,exist_ok=True)
PEERS="JSON.stringify(Object.values(LW&&LW.pup||{}).filter(e=>e.role==='pilot').map(e=>({n:e.pname,rp:e.rp,cls:e.cls,mf:meshFac(e),x:Math.round(e.x),y:Math.round(e.y),z:Math.round(e.z),alive:e.alive})))"
CLOSE="(()=>{for(const id of ['coRep','ovRep']){}document.querySelectorAll('button').forEach(b=>{if(/Back to it/i.test(b.textContent)&&b.offsetParent)b.click()});return 1})()"
async def body(k):
  await k.a(CLOSE);await k.b(CLOSE)
  await k.a('(()=>{undock();return 1})()');await k.wait(18000);await k.a(CLOSE)
  # both fly up to Smaggler's Cinder Reach Depot and stop 120 m off it, side by side
  st=json.loads(await k.a("JSON.stringify(W.stationEnt?{x:W.stationEnt.x,y:W.stationEnt.y,z:W.stationEnt.z,r:W.stationEnt.r,fac:W.stationEnt.fac,name:W.stationEnt.name||''}:null)"))
  print('station',st)
  for i in range(3):
    await k.H(f"(()=>{{const p=MP.rp['{SM}'];p.landed=null;p.x={st['x']}+{st['r']}+160;p.y={st['y']};p.z={st['z']};p.vx=p.vy=p.vz=0;return 1}})()")
    await k.a(f"(()=>{{W.coAnim=null;const p=W.player;p.landed=null;p.x={st['x']}+{st['r']}+160;p.y={st['y']};p.z={st['z']};p.vx=p.vy=p.vz=0;faceInstant(p,0,0,1);cam.snap=true;return 1}})()")
    await k.b(f"(()=>{{const p=W.player;p.landed=null;p.x={st['x']}+{st['r']}+160+25;p.y={st['y']}+8;p.z={st['z']}-55;p.vx=p.vy=p.vz=0;faceInstant(p,-25,-8,55);cam.snap=true;return 1}})()")
    await k.wait(2000)
  await k.wait(3000)
  a=json.loads(await k.a(PEERS));b=json.loads(await k.b(PEERS));print('A sees',a);print('B sees',b)
  await k.a(CLOSE);await k.b(CLOSE)
  await k.B.screenshot(path=OUT+'flight2_gman_sees_smaggler.png');await k.A.screenshot(path=OUT+'flight2_smaggler.png')
  # dock both at the depot
  await k.H(f"(()=>{{const p=MP.rp['{SM}'],E=WORLDS.ci.stationEnt;p.x=E.x+E.r+60;p.y=E.y;p.z=E.z;p.vx=p.vy=p.vz=0;return 1}})()")
  for f in (k.a,k.b):
    print('dock',await f(f"(()=>{{W.coAnim=null;const p=W.player,E=W.stationEnt;p.x=E.x+E.r+60;p.y=E.y;p.z=E.z;p.vx=p.vy=p.vz=0;const ok=canDock(E);finishDock(E);return JSON.stringify({{ok,d:S.player.docked}})}})()"))
  await k.wait(5000)
  for nm,f in (('Smaggler',k.a),('GMan',k.b)):
    r=await f("JSON.stringify({d:S.player.docked,dockOpen:!$('dock').hidden,tabs:[...document.querySelectorAll('#dock .dtab,#dock [data-tab]')].map(e=>e.textContent.trim()).filter(x=>x).slice(0,30),err:dockErr})")
    print(nm,'docked',r)
  srvd=await k.H(f"JSON.stringify({{sm:S.pilots['{SM}'].docked,gm:S.pilots['{GM}'].docked,smS:S.pilots['{SM}'].sector,gmS:S.pilots['{GM}'].sector}})");print('server sees',srvd)
  k.check('both docked at the depot on the server',json.loads(srvd)['gm']=='station' and json.loads(srvd)['sm']=='station',srvd)
  await k.B.screenshot(path=OUT+'dock_gman.png')

  SCAN="""(()=>{const out=[];const vis=e=>e.offsetParent!==null;for(const e of document.querySelectorAll('#dock *, #company *')){if(!vis(e))continue;const cs=getComputedStyle(e);
    if(e.scrollWidth>e.clientWidth+2&&(cs.overflowX==='auto'||cs.overflowX==='scroll'))out.push((e.id||e.className||e.tagName).toString().slice(0,40)+':'+e.scrollWidth+'>'+e.clientWidth)}return JSON.stringify(out)})()"""
  async def scan_dock(f,name,P):
    bad={}
    tabs=json.loads(await f("JSON.stringify(dockG.flatMap(g=>g[2].map(t=>t[0])))"))
    for t in tabs:
      await f(f"(()=>{{dockClick('tab','{t}');return 1}})()");await k.wait(700)
      r=json.loads(await f(SCAN))
      if r:bad[t]=r
    await f("(()=>{dockClick('tab','home');return 1})()")
    await f("(()=>{const el=$('company');el.hidden=false;return 1})()")
    for sec in ('overview','holdings','jobs','shares','members','products','identity'):
      await f(f"(()=>{{coClick('sec','{sec}');return 1}})()");await k.wait(700)
      r=json.loads(await f(SCAN))
      if r:bad['co:'+sec]=r
    await f("(()=>{$('company').hidden=true;return 1})()")
    return bad
  import os
  for w,h in (((1280,800),(1920,1080)) if not os.environ.get('NOSCAN') else ()):
    for nm,f,P in (('Smaggler',k.a,k.A),('GMan',k.b,k.B)):
      await P.set_viewport_size({'width':w,'height':h});await k.wait(1000)
      await f("(()=>{dockClick('tab','home');return 1})()");await k.wait(1000)
      st=json.loads(await f("(()=>{const m=document.querySelector('#dTabs .mtabs');const bs=[...m.querySelectorAll('.mtab')];const R=m.getBoundingClientRect();return JSON.stringify({n:bs.length,sw:m.scrollWidth,cw:m.clientWidth,out:bs.filter(b=>b.getBoundingClientRect().right>R.right+1).map(b=>b.textContent.trim()),rows:new Set(bs.map(b=>Math.round(b.getBoundingClientRect().top))).size})})()"))
      k.check(f'{nm} at {w}: all {st["n"]} dock tabs visible on one row, no side scroll',not st['out'] and st['sw']<=st['cw']+1 and st['rows']==1,st)
      if w==1280:await P.screenshot(path=OUT+f'tabs_{nm}_{w}.png')
      bad=await scan_dock(f,nm,P)
      k.check(f'{nm} at {w}: no side-scrolling panel in any dock tab or Company section',not bad,bad)
  for P in (k.A,k.B):await P.set_viewport_size({'width':1280,'height':800})
  # Join crew: GMan sees Smaggler's Mining/Cargo/Mining corvette
  await k.b("(()=>{dockClick('tab','home');return 1})()");await k.wait(3000)
  t=await k.b("$('dBody').innerText");m=[l for l in t.split('\n') if 'crew' in l.lower()];print('join lines',m)
  k.check("GMan's Home tab offers Join Smaggler's crew (2 crew seats)",any("join smaggler's crew (2 crew seats)" in l.lower() for l in m),m)
  await k.b("(()=>{const b=document.querySelector('#dock [data-cvj=\"%s\"]');if(b)b.click();return 1})()"%SM);await k.wait(3000)
  print('signed',await k.H("JSON.stringify({f:S.pilots['%s'].cvCrewFor})"%GM))
  await k.B.screenshot(path=OUT+'mc_gman_signed.png')
  # Smaggler launches: GMan goes aboard, in the first Mining Bay seat
  await k.a("(()=>{$('dock').hidden=true;undock();return 1})()")
  ok=False
  for i in range(40):
    r=json.loads(await k.H("JSON.stringify(MP.cvcrew&&MP.cvcrew['%s']||null)"%GM))
    if r:ok=True;break
    await k.wait(1000)
  k.check('GMan goes aboard when Smaggler launches',ok,r)
  for i in range(20):
    c=json.loads(await k.b("JSON.stringify(MP.cvcs?{i:MP.cvcs.i,lab:MP.cvcs.lab}:null)"))
    if c and c.get('lab'):break
    await k.wait(1000)
  print('GMan seat',c);k.check("GMan sits at a Mining Bay seat",c and c['i']>=0 and c['lab'].startswith('Mining Bay'),c)
  await k.wait(2000);await k.B.screenshot(path=OUT+'mc_gman_mining_seat.png')
  # Space deploys the drones
  await k.B.keyboard.down('Space');await k.wait(1500);await k.B.keyboard.up('Space');await k.wait(4000)
  r=json.loads(await k.H("JSON.stringify({go:!!S.pilots['%s'].cvMineGo,ms:S.pilots['%s'].cvMs})"%(SM,SM)));print('after space',r)
  k.check("Space at the Mining Bay seat deploys Smaggler's mining drones",r['go'],r)
  await k.B.keyboard.press('Digit3');await k.wait(3000)
  r=json.loads(await k.H("JSON.stringify({ore:S.pilots['%s'].cvOre||null})"%SM));print('ore',r)
  k.check('3 picks an ore',r['ore'] is not None,r)
  c=json.loads(await k.b("JSON.stringify({lab:MP.cvcs&&MP.cvcs.lab})"));print('lab',c)
  await k.B.screenshot(path=OUT+'mc_gman_mining_deployed.png')
  await k.B.keyboard.down('Space');await k.wait(1500);await k.B.keyboard.up('Space');await k.wait(3000)
  r=json.loads(await k.H("JSON.stringify({go:!!S.pilots['%s'].cvMineGo})"%SM));k.check('Space again recalls them',not r['go'],r)
  led=await k.H("(()=>{try{const l=ledger();return 'ok'}catch(e){return String(e)}})()");print('ledger',led)
asyncio.run(run(body))
