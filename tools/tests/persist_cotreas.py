# The Company screen's Treasury tile on the galaxy server (Matt, 12 Dec 2026: "this treasury is just my income, it's not the
# actual company treasury"). The guest's Overview → Summary shows the company treasury the server keeps, with their own
# credits under it, and before the treasury is opened says it is their credits (src/persist/1175_cotreas.js).
#   python3 tools/tests/persist_cotreas.py     (build the persistent copy first)
import json,os,re,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
TILE="""(()=>{const el=$('company');el.hidden=false;renderCompany();uxGo('overview');coSub.overview='summary';renderCompany();const t=[...document.querySelectorAll('#coBody .uxtile')].find(x=>/Treasury/.test(x.textContent));const r=t?t.textContent:'none:'+coSec+':'+$('coBody').textContent.slice(0,200);el.hidden=true;return r})()"""
def num(s):return int(re.sub(r'[^0-9]','',s) or 0)
async def body(K):
  await K.Hh("(()=>{runAs('clipid1',()=>{devLedger(()=>{coDefault(S.player);S.player.credits+=40000})});return 1})()");await K.wait(6500)
  t=await K.G(TILE);cr=await K.G("Math.floor(S.player.credits)")
  K.check('no treasury yet: the tile shows your credits and says so','no company treasury yet' in t and str(f"{cr:,}") in t,t)
  await K.Hh("(()=>{runAs('clipid1',()=>{const P=S.player;P.co.fund=1;P.co.w='co_clipid1';transfer('player',P.co.w,19132);devLedger(()=>{S.econ.treasury[P.co.w]+=284187})});return 1})()");await K.wait(6500)
  tr=await K.Hh("Math.floor(S.econ.treasury.co_clipid1)");hc=await K.Hh("Math.floor(S.pilots.clipid1.credits)")
  t=await K.G(TILE)
  K.check('funded: the tile shows the server\'s company treasury',f"{tr:,} cr" in t,{'tile':t,'treasury':tr})
  K.check('your own credits are labelled separately under it',f"your own credits {hc:,} cr" in t,{'tile':t,'credits':hc})
  await K.ledger('after the treasury')
pkit_run(body)
