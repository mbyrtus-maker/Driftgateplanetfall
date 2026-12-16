# A guest through the real galaxy server (pkit.py): the Company screen's sub-tab strip is drawn once, even while a text box on it
# has the focus (Matt, 16 Dec 2026: "Profile Allegiance" repeated ten times above the Name box). src/persist/1778_cosubone.js
#   python3 tools/tests/persist_cosubone.py     (build test/index.html first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
N="document.querySelectorAll('#coBody .uxsub').length"
async def body(K):
  G,chk=K.G,K.check
  if not await G("!!S.player.docked"):await K.dock()
  await G("(()=>{const el=$('company');el.hidden=false;uxGo('identity:profile');renderCompany();return 1})()");await K.wait(3000)
  chk('Identity shows one Profile / Allegiance strip',await G(N)==1,await G(N))
  await G("(()=>{const n=$('coNm');n.focus();n.value='Harbingers';n.dispatchEvent(new Event('input'));return 1})()");await K.wait(6000)
  chk('still one strip after 6 s typing in the Name box',await G(N)==1,await G(N))
  chk('the Name box keeps the focus and the text',await G("document.activeElement&&document.activeElement.id==='coNm'&&$('coNm').value==='Harbingers'"),await G("$('coNm')&&$('coNm').value"))
  await G("(()=>{$('coNm').blur();renderCompany();return 1})()");await K.wait(1500)
  chk('one strip after leaving the box',await G(N)==1,await G(N))
  await G("(()=>{uxGo('overview:income');renderCompany();return 1})()");await K.wait(1500)
  chk('Overview shows one Summary / Income strip',await G(N)==1,await G(N))
pkit_run(body)
