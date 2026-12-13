# Colony extraction by world type on the galaxy server (Matt, 13 Dec 2026; src/persist/1541_colextract.js).
#  - jungle worlds hold a Vantium seam (the guest's copy names the same site); the ledger stays exact
#  - a gas giant colony's well pumps fill its store from the wells (more with a Refinery), burn fuel and plate; the guest's card says so
#  - ocean worlds: room for 14,000 t of Biomass, and an ocean colony farms 50% more Food
#  - rich sites run dry for good; ordinary deposits and vents refill from the drift; the ledger stays exact throughout
#   python3 tools/tests/persist_colextract.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
LD="(()=>{const L=ledger(),d={};for(const e of RAWS){const x=Math.round(L.tot[e]-S.ledger0.tot[e]);if(x)d[e]=x}return JSON.stringify(d)})()"
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def HJ(js):return json.loads(await Hh(js))
  async def GJ(js):return json.loads(await G(js))
  h=await HJ("""(()=>{const o={};for(const sid in PLANETS){if(PLANETS[sid].type!=='jungle')continue;o[sid]=prSites(sid).filter(s=>s.xk).map(s=>[s.xk,s.k,s.x,s.z,s.i,prWhat(s)])}
    return JSON.stringify({o,glen:S.glen,v:S.ceV||0,bio:Object.keys(S.bio||{}).filter(s=>PLANETS[s].type==='ocean').map(s=>S.bio[s].cap),a0:Object.values(S.pres).flat().filter(s=>!s.m&&!(s.a0>0)).length})})()""")
  chk('every jungle world has one Vantium seam',len(h['o'])>=1 and all(len(v)==1 and v[0][0]=='seam' and v[0][1]=='nu' and v[0][5]=='Vantium seam' for v in h['o'].values()),h)
  chk('ocean worlds have room for 14,000 t of Biomass',h['bio'] and all(c>=14000 for c in h['bio']),h)
  chk('every deposit knows its first size',h['a0']==0,h)
  chk('the ledger is exact with the seams',not json.loads(await Hh(LD)),await Hh(LD))
  await K.wait(3000)
  g=await GJ("""(()=>{const o={};for(const sid in PLANETS){if(PLANETS[sid].type!=='jungle')continue;o[sid]=prSites(sid).filter(s=>s.xk).map(s=>[s.xk,s.k,s.x,s.z,s.i,prWhat(s)])}return JSON.stringify(o)})()""")
  chk('the guest has the same seams',all(g.get(s)==h['o'][s] for s in h['o']),{'g':g,'h':h['o']})
  # a gas giant colony of the guest's at City
  r=await HJ("""(()=>{const sid=Object.keys(PLANETS).find(s=>PLANETS[s].type==='gas'&&!coOf(s))||Object.keys(PLANETS).find(s=>PLANETS[s].type==='gas');let c=coOf(sid);
    devLedger(()=>{if(!c)c=coMake('player',sid,40,2,{});for(const k of['food','plate','med','fcell'])inv.add(c.store,k,900)});c.owner='player';c.pid='clipid1';c.stage=2;c.pop=40;c.role=null;c.role2=null;c.unrest=0;c.sabDark=0;c._own='player';
    for(const s of prSites(sid))if(s.rig){S.rigs=S.rigs.filter(R=>R.id!==s.rig);s.rig=null}
    const gas=()=>GASES.reduce((t,g)=>t+(c.store[g]||0),0),wells=()=>prSites(sid).reduce((t,s)=>t+prAmt(s),0),pl=()=>c.store.plate||0;
    const run=()=>{const a=gas(),w=wells(),p=pl();for(let i=0;i<360;i++){coTick(c);c.pop=40;c.stage=2;c.unrest=0}return{g:gas()-a,w:w-wells(),p:p-pl(),n:cePumps(c),st:c.ceSt}};
    const A=run();c.role='refinery';const B=run();c.role=null;return JSON.stringify({col:c.id,sid,A,B})})()""")
  A,B=r['A'],r['B']
  chk('a City on a gas giant runs 2 pumps and fills its store from the wells',A['n']==2 and A['g']>=600 and A['w']>=A['g'] and A['st']=='running',r)
  chk('the pumps take Alloy Plate for upkeep',A['p']>0,r)
  chk('a Refinery adds a pump',B['n']==3,r)
  chk('the ledger is exact through the pumps',not json.loads(await Hh(LD)),await Hh(LD))
  col=r['col']
  for _ in range(20):
    if await G("(S.cols||[]).some(c=>c.id===%s&&c.pid==='clipid1')"%col):break
    await K.wait(1000)
  await G("(()=>{if(S.player.docked)undock();return 1})()")
  await K.wait(3000)
  g=await GJ(f"""(()=>{{const c=coById({col});const el=$('company');el.hidden=false;coTab='holdings';coSec='holdings';coSel='C:'+c.id;coHSub='status';renderCompany();
    const t=el.textContent,i=t.indexOf('Well pumps');return JSON.stringify({{ok:i>=0,s:t.slice(i,i+220)}})}})()""")
  chk('the guest\'s colony card shows the well pumps',g.get('ok'),g)
  # ocean: more Food from the Biomass
  o=await HJ("""(()=>{const sid=Object.keys(PLANETS).find(s=>PLANETS[s].type==='ocean');let c=coOf(sid);devLedger(()=>{if(!c)c=coMake('player',sid,30,1,{});for(const k of['food','plate','med','fcell'])inv.add(c.store,k,900)});
    c.stage=1;c.pop=30;c.unrest=0;c.sabDark=0;c.role=null;c.role2=null;const B=S.bio[sid];devLedger(()=>{B.amt=B.cap});
    const f0=c.store.food||0;let eat=0;for(let i=0;i<360;i++){eat+=coRate(c,'food')*coH();coTick(c);c.pop=30;c.stage=1;c.unrest=0}
    const made=(c.store.food||0)-f0+eat,base=CO.farm*30*coH()*360;return JSON.stringify({made,base,k:made/base,cap:B.cap})})()""")
  chk('an ocean colony farms about 50% more Food',1.4<=o['k']<=1.6,o)
  chk('the ledger is exact through the ocean farms',not json.loads(await Hh(LD)),await Hh(LD))
  # rich sites run dry; ordinary deposits and vents refill from the drift
  d=await HJ("""(()=>{const sid=Object.keys(PLANETS).find(s=>PLANETS[s].type==='jungle'),L=prSites(sid),seam=L.find(s=>s.xk==='seam'),dep=L.find(s=>!s.xk&&!s.m);
    const iceS=Object.keys(PLANETS).find(s=>PLANETS[s].type==='ice'),vent=prSites(iceS).find(s=>s.xk==='vent');const D=S.drift;
    let out={};devLedger(()=>{D[seam.k]=(D[seam.k]||0)+seam.amt;seam.amt=0;D[dep.k]=(D[dep.k]||0)+(dep.amt-10);dep.amt=10;if(vent){D[vent.k]=(D[vent.k]||0)+(vent.amt-5);vent.amt=5}});
    devLedger(()=>{D[seam.k]=(D[seam.k]||0)+2000;D[dep.k]=(D[dep.k]||0)+2000;if(vent)D[vent.k]=(D[vent.k]||0)+200});
    S.ledger0=ledger();const v0=vent?vent.amt:0;for(let i=0;i<30;i++){if(vent){D[vent.k]=(D[vent.k]||0)+10;S.ledger0.tot[vent.k]+=10}ceRefill();prSettle()}
    return JSON.stringify({seam:seam.amt,seamName:prWhat(seam),dep:dep.amt,vent:vent?vent.amt-v0:null,ventName:vent?prWhat(vent):''})})()""")
  chk('a worked-out Vantium seam stays dry and says so',d['seam']==0 and d['seamName']=='Vantium seam (run dry)',d)
  chk('an ordinary deposit refills from the drift',d['dep']>=30,d)
  chk('a gas vent refills from the drift',d['vent'] is None or d['vent']>=60,d)
  chk('the ledger is exact through the refills',not json.loads(await Hh(LD)),await Hh(LD))
pkit_run(body,gport='hp')
