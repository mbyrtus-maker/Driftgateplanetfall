# A guest through the real galaxy server (pkit.py) at its own Station's shipyard (Matt, 12 Dec 2026: "I should be able to buy any
# hull at my new station", "they should all be converted to player faction looking hulls", "I get no hangar in my own station?!?!";
# src/persist/1175_ownyard.js).
#  - the guest builds a Lair, raises it to a Depot and a Station with a hangar and a shipyard, and declares its faction
#  - its yard lists every hull with no Rating or Pilot level gate, each in the Freehold line (names and models)
#  - the Hangar is there: buying a hull berths the upgraded ship it flies, at its own Station; flying the berthed ship again works
#  - "Buy a Ram and convert" gives the Lodestar in one step
#  - a bought hull flies in its Freehold model, on the guest and on the server (1310_fhmesh.js)
#  - ledger exact throughout
#   python3 tools/tests/persist_ownyard.py      (build both copies first; DG_OUT=<folder> keeps screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
J=json.dumps;HP="S.pilots.clipid1"
OUT=os.environ.get('DG_OUT')
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def GJ(js):return json.loads(await G(js))
  async def HJ(js):return json.loads(await Hh(js))
  async def shot(name,sel='#dock'):
    if not OUT:return
    await K.wait(1200)
    try:
      await G("(()=>{for(const e of document.querySelectorAll('#lvlUp,.lvlup,#plvUp,.toast'))e.remove();return 1})()")
      el=await K.C.query_selector(sel);await el.screenshot(path=os.path.join(OUT,name),timeout=60000)
    except Exception as e:print('  (no screenshot: %s)'%str(e)[:120],flush=True)
  K.C.on('response',lambda r:print('  404:',r.url) if r.status==404 else None)
  await G("(()=>{htLock=function(){};return 1})()")
  sec=await G("S.player.sector")
  sid=await Hh("""(()=>{const L=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]&&!DEF[id].home&&S.sectors[id].ast.some(a=>oreTotal(a)>=LAIR_B.rockMin+20&&!a.rift&&!a.comet));
    return L.sort((a,b)=>HOP[%s][a]-HOP[%s][b])[0]})()"""%(J(sec),J(sec)))
  await Hh("(()=>{const P=%s;P.rp=5000;coDefault(P);devLedger(()=>{inv.add(P.cargo,'frame',3);inv.add(P.cargo,'plate',6)});return 1})()"%HP)
  await K.undock()
  chk('flew to %s'%sid,await K.goto(sid),await G("S.player.sector"))
  await G("""(()=>{const a=S.sectors[S.player.sector].ast.filter(r=>oreTotal(r)>=LAIR_B.rockMin+20&&!r.rift&&!r.comet)[0],p=W.player;p.x=a.x+astR(a)+150;p.y=a.y;p.z=a.z;p.vx=p.vy=p.vz=0;return 1})()""");await K.wait(2000)
  for i in range(10):
    if await G("(S.player.cargo.frame||0)>=1&&(S.player.cargo.plate||0)>=6"):break
    await K.wait(500)
  await G("lairBuildB()")
  for i in range(16):
    await K.wait(500)
    if await Hh("lairsOf(%s).length>0"%HP):break
  L=await HJ("(()=>{const L=lairsOf(%s)[0];return JSON.stringify(L?{id:L.id}:null)})()"%HP)
  chk('Lair built',bool(L),L)
  if not L:return
  await Hh("(()=>{const L=lairsOf(%s)[0];L.build=Math.min(L.build,S.T);return 1})()"%HP)
  for i in range(40):
    if await G("(()=>{const L=(S.lairs||[]).find(x=>x.id===%d);return !!L&&!(L.build>S.T)})()"%L['id']):break
    await K.wait(1000)
  await K.wait(2500)
  await G("(()=>{const L=S.lairs.find(x=>x.id===%d);lairDock(L);return 1})()"%L['id'])
  for i in range(16):
    await K.wait(500)
    if await Hh("%s.docked"%HP)=='lair':break
  await Hh("(()=>{devLedger(()=>inv.add(%s.cargo,'frame',2));return 1})()"%HP);await K.wait(1500)
  await K.act('depotup','',3000)
  if await Hh("%s.docked"%HP)!='station':
    await K.undock(2500);await K.dock()
  await Hh("(()=>{const R=S.stations[%s];devLedger(()=>{inv.addAll(R.stock,{keel:1,frame:8,seal:1,plate:120,coil:24})});return 1})()"%J(sid));await K.wait(1500)
  await K.act('staup',sid,2500)
  for b in('hangar','yard'):await K.act('stabld',sid+':'+b,2500)
  bld=await Hh("JSON.stringify(S.stations[%s].bld||[])"%J(sid))
  chk('the guest\'s Station has a hangar and a shipyard',all(x in bld for x in('hangar','yard')),bld)
  await K.act('declare','shield:hull',3000)
  for i in range(30):
    if await G("S.player.faction==='freehold'"):break
    await K.wait(1000)
  chk('the guest leads a faction and flies the Freehold line',await G("S.player.faction==='freehold'"),await G("S.player.faction"))
  # a low Rating and Pilot level, a Caravan with an upgraded system (worth berthing), and credits
  await Hh("(()=>{const P=%s;devLedger(()=>{P.credits+=150000});P.rp=0;const x=pxOf(P);if(x)x.plv=2;return 1})()"%HP)
  await K.wait(2500)
  await K.act('hull','bulker',2500)
  await Hh("(()=>{const P=%s;P.tiers.engine=2;return 1})()"%HP);await K.wait(2500)
  await Hh("(()=>{S.ledger0=ledger();return 1})()")
  # ---- the yard: every hull, Freehold names and models, no gates
  # (the gunboats keep their own faction's design, 1973_gunboats.js; of them this yard sells the Huckster)
  r=await GJ("""(()=>{openDock('ship');dockTab='ship';renderDock();const o=[...document.querySelectorAll('#yardSelEl option')].map(o=>o.textContent),c=dockCtx();
    const tabs=[...document.querySelectorAll('#dock [data-arg]')].map(b=>b.dataset.arg).filter(Boolean);
    return JSON.stringify({opts:o,cls:S.player.cls,hulls:!!c.hulls,tabs,mdl:YARD_IDS.filter(k=>CLASSES[k]&&k!=='corvette'&&!gbSpec(k)).map(k=>[k,FAC_MDL.freehold[k]||'',$('yardPic')&&$('yardPic').dataset.fac]),cv:FAC('freehold').hulls.corvette})})()""")
  print('yard options:',r['opts'])
  chk('the yard lists every hull with no Rating or Pilot level gate',len(r['opts'])>=14 and not any('needs' in o for o in r['opts']),r['opts'])
  chk('every hull is a Freehold design',all(str(m).startswith('dz_') for k,m,f in r['mdl']) and r['mdl'][0][2]=='freehold' and r['cv']=='Yeoman' and any(o.startswith('Yeoman') for o in r['opts']) and any(o.startswith('Ram') for o in r['opts']),r['mdl'])
  await shot('1_yard_every_hull.png')
  # ---- the Hangar at your own Station
  r=await GJ("(()=>{dockTab='bay';renderDock();return JSON.stringify({t:$('dBody').innerText.slice(0,200)})})()")
  chk('a Hangar tab at your own Station',len(r['t'])>20 and 'no hangar' not in r['t'],r)
  m=await K.act('hull','heavy',3000)
  h=await HJ("(()=>{const P=%s;return JSON.stringify({cls:P.cls,ships:(P.ships||[]).map(s=>[s.cls,s.at,s.tiers.engine])})})()"%HP)
  chk('buying a hull at your own Station berths the upgraded Caravan there',h['cls']=='heavy' and ['bulker',sid,2] in h['ships'],{'msg':m,'host':h})
  await K.wait(2500)
  g=await GJ("(()=>{const m=shipMesh(meshFac(W.player),W.player.cls);return JSON.stringify({cls:S.player.cls,mf:meshFac(W.player),m:(designOf('freehold','heavy')||{}).m,mesh:m===MESH['freehold:fh:heavy']})})()")
  h2=await HJ("(()=>{const P=%s,e=MP.rp.clipid1||{fac:P.faction,cls:P.cls,side:'player'};return JSON.stringify({mf:meshFac(e),cls:e.cls,ai:meshFac({fac:'player',side:'player',cls:'heavy'})})})()"%HP)
  chk('the bought Warden draws as the Freehold Warden on the guest and on the server (1310_fhmesh.js)',g['mf']=='freehold' and g['m']=='dz_warden' and g['mesh'] and h2['mf']=='freehold',{'guest':g,'server':h2})
  # the Station's own crews (made 'player') arrive on the guest as the owner's line and draw Freehold (1313_fhrows.js)
  ids=await HJ("JSON.stringify((WORLDS['%s']?WORLDS['%s'].ents:[]).filter(e=>e.alive&&e.mrKey==='S.%s').map(e=>e.id))"%(sid,sid,sid))
  for _ in range(10):
    cr=await GJ("JSON.stringify(W.ents.filter(e=>%s.includes(e.id)).map(e=>[e.id,e.cls,e.fac,meshFac(e)]))"%json.dumps(ids))
    if cr and all(c[3]=='freehold' for c in cr):break
    await K.wait(1000)
  hf=await Hh("S.player.faction")
  chk("your Station's miners draw as Freehold ships on the guest (the server's own pilot is %s)"%hf,len(ids)>0 and len(cr)==len(ids) and all(c[2]=='freehold' and c[3]=='freehold' for c in cr) and hf!='freehold',{'host':ids,'guest':cr})
  # their markers take the guest's faction colour (1349_shipcol.js): the owner rides on the row, and the overlay draws in it
  mc=await GJ("""(()=>{const ids=%s,me=coCol(MP.pid),E=W.ents.filter(e=>ids.includes(e.id));const seen=[];const h0=hexA;hexA=function(c,a){seen.push(c);return h0.apply(this,arguments)};
    const pv=$('dock').hidden;try{drawOverlay()}catch(x){seen.push('ERR '+x.message)}hexA=h0;return JSON.stringify({me,own:E.map(e=>e.scOwn),cols:E.map(e=>scCol(e)),side:E.map(e=>e.side),drawn:seen.includes(me),err:seen.filter(x=>String(x).startsWith('ERR'))})})()"""%json.dumps(ids))
  chk("your crews' markers are drawn in your faction's colour, their side unchanged",all(o=='clipid1' for o in mc['own']) and all(c==mc['me'] for c in mc['cols']) and not any(str(s).startswith('fc:') for s in mc['side']) and not mc['err'],mc)
  # a hired crew (157_crews.js) carries its owner too, so its marker is in the guest's colour (1349_shipcol.js)
  cw=await HJ("(()=>{const R=S.stations['%s'];const c={id:9901,cls:'striker',job:'guard',name:'Test Hand'};(R.crew=R.crew||[]).push(c);let e=null;inW(WORLDS['%s'],()=>{e=W.ents.find(x=>x.crewId===9901&&x.alive)||crewSpawn(R,'%s',c)});return JSON.stringify({id:e&&e.id,fac:e&&e.fac,own:e&&e.scOwn})})()"%(sid,sid,sid))
  for _ in range(10):
    cg=await GJ("(()=>{const e=W.ents.find(x=>x.id===%s);return JSON.stringify(e?{fac:e.fac,own:e.scOwn,col:scCol(e),me:coCol(MP.pid)}:null)})()"%json.dumps(cw['id']))
    if cg and cg['own']:break
    await K.wait(1000)
  await Hh("(()=>{const R=S.stations['%s'];R.crew=(R.crew||[]).filter(c=>c.id!==9901);return 1})()"%sid)
  chk("a hired crew's marker is in your faction's colour",bool(cg) and cg['own']=='clipid1' and cg['col']==cg['me'],{'host':cw,'guest':cg})
  # a guard drone flying with one of your miners carries its mother's owner and your colour (1349_shipcol.js)
  dr=await HJ("(()=>{const w=WORLDS['%s'],m=w.ents.find(x=>x.alive&&x.mrKey==='S.%s');let d=null;inW(w,()=>{d=makeNPC('drone',m.side,'drone',1,{},m.home);d.mom=m;d.x=m.x+30;d.y=m.y;d.z=m.z;W.ents.push(d)});return JSON.stringify({id:d.id,fac:d.fac,mom:m.id})})()"%(sid,sid))
  for _ in range(10):
    dg2=await GJ("(()=>{const e=W.ents.find(x=>x.id===%s);return JSON.stringify(e?{fac:e.fac,own:e.scOwn,col:scCol(e),me:coCol(MP.pid)}:null)})()"%json.dumps(dr['id']))
    if dg2 and dg2['own']:break
    await K.wait(1000)
  chk("a guard drone with your miner wears your faction's colour",bool(dg2) and dg2['fac']=='freehold' and dg2['own']=='clipid1' and dg2['col']==dg2['me'],{'host':dr,'guest':dg2})
  await Hh("(()=>{const w=WORLDS['%s'],d=w.ents.find(x=>x.id===%s);if(d)d.alive=false;return 1})()"%(sid,json.dumps(dr['id'])))
  # a destroyer the guest owns arrives as the Freehold line too, whatever side it launched under (1313_fhrows.js)
  dd=await HJ("(()=>{const P=%s;let t;devLedger(()=>{t=makeDestroyer(P.sworn||'varkesh','%s',{},'clipid1')});const e=WORLDS['%s'].ents.find(x=>x.alive&&x.tok===t);return JSON.stringify({id:e&&e.id,side:t.side,tok:t.id})})()"%(HP,sid,sid))
  for _ in range(10):
    dg=await GJ("(()=>{const e=W.ents.find(x=>x.id===%s);return JSON.stringify(e?{fac:e.fac,mf:meshFac(e),m:(typeof mgMdl==='function'&&mgMdl(e))||DST.mdl[fmFac(e.fac)]||''}:null)})()"%json.dumps(dd['id']))
    if dg and dg['mf']=='freehold':break
    await K.wait(1000)
  chk('a destroyer you own draws as the Freehold Arbiter on the guest',bool(dg) and dg['fac']=='freehold' and dg['mf']=='freehold' and dg['m']=='dz_arbiter',{'host':dd,'guest':dg})
  if OUT:
    # in flight: the Warden before (a power's design in Freehold paint) and after the fix
    await G("(()=>{$('dock').hidden=true;undock();return 1})()");await K.wait(4000)
    for on,name in((0,'4_warden_in_flight_before.png'),(1,'5_warden_in_flight_after.png')):
      await G("(()=>{FHM.on=%d;cam.mode='chase';return 1})()"%on);await K.wait(1500)
      try:await K.C.screenshot(path=os.path.join(OUT,name),timeout=60000)
      except Exception as e:print('  (no screenshot)',e)
    # your crews' markers in flight, before and after (1349_shipcol.js)
    await G("""(()=>{const ids=%s,p=W.player,e=W.ents.filter(x=>ids.includes(x.id)&&x.alive).sort((a,b)=>d3(a,p)-d3(b,p))[0];if(!e)return 0;const SE=W.stationEnt||{x:0,y:0,z:0};let dx=e.x-SE.x,dy=e.y-SE.y,dz=e.z-SE.z;const l=Math.hypot(dx,dy,dz)||1;p.x=e.x+dx/l*320;p.y=e.y+dy/l*320+40;p.z=e.z+dz/l*320;p.vx=p.vy=p.vz=0;faceInstant(p,e.x-p.x,e.y-p.y,e.z-p.z);cam.mode='chase';
      window.__sc=[];const h0=hexA;hexA=function(c,a){__sc.push(c);return h0.apply(this,arguments)};setTimeout(()=>{hexA=h0},1500);return 1})()"""%json.dumps(ids));await K.wait(1800)
    dr=await GJ("(()=>{const me=coCol(MP.pid),ids=%s,sw=[...$('contacts').querySelectorAll('button[data-cid]')].filter(b=>ids.includes(b.dataset.cid)).map(b=>b.querySelector('i').style.background);const hx=c=>'rgb('+[1,3,5].map(i=>parseInt(c.substr(i,2),16)).join(', ')+')';return JSON.stringify({me,drawn:(window.__sc||[]).includes(me),sw,ok:sw.length>0&&sw.every(x=>x===hx(me)||x===me)})})()"%json.dumps(ids))
    chk("in flight, your crews' markers, radar blips and Contacts swatches are in your faction's colour",dr['drawn'] and dr['ok'],dr)
    for on,name in((0,'6_crew_markers_before.png'),(1,'7_crew_markers_after.png')):
      await G("(()=>{SCM.on=%d;const ids=%s,p=W.player,e=W.ents.filter(x=>ids.includes(x.id)&&x.alive).sort((a,b)=>d3(a,p)-d3(b,p))[0];if(e)faceInstant(p,e.x-p.x,e.y-p.y,e.z-p.z);return 1})()"%(on,json.dumps(ids)));await K.wait(700)
      try:await K.C.screenshot(path=os.path.join(OUT,name),timeout=60000)
      except Exception as e:print('  (no screenshot)',e)
    await G("SCM.on=1")
    await K.dock();await K.wait(1500)
  chk('no "keeps no hangar" refusal','keeps no hangar' not in (m or ''),m)
  await K.wait(2000)
  r=await GJ("(()=>{dockTab='bay';renderDock();return JSON.stringify({t:$('dBody').innerText.slice(0,400)})})()")
  await shot('2_hangar_at_own_station.png')
  i=await Hh("(()=>{const P=%s;let i=-1;runAs('clipid1',()=>{i=hgHere(S.player).findIndex(r=>r.cls==='bulker')});return i})()"%HP)
  m=await K.act('bfly',str(i),3000)
  h=await HJ("(()=>{const P=%s;return JSON.stringify({cls:P.cls,eng:P.tiers.engine,ships:(P.ships||[]).map(s=>s.cls)})})()"%HP)
  chk('flying the berthed Caravan again at your own Station',h['cls']=='bulker' and h['eng']==2 and 'heavy' in h['ships'],{'msg':m,'host':h})
  r=await GJ("(()=>{dockTab='bay';renderDock();const b=document.querySelector('button[data-act=\"bstore\"]');return JSON.stringify({on:!!b&&!b.disabled})})()")
  chk('"Berth this ship here" is open at your own Station',r['on'],r)
  l=await K.ledger('after the Hangar');chk('ledger exact after the Hangar',l=='exact',l)
  # ---- the signature hull: said plainly, bought in one step
  r=await GJ("(()=>{dockTab='ship';renderDock();const t=$('dBody').innerText;const i=t.indexOf('SIGNATURE')>=0?t.indexOf('SIGNATURE'):t.toLowerCase().indexOf('signature hull');return JSON.stringify({t:t.slice(i,i+600),btn:!!document.querySelector('[data-act=\"oylode\"]:not([disabled])')})})()")
  chk('the signature section says how to get the Lodestar, with a one-step button',r['btn'] and 'no yard sells' in r['t'],r['t'][:300])
  await G("(()=>{const e=document.querySelector('[data-act=\"oylode\"]');if(e)e.scrollIntoView();return 1})()");await shot('3_signature_hull.png')
  m=await K.act('oylode','',4000)
  h=await HJ("(()=>{const P=%s;return JSON.stringify({cls:P.cls,ships:(P.ships||[]).map(s=>s.cls)})})()"%HP)
  chk('Buy a Ram and convert: the guest flies the Lodestar, the Caravan berthed',h['cls']=='lodestar' and 'bulker' in h['ships'],{'msg':m,'host':h})
  l=await K.ledger('after the Lodestar');chk('ledger exact after the Lodestar',l=='exact',l)
  # ---- "Ship here" from a vault elsewhere to your own Station (1283_ownship.js): ordered, and it lands in the Depot store
  await Hh("(()=>{const P=%s;devLedger(()=>{P.vaults=P.vaults||{};inv.add(P.vaults.ew=P.vaults.ew||{},'fe',20)});return 1})()"%HP);await K.wait(2500)
  st0=await Hh("invMass(S.stations[%s].stock)"%J(sid))
  await Hh("(()=>{window._osFeed=[];const o=keyFeed;keyFeed=function(k,m){if(k==='clipid1')_osFeed.push(String(m));return o.apply(this,arguments)};return 1})()")
  # the Storage tab's "Across the galaxy" list has the Overview's button, at the same fee (Matt, 30 Dec 2026; 1160_hgcargo.js): click it
  r=await GJ("""(()=>{const b=()=>{const e=document.querySelector('#dBody [data-act="shipv"][data-arg="ew"]');return e&&{t:e.textContent,on:!e.disabled}};dockTab='home';renderDock();const o=b();dockTab='storage';renderDock();
    return JSON.stringify({o,s:b(),tab:dockTab,inAll:!!document.querySelector('#hcAll [data-act="shipv"][data-arg="ew"]'),n:document.querySelectorAll('#hcAll [data-act="shipv"]').length,here:!!document.querySelector('#hcAll [data-arg="%s"]'),w:$('dBody').scrollWidth-$('dBody').clientWidth})})()"""%sid)
  chk('Storage offers "Ship here" as the Overview does, not for the store you are at',r['s'] and r['s']==r['o'] and r['s']['on'] and r['inAll'] and not r['here'] and r['w']<=1,r)
  await G("(()=>{const e=document.getElementById('hcAll');if(e)e.scrollIntoView();return 1})()");await shot('4_storage_ship_here.png')
  await G("(()=>{dockTab='storage';renderDock();document.querySelector('#hcAll [data-act=\"shipv\"][data-arg=\"ew\"]').click();return 1})()");await K.wait(3000);m=await G("String(dockErr||'')")
  h=await HJ("(()=>{const t=(S.traders||[]).find(t=>t.own&&t.own.k==='clipid1');return JSON.stringify(t?{to:t.own.to,load:t.load}:null)})()")
  chk('"Ship here" to your own Station is ordered, not refused',h and h['to']==sid and 'only to a station' not in (m or ''),{'msg':m,'trader':h})
  if h:
    # the Compact freighter flies the route for real (the server has both systems open): wait for it to dock
    gone=False
    for i in range(80):
      await K.wait(5000)
      if not await Hh("(S.traders||[]).some(t=>t.own&&t.own.k==='clipid1')"):gone=True;break
    st1=await Hh("invMass(S.stations[%s].stock)"%J(sid))
    v=await Hh("JSON.stringify(Object.keys(%s.vaults||{}))"%HP)
    fd=await Hh("(()=>{let f=false;for(const x of (_osFeed||[]))if(/Depot store/.test(x))f=true;return f})()")
    chk('the shipment lands in your Depot store (not a hidden vault there)',gone and st1>st0 and J(sid) not in v and fd,{'arrived':gone,'before':st0,'after':st1,'vaults':v})
    l=await K.ledger('after shipping');chk('ledger exact after shipping',l=='exact',l)
  # ---- every hull comes with all its standard gear, with nothing in the Depot store (Matt, 15 Dec 2026; 1706_startgear.js)
  r=await HJ("""(()=>{const out=[];const R=S.stations[%s];for(const k of [...new Set([...YARD_IDS,'corvette'])].filter(k=>!gbSpec(k)||k==='gbhuckster')){let msg='';
      devLedger(()=>{const P=S.pilots.clipid1;P.ships=[];P.cls='interceptor';P.fit=null;P.tiers=baseTiers();P.bay={drone:0};P.cargo={};P.credits=Math.max(P.credits,1e6);for(const x of Object.keys(R.stock||{}))if(!RAWS.includes(x))R.stock[x]=0;for(const x of['plate','wire','coil','lattice'])R.stock[x]=0});
      runAs('clipid1',()=>{dockAction('hull',k);msg=dockErr});const P=S.pilots.clipid1,D=slotsOf(P.cls,designOf(P.faction,P.cls)?P.faction:null),F=fitOf(P),miss=[];
      (D.w||[]).forEach((x,i)=>{if(x&&PART[x]&&F.w[i]!==x)miss.push('w'+i+':'+x)});(D.u||[]).forEach((x,i)=>{if(x&&PART[x]&&F.u[i]!==x)miss.push('u'+i+':'+x)});
      out.push({k,cls:P.cls,miss,dn:drnHull(P.cls)?drnNeed(P):0,msg:P.cls===k?'':String(msg).slice(0,120)})}return JSON.stringify(out)})()"""%J(sid))
  bad=[x for x in r if x['cls']!=x['k'] or x['miss'] or x['dn']]
  chk('every hull at your own yard comes with all its standard parts and a full drone bay, the Depot store empty (%d hulls)'%len(r),not bad,bad)
  l=await K.ledger('after buying every hull');chk('ledger exact after buying every hull',l=='exact',l)
  # ---- elsewhere the gates stand: a freeport's yard still asks for Rating
  ok=await Hh("(()=>{let r=null;runAs('clipid1',()=>{const P=S.player,d=P.docked;P.docked=null;r=hullRatingOK(P,'gunboat');P.docked=d});return r})()")
  chk('away from your own yard the Rating gate stands',ok is False,ok)
pkit_run(body,gport='ew')
