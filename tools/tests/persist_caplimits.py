# Your faction's capital limits on the build screen (Matt, 14 Dec 2026: "Display somewhere in the build capitals screen what your
# limits are as a faction. So players understand why they can't build more."), through the real galaxy server (pkit.py).
# src/persist/1547_caplimits.js.
#  1. A guest's level 5 Station with a yard, not declared: the yard's capital section shows the limits table, marked Locked.
#  2. Declared: Build & upgrade -> Capital ships opens with the limits table; every class has room.
#  3. Another company's three escorts (side 'player', 1343) no longer fill the guest's escort limit.
#  4. The guest's own three escorts: Escort reads "Limit reached: 3 of 3", its Lay down button gives way to the reason, and the
#     server refuses an escort with the limit. A destroyer in the guest's slip: Destroyer reads one in the slip.
#  5. Beyond the limit (Matt, 30 Dec 2026): the guest presses Build beyond the limit and a 4th escort is laid down; afloat it strains
#     every base of the faction (the only one, its capital, too), the pay and the colonies' loyalty follow, and Income says why. A
#     Carrier strains most. A plain Queue still waits; the same press clears a queued ship. Seals are bought for a cleared one.
#   python3 tools/tests/persist_caplimits.py     (build the persistent copy first: python3 tools/build.py --persist)
#   SHOTS=/some/dir also saves screenshots.
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
SHOTS=os.environ.get('SHOTS')
async def shot(K,name,sel):
  if not SHOTS:return
  await K.G("(()=>{const e=document.querySelector('.clh');if(e)e.scrollIntoView({block:'start'});return 1})()");await K.wait(300)
  os.makedirs(SHOTS,exist_ok=True)
  try:await K.C.locator(sel).screenshot(path=os.path.join(SHOTS,f'{name}.png'))
  except Exception as e:print('shot failed',name,e)
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  K.C.on('response',lambda r:print('  404:',r.url) if r.status==404 else None)
  await K.C.set_viewport_size({'width':1400,'height':900})
  await K.G("(()=>{if(S.player.docked)undock();return 1})()");await K.wait(3000)
  j=await K.G("(()=>{const nb=(NEIGH[S.player.sector]||[]).find(s=>!S.stations[s]&&DEF[s]&&DEF[s].kind!=='brood'&&!(S.sectors[s]&&S.sectors[s].brood)&&depCan(s));if(!nb)return 'none';doJump(nb);return nb})()")
  await K.wait(6000)
  K.check('the guest jumps to a system with no station',j!='none',j)
  r=await HJ("""(()=>{const P=S.pilots.clipid1,sid=P.sector;let out={};
    devLedger(()=>{runAs('clipid1',()=>{if(!coReady(P))coDefault(P);const R=depMake(P,sid,stationSite(sid),{},{});R.pst=1;R.bld=['yard','storage','defence','hangar','market'];out={sid}})});
    const w=WORLDS[sid]||openWorld(sid);inW(w,()=>{if(!W.stationEnt)addStationEnt(S.stations[sid])});return JSON.stringify(out)})()""")
  sid=r['sid'];await K.wait(2500)
  await K.G("(()=>{const s=document.createElement('style');s.textContent='#pxCele{display:none!important}';document.head.appendChild(s);return 1})()")
  for i in range(3):
    d=await K.dock()
    if d=='station':break
    await K.wait(2000)
  K.check('the guest docks at its Station',d=='station',d)
  async def manage(sub='modules'):
    await K.G(f"(()=>{{dockTab='manage';coHSub={json.dumps(sub)};dockErr='';renderDock();return 1}})()");await K.wait(700)
    return json.loads(await K.G("JSON.stringify({body:$('coBody').textContent,rows:[...document.querySelectorAll('#coBody .cltbl tbody')].map(r=>r.textContent),btn:[...document.querySelectorAll('#coBody [data-co=\"capbld\"]')].map(b=>b.dataset.arg)})"))
  g=await manage()
  K.check('1. not declared: the limits table shows, marked Locked','Capital limits' in g['body'] and 'Locked' in g['body'] and len(g['rows'])==3,g['rows'])
  await shot(K,'1_locked','#company')
  await HJ("(()=>{S.pilots.clipid1.decl={name:'Test Free Company',T:S.T};return '1'})()");await K.wait(2500)
  await K.G("(()=>{coBSub='caps';return 1})()")
  g=await manage()
  K.check('2. declared: Capital ships opens with the limits, every class has room',len(g['rows'])==3 and all('room for' in x for x in g['rows']),g['rows'])
  K.check('the table sits above the upgrades',g['body'].find('Capital limits')<g['body'].find('Capital upgrades'),'')
  # 3. another company's escorts don't count
  o=await HJ("""(()=>{for(let i=0;i<3;i++){devFrigFor('clipid1',true);const t=S.frigates.filter(t=>t.owner==='clipid1').pop();t.owner='otherco';t.side='player'}
    for(const w of Object.values(WORLDS))for(const e of w.ents)if(e.tok&&e.tok.owner)e.side='player';
    const P=S.pilots.clipid1;let m;runAs('clipid1',()=>{m=clWhy(P,'esc',S.stations[P.sector])});return JSON.stringify({m,n:S.frigates.filter(t=>t.owner==='otherco').length})})()""")
  K.check('3. another company\'s three escorts leave the guest room',o['n']==3 and o['m']=='',o)
  # 4. the guest's own three escorts, and a destroyer in the slip
  f=await HJ("""(()=>{for(let i=0;i<3;i++)devFrigFor('clipid1',true);const P=S.pilots.clipid1,R=S.stations[P.sector];
    for(const t of S.frigates)if(t.owner==='clipid1')t.side='player';   /* as 1343 has them: a power's escorts would fight the others and the Station */
    for(const w of Object.values(WORLDS))for(const e of w.ents)if(e.tok&&e.tok.owner)e.side='player';
    S.events.push({id:S.nextId++,type:'dstbuild',t0:S.T,yard:yardKeyOf(R),att:yardKeyOf(R),sector:R.sid,force:{},until:S.T+600,stage:'building'});
    let m;runAs('clipid1',()=>{m=capBuild(P,R,'esc')});return JSON.stringify({m,mine:S.frigates.filter(t=>t.owner==='clipid1').length})})()""")
  K.check('4. the server refuses a 4th escort with the limit','limit' in f['m'] and '3 of 3' in f['m'],f)
  for i in range(20):   # a guest's galaxy syncs about every 5 s
    if await K.G("!!clOf(S.player,'dst').slip"):break
    await K.wait(500)
  g=await manage()
  esc=[x for x in g['rows'] if x.startswith('Escort')];dst=[x for x in g['rows'] if x.startswith('Destroyer')]
  K.check('the guest sees Escort: Limit reached 3 of 3',esc and 'Limit reached: 3 of 3 Escorts' in esc[0],g['rows'])
  K.check('Destroyer: one in the slip',dst and 'in the slip' in dst[0],g['rows'])
  K.check('the Escort Lay down button gives way to the reason',f'{sid}:esc' not in g['btn'] and f'{sid}:car' in g['btn'],g['btn'])
  await shot(K,'2_limits','#company')
  # the Company screen draws the same
  await K.G(f"(()=>{{const el=$('company');el.hidden=false;coSec='holdings';coTab='holdings';coUxTab='holdings';coSel='D:'+{json.dumps(sid)};coHSub='modules';coBSub='caps';renderCompany();return 1}})()");await K.wait(800)
  b=await K.G("$('coBody').textContent")
  K.check('Company -> Holdings -> Build & upgrade -> Capital ships shows the limits','Capital limits' in b and 'Limit reached' in b,b[:300])
  await shot(K,'3_company','#company')
  # 5. beyond the limit
  K.check('5. Build beyond the limit is offered, with its cost',f'{sid}:esc:over' in g['btn'] and 'strain of 2 more systems' in g['body'],g['btn'])
  if SHOTS:
    await K.G("(()=>{document.querySelector('.capx').parentElement.scrollIntoView({block:'start'});return 1})()");await K.C.locator('#company').screenshot(path=os.path.join(SHOTS,'3_button.png'))
  await HJ('''(()=>{const P=S.pilots.clipid1,R=S.stations[P.sector];devLedger(()=>{inv.addAll(R.stock,escCost('player'))});return '1'})()''')
  await K.G(f"(()=>{{$('company').hidden=true;dockTab='manage';coHSub='modules';renderDock();return 1}})()");await K.wait(1500)
  await K.C.evaluate("a=>document.querySelector('#coBody [data-arg=\"'+a+'\"]').click()",f'{sid}:esc:over');await K.wait(2500)
  o=await HJ('''(()=>{const P=S.pilots.clipid1,e=S.events.filter(e=>e.type==='escbuild'&&e.stage!=='done'&&/clipid1/.test(e.att));return JSON.stringify({slip:e.length,sys:capxSys('pf:clipid1'),st:pflStrain('pf:clipid1',P.sector)})})()''')
  K.check('the guest lays a 4th escort down; no strain while it is in the slip',o['slip']==1 and o['sys']==0 and o['st']==0,o)
  await HJ('''(()=>{for(const e of S.events)if(e.type==='escbuild')e.until=S.T;return '1'})()''')
  for i in range(20):
    await K.wait(500)
    if await K.Hh("S.frigates.filter(t=>t.owner==='clipid1'&&isEsc(t)).length")==4:break
  o=await HJ('''(()=>{const P=S.pilots.clipid1,sid=P.sector,k='pf:clipid1',R=S.stations[sid];R.built=S.T-1e5;const c0=P.credits,n0=S.econ.treasury.neutral||0;P.credits=1e5;
    const mk=c=>{devFrigFor('clipid1',c==='esc');const t=S.frigates[S.frigates.length-1];t.side='player';if(c==='dst')t.cls='frigate';return t};
    const st=()=>+pflStrain(k,sid).toFixed(3),e=st();const pay=pflPay(P,OVR.pay*e);const rm=t=>S.frigates.splice(S.frigates.indexOf(t),1);
    const L=[];const a=mk('esc');L.push(st()-e);rm(a);const d=[mk('dst'),mk('dst')],b=st(),d3=mk('dst');L.push(st()-b);[...d,d3].forEach(rm);const c=mk('car'),b2=st(),c2=mk('car');L.push(st()-b2);rm(c);rm(c2);
    return JSON.stringify({own:S.frigates.filter(t=>t.owner==='clipid1').length,e,pay,L,sys:ascpPfCounts()[k]})})()''')
  K.check('afloat, it strains a one-base faction, its capital included',o['own']==4 and o['e']==0.5 and o['pay']==75,o)
  K.check('an Escort strains least and a Carrier most',[round(x,2) for x in o['L']]==[.5,1,2],o)
  o=await HJ('''(()=>{const k='pf:clipid1',w=CAPX.w.esc,c0=S.cols.find(c=>S.stations[c.sid]&&FAC_IDS.includes(S.stations[c.sid].owner)),R=S.stations[c0.sid],ow=R.owner;let a,b,sh;
    devLedger(()=>{const loss=()=>{const c=JSON.parse(JSON.stringify(c0));c.owner='player';c.pid='clipid1';let n=0;const f=loyAdd;loyAdd=(x,v)=>{if(x===c)n+=v};try{coTick(c)}finally{loyAdd=f}return n};
      R.owner='player';R.pid='clipid1';try{CAPX.w.esc=0;a=loss();CAPX.w.esc=40;b=loss();sh=pflShips(k,c0.sid)}finally{CAPX.w.esc=w;R.owner=ow;delete R.pid}});return JSON.stringify({d:(a-b)/coH(),sh})})()''')
  K.check('colonies feel a quarter of ship strain, inside the cap of 7',o['sh']>7 and abs(o['d']-o['sh']/4)<1e-6,o)
  await K.wait(6000)
  inc=await K.G("(()=>{const I=sbInfo(S.player);return sbHtml(I)+JSON.stringify(uxAlerts(S.player))})()")
  K.check('Income and Needs you name the ship over the limit',inc.count('1 Escort beyond the capital limits')>=2 and '−75' in inc,inc[:400])
  # a queued one waits, until it is cleared by the same press
  o=await HJ('''(()=>{const P=S.pilots.clipid1,R=S.stations[P.sector];let r={};runAs('clipid1',()=>{r.a=pqAdd(P,R,'esc');const x=P.pq.find(x=>x.kind==='esc');r.w=sloWaits(P).has(x.id);r.lay=pqLay(P,x,R);
    dockAction('capbld',R.sid+':esc:over');r.m=dockErr;r.over=x.over;r.n=P.pq.length;r.w2=sloWaits(P).has(x.id);r.lay2=pqLay(P,x,R);r.on=CAPX_ON});return JSON.stringify(r)})()''')
  K.check('a plain Queue waits for room and says so',o['w'] and 'limit' in o['lay'],o)
  K.check('the press clears the queued ship instead of adding one',o['over']==1 and o['n']==1 and not o['w2'] and 'beyond the limit' in o['m'] and 'limit' not in o['lay2'] and o['on'] is False,o)
  await K.wait(6000);g=await manage();K.check('the screen shows one over and the cleared project','1 over: strain of 2 more systems' in ''.join(g['rows']) and 'Queued beyond the limit' in g['body'],g['rows'])
  await shot(K,'4_over','#company')
  # 6. decommission: two presses at the Station's yard; the parts come back, the strain ends
  a=await HJ('''(()=>{const P=S.pilots.clipid1,L=S.frigates.filter(t=>t.owner==='clipid1');for(const t of L){t.fightT=null;t.dest=null}L[3].load={...(L[3].load||{}),plate:120};S.ledger0.tot=ledger().tot;return JSON.stringify({id:L[3].id,k:Object.keys(S.stations[P.sector].stock).length,plate:S.stations[P.sector].stock.plate||0,load:(L[3].load||{}).plate||0,sys:capxSys('pf:clipid1'),far:(()=>{const t=L[0],s=t.sector;t.sector='ew';const w=runAs('clipid1',()=>capbWhy(S.player,t));t.sector=s;return w})()})})()''')
  K.check('6. a ship elsewhere has to come to a yard',a['far'].startswith('Bring') and a['sys']==2,a)
  await K.wait(6000);await manage()
  async def press(x):
    await K.C.evaluate("a=>document.querySelector('#coBody [data-co=\"'+a[0]+'\"][data-arg=\"'+a[1]+'\"]').click()",[x,str(a['id'])])
  await press('capdecask');await K.wait(800)
  if SHOTS:
    await K.G("(()=>{document.querySelector('.cuqh').scrollIntoView({block:'start'});return 1})()");await K.C.locator('#company').screenshot(path=os.path.join(SHOTS,'6_decom.png'))
  await press('capdecom');await K.wait(2500)
  o=await HJ('''(()=>{const P=S.pilots.clipid1;return JSON.stringify({n:S.frigates.filter(t=>t.owner==='clipid1').length,ents:Object.values(WORLDS).reduce((n,w)=>n+w.ents.filter(e=>e.alive&&e.tok&&e.tok.id===(+DECID)).length,0),led:Math.max(...RAWS.map(r=>Math.abs(ledger().tot[r]-S.ledger0.tot[r]))),plate:S.stations[P.sector].stock.plate||0,sys:capxSys('pf:clipid1'),r:capbDecom(P,999)})})()'''.replace('(+DECID)',str(a['id'])))
  K.check('the ship is broken up, its parts in the store, its strain gone',o['n']==3 and o['ents']==0 and o['led']<1e-6 and o['plate']>=a['load']>0 and o['sys']==0 and 'your capital' in o['r'],[a,o])
  # 7. the powers and the Brood
  o=await HJ('''(()=>{const f='halcyon',r={};const F0=S.frigates,E0=S.events,Y0=S.yards[f],w0=(S.ai[f]=S.ai[f]||{}).war,tr=S.econ.treasury[f];S.ai[f].war=0;
    try{S.yards[f]={sector:FAC_HOME(f),fort:{}};S.events=[];const mk=(c,n)=>Array.from({length:n},(_,i)=>({id:9e6+i,side:f,cls:c,hull:1,sector:FAC_HOME(f),load:{}}));const fleet=(e,d,c)=>[...mk('escort',e),...mk('frigate',d),...mk('carrier',c)];
      S.frigates=fleet(3,2,1);S.econ.treasury[f]=5e6;const w=()=>{const x=resWant(f);return x&&x.over?x.k:x?'-'+x.k:null};r.peace=w();S.ai[f].war=S.T+1e5;r.full=w();r.still=resStillWanted(f,{k:'esc',over:1});
      S.frigates=fleet(5,2,1);r.two=w();S.frigates=fleet(5,3,1);r.dst=w();S.frigates=fleet(5,3,2);r.all=w();r.sys=capxSys(f);const home=FAC_HOME(f);r.home=ovrStrain(f,home)>0;r.pay=Math.round(capbPay(f,0));
      const c0=S.econ.treasury[f],n0=S.econ.treasury.neutral;ovrHour(1);r.paid=c0-S.econ.treasury[f];S.econ.treasury[f]=1000;S.frigates=fleet(5,2,1);r.poor=w();S.frigates=fleet(2,2,1);r.short=w();
      S.frigates=[];const u=bioUpkeep();S.frigates=[1,2].map(i=>({id:9e6+i,side:'brood',cls:'carrier',hull:0}));r.brood=bioUpkeep()-u}
    finally{S.frigates=F0;S.events=E0;S.ai[f].war=w0;if(Y0)S.yards[f]=Y0;else delete S.yards[f]}
    S.ledger0.credits+=0;S.econ.treasury.neutral-=r.paid;S.econ.treasury[f]=tr;return JSON.stringify(r)})()''')
  K.check('7. a power at war with a full fleet and a full treasury goes over, Escorts first',o['full']=='esc' and o['still'] and o['two']=='dst' and o['dst']=='car',o)
  K.check('not in peace, when poor, past the plan, or with a class short',all((o[k] or '-')[0]=='-' for k in ('peace','poor','all','short')),o)
  K.check('it pays for them at every system, its home included',o['sys']==16 and o['home'] and abs(o['paid']-o['pay'])<=60,o)
  K.check("the Brood's upkeep rises by 8 systems for a second Leviathan",o['brood']>=36,o)
  w=await K.G("(()=>{const t=document.querySelector('.cltbl'),b=t.closest('.tblw');return t.scrollWidth<=b.clientWidth+1})()");K.check('the limits table fits its panel',w,w)
  if SHOTS:
    await K.G("(()=>{document.querySelector('.capx').parentElement.scrollIntoView({block:'start'});return 1})()");await K.C.locator('#company').screenshot(path=os.path.join(SHOTS,'5_cost.png'))
  await K.ledger('after')
pkit_run(body)
