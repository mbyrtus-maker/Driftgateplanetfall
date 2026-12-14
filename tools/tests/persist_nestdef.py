# Brood nests defend themselves and call for help (Matt, 14 Dec 2026; src/persist/1562_nestdef.js). A guest through the real galaxy
# server, low over a planet with creep near a nest: the nest's acid hits the guest; when the nest is hurt it screams, and Brood warships
# already in the system turn on the guest and come down through the planet's gate; with none in the system, nobody comes.
#   python3 tools/tests/persist_nestdef.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  await K.undock();await K.wait(2000)
  sid=await K.G("(()=>{const ok=s=>PLANETS[s]&&!pfGas(s);if(ok(S.player.sector))return S.player.sector;return Object.keys(PLANETS).filter(ok).sort((a,b)=>HOP[S.player.sector][a]-HOP[S.player.sector][b])[0]})()")
  K.check('the guest reaches a system with a planet',await K.goto(sid),sid)
  r=await HJ(f"""(()=>{{const sid={json.dumps(sid)},w=pwOf(sid);w.creep=.3;w.cs=crpSeed(sid);w.nk={{}};w.nh={{}};const L=crpNests(sid,w);
    const ww=WORLDS[sid];inW(ww,()=>{{for(const e of W.ents)if(e.type==='ship'&&e.side==='brood'&&e.npc)e.alive=false}});return JSON.stringify({{n:L.length,i:L[0].i}})}})()""")
  K.check('the server has nests on the planet',r['n']>0,r);ni=r['i']
  await K.wait(4000)
  await K.G(f"""(()=>{{window._ndPut=function(d){{const sid={json.dumps(sid)},w=S.pw&&S.pw[sid];if(!w||!(w.creep>0))return 0;const n=crpNests(sid,w).find(x=>x.i=={ni});if(!n)return 0;
    const p=W.player,g=coGround(sid,n.x,n.z);p.x=n.x-d;p.y=PF.Y+g+220;p.z=n.z;p.vx=p.vy=p.vz=0;return 1}};return 1}})()""")
  # the nest's own defence (run on the server, frame by frame, with the guest's ship held still in clear view of the nest)
  await K.G("_ndPut(700)");await K.wait(1500)
  d=await HJ(f"""(()=>{{const sid={json.dumps(sid)},ww=WORLDS[sid],e=MP.rp.clipid1;let made=0,out={{}};inW(ww,()=>{{const n=ntList(sid).find(x=>x.i=={ni});NDF_S[sid].cd={{}};
    let spot=null;for(let a=0;a<24&&!spot;a++)for(const r of[350,500,650]){{const x=n.x+Math.cos(a/24*TAU)*r,z=n.z+Math.sin(a/24*TAU)*r,y=PF.Y+pfH(sid,x,z)+120;if(pfLOS({{x:n.x,y:n.y+16,z:n.z}},{{x,y,z}})){{spot={{x,y,z}};break}}}}
    if(!spot){{out={{nospot:1}};return}}e.hull=e.st.hull;e.shield=e.st.sCap;const hp0=e.hull+e.shield;
    for(let k=0;k<150;k++){{Object.assign(e,spot);e.vx=e.vy=e.vz=0;const before=new Set(W.shots);shotsUpdate(1/30);for(const b of W.shots)if(b.nest&&!before.has(b))made++}}
    out={{hp0,hp1:e.hull+e.shield}}}});return JSON.stringify({{made,...out}})}})()""")
  K.check('the nest spits acid at the guest and it hits',d.get('made',0)>0 and d.get('hp1',1e9)<d.get('hp0',0)-1,d)
  # in real time too, it keeps spitting at a guest in range
  sh=0
  for k in range(6):
    await K.G("_ndPut(700)");await K.wait(700)
    sh+=await K.Hh(f"WORLDS[{json.dumps(sid)}].shots.filter(b=>b.nest).length")
  print('spits seen in real time',sh,flush=True)
  # far off (2 km) the nest leaves you alone
  await K.G("_ndPut(2000)");await K.wait(2500)
  f=await HJ(f"(()=>{{const ww=WORLDS[{json.dumps(sid)}];const n=ww.shots.filter(b=>b.nest).length;return JSON.stringify({{n}})}})()")
  await K.wait(3000)
  f2=await HJ(f"(()=>{{const ww=WORLDS[{json.dumps(sid)}];return JSON.stringify({{n:ww.shots.filter(b=>b.nest).length}})}})()")
  K.check('out of range, the nests hold fire',f2['n']==0,[f,f2])
  # no Brood ship in the system: the scream finds nobody
  await K.G("_ndPut(700)");await K.wait(1500)
  r=await HJ(f"(()=>{{const w=S.pw[{json.dumps(sid)}];w.nh[{ni}]=(w.nh[{ni}]==null?CRP.nestHp:w.nh[{ni}])-40;return JSON.stringify(1)}})()")
  await K.wait(2500)
  fd=await K.G("JSON.stringify(FEED.slice(-12).map(x=>x.msg).filter(x=>/screams/.test(String(x))))")
  print('feed',fd,flush=True)
  K.check('with no Brood in the system, the scream says nobody answers','no Brood ship' in fd,fd)
  # two Brood warships in the system's space: the next scream sends them after the guest
  r=await HJ(f"""(()=>{{const sid={json.dumps(sid)},ww=WORLDS[sid];NDF_S[sid].callT=-1e9;const ids=[];inW(ww,()=>{{devLedger(()=>{{for(let k=0;k<2;k++){{const e=makeNPC('patrol','brood','striker',2,{{}},'stock:brood');const G=pfGeo(sid),g=G.ring,n=G.n;e.x=g.x-n.x*900+k*60;e.y=g.y-n.y*900;e.z=g.z-n.z*900;W.ents.push(e);ids.push(e.id)}}}})}});
    window._bids=ids;const w=S.pw[sid];w.nh[{ni}]=w.nh[{ni}]-40;return JSON.stringify({{ids}})}})()""")
  await K.wait(2500)
  a=await HJ(f"""(()=>{{const ww=WORLDS[{json.dumps(sid)}],e=MP.rp.clipid1;const B=ww.ents.filter(x=>_bids.includes(x.id));return JSON.stringify({{n:B.length,tg:B.filter(x=>x.ai.tgt===e).length,d:B.map(x=>Math.round(d3(x,e)))}})}})()""")
  K.check('the scream turns the system\'s Brood warships on the guest',a['n']==2 and a['tg']==2,a)
  fd=await K.G("JSON.stringify(FEED.slice(-12).map(x=>x.msg).filter(x=>/answer/.test(String(x))))")
  K.check('the guest is told they come',' answer' in fd and 'come for you' in fd,fd)
  came=None
  for k in range(20):
    await K.wait(2000);await K.G("_ndPut(700)")
    b=await HJ(f"""(()=>{{const ww=WORLDS[{json.dumps(sid)}],e=MP.rp.clipid1;const B=ww.ents.filter(x=>_bids.includes(x.id)&&x.alive);return JSON.stringify({{tg:B.filter(x=>x.ai.tgt===e).length,d:B.map(x=>Math.round(d3(x,e))),pf:B.filter(x=>pfIn(x)).length}})}})()""")
    if b['pf']>0:came=b;break
  K.check('they come down through the planet\'s gate after the guest',came is not None and came['tg']>=1,b)
  await HJ("(()=>{const ww=WORLDS[%s];inW(ww,()=>{for(const x of W.ents)if(_bids.includes(x.id))x.alive=false});return JSON.stringify(1)})()"%json.dumps(sid))
  await K.ledger('after the nest defence')
pkit_run(body)
