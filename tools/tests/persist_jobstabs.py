# The dock's Jobs tab (2078_jobstabs.js; Matt, 24 Dec 2026), as a guest on the real galaxy server: its views are Current and Black
# Market only; the "Intel work for" line shows with the Scout and Corvette types and nowhere else, and picking a power there reaches
# the server; a sworn pilot's Hire pilots is under Pilot.
#   python3 tools/tests/persist_jobstabs.py     (build first: python3 tools/build.py --persist; DG_OUT=<folder> keeps screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT')
SEE="""(()=>{const d=$('dock');return JSON.stringify({tab:dockTab,subs:[...d.querySelectorAll('#dTabs .stab')].map(b=>b.textContent.trim()),
  type:jobFilter,intel:d.querySelectorAll('#dBody [data-act=intelfor]').length,
  order:[...d.querySelectorAll('#dBody .jctype,#dBody .jcsub,#dBody [data-act=intelfor],#dBody .cowrap,#dBody .empty')].map(e=>e.dataset.act||e.className.split(' ').pop()).filter((x,i,a)=>x!==a[i-1])})})()"""
async def body(K):
  async def see():return json.loads(await K.G(SEE))
  async def click(sel):
    await K.C.click(sel);await K.wait(900)
  async def shot(n):
    if OUT:await K.C.screenshot(path=os.path.join(OUT,n),timeout=90000)
  await K.Hh("(()=>{const P=S.pilots.clipid1;P.sworn=null;P.intelFor=null;P.rating=5;return 1})()")
  await K.wait(4000);await K.G("(()=>{if(typeof gdHide==='function')gdHide=()=>false;dockTab='home';renderDock();return 1})()")
  await click('#dTabs .mtab[data-arg=jobs]');r=await see();print(r)
  K.check('Jobs shows Current and Black Market, nothing else',r['subs']==['Current','Black Market'],r)
  for ty in ['haul','mine','fight','scout','scav','corv']:
    if (await see())['type']!=ty:await click(f'#dBody [data-act=jfil][data-arg={ty}]')
    r=await see();want=3 if ty in('scout','corv') else 0
    K.check(f'{ty}: the intel line is '+('there' if want else 'not there'),r['type']==ty and r['intel']==want,r)
    if want:K.check(f'{ty}: it sits under the buttons, above the list',r['order'][0]=='jctype' and r['order'][-2]=='intelfor',r['order'])
    if ty in('fight','scout','corv'):await shot(f'jobs_{ty}.png')
  # depot missions sit with the work they are (Matt, 26 Dec 2026): one of each kind posted on the server at a depot in reach
  print('depot missions',await K.Hh("""(()=>{const P=S.pilots.clipid1,R=Object.values(S.stations).filter(x=>isDepotF(x)&&HOP[P.sector][x.sid]<=DPM.near).sort((a,b)=>HOP[P.sector][a.sid]-HOP[P.sector][b.sid])[0],f=R.owner,to=NEIGH[R.sid][0];
    P.stand=P.stand||{};S.dpmT=S.T+3600;S.dpf={...(S.dpf||{}),[R.sid]:2};const t=(S.traders||[]).find(x=>x.kind==='haul')||{id:-1};
    S.dpm=[{k:'def',th:'raid',tid:1,who:'pirate'},{k:'def',th:'raid',tid:2,who:'brood'},{k:'swp',n:4,sys:[R.sid]},{k:'pick',to},{k:'conv',tid:t.id},{k:'wreck',wid:1,wsid:R.sid,wname:'Test',wside:f,n:20}]
      .map((o,i)=>({id:990001+i,sid:R.sid,f,t0:S.T,until:S.T+3600,taker:null,...o}));return R.name})()"""));await K.wait(6000)
  WANT={990001:('fight','guard'),990002:('fight','brood'),990003:('fight','raid'),990004:('fight','guard'),990005:('fight','escort'),990006:('scav','space')}
  K.check('there is no Depot type',await K.G("!document.querySelector('#dBody [data-act=jfil][data-arg=depot]')"))
  for i,(ty,sub) in WANT.items():
    if (await see())['type']!=ty:await click(f'#dBody [data-act=jfil][data-arg={ty}]')
    if await K.G("jobSub")!=sub:await click(f'#dBody [data-act=jsub][data-arg={sub}]')
    row=await K.G(f"(document.querySelector('#dBody [data-act=jsel][data-arg=\"dpm:{i}\"]')||{{}}).textContent||''")
    K.check(f'depot mission {i} is under {ty} / {sub}, naming the depot to fly to','Fly to' in row,row)
    if i in(990001,990006):
      await click(f'#dBody [data-act=jsel][data-arg="dpm:{i}"]');await shot(f'depot_{ty}_{sub}.png')
  # Scavenge: a wreck in space where you have intel (not one where you don't), a crashed capital on a planet
  r=json.loads(await K.Hh("""(()=>{const P=S.pilots.clipid1,k=pkeyOf(P),K=intelSectors(P),far=Object.keys(S.sectors).find(s=>!K.has(s)),mk=(sid,id)=>{const s=S.sectors[sid];(s.wrecks=s.wrecks||[]).push({id,cls:'escort',side:'varkesh',name:'Tester '+id,x:3000,y:0,z:0,q:{x:0,y:0,z:0,w:1},R:60,born:S.T,until:S.T+1500,pts:[{id:id+'p',k:'hull',x:3000,y:0,z:0,r:20,ore:{fe:40,cu:10}}]})};
    devLedger(()=>{mk(P.sector,991001);mk(far,991002)});const pl=Object.keys(PLANETS).find(pfSolid);let s,g;devLedger(()=>{s=ruMake({sid:pl,sz:'C',capHalf:1,x:3000,z:3000,loot:{fe:30}});s.found[k]=1;g=ruMake({sid:pl,sz:'S',x:-3000,z:3000,loot:{}});g.found[k]=1});return JSON.stringify({c:s.id,ruin:g.id})})()"""));await K.wait(18000)
  if (await see())['type']!='scav':await click('#dBody [data-act=jfil][data-arg=scav]')
  if await K.G("jobSub")!='all':await click(f'#dBody [data-act=jsub][data-arg={await K.G("jobSub")}]')
  ids=json.loads(await K.G("JSON.stringify([...document.querySelectorAll('#dBody [data-act=jsel]')].map(b=>b.dataset.arg+'|'+b.textContent))"));print(ids)
  has=lambda i:any(x.startswith(i+'|') for x in ids)
  K.check('Scavenge lists the wreck in space and the one on a planet',has('scw:991001') and has(f"scr:{r['c']}"),ids)
  K.check('a wreck you have no intel on, and a ruin, are not listed',not has('scw:991002') and not has(f"scr:{r['ruin']}"))
  K.check('an interceptor is told what each takes',any('Salvage ship' in x for x in ids) and any('Needs a miner' in x for x in ids),ids)
  await click('#dBody [data-act=jsel][data-arg="scw:991001"]');await shot('scavenge.png')
  await click('#dBody [data-act=jsub][data-arg=land]');K.check('On planets shows only the planet wreck',await K.G("[...document.querySelectorAll('#dBody [data-act=jsel]')].every(b=>b.dataset.arg.startsWith('scr:'))"))
  K.check('a Salvage ship opens the board on Scavenge',await K.G("jobFit('salvor')[0]")=='scav')
  K.check('wreck rows stay off the other job lists',await K.G("!jobsList(dockCtx(),S.player,[],true,true).some(j=>/^sc[wr]:/.test(j.id))"))
  K.check('each keeps its own kind off the board',await K.G("(JOBS_LAST||[]).filter(j=>String(j.id).startsWith('dpm:')).every(j=>j.ty==='depot'&&!j._ty0)"))
  if (await see())['type']!='scout':await click('#dBody [data-act=jfil][data-arg=scout]')
  await click('#dBody [data-act=intelfor][data-arg=ostrova]');await K.wait(4000)
  K.check('the pick reaches the server',await K.Hh("S.pilots.clipid1.intelFor")=='ostrova')
  await click('#dTabs .stab[data-arg=bmjobs]');r=await see()
  K.check('Black Market opens, without the intel line',r['tab']=='bmjobs' and r['intel']==0,r);await shot('jobs_black.png')
  # hiring a wingman, for a sworn pilot at their own power's station (drawn only)
  r=json.loads(await K.G("""(()=>{const P=S.player,s0=P.sworn,h0=hireOK;P.sworn='halcyon';hireOK=()=>true;try{dockTab='jobs';renderDock();const J=[...document.querySelectorAll('#dTabs .stab')].map(b=>b.dataset.arg);
    dockTab='hire';renderDock();return JSON.stringify({J,tab:dockTab,P:[...document.querySelectorAll('#dTabs .stab')].map(b=>b.dataset.arg),btn:!!document.querySelector('#dBody [data-act=hire]')})}finally{P.sworn=s0;hireOK=h0;dockTab='jobs';renderDock()}})()"""))
  K.check('Hire pilots is under Pilot, not Jobs',r['J']==['jobs','bmjobs'] and r['tab']=='hire' and 'pilot' in r['P'] and 'hire' in r['P'] and r['btn'],r)
pkit_run(body,gport='mw')
