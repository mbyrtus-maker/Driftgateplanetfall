# A guest takes a corvette job from the Jobs board on the galaxy server (Matt, 15 Dec 2026: "That job is gone: the board has
# changed." on Take the job; src/persist/1748_cvjtake.js). The guest's board lists the offers from its own copy; the server
# must know the same job when the take arrives.
#   python3 tools/tests/persist_cvjtake.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
H="S.pilots.clipid1"
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  if not await K.G("S.player.docked"):await K.dock()
  print('corvette:',await K.Hh("runAs('clipid1',()=>devCvMe('halcyon',['smuggling','tender','mining']))"))
  await K.wait(3000)
  g=await GJ("JSON.stringify({cls:S.player.cls,d:S.player.docked,sec:S.player.sector})")
  K.check('the guest flies a corvette, docked',g['cls']=='corvette' and g['d']=='station',g)
  # the guest's own board, as drawn
  rows=await GJ("(()=>{const c=dockCtx();return JSON.stringify(jobsList(c,S.player).filter(j=>j.ty==='corv'&&j.btn&&j.btn[0]==='cvjtake').map(j=>({id:j.id,t:j.title})))})()")
  print('guest board:',rows)
  K.check('the guest\'s board offers corvette jobs',len(rows)>0,rows)
  if not rows:return
  for i,row in enumerate(rows[:2]):
    if i:
      await K.G("(()=>{netSend({t:'act',act:'cvjdrop',arg:''});return 1})()");await K.wait(2500)
    # the server restarted on a new build since the guest docked: it holds no offers in memory
    print('server offers before:',await K.Hh("(()=>{const n=Object.keys(CVJ_OFF).length;for(const k in CVJ_OFF)delete CVJ_OFF[k];return n})()"))
    await K.G(f"(()=>{{netSend({{t:'act',act:'cvjtake',arg:{json.dumps(row['id'])}}});return 1}})()")
    await K.wait(3000)
    h=await HJ(f"JSON.stringify({{cvj:{H}.cvj?{H}.cvj.id:null,steps:{H}.cvj?{H}.cvj.steps.length:0}})")
    g=await GJ("JSON.stringify({cvj:S.player.cvj?S.player.cvj.id:null,err:dockErr})")
    print('take',row['t'],'server:',h,'guest:',g)
    K.check('the server gives the guest the job: '+row['t'],h['cvj']==row['id'],[h,g])
    K.check('the guest\'s screen shows it taken: '+row['t'],g['cvj']==row['id'],g)
pkit_run(body,gport='mw',gfac='halcyon')
