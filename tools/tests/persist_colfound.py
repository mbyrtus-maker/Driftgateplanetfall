# Founding a colony over a gas giant through the real galaxy server (Matt, 30 Dec 2026: "I can't seem to build a colony in a gas
# giant"; src/persist/2132_colfound.js): the build menu's "Found a colony here" (it did nothing on the server), then the mining key.
#   python3 tools/tests/persist_colfound.py menu|key     (build the persistent copy first: python3 tools/build.py --persist)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
MODE=sys.argv[1] if len(sys.argv)>1 else 'menu'
SID='cd'
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  COL="JSON.stringify((S.cols||[]).filter(c=>c.sid==='%s').map(c=>({o:c.owner,pid:c.pid,id:c.id,food:c.store.food||0})))"%SID
  # over the gas giant with a kit (a save with the pilot there already skips this)
  if await K.G("S.player.sector")!=SID or not await K.G("pfIn(W.player)"):
    if await K.G("!!S.player.docked"):await K.undock()
    await K.Hh("""(()=>{const fr=SECTOR_DEFS.map(d=>d.id).find(id=>id!=='%s'&&!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]);devLedger(()=>{const R=makeStation(fr,'player','depot',stationSite(fr),{});R.pid='clipid1';R.pst=1});return 1})()"""%SID)
    await K.Hh("""(()=>{const P=S.pilots.clipid1,pid='clipid1';P.sworn=null;runAs(pid,()=>{devHull('bulker');devLedger(()=>{P.cargo={};inv.add(P.cargo,'colkit',1);inv.add(P.cargo,'food',8)})});
      P.decl={name:'Clie Combine',t:S.T,stand:{halcyon:20,varkesh:20,ostrova:20,neutral:20}};for(const f in P.stand)P.stand[f]=20;S.cols=(S.cols||[]).filter(c=>c.sid!=='%s');S.ledger0=ledger();
      despawnRP(pid);P.docked=null;P.sector='%s';P.x=3000;P.y=PF.Y+1500;P.z=-3000;P.vx=P.vy=P.vz=0;delete MP.inp[pid];if(!WORLDS['%s'])openWorld('%s');spawnRP(pid);netRoster();return 1})()"""%(SID,SID,SID,SID))
    await K.G("(()=>{const p=W.player;exitSector();S.player.sector='%s';S.player.docked=null;enterSector('%s');const e=W.player;e.x=3000;e.y=PF.Y+1500;e.z=-3000;e.vx=e.vy=e.vz=0;return 1})()"%(SID,SID))
    for i in range(40):
      await K.wait(500)
      if await K.G("S.player.sector==='%s'&&pfIn(W.player)&&!!S.player.decl&&(S.player.cargo.colkit||0)>0"%SID):break
    await K.wait(2000)
  s=await GJ("JSON.stringify({sec:S.player.sector,gas:pfGas(W.sid),in:pfIn(W.player),cls:S.player.cls,kit:S.player.cargo.colkit||0,why:coFoundWhy()})")
  K.check('a Heavy Hauler with a Colony Kit over a gas giant, free to found',s=={'sec':SID,'gas':True,'in':True,'cls':'bulker','kit':1,'why':''},s)
  t=await GJ("(()=>{const L=[],f=octx.fillText;octx.fillText=function(x){L.push(String(x));return f.apply(this,arguments)};try{pfHud()}finally{octx.fillText=f}return JSON.stringify(L.filter(x=>/olony/.test(x)))})()")
  K.check('the HUD names the key that founds',any(x.endswith('found a colony here') for x in t),t)
  m=await K.G("(()=>{flashMsg=null;tryDock();return flashMsg&&flashMsg.m})()")
  K.check('the interact key says which key founds',bool(m) and 'to found a colony here' in m,m)
  if os.environ.get('SHOT'):await K.C.screenshot(path=os.environ['SHOT']+'_before.png')
  # the login report of a pilot with a company would cover the menu
  await K.G("(()=>{const s=document.createElement('style');s.textContent='#ovRepPop{display:none!important}';document.head.appendChild(s);return 1})()")
  if MODE=='menu':
    # the pilot's own steps: the build menu, then the entry
    await K.C.evaluate("document.activeElement&&document.activeElement.blur()");await K.C.keyboard.press(await K.G("keyPh('op')"));await K.wait(400)
    K.check('the build key opens the menu for a declared faction',await K.G("commsOpen()"),await K.G("JSON.stringify({ops:friendlyOps().length,open:['dock','map','company','help','journal','start','legend'].filter(k=>$(k)&&!$(k).hidden),key:keyPh('op'),flash:flashMsg&&flashMsg.m})"))
    if os.environ.get('SHOT'):await K.C.screenshot(path=os.environ['SHOT']+'_open.png')
    r=await GJ("(()=>{const i=W.cmOpts.findIndex(o=>o.k==='ctrcol'),o=W.cmOpts[i];return JSON.stringify({i,l:o&&o.l,off:o&&o.off,all:W.cmOpts.map(o=>o.l)})})()")
    await K.C.click('#cmList [data-cm="%d"]'%r['i'],timeout=8000)
    K.check('the build menu offers it',r['i']>=0 and not r['off'],r)
  else:
    await K.C.evaluate("document.activeElement&&document.activeElement.blur()");await K.C.keyboard.press(await K.G("keyPh('mine')"))
  for i in range(20):
    await K.wait(500)
    c=await HJ(COL)
    if c and await K.G("!!coOf('%s')"%SID):break
  K.check('the colony stands on the server, owned by the pilot',len(c)==1 and c[0]['o']=='player' and c[0]['pid']=='clipid1',c)
  await K.wait(3000)
  g=await GJ("JSON.stringify({col:!!coOf('%s'),kit:S.player.cargo.colkit||0,alive:W.player.alive&&!W.dead,mine:!!(coOf('%s')&&coOf('%s').owner==='player')})"%(SID,SID,SID))
  K.check('the pilot sees it, the kit is spent and the ship is whole',g=={'col':True,'kit':0,'alive':True,'mine':True},g)
  if os.environ.get('SHOT'):await K.C.screenshot(path=os.environ['SHOT']+'_after.png')
pkit_run(body)
