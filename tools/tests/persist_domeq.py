# Queueing biodomes at your colonies (Matt, 13 Dec 2026: "Need to be able to queue biodomes for colonies as well so the AI
# knows to build them."), through the real galaxy server (pkit.py). src/persist/1511_domeq.js.
#  1. A guest with a Depot and a Town colony presses Queue a biodome on the Company screen twice: the first starts at once, the
#     second waits; a third is refused (a Town has room for 2).
#  2. The minute's logistics: the overseer fabricates the Flux Coils the Depot lacks, and a hauler leaves the Depot with the
#     dome's materials; it docks and the dome takes them from the colony store.
#  3. The overseer posts a supply job at the colony for the Hydrogen neither holds.
#  4. With the Hydrogen in, the dome opens and the queued one starts; Cancel stops it and its materials go to the colony store.
# Ledger exact throughout.
#   python3 tools/tests/persist_domeq.py     (build the persistent copy first: python3 tools/build.py --persist)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
H="S.pilots.clipid1"
LED0="(()=>{const l=ledger();window._L0={};for(const e of RAWS)_L0[e]=l.tot[e];return 1})()"
LED="(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-_L0[e])>1e-6)b.push(e+':'+(l.tot[e]-_L0[e]).toFixed(2));return b.length?'DRIFT '+b.join(' '):'exact'})()"
async def body(K):
  K.C.on('response',lambda r:print('  404:',r.url) if r.status==404 else None)
  async def HJ(js):return json.loads(await K.Hh(js))
  # a Depot of the guest's and a Town colony of theirs a route away; the Depot holds gas, plate and the coils' parts
  r=await HJ("""(()=>{const P=%s;const sid=Object.keys(DEF).find(s=>depCan(s));let R;runAs('clipid1',()=>{if(!coReady(P))coDefault(P);R=depMake(P,sid,{x:0,y:0,z:0},{},{})});
    const cs=Object.keys(PLANETS).find(s=>DEF[s]&&!coOf(s)&&pfSolid(s)&&s!==sid&&trPath(sid,s));let c;
    devLedger(()=>{R.stock={};inv.addAll(R.stock,{nt:40,hy:8,plate:100,wire:30,ir:30});c=coMake('player',cs,12,1,{food:300,plate:300,med:300});
      const T=S.econ.treasury;P.co.fund=1;P.co.w=P.co.w||'co_clipid1';T[P.co.w]=(T[P.co.w]||0)+200000;P.credits=(P.credits||0)+50000});
    c.pid='clipid1';c.okT=0;
    runAs('clipid1',()=>{P.ovs=P.ovs||ovOf(P)||{trait:'Expansionist',reserve:0};ovStart(P,'fly')});
    return JSON.stringify({sid,cs,col:c.id,max:coDomeMax(c),ov:!!P.ov,ai:ovfAi(P)})})()"""%H)
  print('setup',r)
  K.check('the guest owns a Depot, a Town colony and an overseer',r['max']==2 and r['ov'] and r['ai'],r)
  col=r['col'];await K.Hh(LED0)
  for i in range(30):
    if await K.G("!!(S.cols||[]).find(c=>c.id===%d)"%col):break
    await K.wait(1000)
  card=await K.G("(()=>coHtml(coById(%d),S.player))()"%col)
  K.check('guest: the Biodomes card offers Queue a biodome','Queue a biodome' in card,card[-600:])
  # 1. queue twice from the Company screen, then a third
  msgs=[]
  for i in range(3):
    await K.G("(()=>{if($('company').hidden)toggleCompany();coClick('domeq','%d:add');return 1})()"%col);await K.wait(2500);msgs.append(await K.G("coErr"))
  print('msgs',msgs)
  q=await HJ("(()=>{const c=coById(%d);return JSON.stringify({dome:!!c.dome,q:c.domeQ||0})})()"%col)
  K.check('host: the first queued dome started at once and one waits',q=={'dome':True,'q':1},q)
  K.check('the third is refused (a Town has room for two)','room for' in msgs[2],msgs)
  await K.wait(2000)
  card=await K.G("(()=>coHtml(coById(%d),S.player))()"%col)
  K.check('guest: the card shows the queue and Cancel','1 queued' in card and 'Cancel a queued one' in card,card[-700:])
  # 2. the minute's logistics
  a=await HJ("""(()=>{const c=coById(%d);c.dqT=0;coDomeTick(c);const t=(S.traders||[]).find(t=>t.key==='cdome:'+c.id);const R=S.stations[%s];
    return JSON.stringify({load:t?t.load:null,st:c.dqSt,dep:{coil:R.stock.coil||0,plate:R.stock.plate||0,nt:R.stock.nt||0,hy:R.stock.hy||0}})})()"""%(col,json.dumps(r['sid'])))
  print('logistics',a)
  K.check('the coils were fabricated and a hauler carries the materials',a['load'] and a['load'].get('coil')==12 and a['load'].get('nt')==30 and not a['load'].get('plate') and a['load'].get('hy')==8,a)
  K.check('the Depot\'s plate stays (the colony store held enough)',a['dep']['plate']>=90,a['dep'])
  # 3. the overseer's supply job for the missing Hydrogen
  j=await HJ("""(()=>{const P=%s;runAs('clipid1',()=>{if(!P.ov)ovStart(P,'fly');ovColTick(P)});const c=coById(%d);return JSON.stringify(pjList().filter(j=>j.sid===ccKey(c)&&j.kind==='supply').map(j=>j.item+':'+j.n))})()"""%(H,col))
  K.check('the overseer posted a supply job at the colony for the Hydrogen',any(x.startswith('hy:') for x in j) and not any(x.startswith('nt:') for x in j),j)
  # the hauler docks
  d=await HJ("""(()=>{const c=coById(%d),t=(S.traders||[]).find(t=>t.key==='cdome:'+c.id);if(t){haulArrive(t);S.traders=S.traders.filter(x=>x!==t)}coDomeTick(c);return JSON.stringify({left:coDomeLeft(c),inn:c.dqIn||null})})()"""%col)
  K.check('the dome took the delivered materials; only Hydrogen is left',d['left']=={'hy':12} and not d['inn'],d)
  # 4. the Hydrogen arrives (moved from a power's warehouse): the dome opens and the queued one starts
  o=await HJ("""(()=>{const c=coById(%d),st=S.econ.stock[FAC_IDS.find(f=>(S.econ.stock[f].hy||0)>=12)];inv.add(c.store,'hy',inv.take(st,'hy',12));coDomeTick(c);coDomeTick(c);return JSON.stringify({domes:c.domes||0,dome:!!c.dome,q:c.domeQ||0})})()"""%col)
  K.check('the dome opened and the queued one started',o=={'domes':1,'dome':True,'q':0},o)
  await K.wait(2500)
  await K.Hh("(()=>{const c=coById(%d);inv.add(c.dome.got,'nt',inv.take(c.store,'nt',Math.min(5,c.store.nt||0)));return 1})()"%col)
  await K.G("(()=>{if($('company').hidden)toggleCompany();coClick('domeq','%d:cancel');return 1})()"%col);await K.wait(2500)
  x=await HJ("(()=>{const c=coById(%d);return JSON.stringify({dome:!!c.dome,domes:c.domes})})()"%col)
  K.check('Cancel stops the dome under way',x=={'dome':False,'domes':1},[x,await K.G("coErr")])
  led=await K.Hh(LED);K.check('ledger exact through the queue',led=='exact',led)
pkit_run(body)
