# One place to build and upgrade a base (Matt, 12 Dec 2026: "When I upgraded to a station, its very confusing the modules of a
# depot can still be built but also station buildings can be built and what screens they are built on"), through the real
# galaxy server (pkit.py). src/persist/1190_basebuild.js.
# A guest owns a Depot with three modules; docked there, Company → Holdings → Status only reports and Company → Holdings → Build & upgrade holds the
# modules and the Station upgrade. The guest upgrades to a Station from that view; the same view then holds the Station's
# buildings, its capital slips and the modules it kept from the Depot, which still work and still level up. A building and a
# module are built from it, on the server, and the Company screen's Holdings shows the same two views.
#   python3 tools/tests/persist_basebuild.py     (build the persistent copy first: python3 tools/build.py --persist)
#   SHOTS=/some/dir SHOT_TAG=before|after also saves screenshots of each view.
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
SHOTS=os.environ.get('SHOTS');TAG=os.environ.get('SHOT_TAG','after')
NEW=TAG!='before'
async def shot(K,name,sel):
  if not SHOTS:return
  os.makedirs(SHOTS,exist_ok=True)
  try:await K.C.locator(sel).screenshot(path=os.path.join(SHOTS,f'{TAG}_{name}.png'))
  except Exception as e:print('shot failed',name,e)
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  K.C.on('response',lambda r:print('  404:',r.url) if r.status==404 else None)
  await K.C.set_viewport_size({'width':1400,'height':900})
  await K.G("(()=>{if(S.player.docked)undock();return 1})()");await K.wait(3000)
  j=await K.G("(()=>{const nb=(NEIGH[S.player.sector]||[]).find(s=>!S.stations[s]&&DEF[s]&&DEF[s].kind!=='brood'&&!(S.sectors[s]&&S.sectors[s].brood)&&depCan(s));if(!nb)return 'none';doJump(nb);return nb})()")
  await K.wait(6000)
  K.check('the guest jumps to a system with no station',j!='none' and await K.Hh("S.pilots.clipid1.sector")==j,j)
  # the guest's Depot there: life support 1, storage 1, defence 1, hangar 1, and a store holding a Station Kit's parts and
  # enough for two buildings and a module
  r=await HJ("""(()=>{const P=S.pilots.clipid1,sid=P.sector;let out={};
    devLedger(()=>{runAs('clipid1',()=>{const R=depMake(P,sid,stationSite(sid),{},{});Object.assign(devOf(R),{life:1,store:1,def:1,hangar:1});applyDev(R);
      inv.addAll(R.stock,{keel:1,frame:4,seal:1,plate:200,coil:40,wire:80,lattice:4,missile:30});out={sid,pid:R.pid,used:devUsed(R)}})});
    const w=WORLDS[sid]||openWorld(sid);inW(w,()=>{if(!W.stationEnt)addStationEnt(S.stations[sid])});return JSON.stringify(out)})()""")
  K.check('the guest owns a Depot with three modules',r.get('pid')=='clipid1' and r.get('used')==3,r)
  sid=r['sid'];await K.wait(3000)
  await K.G("(()=>{const s=document.createElement('style');s.textContent='#pxCele{display:none!important}';document.head.appendChild(s);return 1})()")
  for i in range(3):
    d=await K.dock()
    if d=='station':break
    await K.wait(2000)
  K.check('the guest docks at its Depot on the server',d=='station',d)
  await K.wait(2000)
  async def manage(sub):
    await K.G(f"(()=>{{dockTab='manage';coHSub={json.dumps(sub)};dockErr='';renderDock();return 1}})()");await K.wait(600)
    return json.loads(await K.G("JSON.stringify({strip:[...document.querySelectorAll('#coBody .uxsub .cov')].map(b=>b.textContent),body:$('coBody').textContent})"))
  g=await manage('status');await shot(K,'1_depot_status','#company')
  if NEW:
    K.check('Manage has Status and Build & upgrade views',g['strip'][:2]==['Status','Build & upgrade'],g['strip'])
    K.check('Status only reports: no build buttons',await K.G("!document.querySelector('#coBody [data-co=\"staup\"],#coBody [data-co=\"stabld\"],#coBody [data-co=\"pqdev\"],#coBody [data-co=\"uxdev\"]')"),'')
    K.check('Status points to Build & upgrade',await K.G("!!document.querySelector('#coBody [data-co=\"hsub\"][data-arg=\"modules\"]')"),'')
  g=await manage('modules');await shot(K,'2_depot_build','#company')
  if NEW:
    K.check('a Depot\'s Build view holds its modules and the Station upgrade','Modules' in g['body'] and 'Upgrade to a Station' in g['body'],g['body'][:400])
    K.check('and says what happens to the modules','carry over' in g['body'].lower() or 'come with it' in g['body'].lower(),g['body'][:800])
  # upgrade to a Station from the Build view (the button the guest sees; before this change it sat on Status)
  if not NEW:await manage('status')
  ok=await K.G("(()=>{const b=document.querySelector('#coBody [data-co=\"staup\"]');if(!b||b.disabled)return 'nobutton';b.click();return 'ok'})()")
  K.check('the Upgrade to a Station button is there',ok=='ok',ok)
  await K.wait(3000)
  h=await HJ(f"(()=>{{const R=S.stations[{json.dumps(sid)}];return JSON.stringify({{pst:R.pst,dev:devOf(R),bld:R.bld}})}})()")
  K.check('the server upgrades it to a Station',h['pst']==1,h)
  K.check('the modules carry over',h['dev']['store']==1 and h['dev']['def']==1 and h['dev']['hangar']==1 and h['dev']['life']==1,h)
  await K.wait(1500)
  g=await manage('status');await shot(K,'3_station_status','#company')
  if NEW:
    K.check('the Station\'s Status has no build buttons',await K.G("!document.querySelector('#coBody [data-co=\"stabld\"],#coBody [data-co=\"capbld\"],#coBody [data-co=\"pqdev\"],#coBody [data-co=\"uxdev\"]')"),'')
    K.check('Status lists buildings and the modules it kept','buildings' in g['body'] and 'Modules kept from the Depot' in g['body'],g['body'][:600])
  g=await manage('modules');await shot(K,'4_station_build','#company')
  if NEW:
    b=g['body']
    K.check('the Station\'s Build view: buildings first, then the modules it kept',0<=b.find('Station buildings')<b.find('Modules kept from the Depot'),b[:900])
    K.check('building names don\'t clash with module names','Defence bastion' in b and 'Crew hangar' in b and 'Cargo terminal' in b,b[:1200])
    K.check('a building says it stacks with the module the base already has','stacks with your Defence platform' in b,b[:1500])
    K.check('the building block is not repeated',b.count('Station buildings')==1,b.count('Station buildings'))
  # build the Shipyard from the view, then a module (storage level 2)
  if not NEW:await manage('status')
  ok=await K.G("(()=>{const b=document.querySelector('#coBody [data-co=\"stabld\"][data-arg$=\":yard\"]');if(!b||b.disabled)return 'nobutton';b.click();return 'ok'})()")
  K.check('the Shipyard button is there',ok=='ok',ok);await K.wait(3000)
  h=await HJ(f"(()=>{{const R=S.stations[{json.dumps(sid)}];return JSON.stringify({{bld:R.bld,lvl:staLvl(R)}})}})()")
  K.check('the server builds the Shipyard',h['bld']==['yard'],h)
  await manage('modules')
  ok=await K.G("(()=>{const b=document.querySelector('#coBody [data-co=\"uxdev\"][data-arg$=\":store\"],#coBody [data-co=\"pqdev\"][data-arg$=\":store\"]');if(!b||b.disabled)return 'nobutton';b.click();return 'ok'})()")
  K.check('the Storage facility module can still be built at the Station',ok=='ok',ok);await K.wait(3000)
  h=await HJ(f"(()=>{{const R=S.stations[{json.dumps(sid)}];return JSON.stringify({{dev:devOf(R)}})}})()")
  K.check('the server builds the module at the Station',h['dev']['store']==2,h)
  g=await manage('modules');await shot(K,'5_station_build_after','#company')
  if NEW:K.check('the Shipyard shows as built, with capital ships under it','Capital ships' in g['body'],g['body'][:1500])
  # (Matt, 12 Dec 2026: "for the capital ships I knew what parts need to be made and whats ready"; 1280_capparts.js)
  cp=json.loads(await K.G("JSON.stringify([...document.querySelectorAll('#coBody .bbcap')].map(d=>d.textContent))"))
  K.check('each capital ship has its own parts block',len(cp)==3 and cp[0].startswith('Escort') and cp[2].startswith('Carrier'),[c[:60] for c in cp])
  K.check('a block counts ready parts and lists what each needs, store and hold',all('parts ready' in c and 'Needed' in c and 'Store' in c and 'Hold' in c for c in cp),cp[:1])
  K.check('a missing part says how many and that it is made on the Fabricate tab','Capital Keel' in cp[0] and 'missing' in cp[0] and 'Fabricate tab' in cp[0],cp[0][:600])
  K.check('a part on hand shows ready','ready' in cp[0].replace('parts ready',''),cp[0][:600])
  await K.G("(()=>{const e=document.querySelector('#coBody .bbcap');if(e)e.scrollIntoView({block:'start'});return 1})()");await K.wait(300)
  await shot(K,'8_capital_parts','#company')
  # the Company screen's Holdings: the same views
  await K.G(f"(()=>{{const el=$('company');el.hidden=false;coSec='holdings';coTab='holdings';coUxTab='holdings';coSel='D:'+{json.dumps(sid)};coHSub='modules';renderCompany();return 1}})()");await K.wait(800)
  g=json.loads(await K.G("JSON.stringify({strip:[...document.querySelectorAll('#coBody .uxsub .cov')].map(b=>b.textContent),body:$('coBody').textContent})"))
  await shot(K,'6_company_build','#company')
  if NEW:
    K.check('Company → Holdings has the same views',g['strip'][:2]==['Status','Build & upgrade'],g['strip'])
    K.check('and the same Build view','Station buildings' in g['body'] and 'Modules kept from the Depot' in g['body'],g['body'][:600])
  await K.G("(()=>{coHSub='status';renderCompany();return 1})()");await K.wait(600);await shot(K,'7_company_status','#company')
  await K.G("(()=>{$('company').hidden=true;return 1})()")
  await K.ledger('after building')
pkit_run(body)
