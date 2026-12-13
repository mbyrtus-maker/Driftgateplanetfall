# A guest through the real galaxy server (pkit.py): menus keep what you type and pick until you press a button, and clicks land
# the first time (Matt, 13 Dec 2026). src/persist/1505_formkeep.js.
#   python3 tools/tests/persist_formkeep.py     (build the persistent copy first; FK_SHOTS=dir saves screenshots)
import json,os,sys,random
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
SHOTS=os.environ.get('FK_SHOTS','')
async def body(K):
  pg=K.C
  pg.on('response',lambda r:print('404',r.url) if r.status==404 else None)
  async def shot(name):
    if SHOTS:
      os.makedirs(SHOTS,exist_ok=True);await pg.screenshot(path=os.path.join(SHOTS,name+'.png'))
  async def box(js):
    return json.loads(await K.G("(()=>{const e=%s;if(!e)return'null';e.scrollIntoView({block:'center'});const b=e.getBoundingClientRect();return JSON.stringify([b.x+b.width/2,b.y+b.height/2])})()"%js))
  async def press(x,y,hold):
    await pg.mouse.move(x,y);await pg.mouse.down();await K.wait(hold);await pg.mouse.up();await K.wait(300)
  # the guest's company and a depot of its own, so the overseer's form shows on the Allegiance tab
  await K.Hh("""(()=>{const P=S.pilots.clipid1;devLedger(()=>runAs('clipid1',()=>{if(!coReady(P))coDefault(P);const sid=NEIGH[P.sector].find(n=>!S.stations[n]&&!DEF[n].home)||NEIGH[P.sector][0];if(!myDepots(P).length)depMake(P,sid,{x:0,y:0,z:0},{},{})}));return 1})()""")
  await K.wait(4000)
  await K.G("(()=>{dockTab='allegiance';renderDock();return 1})()");await K.wait(1500)
  K.check('the overseer form shows on the guest',await K.G("!!document.getElementById('ovT')"))
  cur=await K.G("document.getElementById('ovT').value")
  opts=json.loads(await K.G("JSON.stringify([...document.getElementById('ovT').options].map(o=>o.value))"))
  pickT=[o for o in opts if o!=cur][0]
  # count the dock's rebuilds from here
  await K.G("(()=>{window.__rb=0;new MutationObserver(()=>{window.__rb++}).observe(document.getElementById('dBody'),{childList:true});return 1})()")
  await pg.select_option('#ovT',pickT)
  p=await box("document.getElementById('ovName')");await pg.mouse.click(*p);await pg.keyboard.press('Control+A');await pg.keyboard.type('Ab')
  # a rebuild while typing: the box keeps the focus and the caret
  await K.G("(()=>{renderDock();return 1})()")
  await pg.keyboard.type('cd')
  K.check('typing through a rebuild keeps the focus and every letter',await K.G("document.activeElement&&document.activeElement.id==='ovName'&&document.getElementById('ovName').value==='Abcd'"),await K.G("document.getElementById('ovName').value"))
  # click away, then let the dock rebuild several times (its 2 s timer and the server's pilot records)
  p=await box("document.getElementById('dErr')||document.getElementById('dTitle')");await pg.mouse.click(5,5)
  await K.wait(6500)
  rb=await K.G("window.__rb")
  v=json.loads(await K.G("JSON.stringify([document.getElementById('ovT').value,document.getElementById('ovName').value])"))
  K.check('the dock rebuilt meanwhile',rb>=2,rb)
  K.check('the picked trait and typed name are still there after the rebuilds',v==[pickT,'Abcd'],[v,pickT])
  srv0=await K.Hh("JSON.stringify((S.pilots.clipid1.ovs||{}).trait||null)")
  K.check('nothing is saved before the button is pressed',json.loads(srv0)!=pickT,srv0)
  await shot('1_form_kept')
  # the button saves it on the server; the form keeps the pick and then shows it from the saved record
  p=await box("document.querySelector('[data-ov=set]')");await press(*p,150)
  await K.wait(4000)
  hs=json.loads(await K.Hh("JSON.stringify(S.pilots.clipid1.ovs||{})"))
  K.check('Update saves the pick and the name on the server',hs.get('trait')==pickT and hs.get('name')=='Abcd',hs)
  await K.wait(3000)
  v=json.loads(await K.G("JSON.stringify([document.getElementById('ovT').value,document.getElementById('ovName').value,document.querySelector('#ovT option[selected]')&&document.querySelector('#ovT option[selected]').value])"))
  K.check('the form shows the saved values',v[0]==pickT and v[1]=='Abcd' and v[2]==pickT,v)
  K.check('no edits left held once saved',await K.G("FK.e.size")==0,await K.G("JSON.stringify([...FK.e.keys()])"))
  await shot('2_saved')
  # dock tabs: a long press across the 2 s rebuild still lands
  tabs=['market','jobs','upg','allegiance','pilot','home','news','market']
  okn=0
  for t in tabs:
    p=await box("[...document.querySelectorAll('#dTabs button')].find(b=>b.dataset.arg===%s&&b.offsetParent)"%json.dumps(t))
    if not p:continue
    await K.wait(random.randint(0,1500));await press(*p,900)
    okn+=await K.G("dockTab")==t
  K.check('every dock tab click landed (held 0.9 s)',okn==len(tabs),okn)
  # the map: system clicks, and the side panel's buttons, first time
  await K.G("(()=>{document.getElementById('dock').hidden=true;toggleMap();return 1})()");await K.wait(1500)
  sids=json.loads(await K.G("JSON.stringify(SECTOR_DEFS.map(d=>d.id))"))
  okn=0;N=10
  for i in range(N):
    sid=sids[(i*5+1)%len(sids)]
    await K.G("(()=>{mapSel=%s;mapZoom=null;drawMap();renderMapSide();return 1})()"%json.dumps(sid))
    p=await box("document.querySelector('#mapSide [data-sx=zoom]')")
    if not p:break
    await K.wait(random.randint(0,700));await press(*p,random.choice([120,400,700]))
    okn+=await K.G("String(mapZoom)")==sid
  K.check('the map side panel\'s button lands on the first click every time',okn==N,'%d/%d'%(okn,N))
  await K.G("(()=>{zmSet(null);return 1})()")
  okn=0
  for i in range(N):
    sid=sids[(i*3)%len(sids)]
    p=json.loads(await K.G("(()=>{const r=mcv.getBoundingClientRect(),q=mapXY(DEF[%s],r.width,r.height);return JSON.stringify([r.left+q[0],r.top+q[1]])})()"%json.dumps(sid)))
    await press(*p,150);okn+=await K.G("mapSel")==sid
  K.check('every system click on the map selects it',okn==N,'%d/%d'%(okn,N))
  # the side panel stays live under the pointer
  await K.G("(()=>{window.__ms=0;const o=renderMapSide;renderMapSide=function(){window.__ms++;return o.apply(this,arguments)};return 1})()")
  p=await box("document.getElementById('mapSide')");await pg.mouse.move(*p);await K.wait(300)
  print('under the pointer:',await K.G("(()=>{const e=document.elementFromPoint(%f,%f);return e?(e.id||e.tagName)+' in mapSide '+document.getElementById('mapSide').contains(e):'none'})()"%(p[0],p[1])))
  await K.G("(()=>{window.__ms=0;return 1})()");await K.wait(3000)
  n=await K.G("window.__ms")
  hv=await K.G("FK.over")
  K.check('the side panel redraws while the pointer is over it',hv and n>=3,[hv,n])
  await shot('3_map')
pkit_run(body)
