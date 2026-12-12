# A guest lands at their own colony on the galaxy server (Matt, 12 Dec 2026: "Now I can't land at a colony, even though I own the
# colony and station above it"). The guest owns the colony (and the Station above it), flies down from a hover over the pad, lands,
# takes off and lands again.
#   python3 tools/tests/persist_coldock.py     (build both copies first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
SID=os.environ.get('COL_SID','hp')
ST="(()=>JSON.stringify({docked:S.player.docked,colId:S.player.colId,anim:W.coAnim&&W.coAnim.k,hover:!!(W.player&&W.player.pfHover),pf:!!(W.player&&pfIn(W.player)),sec:S.player.sector,ch:(dockChoice()||{}).k,near:coNear()&&Math.round(coNear().d),fl:($('flash')||{}).textContent}))()"
async def body(K):
  c=json.loads(await K.Hh(f"(()=>{{const c=coOf('{SID}');c.owner='player';c.pid='clipid1';const R=S.stations['{SID}'];return JSON.stringify({{id:c.id,st:R&&[R.owner,R.kind]}})}})()"))
  print('colony',c,flush=True)
  await K.wait(3000)
  print('guest',await K.G(ST),flush=True)
  await K.G("(()=>{if(S.player.docked){dockTab='home';undock()}return 1})()")
  await K.wait(5000)
  r=await K.G(f"(()=>{{const e=W.player;pfToSurf(e);const c=coOf('{SID}'),q=coPos(c);e.x=q.x+300;e.y=q.y+150;e.z=q.z;e.vx=e.vy=e.vz=0;try{{pfHoverSet(true)}}catch(x){{}}return 1}})()")
  await K.wait(2000)
  print('over the pad',await K.G(ST),flush=True)
  for i in range(2):
    r=await K.G("(()=>{const r=tryDock();return JSON.stringify({r,anim:W.coAnim&&W.coAnim.k,fl:($('flash')||{}).textContent})})()");print('F',r,flush=True)
    for k in range(20):
      await K.wait(2000)
      s=json.loads(await K.G(ST))
      if s['docked']=='col' or not s['anim']:break
    await K.wait(3000)
    s=json.loads(await K.G(ST));h=await K.Hh("JSON.stringify({d:S.pilots.clipid1.docked,col:S.pilots.clipid1.colId})")
    print('after landing',s,h,flush=True)
    K.check(f'landing {i+1}: the guest is docked at its colony',s['docked']=='col' and json.loads(h)['d']=='col',[s,h])
    await K.G("(()=>{dockTab='home';undock();return 1})()")
    for k in range(10):
      await K.wait(2000)
      s=json.loads(await K.G(ST))
      if not s['anim']:break
    print('after take-off',s,flush=True)
    await K.G(f"(()=>{{const e=W.player;const c=coOf('{SID}'),q=coPos(c);e.x=q.x+300;e.y=q.y+150;e.z=q.z;e.vx=e.vy=e.vz=0;e.pfSpd=null;try{{pfHoverSet(true)}}catch(x){{}}return 1}})()")
    await K.wait(2000)
pkit_run(body,gcls=os.environ.get('GCLS','interceptor'),gfac='halcyon',gport='hp')
