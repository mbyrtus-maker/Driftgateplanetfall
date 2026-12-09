# usage: python3 tools/tests/onfoot_input.py   (DG_OUT=<folder> keeps screenshots)
# The mouse and the interact key on foot (the user's playtest, 8 Dec 2026).
# Pointer lock (a mock: the headless browser has none): entering a walk asks for the lock; a free cursor turns nothing and the
# "click to look" line shows; a click on the view asks for the lock and does nothing else (no shot in a boarding); with the lock
# the mouse turns the view; a panel frees the cursor and closing it asks for the lock again; so does closing the playtest menu.
# The interact key: F everywhere on foot ("Change F to be the interact key in all the code please and not E."): the walk's
# prompt says F, F uses what you stand at, E does not; every station's text in a walk-around, a boarding and a wreck is free of
# an E key; and the on-foot source files carry no E-key prompt (a static audit).
import asyncio,json,os,re,glob
from playwright.async_api import async_playwright
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(ROOT,'index.html')))
OUT=os.environ.get('DG_OUT')
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:900] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
MOCK="""(()=>{window.__plkReq=0;window.__plkEl=null;const fire=()=>document.dispatchEvent(new Event('pointerlockchange'));
  Element.prototype.requestPointerLock=function(){window.__plkReq++;window.__plkEl=this;setTimeout(fire,0);return Promise.resolve()};
  Object.defineProperty(Document.prototype,'pointerLockElement',{get(){return window.__plkEl},configurable:true});
  Document.prototype.exitPointerLock=function(){window.__plkEl=null;setTimeout(fire,0)};
  window.__txt=[];const ft=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(t){if(window.__rec&&typeof t==='string')window.__txt.push(t);return ft.apply(this,arguments)}})()"""
# the E-key patterns a prompt must not carry (lean on Q/E and flight's E are not prompts on foot)
EPAT=r"(<kbd>E</kbd>|^E — |\bE to [a-z]|\bE: [a-z]|\bpress E\b|\(E\)|\bE uses\b|\bE gets you\b|\bE stands you\b|\bE at the\b|P, E or Esc)"
# the on-foot source files: every file numbered 670 or later in src/js (from 670_capup.js on, the order of src/ORDER.txt), but the cockpit's
ONFOOT_FILES=sorted(f for f in os.listdir(os.path.join(ROOT,'src','js')) if f[:3].isdigit() and int(f[:3])>=670 and f!='874_cockpit.js')
async def main():
  # ---- the static audit: the on-foot source files (walk-arounds, the hotel, boardings, wrecks, ruins, stealth)
  # The corvette's own bridge (cvbridge, cvcrew) is left as it was: a capital ship's bridge, not this job's.
  bad=[]
  for p in [os.path.join(ROOT,'src','js',f) for f in ONFOOT_FILES+['607_hotel.js']]:
    for i,l in enumerate(open(p,encoding='utf-8').read().split('\n')):
      for m in re.finditer(r"'([^'\n]*)'|`([^`\n]*)`|\"([^\"\n]*)\"",l):
        s=m.group(1) or m.group(2) or m.group(3) or ''
        if re.search(EPAT,s):bad.append((os.path.basename(p),i+1,s[:80]))
  chk('no on-foot source file carries an E-key prompt in its strings (F is the interact key)',not bad,bad[:8])
  # flight and the manual: the interact phrases say F (mining's E is the 'mine' binding, shown through kb('mine'))
  FPAT=r"(\bPress E\b|\bpress E\b|\bE to (dock|lift|abort|launch|take|stand)|\bhold E\b|\bHold E\b|\bW or E\b|\b(first|rock|dock) \(E\)|dock with E|<kbd>E</kbd>|\bE at (a|the|its) (console|helm|bay)|\bE docks\b|\bE or Esc\b)"
  bad=[]
  for p in sorted(glob.glob(os.path.join(ROOT,'src','js','*.js')))+[os.path.join(ROOT,'src','page.html')]:
    for i,l in enumerate(open(p,encoding='utf-8').read().split('\n')):
      for m in re.finditer(r"'([^'\n]*)'|`([^`\n]*)`|\"([^\"\n]*)\"|>([^<\n]{3,})<",l):
        t=m.group(1) or m.group(2) or m.group(3) or m.group(4) or ''
        if re.search(FPAT,t):bad.append((os.path.basename(p),i+1,t[:80]))
  chk('no source file (flight, bridges, the manual) carries an E-key interact phrase: interact is F',not bad,bad[:8])
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1300,'height':800});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.add_init_script(MOCK)
    await pg.goto(GAME+'?name=Tester&playtest=1',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{if($('dock').hidden)openDock('home');dockClick('depotwalk','');return 1})()");await pg.wait_for_timeout(2000)
    r=json.loads(await ev("JSON.stringify({LR:!!LR,req:window.__plkReq,lock:plkLocked()})"))
    chk('walking a station asks for the pointer lock',r['LR'] and r['req']>=1 and r['lock'],r)
    # a free cursor turns nothing, and the line shows
    await ev("(()=>{document.exitPointerLock();return 1})()");await pg.wait_for_timeout(400)
    r=json.loads(await ev("(()=>{const H=LR,y0=H.yaw,p0=H.pitch;window.dispatchEvent(new MouseEvent('mousemove',{movementX:120,movementY:40,clientX:900,clientY:500}));const el=document.getElementById('plkLine');return JSON.stringify({dy:H.yaw-y0,dp:H.pitch-p0,line:!!(el&&!el.hidden),lock:plkLocked()})})()"))
    chk('the lock lost: the free cursor does not turn the view, and "click to look" shows',r['dy']==0 and r['dp']==0 and r['line'] and not r['lock'],r)
    if OUT:await pg.screenshot(path=os.path.join(OUT,'plk_0_free.png'))
    # a click on the view asks for it; with it the mouse turns the view; the line goes
    r0=await ev("window.__plkReq");await pg.mouse.click(650,300);await pg.wait_for_timeout(400)
    r=json.loads(await ev("(()=>{const H=LR,y0=H.yaw;window.dispatchEvent(new MouseEvent('mousemove',{movementX:100,movementY:0}));const el=document.getElementById('plkLine');return JSON.stringify({req:window.__plkReq,lock:plkLocked(),dy:+(H.yaw-y0).toFixed(3),line:!!(el&&!el.hidden)})})()"))
    chk('a click on the view asks for the lock; locked, the mouse turns the view (relative), and the line goes',r['req']>r0 and r['lock'] and r['dy']<0 and not r['line'],{'r0':r0,'r':r})
    # a panel frees it; F closes it and the lock is asked for again
    await ev("(()=>{lrPanel('journal');return 1})()");await pg.wait_for_timeout(300)
    a=json.loads(await ev("JSON.stringify({lock:plkLocked(),panel:LR.panel,line:!!(document.getElementById('plkLine')&&!document.getElementById('plkLine').hidden)})"))
    r0=await ev("window.__plkReq");await pg.keyboard.press('f');await pg.wait_for_timeout(500)
    r=json.loads(await ev("JSON.stringify({panel:LR.panel,req:window.__plkReq,lock:plkLocked()})"))
    chk('a panel frees the cursor (no line over it); F closes it and the lock is asked for again',not a['lock'] and a['panel']=='journal' and not a['line'] and not r['panel'] and r['req']>r0 and r['lock'],{'open':a,'closed':r})
    # the playtest menu: closing it asks for the lock again
    await ev("(()=>{ptToggle();return 1})()");await pg.wait_for_timeout(400);r0=await ev("window.__plkReq");a=await ev("plkLocked()")
    await ev("(()=>{ptToggle();return 1})()");await pg.wait_for_timeout(500)
    r=json.loads(await ev("JSON.stringify({req:window.__plkReq,lock:plkLocked()})"))
    chk('the playtest menu frees the cursor; closing it asks for the lock again',not a and r['req']>r0 and r['lock'],{'menuLock':a,'r':r})
    # ---- the interact key in a walk-around: the prompt says F; F uses what you stand at; E does nothing
    r=json.loads(await ev("""(()=>{const H=LR,s=H.st.find(s=>s.id==='jobs')||H.st.find(s=>!s.shut);H.x=s.x;H.z=s.z;H.y=s.y;H.room=s.room;H.yaw=Math.atan2(s.a[0]-s.x,s.a[1]-s.z);window.__use=0;const o=lrUse;lrUse=function(){window.__use++;return o.apply(this,arguments)};window.__lrUse0=o;window.__txt=[];window.__rec=1;return JSON.stringify({id:s.id})})()"""))
    await pg.wait_for_timeout(600)
    t=json.loads(await ev("(()=>{window.__rec=0;return JSON.stringify(window.__txt.filter(t=>/ — /.test(t)).slice(0,6))})()"))
    await pg.keyboard.press('e');await pg.wait_for_timeout(250);ue=await ev("window.__use")
    await pg.keyboard.press('f');await pg.wait_for_timeout(400)
    r=json.loads(await ev("(()=>{const n=window.__use,p=LR.panel;lrUse=window.__lrUse0;lrPanel(null);return JSON.stringify({n,p})})()"))
    chk('a walk-around: the prompt at a station says F (never E); E uses nothing; F uses it',any(x.startswith('F — ') for x in t) and not any(x.startswith('E — ') for x in t) and ue==0 and r['n']==1 and r['p'],{'prompts':t,'e':ue,'r':r})
    r=json.loads(await ev("(()=>{const re=/(<kbd>E<\\/kbd>|^E — |\\bE to [a-z]|\\bE: [a-z]|\\bpress E\\b)/;return JSON.stringify(LR.st.filter(s=>re.test(s.name||'')||re.test(s.sub||'')).map(s=>[s.id,s.sub]))})()"))
    chk('a walk-around: no station text names E',not r,r)
    # ---- a boarding: a click with the cursor free asks for the lock and fires nothing; station texts free of E
    m=await ev("ptJump('alarm')");await pg.wait_for_timeout(1500)
    await ev("(()=>{lrPanel(null);document.exitPointerLock();return 1})()");await pg.wait_for_timeout(300)
    r0=await ev("window.__plkReq");await pg.mouse.move(650,300);await pg.mouse.down();await pg.wait_for_timeout(150)
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd;const re=/(<kbd>E<\\/kbd>|^E — |\\bE to [a-z]|\\bE: [a-z]|\\bpress E\\b)/;return JSON.stringify({trig:!!B.trig,req:window.__plkReq,lock:plkLocked(),bad:H.st.filter(s=>re.test(s.name||'')||re.test(s.sub||'')).map(s=>[s.id,s.sub])})})()"))
    await pg.mouse.up()
    chk('a boarding: with the cursor free a click asks for the lock and fires nothing; no station text names E',m=='' and not r['trig'] and r['req']>r0 and r['lock'] and not r['bad'],{'msg':m,'r':r})
    # locked, the click fires as before
    await pg.mouse.down();await pg.wait_for_timeout(100);t2=await ev("!!LR.bd.trig");await pg.mouse.up()
    chk('a boarding: locked, a click fires as before',t2,t2)
    # ---- a wreck: the cache says F
    m=await ev("ptJump('w_scav')");await pg.wait_for_timeout(1500)
    r=json.loads(await ev("(()=>{const H=LR;const re=/(<kbd>E<\\/kbd>|^E — |\\bE to [a-z]|\\bE: [a-z]|\\bpress E\\b)/;return JSON.stringify({in:!!(H&&H.mis&&H.mis.wreck),cache:(H.st.find(s=>s.wkCache!==undefined)||{}).sub||null,bad:H.st.filter(s=>re.test(s.name||'')||re.test(s.sub||'')).map(s=>[s.id,s.sub])})})()"))
    chk('a wreck: the caches say F to search; no station text names E',m=='' and r['in'] and (r['cache'] is None or 'F to search' in r['cache']) and not r['bad'],{'msg':m,'r':r})
    # ---- flight (the user, 8 Dec 2026: interact on F, mining on E; both rebindable): F calls the act (dock, launch, land, board,
    # a frigate's bridge, the hook), E is the mining key; the key screen and the prompts say so
    await ev("(()=>{if(LR)lrLeave(true);if(PLT.open)ptToggle();return 1})()");await pg.wait_for_timeout(1500)
    r=json.loads(await ev("""(()=>{let n=0;const o=actPress;actPress=function(){n++};try{const dn=c=>{window.dispatchEvent(new KeyboardEvent('keydown',{code:c,bubbles:true}));window.dispatchEvent(new KeyboardEvent('keyup',{code:c,bubbles:true}))};
      dn('KeyE');const e=n;dn('KeyF');const f=n-e;window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE',bubbles:true}));const mine=!!keys.KeyF,act=!!keys.KeyE;window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyE',bubbles:true}));
      const kl=keyListHtml();return JSON.stringify({e,f,mine,act,kbAct:kb('act'),kbMine:kb('mine'),actKey:actKey(),keyAct:kl.includes('<kbd>F</kbd><span>Interact: dock'),keyMine:kl.includes('<kbd>E</kbd><span>Fire a blast charge'),LR:!!LR})}finally{actPress=o}})()"""))
    chk('flight: F is the interact key (it calls the act: dock, launch, land, board), E does not; holding E is the mining key; the key screen lists F for interact and E for mining',r['f']==1 and r['e']==0 and r['mine'] and not r['act'] and r['kbAct']=='F' and r['kbMine']=='E' and r['actKey']=='F' and r['keyAct'] and r['keyMine'],r)
    # rebinding still works: interact moved to G, F then does nothing of it, G does
    r=json.loads(await ev("""(()=>{let n=0;const o=actPress;actPress=function(){n++};const kb0=JSON.stringify(KEYB);try{KEYB.act='KeyG';keyRemap();const dn=c=>{window.dispatchEvent(new KeyboardEvent('keydown',{code:c,bubbles:true}));window.dispatchEvent(new KeyboardEvent('keyup',{code:c,bubbles:true}))};
      dn('KeyF');const f=n;dn('KeyG');const g=n-f;return JSON.stringify({f,g,kb:kb('act')})}finally{actPress=o;KEYB=JSON.parse(kb0);keyRemap()}})()"""))
    chk('rebinding: interact moved to G is G (F no longer), as the key screen says',r['f']==0 and r['g']==1 and r['kb']=='G',r)
    chk('no page errors',not errs,errs[:5])
    # ---- the real browser (no mock: headless Chromium has pointer lock and asks for a gesture): every playtest jump chosen by a click
    # lands locked when it puts you on foot with nothing over the view, and stays locked (nothing in flight's loop frees it)
    await pg.close()
    errs2=[]
    async def fresh():
      q=await b.new_page(viewport={'width':1300,'height':800});q.on('pageerror',lambda e:errs2.append(str(e)))
      await q.goto(GAME+'?name=Tester&playtest=1',wait_until='domcontentloaded');await q.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
      await q.evaluate("document.getElementById('mpName').value='Tester'");await q.click('#bLaunch');await q.wait_for_timeout(1500)
      await q.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000);return q
    pg2=await fresh();ev2=lambda c:pg2.evaluate('c=>__dg.ev(c)',c)
    ids=json.loads(await ev2("JSON.stringify(PT_J.map(j=>j[0]))"))
    bad=[];n=0;k=0
    crashed=[]
    for jid in ids:
      if jid in('coop',):continue
      k+=1
      if k%8==0:
        await pg2.close();pg2=await fresh()
      try:
        await ev2("(()=>{if(LR)lrLeave(true);if(HT)htLeave(true);if(W&&W.cvBr)cvBrLeave(true);if(!PLT.open)ptToggle();return 1})()");await pg2.wait_for_timeout(300)
        try:await pg2.click('#ptMenu [data-pt="%s"]'%jid,timeout=5000)
        except Exception as e:bad.append((jid,'no button: '+str(e).split(chr(10))[0][:120]));continue
        await pg2.wait_for_timeout(1300)
        st=json.loads(await ev2("(()=>{const H=LR||HT;return JSON.stringify({foot:!!H||!!(W&&W.cvBr),ov:H?plkOverlay(H):false,menu:PLT.open,lock:document.pointerLockElement===$('gl')})})()"))
        if not st['foot'] or st['ov'] or st['menu']:continue
        n+=1;await pg2.wait_for_timeout(900)
        st2=await ev2("document.pointerLockElement===$('gl')")
        if not(st['lock'] and st2):bad.append((jid,st,st2))
      except Exception as e:
        crashed.append((jid,str(e)[:80]));print('  (the page went down at jump %s: %s)'%(jid,str(e)[:80]),flush=True)
        try:await pg2.close()
        except Exception:pass
        pg2=await fresh()
    await pg2.close();pg2=await fresh()
    chk('every playtest jump that puts you on foot, chosen by a click, lands with the pointer locked and keeps it (real browser lock)',n>=20 and not bad,{'n':n,'bad':bad[:8]})
    chk('no playtest jump takes the page down',not crashed,crashed[:5])
    # the hacking puzzle played with the real mouse: the cursor free while it is open, clicks on its buttons, solved, locked again
    m=await ev2("ptJump('alarm')");await pg2.wait_for_timeout(1500)
    await pg2.mouse.click(650,400);await pg2.wait_for_timeout(400)
    r=json.loads(await ev2("""(()=>{const H=LR;if(!H)return '{}';const s=H.st.find(s=>s.gate&&H.gates[s.gate]&&bdGK(H,s.gate)==='lock'&&!H.gates[s.gate].sealed);if(s){H.gates[s.gate].open=false;H.Pl._nav=null}if(H.alr)for(const id in H.alr.rooms)H.alr.rooms[id].dead=true;if(!s)return JSON.stringify({none:1});for(const f of H.bd.foes)f.dead=true;H.x=s.x;H.z=s.z;H.y=s.y;H.room=s.room;H.yaw=Math.atan2(s.a[0]-s.x,s.a[1]-s.z);return JSON.stringify({gate:s.gate,lock0:document.pointerLockElement===$('gl')})})()"""))
    await pg2.keyboard.press('f');await pg2.wait_for_timeout(500)
    h=json.loads(await ev2("JSON.stringify({panel:LR.panel,code:LR.hack&&LR.hack.code,lock:!!document.pointerLockElement})"))
    for d in (h.get('code') or []):
      await pg2.click('#lrMenu button[data-arg="%d"]'%d);await pg2.wait_for_timeout(150)
    await pg2.wait_for_timeout(400)
    r2=json.loads(await ev2("JSON.stringify({panel:LR.panel,open:!!(LR.gates[%s]&&LR.gates[%s].open),lock:document.pointerLockElement===$('gl')})"%(json.dumps(r.get('gate')),json.dumps(r.get('gate')))))
    chk('the hacking puzzle with the real mouse: F opens it and frees the cursor; clicks on its symbols solve it; the door opens and the pointer is locked again',m=='' and r.get('lock0') and h['panel']=='hack' and not h['lock'] and h['code'] and r2['panel'] is None and r2['open'] and r2['lock'],{'msg':m,'at':r,'hack':h,'after':r2})
    chk('no page errors (real-lock page)',not errs2,errs2[:5])
    await b.close()
  print('PASS' if not fails else 'FAILED: '+'; '.join(fails))
asyncio.run(main())
