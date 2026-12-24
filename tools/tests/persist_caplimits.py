# Your faction's capital limits on the build screen (Matt, 14 Dec 2026: "Display somewhere in the build capitals screen what your
# limits are as a faction. So players understand why they can't build more."), through the real galaxy server (pkit.py).
# src/persist/1547_caplimits.js.
#  1. A guest's level 5 Station with a yard, not declared: the yard's capital section shows the limits table, marked Locked.
#  2. Declared: Build & upgrade -> Capital ships opens with the limits table; every class has room.
#  3. Another company's three escorts (side 'player', 1343) no longer fill the guest's escort limit.
#  4. The guest's own three escorts: Escort reads "Limit reached: 3 of 3", its Lay down button gives way to the reason, and the
#     server refuses an escort with the limit. A destroyer in the guest's slip: Destroyer reads one in the slip.
#   python3 tools/tests/persist_caplimits.py     (build the persistent copy first: python3 tools/build.py --persist)
#   SHOTS=/some/dir also saves screenshots.
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
SHOTS=os.environ.get('SHOTS')
async def shot(K,name,sel):
  if not SHOTS:return
  await K.G("(()=>{const e=document.querySelector('.clh');if(e)e.scrollIntoView({block:'start'});return 1})()");await K.wait(300)
  os.makedirs(SHOTS,exist_ok=True)
  try:await K.C.locator(sel).screenshot(path=os.path.join(SHOTS,f'{name}.png'))
  except Exception as e:print('shot failed',name,e)
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  K.C.on('response',lambda r:print('  404:',r.url) if r.status==404 else None)
  await K.C.set_viewport_size({'width':1400,'height':900})
  await K.G("(()=>{if(S.player.docked)undock();return 1})()");await K.wait(3000)
  j=await K.G("(()=>{const nb=(NEIGH[S.player.sector]||[]).find(s=>!S.stations[s]&&DEF[s]&&DEF[s].kind!=='brood'&&!(S.sectors[s]&&S.sectors[s].brood)&&depCan(s));if(!nb)return 'none';doJump(nb);return nb})()")
  await K.wait(6000)
  K.check('the guest jumps to a system with no station',j!='none',j)
  r=await HJ("""(()=>{const P=S.pilots.clipid1,sid=P.sector;let out={};
    devLedger(()=>{runAs('clipid1',()=>{if(!coReady(P))coDefault(P);const R=depMake(P,sid,stationSite(sid),{},{});R.pst=1;R.bld=['yard','storage','defence','hangar','market'];out={sid}})});
    const w=WORLDS[sid]||openWorld(sid);inW(w,()=>{if(!W.stationEnt)addStationEnt(S.stations[sid])});return JSON.stringify(out)})()""")
  sid=r['sid'];await K.wait(2500)
  await K.G("(()=>{const s=document.createElement('style');s.textContent='#pxCele{display:none!important}';document.head.appendChild(s);return 1})()")
  for i in range(3):
    d=await K.dock()
    if d=='station':break
    await K.wait(2000)
  K.check('the guest docks at its Station',d=='station',d)
  async def manage(sub='modules'):
    await K.G(f"(()=>{{dockTab='manage';coHSub={json.dumps(sub)};dockErr='';renderDock();return 1}})()");await K.wait(700)
    return json.loads(await K.G("JSON.stringify({body:$('coBody').textContent,rows:[...document.querySelectorAll('#coBody .cltbl tbody tr')].map(r=>r.textContent),btn:[...document.querySelectorAll('#coBody [data-co=\"capbld\"]')].map(b=>b.dataset.arg)})"))
  g=await manage()
  K.check('1. not declared: the limits table shows, marked Locked','Capital limits' in g['body'] and 'Locked' in g['body'] and len(g['rows'])==3,g['rows'])
  await shot(K,'1_locked','#company')
  await HJ("(()=>{S.pilots.clipid1.decl={name:'Test Free Company',T:S.T};return '1'})()");await K.wait(2500)
  await K.G("(()=>{coBSub='caps';return 1})()")
  g=await manage()
  K.check('2. declared: Capital ships opens with the limits, every class has room',len(g['rows'])==3 and all('room for' in x for x in g['rows']),g['rows'])
  K.check('the table sits above the upgrades',g['body'].find('Capital limits')<g['body'].find('Capital upgrades'),'')
  # 3. another company's escorts don't count
  o=await HJ("""(()=>{for(let i=0;i<3;i++){devFrigFor('clipid1',true);const t=S.frigates.filter(t=>t.owner==='clipid1').pop();t.owner='otherco';t.side='player'}
    const P=S.pilots.clipid1;let m;runAs('clipid1',()=>{m=clWhy(P,'esc',S.stations[P.sector])});return JSON.stringify({m,n:S.frigates.filter(t=>t.owner==='otherco').length})})()""")
  K.check('3. another company\'s three escorts leave the guest room',o['n']==3 and o['m']=='',o)
  # 4. the guest's own three escorts, and a destroyer in the slip
  f=await HJ("""(()=>{for(let i=0;i<3;i++)devFrigFor('clipid1',true);const P=S.pilots.clipid1,R=S.stations[P.sector];
    S.events.push({id:S.nextId++,type:'dstbuild',t0:S.T,yard:yardKeyOf(R),att:yardKeyOf(R),sector:R.sid,force:{},until:S.T+600,stage:'building'});
    let m;runAs('clipid1',()=>{m=capBuild(P,R,'esc')});return JSON.stringify({m,mine:S.frigates.filter(t=>t.owner==='clipid1').length})})()""")
  K.check('4. the server refuses a 4th escort with the limit','limit' in f['m'] and '3 of 3' in f['m'],f)
  await K.wait(3000)
  g=await manage()
  esc=[x for x in g['rows'] if x.startswith('Escort')];dst=[x for x in g['rows'] if x.startswith('Destroyer')]
  K.check('the guest sees Escort: Limit reached 3 of 3',esc and 'Limit reached: 3 of 3 Escorts' in esc[0],g['rows'])
  K.check('Destroyer: one in the slip',dst and 'in the slip' in dst[0],g['rows'])
  K.check('the Escort Lay down button gives way to the reason',f'{sid}:esc' not in g['btn'] and f'{sid}:car' in g['btn'],g['btn'])
  await shot(K,'2_limits','#company')
  # the Company screen draws the same
  await K.G(f"(()=>{{const el=$('company');el.hidden=false;coSec='holdings';coTab='holdings';coUxTab='holdings';coSel='D:'+{json.dumps(sid)};coHSub='modules';coBSub='caps';renderCompany();return 1}})()");await K.wait(800)
  b=await K.G("$('coBody').textContent")
  K.check('Company -> Holdings -> Build & upgrade -> Capital ships shows the limits','Capital limits' in b and 'Limit reached' in b,b[:300])
  await shot(K,'3_company','#company')
  await K.ledger('after')
pkit_run(body)
