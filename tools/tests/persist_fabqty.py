# A guest through the real galaxy server (pkit.py): the Fabricate screen holds still while you click or type, and each recipe
# row takes an amount to make (src/persist/1178_fabqty.js; Matt, 12 Dec 2026).
#   python3 tools/tests/persist_fabqty.py     (build test/index.html first; SHOT=1 saves /tmp/fabqty.png)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
HAVE="(()=>{let n;runAs('clipid1',()=>{const P=S.player,c=dockCtx();n=[countIn('plate',[P.cargo,c.storage]),countIn('fe',[P.cargo,c.storage]),P.docked]});return JSON.stringify(n)})()"
async def body(K):
  # the server gives the guest 20 Ferrite (3 make an Alloy Plate)
  await K.Hh("(()=>{const P=S.pilots['clipid1'];devLedger(()=>{inv.add(P.cargo,'fe',20)});return 1})()")
  h0=json.loads(await K.Hh(HAVE))
  await K.wait(2500)
  await K.G("(()=>{dockClick('tab','fab');dockClick('fabk','comp');return 1})()")
  r=json.loads(await K.G("(()=>{const i=$('dBody').querySelector('input.fabq[data-k=\"plate\"]');return JSON.stringify(i?{max:i.max,v:i.value,b:i.nextElementSibling.textContent,arg:i.nextElementSibling.dataset.arg}:null)})()"))
  K.check('the Alloy Plate row has an amount box, up to what the Ferrite allows',r and r['max']==str((h0[1])//3) and r['b']=='Make 1',[r,h0])
  # the screen holds still: background redraws (the 2 s tick, a pilot record from the server) show nothing new, so are skipped
  r=await K.G("(()=>{$('dBody').firstElementChild.__fq=1;renderDock();renderDock();W.dockR=0;return $('dBody').firstElementChild.__fq===1})()")
  await K.wait(4500)
  r2=await K.G("$('dBody').firstElementChild.__fq===1")
  K.check('redraws that show nothing new leave the screen alone',r and r2,[r,r2])
  # a press holds off a redraw until it is released
  r=json.loads(await K.G("(()=>{const B=$('dBody');B.firstElementChild.__fq=1;const b=B.querySelector('button[data-act=\"make\"]');b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));dockErr='changed';renderDock();const held=B.firstElementChild.__fq===1;dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));return JSON.stringify({held})})()"))
  await K.wait(200)
  r2=await K.G("$('dBody').firstElementChild.__fq!==1&&$('dErr').textContent==='changed'")
  K.check('a press holds a redraw, which comes once released',r['held'] and r2,[r,r2])
  # typing: digits go into the box, not to the dock's tab keys, and a redraw waits until you leave it
  await K.C.click('input.fabq[data-k="plate"]');await K.C.keyboard.press('Control+A');await K.C.keyboard.type('4')
  r=json.loads(await K.G("(()=>{$('dBody').firstElementChild.__fq=1;dockErr='typing';renderDock();const i=$('dBody').querySelector('input.fabq[data-k=\"plate\"]');return JSON.stringify({tab:dockTab,still:$('dBody').firstElementChild.__fq===1,v:i.value,b:i.nextElementSibling.textContent,focus:document.activeElement===i})})()"))
  K.check('typing 4 sets Make 4, keeps the tab, and holds redraws',r['tab']=='fab' and r['still'] and r['v']=='4' and r['b']=='Make 4' and r['focus'],r)
  if os.environ.get('SHOT'):await K.C.screenshot(path='/tmp/fabqty.png')
  # a real click on Make 4: the server makes 4 for the guest
  await K.C.click('input.fabq[data-k="plate"] + button')
  for i in range(30):
    await K.wait(500)
    h1=json.loads(await K.Hh(HAVE))
    if h1[0]!=h0[0]:break
  K.check('the server made 4 Alloy Plates from 12 Ferrite',h1[0]-h0[0]==4 and h0[1]-h1[1]==12,[h0,h1])
  await K.wait(1500)
  r=json.loads(await K.G("(()=>{const i=$('dBody').querySelector('input.fabq[data-k=\"plate\"]');return JSON.stringify({err:$('dErr').textContent,v:i&&i.value,max:i&&i.max})})()"))
  K.check('the guest sees the result and the amount box remembers 4 (now capped by what is left)','Fabricated 4 Alloy Plate' in r['err'] and r['max']==str(h1[1]//3),r)
  # asking for more than the materials allow makes what it can and says so
  n=h1[1]//3
  r=json.loads(await K.Hh("(()=>{let e;runAs('clipid1',()=>{dockErr='';dockAction('make','plate:%d');e=dockErr});return JSON.stringify(e)})()"%(n+5)))
  h2=json.loads(await K.Hh(HAVE))
  K.check('more than you can make: makes what it can and says it stopped short',h2[0]-h1[0]==n and 'Stopped short' in r,[r,h1,h2])
pkit_run(body)
