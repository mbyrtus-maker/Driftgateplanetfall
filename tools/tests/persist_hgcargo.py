# A guest through the real galaxy server (pkit.py): Ship > Storage shows the hold, Ship > Hangar neither it nor the hangar's cargo; Ship > Storage lists this
# station's hangar (Store/Load) and every hold and hangar across the galaxy; parts offered for a slot say what gets better or
# worse against the part fitted now (src/persist/1160_hgcargo.js; Matt, 12 Dec 2026).
#   python3 tools/tests/persist_hgcargo.py     (build test/index.html first; SHOT=1 saves /tmp/hg_*.png)
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  await K.wait(2000)
  r=await K.G("(()=>{dockTab='storage';renderDock();return $('hcHold')?$('hcHold').textContent:'MISSING'})()")
  K.check('an empty hold says so','Your hold' in r and 'The hold is empty' in r,r)
  r=await K.G("(()=>{S.player.cargo.plate=3;dockTab='storage';renderDock();const t=$('hcHold')?$('hcHold').textContent:'MISSING';delete S.player.cargo.plate;return t})()")
  K.check('the hold lists its goods with tonnes','Alloy Plate' in r and '9 / 14 t' in r,r)
  r=await K.G("(()=>{dockTab='upg';renderDock();const B=$('dBody');return JSON.stringify({store:!!B.querySelector('[data-act=\"mv\"]')||!!$('hcHold'),txt:/Store entire hold|Stored elsewhere/.test(B.textContent)})})()")
  K.check('the Hangar view has no hangar cargo table','"store":false' in r and '"txt":false' in r,r)
  r=await K.G("(()=>{renderDock();return [...$('dTabs').querySelectorAll('button')].map(b=>b.dataset.arg+':'+b.textContent.trim()).join(',')})()")
  K.check('Ship has a Storage tab','storage:Storage' in r,r)
  await K.G("(()=>{dockClick('tab','storage');return 1})()")
  r=await K.G("(()=>{const B=$('dBody');return JSON.stringify({tab:dockTab,mv:!!B.querySelector('[data-act=\"mv\"]'),all:!!$('hcAll'),txt:B.textContent.slice(0,600)})})()")
  K.check('the Storage view: this hangar with Store/Load, then across the galaxy','"tab": "storage"' in r.replace('"tab":"','"tab": "') and '"mv":true' in r and '"all":true' in r and 'Across the galaxy' in r,r)
  if os.environ.get('SHOT'):await K.C.screenshot(path='/tmp/hg_storage.png')
  # a maker's laser in the hold against the standard laser fitted now
  r=await K.G("(()=>{const id=Object.keys(ITEMS).find(k=>ITEMS[k].part==='laser'&&ITEMS[k].tr&&ITEMS[k].tr.dmg>0);S.player.cargo[id]=1;dockTab='upg';ldSel='parts';renderDock();const c=[...$('dBody').querySelectorAll('.hccmp')].map(e=>e.textContent);return JSON.stringify({id,c})})()")
  K.check('a part in Your parts says what improves and what gets worse','▲' in r and 'damage' in r,r)
  if os.environ.get('SHOT'):await K.C.screenshot(path='/tmp/hg_parts.png')
  r=await K.G("(()=>{S.player.cargo.mp_bl_laser=1;dockTab='upg';const F=fitOf(S.player),i=F.w.indexOf('laser');ldSel='w:'+i;renderDock();return [...$('dBody').querySelectorAll('.hccmp')].map(e=>e.textContent).join(' | ')})()")
  K.check("the slot's Fit instead list compares too",'damage' in r,r)
  await K.G("(()=>{for(const k in S.player.cargo)if(ITEMS[k]&&ITEMS[k].part)delete S.player.cargo[k];ldSel='parts';return 1})()")
pkit_run(body)
