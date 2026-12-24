# The dock's Jobs tab (2078_jobstabs.js; Matt, 24 Dec 2026), as a guest on the real galaxy server: its views are Current and Black
# Market only; the "Intel work for" line shows with the Scout and Corvette types and nowhere else, and picking a power there reaches
# the server; a sworn pilot's Hire pilots is under Pilot.
#   python3 tools/tests/persist_jobstabs.py     (build first: python3 tools/build.py --persist; DG_OUT=<folder> keeps screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT')
SEE="""(()=>{const d=$('dock');return JSON.stringify({tab:dockTab,subs:[...d.querySelectorAll('#dTabs .stab')].map(b=>b.textContent.trim()),
  type:jobFilter,intel:d.querySelectorAll('#dBody [data-act=intelfor]').length,
  order:[...d.querySelectorAll('#dBody .jctype,#dBody .jcsub,#dBody [data-act=intelfor],#dBody .cowrap,#dBody .empty')].map(e=>e.dataset.act||e.className.split(' ').pop()).filter((x,i,a)=>x!==a[i-1])})})()"""
async def body(K):
  async def see():return json.loads(await K.G(SEE))
  async def click(sel):
    await K.C.click(sel);await K.wait(900)
  async def shot(n):
    if OUT:await K.C.screenshot(path=os.path.join(OUT,n),timeout=90000)
  await K.Hh("(()=>{const P=S.pilots.clipid1;P.sworn=null;P.intelFor=null;P.rating=5;return 1})()")
  await K.wait(4000);await K.G("(()=>{if(typeof gdHide==='function')gdHide=()=>false;dockTab='home';renderDock();return 1})()")
  await click('#dTabs .mtab[data-arg=jobs]');r=await see();print(r)
  K.check('Jobs shows Current and Black Market, nothing else',r['subs']==['Current','Black Market'],r)
  for ty in ['haul','mine','fight','depot','scout','corv']:
    if (await see())['type']!=ty:await click(f'#dBody [data-act=jfil][data-arg={ty}]')
    r=await see();want=3 if ty in('scout','corv') else 0
    K.check(f'{ty}: the intel line is '+('there' if want else 'not there'),r['type']==ty and r['intel']==want,r)
    if want:K.check(f'{ty}: it sits under the buttons, above the list',r['order'][0]=='jctype' and r['order'][-2]=='intelfor',r['order'])
    if ty in('fight','scout','corv'):await shot(f'jobs_{ty}.png')
  await click('#dBody [data-act=intelfor][data-arg=ostrova]');await K.wait(4000)
  K.check('the pick reaches the server',await K.Hh("S.pilots.clipid1.intelFor")=='ostrova')
  await click('#dTabs .stab[data-arg=bmjobs]');r=await see()
  K.check('Black Market opens, without the intel line',r['tab']=='bmjobs' and r['intel']==0,r);await shot('jobs_black.png')
  # hiring a wingman, for a sworn pilot at their own power's station (drawn only)
  r=json.loads(await K.G("""(()=>{const P=S.player,s0=P.sworn,h0=hireOK;P.sworn='halcyon';hireOK=()=>true;try{dockTab='jobs';renderDock();const J=[...document.querySelectorAll('#dTabs .stab')].map(b=>b.dataset.arg);
    dockTab='hire';renderDock();return JSON.stringify({J,tab:dockTab,P:[...document.querySelectorAll('#dTabs .stab')].map(b=>b.dataset.arg),btn:!!document.querySelector('#dBody [data-act=hire]')})}finally{P.sworn=s0;hireOK=h0;dockTab='jobs';renderDock()}})()"""))
  K.check('Hire pilots is under Pilot, not Jobs',r['J']==['jobs','bmjobs'] and r['tab']=='hire' and 'pilot' in r['P'] and 'hire' in r['P'] and r['btn'],r)
pkit_run(body,gport='mw')
