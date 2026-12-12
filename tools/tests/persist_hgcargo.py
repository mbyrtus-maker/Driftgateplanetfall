# A guest through the real galaxy server (pkit.py): the Ship > Hangar view lists the ship's hold (src/persist/1151_hgcargo.js;
# Matt, 12 Dec 2026: "what hangar doesn't have a place that tells you your current cargo").
#   python3 tools/tests/persist_hgcargo.py     (build test/index.html first)
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  await K.wait(2000)
  r=await K.G("(()=>{dockTab='upg';renderDock();return $('hcHold')?$('hcHold').textContent:'MISSING'})()")
  K.check('an empty hold says so','Your hold' in r and 'The hold is empty' in r,r)
  r=await K.G("(()=>{S.player.cargo.plate=3;dockTab='upg';renderDock();const t=$('hcHold')?$('hcHold').textContent:'MISSING';delete S.player.cargo.plate;return t})()")
  K.check('the hold lists its goods with tonnes','Alloy Plate' in r and '9 / 14 t' in r,r)
pkit_run(body)
