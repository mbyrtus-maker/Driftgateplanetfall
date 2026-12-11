# usage: python3 tools/tests/jobcats.py   (DG_OUT=<folder> keeps screenshots; DG_GAME=<file> tests another build)
# Tests the persistent test copy, test/index.html (src/persist/987_jobcats.js; build with tools/build.py --persist).
# The Jobs board's Fight tab is five tabs (Matt, 11 Dec 2026): Bounties, Escorts, Raids, Guard and Brood; the old Escort tab is
# folded into Escorts; every Brood job is under Brood; corvette jobs are listed in any hull, marked "Needs a corvette".
# After 40 minutes of galaxy at a freeport: the tabs and their counts, no Fight or second Escort tab, each tab's rows of the
# right kind (a tab may be empty in a given galaxy, but Bounties and Corvette never are), rows keep their own kind (fight) after the board is drawn (the job you fly, Comms jobs), a combat hull opens
# on All, a corvette job can't be taken from an interceptor but can from a corvette; ledger exact, no page errors.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
OUT=os.environ.get('DG_OUT')
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info) if info!='' else ''),flush=True)
  if not ok:fails.append(name)
TABS="""(()=>[...document.querySelectorAll('#dock .coviews button[data-act=jfil]')].map(b=>b.dataset.arg+'='+b.textContent.trim()))()"""
ROWS="""(()=>[...document.querySelectorAll('#dock [data-act=jsel]')].map(b=>b.dataset.arg))()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    async def shot(name):
      if OUT:
        await pg.wait_for_timeout(600)
        try:await pg.screenshot(path=os.path.join(OUT,name),timeout=90000)
        except Exception as e:print('  (no screenshot: %s)'%str(e)[:80],flush=True)
    await ev("(()=>{running=false;exitSector();W=null;for(let i=0;i<240;i++){S.T+=10;strategicTick();updateEvents()}return 1})()")
    await ev("(()=>{const P=S.player;P.sector='cw';P.docked=null;enterSector('cw');P.docked='station';openDock('jobs');dockTab='jobs';renderDock();return 1})()")
    await pg.wait_for_timeout(500)
    tabs=await ev(TABS);print('tabs',tabs)
    keys=[t.split('=')[0] for t in tabs]
    chk('the five kinds are tabs',all(k in keys for k in ['bounty','escort','raid','guard','brood']),keys)
    chk('no Fight tab and no second Escort tab',('fight' not in keys) and ('cvesc' not in keys),keys)
    chk('a combat hull opens on All',await ev("jobFilter")=='all',await ev("jobFilter"))
    await shot('jobs_all.png')
    # each tab: its rows are of that kind
    for k in ['bounty','escort','raid','guard','brood','corv']:
      await ev(f"(()=>{{dockClick('jfil','{k}');return 1}})()");await pg.wait_for_timeout(250)
      ids=await ev(ROWS)
      kinds=json.loads(await ev("(()=>{JB_CAT=true;const L=jobsList(dockCtx(),S.player,[],true,true);JB_CAT=false;const m={};for(const j of L)m[j.id]=j.ty;return JSON.stringify(m)})()"))
      bad=[i for i in ids if kinds.get(i)!=k]
      chk(f'{k}: every row is a {k} job',not bad and (len(ids)>0 or k not in ('bounty','corv')),f'{len(ids)} rows, wrong: {bad[:3]}')
      if k in ('bounty','brood','escort','corv'):await shot(f'jobs_{k}.png')
      if k=='brood':
        t=await ev("(()=>[...document.querySelectorAll('#dock [data-act=jsel] b')].map(b=>b.textContent).join(' | '))()");print('  brood rows:',t[:300])
      if k=='bounty':
        t=await ev("(()=>[...document.querySelectorAll('#dock [data-act=jsel] b')].map(b=>b.textContent).join(' | '))()");chk('Unbound culls are under Bounties','Unbound cull' in t,t[:200])
    chk('rows keep their own kind after drawing',await ev("(JOBS_LAST||[]).filter(j=>JOB_CAT[j.ty]||j._ty0).length")==0)
    chk('the game kinds are unchanged outside the board',await ev("Object.keys(JOB_TY).join(',')")=='haul,mine,fight,scout,depot,corv,cvesc',await ev("Object.keys(JOB_TY).join(',')"))
    # a bounty selected from the board is recorded as a fight job
    r=await ev("(()=>{const L=jobsList(dockCtx(),S.player,[],true,true);const j=L.find(x=>String(x.id).startsWith('ce:'));if(!j)return'none';dockClick('jfil','all');renderDock();const r=JOBS_LAST.find(x=>x.id===j.id);return r?r.ty:'gone'})()")
    chk('an escort row is still a fight job in JOBS_LAST',r in ('fight','none'),r)
    # corvette rows in an interceptor: marked and not takeable; in a corvette: takeable
    r=json.loads(await ev("(()=>{const L=jobsList(dockCtx(),S.player,[],true,true).filter(j=>j.ty==='corv');return JSON.stringify({n:L.length,need:L.every(j=>/corvette/.test(j.need||'')),btn:L.some(j=>j.btn)})})()"))
    chk('corvette jobs listed in an interceptor, marked, no take button',r['n']>0 and r['need'] and not r['btn'],r)
    r=await ev("(()=>{devCvMe&&devCvMe('halcyon',['weapons','intel','payload']);const P=S.player;const L=jobsList(dockCtx(),P,[],true,true).filter(j=>j.ty==='corv');const J=L.find(j=>j.btn&&j.btn[0]==='cvjtake');if(!J)return 'no take '+P.cls+' '+L.length;dockAction('cvjtake',J.btn[1]);return P.cls+' took '+(P.cvj?P.cvj.title:'nothing')+' · rows '+L.length})()")
    chk('in a corvette the job is taken',' took ' in r and 'nothing' not in r,r)
    await ev("(()=>{dockClick('jfil','corv');return 1})()");await shot('jobs_corv_in_corvette.png')
    chk('ledger exact',(await ev(LED))=='exact',await ev(LED))
    chk('no page errors',not errs,errs[:3])
    await b.close()
  print('ALL OK' if not fails else 'FAILED: '+', '.join(fails))
asyncio.run(main())
