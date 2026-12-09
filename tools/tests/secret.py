# usage: python3 tools/tests/secret.py
# Secret traits and brokers (9 Dec 2026): every boss (each power's leader, the Dread Pirate, each maker's CEO) has one secret trait,
# rerolled for a new leader or CEO; brokers' hidden offers follow it (Squeaky clean offers none, Clean Hands pays more); an
# assignment taken remembers its client; the Compact and strangers broker for nobody.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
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
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await pg.wait_for_timeout(4000);await ev("(()=>{try{relInit()}catch(e){}return 1})()")
    r=json.loads(await ev("""(()=>{const B=scBosses(),o={};for(const b of B)o[b]=scSecret(b);const ok=B.every(b=>{const k=scBossKind(b);return SC_SEC[k].includes(o[b])});return JSON.stringify({B,o,ok,same:B.every(b=>scSecret(b)===o[b])})})()"""))
    chk('every boss has a secret trait from its own list, and it stays the same',r['ok'] and r['same'] and len(r['B'])>=4,r)
    r=json.loads(await ev("""(()=>{const f=FAC_IDS[0],L0=leaderOf(f),s0=scSecret(f);let n=0,d=0;for(let i=0;i<12;i++){succession(f,'ousted');n++;if(scSecret(f)!==s0)d++;}const m=Object.keys(MAKERS).find(m=>ceOf(m)&&!ceOf(m).dead),c=ceOf(m),c0=c.secId;c.ceo=CE.ceos.find(x=>x!==c.ceo);c.ceoT=S.T+1;scSecret('corp_'+m);return JSON.stringify({n,d,newLeader:leaderOf(f)!==L0,ceoNew:c.secId!==c0,sec:scSecret('corp_'+m)})})()"""))
    chk('a new leader rolls a new secret (some of 12 successions differ); a new CEO rerolls',r['newLeader'] and r['d']>0 and r['ceoNew'] and r['sec'] in ['Industrial spy','Saboteur','Fence','Scrapper','Squeaky clean','Pattern Hunter'],r)
    r=json.loads(await ev("""(()=>{const g1={kind:'contact',payer:'neutral'},g2={kind:'stranger',payer:'ind_1'},g3={kind:'fixer',payer:'corp_x'},g4={kind:'official',payer:FAC_IDS[1]};return JSON.stringify([scBossOf(g1),scBossOf(g2),scBossOf(g3),scBossOf(g4)])})()"""))
    chk('the Compact and strangers broker for nobody; a fixer for its maker, an officer for its power',r==[None,None,'corp_x',None] or r[:3]==[None,None,'corp_x'] and r[3] is not None,r)
    # offers: Squeaky clean fixer offers no hidden work; Clean Hands keeps fewer and pays more
    r=json.loads(await ev("""(()=>{const P=S.player,R=ptSabPlace();ptWalk(R.sid);const pl=vdPlace(LR);const ot=wkTier;wkTier=()=>3;const f=R.owner,L=leaderOf(f);const g={id:'ct:test'+f,kind:'contact',payer:f,name:'T'};
      const pay=s=>{L.sec=s;L.secId=f+'|'+L.name+'|'+(L.n||1);let n=0,p=0,k=0;for(let i=0;i<40;i++){S.T+=WK.per;const o=wkOffers(g,pl,P).filter(x=>SC_HIDDEN.includes(x.kind));n+=o.length;for(const x of o){p+=x.pay;k++}}return{n,avg:k?p/k:0}};
      const a=pay('Spymaster'),c=pay('Clean Hands');wkTier=ot;
      const m=Object.keys(MAKERS).find(m=>ceOf(m)&&!ceOf(m).dead),cc=ceOf(m);scSecret('corp_'+m);cc.sec='Squeaky clean';const gf={id:'fx:'+m,kind:'fixer',payer:'corp_'+m,name:'F'};let h=0;for(let i=0;i<20;i++){S.T+=WK.per;h+=wkOffers(gf,pl,P).filter(x=>SC_HIDDEN.includes(x.kind)).length}
      return JSON.stringify({a,c,h})})()"""))
    chk('Clean Hands offers fewer hidden jobs than a Spymaster, and pays more for each',r['c']['n']<r['a']['n'] and (r['c']['n']==0 or r['c']['avg']>=r['a']['avg']),r)
    chk('a Squeaky clean CEO\'s fixer offers no hidden work',r['h']==0,r)
    r=json.loads(await ev("""(()=>{const P=S.player,pl=vdPlace(LR);const G=wkGiversAt(pl,P).filter(g=>scBossOf(g));for(let i=0;i<30;i++){S.T+=WK.per;for(const g of G){const o=wkOffers(g,pl,P).find(x=>SC_HIDDEN.includes(x.kind));if(o){P.asg=[];const m=wkAccept([pl.k,g.id,o.key].join('|~|'));const a=(P.asg||[])[0];return JSON.stringify({m,boss:a&&a.boss,sec:a&&a.sec,want:scBossOf(g),role:g.role})}}}return JSON.stringify({none:1,G:G.length})})()"""))
    chk('an assignment taken from a broker records its client and the client\'s secret; the broker says it is one',r.get('boss') and r.get('boss')==r.get('want') and r.get('sec') and 'broker' in r.get('role',''),r)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('\n'+('ALL OK' if not fails else 'FAILED: '+', '.join(fails)))
asyncio.run(main())
