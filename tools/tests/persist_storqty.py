# A guest through the real galaxy server (pkit.py): the Storage tab takes an amount to store or load, beside Store all and
# Load all (src/persist/1319_storqty.js; Matt, 12 Dec 2026: "storage needs the number change as well").
#   python3 tools/tests/persist_storqty.py     (build test/index.html first; DG_OUT=<dir> saves a screenshot)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT')
HAVE="(()=>{let n;runAs('clipid1',()=>{const P=S.player,c=dockCtx();n=[P.cargo.fe||0,c.storage.fe||0]});return JSON.stringify(n)})()"
async def body(K):
  await K.Hh("(()=>{const P=S.pilots['clipid1'];devLedger(()=>{inv.add(P.cargo,'fe',10)});return 1})()")
  h0=json.loads(await K.Hh(HAVE));await K.wait(2500)
  await K.G("(()=>{dockClick('tab','storage');return 1})()");await K.wait(800)
  r=json.loads(await K.G("(()=>{const i=$('dBody').querySelector('input.fabq[data-sk=\"fe:in\"]');return JSON.stringify(i?{max:i.max,b:i.nextElementSibling.textContent,all:[...$('dBody').querySelectorAll('button[data-act=\"mv\"]')].map(b=>b.textContent).filter(t=>/all/.test(t))}:null)})()"))
  K.check('the Ferrite row has a Store amount box up to what the hold carries, with Store all and Load all kept',bool(r) and r['max']==str(h0[0]) and r['b']=='Store 1' and 'Store all' in r['all'] and 'Load all' in r['all'],[r,h0])
  await K.C.click('input.fabq[data-sk="fe:in"]');await K.C.keyboard.press('Control+A');await K.C.keyboard.type('4')
  b=await K.G("$('dBody').querySelector('input.fabq[data-sk=\"fe:in\"]').nextElementSibling.textContent")
  K.check('typing 4 sets Store 4',b=='Store 4',b)
  if OUT:
    try:
      el=await K.C.query_selector('#dock');await el.screenshot(path=os.path.join(OUT,'storage_qty.png'),timeout=60000)
    except Exception as e:print('  (no screenshot)',e)
  await K.C.click('input.fabq[data-sk="fe:in"] + button')
  for i in range(30):
    await K.wait(500);h1=json.loads(await K.Hh(HAVE))
    if h1!=h0:break
  K.check('the server stored exactly 4 Ferrite',h1[0]==h0[0]-4 and h1[1]==h0[1]+4,[h0,h1])
  await K.wait(2500)
  await K.C.click('input.fabq[data-sk="fe:out"]');await K.C.keyboard.press('Control+A');await K.C.keyboard.type('3');await K.C.keyboard.press('Enter')
  for i in range(30):
    await K.wait(500);h2=json.loads(await K.Hh(HAVE))
    if h2!=h1:break
  K.check('Load 3 (Enter in the box) brings exactly 3 back to the hold',h2[0]==h1[0]+3 and h2[1]==h1[1]-3,[h1,h2])
  r=await K.Hh("(()=>{let r;runAs('clipid1',()=>{dockAction('mv','fe:in:99');r=[S.player.cargo.fe||0,dockCtx().storage.fe||0]});return JSON.stringify(r)})()")
  K.check('asking for more than the hold carries stores all of it',json.loads(r)==[0,h0[1]+10] if h0[1]==0 else json.loads(r)[0]==0,r)
  await K.ledger('after storage')
pkit_run(body)
