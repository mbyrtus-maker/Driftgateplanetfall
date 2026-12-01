# Step 4 (30 Nov 2026): whole galaxies run headless (strategic ticks only, nobody watching any system), so every battle in
# them is decided by the live-fitted model in 04b_livefit.js. Counts how many battles of each kind were fought and who
# won the galaxy. usage: python3 tools/galaxy_live.py GAMES HOURS WORKERS OUT.json
import asyncio,json,sys,os,time,collections
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','index.html'))
GAMES=int(sys.argv[1]);H=float(sys.argv[2]);WK=int(sys.argv[3]);OUT=sys.argv[4]
PF=os.environ.get('PFAC','halcyon')
SETUP=r"""(()=>{window._g={won:null,n:{},err:[]};galaxyWon=function(s,how){_g.won=[Math.round(S.T/60),s,how||'hold'];S.won=s};
 const cnt=(name,fn)=>function(){_g.n[name]=(_g.n[name]||0)+1;return fn.apply(this,arguments)};
 resolveAbstract=cnt('offensive',resolveAbstract);resolveCapHit=cnt('hunter v capital',resolveCapHit);raidFight=cnt('raid',raidFight);
 prwSkirmishes=(f=>function(){const b=(S.raids||[]).length;const r=f.apply(this,arguments);return r})(prwSkirmishes);
 const lb=lfBattle;lfBattle=function(A,B){_g.n.battles=(_g.n.battles||0)+1;return lb.apply(this,arguments)};
 const fe=frameErr;frameErr=function(w,e){if(_g.err.length<5)_g.err.push(w+': '+String(e&&e.message||e).slice(0,120));return fe.apply(this,arguments)};
 window._gStart=function(){FEED.length=0;for(const k of Object.keys(WORLDS))delete WORLDS[k];W=null;newGame(%PF%,launchCls(),'Tester');S.player.name='Tester';startWith(S);running=false;exitSector();W=null;_g.won=null;_g.n={};_g.snap=[]};
 window._gChunk=function(maxT,n){for(let i=0;i<n&&S.T<maxT&&!_g.won;i++){S.T+=10;try{strategicTick();updateEvents()}catch(e){if(_g.err.length<5)_g.err.push('tick: '+String(e.message).slice(0,160))}
   if(S.T%1800===0)_g.snap.push({t:S.T/60,c:controlCounts(),fr:(S.frigates||[]).length})}
   return(_g.won||S.T>=maxT)?JSON.stringify({won:_g.won||[Math.round(S.T/60),'none','unfinished'],n:_g.n,err:_g.err,snap:_g.snap}):''};
 return 1})()""".replace('%PF%',repr(PF))
async def worker(b,n,res,wid):
  pg=await b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
  await pg.goto(GAME+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
  await pg.evaluate("selFac=%s;document.getElementById('bLaunch').click()"%repr(PF));await pg.wait_for_timeout(800)
  await pg.evaluate('c=>__dg.ev(c)',"LEADT.mode='neutral';1");await pg.evaluate('c=>__dg.ev(c)',SETUP)
  for i in range(n):
    await pg.evaluate('c=>__dg.ev(c)','_gStart()');out=''
    while not out:out=await asyncio.wait_for(pg.evaluate('c=>__dg.ev(c)',f"_gChunk({int(H*3600)},60)"),timeout=300)
    r=json.loads(out);r['pageerr']=errs[:3];res.append(r);print(wid,len(res),json.dumps(r['won']),json.dumps(r['n']),r['err'][:2],flush=True);json.dump(res,open(OUT,'w'))
async def main():
  t0=time.time();res=[]
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    per=[GAMES//WK+(1 if i<GAMES%WK else 0) for i in range(WK)]
    await asyncio.gather(*[worker(b,per[i],res,i) for i in range(WK)]);await b.close()
  c=collections.Counter(r['won'][1] for r in res);n=len(res)
  print(f"{n} games in {time.time()-t0:.0f}s | "+' '.join(f"{k} {v} ({round(100*v/n)}%)" for k,v in c.most_common()))
asyncio.run(main())
