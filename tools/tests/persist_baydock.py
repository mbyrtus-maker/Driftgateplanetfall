# A guest through the real galaxy server (pkit.py): docking at a colony's tower bay far from its spaceport (Matt, 12 Dec 2026:
# "At Thalassa, attempting to dock at exchange bay it flashes like I'm going to dock and then kicks me out again";
# src/persist/1118_baydock.js). The server checked a guest's landing against the colony's spaceport only, so a Metropolis's
# Exchange bay (and any pad more than 2.5 km from the spaceport) was refused. Now the server takes the guest's pad, checks it, and
# keeps it, so the guest's actions there are that pad's.
#   python3 tools/tests/persist_baydock.py     (build both copies first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  r=await HJ("""(()=>{const P=S.pilots.clipid1;let c=(S.cols||[]).find(c=>c.sid===P.sector&&!hostile(P.sworn||'player',c.owner));if(!c)return JSON.stringify({none:1,sec:P.sector});
    c.stage=3;return JSON.stringify({col:c.id,sid:c.sid,owner:c.owner})})()""")
  K.check('a friendly colony in the guest\'s system',r.get('col') is not None,r)
  col=r['col']
  await K.G("(()=>{if(S.player.docked)undock();return 1})()")
  await K.wait(8000)
  # the guest goes down to the surface and builds the colony (a Metropolis, so its Shipyard and Exchange are tower bays)
  g=await GJ(f"""(()=>{{const c=coById({json.dumps(col)});if(!c)return JSON.stringify({{noc:1}});c.stage=3;const p=W.player;try{{pfToSurf(p)}}catch(e){{return JSON.stringify({{surf:e.message}})}}
    coBuild(c);const P=coPads(c),q=P.find(x=>x.k==='exch');if(!q||!q.bay)return JSON.stringify({{pads:P.map(x=>[x.k,!!x.bay])}});
    const n=LBY_N[q.bay.f];p.x=q.x+n[0]*120;p.y=q.y;p.z=q.z+n[1]*120;p.vx=p.vy=p.vz=0;const p0=P[0];
    return JSON.stringify({{far:Math.round(hyp(q.x-p0.x,q.y-p0.y,q.z-p0.z)),bay:!!q.bay,pin:pfIn(p)}})}})()""")
  K.check('the Exchange is a tower bay more than 2.5 km from the spaceport',g.get('bay') and g.get('far',0)>2500,g)
  await K.wait(1500)
  g=await GJ(f"(()=>{{const c=coById({json.dumps(col)}),ok=coDock(c);return JSON.stringify({{ok,pad:W.coPadI,anim:!!W.coAnim}})}})()")
  K.check('the guest starts the fly-in to the Exchange bay',g.get('ok') and g.get('pad')==3,g)
  for i in range(30):
    await K.wait(1000)
    if await K.G("!W.coAnim"):break
  await K.wait(4000)
  g=await GJ("JSON.stringify({docked:S.player.docked,col:S.player.colId,pad:S.player.colPad,dock:!document.getElementById('dock').hidden})")
  h=await HJ("(()=>{const P=S.pilots.clipid1;return JSON.stringify({docked:P.docked,col:P.colId,pad:P.colPad})})()")
  K.check('the guest stays docked at the Exchange bay',g.get('docked')=='col' and g.get('col')==col and g.get('pad')==3 and g.get('dock'),g)
  K.check('the server has the guest landed at that colony\'s Exchange',h.get('docked')=='col' and h.get('col')==col and h.get('pad')==3,h)
  # the server runs the guest's actions as the Exchange's (its contracts), not the spaceport's
  h=await HJ("(()=>{let k='';runAs('clipid1',()=>{const c=dockCtx();k=c&&c.pad});return JSON.stringify({pad:k})})()")
  K.check('the server\'s dock for the guest is the Exchange',h.get('pad')=='exch',h)
  # leaving clears the pad on both sides
  await K.G("(()=>{undock();return 1})()")
  await K.wait(4000)
  h=await HJ("(()=>{const P=S.pilots.clipid1;return JSON.stringify({docked:P.docked||null,pad:P.colPad||0})})()")
  K.check('undocked on the server, no pad kept',not h.get('docked') and h.get('pad')==0,h)
  # a landing claimed far from every pad is still refused
  r=await HJ(f"""(()=>{{const P=S.pilots.clipid1,e=MP.rp.clipid1,c=coById({json.dumps(col)});if(!e)return JSON.stringify({{noe:1}});let sent=null;const C=MP.cl[Object.keys(MP.cl).find(k=>MP.cl[k].pid==='clipid1')];
    const os=send;send=function(l,m){{if(l===C.L&&m&&m.t==='nodock')sent=m;return os.apply(this,arguments)}};const x=e.x,y=e.y,z=e.z;try{{e.x=c.x+CO_R[c.stage]+6000;e.z=c.z;hDock(C,{{t:'dock',d:'col',col:c.id,pad:3,x:e.x,y:e.y,z:e.z}})}}finally{{send=os;if(P.docked==='col'){{P.docked=null;P.colId=null}}e.x=x;e.y=y;e.z=z}}return JSON.stringify({{refused:!!sent}})}})()""")
  K.check('a landing far from every pad is refused',r.get('refused'),r)
pkit_run(body,gport='hp')
