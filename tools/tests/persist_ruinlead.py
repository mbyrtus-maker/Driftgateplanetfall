# A guest through the real galaxy server (pkit.py): finding a ruin with Oyelaran's lead (Matt, 12 Dec 2026: "Still doesn't make
# sense", "I never found it"; src/persist/1124_ruinlead.js). The guest asks for a lead in flight, the server marks a ring on a world,
# a Scout low inside the ring finds the ruin, the journal shows the step in three parts, and an ancient wreck past the space edge
# is moved inside it and shown in the journal as floating in space.
#   python3 tools/tests/persist_ruinlead.py     (build test/index.html first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
H="S.pilots.clipid1"
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  await K.Hh(f"(()=>{{const P={H};const X=pxOf(P);X.plv=5;const St=stOf(P);for(const s of ACTS[0].steps)St.done[s[0]]=S.T;St.acts[1]=S.T;return 1}})()")
  await K.Hh(f"(()=>{{const P={H};P.cls='scout';P.fit=null;fitOf(P);return 1}})()");await K.wait(2500)
  await K.G("(()=>{S.player.cls='scout';S.player.fit=null;fitOf(S.player);return 1})()")
  await K.undock();await K.wait(2000)
  await K.Hh("(()=>{S.ledger0=ledger();return 1})()")
  g=await GJ("JSON.stringify({sec:S.player.sector,pf:pfSolid(S.player.sector)})");sid=g['sec'];print('guest:',g)
  # make sure a Small ruin is on this world, so the nearest lead is here
  n=await HJ(f"(()=>{{const L=ruL().filter(s=>s.sid==={json.dumps(sid)}&&!s.spent&&!s.pool&&!s.hidden&&s.sz==='S');return JSON.stringify({{n:L.length}})}})()")
  K.check("a Small ruin on the guest's world",n['n']>0,n)
  j=await K.G("stHtml(S.player)")
  K.check('journal: the ruin step in parts with a lead button','2. Find a ruin or wreck.' in j and '4. Take the artifact' in j and 'data-act="rulead"' in j,'')
  r=await K.act('rulead','',3000);print('lead:',r)
  K.check('the server gives the guest a lead',"Oyelaran's lead" in (r or ''),r)
  L=await HJ(f"(()=>{{const P={H},L=P.ruLead;if(!L)return '{{}}';const s=ruById(L.id);return JSON.stringify({{id:L.id,sid:L.sid,x:L.x,z:L.z,r:L.r,d:Math.round(hyp(s.x-L.x,s.z-L.z)),route:P.route}})}})()")
  K.check('the lead is on this world, the ruin inside the ring and within reach of a pass anywhere in it',L.get('sid')==sid and L['d']<=500,L)
  for i in range(8):
    await K.wait(1000);gl=await GJ("JSON.stringify(S.player.ruLead||null)")
    if gl:break
  K.check('the guest knows its lead',bool(gl),gl)
  j=await K.G("stHtml(S.player)")
  K.check("journal: names the lead's world","Oyelaran's lead: a Small ruin on" in j,'')
  r2=await K.act('rulead','',2500)
  K.check('asking again keeps the same lead','already have a lead' in (r2 or ''),r2)
  # the HUD draws with the lead (no throw), then fly the ring at 250 m: the far side of the ring from the ruin
  await K.G(f"""(()=>{{clearInterval(window.__hold);const p=W.player;const sid=W.sid;window.__hold=setInterval(()=>{{const x={L['x']},z={L['z']};p.x=x;p.y=PF.Y+pfH(sid,x,z)+250;p.z=z;p.vx=p.vy=p.vz=0}},30);return 1}})()""")
  await K.wait(1500)
  e=await K.G("(()=>{try{drawOverlay();return 'ok'}catch(e){return String(e)}})()")
  K.check('the HUD draws the lead ring',e=='ok',e)
  await K.wait(3000)
  f=await HJ(f"(()=>{{const s=ruById({L['id']});return JSON.stringify({{found:!!s.found.clipid1}})}})()")
  K.check('the server finds the ruin from the ring centre',f['found'],f)
  for i in range(8):
    await K.wait(1000);j=await K.G("stHtml(S.player)")
    if 'Found: Small ruin' in j:break
  K.check('journal: part 1 ticked with where the ruin is','Found: Small ruin on' in j,'')
  await K.G("clearInterval(window.__hold)")
  # ---- an ancient wreck past the edge (Matt's at Ember Wake stood at 5192, 2922, 2960) comes inside, and shows as floating in space
  w=await HJ(f"(()=>{{const s=ruMake({{sz:'A',sec:{json.dumps(sid)},x:5192,y:2922,z:2960}});s.loot=ruLoot('A',prRng(7));S.ledger0=ledger();s.found.clipid1=1;ruById({L['id']}).found.clipid1=0;rlEdgeFix();return JSON.stringify({{id:s.id,r:Math.round(hyp(s.x,s.y,s.z)),lim:ANOM_EDGE}})}})()")
  K.check('the wreck past the edge moves inside it',w['r']<=w['lim']-399,w)
  for i in range(30):
    await K.wait(1000);j=await K.G("stHtml(S.player)")
    if 'floating in space' in j:break
  print('guest wreck:',await K.G(f"JSON.stringify((ruById({w['id']})||{{}}))"),'after',i,'s')
  K.check("journal: the wreck is floating in space and is the anomaly's old hull",'floating in space' in j and 'anomaly scan' in j,'')
  e=await K.G("(()=>{try{W.player.x=0;W.player.y=0;W.player.z=0;drawOverlay();return 'ok'}catch(e){return String(e)}})()")
  K.check('the HUD draws found wrecks in space',e=='ok',e)
  # ---- go in on foot: slow beside it, the action key; the server runs the walk; then out the way in
  q=await HJ(f"(()=>{{const q=ruPos(ruById({w['id']}));return JSON.stringify({{x:q.x,y:q.y,z:q.z}})}})()")
  r=await GJ(f"""(()=>{{const p=W.player;const k=1-250/Math.hypot({q['x']},{q['y']},{q['z']});p.x={q['x']}*k;p.y={q['y']}*k;p.z={q['z']}*k;p.vx=p.vy=p.vz=0;return JSON.stringify({{near:wkNearWreck()}})}})()""")
  K.check('beside the wreck the guest can go in on foot',r['near'] and r['near'].get('ru')==w['id'],r)
  await K.wait(1200);await K.G("(()=>{asbKey();return 1})()");await K.wait(5000)
  sr=await HJ("JSON.stringify({runs:Object.keys(SRUN)})")
  K.check('the server runs the walk in the ancient wreck','clipid1' in sr['runs'],sr)
  if 'clipid1' in sr['runs']:
    await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1})()");await K.wait(1200)
    await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.site.use(H,s);return 1})()");await K.wait(4000)
    sr=await HJ("JSON.stringify({runs:Object.keys(SRUN)})")
    K.check('out the way in: the walk ends','clipid1' not in sr['runs'],sr)
  await K.ledger('after the walk')
  # ---- dig the wreck in space: a Medium Miner 250 m off, nose on it, the mining key held (started at 50%)
  await K.Hh(f"(()=>{{const P={H};P.cls='prospector';P.fit={{cls:'prospector',w:['charge','mlaser','gun'],u:['land'],g:[1,1,1],ug:[1]}};P.mtool='mlaser';const e=MP.rp.clipid1;if(e){{e.st=fitStats(P);e.cls=P.cls;e.energy=e.st.eCap;e.hull=e.st.hull}}const s=ruById({w['id']});s.dig=.5;S.ledger0=ledger();return 1}})()")
  await K.wait(2500)
  await K.G("(()=>{S.player.cls='prospector';S.player.fit={cls:'prospector',w:['charge','mlaser','gun'],u:['land'],g:[1,1,1],ug:[1]};S.player.mtool='mlaser';return 1})()")
  q=await HJ(f"(()=>{{const q=ruPos(ruById({w['id']}));return JSON.stringify({{x:q.x,y:q.y,z:q.z}})}})()")
  await K.G(f"""(()=>{{clearInterval(window.__hold);const p=W.player;window.__hold=setInterval(()=>{{const k=1-250/Math.hypot({q['x']},{q['y']},{q['z']});p.x={q['x']}*k;p.y={q['y']}*k;p.z={q['z']}*k;p.vx=p.vy=p.vz=0;qLook({q['x']}-p.x,{q['y']}-p.y,{q['z']}-p.z,0,1,0,p.q);qNorm(p.q);keys.KeyF=true}},30);return 1}})()""")
  await K.wait(5000)
  d=await HJ(f"(()=>{{const s=ruById({w['id']}),e=MP.rp.clipid1;return JSON.stringify({{dig:s.dig,d:Math.round(d3(e,ruPos(s))),r:Math.round(hyp(e.x,e.y,e.z))}})}})()")
  K.check('aiming at the middle, off the seam, cuts at most half speed',d['dig']<.53 and d['d']<400,d)
  W_ID=w['id']
  # follow the seam's glowing head (the guest's HUD target): it cuts at 1% a second
  await K.G(f"""(()=>{{clearInterval(window.__hold);const p=W.player,s=ruById({W_ID});window.__hold=setInterval(()=>{{const k=1-250/Math.hypot({q['x']},{q['y']},{q['z']});p.x={q['x']}*k;p.y={q['y']}*k;p.z={q['z']}*k;p.vx=p.vy=p.vz=0;const G=sgTarget(s,p,sgDig(s));qLook(G.T.x-p.x,G.T.y-p.y,G.T.z-p.z,0,1,0,p.q);qNorm(p.q);keys.KeyF=true}},30);return 1}})()""")
  await K.wait(9000)
  d2=await HJ(f"(()=>{{const s=ruById({W_ID});return JSON.stringify({{dig:s.dig}})}})()")
  K.check('following the seam cuts at about 1% a second',d2['dig']>d['dig']+.04,[d,d2])
  j=await K.G("(()=>{try{drawOverlay();return 'ok'}catch(e){return String(e)}})()")
  K.check('the HUD draws the seams and the ring',j=='ok',j)
  if os.environ.get('SHOT'):await K.C.screenshot(path='/tmp/seam.png')
  # the core cut: in the ring it cuts; off it for 4 s the core cracks
  await K.Hh(f"(()=>{{const s=ruById({W_ID});s.dig=.85;s.coreAt=0;return 1}})()");await K.wait(4000)
  d3=await HJ(f"(()=>{{const s=ruById({W_ID});return JSON.stringify({{dig:s.dig,core:s.core}})}})()")
  K.check('in the circling ring the core cut goes on, core intact',d3['dig']>.87 and d3['core']=='ok',d3)
  await K.G(f"""(()=>{{clearInterval(window.__hold);const p=W.player;window.__hold=setInterval(()=>{{const k=1-250/Math.hypot({q['x']},{q['y']},{q['z']});p.x={q['x']}*k;p.y={q['y']}*k;p.z={q['z']}*k;p.vx=p.vy=p.vz=0;qLook({q['x']}-p.x,{q['y']}-p.y,{q['z']}-p.z,0,1,0,p.q);qNorm(p.q);keys.KeyF=true}},30);return 1}})()""")
  await K.wait(8000)
  d4=await HJ(f"(()=>{{const s=ruById({W_ID});return JSON.stringify({{dig:s.dig,core:s.core}})}})()")
  K.check('off the ring for over 6 s the core cracks',d4['core']=='cracked',d4)
  await K.G("clearInterval(window.__hold);keys.KeyF=false")
  await K.ledger('end')
pkit_run(body,gport='hp',gfac='halcyon')
