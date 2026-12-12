# A guest through the real galaxy server (pkit.py): bag sizes (src/persist/1166_bagsize.js; Matt, 12 Dec 2026: "Bag size can
# increase with better bag grades or drone grades. The least used drones will have slightly larger cargo bags and the most used
# will have slightly smaller"). A Field pack bought at the Outfitter adds a row to your bag (credits to the vendor's owner, ledger
# exact); drone upgrade levels add rows to the drone's bag; the least and most used drones get one row more and one less.
#   python3 tools/tests/persist_bagsize.py     (build test/index.html first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
H="S.pilots.clipid1"
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  await K.wait(2000)
  d0=await HJ(f"JSON.stringify({{me:pgDims({H},'me'),dr:pgDims({H},'dr'),drone:{H}.foot&&{H}.foot.drone}})")
  K.check('a new pilot: a 6×4 bag',d0['me']==[6,4],d0)
  sid=json.loads(await K.G("JSON.stringify({s:S.player.sector,c:S.player.credits})"))
  r=await K.G(f"(()=>{{const pl=vdPlaceK('st:'+S.player.sector),v=vdVendors(pl).find(x=>x.kind==='kit');return JSON.stringify(vdStock(pl,v).filter(x=>x.grp==='Bags'))}})()")
  K.check('the Outfitter sells a Field pack','pk:1' in r,r)
  await K.G("(()=>{const pl=vdPlaceK('st:'+S.player.sector),v=vdVendors(pl).find(x=>x.kind==='kit');netSend({t:'act',act:'vdbuy',arg:pl.k+'|'+v.i+'|pk:1'});return 1})()");await K.wait(2500)
  d1=await HJ(f"JSON.stringify({{me:pgDims({H},'me'),pack:{H}.foot.pack,c:{H}.credits}})")
  K.check('Field pack 1: the bag is 6×5 and 900 cr paid',d1['me']==[6,5] and d1['pack']==1 and d1['c']==sid['c']-900,[sid,d1])
  g=json.loads(await K.G("JSON.stringify({me:pgView().dm.me})"))
  K.check('the guest sees the bigger bag',g['me']==[6,5],g)
  d2=await HJ(f"(()=>{{const F={H}.foot;F.dup=F.dup||{{}};F.drone=F.drone&&F.drone!=='none'?F.drone:'combat';F.dup[F.drone]={{plate:2,dmg:2}};PGUSE={{}};return JSON.stringify({{dr:pgDims({H},'dr')}})}})()")
  K.check('four drone upgrade levels: two rows more',d2['dr']==[4,6],d2)
  b=await HJ(f"(()=>{{const keep={H}.foot.drone;const n=pbzCount();PGUSE=n.o;const r={{o:n.o,c:n.c,dr:pgDims({H},'dr')}};return JSON.stringify(r)}})()")
  K.check('the most used drone (the only one flown) loses a row, the rest gain one',b['o'].get('combat')==-1 and b['o'].get('medic')==1 and b['dr']==[4,5],b)
  e=await HJ(f"(()=>{{const B=pgOf({H});B.dr=[{{id:'t~1',k:'watch',w:1,h:1,x:0,y:5}}];PGUSE={{combat:-1}};const r=pgDims({H},'dr');B.dr=[];PGUSE={{}};return JSON.stringify({{dr:r}})}})()")
  K.check('a bag never shrinks under what is in it',e['dr']==[4,6],e)
pkit_run(body)
