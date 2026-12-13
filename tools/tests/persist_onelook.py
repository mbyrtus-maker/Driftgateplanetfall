# One look on every screen (Matt, 13 Dec 2026; src/persist/1538_onelook.js), through the real galaxy server (pkit): every dock tab
# and Company tab keeps one panel size, no body scrolls sideways, the amber choice boxes and picked options are the datapad's cyan,
# and the old pop-ups wear the datapad frame. Before/after screenshots go to /tmp/onelook.
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT='/tmp/onelook';os.makedirs(OUT,exist_ok=True)
MEAS="""(sel=>{const c=document.querySelector(sel+'>.console');const r=c.getBoundingClientRect();const b=c.querySelector('.c-body');
 return JSON.stringify({h:Math.round(r.height),side:b?b.scrollWidth>b.clientWidth+2:false,ox:b?getComputedStyle(b).overflowX:''})})"""
async def body(K):
  for vw,vh in ((1400,900),(1000,680)):
    await K.C.set_viewport_size({'width':vw,'height':vh});await K.wait(500)
    await K.G("(()=>{$('company').hidden=true;$('dock').hidden=false;dockTab='home';renderDock();return 1})()")
    hs=set();side=[]
    n=await K.G("document.querySelectorAll('#dTabs .mtab').length")
    for i in range(n):
      await K.G(f"(()=>{{document.querySelectorAll('#dTabs .mtab')[{i}].click();return 1}})()");await K.wait(300)
      ns=await K.G("document.querySelectorAll('#dTabs .stab').length") or 1
      for j in range(ns):
        await K.G(f"(()=>{{const b=document.querySelectorAll('#dTabs .stab')[{j}];if(b)b.click();return 1}})()");await K.wait(300)
        if await K.G("$('dock').hidden"):continue
        m=json.loads(await K.G(f"({MEAS})('#dock')"));hs.add(m['h'])
        if m['side'] or m['ox']!='hidden':side.append((i,j,m))
      if await K.G("$('dock').hidden"):await K.G("(()=>{$('dock').hidden=false;dockTab='home';renderDock();return 1})()")
    K.check(f'{vw}: every dock tab the same height',len(hs)==1,sorted(hs))
    K.check(f'{vw}: no dock tab scrolls sideways',not side,side[:3])
    await K.G("(()=>{$('company').hidden=false;renderCompany();return 1})()");hc=set()
    nc=await K.G("document.querySelectorAll('#company .tabs .tab').length")
    for i in range(nc):
      await K.G(f"(()=>{{document.querySelectorAll('#company .tabs .tab')[{i}].click();return 1}})()");await K.wait(300)
      hc.add(json.loads(await K.G(f"({MEAS})('#company')"))['h'])
    K.check(f'{vw}: every Company tab the same height',len(hc)==1,sorted(hc))
    await K.G("(()=>{$('company').hidden=true;return 1})()")
  await K.C.set_viewport_size({'width':1400,'height':900})
  async def both(name,js,sel):
    for tag,on in (('before','true'),('after','false')):
      await K.G(f"(()=>{{$('oneLook').disabled={on};{js};return 1}})()");await K.wait(800)
      await K.C.screenshot(path=f'{OUT}/{name}_{tag}.png')
  await both('fabricate',"$('dock').hidden=false;dockTab='fab';renderDock()",'#dock')
  c=await K.G("getComputedStyle(document.querySelector('#dock .obox')).borderTopColor")
  K.check('choice boxes are cyan, not amber',c.startswith('rgba(89, 199, 255'),c)
  await both('loadout',"dockTab='loadout';renderDock()",'#dock')
  c=await K.G("getComputedStyle(document.querySelector('#dock .btn.sm.pri[data-act=\"bdlo\"]')).borderTopColor")
  K.check('a picked loadout option is cyan',c=='rgb(89, 199, 255)',c)
  await both('report',"$('dock').hidden=true;ovPopAdd('ov',{T1:Date.now()+Math.random(),T0:Date.now()-3600e3,who:'Test',lines:[]})",'#ovRepPop')
  c=await K.G("getComputedStyle(document.querySelector('#ovRepPop>div')).borderTopColor")
  K.check('the login report wears the datapad edge',c.startswith('rgba(89, 199, 255'),c)
  await K.G("(()=>{$('ovRepPop').hidden=true;$('dock').hidden=false;return 1})()")
pkit_run(body)
