# A guest through the real galaxy server (pkit.py): Trade → Transfer between your base and your colony in the same system
# (src/persist/1508_coltrans.js; Matt, 13 Dec 2026: "If you own a depot or station and also a colony in the same sector, need a
# 'transfer' screen so you can move goods back and forth 'teleport' between them.")
#  - docked at the guest's own Depot, Transfer lists both stores; an amount typed survives the dock's rebuilds; To colony moves
#    exactly that many; To base brings goods back; the colony's output goes to the base in one press
#  - landed at the colony, the same screen is there and works
#  - refused: another pilot's colony, a colony in another system, more than the store holds
#  - ledger exact throughout
#   python3 tools/tests/persist_coltrans.py     (build the persistent copy first; DG_OUT=<dir> saves screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
J=json.dumps;OUT=os.environ.get('DG_OUT')
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def HJ(js):return json.loads(await Hh(js))
  async def GJ(js):return json.loads(await G(js))
  async def shot(name):
    if not OUT:return
    await K.wait(800)
    try:
      await G("(()=>{for(const e of document.querySelectorAll('#lvlUp,.lvlup,#plvUp,.toast'))e.remove();return 1})()")
      el=await K.C.query_selector('#dock');await el.screenshot(path=os.path.join(OUT,name),timeout=60000)
    except Exception as e:print('  (no screenshot: %s)'%str(e)[:120],flush=True)
  K.C.on('response',lambda r:print('  404:',r.url) if r.status==404 else None)
  sec=await G("S.player.sector")
  sid=await Hh("""(()=>{const L=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&PLANETS[id]&&!coOf(id)&&!DEF[id].home&&canBuildIn(id,'player'));
    return L.sort((a,b)=>HOP[%s][a]-HOP[%s][b])[0]})()"""%(J(sec),J(sec)))
  chk('a free system with a planet: %s'%sid,bool(sid),sid)
  await K.undock()
  chk('flew there',await K.goto(sid),await G("S.player.sector"))
  # the guest's Depot (with goods) and colony (with food and its output) in that system; a colony of someone else's there too
  r=await HJ("""(()=>{const sid=%s;let R,c,o,far;runAs('clipid1',()=>{const P=S.player;devLedger(()=>{R=depMake(P,sid,stationSite(sid),{},{fe:40,plate:25,food:10});
      c=coMake('player',sid,20,1,{food:30,med:12,cu:9});c.pid='clipid1';
      const s2=Object.keys(PLANETS).find(s=>s!==sid&&DEF[s]&&!coOf(s));far=coMake('player',s2,8,1,{food:5});far.pid='clipid1'})});
    depEnt(R);return JSON.stringify({bid:R.sid,cid:c.id,far:far.id})})()"""%J(sid))
  await K.wait(3000)
  # fly in beside the new Depot (the guest's world may not have drawn it yet), then dock
  pos=await HJ("(()=>{const E=WORLDS[%s]&&WORLDS[%s].stationEnt;return JSON.stringify(E?{x:E.x+(E.st&&E.st.radius||200)+150,y:E.y,z:E.z}:null)})()"%(J(sid),J(sid)))
  chk('the Depot stands in the server\'s world',bool(pos),pos)
  await G("(()=>{const p=W.player;p.x=%s;p.y=%s;p.z=%s;p.vx=p.vy=p.vz=0;return 1})()"%(pos['x'],pos['y'],pos['z']));await K.wait(2500)
  await G("(()=>{const P=S.player;P.docked='station';netSend({t:'dock',d:'station'});openDock('home');return 1})()");await K.wait(3000)
  chk('docked at the guest\'s own Depot',await Hh("S.pilots.clipid1.docked")=='station',await Hh("S.pilots.clipid1.docked"))
  await K.wait(2500)
  tabs=await GJ("JSON.stringify(dockG.map(g=>[g[0],g[2].map(t=>t[0])]))")
  chk('Trade → Transfer is offered at the base',any(g[0]=='trade' and 'xfer' in g[1] for g in tabs),tabs)
  await G("(()=>{dockClick('tab','xfer');return 1})()");await K.wait(800)
  txt=await G("$('dBody').textContent")
  chk('the screen lists both stores',all(x in txt for x in ['Ferrite','Alloy Plate','Food','Medical']) or ('Ferrite' in txt and 'Food' in txt),txt[:400])
  HAVE="(()=>{const R=S.stations[%s],c=S.cols.find(x=>x.id===%s);return JSON.stringify({b:R.stock,c:c.store})})()"%(J(r['bid']),J(r['cid']))
  h0=await HJ(HAVE)
  # type 7 in the Ferrite box, let the dock rebuild a few times, then press To colony
  await G("(()=>{const i=$('dBody').querySelector('input[data-xq=\"fe\"]');i.value='';i.focus();return 1})()");await K.C.keyboard.type('7')
  await G("(()=>{renderDock();renderDock();return 1})()");await K.wait(4500)
  v=await G("$('dBody').querySelector('input[data-xq=\"fe\"]').value")
  chk('the amount typed survives the dock\'s rebuilds',v=='7',v)
  await shot('transfer_base.png')
  await G("(()=>{$('dBody').querySelector('button[data-act=\"xfer\"][data-arg^=\"c:\"][data-arg$=\":fe\"]').click();return 1})()")
  for i in range(30):
    await K.wait(500);h1=await HJ(HAVE)
    if h1!=h0:break
  chk('To colony moved exactly 7 Ferrite',h1['b'].get('fe',0)==h0['b']['fe']-7 and h1['c'].get('fe',0)==7,[h0,h1])
  await K.wait(2500)
  # To base: 5 Food back from the colony (Enter in the box sends to the colony, so press the button)
  await G("(()=>{const i=$('dBody').querySelector('input[data-xq=\"food\"]');i.value='';i.focus();return 1})()");await K.C.keyboard.type('5')
  await G("(()=>{$('dBody').querySelector('button[data-act=\"xfer\"][data-arg^=\"b:\"][data-arg$=\":food\"]').click();return 1})()")
  for i in range(30):
    await K.wait(500);h2=await HJ(HAVE)
    if h2!=h1:break
  chk('To base brought exactly 5 Food back',h2['b'].get('food',0)==h1['b']['food']+5 and h2['c'].get('food',0)==h1['c']['food']-5,[h1,h2])
  msg=await G("dockErr")
  chk('the server says what moved',msg.startswith('✓ Moved 5 Food'),msg)
  # the colony's output (beyond its needs: the Cuprite and the 7 Ferrite) to the base in one press
  await K.wait(2500)
  await G("(()=>{$('dBody').querySelector('button[data-act=\"xfer\"][data-arg$=\":all\"]').click();return 1})()")
  for i in range(30):
    await K.wait(500);h3=await HJ(HAVE)
    if h3!=h2:break
  chk('the colony\'s output went to the base, its needs stayed',h3['c'].get('cu',0)==0 and h3['c'].get('fe',0)==0 and h3['b'].get('cu',0)==9 and h3['c'].get('food',0)==h2['c']['food'],[h2,h3])
  # refusals, run on the server as the guest
  bad=await HJ("""(()=>{const o={};runAs('clipid1',()=>{const P=S.player;o.far=cxMove(P,'c',%s,%s,'fe',1);o.more=cxMove(P,'c',%s,%s,'fe',99999);
      const c=S.cols.find(x=>x.id===%s);c.pid='someoneelse';o.theirs=cxMove(P,'c',%s,%s,'fe',1);c.pid='clipid1'});return JSON.stringify(o)})()"""%(J(r['bid']),J(r['far']),J(r['bid']),J(r['cid']),J(r['cid']),J(r['bid']),J(r['cid'])))
  chk('a colony in another system is refused','same system' in bad['far'],bad)
  chk('asking for more than the store holds moves what it has',bad['more'].startswith('✓ Moved'),bad)
  chk('another pilot\'s colony is refused','not yours' in bad['theirs'],bad)
  await K.ledger('after transfers at the base')
  # landed at the colony: the same screen
  await G("(()=>{dockTab='home';undock();return 1})()");await K.wait(3000)
  await Hh("(()=>{const P=S.pilots.clipid1;P.docked='col';P.colId=%s;return 1})()"%J(r['cid']))
  await G("(()=>{S.player.docked='col';S.player.colId=%s;openDock('home');return 1})()"%J(r['cid']));await K.wait(2500)
  await G("(()=>{dockClick('tab','xfer');return 1})()");await K.wait(800)
  chk('Transfer is offered at the colony',await G("dockTab==='xfer'&&!!$('dBody').querySelector('#cxTbl')"),await G("dockTab"))
  h4=await HJ(HAVE)
  await G("(()=>{const i=$('dBody').querySelector('input[data-xq=\"plate\"]');i.value='';i.focus();return 1})()");await K.C.keyboard.type('6');await K.C.keyboard.press('Enter')
  for i in range(30):
    await K.wait(500);h5=await HJ(HAVE)
    if h5!=h4:break
  chk('at the colony, Enter in the box sends 6 Alloy Plate to it',h5['c'].get('plate',0)==h4['c'].get('plate',0)+6 and h5['b'].get('plate',0)==h4['b']['plate']-6,[h4,h5])
  await shot('transfer_colony.png')
  await K.ledger('after transfers at the colony')
pkit_run(body)
