# AI scouts leave a system that has a pilot in it (Matt, 23 Dec 2026: "A lot unclaimed scout beacons"; src/persist/2027_scoutleave.js),
# through the real galaxy server. The server's own pilot keeps Mirrorwater open, and scouts that came in never left. The server's
# galaxy is run on for SL_MIN game minutes (default 60) with every open system flown for real.
#   python3 tools/tests/persist_scoutleave.py     (build first; PK_SAVE=<a latest.json> runs it on a saved galaxy; SL_OFF=1 turns the
#   fix off, to compare)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
ST="JSON.stringify({T:Math.round(S.T/60),none:Object.values(S.beacons).filter(b=>!b.owner).length,all:Object.keys(S.beacons).length,by:Object.values(S.beacons).reduce((a,b)=>{const k=b.owner||'none';a[k]=(a[k]||0)+1;return a},{}),sc:(S.scouts||[]).map(t=>t.side[0]+':'+t.sector+(t.live?'*':'')),open:Object.keys(WORLDS),moves:window.__mv||0})"
async def body(K):
  # every scout starts in Mirrorwater, as in Matt's galaxy
  await K.Hh("""(()=>{if(%s)SLV.p=0;for(const t of S.scouts||[]){const w=WORLDS[t.sector];if(w&&t.live){const e=w.ents.find(x=>x.home===`scout:${t.id}:${t.side}`);if(e)inW(w,()=>despawn(e));t.live=false}t.sector='mw';t.goal=null;if(WORLDS.mw)inW(WORLDS.mw,()=>spawnScout(t,true))}
    window.__mv=0;const p=new Map();const o=scoutsTick;scoutsTick=function(){for(const t of S.scouts||[])p.set(t.id,t.sector);const r=o.apply(this,arguments);for(const t of S.scouts||[])if(p.get(t.id)&&p.get(t.id)!==t.sector)__mv++;return r};return 1})()"""%('true' if os.environ.get('SL_OFF') else 'false'))
  s0=json.loads(await K.Hh(ST));print('start',s0,flush=True)
  K.check('the scouts start in Mirrorwater, which is open',all(x.endswith(':mw*') for x in s0['sc']) and len(s0['sc'])>=3,s0)
  left=set();n=int(os.environ.get('SL_MIN','60'))
  for i in range(0,n,5):
    await K.Hh("(()=>{for(let k=0;k<3000;k++){S.T+=.1;for(const id of Object.keys(WORLDS)){const w=WORLDS[id];if(w)inW(w,()=>worldUpdate(.1))}if(k%100===99){strategicTick();updateEvents()}}return 1})()",timeout=280)
    s=json.loads(await K.Hh(ST))
    if i%15==10:print(s,flush=True)
    for x in s['sc']:
      if ':mw' not in x:left.add(x[0])
  print('end',s,flush=True)
  K.check('scouts leave Mirrorwater',len(left)>=2 and s['moves']>=10,[sorted(left),s])
  K.check('fewer beacons stand unclaimed',s['none']<s0['none'],[s0['by'],s['by']])
pkit_run(body)
