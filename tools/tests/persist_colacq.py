# Acquiring a colony by business or by diplomacy, for a guest on the galaxy server (Matt, 13 Dec 2026: "There should be a
# diplomatic way to acquire one and yes also a business econ way to acquire one"; src/persist/1514_colacq.js).
#  - Buy: a power's colony in a system whose base the guest holds, from the Company screen's base Status view: the price leaves
#    the company treasury, reaches the power's, the colony and its store are the company's, the ledger is exact. Locked, with
#    why, where the guest does not hold the base.
#  - Cession: at an open audience with Halcyon's leader, the guest asks for a Halcyon colony in a system they hold, with
#    compensation: Influence and the compensation are paid only once granted.
#  - The AI: a power holding an independent colony's system buys it from the Compact.
#  - The deed broker prices a system's colony at the same worth.
#   python3 tools/tests/persist_colacq.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
SETUP="""(()=>{const out={};runAs('clipid1',()=>{devLedger(()=>{const P=S.player;coDefault(P);P.co.fund=1;P.co.w='co_clipid1';S.econ.treasury[P.co.w]=(S.econ.treasury[P.co.w]||0)+20000000;
    P.sworn=null;P.decl={name:'Test Free Company',T:S.T};P.decl.inf=100;P.decl.infV=1});
  const P=S.player,used=new Set((S.cols||[]).map(c=>c.sid)),L=Object.keys(PLANETS).filter(s=>DEF[s]&&!used.has(s)&&pfSolid(s)&&!DEF[s].home&&!FAC_IDS.some(f=>FAC_HOME(f)===s));
  // three systems: A (the guest's base, Varkesh's colony: bought), B (the guest's base, Halcyon's colony: ceded), C (Varkesh's base, an independent colony: no base, then the AI)
  const[A,B,C]=L;out.sids=[A,B,C];
  for(const s of[A,B])devLedger(()=>{const R=S.stations[s];if(R){R.kind='depot';R.hull=R.hull||2000;dlGive(R,P,true)}else depMake(P,s,stationSite(s),{},{})});
  S.stations[B].pst=1;S.stations[B].bld=S.stations[B].bld||[];
  devLedger(()=>{const R=S.stations[C]||makeStation(C,'varkesh','depot',stationSite(C),{});R.owner='varkesh';R.kind='depot';R.hull=R.hull||2000;delete R.pid});out.st=[A,B,C].map(s=>S.stations[s]&&[S.stations[s].owner,S.stations[s].pid])
  let a,b,c;devLedger(()=>{a=coMake('varkesh',A,12,1,{food:120,plate:80,med:40});b=coMake('halcyon',B,6,1,{food:60,plate:40});c=coMake('neutral',C,4,0,{food:30})});
  for(const x of[a,b,c]){x._own=x.owner;x.loy=60;x._uSet=x.unrest=.4}
  out.ids=[a.id,b.id,c.id];standAdd('varkesh',20,'test',P);standAdd('halcyon',40,'test',P)});return JSON.stringify(out)})()"""
async def body(K):
  async def J(js):return json.loads(await K.G(js))
  async def HJ(js):return json.loads(await K.Hh(js))
  o=json.loads(await K.Hh(SETUP));A,B,C=o['sids'];ia,ib,ic=o['ids']
  K.check('three systems and colonies set up',all(o['sids']) and all(o['ids']),o)
  await K.wait(6000)
  # the Company screen: the base at A shows its system's colony and a live Buy button
  g=await J(f"""(()=>{{const b=uxBases(S.player).find(x=>x.R&&x.R.sid==={json.dumps(A)});coHSub='status';const h=b?uxBaseView(S.player,b,false):'';
    const i=h.indexOf('data-act="cobuy"');return JSON.stringify({{ok:!!b,h:h.slice(Math.max(0,h.indexOf('Colony in this system'))),btn:i>=0?h.slice(i,i+120):''}})}})()""")
  K.check('the base Status view shows the colony in its system',g['ok'] and 'Colony in this system' in g['h'] and 'Acquire this colony' in g['h'],g['h'][:300])
  K.check('its Buy button is live',g['btn'] and 'disabled' not in g['btn'],g['btn'])
  K.check('and it names the diplomatic route','cession' in g['h'],g['h'][:600])
  # locked where the guest holds no base (C), saying why
  g=await J(f"(()=>{{const c=coById({ic});return JSON.stringify({{w:cqBuyWhy(S.player,c),h:cqCard(c,S.player)}})}})()")
  K.check('a colony in a system you do not hold: locked, saying why',"won't sell it from under their guns" in g['w'] and 'disabled' in g['h'],g['w'])
  pr=await K.Hh(f"cqPrice(coById({ia}))");wk=await K.Hh(f"cqWorth(coById({ia}))")
  K.check('a power asks 1.5x the worth, and the worth is hours of its tax',pr>=wk*1.4 and wk>=10*1200*12*0.99,[pr,wk])
  t0=await K.Hh("Math.floor(S.econ.treasury.co_clipid1)");v0=await K.Hh("Math.floor(S.econ.treasury.varkesh)")
  await K.G(f"(()=>{{$('company').hidden=false;coClick('cobuy','{ia}');return 1}})()");await K.wait(3500)
  s=await HJ(f"(()=>{{const c=coById({ia});return JSON.stringify({{o:c.owner,pid:c.pid,st:c.store,loy:c.loy,t:Math.floor(S.econ.treasury.co_clipid1),v:Math.floor(S.econ.treasury.varkesh)}})}})()")
  K.check('bought: the colony is the guest\'s company\'s',s['o']=='player' and s['pid']=='clipid1',s)
  K.check('its store stays with it',s['st'].get('plate',0)>=80 and s['st'].get('food',0)>=50,s['st'])
  K.check('the price left the company treasury (give or take upkeep in the same seconds)',abs((t0-s['t'])-pr)<pr*.01,[t0,s['t'],pr])
  K.check('and reached Varkesh\'s treasury',abs((s['v']-v0)-pr)<pr*.02,[v0,s['v'],pr])
  K.check('loyalty kept at least Content',s['loy']>=40,s['loy'])
  e=await K.G("(coErr&&coErr!=='Working…'?coErr:'')||dockErr||''");K.check('the guest is told',e.startswith('✓') or 'yours' in e.lower(),e)
  # the guest's own colony list shows it
  g=await K.G(f"String(uxCols(S.player).some(c=>c.id==={ia}))");K.check('the guest\'s Holdings list it',g=='true',g)
  # cession at an audience with Halcyon's leader, at the Halcyon station the guest is docked at
  await K.Hh("""(()=>{const P=S.pilots.clipid1,L=leaderOf('halcyon');L.traits=['Patient','Cautious','Honourable','Mercantile'];L.ship.alive=true;L.ship.sid=P.sector;
    P.aud=P.aud||{};P.aud.halcyon={sid:P.sector,stage:'here',T:S.T,eta:S.T,until:S.T+600,next:0};L.ship.aud={pk:'clipid1',sid:P.sector,eta:S.T,until:S.T+600};return 1})()""")
  await K.wait(6000)
  g=await J("(()=>{const c=dockCtx();return JSON.stringify({h:c?audHtml(c,S.player):'',dk:S.player.docked})})()")
  K.check('the audience panel offers the cession','Cession of a colony' in g['h'] and f'data-arg="halcyon:{ib}:1"' in g['h'],g['h'][-900:])
  i0=await K.Hh("S.pilots.clipid1.decl.inf");t0=await K.Hh("Math.floor(S.econ.treasury.co_clipid1)");h0=await K.Hh("Math.floor(S.econ.treasury.halcyon)")
  comp=await K.Hh(f"cqComp(coById({ib}))");inf=await K.Hh(f"cqInf(coById({ib}))")
  got=False;msgs=[]
  for _ in range(6):
    await K.G(f"(()=>{{dockClick('cocede','halcyon:{ib}:1');return 1}})()");await K.wait(3000)
    m=await K.Hh(f"(()=>{{const c=coById({ib});return JSON.stringify({{o:c.owner}})}})()");msgs.append(await K.G("dockErr||''"))
    if json.loads(m)['o']=='player':got=True;break
    await K.Hh(f"(()=>{{const A=S.pilots.clipid1.aud.halcyon;if(A.cd)delete A.cd['cede{ib}'];return 1}})()")
  K.check('Halcyon cedes the colony',got,msgs)
  s=await HJ(f"(()=>{{const c=coById({ib});return JSON.stringify({{o:c.owner,pid:c.pid,inf:S.pilots.clipid1.decl.inf,t:Math.floor(S.econ.treasury.co_clipid1),h:Math.floor(S.econ.treasury.halcyon)}})}})()")
  K.check('it is the guest faction\'s',s['pid']=='clipid1',s)
  K.check('Influence paid once',abs((i0-s['inf'])-inf)<2,[i0,s['inf'],inf])
  K.check('compensation paid once, to Halcyon',abs((t0-s['t'])-comp)<comp*.02 and abs((s['h']-h0)-comp)<comp*.05,[t0,s['t'],h0,s['h'],comp])
  st=await J("(()=>{const A=ACTS.find(a=>a.n===6),s=A.steps.find(x=>x[0]==='vi_acq');return JSON.stringify({has:!!s,v:s?stStepVal(S.player,s):null,how:A2_HOW.vi_acq?A2_HOW.vi_acq(S.player)[0]:''})})()")
  K.check('Act VI has the step, and it counts for the guest',st['has'] and st['v'] and st['v']['ok'] and 'Buy it' in st['how'],st)
  # the AI: Varkesh holds C, buys the independent colony from the Compact
  s=await HJ(f"""(()=>{{const n0=Math.floor(S.econ.treasury.neutral||0);devLedger(()=>{{S.econ.treasury.varkesh=(S.econ.treasury.varkesh||0)+5e7}});const p=CQ.aiP;CQ.aiP=1;try{{cqAiTick()}}finally{{CQ.aiP=p}}
    const c=coById({ic});return JSON.stringify({{o:c.owner,n:Math.floor(S.econ.treasury.neutral||0)-n0,log:(S.cqLog||[]).slice(-1)[0]||null}})}})()""")
  K.check('Varkesh buys the independent colony in its system',s['o']=='varkesh' and s['log'] and s['n']==s['log']['pr'],s)
  # the deed broker values a colony the same way
  s=await HJ(f"(()=>{{const R=S.stations[{json.dumps(C)}];return JSON.stringify({{d:dlColVal(R),w:cqWorth(coById({ic}))}})}})()")
  K.check('a deed prices its colony at the same worth',s['d']==s['w'] and s['d']>0,s)
  await K.ledger('after buying and ceding colonies')
pkit_run(body,gport='hp',gfac='halcyon')
