# Siege Torpedoes made at a pilot's own Station, through the real galaxy server (pkit.py). Matt, 23 Dec 2026: "where are these
# siege torpedoes built?" / "Yes fix that". src/persist/2045_torpmake.js.
#  - at a freeport the Siege Torpedo row is locked and says where it is made; the server refuses to make one there
#  - at your own Station it is a recipe row; the server makes them into the Station's store and loads them into the hold
#  - a containment supply job for torpedoes can be delivered; sold as scrap they go a lot at a time
#  - a queued Defence platform level 3 is finished by the overseer from the store, with no supply order; ledger exact
#   python3 tools/tests/persist_torpmake.py     (build test/index.html first; DG_OUT=<folder> keeps a screenshot)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
J=json.dumps;OUT=os.environ.get('DG_OUT');H="S.pilots.clipid1"
ROW="""(()=>{dockClick('tab','fab');dockClick('fabk','comp');const L=[...$('dBody').querySelectorAll('table.t tbody tr')].filter(t=>/Siege Torpedo/.test(t.children[0].textContent));
  return JSON.stringify({n:L.length,txt:L[0]&&L[0].children[1].textContent,btn:L[0]?[...L[0].querySelectorAll('button')].map(b=>[b.dataset.act||'',b.disabled]):[]})})()"""
LED0="(()=>{const l=ledger();window._L0={};for(const e of RAWS)_L0[e]=l.tot[e];return 1})()"
LED="(()=>{const l=ledger();const b=RAWS.filter(e=>Math.abs(l.tot[e]-_L0[e])>1e-6);return b.length?'DRIFT '+b:'exact'})()"
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def GJ(js):return json.loads(await G(js))
  async def HJ(js):return json.loads(await Hh(js))
  sec=await G("S.player.sector")
  if await G("S.player.docked")=='station':
    a=await GJ(ROW);print('away',a)
    chk('at a freeport: one locked row that says where it is made',a['n']==1 and 'your own Depot or Station' in a['txt'] and a['btn']==[['',True]],a)
    await K.act('make','torpedo:1',1500)
    chk('and the server makes none there',await Hh("(%s.vault.torpedo||0)+(%s.cargo.torpedo||0)"%(H,H))==0)
  else:chk('started docked at a freeport',False)
  sid=await Hh("""(()=>{const L=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]&&!DEF[id].home);
    return L.sort((a,b)=>HOP[%s][a]-HOP[%s][b])[0]})()"""%(J(sec),J(sec)))
  await Hh("""(()=>{const P=%s;let R;runAs('clipid1',()=>{if(!coReady(P))coDefault(P)});devLedger(()=>{R=makeStation(%s,'player','depot',stationSite(%s),{});R.pid='clipid1';R.pst=1;R.dev={life:3,def:2,armor:0,hangar:0,prod:0,store:0};applyDev(R);R.bld=['yard','defence','market'];
      R.starve=0;R.hg=[];for(const k in R.stock)delete R.stock[k];Object.assign(R.stock,{plate:8,coil:5,ir:10,fe:400,cu:200})});return 1})()"""%(H,J(sid),J(sid)))
  await K.undock()
  chk('flew to the Station',await K.goto(sid),await G("S.player.sector"));await K.wait(2000)
  chk('docked at its own Station',await K.dock()=='station');await K.wait(2500)
  await Hh("(()=>{const R=S.stations[%s];R.starve=0;devLedger(()=>{R.stock.torpedo=0;delete R.stock.torpedo;Object.assign(R.stock,{plate:8,coil:5,ir:10})});return 1})()"%J(sid));await Hh(LED0);await K.wait(2500)
  a=await GJ(ROW);print('own',a)
  chk('at its own Station: one recipe row that can be made',a['n']==1 and 'Flux Coil' in a['txt'] and any(b==['make',False] for b in a['btn']),a)
  if OUT:
    await G("(()=>{const t=[...$('dBody').querySelectorAll('tr')].find(t=>/Siege Torpedo/.test(t.textContent));t.scrollIntoView({block:'center'});return 1})()");await K.wait(300)
    await (await K.C.query_selector('#dock')).screenshot(path=os.path.join(OUT,'fab_torpedo.png'))
  e=await K.act('make','torpedo:3',2500)
  s=await HJ("JSON.stringify(S.stations[%s].stock)"%J(sid))
  chk('the server made 3 into the Station store',s.get('torpedo')==3 and s.get('coil')==2 and s.get('ir')==4,[e,s])
  await K.act('mv','torpedo:out:all',2000)
  n=await Hh("%s.cargo.torpedo||0"%H);free=await G("JSON.stringify([holdFree(W.player||{st:{cargo:0}},S.player),mass('torpedo')])")
  print('loaded',n,'free/mass',free);chk('they load into the hold, as many as fit',n>=1,[n,free])
  led=await Hh(LED);chk('ledger exact after making and loading',led=='exact',led)
  # a containment supply job at a power's station, and selling scrap at one, run as the guest
  d=await HJ("""(()=>{const P=%s,R=Object.values(S.stations).find(r=>r.owner==='halcyon'&&r.kind==='core');let out={};devLedger(()=>{P.cargo={torpedo:2}});P.stand=P.stand||{};
    const c={id:S.nextId++,fac:'halcyon',st:R.sid,blk:1,cont:1,item:'torpedo',n:2,n0:2,reward:900,until:S.T+900};S.contracts.push(c);
    runAs('clipid1',()=>{const s0=P.sector,d0=P.docked;P.sector=R.sid;P.docked='station';try{const c0=P.credits;dockErr='';dockAction('deliver',String(c.id));out={msg:dockErr,paid:P.credits-c0,left:P.cargo.torpedo||0,gone:!S.contracts.includes(c)};
      devLedger(()=>{P.cargo={torpedo:60}});S.econ.treasury.halcyon=Math.max(S.econ.treasury.halcyon,5e6);const q0=mSell(dockCtx(),'torpedo');dockAction('sell','torpedo:all');out.sold=60-(P.cargo.torpedo||0);out.smsg=dockErr;out.p=[q0,mSell(dockCtx(),'torpedo')];
      dockErr='';dockAction('buy','torpedo:1');out.b=P.cargo.torpedo||0;devLedger(()=>{P.cargo={}})}finally{P.sector=s0;P.docked=d0}});out.mun=MUNITIONS.has('torpedo');return JSON.stringify(out)})()"""%H)
  print('job',d)
  chk('the torpedo supply job is delivered and paid',d['gone'] and d['left']==0 and d['paid']>0,d)
  chk('scrap sells a lot at a time, and none can be bought',0<d['sold']<60 and d['b']==60-d['sold'] and d['mun'],d)
  # Defence platform 3 (34 Plate, 14 Flux Coil, 16 Seeker Missile, 2 Siege Torpedo): queued, the overseer makes what is missing
  await G("(()=>{$('company').hidden&&toggleCompany();coClick('pqdev',%s+':def');return 1})()"%J(sid));await K.wait(2500)
  b=await HJ("""(()=>{const P=%s,R=S.stations[%s],q=(P.pq||[]).map(x=>x.arg);devLedger(()=>{for(const k in R.stock)delete R.stock[k];Object.assign(R.stock,{plate:36,coil:14,missile:16,ir:8,cu:12})});%s;resPlayerTick();
    return JSON.stringify({q,def:devOf(R).def,left:(P.pq||[]).length,stock:R.stock,orders:S.contracts.filter(c=>c.pq&&c.dest===R.sid).map(c=>c.item+':'+c.n)})})()"""%(H,J(sid),LED0))
  print('def3',b)
  chk('a queued Defence platform 3 is built: the overseer made its 2 torpedoes and their Flux Coil',b['q']==['def'] and b['def']==3 and b['left']==0,b)
  chk('no supply order went up',b['orders']==[],b['orders'])
  led=await Hh(LED);chk('ledger exact',led=='exact',led)
pkit_run(body)
