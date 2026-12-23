# Every power mines at the same rate (Matt, 22 Dec 2026; src/persist/2018_evenmines.js), on the galaxy server with a guest:
#  - the same roster at the same kind of site works at the same rate whichever power owns it
#  - the perk is gone from Varkesh's description on the guest's screen, and the rest of it stays
#   python3 tools/tests/persist_evenmines.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  r=json.loads(await Hh("""(()=>{const out={};for(const f of FAC_IDS){const sid=FAC_HOME(f),key='S.'+sid,ro=mrRoster(key);const keep=ro.m;ro.m=[{c:'prospector'},{c:'prospector'}];try{out[f]=mrWork(key)}finally{ro.m=keep}}return JSON.stringify(out)})()"""))
  v=list(r.values());chk('the three powers mine at one rate',v[0]>0 and max(v)-min(v)<1e-9,r)
  t=await G("FACTIONS.varkesh.traitText")
  chk('Deep Drills is gone from Varkesh\'s description','Deep Drills' not in t and 'mine 20%' not in t,t)
  chk('its hulls, self-repair and career bonus stay','Hull +20%' in t and 'repair themselves' in t and 'Aurorite' in t,t)
  o=await G("FACTIONS.ostrova.traitText");chk('Ostrova\'s perk is untouched','Patient Research' in o,o)
if __name__=='__main__':pkit_run(body)
