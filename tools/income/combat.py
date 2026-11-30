# Combat income (29 Nov 2026): a hunter in the pilot's hull fights a stream of enemies drawn from a war-zone mix, one at a time,
# in the game's own world update (AI against AI, as tools/duel.py). Each kill pays its bounty (bountyOf, times BOUNTY_K when
# set); damage costs 1.5 cr a hull point to repair; a loss costs the hull's price and 300 s. Between fights: SEARCH s finding
# the next target; every 5 kills a dock trip (DOCK s). Prints cr an hour by hull and grade.
import asyncio,json,sys,os,random
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
N=int(sys.argv[1]) if len(sys.argv)>1 else 30
SEARCH=60;DOCK=90;LOSS_H=.5
MIX=[('interceptor',25),('striker',30),('heavy',15),('bomber',10),('gunboat',5),('skiff',5),('courier',5),('freighter',5)]
SETUP=r"""(()=>{running=false;exitSector();
 const sid=SECTOR_DEFS.map(d=>d.id).find(id=>!S.stations[id]&&!(S.outposts&&S.outposts[id]));
 const kit=(cls,t)=>{const C=CLASSES[cls],o={},r=rackCapC(cls,t);if(C.torp)o.torpedo=r;else if(r>0)o.missile=r;if(C.swarm)o.swarm=C.swarm;return o};
 const mk=(side,cls,t)=>{const e=makeNPC('patrol',side,cls,t,kit(cls,t),null);e.aimT=1;e.flares=1;e.hull=e.st.hull;e.shield=e.st.sCap;e.energy=e.st.eCap;return e};
 window.INC_FIGHT=function(a,b,maxT){W=openWorld(sid);W.player=null;W.ents=W.ents.filter(e=>!e.npc&&e.type!=='ship');W.popT=1e9;
  const A=mk('varkesh',a[0],a[1]),B=mk('ostrova',b[0],b[1]);A.x=-700;B.x=700;A.y=B.y=0;A.z=B.z=9000;W.ents.push(A,B);const dt=1/30;let t=0;
  while(t<maxT&&A.alive&&B.alive&&A.hull>0&&B.hull>0){W.popT=1e9;W.ents=W.ents.filter(e=>e===A||e===B||!e.npc||e.side==='varkesh'||e.side==='ostrova');worldUpdate(dt);t+=dt}
  const r={t:Math.round(t),aWin:!(B.alive&&B.hull>0)&&(A.alive&&A.hull>0),aDead:!(A.alive&&A.hull>0),dmg:Math.round(A.st.hull-Math.max(0,A.hull)),bounty:Math.round(bountyOf({role:'patrol',cls:b[0],side:'ostrova'})*(typeof BOUNTY_K==='number'?BOUNTY_K:1)),price:hullPrice(a[0])};delete WORLDS[sid];return r};
 return sid})()"""
async def main():
  HULLS=[('interceptor',1),('striker',2),('heavy',3),('heavy',5)]
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    await pg.goto(GAME+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1200)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    print("setup",await pg.evaluate("s=>{try{return __dg.ev(s)}catch(e){return String(e)}}",SETUP))
    random.seed(7);pool=[c for c,w in MIX for _ in range(w)]
    SKILL=float(os.environ.get('SKILL','.4'))   # a pilot loses this share of the fights the AI hunter loses (picks fights, breaks off)
    for cls,g in HULLS:
      W=[];L=[]
      for i in range(N):
        e=random.choice(pool);eg=random.choice([1,2,2,3])
        r=json.loads(await ev("JSON.stringify(INC_FIGHT(['%s',%d],['%s',%d],120))"%(cls,g,e,eg)));(W if r['aWin'] else L).append(r)
      pw=len(W)/N;pp=1-(1-pw)*SKILL;price=json.loads(await ev("JSON.stringify(hullPrice('%s'))"%cls))
      wt=sum(r['t'] for r in W)/max(1,len(W));wd=sum(r['dmg'] for r in W)/max(1,len(W));wb=sum(r['bounty'] for r in W)/max(1,len(W));lt=sum(r['t'] for r in L)/max(1,len(L))
      # per engagement: win pp (bounty - repairs), else break off (time, full repairs at most a third of the hull)
      st=json.loads(await ev("JSON.stringify(shipStats('varkesh','%s',%d).hull)"%(cls,g)))
      gain=pp*(wb-wd*1.5)-(1-pp)*(st*.33*1.5);tim=pp*wt+(1-pp)*(lt*.5+60)+SEARCH+DOCK/5
      crh=gain/(tim/3600)-LOSS_H*price*.5
      print(f"{cls:12s} g{g}  {round(crh)} cr/h  AI wins {len(W)}/{N}  pilot win {pp:.2f}  win fight {wt:.0f} s  dmg/win {wd:.0f}  bounty/win {wb:.0f}",flush=True)
    print('errors',errs[:3]);await b.close()
asyncio.run(main())
