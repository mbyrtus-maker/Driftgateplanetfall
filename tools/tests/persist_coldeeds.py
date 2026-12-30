# A deed broker at a colony you can buy, for a guest on the galaxy server (Matt, 21 Dec 2026: "There should just be a deeds
# person at the colony like there is in stations"; src/persist/1958_coldeeds.js).
#  - A power's colony has a Deed broker on foot; landed there, its colony walk places him; his panel sells this colony with a live
#    Buy where the guest holds the system's base, and locked, saying why, where they don't.
#  - Buy from him, landed at the colony: the server sells it (cobuy's price and rules), the price leaves the company treasury.
#   python3 tools/tests/persist_coldeeds.py     (build the persistent copy first)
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
  K.check('systems and colonies set up',all(o['sids']) and all(o['ids']),o)
  await K.wait(6000)
  pan="(()=>{{const c=coById({id}),H={{c,site:CW_SITE,vdi:DL.vi}},v=vdVendors(vdPlace(H)).find(x=>x.i===DL.vi),h=vdHtml(H),i=h.indexOf('data-arg=\"cb:');return JSON.stringify({{v:v&&v.name,h:h.replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ').slice(0,400),btn:i>=0?h.slice(i,i+80):''}})}})()"
  g=await J(pan.format(id=ia))
  K.check('a power\'s colony has a Deed broker',g['v']=='Deed broker',g)
  K.check('he sells this colony with a live Buy where the guest holds the base',g['btn'] and 'disabled' not in g['btn'] and 'Deed broker' in g['h'],g)
  g=await J(pan.format(id=ic))
  K.check('where the guest holds no base: locked, saying why','disabled' in g['btn'] and "won't sell it from under their guns" in g['h'],g)
  # land the guest at colony A (on the server and on their screen), walk it: the broker is placed
  await K.Hh(f"(()=>{{const Q=S.pilots.clipid1;Q.docked='col';Q.colId={ia};Q.sector={json.dumps(A)};return 1}})()")
  await K.wait(2500)
  w=await J(f"(()=>{{const P=S.player;P.docked='col';P.colId={ia};let m='';try{{m=cwEnter()}}catch(e){{m='ERR '+e}}const H=LR;const s=H&&(H.st||[]).find(s=>s.vdi===DL.vi);return JSON.stringify({{m:String(m||''),in:!!H,c:H&&H.c&&H.c.id,broker:!!s,name:s&&s.name}})}})()")
  K.check('his stall is in the colony walk',w['in'] and w['broker'],w)
  try:await K.G("(()=>{try{lrExit&&lrExit()}catch(e){}return 1})()")
  except Exception:pass
  t0=await K.Hh("Math.floor(S.econ.treasury.co_clipid1)");pr=await K.Hh(f"cqPrice(coById({ia}))")
  await K.G(f"(()=>{{netSend({{t:'act',act:'vdbuy',arg:'col:{ia}|'+DL.vi+'|cb:{ia}'}});return 1}})()");await K.wait(3500)
  s=await HJ(f"(()=>{{const c=coById({ia});return JSON.stringify({{o:c.owner,pid:c.pid,t:Math.floor(S.econ.treasury.co_clipid1)}})}})()")
  K.check('bought from the broker: the colony is the guest\'s company\'s',s['o']=='player' and s['pid']=='clipid1',s)
  K.check('the price left the company treasury',abs((t0-s['t'])-pr)<pr*.01,[t0,s['t'],pr])
  g=await J(f"(()=>{{const c=coById({ia});return JSON.stringify({{own:c.owner,vd:!!vdPlace({{c,site:CW_SITE}})}})}})()")
  K.check('your own colony has no broker selling it',not g['vd'],g)
  await K.ledger('after buying a colony from the broker')
pkit_run(body,gport='hp',gfac='halcyon')
