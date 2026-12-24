# Training leads into the story (Matt, 23 Dec 2026; src/persist/2045_trstory.js), on the real galaxy server: a finished section
# offers the next and the story, the start screen keeps the picks, the server pays the Training XP once and Act I opens for the
# guest, the story box, journal card and Overview card show, and the first job completes the first step.
#   CHROME=... python3 tools/tests/persist_trstory.py     (build the persistent copy first; DG_OUT=<folder> saves pictures)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT')
async def body(K):
  async def shot(pg,n):
    if OUT:await pg.screenshot(path=os.path.join(OUT,n+'.png'))
  await K.G("(()=>{window.__cel=[];const o=pxCelebrate;pxCelebrate=function(c){window.__cel.push(c.k1+' '+c.k2);return o.apply(this,arguments)};return 1})()")
  # ---- an untrained pilot on the server: the story is shut, and says how far it is
  r=json.loads(await K.G("JSON.stringify({l:S.player.px.plv,c:trsCardHtml(S.player),b:sttHtml(S.player)})"))
  K.check('untrained: level 1, the card and the HUD box say when the story opens',r['l']==1 and 'opens at Pilot level 2' in r['c'] and 'Training section' in r['c'] and 'Pilot level 2' in r['b'],r)
  # ---- a second page of the same browser: training, start to story
  pg=await K.C.context.new_page();E=[];pg.on('pageerror',lambda e:E.append(str(e)))
  ev=lambda c:pg.evaluate("c=>__dg.ev(c)",c)
  async def ready():await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=400000)
  await pg.goto(K.C.url,wait_until='domcontentloaded');await ready()
  await ev("(selPort='ew',selRole='mining',selCls='skiff',1)")
  await pg.click('#bTrain');t=await pg.inner_text('#trPick')
  K.check('the Training menu has six sections and no Guided start','6 · Outfitting' in t.replace('OUTFITTING','Outfitting') and 'guided' not in t.lower() and 'start the story' not in t.lower(),t)
  await pg.click('#trPick [data-trk="b1"]');await pg.wait_for_timeout(1500)
  await ev("(S.training.j=TRAIN[S.training.i].steps.length-1,trEnter(),1)");await pg.wait_for_timeout(800)
  await pg.click('#train [data-tr="ack"]');await pg.wait_for_selector('#train [data-trs="story"]',timeout=20000);await shot(pg,'1_section_complete')
  k=await ev("document.querySelector('#dock .c-foot [data-act=launch] kbd').textContent+kb('act')");K.check('the Launch button names the key',k=='FF',k)
  t=await pg.inner_text('#train');K.check('a finished section offers the next one and the story','Contracts and standing' in t.replace('CONTRACTS AND STANDING','Contracts and standing') and 'Varga' in t,t)
  await pg.click('#train [data-trs="next:b2"]');await pg.wait_for_timeout(2500)
  r=json.loads(await ev("JSON.stringify({t:S.training.track,j:S.training.j,d:S.player.docked,run:running,x:$('train').innerText.slice(0,60)})"))
  K.check('the next section starts at once',r['t']=='b2' and r['j']==0 and r['d']=='station' and r['run'],r)
  await ev("(S.training.j=TRAIN[S.training.i].steps.length-1,trEnter(),1)");await pg.wait_for_timeout(800);await pg.click('#train [data-tr="ack"]')
  await pg.wait_for_selector('#train [data-trs="story"]',timeout=20000)
  await pg.click('#train [data-trs="story"]');await pg.wait_for_selector('#trsCard:not([hidden])',timeout=400000);await ready();await pg.wait_for_timeout(1500);await shot(pg,'2_start_screen')
  r=json.loads(await ev("JSON.stringify({p:selPort,r:selRole,c:launchCls(),n:$('mpName').value,g:nsCode(),blk:nsBlock(),t:$('trsCard').innerText,st:$('start').hidden,fr:$('bTrain').classList.contains('fresh')})"))
  K.check('the start screen keeps the picks and points at Launch',r['p']=='ew' and r['r']=='mining' and r['c']=='skiff' and len(r['n'])>1 and r['g'] and not r['blk'] and 'Join' in r['t'] and not r['st'] and not r['fr'],r)
  await pg.click('#bTrain');t=await pg.inner_text('#trPick');K.check('the menu ticks finished sections and offers the story',t.count('✓')==2 and 'start the story' in t.lower(),t);await shot(pg,'3_training_menu')
  K.check('no page errors in training',not E,E[:3]);await pg.close()
  # ---- the trained pilot on the server: paid once, Act I open, everything shown
  await K.wait(14000)
  r=json.loads(await K.G("JSON.stringify({x:S.player.px.xp,l:S.player.px.plv,t:S.player.px.cnt.trained,f:!!S.player.px.ach.first,c:trsCardHtml(S.player),b:sttHtml(S.player),j:jrStoryNow(S.player),cel:(window.__cel||[]).join('|'),tab:dockTab})"))
  K.check('the server pays the Training XP: level 2, First Light',r['x']==600 and r['l']==2 and r['t']==1 and r['f'],[r['x'],r['l'],r['t'],r['f']])
  K.check('Act I opens for the guest: banner, HUD box, journal and Overview card','Dark gate' in r['cel'] and 'Dark gate' in r['b'] and 'Dark gate' in r['j'] and 'Dark gate' in r['c'] and 'Fly a freight run' in r['c'],r)
  K.check('the Overview has no story card (24 Dec 2026)',await K.G("dockTab==='home'&&!document.querySelector('#dBody .trs-card')"),r['tab']);await K.G("(dockClick('tab','pilot'),1)");await K.wait(400);t=await K.G("$('dBody').innerText");K.check('the Pilot page has the story','dark gate' in t.lower(),t[:400]);await shot(K.C,'4_overview')
  await K.wait(9000);x=await K.G("S.player.px.xp");K.check('paid once only',x==600 and await K.Hh("S.pilots.clipid1.px.cnt.trained")==1,x)
  h=json.loads(await K.G("(()=>{const a=pxLive();sttHtml(S.player);return JSON.stringify([a,pxLive(),TRS.live])})()"));K.check('a guest still earns nothing on its own screen',h==[False,False,0],h)
  await K.G("(dockClick('trsjob',''),1)");await K.wait(600);r=json.loads(await K.G("JSON.stringify([dockTab,jobSel])"));t=await K.G("$('dBody').innerText");K.check('Show me a job opens Jobs on a delivery',r[0]=='jobs' and str(r[1])[:2] in('r:','k:') and 'Select job' in t.replace('SELECT JOB','Select job'),[r,t[:300]]);await shot(K.C,'5_job')
  # a real delivery (a request for the 6 Conduit in the pilot's hangar): the step is done, and its message waits for the launch
  cr=await K.G("S.player.credits")
  k=await K.Hh("(()=>{const k={id:S.nextId++,fac:'neutral',st:'ew',item:'wire',n:6,n0:6,reward:300,until:S.T+7200};S.contracts.push(k);return k.id})()");await K.wait(1500)
  await K.G("(dockTab='jobs',renderDock(),1)")
  
  for _ in range(40):
    if await K.G(f"(S.contracts||[]).some(c=>c.id==={k})"):break
    await K.wait(500)
  await K.G(f"(dockClick('deliver','{k}'),1)")
  for _ in range(50):
    if await K.G("!!S.player.px.story.done.i_job&&STTN.length>1"):break
    await K.wait(500)
  await K.G("(dockTab='home',renderDock(),1)");await K.wait(1500)
  r=json.loads(await K.G("JSON.stringify({d:!!S.player.px.story.done.i_job,n:STTN.map(x=>x.msg),c:trsCardHtml(S.player),cr:S.player.credits,err:dockErr})"))
  K.check('the first step completes, pays, and the card moves on',r['d'] and any('Varga pays' in m for m in r['n']) and 'Answer a distress call' in r['c'] and r['cr']>=cr+700,[cr,r]);await shot(K.C,'6_next_step')
  await K.G("(dockClick('trsfold',''),1)");K.check('the card folds',await K.G("sttFold()&&!/Next step/.test(trsCardHtml(S.player))"),1);await K.G("(localStorage.setItem(STT.key,'0'),1)")
  await K.G("(document.activeElement&&document.activeElement.blur(),undock(),1)");await K.wait(4000)
  r=json.loads(await K.G("JSON.stringify({d:S.player.docked,h:$('hStory')?$('hStory').hidden:null,t:$('hStory')?$('hStory').textContent:''})"));K.check('in flight the story box shows, with the message that waited',not r['d'] and r['h'] is False and 'dark gate' in r['t'].lower() and 'Varga pays' in r['t'] and 'more on the Pilot page' in r['t'],r);await shot(K.C,'7_flight')
  await K.wait(9000);await shot(K.C,'8_flight_box')
  r=json.loads(await K.G("(()=>{const a=$('hStory').getBoundingClientRect();return JSON.stringify([a.top,a.bottom,innerHeight])})()"));K.check('the box ends above the radar',r[1]<=r[2]-200 or r[1]-r[0]<45,r)
pkit_run(body)
