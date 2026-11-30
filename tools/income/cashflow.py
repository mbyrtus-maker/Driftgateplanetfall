# Cash flow (29 Nov 2026): galaxies run strategic-only for H hours; each scenario is one or more pilots drawing pay from the
# treasuries that pay it, at the measured rates (tools/income), every 10 s. Same galaxy for every scenario (a snapshot at the
# start). Prints each treasury hourly, and how much of what the pilots were owed the treasuries could not pay.
import asyncio,json,sys,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
H=int(sys.argv[1]) if len(sys.argv)>1 else 8;GAL=int(sys.argv[2]) if len(sys.argv)>2 else 2
# a pilot's draw: cr an hour from each payer ('fac' = the three powers in turn, 'neutral' = the Compact)
PILOTS={'miner':{'fac':27000},'hauler':{'fac':40000},'combat':{'fac':20000},'bm_hauler':{'facbm':100000},'cv_combat':{'fac':60000},'cv_bm':{'facbm':140000}}
SPEND=float(os.environ.get('SPEND','0'))
SCEN={'base':[],'1 hauler':['hauler'],'1 corvette (combat jobs)':['cv_combat'],'1 corvette (black market)':['cv_bm'],
      '4 pilots: miner, hauler, combat, corvette':['miner','hauler','combat','cv_combat'],'4 smugglers (BM hauler x2, BM corvette x2)':['bm_hauler','bm_hauler','cv_bm','cv_bm']}
JS=r"""((draws,H,spend)=>{const rows=[];let owed=0,paid=0,fi=0;const step=10;const keys=['halcyon','varkesh','ostrova','neutral','pirate'];
  const corp=()=>Object.keys(S.econ.treasury).filter(k=>k.startsWith('corp_')).reduce((a,k)=>a+S.econ.treasury[k],0);
  const minted=()=>Math.round(S.minted||0),cols=()=>(S.cols||[]).filter(c=>c.owner!=='player').map(c=>c.owner[0]+Math.round(c.pop)).join(',');rows.push({mint:minted(),cols:cols(),h:0,...Object.fromEntries(keys.map(k=>[k,Math.round(S.econ.treasury[k]||0)])),corps:Math.round(corp())});
  for(let t=0;t<H*3600;t+=step){S.T+=step;strategicTick();updateEvents();
    for(const d of draws)for(const payer in d){const amt=d[payer]*step/3600;owed+=amt;const f=payer==='fac'||payer==='facbm'?FAC_IDS[(fi++)%3]:payer;const got=transfer(f,'player',amt+((d['_'+payer]=(d['_'+payer]||0)+amt-Math.floor(amt))>=1?(d['_'+payer]-=1,1):0));paid+=got;if(payer==='facbm'&&got>0)transfer(f,'neutral',Math.round(got*.1));if(spend>0&&got>0){d._sp=(d._sp||0)+got*spend;const q=Math.floor(d._sp);if(q>0){d._sp-=q;transfer('player',FAC_IDS[(fi++)%3],q)}}}
    if((t+step)%3600===0)rows.push({mint:minted(),cols:cols(),h:(t+step)/3600,...Object.fromEntries(keys.map(k=>[k,Math.round(S.econ.treasury[k]||0)])),corps:Math.round(corp())})}
  return JSON.stringify({rows,owed:Math.round(owed),paid:Math.round(paid)})})"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page()
    out={}
    for g in range(GAL):
      await pg.goto(GAME+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
      await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1200)
      ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
      snap=await ev("JSON.stringify(S)")
      for name,L in SCEN.items():
        await pg.evaluate("s=>__dg.ev('S=JSON.parse('+JSON.stringify(s)+')')",snap)
        draws=[dict(PILOTS[x]) for x in L]
        r=json.loads(await pg.evaluate("a=>__dg.ev('('+a.js+')('+JSON.stringify(a.d)+','+a.h+','+a.sp+')')",{'js':JS,'d':draws,'h':H,'sp':SPEND}))
        out.setdefault(name,[]).append(r)
        R=r['rows'];short=r['owed']-r['paid']
        print(f"g{g+1} {name:44s} owed {r['owed']:>9,} short {short:>9,} ({(short/max(1,r['owed']))*100:4.1f}%)  "+' | '.join(f"h{x['h']}: H{x['halcyon']//1000}k V{x['varkesh']//1000}k O{x['ostrova']//1000}k C{x['neutral']//1000}k corps{x['corps']//1000}k" for x in R if x['h'] in (0,2,4,H))+f"  minted {R[-1]['mint']//1000}k cols {R[-1]['cols']}",flush=True)
    json.dump(out,open('/tmp/cashflow.json','w'));await b.close()
asyncio.run(main())
