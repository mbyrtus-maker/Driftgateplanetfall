# A guest through the real galaxy server (pkit.py): Supply jobs for any traded good (Matt, 12 Dec 2026: "Apparently the AI can
# do it but I can't create a job for fuel cells"). A guest's colony panel and depot panel list every traded good in groups
# (Fuel Cell, Flux Coil, Crystal Lattice among them), and a Supply job for Fuel Cell posted from the guest's Company screen
# reaches the server's job list (src/persist/1032_pjform.js).
#   python3 tools/tests/persist_pjgoods.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  r=await HJ("""(()=>{const P=S.pilots.clipid1,c=(S.cols||[]).find(c=>S.stations[c.sid]&&S.stations[c.sid].kind==='depot'&&S.stations[c.sid].owner!=='brood'&&!(S.pw&&S.pw[c.sid]&&S.pw[c.sid].war))||(S.cols||[])[0];if(!c)return JSON.stringify({none:1});
    const sid=c.sid;let R=S.stations[sid];runAs('clipid1',()=>{devLedger(()=>{P.credits+=60000})});
    runAs('clipid1',()=>{if(R)dlGive(R,P,false);else R=depMake(P,sid,stationSite(sid),{},{})});
    c.owner='player';c.pid='clipid1';return JSON.stringify({col:c.id,key:ccKey(c),name:c.name,dep:R&&R.sid})})()""")
  K.check('a colony of the guest\'s',r.get('key') is not None,r)
  key=r['key'];await K.wait(6500)
  h=await GJ(f"""(()=>{{const c=(S.cols||[]).find(x=>x.id==={json.dumps(r['col'])});pjForm.kind='supply';pjForm.item='fcell';pjForm.n=24;const h=ccPostHtml(S.player,c);
    const it=[...h.matchAll(/data-arg="item:(\\w+)"/g)].map(m=>m[1]);return JSON.stringify({{it,item:pjForm.item,mine:ccMineOf?ccMineOf(c,S.player):null,groups:/>Gas parts</.test(h)&&/>Refined</.test(h)}})}})()""")
  K.check('the colony panel lists Fuel Cell, Flux Coil and Crystal Lattice',all(k in h['it'] for k in ['fcell','coil','lattice']) and len(h['it'])>=30 and h['groups'],h)
  K.check('Fuel Cell stays picked (not reset to Food)',h['item']=='fcell',h)
  g=await K.G(f"(()=>{{coErr='';try{{coClick('pjpost',{json.dumps(key)}+':supply:fcell:24:medium')}}catch(e){{return 'ERR '+e.message}}return coErr}})()")
  await K.wait(3500)
  j=await HJ(f"JSON.stringify(pjList().filter(j=>j.sid==={json.dumps(key)}&&j.kind==='supply'&&j.item==='fcell'&&j.pid==='clipid1').map(j=>({{n:j.n,state:j.state}})))")
  K.check('the guest posts "Bring 24 Fuel Cell" for the colony and the server has it',len(j)==1 and j[0]['n']==24,{'jobs':j,'sent':g})
  # the depot panel too (Station → Jobs at your base)
  if r.get('dep'):
    d=await GJ(f"""(()=>{{const R=S.stations[{json.dumps(r['dep'])}];if(!R)return JSON.stringify({{none:1}});pjForm.at=R.sid;pjForm.kind='supply';pjForm.item='pcell';let h='';try{{h=djHtml({{kind:'station'}},S.player,R)}}catch(e){{return JSON.stringify({{err:e.message}})}}
      return JSON.stringify({{it:[...h.matchAll(/data-arg="item:(\\w+)"/g)].map(m=>m[1]),item:pjForm.item}})}})()""")
    K.check('the depot panel lists every traded good too',all(k in d.get('it',[]) for k in ['fcell','pcell','food','coil','lattice']),d)
  await K.ledger('after posting')
pkit_run(body)
