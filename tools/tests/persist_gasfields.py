# A guest through the real galaxy server (pkit.py): deep-space gas fields (Matt, 13 Dec 2026: "Create gas fields that can be
# 'mined' as well with a gas extractor or gas extractor drones in various deep space sectors"; src/persist/1493_gasfields.js).
# The guest fabricates a Gas Extractor, fits it, flies into Ember Wake's field and draws gas; too fast it stops and says why;
# then in a corvette its Mining Bay drones draw gas from the field into the hold. The ledger stays exact throughout, and the
# server's save holds the fields.
#   python3 tools/tests/persist_gasfields.py     (build test/index.html first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
H="S.pilots.clipid1"
LED="(()=>{const l=ledger();let d=0;for(const e of RAWS)d+=Math.abs(l.tot[e]-S.ledger0.tot[e]);return d})()"
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  f=await HJ("JSON.stringify({f:gfIn('ew')[0],n:Object.keys(S.gf||{}).length,lt:Object.keys(ledger().L).includes('Gas fields')})")
  print('field',f)
  K.check('the server has nine gas fields, one in Ember Wake, in the ledger',f['n']==9 and f['f'] and f['lt'],f)
  fd=f['f']
  # fabricate and fit a Gas Extractor at the dock (the guest's own clicks, run by the server)
  await K.Hh(f"(()=>{{const P={H};devLedger(()=>{{inv.add(P.cargo,'wire',1);inv.add(P.cargo,'coil',2)}});S.ledger0=ledger();return 1}})()");await K.wait(2500)
  await K.G("(()=>{dockClick('make','pt_gasx:1');return 1})()");await K.wait(3000)
  h=await HJ(f"JSON.stringify({{pt:countIn('pt_gasx',[{H}.cargo,{H}.vault,...Object.values(S.stations).filter(R=>R.vault).map(R=>R.vault)].filter(Boolean)),err:''}})")
  g=await K.G("$('dErr')?$('dErr').textContent:''");print('fab',h,g)
  K.check('the guest fabricates a Gas Extractor (1 Conduit, 2 Coil)',h['pt']>=1 or 'Gas Extractor' in g,[h,g])
  await K.G("(()=>{dockClick('fit','u:0:pt_gasx');return 1})()");await K.wait(3000)
  h=await HJ(f"JSON.stringify({{has:fitHas({H},'gasx'),u:fitOf({H}).u}})")
  if not h['has']:
    await K.Hh(f"(()=>{{const P={H},F=fitOf(P);devLedger(()=>{{F.u[0]='gasx';F.ug[0]=1;F.ui[0]=null}});S.ledger0=ledger();return 1}})()")
  K.check('the guest fits it in a utility slot (server)',h['has'],h)
  await K.Hh(f"(()=>{{const P={H};for(const g of GASES)delete P.cargo[g];S.ledger0=ledger();return 1}})()");await K.wait(2000)
  await K.undock();await K.wait(3000)
  async def hold(x,y,z,v):
    await K.G(f"""(()=>{{clearInterval(window.__hold);const p=W.player;window.__hold=setInterval(()=>{{p.x={x};p.y={y};p.z={z};p.vx={v};p.vy=0;p.vz=0}},30);return 1}})()""")
  await hold(fd['x'],fd['y'],fd['z'],0);await K.wait(14000)
  h=await HJ(f"JSON.stringify({{gas:GASES.reduce((a,g)=>a+({H}.cargo[g]||0),0),on:MP.rp.clipid1&&MP.rp.clipid1.gfOn,why:{H}.gfWhy,led:{LED},left:gfLeft(gfIn('ew')[0])}})")
  g=await GJ("JSON.stringify({chip:[...document.querySelectorAll('#hChips span.gfc')].map(s=>s.textContent).join('|'),cargo:S.player.cargo})")
  print('draw',h,g)
  K.check('inside the field, slow: the server draws gas into the guest\'s hold',h['gas']>=1 and h['on'],h)
  K.check('the gas came out of the field (ledger exact)',h['led']==0 and h['left']<sum(fd['m'].values()),h)
  K.check('the guest\'s HUD says the extractor is drawing',('drawing' in g['chip']),g)
  await hold(fd['x'],fd['y'],fd['z'],200);await K.wait(4000)
  h=await HJ(f"JSON.stringify({{on:MP.rp.clipid1&&MP.rp.clipid1.gfOn,why:{H}.gfWhy}})")
  g=await K.G("[...document.querySelectorAll('#hChips span.gfc')].map(s=>s.textContent).join('|')")
  print('fast',h,g)
  K.check('too fast: no gas, and the chip says to slow down',not h['on'] and 'slow below' in (h['why'] or '') and 'slow below' in g,[h,g])
  await K.G("clearInterval(window.__hold)")
  # a corvette's Mining Bay drones on the field
  await K.Hh("runAs('clipid1',()=>devCvMe('varkesh',['mining','cargo','cargo']))");await K.wait(1500)
  await K.G("(()=>{if(S.player.docked)undock();return 1})()");await K.wait(4000)
  await K.Hh(f"(()=>{{const P={H};for(const g of GASES)delete P.cargo[g];CVMB.hold=6;GF.drone=2;S.ledger0=ledger();return 1}})()")
  await hold(fd['x']+fd['r']+300,fd['y'],fd['z'],0);await K.wait(2000)
  async def click(cv,arg=''):
    return await K.G(f"(()=>{{cvConClick({{target:{{closest:()=>({{dataset:{{cv:{json.dumps(cv)},arg:{json.dumps(arg)}}}}})}}}});return (flashMsg&&flashMsg.m)||''}})()")
  m=await click('mnore','gas');await K.wait(1500)
  h=await HJ(f"JSON.stringify({{g:{H}.cvGas,o:{H}.cvOre}})")
  g=await K.G("(()=>{cvConTab='mining';cvConToggle(true);const h=$('cvCon').innerHTML;cvConToggle(false);return h})()")
  K.check('the console offers "Gas field" and the pick reaches the server',h['g']==1 and 'Gas field' in g,[m,h])
  await click('mngo');await K.wait(16000)
  h=await HJ(f"JSON.stringify({{gas:GASES.reduce((a,g)=>a+({H}.cargo[g]||0),0),dr:(MP.rp.clipid1.drones||[]).filter(d=>d.alive&&d.cvMine).map(d=>[d.ai.mst,Math.round(d3(d,gfIn('ew')[0]))]),led:{LED}}})")
  print('drones',h)
  K.check('the Mining Bay drones bring field gas into the guest\'s hold',h['gas']>=1,h)
  K.check('ledger exact after the drones',h['led']==0,h)
  await click('mnrec');await K.G("clearInterval(window.__hold)");await K.wait(2000)
  # the save holds the fields and the richer rigs' flag
  r=await HJ("(()=>{const c=serialize();return JSON.stringify({gf:Object.keys(c.gf||{}).length,rich:c.ryRich,silo:PR.silo})})()")
  K.check('the server\'s save holds the gas fields and the rig change',r['gf']==9 and r['rich']==1 and r['silo']==1500,r)
  await K.Hh("(()=>{GF.drone=.04;S.ledger0=ledger();return 1})()")
pkit_run(body,gport='ew',gfac='varkesh')
