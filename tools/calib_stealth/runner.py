# The live stealth bot (9 Dec 2026, thread "Tie walk-around missions to the galaxy"): a scripted pilot that runs real quiet runs
# through the game's own stealth engine (crouched along bdPath, backing off from a suspicious guard, knocking out an unaware one
# from behind, hacking door locks with a Mastermind solver at guessT seconds a guess, fleeing to the way out once spotted).
# First results: spotted within seconds at every tier, so it does not yet stand in for a pilot (see PLANETFALL_DESIGN.md,
# "AI broker jobs: the live stealth bot"). It found two bugs in the run's first frame (fixed in stealth.js).
# usage: python3 runner.py KIND N OUT.json   KIND: sab|hs|cs ; runs N per tier
import asyncio,json,os,sys,time,random
from playwright.async_api import async_playwright
GAME='file://'+os.environ.get('DG_GAME',''+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","index.html"))+'')
BOT=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'bot.js')).read()
KIND=sys.argv[1];N=int(sys.argv[2]);OUT=sys.argv[3]
OPT=os.environ.get('BOTOPT','{guessT:4,susStop:.2,freezeMax:25,koR:8}')
SETUP={
 'sab':"""(()=>{const P=S.player;P.sworn=null;const L=Object.values(S.stations).filter(R=>R&&R.hull>0&&FAC_IDS.includes(R.owner)&&!fpIs(R)&&sabTargets(R).includes('reactor')&&sabTier(R)===TIER);if(!L.length)return'none';const R=L[Math.floor(Math.random()*L.length)];
   const e=ptWalk(R.sid);if(e)return'walk:'+e;delete (S.coreDark||{})[R.sid];const m=sabEnter(R,'reactor');if(m)return'enter:'+m;return''})()""",
 'hs':"""(()=>{const P=S.player;P.sworn=null;const L=Object.values(S.stations).filter(R=>R&&R.hull>0&&FAC_IDS.includes(R.owner)&&!fpIs(R)&&hsTargets(R).includes('vault')&&sabTier(R)===TIER);if(!L.length)return'none';const R=L[Math.floor(Math.random()*L.length)];
   const e=ptWalk(R.sid);if(e)return'walk:'+e;const m=hsEnter(R,'vault');if(m)return'enter:'+m;return''})()""",
 'cs':"""(()=>{const c=ptColWalk();if(!c)return'nocol';const m=csEnter(c,'cpower');if(m)return'enter:'+m;return''})()""",
}
async def main():
  res=[]
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':800,'height':500})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester&playtest=1',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{htLock=function(){};PLT.noDoor=1;if(typeof WKG==='object')WKG.on=false;return 1})()")
    await ev(BOT)
    tiers=[0,1,2,3] if KIND in('sab','hs') else [0]
    for tier in tiers:
      for i in range(N):
        await ev("(()=>{const P=S.player;try{if(LR)lrLeave(true)}catch(e){}try{if(cellOf(P))cellFree(P)}catch(e){}P.heat={};P.cell=null;P.wanted=null;P.known=null;P.accIn=null;ptCash(20000);return 1})()")
        m=await ev(SETUP[KIND].replace('TIER',str(tier)))
        if m:
          res.append({'kind':KIND,'tier':tier,'skip':m});print(tier,i,'skip',m,flush=True)
          if m=='none':break
          continue
        info=json.loads(await ev("(()=>{const r=__botNew(%s);return r})()"%OPT))
        a=time.time();r=None
        for k in range(200):
          r=json.loads(await ev("__botRun(600)"))
          if r['res'] or not r['LR'] or r['t']>1500:break
        bot=json.loads(await ev("JSON.stringify({kos:__bot.kos,hacks:__bot.hacks,spotted:__bot.spotted,tObj:__bot.tObj,frozen:Math.round(__bot.frozen),alarmT:__bot.alarmT,say:(window.__botSay||[]).slice(-3)})"))
        row={'kind':KIND,'tier':tier,'G':info.get('G'),'nf':info.get('nf'),'cams':info.get('cams'),'res':r['res'],'t':r['t'],'ph':r['ph'],'bot':bot,'wall':round(time.time()-a,1)}
        res.append(row);print(tier,i,json.dumps({k:row[k] for k in('res','t','ph')})[:300],bot.get('say'),flush=True)
        json.dump(res,open(OUT,'w'))
    print('errors',errs[:5])
asyncio.run(main())
