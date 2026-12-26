# usage: python3 tools/tests/jobcats.py   (DG_OUT=<folder> keeps screenshots; DG_GAME=<file> tests another build)
# Tests the persistent test copy, test/index.html (src/persist/987_jobcats.js; build with tools/build.py --persist).
# The Jobs board's two rows (Matt, 11 Dec 2026): the job type (All, Haul, Mine, Fight, Scout, Scavenge, Corvette), opened on your hull's
# type, and filters within it (Fight: Bounties, Escorts, Raids, Guard, Brood; the other types their own). After 40 minutes of galaxy
# at a freeport: the type row (no separate Escort tab), an interceptor opens on Fight, each filter's rows are of that filter, a new
# type starts on its All, rows keep their own kind after drawing (the job you fly, Comms jobs), a corvette opens on Corvette,
# corvette jobs listed in an interceptor but taken only in a corvette; ledger exact, no page errors.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
OUT=os.environ.get('DG_OUT')
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr:'+(l.credits-S.ledger0.credits));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info) if info!='' else ''),flush=True)
  if not ok:fails.append(name)
TABS="""(()=>[...document.querySelectorAll('#dock .jctype button[data-act=jfil]')].map(b=>b.dataset.arg+'='+b.textContent.trim()))()"""
SUBS="""(()=>[...document.querySelectorAll('#dock .jcsub button[data-act=jsub]')].map(b=>b.dataset.arg+'='+b.textContent.trim()))()"""
ROWS="""(()=>[...document.querySelectorAll('#dock [data-act=jsel]')].map(b=>b.dataset.arg))()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    # the persistent page refuses a solo start (1820_nosolo.js): this board test needs one
    await pg.evaluate("__dg.ev('nsBlock=()=>false')")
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
    tabs=await ev(TABS);print('types',tabs)
    keys=[t.split('=')[0] for t in tabs]
    chk('the type row: Haul, Mine, Fight, Scout, Scavenge, Corvette, no All',keys==['haul','mine','fight','scout','scav','corv'],keys)
    chk('the Corvette type counts its jobs in an interceptor',not tabs[-1].endswith(' 0'),tabs[-1])
    chk('an interceptor opens on Fight',await ev("jobFilter")=='fight',await ev("jobFilter"))
    subs=await ev(SUBS);print('fight filters',subs)
    sk=[t.split('=')[0] for t in subs]
    chk('Fight has the filter row with Bounties and Brood','all' not in sk and 'bounty' in sk and 'brood' in sk,sk)
    await shot('jobs_fight.png')
    async def rows_of(ty):
      ids=await ev(ROWS)
      m=json.loads(await ev("(()=>{JB_CAT=true;jobSub='all';const L=jobsList(dockCtx(),S.player,[],true,true);JB_CAT=false;const m={};for(const j of L){m[j.id]=[j.ty,j._sub||'other'];if(j._ty0){j.ty=j._ty0;delete j._ty0}}return JSON.stringify(m)})()"))
      return ids,m
    for ty in ['fight','haul','mine','scout','scav','corv']:
      await ev(f"(()=>{{if(jobFilter!=='{ty}')dockClick('jfil','{ty}');return 1}})()");await pg.wait_for_timeout(200)
      chk(f'{ty}: a new type starts with no filter',await ev("jobSub")=='all')
      sk=[t.split('=')[0] for t in await ev(SUBS)]
      print(' ',ty,'filters',await ev(SUBS))
      for k in sk:
        await ev(f"(()=>{{dockClick('jsub','{k}');return 1}})()");await pg.wait_for_timeout(150)
        ids=await ev(ROWS);_,m=await rows_of(ty);await ev(f"(()=>{{jobSub='{k}';return 1}})()")
        bad=[i for i in ids if m.get(i,[None,None])!=[ty,k]]
        chk(f'{ty} / {k}: {len(ids)} rows, all of it',ids and not bad,bad[:3])
        if (ty,k) in (('fight','bounty'),('fight','brood'),('haul','deliver')):await shot(f'jobs_{ty}_{k}.png')
        if (ty,k)==('fight','bounty'):
          await ev("(()=>{dockClick('jsub','bounty');return 1})()");await pg.wait_for_timeout(150)
          chk('clicking the picked filter again turns it off',await ev("jobSub")=='all' and await ev("jobFilter")=='fight')
          await ev("(()=>{dockClick('jsub','bounty');return 1})()");await pg.wait_for_timeout(150)
          t=await ev("(()=>[...document.querySelectorAll('#dock [data-act=jsel] b')].map(b=>b.textContent).join(' | '))()");chk('Unbound culls are under Fight / Bounties','Unbound cull' in t,t[:160])
      if ty=='corv':await shot('jobs_corv.png')
    await ev("(()=>{if(jobFilter!=='corv')dockClick('jfil','corv');dockClick('jfil','corv');return 1})()");await pg.wait_for_timeout(150)
    nall=len(await ev(ROWS));chk('clicking the picked type again shows every job',await ev("jobFilter")=='all' and nall>=sum(int(t.split(' ')[-1]) for t in tabs)-5,f'{await ev("jobFilter")} {nall} rows')
    chk('no filter row with no type picked',await ev(SUBS)==[])
    # the window keeps its height whatever the filter (Matt: resizing the whole window was jarring); other tabs are left alone
    H=[]
    for k in ['bounty','guard','brood','escort']:
      await ev(f"(()=>{{if(jobFilter!=='fight')dockClick('jfil','fight');if(jobSub!=='{k}')dockClick('jsub','{k}');return 1}})()");await pg.wait_for_timeout(150)
      H.append(await ev("Math.round(document.querySelector('#dock>.console').getBoundingClientRect().height)"))
      if k=='guard':await shot('jobs_short_list.png')
    chk('the Jobs window keeps one height across filters',len(set(H))==1,H)
    th=await ev("(()=>{dockTab='trade';renderDock();const h=Math.round(document.querySelector('#dock>.console').getBoundingClientRect().height);const c=document.getElementById('dock').classList.contains('jbfull');dockTab='jobs';renderDock();return h+' '+c})()")
    chk('another tab is not held at full height',th.endswith('false'),th)
    chk('rows keep their own kind after drawing',await ev("(JOBS_LAST||[]).filter(j=>j._ty0).length")==0)
    chk('the game kinds are unchanged outside the board',await ev("Object.keys(JOB_TY).join(',')")=='haul,mine,fight,scout,depot,corv,cvesc,scav',await ev("Object.keys(JOB_TY).join(',')"))
    # a bounty selected from the board is recorded as a fight job
    r=await ev("(()=>{const L=jobsList(dockCtx(),S.player,[],true,true);const j=L.find(x=>String(x.id).startsWith('ce:'));if(!j)return'none';dockClick('jfil','all');renderDock();const r=JOBS_LAST.find(x=>x.id===j.id);return r?r.ty:'gone'})()")
    chk('an escort row is still a fight job in JOBS_LAST',r in ('fight','none'),r)
    # corvette rows in an interceptor: marked and not takeable; in a corvette: takeable
    r=json.loads(await ev("(()=>{const L=jobsList(dockCtx(),S.player,[],true,true).filter(j=>j.ty==='corv');return JSON.stringify({n:L.length,need:L.every(j=>/corvette/.test(j.need||'')),btn:L.some(j=>j.btn)})})()"))
    chk('corvette jobs listed in an interceptor, marked, no take button',r['n']>0 and r['need'] and not r['btn'],r)
    r=await ev("(()=>{devCvMe&&devCvMe('halcyon',['weapons','intel','payload']);const P=S.player;const L=jobsList(dockCtx(),P,[],true,true).filter(j=>j.ty==='corv');const J=L.find(j=>j.btn&&j.btn[0]==='cvjtake');if(!J)return 'no take '+P.cls+' '+L.length;dockAction('cvjtake',J.btn[1]);return P.cls+' took '+(P.cvj?P.cvj.title:'nothing')+' · rows '+L.length})()")
    chk('in a corvette the job is taken',' took ' in r and 'nothing' not in r,r)
    await ev("(()=>{jbDockN++;renderDock();return 1})()");await pg.wait_for_timeout(300)
    chk('a corvette opens on Corvette',await ev("jobFilter")=='corv',await ev("jobFilter"))
    await shot('jobs_corv_in_corvette.png')
    chk('ledger exact',(await ev(LED))=='exact',await ev(LED))
    chk('no page errors',not errs,errs[:3])
    await b.close()
  print('ALL OK' if not fails else 'FAILED: '+', '.join(fails))
asyncio.run(main())
