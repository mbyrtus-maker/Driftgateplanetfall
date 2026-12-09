# usage: python3 tools/tests/aibroker.py
# AI pilots take broker jobs out of view (9 Dec 2026): every real quiet run is counted by kind and guard tier (galaxy and browser
# pool; playtest runs don't count); an independent takes an open scheme only once its kind and tier has WKG.aiMin live runs, flies
# there, is inside for the record's mean time, and the outcome is drawn from the record. Done: the effect and the broker's fee;
# identified or caught: the victim learns the boss; caught: the ransom; shot down on the way: the scheme opens again. Ledger exact.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b.join(' '):'exact'})()"""
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:700] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
SETUP="""const P=S.player;P.sworn=null;const R=Object.values(S.stations).filter(R=>R&&R.hull>0&&FAC_IDS.includes(R.owner)&&!fpIs(R)&&R.owner!=='halcyon'&&sabTargets(R).includes('reactor')).sort((a,b)=>a.sid<b.sid?-1:1)[0];
  const k='sab:'+sabTier(R);delete (S.coreDark||{})[R.sid];scSecret('halcyon');leaderOf('halcyon').sec='Agitator';S.sch={};const E=scOf('halcyon');
  const e={id:'scAI'+Math.floor(S.T),kind:'sabotage',tgt:{sid:R.sid,what:'reactor',owner:R.owner},v:R.owner,boss:'halcyon',sec:'Agitator',T0:S.T,until:S.T+3600,state:'open'};E.L=[e];
  let I=indAll().find(J=>indAlive(J));I.st='dock';I.run=null;I.live=false;I.sector=R.sid;S.ind.list=[I,...indAll().filter(J=>J!==I).map(J=>{J.st='down';J.back=1e12;return J})];
  WKG.aiTake=1;S.aiSchT=0;"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1200,'height':800});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester&playtest=1',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await pg.wait_for_timeout(3000);await ev("(()=>{try{relInit()}catch(e){}localStorage.removeItem(STLREC_KEY);S.stlRec=null;return 1})()")
    # the record: a live run counts (galaxy and pool); a playtest run doesn't
    r=json.loads(await ev("""(()=>{const R=Object.values(S.stations).find(R=>R&&R.hull>0&&FAC_IDS.includes(R.owner)&&!fpIs(R)&&sabTargets(R).includes('relay'));const k='sab:'+sabTier(R);
      PLT.on=true;sabDone({res:'retreat'},{real:1,sab:{what:'relay',sid:R.sid,owner:R.owner},stlOut:{ident:false}});const pt=(srOf()[k]||{n:0}).n;
      PLT.on=false;sabDone({res:'retreat'},{real:1,sab:{what:'relay',sid:R.sid,owner:R.owner},sabSet:1,stlOut:{ident:true}});sabDone({res:'down'},{real:1,sab:{what:'relay',sid:R.sid,owner:R.owner},stlOut:{ident:true}});PLT.on=true;
      const c=srOf()[k],pool=srPool()[k];return JSON.stringify({pt,n:c.n,o:c.o,pool:pool&&pool.n})})()"""))
    chk('a playtest run is not counted',r['pt']==0,r)
    chk('live runs are counted by outcome (done and identified; caught)',r['n']==2 and r['o'].get('110')==1 and r['o'].get('011')==1,r)
    # (the browser pool can't be checked here: the playtest page keeps the game's own storage keys unwritten)
    await ev("(()=>{S.ledger0=ledger();return 1})()")
    # too few runs: nobody takes it
    r=json.loads(await ev("(()=>{"+SETUP+"""S.stlRec={[k]:{n:WKG.aiMin-1,dur:400,o:{'100':WKG.aiMin-1}}};aiSchTick();return JSON.stringify({state:e.state,k})})()"""))
    chk('with fewer than aiMin live runs of that kind and tier, no AI pilot takes the scheme',r['state']=='open',r)
    # enough runs, all clean successes: taken, flown, done, paid
    r=json.loads(await ev("(()=>{"+SETUP+"""S.stlRec={[k]:{n:10,dur:4000,o:{'100':10}}};aiSchTick();const taken=e.state,rk=I.run&&I.run.k;
      I.run.leg=I.run.path.length-1;I.run.next=0;I.sector=R.sid;indArrive(I);const wait=I.run&&I.run.k,waitT=I.run&&Math.round(I.run.next-S.T);const p0=indPurse(I),t0=S.econ.treasury.halcyon;
      I.run.next=0;indArrive(I);return JSON.stringify({taken,rk,wait,waitT,state:e.state,dark:(S.coreDark||{})[R.sid]>S.T,paid:indPurse(I)-p0,boss:t0-S.econ.treasury.halcyon,home:I.run&&I.run.k,doing:indDoing(I)})})()"""))
    chk('an independent nearby takes it and flies there',r['taken']=='taken' and r['rk']=='sch',r)
    chk('there, it is inside for the record’s mean time',r['wait']=='schw' and r['waitT']==400,r)
    chk('done: the same effect as a pilot’s run (the station goes dark), the boss pays the broker’s fee',r['state']=='done' and r['dark'] and r['paid']>0 and abs(r['paid']-r['boss'])<1e-6,r)
    chk('then it heads home',r['home']=='home' or r['home'] is None,r)
    chk('ledger exact after a done job',await ev(LED)=='exact')
    # caught every time: exposed, ransom paid, scheme open again
    r=json.loads(await ev("(()=>{"+SETUP+"""S.stlRec={[k]:{n:10,dur:300,o:{'011':10}}};const rel0=relOf(R.owner,'halcyon');aiSchTick();I.run.leg=I.run.path.length-1;I.run.next=0;indArrive(I);
      const p0=indPurse(I),o0=S.econ.treasury[R.owner];I.run.next=0;indArrive(I);return JSON.stringify({state:e.state,rel:relOf(R.owner,'halcyon')-rel0,ransom:p0-indPurse(I),owner:S.econ.treasury[R.owner]-o0,dark:(S.coreDark||{})[R.sid]>S.T})})()"""))
    chk('caught: not done, the scheme is open again',r['state']=='open' and not r['dark'],r)
    chk('caught: the victim learns who sent it (relations fall)',r['rel']<0,r)
    chk('caught: the ransom moves from its purse to the owner',r['ransom']>0 and abs(r['ransom']-r['owner'])<1e-6,r)
    chk('ledger exact after a caught job',await ev(LED)=='exact')
    # shot down on the way: open again
    r=json.loads(await ev("(()=>{"+SETUP+"""S.stlRec={[k]:{n:10,dur:300,o:{'100':10}}};aiSchTick();const t=e.state;indDown(I,'unknown',I.sector);return JSON.stringify({t,state:e.state})})()"""))
    chk('shot down on the way: the scheme is open again',r['t']=='taken' and r['state']=='open',r)
    chk('ledger exact at the end',await ev(LED)=='exact')
    chk('no page errors',not errs,errs[:3])
    await ev("(()=>{localStorage.removeItem(STLREC_KEY);return 1})()")
    await b.close()
  print('ALL OK' if not fails else 'FAILED: '+', '.join(fails))
asyncio.run(main())
