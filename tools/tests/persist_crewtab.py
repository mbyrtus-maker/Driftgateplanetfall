# The Company screen's Jobs section (2141_crewtab.js; Matt, 30 Dec 2026), as a guest on the real galaxy server: a posted job for a
# colony you no longer hold doesn't blank the view, and Jobs, Crews and Black market are tabs of their own.
#   python3 tools/tests/persist_crewtab.py     (build first: python3 tools/build.py --persist; DG_OUT=<folder> keeps screenshots)
#   PK_SAVE=<a server latest.json> CT_AS=<pilot key>: draws that galaxy's own jobs, crews and dock board as that pilot sees them
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT');AS=os.environ.get('CT_AS')
SEE="""(()=>{const B=$('coBody'),q=s=>[...B.querySelectorAll(s)],t=e=>e.textContent.trim();return JSON.stringify({subs:q('.uxsub .cov').map(t),on:q('.uxsub .cov.on').map(t),
  jobs:q('.corow[data-arg^="crews:p:"]').map(t),crews:q('.corow[data-arg^="crews:c:"]').length,det:t(B.querySelector('.codet')||B).slice(0,60),
  hire:q('[data-arg="crews:hire"]').length,post:q('[data-arg="crews:post"]').length,chips:q('[data-co=cov]').length,old:/Your AI crews work from your depots/.test(B.textContent)})})()"""
async def body(K):
  async def see():return json.loads(await K.G(SEE))
  async def click(sel):
    await K.C.click(sel);await K.wait(700)
  async def shot(n):
    if OUT:await K.C.screenshot(path=os.path.join(OUT,n),timeout=90000)
  await K.G("(()=>{if(typeof gdHide==='function')gdHide=()=>false;return 1})()")
  if AS:
    # the owner's own screen, drawn from the server's copy of the galaxy
    # (the galaxy's own pilot isn't this browser: hand the guest's screen that pilot's key)
    await K.G(f"(()=>{{const pk0=pkeyOf;pkeyOf=function(P){{return P===S.player?{json.dumps(AS)}:pk0.apply(this,arguments)}};return 1}})()")
  else:
    print(await K.Hh("""(()=>{const P=S.pilots.clipid1,R=Object.values(S.stations).find(x=>isDepotF(x)&&FAC_IDS.includes(x.owner));
      R.owner='player';R.pid='clipid1';R.crew=[1,2].map(i=>({id:990100+i,name:'Tester '+i,cls:'dredger',job:'guard'}));P.credits=9e5;
      const j=(id,sid,x)=>pjList().push({id,pid:'clipid1',sid,kind:'supply',item:'food',n:10,mean:300,bid:300,posted:S.T,claimAt:S.T+9e5,state:'done',msg:'withdrawn',...x});
      const c=(S.cols||[]).find(c=>c.owner!=='player');j(990201,'C'+c.id);j(990202,'C987654');j(990203,R.sid,{state:'open'});return R.name+' / '+c.name})()"""))
  me=json.dumps(AS or 'clipid1')
  for i in range(40):
    if await K.G(f"pjList().some(j=>j.pid==={me})&&Object.values(S.stations).some(R=>R.owner==='player'&&R.pid==={me}&&(R.crew||[]).length)"):break
    await K.wait(500)
  await K.G("(()=>{coSub.jobs='posted';uxGo('jobs');$('company').hidden=false;renderCompany();return 1})()");await K.wait(500)
  r=await see();print(r);await shot('jobs.png')
  K.check('Jobs, Crews and Black market',r['subs']==['Jobs','Crews','Black market'] and r['on']==['Jobs'],r)
  K.check('the posted jobs are listed, lost colonies included',len(r['jobs'])>=(1 if AS else 3) and not r['old'],r['jobs'])
  if not AS:K.check('a deleted colony still has a name',any('a lost colony' in x for x in r['jobs']),r['jobs'])
  K.check('no crews among them, Post a job but no Hire',r['crews']==0 and r['post']==1 and r['hire']==0 and r['chips']==0,r)
  await click('#coBody [data-arg="crews:post"]');r=await see();K.check('Post a job opens',r['det'].startswith('Post a job'),r['det']);await shot('post.png')
  await click('#coBody .uxsub [data-arg=crews]');r=await see();print(r);await shot('crews.png')
  K.check('Crews lists the crews and no jobs',r['crews']>=2 and not r['jobs'] and r['on']==['Crews'] and r['hire']==1 and r['post']==0,r)
  await click('#coBody [data-arg="crews:hire"]');r=await see();K.check('Hire a pilot opens',r['det'].startswith('Hire a pilot'),r['det'])
  await click('#coBody .uxsub [data-arg=bm]');r=await see();K.check('Black market opens',r['on']==['Black market'],r['on'])
  # the dock's own job board
  n=await K.G("(()=>{$('company').hidden=true;dockTab='jobs';jobFilter='haul';renderDock();return JSON.stringify([!!document.querySelector('#dBody .cowrap,#dBody .jctype'),jobsList(dockCtx(),S.player,[],true,true).length])})()")
  K.check('the dock job board draws, with jobs',json.loads(n)[0] and json.loads(n)[1]>0,n);await shot('board.png')
pkit_run(body)
