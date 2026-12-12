# A guest through the real galaxy server (pkit.py): picking a colony's world role (Matt, 12 Dec 2026: "Its not letting me pick",
# Cindermoss Hold's "Pick a role: FARM WORLD / LAB WORLD"; src/persist/1175_corole.js). The buttons worked only while landed at
# that colony; from the Company screen, a station dock or flight they did nothing.
#   python3 tools/tests/persist_corole.py     (build both copies first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  r=await HJ("""(()=>{const P=S.pilots.clipid1;const c=(S.cols||[]).find(c=>['jungle','ocean'].includes(PLANETS[c.sid].type)&&!c.dead)||(S.cols||[]).find(c=>roleOK(c).length>1);
    if(!c)return JSON.stringify({none:1});c.owner='player';c.pid='clipid1';c.stage=2;c.role=null;c.role2=null;c.roleCh=0;c.roleOff=0;
    return JSON.stringify({col:c.id,name:c.name,L:roleOK(c)})})()""")
  K.check('a colony of the guest\'s, stage 2, no role',r.get('col') is not None and len(r.get('L',[]))>=1,r)
  col=r['col'];role=r['L'][-1]
  await K.G("(()=>{if(S.player.docked)undock();return 1})()")
  await K.wait(6000)
  # the guest, in flight, opens the Company screen on that colony and clicks the role button
  g=await GJ(f"""(()=>{{const c=coById({col});if(!c)return JSON.stringify({{noc:1}});const el=$('company');el.hidden=false;coTab='holdings';coSec='holdings';coSel='C:'+c.id;coHSub='status';renderCompany();
    const b=[...el.querySelectorAll('[data-co="corole"]')].map(x=>x.dataset.arg);return JSON.stringify({{b,docked:S.player.docked||null,role:c.role||null,own:c.owner,pid:c.pid||null,st:c.stage,sec:coSec,has:el.innerHTML.includes(c.name)}})}})()""")
  K.check('the Company screen shows role buttons with the colony id, guest in flight',any(a.endswith(':'+str(col)) for a in g.get('b',[])) and not g.get('docked'),g)
  await K.G(f"(()=>{{const b=[...$('company').querySelectorAll('[data-co=\"corole\"]')].find(x=>x.dataset.arg.startsWith('1:{role}:'));b.click();return 1}})()")
  ok=False
  for i in range(20):
    await K.wait(1000)
    h=await HJ(f"JSON.stringify({{role:coById({col}).role||null}})")
    if h.get('role')==role:ok=True;break
  K.check('the server sets the role',ok,h)
  await K.wait(2000)
  g=await GJ(f"JSON.stringify({{role:coById({col}).role||null,err:coErr}})")
  K.check('the guest sees the role and a receipt',g.get('role')==role and '✓' in (g.get('err') or ''),g)
  # someone else's colony is refused, with a reason
  h=await HJ(f"""(()=>{{const c=coById({col});c.pid='someoneelse';let e='';runAs('clipid1',()=>{{dockErr='';dockAction('corole','1:{r['L'][0]}:'+c.id);e=dockErr}});c.pid='clipid1';return JSON.stringify({{e,role:c.role}})}})()""")
  K.check('another pilot\'s colony is refused with a reason',"isn't yours" in h.get('e','') and h.get('role')==role,h)
pkit_run(body,gport='hp')
