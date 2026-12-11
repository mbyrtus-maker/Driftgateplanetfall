# Posting a job (Matt, 11 Dec 2026; persistent test copy): every Post a job panel shows the store on the goods, greys out goods with
# none for a Haul job, caps the amount at the store (Haul) or the rock left (Mine), says what the chosen kind does, and turns Post
# off with a reason when there is nothing to haul. Run on test/index.html (DG_GAME).
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':900});errs=[];bad=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    def check(name,ok,info=''):
      print(('ok   ' if ok else 'FAIL ')+name,info)
      if not ok:bad.append(name)
    r=json.loads(await ev("""(()=>{const P=S.player;devLedger(()=>{P.credits+=160000});let hh=40;while(coHueClash(hh))hh+=11;coSave(P,`name=Tester%20Works;logo=2;design=2;hue=${hh};tx=0.05;svc=100;dock=0`);undock();const sid=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id])[0];exitSector();P.sector=sid;P.docked=null;enterSector(sid);running=false;devLedger(()=>{P.cargo={kit_depot:1}});depFresh(P);const R=S.stations[sid];window._S=sid;
      devLedger(()=>{S.econ.treasury[P.co.w]+=60000});for(const k in R.stock)if(['wire','coil','plate','lattice','frame','fe','cu','ir','au','nu','xc'].includes(k))devLedger(()=>{delete R.stock[k]});devLedger(()=>{R.stock.wire=4});
      P.docked='station';openDock('works');dockTab='bjobs';Object.assign(pjForm,{kind:'haul',item:'wire',n:20,bid:'medium'});renderDock();const d=$('dock');
      const pb=d.querySelector('[data-act=pjpost]'),cu=d.querySelector('[data-act=pjf][data-arg="item:cu"]'),wi=d.querySelector('[data-act=pjf][data-arg="item:wire"]'),plus=d.querySelector('[data-act=pjf][data-arg="n:1"]');
      const out={n:pjForm.n,arg:pb&&pb.dataset.arg,pOff:pb&&pb.disabled,cuOff:cu&&cu.disabled,wiTxt:wi&&wi.textContent,plusOff:plus&&plus.disabled,txt:d.querySelector('#dBody').textContent};
      if(pb&&!pb.disabled){pb.click()}out.msg=dockErr;out.posted=pjList().filter(j=>j.sid===sid&&j.kind==='haul'&&j.state==='open').map(j=>j.n);
      devLedger(()=>{delete R.stock.wire});pjForm.item='wire';renderDock();const pb2=d.querySelector('[data-act=pjpost]');out.empty={off:pb2.disabled,txt:d.querySelector('#dBody').textContent};
      pjForm.kind='supply';pjForm.item='plate';pjForm.n=20;renderDock();const pb3=d.querySelector('[data-act=pjpost]');out.sup={n:pjForm.n,off:pb3.disabled,cu:d.querySelector('[data-act=pjf][data-arg="item:cu"]').disabled,txt:d.querySelector('#dBody').textContent};
      pjForm.kind='mine';pjForm.n=20;renderDock();out.mine={n:pjForm.n,rock:pjfRock(sid),txt:d.querySelector('#dBody').textContent};
      pjForm.kind='guard';renderDock();out.guard=/stands guard/.test(d.querySelector('#dBody').textContent);
      pjForm.kind='haul';coPk.crews='post';const jd=jbDetail(P,myDepots(P),[],[]);out.co=/Haul & sell/.test(jd)&&/takes the goods out of the store/.test(jd);
      return JSON.stringify(out)})()"""))
    t=r['txt']
    check('Haul: the amount is capped at the store (4 Conduit), shown beside it, and +1 is off',r['n']==4 and r['arg'].endswith(':haul:wire:4:medium') and '4 Conduit in the store' in t and r['plusOff'],{k:r[k] for k in ['n','arg','plusOff']})
    check('Haul: goods with none are greyed out; the button shows the stock',r['cuOff'] and r['wiTxt'].strip().endswith('4'),{'cu':r['cuOff'],'wi':r['wiTxt']})
    check('Haul is labelled "Haul & sell" and the panel says what it does','Haul & sell' in t and 'takes the goods out of the store' in t)
    check('Posting the capped Haul job works',r['msg'].startswith('✓') and r['posted']==[4],r['msg'])
    check('Haul with an empty store: Post is off and says why',r['empty']['off'] and 'holds no' in r['empty']['txt'])
    check('Supply needs no stock: amount kept, goods open, Post on',r['sup']['n']==20 and not r['sup']['cu'] and not r['sup']['off'] and 'Needs nothing in stock' in r['sup']['txt'],r['sup']['n'])
    check('Mine: capped at the rock left and says so',r['mine']['n']==min(20,r['mine']['rock']) and 't of rock left' in r['mine']['txt'],{'n':r['mine']['n'],'rock':r['mine']['rock']})
    check('Guard says what it does',r['guard'])
    check('Company → Jobs → Post a job gets the same',r['co'])
    r=json.loads(await ev("""(()=>{const P=S.player,sid=_S,R=S.stations[sid];pjList().length=0;const ps=Object.keys(PLANETS).find(s=>!coOf(s)&&PLANETS[s].type!=='gas'&&!(S.stations[s]&&hostile(sideNorm('player'),S.stations[s].owner)));
      const c=devLedger(()=>{const c=coMake('player',ps,3,0,{});inv.add(c.store,'plate',20);return c});const K=ccKey(c);window._C=c;
      const cr0=P.credits;devLedger(()=>{S.econ.treasury[P.co.w]+=P.credits;P.credits=0});const out={};const d=$('dock');
      pjForm.at=sid;Object.assign(pjForm,{kind:'supply',item:'plate',n:10,bid:'medium'});renderDock();
      out.strip=!!d.querySelector(`[data-act=pjf][data-arg="at:${K}"]`);
      out.depOn=!d.querySelector('[data-act=pjpost]').disabled;
      d.querySelector(`[data-act=pjf][data-arg="at:${K}"]`).click();
      const pb=d.querySelector('[data-act=pjpost]');out.colArg=pb&&pb.dataset.arg;out.colOn=pb&&!pb.disabled;out.colTxt=/Post a job for/.test(d.querySelector('#dBody').textContent);
      if(pb&&!pb.disabled)pb.click();out.msg1=dockErr;
      d.querySelector(`[data-act=pjf][data-arg="at:${sid}"]`).click();out.back=(d.querySelector('[data-act=pjpost]')||{}).dataset.arg;
      exitSector();P.sector=c.sid;enterSector(c.sid);P.docked='col';P.colId=c.id;d.hidden=false;dockTab='manage';coHSub='post';pjForm.kind='supply';pjForm.item='food';renderDock();
      const pc=d.querySelector('[data-co=pjpost]');out.atColOn=pc&&!pc.disabled;if(pc&&!pc.disabled)pc.click();out.msg2=dockErr;d.hidden=true;
      coPk.crews='post';pjForm.sid=sid;const D=myDepots(P);let jd=jbDetail(P,D,[],[]);out.coWhere=jd.includes(`data-arg="sid:${K}"`);out.coDepOn=!/data-co="pjpost"[^>]*disabled/.test(jd);
      pjForm.sid=K;jd=jbDetail(P,D,[],[]);out.coCol=jd.includes(`data-arg="${K}:`)&&/Post a job for/.test(jd)&&!/data-co="pjpost"[^>]*disabled/.test(jd);
      out.posted=pjList().filter(j=>j.sid===K).length;devLedger(()=>{P.credits=cr0;S.econ.treasury[P.co.w]-=cr0});return JSON.stringify(out)})()"""))
    check('Station → Jobs offers "Post for" your colonies; Post stays on with an empty wallet and a full treasury',r['strip'] and r['depOn'],r)
    check('picking the colony there shows its form, and posting it works',r['colTxt'] and r['colOn'] and str(r['colArg']).startswith('C') and r['msg1'].startswith('✓'),{k:r[k] for k in ['colArg','colOn','msg1']})
    check('back to the base, the form posts for the base again',str(r['back']).startswith(await ev('_S')+':'),r['back'])
    check("the colony's own Post a job (Jobs office) posts from the treasury",r['atColOn'] and r['msg2'].startswith('✓'),r['msg2'])
    check('Company → Jobs → Post a job lists the colony under Where and posts for it from the treasury',r['coWhere'] and r['coDepOn'] and r['coCol'] and r['posted']==2,r)
    if os.environ.get('SHOT'):
      await ev("(()=>{const P=S.player;if(P.docked)undock();exitSector();P.sector=_S;enterSector(_S);P.docked='station';$('dock').hidden=true;openDock('works');dockTab='bjobs';pjForm.at=_S;const R=S.stations[_S];devLedger(()=>{R.stock.wire=4});pjList().length=0;Object.assign(pjForm,{kind:'haul',item:'wire',n:20});renderDock();const el=document.querySelector('#dock [data-act=pjpost]');el.scrollIntoView({block:'end'})})()")
      await pg.wait_for_timeout(300);await pg.screenshot(path=os.environ['SHOT'])
      await ev("(()=>{const P=S.player;if(P.docked)undock();exitSector();P.sector=_S;enterSector(_S);P.docked='station';$('dock').hidden=true;openDock('works');dockTab='bjobs';pjForm.at=ccKey(_C);renderDock();const el=document.querySelector('#dock [data-act=pjpost]');el.scrollIntoView({block:'end'})})()")
      await pg.wait_for_timeout(300);await pg.screenshot(path=os.environ['SHOT'].replace('.png','_colony.png'))
    check('no errors',not errs,errs[:3])
    print('ALL OK' if not bad else 'FAILED: '+', '.join(bad))
    await b.close()
asyncio.run(main())
