# A planet's gate marker wears its controller's colour (Matt, 16 Dec 2026: "Planet gate rings should be in the color of the
# current controller" / "I didn't mean the physical ring, I meant the indicator ring"), checked on a guest of the galaxy server
# (src/persist/1793_gatecol.js): the HUD's marker circle round a power-held planet's gate takes that power's colour, an unheld
# one stays amber, and the moment the guest's own Depot stands in a planet system the marker there takes the guest's company
# colour. SHOT=<dir> saves the marker as the guest sees it.
#   python3 tools/tests/persist_gatecol.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
# the colours pfRingMark strokes and fills with, for system sid, recorded on a stand-in canvas
MARK="""(sid=>{const s0=W.sid,L=[];const c={set strokeStyle(v){L.push(v)},set fillStyle(v){L.push(v)},beginPath(){},arc(){},stroke(){},fillText(){},font:'',textAlign:'',lineWidth:1};
  const pr=proj;proj=()=>({x:100,y:100,d:2000,behind:false});W.sid=sid;try{pfRingMark(c,{x:0,y:0,z:0},'T')}finally{W.sid=s0;proj=pr}
  return JSON.stringify({L,col:gcOwnerCol(sid),own:sectorOwner(sid)})})"""
def rgb(h):return ','.join(str(int(h[i:i+2],16)) for i in (1,3,5))
async def body(K):
  async def GJ(js):return json.loads(await K.G(js))
  await K.C.set_viewport_size({'width':1400,'height':900})
  L=await GJ("JSON.stringify(Object.keys(PLANETS).filter(s=>DEF[s]).map(s=>({s,own:sectorOwner(s)})))")
  pw=[x for x in L if x['own'] in ('halcyon','varkesh','ostrova')]
  K.check('some planet is held by a power',bool(pw),L)
  if pw:
    r=await GJ(f"{MARK}({json.dumps(pw[0]['s'])})");want=rgb(await K.G(f"sideCol({json.dumps(pw[0]['own'])})"))
    K.check('a power-held gate\'s marker takes the power\'s colour',r['L'] and all(want in v for v in r['L']),{'want':want,**r})
  un=[x for x in L if not x['own']]
  if un:
    r=await GJ(f"{MARK}({json.dumps(un[0]['s'])})");K.check('an unheld gate\'s marker stays amber',r['L'] and all('240,178,74' in v for v in r['L']),r)
  # the guest flies to a planet system and the server builds the guest a Depot there
  await K.G("(()=>{if(S.player.docked)undock();return 1})()");await K.wait(3000)
  path=await GJ("""(()=>{const s0=S.player.sector,ok=s=>PLANETS[s]&&PLANETS[s].type!=='gas'&&!S.stations[s]&&depCan(s),pr={[s0]:null},Q=[s0];let hit=null;
    while(Q.length&&!hit){const a=Q.shift();for(const b of NEIGH[a]||[]){if(b in pr)continue;pr[b]=a;if(ok(b)){hit=b;break}if(!(S.sectors[b]&&S.sectors[b].brood))Q.push(b)}}
    const out=[];for(let x=hit;x&&x!==s0;x=pr[x])out.unshift(x);return JSON.stringify(out)})()""")
  j=path[-1] if path else 'none'
  for hop in path:
    await K.G(f"(()=>{{doJump({json.dumps(hop)});return 1}})()");await K.wait(7000)
  K.check('the guest jumps to a planet system',j!='none' and await K.Hh("S.pilots.clipid1.sector")==j,j)
  async def shot(name):
    if not os.environ.get('SHOT'):return
    await K.G("""(()=>{const g=pfGeo(W.sid),p=W.player,n=g.n;p.x=g.ring.x-n.x*6000+300;p.y=g.ring.y-n.y*6000+500;p.z=g.ring.z-n.z*6000;p.vx=p.vy=p.vz=0;qLook(n.x,n.y,n.z,0,1,0,p.q);W.tgt=null;return 1})()""")
    await K.wait(900);await K.C.screenshot(path=os.path.join(os.environ['SHOT'],name))
  b0=await GJ(f"{MARK}({json.dumps(j)})");await shot('marker_before.png')
  if not await K.Hh(f"!!S.stations[{json.dumps(j)}]"):
    await K.Hh(f"""(()=>{{const P=S.pilots.clipid1,sid={json.dumps(j)};devLedger(()=>{{runAs('clipid1',()=>{{depMake(P,sid,stationSite(sid),{{}},{{}})}})}});return 1}})()""")
  # wait for the server's state to bring the new Depot to the guest's screen
  for i in range(40):
    if await K.G(f"!!(S.stations[{json.dumps(j)}]&&S.stations[{json.dumps(j)}].owner==='player')"):break
    await K.wait(500)
  r=await GJ(f"{MARK}({json.dumps(j)})");cc=await K.G(f"coColAt({json.dumps(j)})")
  K.check('the guest\'s own Depot system: the marker takes the company colour',r['col']==cc and r['L'] and all(rgb(cc) in v for v in r['L']),{'before':b0,'after':r,'co':cc})
  await shot('marker_after.png')
  K.check('the gate model keeps its grey tint',await K.G("JSON.stringify(PF_GATE_TINT)")=='[0.78,0.8,0.84]',await K.G("JSON.stringify(PF_GATE_TINT)"))
  await K.ledger('after the gate colours')
pkit_run(body)
