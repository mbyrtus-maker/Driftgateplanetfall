# A guest's host-only sweep through the real galaxy server (pkit.py; Matt, 13 Dec 2026: "Do a bug sweep as guest on persistent server
# to make sure there are no other host only bugs"). The guest presses every button the dock screen and the Company screen show it,
# at a power's station and at its own depot, and every answer is checked: none may say the host does it, none may hang on
# "Working…" with no answer, and nothing may throw on either page.
#   python3 tools/tests/persist_hostsweep.py     (build the persistent copy first; SWEEP_LOG=1 prints every answer)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
LOG=os.environ.get('SWEEP_LOG')
# buttons not pressed: leaving the dock, the screens' own navigation, and what ends the pilot's company or allegiance
SKIP=['launch','undock','tab','quit','dissolve','leavefac','lrback','close','coclose','mapgo','wknav','jrtab','ldsel','mksel','mkf','mkview',
  'fabk','jsub','jfil','jpow','pjf','brfabg','mkwt','lopick','hotel','lairwalk','depotwalk','colwalk','bddrill','bdex','stlex','bdexk','bdwpn','bdgren','gd','gdjob','nsjob']
HOSTRE=r"/\bhost('s)?\b|run from the host|host runs|the host leads|only the host|host has to|host needs/i"
SWEEP="""(async()=>{const out=[],seen=new Set(),SKIP=%s,HRE=%s,sl=ms=>new Promise(r=>setTimeout(r,ms));
  let fl='';{const o=flash;flash=function(m){fl=String(m||'');return o.apply(this,arguments)}}
  const wait=async get=>{for(let i=0;i<30;i++){await sl(120);const v=get();if(v!=='Working…'&&v!=='…')return v}return'Working…'};
  // the dock
  openDock();const tabs=[];for(const g of dockG)for(const t of g[2])tabs.push(t[0]);
  for(const t of tabs){if(!S.player.docked)break;dockTab=t;dockErr='';try{renderDock()}catch(e){out.push({w:'dock '+t,a:'render',e:e.message});continue}
    const B=[...document.querySelectorAll('#dock [data-act]')].filter(b=>!b.disabled).map(b=>[b.dataset.act,b.dataset.arg||'',(b.textContent||'').trim().slice(0,50)]);
    for(const[a,g,tx]of B){const k='d|'+a+'|'+g;if(seen.has(k)||SKIP.includes(a))continue;seen.add(k);if(!S.player.docked)break;
      dockTab=t;dockErr='';fl='';try{dockClick(a,g)}catch(e){out.push({w:'dock '+t,a,g,tx,e:e.message});continue}
      const r=await wait(()=>dockErr);try{if(LR)lrLeave(true)}catch(e){}if($('dock').hidden&&S.player.docked)openDock();
      out.push({w:'dock '+t,a,g,tx,r:(r||'')+(fl?' ¦ '+fl:''),bad:HRE.test(r+' '+fl)||r==='Working…'})}}
  // the Company screen
  const el=$('company');el.hidden=false;let ct=[];try{ct=coTabs().map(x=>x[0])}catch(e){}
  for(const t of ct){coTab=t;coErr='';try{renderCompany()}catch(e){out.push({w:'co '+t,a:'render',e:e.message});continue}
    const B=[...el.querySelectorAll('[data-co]')].filter(b=>!b.disabled).map(b=>[b.dataset.co,b.dataset.arg||'',(b.textContent||'').trim().slice(0,50)]);
    for(const[a,g,tx]of B){const k='c|'+a+'|'+g;if(seen.has(k)||SKIP.includes(a))continue;seen.add(k);
      coTab=t;coErr='';dockErr='';fl='';el.hidden=false;try{coClick(a,g)}catch(e){out.push({w:'co '+t,a,g,tx,e:e.message});continue}
      const r=await wait(()=>coErr||dockErr);try{if(LR)lrLeave(true)}catch(e){}
      out.push({w:'co '+t,a,g,tx,r:(r||'')+(fl?' ¦ '+fl:''),bad:HRE.test(r+' '+fl)||r==='Working…'})}}
  el.hidden=true;return JSON.stringify(out)})()"""%(json.dumps(SKIP),HOSTRE)
async def body(K):
  async def GJ(js):return json.loads(await K.G(js))
  async def sweep(where):
    await K.G("window.__sw=null;%s.then(r=>window.__sw=r,e=>window.__sw=JSON.stringify([{w:'sweep',a:'',e:String(e&&e.stack||e)}]));1"%SWEEP)
    for i in range(1200):
      await K.wait(1000)
      r=await K.G("window.__sw")
      if r:break
    L=json.loads(r or '[]');bad=[x for x in L if x.get('bad') or x.get('e')]
    print(f'{where}: {len(L)} buttons pressed, {len(bad)} flagged',flush=True)
    for x in (L if LOG else bad):print('   ',json.dumps(x,ensure_ascii=False)[:300],flush=True)
    K.check(f'{where}: no button answers "host" or hangs, none throws',not bad,[f"{x.get('w')} {x.get('a')}:{x.get('g','')} → {x.get('r') or x.get('e')}" for x in bad][:12])
  # a funded company with a treasury, and plenty of credits and goods to press buttons with
  await K.Hh("(()=>{runAs('clipid1',()=>{devLedger(()=>{const P=S.player;coDefault(P);P.credits+=400000;P.co.fund=1;P.co.w='co_clipid1';S.econ.treasury[P.co.w]=(S.econ.treasury[P.co.w]||0)+200000})});return 1})()")
  await K.wait(4000)
  if not await K.G("S.player.docked"):await K.dock()
  await sweep('a power\'s station')
  # the guest's own depot in a quiet neighbouring system
  await K.G("(()=>{if(S.player.docked)undock();return 1})()");await K.wait(3000)
  nb=await K.G("(()=>{const nb=(NEIGH[S.player.sector]||[]).find(s=>!S.stations[s]&&DEF[s]&&DEF[s].kind!=='brood'&&!(S.sectors[s]&&S.sectors[s].brood));return nb||'none'})()")
  await K.Hh("(()=>{const P=S.pilots.clipid1,sid=%s;devLedger(()=>runAs('clipid1',()=>{if(!S.stations[sid])depMake(P,sid,stationSite(sid),{},{});const R=S.stations[sid];R.crew=[{id:9301,name:'Kade Orr',cls:'interceptor',job:'guard'}];inv.add(R.stock,'plate',40);inv.add(R.stock,'fe',200)}));return 1})()"%json.dumps(nb))
  await K.G("(()=>{doJump(%s);return 1})()"%json.dumps(nb));await K.wait(7000)
  await K.dock(4000)
  d=await GJ("JSON.stringify({d:S.player.docked,sec:S.player.sector,own:(S.stations[S.player.sector]||{}).pid})")
  K.check('the guest docks at its own depot',d['d']=='station' and d['own']=='clipid1',d)
  if d['d']=='station':await sweep('the guest\'s own depot')
pkit_run(body,gport='hp',gfac='halcyon')
