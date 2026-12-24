# Sub-tabs drawn as datapad buttons (Matt, 12 Dec 2026; src/persist/1304_subtabs.js), through the real galaxy server (pkit).
# Saves before/after screenshots of the Station, Jobs and Company views to /tmp/subshots and checks the frame is drawn.
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT='/tmp/subshots';os.makedirs(OUT,exist_ok=True)
async def body(K):
  await K.C.set_viewport_size({'width':1400,'height':900})
  await K.G("(()=>{if(S.player.docked)undock();return 1})()");await K.wait(3000)
  j=await K.G("(()=>{const nb=(NEIGH[S.player.sector]||[]).find(s=>!S.stations[s]&&DEF[s]&&DEF[s].kind!=='brood'&&!(S.sectors[s]&&S.sectors[s].brood)&&depCan(s));if(!nb)return 'none';doJump(nb);return nb})()")
  await K.wait(6000)
  r=json.loads(await K.Hh("""(()=>{const P=S.pilots.clipid1,sid=P.sector;let out={};
    devLedger(()=>{runAs('clipid1',()=>{const R=depMake(P,sid,stationSite(sid),{},{});Object.assign(devOf(R),{life:1,store:1,def:1,hangar:1});applyDev(R);out={sid}})});
    const w=WORLDS[sid]||openWorld(sid);inW(w,()=>{if(!W.stationEnt)addStationEnt(S.stations[sid])});return JSON.stringify(out)})()"""))
  await K.wait(3000)
  await K.G("(()=>{const s=document.createElement('style');s.textContent='#pxCele{display:none!important}';document.head.appendChild(s);return 1})()")
  for i in range(3):
    d=await K.dock()
    if d=='station':break
    await K.wait(2000)
  K.check('docked at own depot on the server',d=='station',d);await K.wait(2000)
  async def both(name,js,sel,hover=None):
    for tag,on in (('before','true'),('after','false')):
      await K.G(f"(()=>{{$('subtabsCss').disabled={on};{js};return 1}})()");await K.wait(700)
      if hover and tag=='after':
        try:await K.C.hover(hover)
        except Exception as e:print('hover',e)
        await K.wait(300)
      await K.C.locator(sel).screenshot(path=f'{OUT}/{name}_{tag}.png')
      await K.C.mouse.move(5,5)
  await both('manage',"dockTab='manage';coHSub='status';renderDock()",'#company','#coBody .uxsub .cov:nth-child(3)')
  await K.G("(()=>{$('company').hidden=true;return 1})()");await both('trade',"dockTab='market';renderDock()",'#dock')
  await both('jobs',"dockTab='jobs';renderDock()",'#dock')
  n=await K.G("document.querySelectorAll('#dock .cov,#dock .mkf,#dock .stab').length")
  K.check('sub-tab buttons drawn',n>0,n)
  await both('company',"const el=$('company');el.hidden=false;coSec='holdings';coTab='holdings';coUxTab='holdings';coSel='D:'+"+json.dumps(r['sid'])+";coHSub='status';renderCompany()",'#company')
  fr=await K.G("(()=>{$('subtabsCss').disabled=false;const b=document.querySelector('#coBody .uxsub .cov');const c=getComputedStyle(b);return c.borderTopStyle+' '+c.borderTopWidth})()")
  K.check('sub-tab has a frame',fr.startswith('solid 1px'),fr)
pkit_run(body)
