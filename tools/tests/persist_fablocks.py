# A guest through the real galaxy server (pkit.py) at its own Station set up like Matt's at Cinder Reach (12 Dec 2026: Life
# Support 2, Defence 1, Armour 2, Hangar 1, no Production; Iridium and Cuprite in the store, no Conduit). "I can't seem to build
# compact seals or seeker missiles in fabrication, am I missing a module or something?" (src/persist/1286_fablocks.js)
#  - Components lists Compact Seal and Calibration Matrix, locked, with "buy it at a Freeport"
#  - Seeker Missile is listed at your own Station (it had vanished: 1184_ownyard.js hid it while drawing), greyed, and says it is
#    short a Conduit that can be made here from Cuprite
#  - making a Conduit then a Seeker Missile through the server works, into the Station's store; ledger exact
#   python3 tools/tests/persist_fablocks.py     (build test/index.html first; DG_OUT=<folder> keeps a screenshot)
import json,os,re,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
J=json.dumps;OUT=os.environ.get('DG_OUT')
ROWS="""(()=>{dockClick('tab','fab');dockClick('fabk','comp');const o={};for(const tr of $('dBody').querySelectorAll('table.t tbody tr')){const n=tr.querySelector('.iname');if(!n)continue;
  const nm=[...n.childNodes].filter(x=>x.nodeType===3).map(x=>x.textContent).join('').trim();const b=tr.querySelector('button[data-act="make"]')||tr.querySelector('button');o[nm]={txt:tr.children[1].textContent,dis:!!(b&&b.disabled)}}return JSON.stringify(o)})()"""
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def GJ(js):return json.loads(await G(js))
  async def HJ(js):return json.loads(await Hh(js))
  K.C.on('response',lambda r:print('  404:',r.url) if r.status==404 else None)
  sec=await G("S.player.sector")
  sid=await Hh("""(()=>{const L=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]&&!DEF[id].home);
    return L.sort((a,b)=>HOP[%s][a]-HOP[%s][b])[0]})()"""%(J(sec),J(sec)))
  await Hh("""(()=>{let R;devLedger(()=>{R=makeStation(%s,'player','depot',stationSite(%s),{});R.pid='clipid1';R.pst=1;R.dev={life:2,def:1,armor:2,hangar:1,prod:0,store:0};R.bld=['yard','defence','hangar','market'];
      R.starve=0;R.hg=[];for(const k in R.stock)delete R.stock[k];Object.assign(R.stock,{ir:39,cu:193,xc:150,fe:400,plate:2})});hgmCraft=()=>0;S.ledger0=ledger();return 1})()"""%(J(sid),J(sid)))
  await K.undock()
  chk('flew to the Station at %s'%sid,await K.goto(sid),await G("S.player.sector"))
  await K.wait(2000)
  chk('docked at its own Station',await K.dock()=='station',await Hh("S.pilots.clipid1.docked"))
  await K.wait(2500)
  r=await GJ(ROWS)
  print('components:',{k:v for k,v in r.items() if k in('Compact Seal','Calibration Matrix','Seeker Missile','Conduit')})
  s=r.get('Compact Seal');m=r.get('Calibration Matrix')
  chk('Compact Seal is listed, locked, and says to buy it at a Freeport',bool(s) and s['dis'] and 'Freeport' in s['txt'],s)
  chk('Calibration Matrix is listed the same way',bool(m) and m['dis'] and 'Freeport' in m['txt'],m)
  ms=r.get('Seeker Missile')
  chk('Seeker Missile is greyed and says it is short a Conduit, made here from Cuprite',bool(ms) and ms['dis'] and 'Short 1 Conduit' in ms['txt'] and re.search(r'Cuprite \(you have \d+\)',ms['txt']),ms)
  if OUT:
    await G("(()=>{for(const e of document.querySelectorAll('#lvlUp,.lvlup,#plvUp,.toast'))e.remove();return 1})()")
    el=await K.C.query_selector('#dock');await el.screenshot(path=os.path.join(OUT,'fab_components.png'))
    await G("(()=>{const t=[...$('dBody').querySelectorAll('tr')].find(t=>/Seeker Missile/.test(t.textContent));t.scrollIntoView({block:'center'});return 1})()");await K.wait(300)
    await el.screenshot(path=os.path.join(OUT,'fab_seal_missile.png'))
  # the fix in play: a Conduit, then a Seeker Missile, made by the server into the Station store
  e1=await K.act('make','wire:1',2500)
  e2=await K.act('make','missile:1',2500)
  st=await HJ("JSON.stringify((s=>[s.wire||0,s.missile||0,s.ir||0,s.cu||0])(S.stations[%s].stock))"%J(sid))
  chk('the server made a Conduit then a Seeker Missile into the Station store',st[0]==0 and st[1]==1 and 'Fabricated 1 Seeker Missile' in e2,[e1,e2,st])
  led=await HJ("JSON.stringify(ledger().tot)")
  l0=await HJ("JSON.stringify(S.ledger0.tot)")
  chk('ledger exact',led==l0,[l0,led])
  r=await GJ(ROWS)
  chk('with a missile in store the Missile row is still a recipe row and the Seal is still locked','Seeker Missile' in r and 'Conduit' in r['Seeker Missile']['txt'] and 'Freeport' not in r['Seeker Missile']['txt'] and r['Compact Seal']['dis'],{k:r.get(k) for k in('Seeker Missile','Compact Seal')})
pkit_run(body)
