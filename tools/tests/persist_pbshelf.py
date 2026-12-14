# A guest through the real galaxy server (pkit.py): makers ship parts to a pilot's own base and the pilot buys them there
# (src/persist/1556_pbshelf.js; Matt, 14 Dec 2026: "I'd like to be able to purchase the makers parts that show up on my station").
#  - the guest's Depot is on every maker's list of shelves (systems only), a Station's every line; a Hostile power's makers skip it
#  - a maker plans a shipment to it, its freighter flies and lands it on the base's makers' shelf (not the Depot store)
#  - docked there, Trade → Makers' shelf lists it; Buy moves it to the Depot store, the guest pays the maker's share (list less
#    the 15% dues), the maker's books count a sale at the base; a Lab world in the system takes its discount off
#  - a razed base spills its shelf with its store; the ledger stays exact throughout
#   python3 tools/tests/persist_pbshelf.py     (build the persistent copy first; DG_OUT=<dir> saves screenshots)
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
  sec=await G("S.player.sector")
  sid=await Hh("""(()=>{const L=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&PLANETS[id]&&!coOf(id)&&!DEF[id].home&&canBuildIn(id,'player'));
    return L.sort((a,b)=>HOP[%s][a]-HOP[%s][b])[0]})()"""%(J(sec),J(sec)))
  chk('a free system: %s'%sid,bool(sid),sid)
  await K.undock()
  chk('flew there',await K.goto(sid),await G("S.player.sector"))
  bid=await Hh("""(()=>{const sid=%s;let R;runAs('clipid1',()=>{const P=S.player;P.credits=Math.max(P.credits,200000);devLedger(()=>{R=depMake(P,sid,stationSite(sid),{},{fe:20})})});depEnt(R);return R.sid})()"""%J(sid))
  # whom it serves
  sv=await HJ("""(()=>{const R=S.stations[%s],o={};const ms=Object.keys(MAKERS).filter(m=>ceAlive(m)&&mkAtHome(m));o.n=ms.length;
    o.dest=ms.filter(m=>syfDests(m).includes(R)).length;const m=ms[0],ls=syfAll(m);o.m=m;
    o.sysDepot=ls.filter(id=>ITEMS[id].sys).every(id=>syfServes(m,R,id));o.partDepot=ls.filter(id=>!ITEMS[id].sys).some(id=>syfServes(m,R,id));
    R.pst=1;o.partSta=ls.filter(id=>!ITEMS[id].sys).every(id=>syfServes(m,R,id));
    const fm=ms.find(x=>FAC_IDS.includes(MAKERS[x].home)),P=S.pilots.clipid1,f=MAKERS[fm].home,was=(P.stand=P.stand||{})[f];P.stand[f]=-60;o.hostile=syfServes(fm,R,syfAll(fm)[0]);P.stand[f]=was;
    o.other=syfServes(m,S.stations[FAC_HOME('halcyon')],syfAll(m)[0])!==undefined;return JSON.stringify(o)})()"""%J(bid))
  chk('every maker counts the base among its shelves',sv['dest']==sv['n'] and sv['n']>0,sv)
  chk('a Depot gets the makers\' systems, not their parts',sv['sysDepot'] and not sv['partDepot'],sv)
  chk('a Station gets every line',sv['partSta'],sv)
  chk('a power the owner is Hostile with skips the base',sv['hostile']==False,sv)
  await K.ledger('base made')
  # one maker's shipment, planned and flown by its own freighter, lands on the shelf
  sh=await HJ("""(()=>{const R=S.stations[%s],o={};let m=null,p=null;const ms=Object.keys(MAKERS).filter(x=>ceAlive(x)&&mkAtHome(x));
    S.syf=S.syf||{};for(const x of ms){const q=syfPlanOut(x);if(q&&q.to===R.sid){m=x;p=q;o.planned=1;break}}
    if(!p){for(const x of ms){const H=mkAtHome(x);for(const id of syfAll(x)){const gid=syfGid(x,id);if(gid&&(mkStock(H)[gid]||0)>0&&syfServes(x,R,id)){m=x;p={from:H.sid,to:R.sid,load:{[gid]:1}};break}}if(m)break}}
    if(!p)return JSON.stringify({err:'no maker stock'});o.m=m;o.load=p.load;
    const j=mfjPost(m,'out',p.from,p.to,p.load,false);S.econ.treasury[ceW(m)]=Math.max(S.econ.treasury[ceW(m)]||0,ceT(m));
    const ok=mfjNpc(j);o.npc=ok;if(ok)mfjDrop(j);const t=(S.traders||[]).find(x=>x.syf&&x.syf.m===m&&x.to===R.sid);o.tr=!!t;o.store0=JSON.stringify(R.stock);
    if(t)haulArrive(t);o.shelf=R.mkc||{};o.store=R.stock;return JSON.stringify(o)})()"""%J(bid))
  chk('a maker\'s freighter took the shipment',sh.get('npc') and sh.get('tr'),sh)
  k0=list(sh.get('load',{}).keys())[0] if sh.get('load') else None
  chk('it landed on the makers\' shelf, not the Depot store',k0 and sh['shelf'].get(k0,0)>=1 and k0 not in sh['store'],sh)
  await K.ledger('after the shipment landed')
  # left to themselves, the makers' ticks post shipments to the base
  nat=await HJ("""(()=>{const R=S.stations[%s];let n=0,err=0;const T0=S.T;for(const m in S.syf||{})if(S.syf[m]&&S.syf[m].t)S.syf[m].t=0;
    try{for(let i=0;i<3;i++){syfTick();for(const m in S.syf||{})if(S.syf[m]&&S.syf[m].t)S.syf[m].t=0}}catch(e){err=String(e)}
    n=mfjAll().filter(j=>j.k==='out'&&j.to===R.sid).length;return JSON.stringify({n,err,all:mfjAll().filter(j=>j.k==='out').length})})()"""%J(bid))
  chk('the makers\' own ticks run with pilot bases on their lists (%s of %s shipments to it; a new galaxy\'s hubs come first)'%(nat['n'],nat['all']),not nat['err'] and nat['all']>0,nat)
  await K.ledger('after the makers\' ticks')
  # dock and buy
  pos=await HJ("(()=>{const E=WORLDS[%s]&&WORLDS[%s].stationEnt;return JSON.stringify(E?{x:E.x+(E.st&&E.st.radius||200)+150,y:E.y,z:E.z}:null)})()"%(J(sid),J(sid)))
  await G("(()=>{const p=W.player;p.x=%s;p.y=%s;p.z=%s;p.vx=p.vy=p.vz=0;return 1})()"%(pos['x'],pos['y'],pos['z']));await K.wait(2500)
  await G("(()=>{const P=S.player;P.docked='station';netSend({t:'dock',d:'station'});openDock('home');return 1})()");await K.wait(4000)
  tabs=await GJ("JSON.stringify(dockG.map(g=>[g[0],g[2].map(t=>t[0])]))")
  chk('Trade → Makers\' shelf is offered at the base',any(g[0]=='trade' and 'pbshelf' in g[1] for g in tabs),tabs)
  await G("(()=>{dockClick('tab','pbshelf');return 1})()");await K.wait(800)
  txt=await G("$('dBody').textContent")
  nm=await Hh("ITEMS[%s].name"%J(k0))
  chk('the shelf lists the part',nm in txt,txt[:400])
  await shot('makers_shelf.png')
  before=await HJ("""(()=>{const R=S.stations[%s],P=S.pilots.clipid1,m=ITEMS[%s].maker;let pay,list;runAs('clipid1',()=>{pay=pbsPay(R,%s,S.player);list=pbsList(R,%s,S.player)});
    return JSON.stringify({cr:P.credits,mk:ceT(m),sales:ceOf(m).sales.length,pay,list,shelf:R.mkc[%s]||0,store:R.stock[%s]||0})})()"""%(J(bid),J(k0),J(k0),J(k0),J(k0),J(k0)))
  await G("(()=>{$('dBody').querySelector('button[data-act=\"pbsbuy\"][data-arg=%s]').click();return 1})()"%J(k0))
  for i in range(30):
    await K.wait(500);after=await HJ("""(()=>{const R=S.stations[%s],P=S.pilots.clipid1,m=ITEMS[%s].maker;const c=ceOf(m),x=c.sales[c.sales.length-1];
      return JSON.stringify({cr:P.credits,mk:ceT(m),sales:c.sales.length,last:x,shelf:(R.mkc||{})[%s]||0,store:R.stock[%s]||0})})()"""%(J(bid),J(k0),J(k0),J(k0)))
    if after['shelf']!=before['shelf']:break
  chk('Buy moved the part from the shelf to the Depot store',after['shelf']==before['shelf']-1 and after['store']==before['store']+1,[before,after])
  chk('the guest paid the maker\'s share (list less 15%%): %s of %s'%(before['pay'],before['list']),before['cr']-after['cr']==before['pay'] and before['pay']<before['list'],[before,after])
  chk('the maker got it, booked as a sale at the base',after['mk']-before['mk']==before['pay'] and after['sales']==before['sales']+1 and after['last'][4]==bid,[before,after])
  msg=await G("dockErr");chk('the server says what was bought',msg.startswith('✓ Bought'),msg)
  await K.ledger('after the purchase')
  # a Lab world in the system takes its discount off
  lab=await HJ("""(()=>{const R=S.stations[%s],o={};runAs('clipid1',()=>{o.a=pbsPay(R,%s,S.player)});let c;devLedger(()=>{c=coMake('player',%s,20,1,{food:5})});c.pid='clipid1';c.role='lab';c.stage=2;
    runAs('clipid1',()=>{o.k=lbHere(S.player);o.b=pbsPay(R,%s,S.player)});return JSON.stringify(o)})()"""%(J(bid),J(k0),J(sid),J(k0)))
  chk('a Lab world nearby makes the shelf cheaper (%s → %s)'%(lab.get('a'),lab.get('b')),lab['k']>0 and lab['b']<lab['a'],lab)
  # someone else may not buy here
  bad=await Hh("""(()=>{const R=S.stations[%s];R.mkc=R.mkc||{};let r;R.pid='someoneelse';runAs('clipid1',()=>{r=pbsBuy(S.player,%s)});R.pid='clipid1';return r})()"""%(J(bid),J(k0)))
  chk('another pilot\'s base refuses',"your own base" in bad,bad)
  await K.ledger('after the Lab check')
  held=await HJ("""(()=>{const R=S.stations[%s];devLedger(()=>inv.add(R.mkc=R.mkc||{},%s,1));const st=JSON.stringify(R.stock);razeStation(%s,'halcyon');return JSON.stringify({up:!!S.stations[%s],shelf:(R.mkc||{})[%s]||0,same:JSON.stringify(R.stock)===st})})()"""%(J(bid),J(k0),J(bid),J(bid),J(k0)))
  chk('a new base that holds out keeps its shelf apart from its store',held['up'] and held['shelf']==1 and held['same'],held)
  # a razed base spills its shelf with its store
  await G("(()=>{dockTab='home';undock();return 1})()");await K.wait(3000)
  rz=await HJ("""(()=>{const R=S.stations[%s];let ok=true;try{devLedger(()=>razeStation(%s,'starve'))}catch(e){ok=String(e)}
    const cr=S.sectors[%s].crates.slice(-1)[0];return JSON.stringify({gone:!S.stations[%s],ok,has:!!(cr&&cr.inv[%s])})})()"""%(J(bid),J(bid),J(sid),J(bid),J(k0)))
  chk('a razed base spills its shelf into the salvage',rz['gone'] and rz['has'] and rz['ok']==True,rz)
  await K.ledger('after the base was razed')
pkit_run(body)
