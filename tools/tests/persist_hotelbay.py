# A guest through the real galaxy server (pkit.py): the hotel room and the colony walk from a colony's tower bay (Matt, 21 Dec
# 2026: "Gman is unable to use the hotel. Only my pilot has been able to do" / "Just shows the hangar"; src/persist/1856_baycam.js).
# Docked at a Metropolis's Exchange bay, the bay's camera kept the view outside the tower while the room was open.
#   python3 tools/tests/persist_hotelbay.py     (build both copies first; PK_SAVE=<a server latest.json> to use a real galaxy)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
CAM="(H=>H?Math.round(Math.hypot(cam.x-H.O.x,cam.y-H.O.y,cam.z-H.O.z)):-1)"
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  r=await HJ("""(()=>{const P=S.pilots.clipid1;let c=(S.cols||[]).find(c=>c.sid===P.sector&&!hostile(P.sworn||'player',c.owner));if(!c)return JSON.stringify({none:1,sec:P.sector});
    c.stage=3;runAs('clipid1',()=>devLedger(()=>{S.player.credits+=5000}));return JSON.stringify({col:c.id})})()""")
  K.check('a friendly colony in the guest\'s system',r.get('col') is not None,r)
  col=json.dumps(r['col'])
  await K.G("(()=>{if(S.player.docked)undock();return 1})()")
  await K.wait(8000)
  g=await GJ(f"""(()=>{{const c=coById({col});c.stage=3;const p=W.player;try{{pfToSurf(p)}}catch(e){{return JSON.stringify({{surf:e.message}})}}
    coBuild(c);const q=coPads(c).find(x=>x.k==='exch');if(!q||!q.bay)return JSON.stringify({{nobay:1}});const n=LBY_N[q.bay.f];p.x=q.x+n[0]*120;p.y=q.y;p.z=q.z+n[1]*120;p.vx=p.vy=p.vz=0;return JSON.stringify({{bay:1}})}})()""")
  K.check('the Exchange is a tower bay',g.get('bay'),g)
  await K.wait(1500)
  await K.G(f"coDock(coById({col}))")
  for i in range(60):
    await K.wait(1000)
    if await K.G("S.player.docked==='col'&&!W.coAnim"):break
  await K.wait(3000)
  g=await GJ("JSON.stringify({docked:S.player.docked,pad:W.coPadI,bay:!!lbCur(coById(S.player.colId))})")
  K.check('docked at the Exchange bay, the bay camera on',g.get('docked')=='col' and g.get('bay'),g)
  g=await GJ("(()=>{const b=document.querySelector('#dock [data-act=hotel]');if(b)b.click();return JSON.stringify({btn:!!b,ht:!!HT,err:dockErr})})()")
  K.check('the hotel button opens the room',g.get('btn') and g.get('ht'),g)
  await K.wait(2000)
  d=await K.G(CAM+"(HT)")
  K.check('the camera is in the room, not off the bay',0<=d<20,d)
  await K.G("(k=>{window.dispatchEvent(new KeyboardEvent('keydown',{code:k,bubbles:true}));window.dispatchEvent(new KeyboardEvent('keyup',{code:k,bubbles:true}));return 1})('KeyQ')")
  await K.wait(1500)
  g=await GJ("JSON.stringify({ht:!!HT,pc:W.coPadC,docked:S.player.docked,cam:(()=>{const w=lbWorld(lbCur(coById(S.player.colId)));return Math.round(Math.hypot(cam.x-w.x,cam.z-w.z))})()})")
  K.check('Q: back at the dock, the bay camera back off the mouth',not g.get('ht') and g.get('pc') is not None and 150<g.get('cam',0)<350,g)
  g=await GJ("(()=>{dockClick('colwalk','');return JSON.stringify({LR:!!LR})})()")
  await K.wait(2000)
  d=await K.G(CAM+"(LR)")
  K.check('the colony walk from the bay: the camera is on foot in the walk',g.get('LR') and 0<=d<40,[g,d])
  await K.G("(()=>{try{lrLeave()}catch(e){}LR=null;undock();return 1})()")
  await K.wait(3000)
pkit_run(body,gport='hp')
