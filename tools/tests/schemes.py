# usage: python3 tools/tests/schemes.py
# Schemes (9 Dec 2026): each boss's open hidden jobs, chosen by its secret trait, with real targets (a declared player faction's
# places among them); brokers offer them and they finish as assignments; the archive heist copies them; sold to the power they
# name, the AI doubles the guard there, relations fall and it answers with a counter-scheme; a copy shows what is aimed at you.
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
    # secrets set by hand, then a tick: each makes schemes of its kind
    r=json.loads(await ev("""(()=>{const set=(f,s)=>{scSecret(f);leaderOf(f).sec=s};set('halcyon','Wrecker');set('varkesh','Starver');set('ostrova','Spymaster');S.sch={};scTick();
      const o={};for(const f of FAC_IDS)o[f]=scOpen(f).map(e=>e.kind+':'+(e.tgt.col!=null?'col':'')+(e.tgt.what||'')+':'+e.v);return JSON.stringify(o)})()"""))
    chk('a Wrecker schemes station sabotage, a Starver colony storehouses and power plants, a Spymaster archive heists or intel runs',
      len(r['halcyon'])>0 and all(x.startswith('sabotage:') and ':col' not in x for x in r['halcyon']) and all(x.startswith('sabotage:col') for x in r['varkesh']) and all(x.startswith('heist:intel') or x.startswith('courier:') for x in r['ostrova']),r)
    r=json.loads(await ev("""(()=>{const n=scOpen('halcyon').length;scTick();const same=scOpen('halcyon').length===n;S.T+=WKG.schLife+WKG.schPer+1;scTick();const lapsed=S.sch.halcyon.L.filter(e=>e.state==='off').length;const L0=leaderOf('halcyon');succession('halcyon','ousted');scTick();const gone=!S.sch.halcyon.L.some(e=>e.state==='off'&&e.why==='lapsed');return JSON.stringify({n,same,lapsed,gone,newBoss:leaderOf('halcyon')!==L0})})()"""))
    chk('schemes top up only on their period, lapse untaken, and die with their boss',r['same'] and r['lapsed']>0 and r['gone'] and r['newBoss'],r)
    # a declared player faction is a target
    r=json.loads(await ev("""(()=>{const P=S.player;undock();P.rp=5000;const sid=SECTOR_DEFS.map(d=>d.id).find(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]);exitSector();P.sector=sid;P.docked=null;enterSector(sid);P.cls='bulker';fitOf(P);refreshPlayerStats();devLedger(()=>{P.cargo={frame:2}});depFresh(P);const R=S.stations[sid];
      devLedger(()=>{inv.add(R.stock,'keel',1);inv.add(R.stock,'frame',2);inv.add(R.stock,'seal',1)});staUp(P,R);dockAction('declare','shield:hull');const decl=!!P.decl;
      scSecret('halcyon');leaderOf('halcyon').sec='Wrecker';let hit=0;for(let i=0;i<30&&!hit;i++){S.sch.halcyon.L=[];S.sch.halcyon.T=-1e9;S.T+=WKG.schPer;scTick();hit=scOpen('halcyon').some(e=>e.v===scMyVictim(P))}
      const e=scOpen('halcyon').find(e=>e.v===scMyVictim(P));const g={id:'of:test',kind:'official',payer:'halcyon',name:'Duty officer'};const pl={sid:P.sector,k:'st:'+P.sector,name:'x'};const offered=e?wkOffers(g,pl,P).some(o=>o.sch===e.id):null;
      window._sid=sid;return JSON.stringify({decl,hit,mv:scMyVictim(P),line:e&&scLine(e),offeredToMe:offered})})()"""))
    chk('a declared player faction\'s places are scheme targets (the AI acts against it), never offered to that faction\'s own pilot',r['decl'] and r['hit'] and r['offeredToMe'] is False,r)
    # a broker offers a scheme; taking it marks it taken; the job's own finish settles it
    r=json.loads(await ev("""(()=>{const P=S.player;P.decl=null;S.player.sworn=null;const R=ptSabPlace();if(!R)return JSON.stringify({noR:1});ptWalk(R.sid);const pl=vdPlace(LR);const g0=wkGiversAt(pl,P).find(g=>g.kind==='official');const f=R.owner;scSecret(f);leaderOf(f).sec='Spymaster';S.sch[f]={bid:scBossId(f),L:[],T:S.T};
      const tgt=Object.values(S.stations).filter(X=>X&&X.owner!==f&&FAC_IDS.includes(X.owner)&&X.hull>0&&X.kind!=='hive'&&HOP[pl.sid][X.sid]!==undefined).sort((a,b)=>HOP[pl.sid][a.sid]-HOP[pl.sid][b.sid])[0];if(!tgt||!g0)return JSON.stringify({noTgt:!tgt,R:R&&R.sid});const e={kind:'heist',tgt:{sid:tgt.sid,what:'intel',f:tgt.owner},v:tgt.owner,id:'scT1',boss:f,sec:'Spymaster',T0:S.T,until:S.T+3600,state:'open'};S.sch[f].L.push(e);
      const g=g0;const o=wkOffers(g,pl,P).find(x=>x.sch==='scT1');if(!o)return JSON.stringify({none:1});P.asg=[];const m=wkAccept([pl.k,g.id,o.key].join('|~|'));const a=P.asg[0];const taken=e.state;
      P.hsData=[{k:'intel',f:tgt.owner,T:S.T}];morCheck(P);const c0=P.credits;dockAction('wkpay',String(a.id));return JSON.stringify({m,taken,asgSch:a.sch,done:e.state,paid:P.credits-c0})})()"""))
    chk('a broker offers its boss\'s scheme; taken, it is the pilot\'s; finished and paid, the scheme is done',r.get('taken')=='taken' and r.get('asgSch')=='scT1' and r.get('done')=='done' and r.get('paid',0)>0,r)
    # the archive copy and its sale
    r=json.loads(await ev("""(()=>{const P=S.player,f='varkesh',buyer='halcyon';scSecret(f);leaderOf(f).sec='Wrecker';S.sch[f]={bid:scBossId(f),L:[],T:S.T};const R=Object.values(S.stations).find(X=>X&&X.owner===buyer&&X.hull>0&&X.kind!=='hive');
      S.sch[f].L.push({kind:'sabotage',tgt:{sid:R.sid,what:'reactor',owner:buyer},v:buyer,id:'scT2',boss:f,sec:'Wrecker',T0:S.T,until:S.T+3600,state:'open'});
      const H={mis:{hs:{what:'intel',sid:Object.values(S.stations).find(X=>X&&X.owner===f).sid,took:{cr:0,goods:[],data:null}}},bd:{stl:{}}};try{hsCrack(H)}catch(e){}const d=H.mis.hs.took.data;if(!d)return JSON.stringify({noData:1});d.f=f;d.sch=scCopy(f);P.hsData=[d];
      const jr=scJournalHtml(P);const rel0=relOf(buyer,f),g0=sabGar(R);const g={kind:'official',payer:buyer};const i=hsBuyerFor(g,P);if(i<0)return JSON.stringify({noBuyer:1,d});const m=hsSell(P,g,i);
      return JSON.stringify({sec:d.sec,n:d.sch.length,jr:jr.includes('Schemes you hold'),m,relDrop:rel0-relOf(buyer,f),guard:sabGar(R)/g0,counter:scOpen(buyer).some(e=>e.counter&&e.v===f)})})()"""))
    chk('the archive heist copies the power\'s schemes and its leader\'s secret, listed in the journal',r.get('sec')=='Wrecker' and r.get('n',0)>=1 and r.get('jr'),r)
    chk('sold to the power it names: guards doubled at the target, relations fall, a counter-scheme',r.get('relDrop',0)>0 and abs(r.get('guard',0)-2)<.01 and r.get('counter'),r)
    led=await ev(LED);chk('ledger exact',led=='exact',led)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('\n'+('ALL OK' if not fails else 'FAILED: '+', '.join(fails)))
asyncio.run(main())
