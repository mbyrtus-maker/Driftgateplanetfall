# No timed read-backs of the picture and no galaxy copies to pilots (Matt, 23 Dec 2026: "I'm getting some hitching now when
# playing"; src/persist/2021_hitch.js, 1757_skyguard.js, 1811_whiteguard.js), through the real galaxy server on High graphics.
#   python3 tools/tests/persist_hitch.py     (build the persistent copy first; PK_SAVE=<a latest.json> runs it on a saved galaxy)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  await K.G("(()=>{rgxSetQ('high');if(S.player.docked)undock();return 1})()");await K.wait(4000)
  await K.G("""(()=>{window.__h={rp:0,ck:0,fr:0};const o=G.readPixels.bind(G);G.readPixels=function(){__h.rp++;return o.apply(null,arguments)};
    const c=clientRecv;clientRecv=function(m){if(m&&m.t==='ckpt')__h.ck++;return c.apply(this,arguments)};const d=draw3D;draw3D=function(){__h.fr++;return d.apply(this,arguments)};return 1})()""")
  await K.Hh("(()=>{window.__s={save:0,sync:0,n0:HIT.n};const o=hostSave;hostSave=function(){__s.save++;return o.apply(this,arguments)};const r=pstRecSync;pstRecSync=function(){__s.sync++;return r.apply(this,arguments)};return 1})()")
  await K.wait(34000)
  g=json.loads(await K.G("JSON.stringify(__h)"));h=json.loads(await K.Hh("JSON.stringify({...__s,n:HIT.n-__s.n0})"));print(g,h)
  K.check('frames were drawn',g['fr']>30,g)
  K.check('no read-back of the picture in 34 s of flight on High',g['rp']==0,g)
  K.check('no galaxy copy reaches a pilot',g['ck']==0,g)
  K.check("the server packs the galaxy only for its own minute save",h['save']<=1,h)
  K.check("the pilots' records still sync every 15 s",h['n']>=2 and h['sync']>=2,h)
  s=json.loads(await K.Hh("(()=>{const c=__dg.hostSave();return JSON.stringify({p:Object.keys(c.S.pilots).length,T:c.T})})()"))
  K.check('the server still saves the whole galaxy',s['p']>=2 and s['T']>0,s)
pkit_run(body)
