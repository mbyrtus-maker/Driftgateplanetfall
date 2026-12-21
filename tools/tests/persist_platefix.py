# Persistent test copy, 21 Dec 2026 (Matt: "it seems to not be mining ferrite and short on plate"): src/persist/1919_platefix.js.
# On a server save, runs a player's bases out of sight for some hours (life support, crews, fighter hangar, overseer) and reports
# each Depot's Ferrite, Alloy Plate and laid-up crews; the ledger must stay exact.
# Run: DG_SAVE=<a server latest.json> python3 tools/tests/persist_platefix.py   (DG_GAME=<page> to compare another build; DG_H hours)
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
SAVE=os.environ.get('DG_SAVE','');HOURS=float(os.environ.get('DG_H','3'))
FAILS=[]
def check(n,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+n+(' · '+str(info) if info!='' else ''),flush=True)
  if not ok:FAILS.append(n)
LDIFF="""(()=>{const l=ledger(),d={};for(const e of RAWS)d[e]=Math.round(((l.tot[e]||0)-(S.ledger0.tot[e]||0))*100)/100;return JSON.stringify(d)})()"""
BASES="""(()=>JSON.stringify(Object.values(S.stations).filter(R=>R&&R.owner==='player'&&R.kind==='depot').map(R=>{const st=storeOf(R)||{};
  return{sid:R.sid,fe:Math.floor(st.fe||0),cu:Math.floor(st.cu||0),ir:Math.floor(st.ir||0),plate:Math.floor(st.plate||0),crews:(R.crew||[]).length,laid:(R.crew||[]).filter(c=>c.laid).length,hg:(R.hg||[]).length,
    col:(S.cols||[]).filter(c=>c.sid===R.sid&&c.owner==='player').map(c=>Math.floor((c.store||{}).plate||0))}})))()"""
# one step: 60 s of the base economy, out of sight (every system closed)
STEP="""(n=>{const W0={...WORLDS};for(const k in WORLDS)delete WORLDS[k];try{for(let i=0;i<n;i++){for(let j=0;j<6;j++){S.T+=10;lifeTick()}hgTick();crewTick();
  if(i%2===0)for(const P of allPilots()){if(!P||!P.ov||!coReady(P))continue;const k=pkeyOf(P);const f=()=>ovEcon(P);if(P===S.player)f();else runAs(k,f)}}}finally{Object.assign(WORLDS,W0)}return 1})"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**({'executable_path':os.environ['DG_CHROME']} if os.environ.get('DG_CHROME') else {}),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await (await b.new_context(viewport={'width':1400,'height':860})).new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("__dg.ev('nsBlock=function(){return false}')");await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()")
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=60000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    ck=open(SAVE).read();await ev("(()=>{const me=S.player,ck=JSON.parse(%s);mpAdoptState(ck.S);if(!S.player)S.player=me;return 1})()"%json.dumps(ck))
    d0=json.loads(await ev(LDIFF));print('start',await ev(BASES))
    for h in range(int(HOURS*4)):
      await ev("(%s)(15)"%STEP);print('%5.2f h'%((h+1)/4),await ev(BASES),flush=True)
    d1=json.loads(await ev(LDIFF));B=json.loads(await ev(BASES))
    check('the ledger stays exact',d0==d1,{'before':d0,'after':d1})
    check('no base ends with every crew laid up',all(x['laid']<x['crews'] for x in B if x['crews']),B)
    # hiring: a fresh crew pays its first running cost, or signs on laid up (no fire-and-rehire loophole)
    h=json.loads(await ev("""(()=>{const R=Object.values(S.stations).find(R=>R&&R.owner==='player'&&R.kind==='depot');if(!R)return'null';const P=lairOwner({pid:R.pid||'me'})||S.player;
      const st=storeOf(R),pl=st.plate||0;R.crew=R.crew.slice(0,1);P.credits=(P.credits||0)+1e6;const out={};
      st.plate=0;let m=crewHire(R,P,'skiff');out.none={m,laid:R.crew[R.crew.length-1].laid};R.crew.pop();
      st.plate=3;m=crewHire(R,P,'skiff');out.some={m,laid:R.crew[R.crew.length-1].laid,left:st.plate};st.plate=pl;return JSON.stringify(out)})()"""))
    if h:
      check('a crew hired with no plate signs on laid up',h['none']['laid'] is True,h['none']['m'])
      check('a crew hired with plate pays one at once and works',h['some']['laid'] is False and h['some']['left']==2,h['some'])
    check('no page errors',not errs,errs[:3])
    await b.close()
asyncio.run(main())
print('FAILED: '+', '.join(FAILS) if FAILS else 'ALL OK')
