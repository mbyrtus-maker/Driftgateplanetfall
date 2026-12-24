# Capital upgrades in Build & upgrade, with a queue (Matt, 13 Dec 2026: "This should be in the company overview and only once
# you've declared, and it should be in the build & upgrades section. Also needs a Queue." / "add two subtabs"), through the real
# galaxy server (pkit.py). src/persist/1529_capupq.js.
#  1. A guest's Station, not yet declared: Build & upgrade is one view (no sub-tabs, no capital upgrades).
#  2. Declared, with two escorts (one at the Station, one elsewhere): Base & colonies and Capital ships sub-tabs; the dock
#     Overview no longer carries Fit buttons.
#  3. Fit Jump drive tuning at once from the store; Queue a Flak battery it can't pay for; it is fitted when the store fills.
#  4. Queue a Shield recharger for the escort elsewhere: it waits, then is fitted when the ship comes to the Station; a capacitor
#     for the same ship is refused (one shield upgrade per ship). Cancel drops a queued upgrade. Ledger exact.
#   python3 tools/tests/persist_capupq.py     (build the persistent copy first: python3 tools/build.py --persist)
#   SHOTS=/some/dir also saves screenshots.
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
SHOTS=os.environ.get('SHOTS')
async def shot(K,name,sel):
  if not SHOTS:return
  await K.G("(()=>{const e=document.querySelector('.cuqh');if(e)e.scrollIntoView({block:'start'});return 1})()");await K.wait(300)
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
    devLedger(()=>{runAs('clipid1',()=>{if(!coReady(P))coDefault(P);const R=depMake(P,sid,stationSite(sid),{},{});R.pst=1;R.bld=['yard'];
      inv.addAll(R.stock,{hy:100,coil:40,plate:60});out={sid}})});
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
    return json.loads(await K.G("JSON.stringify({strip:[...document.querySelectorAll('#coBody .uxsub .cov')].map(b=>b.textContent),body:$('coBody').textContent})"))
  g=await manage()
  K.check('1. not declared: no Capital ships sub-tab','Capital ships' not in g['strip'] and 'Capital upgrades' not in g['body'],g['strip'])
  # 2. declare (directly) and give the guest two escorts
  f=await HJ(f"""(()=>{{const P=S.pilots.clipid1;P.decl={{name:'Test Free Company',T:S.T}};const ids=[];
    for(let i=0;i<2;i++){{devFrigFor('clipid1',true);const t=S.frigates.filter(t=>t.owner==='clipid1').pop();ids.push(t.id)}}
    const a=S.frigates.find(t=>t.id===ids[0]),b=S.frigates.find(t=>t.id===ids[1]);a.sector={json.dumps(sid)};
    b.sector=Object.keys(DEF).find(s=>s!=={json.dumps(sid)}&&!S.stations[s]);return JSON.stringify({{a:a.id,b:b.id,cls:a.cls,bs:b.sector}})}})()""")
  print('ships',f);a,b=f['a'],f['b']
  await K.wait(2500)
  g=await manage()
  K.check('2. declared: Base & colonies and Capital ships sub-tabs',g['strip'][-2:]==['Base & colonies','Capital ships'],g['strip'])
  K.check('the base view keeps the buildings, without the capital builds','Station buildings' in g['body'] and 'Capital upgrades' not in g['body'],g['body'][:500])
  await K.G("(()=>{const b=[...document.querySelectorAll('#coBody [data-co=\"bbsub\"]')].find(b=>b.dataset.arg==='caps');b.click();return 1})()");await K.wait(800)
  g=json.loads(await K.G("JSON.stringify({body:$('coBody').textContent})"))
  K.check('Capital ships: the yard\'s builds and the upgrades with both escorts','Capital upgrades' in g['body'] and 'Escort' in g['body'] and g['body'].count('Fit Jump drive tuning')+g['body'].count('Queue Jump drive tuning')==2,g['body'][-1500:])
  await shot(K,'capups_tab','#company')
  await K.G("(()=>{dockTab='overview';renderDock();return 1})()");await K.wait(600)
  K.check('the dock Overview no longer has Fit buttons',await K.G("!document.querySelector('#dBody [data-act=\"capup\"]')"),'')
  # 3. Fit jump now (the store holds it), queue flak (short of gas and plate)
  await manage()
  ok=await K.G(f"(()=>{{const b=document.querySelector('#coBody [data-co=\"cupq\"][data-arg=\"fit:{a}:jump\"]');if(!b)return 'nobutton';b.click();return 'ok'}})()")
  K.check('Fit Jump drive tuning is offered for the escort here',ok=='ok',ok);await K.wait(2500)
  h=await HJ(f"(()=>{{const t=S.frigates.find(t=>t.id==={a});return JSON.stringify({{up:t.up||null}})}})()")
  K.check('3. the server fits it from the store',h['up'] and h['up'].get('jump')==1,h)
  await HJ(f"(()=>{{const R=S.stations[{json.dumps(sid)}];devLedger(()=>{{R.stock.plate=0;R.stock.coil=0}});return '1'}})()")
  await manage()
  ok=await K.G(f"(()=>{{const b=document.querySelector('#coBody [data-co=\"cupq\"][data-arg=\"add:{a}:flak\"]');if(!b)return 'nobutton';b.click();return 'ok'}})()")
  K.check('a Queue button for the flak battery it can\'t pay for',ok=='ok',ok);await K.wait(2500)
  q=await HJ("(()=>{const P=S.pilots.clipid1;S.cuqT=null;cuqTick();return JSON.stringify((P.cuq||[]).map(x=>[x.k,x.st]))})()")
  K.check('it is queued and says what it is short of',len(q)==1 and q[0][0]=='flak' and 'short of' in (q[0][1] or ''),q)
  await K.wait(2000);await manage()
  g=json.loads(await K.G("JSON.stringify({body:$('coBody').textContent})"))
  K.check('guest: the queue shows the item and Cancel','Upgrade queue · 1' in g['body'] and 'short of' in g['body'],g['body'][-600:])
  await shot(K,'capups_queue','#company')
  q=await HJ(f"""(()=>{{const P=S.pilots.clipid1,R=S.stations[{json.dumps(sid)}],dummy=0;devLedger(()=>inv.addAll(R.stock,{{plate:150,coil:60,hy:40}}));
    S.cuqT=null;cuqTick();const t=S.frigates.find(t=>t.id==={a});return JSON.stringify({{q:(P.cuq||[]).length,up:t.up}})}})()""")
  K.check('with the materials in the store, the queue fits the flak battery',q['q']==0 and q['up'].get('flak')==1,q)
  # 4. the escort elsewhere: queue a recharger, a capacitor is refused, then it comes home
  r1=await HJ(f"(()=>{{const P=S.pilots.clipid1;let m1,m2;runAs('clipid1',()=>{{m1=cuqAct(P,'add:{b}:shr');m2=cuqAct(P,'add:{b}:shc')}});S.cuqT=null;cuqTick();return JSON.stringify({{m1,m2,st:(P.cuq||[])[0]&&P.cuq[0].st}})}})()")
  K.check('4. a recharger queued for the escort away; it waits for the ship',r1['m1'].startswith('✓') and 'waiting for' in (r1['st'] or ''),r1)
  K.check('a capacitor for the same ship is refused','one shield upgrade' in r1['m2'],r1)
  r2=await HJ(f"""(()=>{{const P=S.pilots.clipid1,R=S.stations[{json.dumps(sid)}],dummy=0;devLedger(()=>inv.addAll(R.stock,{{nt:80,wire:40,coil:20}}));
    const t=S.frigates.find(t=>t.id==={b});t.sector={json.dumps(sid)};S.cuqT=null;cuqTick();return JSON.stringify({{q:(P.cuq||[]).length,up:t.up||null,st:(P.cuq||[])[0]&&P.cuq[0].st}})}})()""")
  K.check('the ship at the Station: the recharger is fitted',r2['q']==0 and r2['up'] and r2['up'].get('shr')==1,r2)
  # cancel
  c=await HJ(f"(()=>{{const P=S.pilots.clipid1;let m;runAs('clipid1',()=>{{cuqAct(P,'add:{b}:flak');m=cuqAct(P,'cancel:'+P.cuq[0].id)}});return JSON.stringify({{m,q:(P.cuq||[]).length}})}})()")
  K.check('Cancel drops a queued upgrade',c['q']==0 and c['m'].startswith('✓'),c)
  # the Company screen's Holdings shows the same (after the guest's capital list has synced)
  await K.wait(3000)
  await K.G(f"(()=>{{const el=$('company');el.hidden=false;coSec='holdings';coTab='holdings';coUxTab='holdings';coSel='D:'+{json.dumps(sid)};coHSub='modules';coBSub='caps';renderCompany();return 1}})()");await K.wait(800)
  g=json.loads(await K.G("JSON.stringify({body:$('coBody').textContent})"))
  K.check('Company → Holdings → Build & upgrade → Capital ships','Capital upgrades' in g['body'] and '✓ Flak battery' in g['body'],g['body'][-800:])
  await shot(K,'capups_company','#company')
  await K.ledger('after the upgrades')
pkit_run(body)
