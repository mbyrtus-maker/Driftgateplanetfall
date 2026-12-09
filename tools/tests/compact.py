# usage: python3 tools/tests/compact.py
# The Compact deals, and stays neutral (9 Dec 2026): a freeport is never a target (no door targets, no vault heist, no payday
# rumour, no broker job there); a dealer sells the name of another boss's broker (the scheme held for you, offered by that broker
# however far); a dealer buys copies and sells them on to whoever they name; the Compact cuts hidden jobs paid in a freeport.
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
    r=json.loads(await ev("""(()=>{const R=S.stations.mw||Object.values(S.stations).find(R=>R&&scFreeport(R));const c=wkCands(R.sid,1).filter(c=>c.k==='vault'&&c.ref.st===R.sid).length;return JSON.stringify({fp:scFreeport(R),may:sabMay(R,S.player),sab:sabTargets(R).length,hs:hsTargets(R).length,c})})()"""))
    chk('a freeport is neutral ground: no service-door targets, no vault heist, no payday rumour',r['fp'] and 'Compact' in r['may'] and r['sab']==0 and r['hs']==0 and r['c']==0,r)
    # a dealer's lead
    r=json.loads(await ev("""(()=>{const P=S.player;P.sworn=null;ptCash(5000);const m=ptWalk('mw');const pl=vdPlace(LR);for(const f of FAC_IDS){scSecret(f);leaderOf(f).sec='Wrecker'}S.sch={};S.T+=1;scTick();const L=scLeadsFor(P,pl);if(!L.length)return JSON.stringify({noLeads:1,m,pl:!!pl});const x=L[0],c0=P.credits,t0=wkPurse('neutral');
      const msg=scBuyLead(pl.k+'|~|'+x.e.id);const held=x.e.res&&x.e.res.by;const other={sworn:null,asg:[],wkDecl:{}};const mine=scMyLeads(P).length;
      const g={id:x.B.gid,kind:x.B.gid.startsWith('of:')?'official':x.B.gid.startsWith('fx:')?'fixer':'contact',payer:x.e.boss.startsWith('corp_')?x.e.boss:x.e.boss,name:'B'};const far={sid:x.B.sid,k:x.B.pk,name:'x'};const off=wkOffers(g,far,P).some(o=>o.sch===x.e.id);
      return JSON.stringify({n:L.length,msg,cost:c0-P.credits,toCompact:wkPurse('neutral')-t0,held:!!held,mine,off})})()"""))
    chk('a black-market dealer sells the name of a broker for a boss\'s scheme; the scheme is held for you and that broker offers it',r.get('cost')==300 and r.get('held') and r.get('mine')==1 and r.get('off'),r)
    # a dealer buys a copy and sells it on
    r=json.loads(await ev("""(()=>{const P=S.player,f='varkesh',buyer='halcyon';S.sch[f]={bid:scBossId(f),L:[],T:S.T};const R=Object.values(S.stations).find(X=>X&&X.owner===buyer&&X.hull>0&&X.kind!=='hive');S.sch[f].L.push({kind:'sabotage',tgt:{sid:R.sid,what:'reactor',owner:buyer},v:buyer,id:'scD',boss:f,sec:'Wrecker',T0:S.T,until:S.T+3600,state:'open'});
      P.hsData=[{k:'intel',f,T:S.T,sch:scCopy(f)}];const pl=vdPlace(LR),c0=P.credits,r0=relOf(buyer,f);const m=scDealerSell(pl.k+'|~|0');return JSON.stringify({m,got:P.credits-c0,left:P.hsData.length,rel:r0-relOf(buyer,f),guard:scGuarded(R.sid)})})()"""))
    chk('a dealer buys a copy of schemes (60%) and sells it on: the named power acts on it',r['got']==int(3000*.6) and r['left']==0 and r['rel']>0 and r['guard'],r)
    # the Compact's cut
    r=json.loads(await ev("""(()=>{const P=S.player,R=S.stations.mw;const a={id:S.nextId++,key:'cut',gid:'x',gname:'X',payer:'halcyon',boss:'halcyon',kind:'courier',tgt:{},pay:1000,state:'done',atSid:R.sid,atK:'st:'+R.sid};P.asg=[a];const c0=P.credits,t0=wkPurse('neutral');wkSettle(P,a);return JSON.stringify({net:P.credits-c0,cut:wkPurse('neutral')-t0})})()"""))
    chk('a hidden job paid inside a freeport: the Compact takes its cut',r['cut']==100 and r['net']==900,r)
    led=await ev(LED);chk('ledger exact',led=='exact',led)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('\n'+('ALL OK' if not fails else 'FAILED: '+', '.join(fails)))
asyncio.run(main())
