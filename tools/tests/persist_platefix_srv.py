# Persistent test copy, 21 Dec 2026: src/persist/1919_platefix.js on the galaxy server. The server starts on a saved galaxy
# (PK_SAVE=<a server latest.json>), then runs its own strategic tick for PF_H hours of galaxy time (as the dev "time" key does)
# and reports each player Depot's Ferrite, Alloy Plate and laid-up crews.
# Run: PK_SAVE=… NODE_PATH=… python3 tools/tests/persist_platefix_srv.py
import os,sys,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
H=float(os.environ.get('PF_H','3'))
BASES="""(()=>JSON.stringify(Object.values(S.stations).filter(R=>R&&R.owner==='player'&&R.kind==='depot').map(R=>{const st=storeOf(R)||{};
  return{sid:R.sid,fe:Math.floor(st.fe||0),cu:Math.floor(st.cu||0),ir:Math.floor(st.ir||0),plate:Math.floor(st.plate||0),crews:(R.crew||[]).length,laid:(R.crew||[]).filter(c=>c.laid).length,
    jobs:(R.crew||[]).map(c=>c.job[0]+(c.laid?'L':'')).join(''),hg:(R.hg||[]).length,col:(S.cols||[]).filter(c=>c.sid===R.sid&&c.owner==='player').map(c=>Math.floor((c.store||{}).plate||0))}})))()"""
RUN="""(()=>{let fe=0;const R0=Object.values(S.stations).filter(R=>R&&R.owner==='player'&&R.kind==='depot');for(let i=0;i<90;i++){S.T+=10;strategicTick();updateEvents()}return 1})()"""
async def body(K):
  print('start',await K.Hh(BASES),flush=True)
  for q in range(int(H*4)):
    await K.Hh(RUN,timeout=600);print('%5.2f h'%((q+1)/4),await K.Hh(BASES),flush=True)
  B=json.loads(await K.Hh(BASES))
  K.check('a base with crews keeps some at work',all(x['laid']<x['crews'] for x in B if x['crews']),B)
pkit_run(body)
