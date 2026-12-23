# Colony income tapers with size, and three faults (Matt, 22 Dec 2026; src/persist/1985_colbalance.js), on the galaxy server with a guest:
#  - tax per head: 1,200 / 600 / 300 cr per thousand; a Metropolis's hour of tax lands in the guest's books; ledger exact
#  - a Loyal colony with every need stocked pays its extra tenth; a Content one does not
#  - a Bazaar's luxury trade pays 30 (40); a colony's worth follows the taper
#  - a power's gas rig works while any one gas is short, and still stops when all are stocked
#  - a base's own miners keep on when only its reserves fill the store, and still stop at 400 t above them
#  - the guest's own colony screen gives the bands
#   python3 tools/tests/persist_colbalance.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def HJ(js):return json.loads(await Hh(js))
  LD="(()=>{const L=ledger(),d={};for(const e of RAWS){const x=Math.round(L.tot[e]-S.ledger0.tot[e]);if(x)d[e]=x}const c=Math.round(L.credits-S.ledger0.credits);if(c)d.cr=c;return JSON.stringify(d)})()"
  r=await HJ("JSON.stringify([25,80,120,200,320].map(cblTax))")
  chk('the bands',r==[30000,63000,75000,99000,135000],r)
  # one hour of ticks by hand, population held (growth would move it)
  m=await HJ("""(()=>{const out={},g0=CO.grow;S.ledger0=ledger();CO.grow=0;
    const mk=(pop,stage,loy,role)=>{const sid=Object.keys(PLANETS).find(s=>DEF[s]&&!coOf(s)&&(role==='merc'?PLANETS[s].type==='ocean':pop>120?PLANETS[s].type==='jungle'||PLANETS[s].type==='gas':pfSolid(s)));let c;
      devLedger(()=>{c=coMake('player',sid,pop,stage,{});for(const k of coNeeds(c))c.store[k]=90000;if(role)for(const k of XS.rare)c.store[k]=900});
      c.pid='clipid1';c._own='player';c.loy=loy;c._uSet=c.unrest=1-loy/100;c.okT=0;c.role=role||null;c.roleOff=0;c.domes=0;return c};
    const run=(c)=>{const p0=c.paid||0,l=c.loy;for(let k=0;k<360;k++){coTick(c);c.loy=l;c._uSet=c.unrest=1-l/100}return(c.paid||0)-p0};
    const a=mk(200,3,60),b=mk(200,3,95),d=mk(25,1,60),e=mk(200,3,60,'merc');out.id=a.id;
    out.content=run(a);out.loyal=run(b);out.town=run(d);out.baz=run(e);out.lux=e.luxPaid||0;out.tax=CO.tax;out.pops=[a.pop,b.pop,d.pop,e.pop];CO.grow=g0;
    out.worth=cqWorth(a)-cqStoreVal(a);out.hrs=CQ.hrs;return JSON.stringify(out)})()""")
  near=lambda v,w:abs(v-w)<=w*.01+2
  chk('a Content Metropolis of 200,000 pays 99,000 an hour',near(m['content'],99000),m)
  chk('a stocked Loyal one pays a tenth more',near(m['loyal'],108900),m)
  chk('a Town of 25,000 still pays 30,000',near(m['town'],30000),m)
  chk('the Bazaar\'s luxury trade pays 40 a thousand for each rare good at a Metropolis',near(m['lux'],24000),m)
  chk('the base rate is left as it was',m['tax']==1200,m)
  chk('its worth follows its tax',m['worth']>=99000*m['hrs']*.99,m)
  chk('ledger exact',await Hh(LD)=='{}',await Hh(LD))
  # a power's gas rig
  r=await HJ("""(()=>{const f='halcyon',st=S.econ.stock[f];let sid,s;for(const x in PLANETS){if(!DEF[x])continue;s=prSites(x).find(q=>q.m&&!q.rig&&Object.keys(q.m).filter(g=>q.m[g]>50).length>1);if(s){sid=x;break}}
    const gs=Object.keys(s.m).filter(g=>s.m[g]>0),R={id:S.nextId++,sid,owner:f,kit:{},silo:{},acc:0};R.i=prSites(sid).indexOf(s);s.rig=R.id;let out={gs,ok:prSiteOf(R)===s};const keep={...st};
    devLedger(()=>{for(const g of gs)st[g]=PR.aiFull*gs.length*2;st[gs[0]]=0});devLedger(()=>{for(let i=0;i<30;i++)prRigWork(R)});out.short=R.st;out.got=invMass(R.silo);
    devLedger(()=>{st[gs[0]]=PR.aiFull*2;R.silo={};for(let i=0;i<30;i++)prRigWork(R)});out.full=R.st;out.got2=invMass(R.silo);devLedger(()=>{for(const g of gs)st[g]=keep[g]||0});s.rig=null;out.ai=PR.aiFull;return JSON.stringify(out)})()""")
  chk('a rig is on its site',r['ok'],r)
  chk('a gas rig works while one gas is at zero',r['got']>0 and 'idle' not in r['short'],r)
  chk('and stops when every gas is stocked',r['got2']==0 and 'stores full' in r['full'],r)
  # a base's own miners, out of view
  r=await HJ("""(()=>{const sid=SECTOR_DEFS.map(d=>d.id).find(id=>!S.stations[id]&&!WORLDS[id]&&!OUT_BY_SECTOR[id]&&canBuildIn(id,'player')&&S.sectors[id].ast.reduce((a,x)=>a+oreTotal(x),0)>2000);const P=S.pilots.clipid1;let R;
    devLedger(()=>{R=depMake(P,sid,{x:0,y:0,z:3000},{frame:2},{plate:150,wire:40});R.pid='clipid1';for(const e of RAWS){R.stock[e]=150;R.sell[e]=1e6}});mrTick();for(let i=0;i<3;i++){const ro=S.mrs['S.'+sid];if(ro)ro.t=0;mrTick()}
    // ore cut from this system's rocks (its store also moves: the base makes goods and feeds its people from it)
    const out={work:mrWork('S.'+sid)},o=extract;let q=0;extract=function(s){const g=o.apply(this,arguments);if(s===S.sectors[sid]&&arguments.length===2)for(const k in g)q+=g[k];return g};S.ledger0=ledger();
    try{for(let i=0;i<60;i++)strategicTick();out.mined=q;q=0;for(let i=0;i<60;i++){devLedger(()=>{for(const e of RAWS)R.sell[e]=150;R.stock.fe=150+600});strategicTick()}out.over=q}finally{extract=o}return JSON.stringify(out)})()""")
  chk('reserves alone no longer stop the base\'s miners',r['work']>0 and r['mined']>50,r)
  chk('400 t above the reserves still does',r['over']==0,r)
  # traders at a base: 20 t of each good a call, 40 with a Cargo terminal (1988_tradelot.js)
  r=await HJ("""(()=>{const R=Object.values(S.stations).find(R=>R&&R.owner==='player'&&R.pid==='clipid1'),out={},keep=[R.pst,R.bld],T0={};S.ledger0=ledger();
    const one=()=>{let m=0;for(let i=0;i<200&&!m;i++){devLedger(()=>{R.stock.fe=5000;R.sell={fe:150};R.buy={};for(const f of FAC_IDS)S.econ.treasury[f]=Math.max(S.econ.treasury[f]||0,1e6)});depTradeTick();m=5000-R.stock.fe}return m};
    R.pst=0;R.bld=[];out.depot=one();R.pst=1;R.bld=['storage'];out.term=one();[R.pst,R.bld]=keep;return JSON.stringify(out)})()""")
  chk('a trader takes 20 t of a good at a Depot, 40 with a Cargo terminal',r=={'depot':20,'term':40},r)
  chk('ledger exact after the trades',await Hh(LD)=='{}',await Hh(LD))
  # the guest's own screen
  t=''
  for _ in range(20):
    t=await G("(()=>{const c=(S.cols||[]).find(c=>c.id===%s);return c?trCard(c,S.player).replace(/<[^>]*>/g,' '):''})()"%m['id'])
    if t:break
    await K.wait(1000)
  chk('the guest\'s colony screen gives the bands and the tapered tax','1,200 cr per 1,000 people for the first 25,000' in t and '300 cr per 1,000 people beyond 80,000' in t and '99,' in t,t)
  chk('the role text gives the new pay','30 (40) cr' in await G("ROLE_D.merc"))
if __name__=='__main__':pkit_run(body)
