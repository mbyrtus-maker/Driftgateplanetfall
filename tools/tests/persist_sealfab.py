# Pilots fabricate Compact Seals at Freeport stations (Matt, 30 Dec 2026; src/persist/2147_sealfab.js), a guest through the real
# galaxy server: at a Freeport the Seal is an ordinary recipe row and the server makes it from the guest's own goods for the 6%
# labour fee, off nobody's shelf; at a power's station the row is locked and the server refuses; Matrices are refused everywhere.
#   python3 tools/tests/persist_sealfab.py     (build the persistent copy first; DG_OUT=<folder> keeps a screenshot)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT')
ROW="""(()=>{dockClick('tab','fab');dockClick('fabk','comp');const L=[...$('dBody').querySelectorAll('table.t tbody tr')].filter(t=>/Compact Seal/.test((t.querySelector('.iname')||t).textContent));
  return JSON.stringify(L.map(t=>({txt:t.children[1].textContent,make:!!t.querySelector('button[data-act="make"]'),dis:[...t.querySelectorAll('button')].every(b=>b.disabled)})))})()"""
ST="""(()=>{const P=S.pilots.clipid1,g=k=>(P.cargo[k]||0)+(P.vault[k]||0),R=S.stations[P.sector];return JSON.stringify({at:P.sector,free:isFreeF(R),docked:P.docked,seal:g('seal'),plate:g('plate'),coil:g('coil'),xc:g('xc'),matrix:g('matrix'),wire:g('wire'),cr:P.credits,shelf:storeOf(R).seal||0,craft:CRAFTABLE.includes('seal')})})()"""
async def body(K):
  async def GJ(js):return json.loads(await K.G(js))
  async def HJ(js):return json.loads(await K.Hh(js))
  tot=lambda:HJ("JSON.stringify(ledger().tot)")
  give="(()=>{neutralIndustry=function(){};devLedger(()=>{const v=S.pilots.clipid1.vault;for(const k of['plate','coil','xc','seal','matrix','wire'])v[k]=0;Object.assign(v,{plate:14,coil:7,xc:6,wire:9})});S.pilots.clipid1.credits=20000;return 1})()"
  # a power's station first (the guest starts docked at one, or flies to it)
  at=await HJ(ST);print(at,flush=True)
  async def power():
    await K.Hh(give);await K.wait(2500);a=await HJ(ST);r=await GJ(ROW)
    K.check('away from a Freeport: one locked row that says where',len(r)==1 and r[0]['dis'] and not r[0]['make'] and 'Freeport station' in r[0]['txt'],r)
    e=await K.act('make','seal:1',2500);b=await HJ(ST)
    K.check('and the server refuses to make one',b['seal']==0 and b['plate']==a['plate'] and 'Freeport' in (e or ''),[e,b])
  async def free():
    await K.Hh(give);await K.wait(2500);a=await HJ(ST);l0=await tot();r=await GJ(ROW)
    K.check('at a Freeport: one ordinary recipe row',len(r)==1 and r[0]['make'] and not r[0]['dis'] and 'Alloy Plate' in r[0]['txt'],r)
    w=await GJ("(()=>{const w=$('dBody').querySelector('table.t').parentNode;return JSON.stringify([w.clientWidth,w.scrollWidth])})()")
    K.check('the list fits the panel, so its Make buttons show',w[1]<=w[0]+1,w)
    if OUT:
      await K.G("(()=>{const t=[...$('dBody').querySelectorAll('tr')].find(t=>/Compact Seal/.test(t.textContent));t.scrollIntoView({block:'center'});return 1})()")
      await (await K.C.query_selector('#dock')).screenshot(path=os.path.join(OUT,'fab_seal.png'))
    e=await K.act('make','seal:2',2500);b=await HJ(ST);fee=await K.Hh("Math.ceil(baseValue('seal')*.06)")
    K.check('the server makes two from the pilot\'s own goods',b['seal']==2 and (b['plate'],b['coil'],b['xc'])==(6,3,2),[e,b])
    K.check('for the labour fee, and nothing off the shelf',a['cr']-b['cr']==2*fee and b['shelf']==a['shelf'],[a['cr'],b['cr'],fee,a['shelf'],b['shelf']])
    e=await K.act('make','seal:max',2500);b=await HJ(ST);K.check('Make max stops when the goods run out',b['seal']==3 and b['plate']==2,[e,b])
    e=await K.act('make','matrix:1',2500);b=await HJ(ST);K.check('Calibration Matrices are still the Compact\'s',b['matrix']==0 and b['wire']==9 and 'Freeport Compact' in (e or ''),[e,b])
    l1=await tot();K.check('ledger exact',l0==l1,[l0,l1])
    K.check('the recipe list is left as it was',not b['craft'] and not await K.G("CRAFTABLE.includes('seal')"))
  await (free if at['free'] else power)()
  want='isFreeF(S.stations[id])' if not at['free'] else "S.stations[id].owner==='halcyon'"
  sid=await K.Hh("(()=>Object.keys(S.stations).filter(id=>%s&&id!=='%s').sort((a,b)=>HOP['%s'][a]-HOP['%s'][b])[0])()"%(want,at['at'],at['at'],at['at']))
  await K.undock();K.check('flew to '+sid,await K.goto(sid));await K.wait(2000)
  K.check('docked there',await K.dock()=='station');await K.wait(2500)
  await (power if at['free'] else free)()
pkit_run(body)
