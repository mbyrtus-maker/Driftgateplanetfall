# usage: python3 tools/tests/secknow.py
# Learning a boss's secret (9 Dec 2026): certain from a schemes copy or a tier-3 contact; a hint from the pattern of the work;
# rumours true by reliability; a new boss is a stranger again; a known secret sells once to a rival (relations fall). Ledger exact.

import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b.join(' '):'exact'})()"""
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:700] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester&playtest=1',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000);await pg.evaluate("__dg.ev('coDefault(S.player)')")
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await pg.wait_for_timeout(3000);await ev("(()=>{try{relInit()}catch(e){}return 1})()")
    r=json.loads(await ev("""(()=>{const P=S.player,f='varkesh';scSecret(f);const sec=scSecret(f);const H={mis:{hs:{what:'intel',sid:Object.values(S.stations).find(X=>X&&X.owner===f).sid,took:{cr:0,goods:[],data:null}}},bd:{stl:{}}};try{hsCrack(H)}catch(e){}
      const k=scKnown(P,f);const j=scSecHtml(P);succession(f,'ousted');return JSON.stringify({sec,k,j:j.includes(sec),after:scKnown(P,f)})})()"""))
    chk('a schemes copy shows the leader\'s secret for certain; a new leader is a stranger again',r['k']==r['sec'] and r['j'] and r['after'] is None,r)
    r=json.loads(await ev("""(()=>{const P=S.player;P.sworn=null;const R=ptSabPlace();ptWalk(R.sid);const pl=vdPlace(LR);const ct=wkContacts().find(c=>c.pat===R.owner)||wkContacts().find(c=>FAC_IDS.includes(c.pat));const home=wkContactHome(ct);ptWalk(home);const pl2=vdPlace(LR);
      P.wkRel=P.wkRel||{};P.wkRel[ct.id]={done:2};const low=scAsk(pl2.k+'|~|'+ct.id);P.wkRel[ct.id]={done:4};const m=scAsk(pl2.k+'|~|'+ct.id);return JSON.stringify({low,m,k:scKnown(P,ct.pat),sec:scSecret(ct.pat)})})()"""))
    chk('a contact names the client and its secret only once they trust you (tier 3)','my business' in r['low'] and r['k']==r['sec'] and r['sec'].lower() in r['m'].lower(),r)
    r=json.loads(await ev("""(()=>{const P=S.player,b='halcyon';P.scWork={};const a=()=>{const x={id:S.nextId++,key:'p'+S.nextId,gid:'x',gname:'X',payer:b,boss:b,kind:'courier',tgt:{},pay:10,state:'done'};P.asg=[x];wkSettle(P,x)};a();a();const h2=scHintOf(P,b);a();const h3=scHintOf(P,b);return JSON.stringify({h2,h3,want:SC_HINT[scSecret(b)]})})()"""))
    chk('after three jobs for one boss, the pattern of the work hints at its secret',r['h2'] is None and r['h3']==r['want'],r)
    r=json.loads(await ev("""(()=>{const P=S.player;let t=0,f=0,n=0;for(let i=0;i<60;i++){const L=wkCands(P.sector,40).filter(c=>c.k==='secret');if(!L.length){S.T+=WK.per;continue}const c=Object.assign({},L[0]);const tru=i%2===0;wkSay(c,tru,wkRng('t'+i));n++;if(tru&&c.claim===scSecret(c.ref.b))t++;if(!tru&&c.claim!==scSecret(c.ref.b))f++;S.T+=WK.per}return JSON.stringify({n,t,f})})()"""))
    chk('rumours carry secrets: a true one names the trait, a false one another',r['n']>=10 and r['t']==(r['n']+1)//2 and r['f']==r['n']//2,r)
    r=json.loads(await ev("""(()=>{const P=S.player,b='ostrova',buyer='halcyon';scKnow(P,b,'test');const R=Object.values(S.stations).find(X=>X&&X.owner===buyer&&X.hull>0&&X.kind!=='hive');ptWalk(R.sid);const pl=vdPlace(LR);const g=wkGiversAt(pl,P).find(g=>g.kind==='official');const c0=P.credits,r0=relOf(buyer,b);
      const m=scSellSecret([pl.k,g.id,b].join('|~|'));const again=scSellSecret([pl.k,g.id,b].join('|~|'));return JSON.stringify({m,got:P.credits-c0,rel:r0-relOf(buyer,b),again})})()"""))
    chk('a known secret sells to a rival\'s duty officer once: paid, and relations fall',r['got']>0 and r['rel']==5 and 'Old news' in r['again'],r)
    led=await ev(LED);chk('ledger exact',led=='exact',led)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('\n'+('ALL OK' if not fails else 'FAILED: '+', '.join(fails)))
asyncio.run(main())
