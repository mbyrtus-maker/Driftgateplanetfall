# A planet's gate ring wears its controller's colour (Matt, 16 Dec 2026: "Planet gate rings should be in the color of the
# current controller"), checked on a guest of the galaxy server (src/persist/1784_gatecol.js): a power-held planet's ring takes
# that power's colour, an unheld one stays grey, and the moment the guest's own Depot stands in a planet system the ring there
# takes the guest's company colour. SHOT=<dir> saves the ring as the guest sees it.
#   python3 tools/tests/persist_gatecol.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
TINT="(sid=>JSON.stringify({t:gcTint(sid).map(v=>+v.toFixed(3)),own:sectorOwner(sid),col:gcOwnerCol(sid),base:GC.base}))"
def exp(base,hexc):
  v=[int(hexc[i:i+2],16)/255 for i in (1,3,5)];return [round(min(1,b*(1-.72)+c*1.3*.72),3) for b,c in zip(base,v)]
async def body(K):
  async def GJ(js):return json.loads(await K.G(js))
  await K.C.set_viewport_size({'width':1400,'height':900})
  # every planet as the guest sees it
  L=await GJ("JSON.stringify(Object.keys(PLANETS).filter(s=>DEF[s]).map(s=>({s,own:sectorOwner(s),st:!!S.stations[s]})))")
  pw=[x for x in L if x['own'] in ('halcyon','varkesh','ostrova')]
  K.check('some planet is held by a power',bool(pw),L)
  if pw:
    r=await GJ(f"{TINT}({json.dumps(pw[0]['s'])})");want=exp(r['base'],r['col'])
    K.check('a power-held ring takes the power\'s colour',r['col']==await K.G(f"sideCol({json.dumps(pw[0]['own'])})") and all(abs(a-b)<.002 for a,b in zip(r['t'],want)),r)
    K.check('and is no longer the old grey',any(abs(a-b)>.05 for a,b in zip(r['t'],r['base'])),r)
  un=[x for x in L if not x['own']]
  if un:
    r=await GJ(f"{TINT}({json.dumps(un[0]['s'])})");K.check('an unheld ring stays grey',r['t']==[round(b,3) for b in r['base']],r)
  # the guest jumps to a planet system next door and the server builds the guest a Depot there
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
    await K.G("""(()=>{const g=pfGeo(W.sid),p=W.player,n=g.n;p.x=g.ring.x-n.x*1500+40;p.y=g.ring.y-n.y*1500+120;p.z=g.ring.z-n.z*1500;p.vx=p.vy=p.vz=0;qLook(n.x,n.y,n.z,0,1,0,p.q);return 1})()""")
    await K.wait(900);await K.C.screenshot(path=os.path.join(os.environ['SHOT'],name))
  b0=await GJ(f"{TINT}({json.dumps(j)})");await shot('ring_before.png')
  if not await K.Hh(f"!!S.stations[{json.dumps(j)}]"):
    await K.Hh(f"""(()=>{{const P=S.pilots.clipid1,sid={json.dumps(j)};devLedger(()=>{{runAs('clipid1',()=>{{depMake(P,sid,stationSite(sid),{{}},{{}})}})}});return 1}})()""")
  await K.wait(4000)
  r=await GJ(f"{TINT}({json.dumps(j)})");cc=await K.G(f"coColAt({json.dumps(j)})")
  K.check('the guest\'s own Depot system: the ring takes the company colour',r['col']==cc and all(abs(a-b)<.002 for a,b in zip(r['t'],exp(r['base'],cc))),{'before':b0,'after':r,'co':cc})
  await shot('ring_after.png')
  # the blackout still dims it, and the tint goes back to grey after each frame
  K.check('the shared tint is restored after the frame',await K.G("PF_GATE_TINT0.every((v,i)=>v===GC.base[i])"),await K.G("JSON.stringify(PF_GATE_TINT0)"))
  await K.ledger('after the gate colours')
pkit_run(body)
