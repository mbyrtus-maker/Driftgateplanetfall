# Lab world: R&D 20% faster at City, 40% at Metropolis (Matt, 13 Dec 2026; src/persist/1535_labbonus.js), on the galaxy server.
#   python3 tools/tests/persist_labbonus.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def HJ(js):return json.loads(await Hh(js))
  async def GJ(js):return json.loads(await G(js))
  r=await HJ("""(()=>{const sid=Object.keys(PLANETS).find(s=>ROLE.lab.w.includes(PLANETS[s].type));let c=coOf(sid);
    devLedger(()=>{if(!c)c=coMake('player',sid,40,2,{food:900,plate:900,med:900,fcell:200})});c.owner='player';c.pid='clipid1';c.stage=2;c.pop=40;c.role='lab';c.role2=null;c.roleOff=0;c._own='player';
    const city=roleK(c,'lab');c.stage=3;const metro=roleK(c,'lab');c.stage=2;return JSON.stringify({col:c.id,city,metro,k:ROLE.lab.k})})()""")
  chk('Lab world gives 20% at City and 40% at Metropolis on the server',abs(r['city']-.2)<1e-9 and abs(r['metro']-.4)<1e-9,r)
  col=r['col']
  for _ in range(20):
    if await G("(S.cols||[]).some(c=>c.id===%s&&c.pid==='clipid1')"%col):break
    await K.wait(1000)
  g=await GJ("JSON.stringify({k:ROLE.lab.k,d:ROLE_D.lab})")
  chk('the guest reads the same bonus',g['k']==[.2,.4] and '20% (40%)' in g['d'],g)
  await G("(()=>{if(S.player.docked)undock();return 1})()")
  await K.wait(3000)
  t=await GJ(f"""(()=>{{const c=coById({col});const el=$('company');el.hidden=false;coTab='holdings';coSec='holdings';coSel='C:'+c.id;coHSub='status';renderCompany();
    return JSON.stringify({{t:el.textContent.includes('R&D at nearby makers 20% (40%) faster'),old:el.textContent.includes('15% (30%) faster')}})}})()""")
  chk('the guest\'s Company screen says 20% (40%)',t['t'] and not t['old'],t)
  # the makers' R&D runs 20% faster near the Lab world
  m=await HJ(f"""(()=>{{const c=coById({col});const hs=c.sid;const m=Object.keys(MAKERS).find(m=>{{const ce=ceOf(m);return ce&&!ce.dead}});if(!m)return JSON.stringify({{none:1}});
    const ce=ceOf(m);ce.rd={{until:1e9}};const ho=MAKERS[m].home;const oh=c.owner;c.owner=ho;const u0=ce.rd.until;strategicTick();const u1=ce.rd.until;c.owner=oh;ce.rd=null;return JSON.stringify({{m,dt:u0-u1}})}})()""")
  chk('a maker owned by the colony\'s owner gains 2 s of R&D per tick (10 x 0.2)',m.get('none') or abs(m['dt']-2)<1e-6,m)
pkit_run(body)
