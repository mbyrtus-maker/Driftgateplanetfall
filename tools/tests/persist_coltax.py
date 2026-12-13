# Colony taxes on the galaxy server (Matt, 13 Dec 2026: "I assume colony taxes pay into the treasury yet we don't see them as
# part of what's going on in the corporation"). A guest's colony pays its tax into that guest's company treasury, not the
# server's own pilot; the taxes the server's pilot was paid for it go back once; the guest's Overview → Income lists the colony
# and a "colony tax" line, and Summary's Last hour tile counts it (src/persist/1503_coltax.js).
#   python3 tools/tests/persist_coltax.py     (build the persistent copy first)
import json,os,re,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OPEN="(()=>{const el=$('company');el.hidden=false;uxGo('overview:%s');renderCompany();return $('coBody').textContent})()"
async def body(K):
  # the guest's company, its treasury open, and a City colony of theirs; the server's pilot holds some credits
  sid=await K.Hh("""(()=>{let r=null;runAs('clipid1',()=>{devLedger(()=>{const P=S.player;coDefault(P);P.co.fund=1;P.co.w='co_clipid1';S.econ.treasury[P.co.w]=(S.econ.treasury[P.co.w]||0)+50000})});
    const sid=Object.keys(PLANETS).find(s=>DEF[s]&&!coOf(s)&&pfSolid(s));let c;devLedger(()=>{c=coMake('player',sid,60,2,{food:400,plate:400,med:400});S.player.credits=(S.player.credits||0)+30000});
    c.pid='clipid1';c._own='player';c.loy=80;c.unrest=0;c._uSet=0;
    const s2=Object.keys(PLANETS).find(s=>DEF[s]&&!coOf(s)&&pfSolid(s));let d;devLedger(()=>{d=coMake('player',s2,20,1,{food:200,plate:200,med:200})});
    d.pid='clipid1';d._own='player';d.loy=33;d.unrest=.67;d._uSet=.67;return sid})()""")
  K.check('a guest colony was made',bool(sid),sid)
  h0=await K.Hh("Math.floor(S.player.credits)");t0=await K.Hh("Math.floor(S.econ.treasury.co_clipid1)")
  await K.wait(25000)
  h1=await K.Hh("Math.floor(S.player.credits)");t1=await K.Hh("Math.floor(S.econ.treasury.co_clipid1)")
  paid=await K.Hh("(S.cols.find(c=>c.pid==='clipid1')||{}).paid||0");eco=await K.Hh("JSON.stringify((S.cols.find(c=>c.pid==='clipid1')||{}).eco||[])")
  K.check('the colony paid tax',paid>0,paid)
  K.check('the tax went into the guest\'s company treasury',t1-t0>=paid*0.99 and paid>0,{'treasury':[t0,t1],'paid':paid})
  K.check('the server\'s own pilot got none of it',h1<=h0,{'server':[h0,h1]})
  K.check('the colony books it as colony tax','colony tax' in eco,eco)
  rs=await K.Hh("JSON.stringify(S.cols.filter(c=>c.pid==='clipid1').map(c=>({loy:c.loy,st:loyState(c),paid:c.paid||0})))")
  K.check('a Restless colony pays its tax too',any(x['st']==2 and x['paid']>0 for x in json.loads(rs)),rs)
  # back taxes: what the server's pilot was paid for that colony goes back once
  await K.Hh("(()=>{const c=S.cols.find(c=>c.pid==='clipid1');c.paid+=12000;S.ctFixV=0;return 1})()")
  h2=await K.Hh("Math.floor(S.player.credits)");t2=await K.Hh("Math.floor(S.econ.treasury.co_clipid1)")
  await K.wait(12000)
  h3=await K.Hh("Math.floor(S.player.credits)");t3=await K.Hh("Math.floor(S.econ.treasury.co_clipid1)");fx=await K.Hh("S.ctFixV")
  K.check('back taxes leave the server\'s pilot',h2-h3==min(12000,h2),{'server':[h2,h3]})
  K.check('and reach the guest\'s treasury',t3-t2>=min(12000,h2),{'treasury':[t2,t3]})
  K.check('only once',fx==1,fx)
  await K.wait(6500)
  inc=await K.G(OPEN%'income')
  if os.environ.get('SHOT'):await K.C.wait_for_timeout(500);await K.C.screenshot(path=os.path.join(os.environ['SHOT'],'income.png'))
  K.check('Income lists the colony',re.search(r'Colony|'+re.escape(await K.Hh("S.cols.find(c=>c.pid==='clipid1').name")),inc) is not None,inc[:400])
  K.check('Income shows a colony tax line','colony tax' in inc,inc[:600])
  K.check('Income shows the back taxes','back taxes' in inc,inc[:600])
  K.check('the Corporations view is still there','Corporations' in inc,inc[:200])
  sm=await K.G(OPEN%'summary')
  if os.environ.get('SHOT'):await K.C.wait_for_timeout(500);await K.C.screenshot(path=os.path.join(os.environ['SHOT'],'summary.png'))
  K.check('Summary\'s Last hour tile counts colony taxes','colony taxes +' in sm,sm[:500])
  K.check('Summary\'s colony row shows its tax','cr/h tax' in sm,sm[:800])
  await K.ledger('after colony taxes')
pkit_run(body)
