# The dock's Ship tab on 2 and Trade on 4, and buying into a slot of the ship's layout (2081_layoutbuy.js; Matt, 24 Dec 2026), as a
# guest on the real galaxy server: take a part out, put one of your own in, buy one this station sells for a slot (weapon, utility,
# system, a corvette's socket, and your own base's Makers' shelf); refusals cost nothing; the ledger stays exact.
#   python3 tools/tests/persist_layoutbuy.py     (build first: python3 tools/build.py --persist; DG_OUT=<folder> keeps screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT');J=json.dumps
PANEL="""(()=>{const R=document.querySelector('#dBody .ldr');return JSON.stringify({sel:ldSel,txt:R?R.innerText:'',out:!!(R&&R.querySelector('[data-act=fit][data-arg$=":"],[data-act=sysout]')),
  mine:[...(R||document).querySelectorAll('[data-act=fit]:not([data-arg$=":"]),[data-act=sysfit]')].map(b=>b.dataset.arg),buy:[...(R||document).querySelectorAll('[data-act=ldbuy]')].map(b=>[b.dataset.arg,b.disabled,b.innerText.replace(/\\s+/g,' ')])})})()"""
HOST="(()=>{const P=S.pilots.clipid1,F=fitOf(P);return JSON.stringify({w:F.w,wi:F.wi,g:F.g,u:F.u,ui:F.ui,cr:P.credits,t:P.tiers,m:P.sysm||{},cvm:P.cvm,v:P.vault,c:P.cargo,led:(S.pilots.clipid1.story||{}).c||0})})()"
async def body(K):
  chk=K.check
  async def panel():return json.loads(await K.G(PANEL))
  async def host():return json.loads(await K.Hh(HOST))
  async def click(sel,ms=1500):
    await K.C.click(sel);await K.wait(ms)
  async def err():return await K.G("dockErr||''")
  async def shot(n):
    if OUT:await K.C.screenshot(path=os.path.join(OUT,n),timeout=90000)
  await K.C.set_viewport_size({'width':1500,'height':900})
  # every slot kind has something on this market: a graded maker laser, one far above the pilot's Rating, a system, a corvette module
  ids=json.loads(await K.Hh("""(()=>{const P=S.pilots.clipid1;P.rp=RATING.need[4]+10;P.credits=300000;let c;runAs('clipid1',()=>{c=dockCtx()});
    const f=(g,q)=>Object.keys(ITEMS).find(k=>ITEMS[k].grade===g&&ITEMS[k].maker&&q(ITEMS[k])),o={l3:f(3,I=>I.part==='laser'),l5:f(5,I=>I.part==='laser'),r2:f(2,I=>I.sys==='power')};
    devLedger(()=>{for(const k of [o.l3,o.l5,o.r2,'cv_intel','cv_mining'])if(ITEMS[k])inv.add(c.market,k,2)});o.cv=Object.keys(c.market).filter(k=>ITEMS[k]&&ITEMS[k].cvm);return JSON.stringify(o)})()"""));print(ids)
  await K.wait(5000);await K.G("(()=>{gdHide=()=>false;dockTab='home';renderDock();return 1})()")
  # ---- the tabs
  t=json.loads(await K.G("JSON.stringify([...document.querySelectorAll('#dTabs .mtab')].map(b=>b.innerText.replace(/\\s+/g,' ').trim()))"))
  chk('Ship is 2 and Trade is 4',[x.split()[0].lower()+x.split()[-1] for x in t][:4]==['overview1','ship2','jobs3','trade4'],t)
  await K.C.keyboard.press('4');await K.wait(700);chk('key 4 opens Trade',await K.G("dockTopOf(dockTab)")=='trade')
  await K.C.keyboard.press('2');await K.wait(700);chk('key 2 opens Ship on the layout',await K.G("dockTab")=='upg')
  chk('then Pilot 5, Company 6, Allegiance 7',[x.split()[0].lower()+x.split()[-1] for x in t][4:]==['pilot5','company6','allegiance7'],t)
  v=json.loads(await K.G("JSON.stringify({subs:[...document.querySelectorAll('#dTabs .stab')].map(b=>b.dataset.arg),first:$('dBody').firstElementChild.innerText.slice(0,40),n:(($('dBody').innerText.match(/ships here/gi))||[]).length,up:/Upgrades view/.test($('dBody').innerText)})"))
  chk('no Upgrades view under Ship','hgup' not in v['subs'] and 'upg' in v['subs'] and not v['up'],v)
  chk('Ships here comes first, once',v['first'].lower().startswith('ships here') and v['n']==1,v)
  chk('an old link to Upgrades opens the layout',await K.G("(()=>{dockClick('tab','hgup');return dockTab})()")=='upg')
  # ---- a weapon slot: click, take out, put your own back in
  h=await host();i=h['w'].index('laser')
  await click(f'#dBody .ldslot[data-arg="w:{i}"]');p=await panel();print(p['txt'][:1500])
  chk('clicking a part opens its slot with Take out',p['sel']==f'w:{i}' and p['out'],p['sel'])
  chk('the station\'s parts for the slot are listed',any(b[0].endswith(ids['l3']) and not b[1] for b in p['buy']),p['buy'])
  R="""(()=>JSON.stringify([...document.querySelectorAll('#dBody .lbshop .ldopt')].map(e=>({g:+(e.innerText.match(/Grade (\\d)/)||[])[1],stock:/in stock|made to order/.test(e.innerText),grey:!!e.querySelector('.mass'),cmp:(e.querySelector('.lbcmp')||{}).innerText||'',t:e.innerText}))))()"""
  rows=json.loads(await K.G(R));gs=[x['g'] for x in rows]
  chk('highest grade first',gs and None not in gs and gs==sorted(gs,reverse=True) and gs[0]==5,gs)
  chk('each row: grade, stock, bonuses, no grey text',all(x['stock'] and not x['grey'] and 'Revised' not in x['t'] and '→' not in x['t'] for x in rows) and '%' in rows[0]['cmp'],rows[:4])
  chk('only weapons this hull takes',not any(x in J(p['buy']) for x in ('pt_torp"','pt_mlaser','pt_charge','pt_land','sy_')),p['buy'])
  chk('a grade above the Rating is locked',any(b[0].endswith(ids['l5']) and b[1] for b in p['buy']) and 'needs Contractor Rating 8' in p['txt'],p['buy'])
  await K.G("(()=>{document.querySelector('#dBody .lbshop').scrollIntoView();return 1})()");await shot('1_weapon.png')
  await click(f'#dBody [data-act=fit][data-arg="w:{i}:"]',3000);h=await host();p=await panel()
  chk('taken out: the slot is empty, the laser is yours',h['w'][i]=='' and h['v'].get('pt_laser',0)>=1,h);await shot('2_empty.png')
  chk('your own laser is offered back',f'w:{i}:pt_laser' in p['mine'],p['mine'])
  await click(f'#dBody [data-act=fit][data-arg="w:{i}:pt_laser"]',3000);h=await host();chk('put back in',h['w'][i]=='laser',h['w'])
  # ---- buy into the slot
  cr=h['cr'];off=[b for b in (await panel())['buy'] if b[0].endswith(ids['l3'])][0]
  await click(f'#dBody [data-act=ldbuy][data-arg="{off[0]}"]',3000);h=await host();e=await err()
  price=int(''.join(ch for ch in off[2].lower().split('fit')[1] if ch.isdigit()))
  chk('bought and fitted at the price shown (the market moves a little)',h['w'][i]=='laser' and h['g'][i]==3 and abs(cr-h['cr']-price)<=price*.03,[off,cr-h['cr'],h['wi'],h['g'],e])
  chk('the old part went to the hangar',h['v'].get('pt_laser',0)>=1 and 'Bought for' in e,[h['v'],e]);await shot('3_bought.png')
  await K.ledger('after buying a weapon')
  # ---- the dot on the hull, and a utility slot
  await K.G("(()=>{ldSel='parts';renderDock();return 1})()");await K.C.locator('#dBody .lbdot[data-arg="u:0"]').click();await K.wait(800);p=await panel()
  chk('the dot on the hull opens the slot',p['sel']=='u:0',p['sel'])
  chk('utilities a Light Fighter takes, no scout gear',any('pt_scan' in b[0] or 'pt_cargo' in b[0] for b in p['buy']) and not any(x in J(p['buy']) for x in('lrack','bdev','dronec')),p['buy'])
  b=[b for b in p['buy'] if 'pt_cargo' in b[0]][0];await click(f'#dBody [data-act=ldbuy][data-arg="{b[0]}"]',3000);h=await host();chk('a cargo module bought and fitted',h['u'][0]=='cargo',[h['u'],await err()])
  bc=[b for b in (await panel())['buy'] if ':bc_' in b[0]];chk('Control Markers sold here are offered',len(bc)>0,bc)
  await click(f'#dBody [data-act=ldbuy][data-arg="{bc[0][0]}"]',3000);h=await host();chk('one bought and fitted',h['u'][0]=='claim',[h['u'],await err()])
  # ---- a system
  await click('#dBody .ldslot[data-arg="sys:power"]');p=await panel();b=[b for b in p['buy'] if b[0].endswith(ids['r2'])]
  chk('a system lists what is on sale',len(b)==1 and not b[0][1] and '→' in p['txt'],p['txt'][:600]);await shot('4_system.png')
  await click(f'#dBody [data-act=ldbuy][data-arg="{b[0][0]}"]',3000);h=await host();chk('bought and installed',h['t']['power']==2 and bool(h['m'].get('power')),[h['t'],h['m'],await err()])
  p=await panel();chk('it can be taken out again',p['out'],p['txt'][:300])
  await K.ledger('after a system')
  await click('#dBody .ldslot[data-arg="sys:engine"]');p=await panel();chk('a system with nothing better here says where, or that there is none','othing better here' in p['txt'] or 'No better one' in p['txt'] or any(ord(b[0][-1])>49 and '_g' in b[0] for b in p['buy']),p['txt'][-300:])
  # ---- refusals, sent straight to the server: nothing bought
  await K.Hh("(()=>{S.pilots.clipid1.credits=5;return 1})()");c0=await K.Hh("JSON.stringify([ledger().tot,S.pilots.clipid1.credits])")
  for a,why in ((f'w:{i}:{ids["l5"]}','the Rating lock'),(f'w:{i}:pt_torp','the wrong hull'),('u:0:pt_gun','the wrong slot'),('w:99:pt_gun','no such slot'),(f'w:{i}:pt_gun','no credits'),('w:0:nonsense','no such part')):
    r=await K.Hh(f"(()=>{{let e;runAs('clipid1',()=>{{dockErr='';dockAction('ldbuy',{J(a)});e=dockErr}});return e}})()")
    chk('refused: '+why,bool(r) and not r.startswith('✓') and await K.Hh("S.pilots.clipid1.credits")==5,r)
  # ---- a corvette's sockets
  await K.Hh("(()=>{const P=S.pilots.clipid1;P.credits=300000;runAs('clipid1',()=>{devLedger(()=>{P.cls='corvette';P.cvm=[null,null,null];fitOf(P);refreshPlayerStats()})});return 1})()")
  await K.wait(6000);await K.G("(()=>{dockTab='upg';ldSel='parts';renderDock();return 1})()");await K.wait(1000)
  cv=json.loads(await K.G("JSON.stringify([...document.querySelectorAll('#dBody .lbcv')].map(d=>[d.innerText.replace(/\\s+/g,' '),d.querySelector('button').dataset.arg]))"));chk('each socket offers the modules sold here',len(cv)==3 and cv[0][1].startswith('cv:0:cv_'),cv);await shot('5_corvette.png')
  if cv:
    v=await K.C.eval_on_selector('#dBody .cvsk .lbcv select','s=>s.options[s.options.length-1].value');await K.C.select_option('#dBody .cvsk .lbcv select >> nth=0',v);await K.wait(3000)
    a=await K.G("document.querySelector('#dBody .lbcv button').dataset.arg");chk('the picked module holds through the redraws',a=='cv:0:'+v,[a,v])
    bad=0
    for _ in range(12):
      await K.wait(250);bad+=(await K.G("(()=>{const d=document.querySelector('#dBody .lbcv');return d.querySelector('button').dataset.arg===`cv:0:${d.querySelector('select').value}`})()"))is not True
    chk('its button always buys the one showing',bad==0,bad)
    await click('#dBody .lbcv button >> nth=0',3000);h=await host();chk('the module is bought and fitted','cv_'+str(h['cvm'][0])==v,[h['cvm'],await err()])
  txt=await K.G("document.querySelector('#dBody .cvfit').innerText");chk('no "Fitting, moving and removing" line','moving and removing' not in txt and 'module mass' in txt.lower(),txt[:300]);await shot('6_corvette_bought.png')
  r=await K.Hh("(()=>{let e;runAs('clipid1',()=>{const P=S.player,f=P.cvm.slice();P.cvm=['intel',null,null];dockErr='';dockAction('cvfit','1:intel');e=dockErr;P.cvm=f});return e})()")
  chk('a second Intel Suite is refused, saying why','One Intel Suite to a ship' in r,r)
  await K.ledger('after the corvette')
  chk('Ships here is above a corvette\'s modules too',(await K.G("$('dBody').firstElementChild.id"))=='shHere')
  # ---- your own base: the Makers' shelf (worked on the server)
  r=json.loads(await K.Hh("""(()=>{const P=S.pilots.clipid1,s0=P.sector,o={};const sid=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&PLANETS[id]&&!coOf(id)&&!DEF[id].home&&canBuildIn(id,'player'))[0];
    runAs('clipid1',()=>{let R;devLedger(()=>{R=depMake(P,sid,stationSite(sid),{},{fe:20});R.mkc={[%s]:1};P.tiers.power=1;P.sysm={}});P.sector=sid;P.docked='station';try{const c=dockCtx();o.of=ldbOffers(c,P,'sys:power').map(x=>x.id);const l0=ledger().tot,cr=P.credits,pay=o.of.length&&pbsPay(R,o.of[0],P);
      dockAction('ldbuy','sys:power:'+%s);o.e=dockErr;o.t=P.tiers.power;o.paid=cr-P.credits===pay;o.shelf=R.mkc[%s]||0;const l1=ledger().tot;o.led=RAWS.every(k=>Math.abs(l0[k]-l1[k])<1e-6)}finally{P.sector=s0}});return JSON.stringify(o)})()"""%(J(ids['r2']),J(ids['r2']),J(ids['r2']))))
  chk('your own base sells from its Makers\' shelf into the slot',r['of']==[ids['r2']] and r['t']==2 and r['paid'] and r['shelf']==0 and r['led'],r)
  chk('the storyline counts it',await K.Hh("(()=>{const s=ACTS.find(a=>a.n===2).steps.find(s=>s[0]==='ii_layout');return !!(s&&s[3](S.pilots.clipid1))})()"))
pkit_run(body,gport='mw')
