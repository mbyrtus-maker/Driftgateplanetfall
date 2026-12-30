# A planetary gate holds six fighters: skippers, scans, protection (Matt, 30 Dec 2026; src/persist/2153_gatewing.js). Through the real
# galaxy server with a guest: the gate has six fighters, free, and replaces lost ones slowly; it flies two pickets, stops a guest carrying contraband, sends the
# wing after them through the ring when they skip it, fights the Unbound at the ring and takes its fighters back in; then the same
# gate as the guest's own.
#   python3 tools/tests/persist_gatewing.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
LED="(()=>{const a=ledger().tot,b=window._L0.tot;const d=RAWS.filter(k=>Math.abs(a[k]-b[k])>1e-6).map(k=>k+(a[k]-b[k]));return JSON.stringify(d)})()"
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  await K.undock();await K.wait(1500)
  sid=await K.G("(()=>Object.keys(PLANETS).filter(s=>!pfGas(s)&&coOf(s)&&FAC_IDS.includes(sectorOwner(s))&&!pfBroodGate(s)).sort((a,b)=>HOP[S.player.sector][a]-HOP[S.player.sector][b])[0])()")
  K.check('the guest reaches a power\'s planet',await K.goto(sid),sid);q=json.dumps(sid)
  ST=f"(()=>{{const w=WORLDS[{q}],G=S.pw[{q}].gf,O=w.ents.filter(e=>e.gwg&&e.alive);return JSON.stringify({{bays:G.n,out:O.length,surf:O.filter(pfIn).length,ret:O.filter(e=>e.gwRet).length,skip:[...(w.gwSk||new Map()).keys()],foe:w.gwFoe?w.gwFoe.size:0,err:GWG.err||0}})}})()"
  # six free ones; lost ones come back one at a time, GWG.refill s apart
  r=await HJ(f"""(()=>{{const sid={q},H=gwgHolder(sid);if(!H)return JSON.stringify({{none:1}});const G=gwgOf(sid);S.pilots.clipid1.stand[H.side]=0;S.pilots.clipid1.heat={{}};window._L0=ledger();
    const all=G.n+gwgOut(sid).length,x={{n:4,out:0}},T0=S.T,log=[];for(let t=0;t<=400;t+=20){{S.T=T0+t;gwgFill(x);log.push(x.n)}}S.T=T0;return JSON.stringify({{side:H.side,all,at0:log[0],at160:log[8],at200:log[10],at380:log[19],at400:log[20]}})}})()""")
  K.check('the gate has six; lost ones come back one every three minutes',r.get('all')==6 and [r['at0'],r['at160'],r['at200'],r['at380']]==[4,4,5,6],r);f=r['side']
  await K.wait(5000);s=await HJ(ST);K.check('two fly picket, four wait in the bays',s['out']==2 and s['bays']==4,s)
  PUT="(()=>{const g=pfGeo(W.sid),n=g.n,p=W.player;p.x=g.ring.x-n.x*%d;p.y=g.ring.y-n.y*%d;p.z=g.ring.z-n.z*%d;p.vx=n.x*%d;p.vy=n.y*%d;p.vz=n.z*%d;return 1})()"
  put=lambda d,v:PUT%(d,d,d,v,v,v)
  # a clean guest is cleared
  await K.G(put(1500,0));await K.wait(1500);c=await HJ(f"JSON.stringify(WORLDS[{q}].gwS.clipid1||0)");K.check('a clean pilot is scanned and cleared',c and c['kind']=='clear' and not c['deny'],c)
  # contraband: a customs stop at the gate; then the guest goes through anyway
  await K.G(put(5000,0));await K.wait(1200);await HJ(f"(()=>{{delete WORLDS[{q}].gwS.clipid1;devLedger(()=>inv.add(S.pilots.clipid1.cargo,'hmkit',1));window._L0=ledger();return '1'}})()")
  await K.wait(800);await K.G(put(1500,0));st=None
  for i in range(12):
    await K.wait(800);st=await HJ("(()=>{const P=S.pilots.clipid1;return JSON.stringify({scan:!!P.scan,caught:!!P.caught&&{f:P.caught.f,n:P.caught.L.length,done:P.caught.done||0}})})()")
    if st['caught']:break
  K.check('contraband at the gate brings its customs stop',bool(st['caught']) and st['caught']['f']==f and st['caught']['n']>0,st)
  await K.wait(800);K.check('the guest sees the choice',await K.G("!!(S.player.caught)&&!!document.getElementById('scanBox')"))
  await K.G(put(120,150))
  s=None;mx=0;sf=0
  for i in range(25):
    await K.wait(1000);s=await HJ(ST);mx=max(mx,s['out']);sf=max(sf,s['surf'])
    if i in(2,8,16):print(i,s,await K.G("pfIn(W.player)"),flush=True)
    if mx==6 and sf>=3:break
  K.check('going through anyway is skipping the gate: all six come after the guest',mx==6,s)
  K.check('they follow through the ring',sf>=3,[sf,s]);K.check('the guest is over the surface',await K.G("pfIn(W.player)"))
  h=await HJ("(()=>{const e=MP.rp.clipid1;return JSON.stringify({hp:e.hull+e.shield,max:e.st.hull+e.st.sCap})})()");
  for i in range(20):
    if h['hp']<h['max']-1:break
    await K.G("(()=>{const p=W.player;p.vx=p.vy=p.vz=0;p.y=PF.Y+PF.RING-500;return 1})()")
    await K.wait(1000);h=await HJ("(()=>{const e=MP.rp.clipid1;return JSON.stringify(e?{hp:e.hull+e.shield,max:e.st.hull+e.st.sCap}:{hp:0,max:9})})()")
  K.check('and they shoot',h['hp']<h['max']-1,h)
  # settled: the wing goes home, two stay out
  await HJ(f"""(()=>{{const w=WORLDS[{q}],P=S.pilots.clipid1;w.gwSk.clear();P.aggro={{}};P.heat={{}};P.ranF={{}};P.stand[{json.dumps(f)}]=0;P.caught=null;return '1'}})()""")
  for i in range(60):
    await K.wait(1500);s=await HJ(ST)
    if s['out']==2 and s['bays']>=1:break
  K.check('called off, they land and two stay out',s['out']==2 and s['bays']>=2,s)
  l=await HJ(LED);K.check('ledger exact so far (mining and burning aside: none here)',not l,l)
  # protection: an Unbound ship at the ring
  r=await HJ(f"""(()=>{{const w=WORLDS[{q}];let n;inW(w,()=>{{const g=pfGeo(W.sid);n=makeNPC('pirate','pirate','striker',1,{{}},'stock:pirate');n.x=g.ring.x-g.n.x*1800;n.y=g.ring.y-g.n.y*1800+300;n.z=g.ring.z-g.n.z*1800;W.ents.push(n)}});window._pr=n;window._ph=n.hull+n.shield;return '1'}})()""");hit=False;mx=0
  for i in range(40):
    await K.wait(1000);s=await HJ(ST);mx=max(mx,s['out']);hit=await K.Hh("!_pr.alive||_pr.hull+_pr.shield<_ph-1")
    if hit and mx>=3:break
  K.check('the wing goes for an Unbound ship at the ring',hit and mx>=3,[hit,mx,s])
  # the guest's own gate
  r=await HJ(f"""(()=>{{_pr.alive=false;const sid={q},R=S.stations[sid],w=WORLDS[sid],c=coOf(sid);window._own=[R.owner,R.pid,c&&c.owner];R.owner='player';R.pid='clipid1';if(c){{c.owner='player';c.pid='clipid1'}}inW(w,()=>gwgLive());const H=gwgHolder(sid),e=MP.rp.clipid1;let own,out,t;
    inW(w,()=>{{own=gwgScan(e,S.pilots.clipid1,H).kind;const x={{type:'ship',rp:'zz',alive:true}};S.pilots.zz={{cargo:{{relic:1}},stand:{{}}}};try{{out=gwgScan(x,S.pilots.zz,H).kind;S.pilots.zz.cargo={{}};t=gwgScan(x,S.pilots.zz,H).kind}}finally{{delete S.pilots.zz}}}});return JSON.stringify({{H,own,out,t}})}})()""")
  K.check('at the guest\'s own gate: the owner is home, an outsider with contraband is turned back, a clean one passes',r['H']['side']=='player' and r['own']=='own' and r['out']=='turn' and r['t']=='clear',r)
  await HJ(f"(()=>{{const w=WORLDS[{q}];let n;inW(w,()=>{{const g=pfGeo(W.sid);n=makeNPC('raider','brood','mite',1,{{}},'stock:brood');n.x=g.ring.x-g.n.x*1500;n.y=g.ring.y-g.n.y*1500+300;n.z=g.ring.z-g.n.z*1500;W.ents.push(n)}});window._pr=n;window._ph=n.hull+n.shield;return '1'}})()");side=None
  for i in range(45):
    await K.wait(1000);side=await HJ(f"JSON.stringify([WORLDS[{q}].ents.filter(e=>e.gwg&&e.alive&&!e.gwGo).map(e=>e.side+':'+e.owner),!_pr.alive||_pr.hull+_pr.shield<_ph-1])")
    if side[1] and side[0]:break
  K.check('the guest\'s wing flies for the guest and fights the Brood',side[1] and side[0] and all(x=='player:clipid1' for x in side[0]),side)
  await K.wait(11000);t=await K.G(f"gwgLine({q})");K.check('the guest reads the wing on the colony card',t.startswith('Gate fighters:'),t)
  r=await HJ(f"(()=>{{const c=serialize(),G=S.pw[{q}].gf;return JSON.stringify({{save:c.pw[{q}].gf.n,now:G.n+gwgOut({q}).length}})}})()")
  K.check('a save counts the flying fighters as in their bays',r['save']==r['now'],r)
  await HJ("(()=>{S.ledger0=ledger();return '1'})()");K.check('no wing error',not await K.Hh("GWG.err||0"))
pkit_run(body,'interceptor','varkesh','ew')
