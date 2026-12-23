# Persistent test copy, 11 Dec 2026 (Matt): the company overseer, an AI CEO for every company (src/persist/1040_overseer.js).
# A company with a Depot gets an overseer; while it's on duty it hires back a lost crew, orders Alloy Plate for laid-up crews
# (and posts a supply job when no trader brings it), lists surplus ore, restocks the brand parts the base sells, prices the market
# by its trait, defends the base, and hands back with a report. Declaring a faction fills both roles. Ledger exact throughout.
# Run: python3 tools/tests/persist_overseer.py   (loads test/index.html)
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));return b.length?'DRIFT '+b.join(' '):'exact'})()"""
FAILS=[]
def check(n,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+n+(' · '+str(info) if info!='' else ''),flush=True)
  if not ok:FAILS.append(n)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**({'executable_path':os.environ['DG_CHROME']} if os.environ.get('DG_CHROME') else {}),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);ctx=await b.new_context(viewport={'width':1400,'height':860});pg=await ctx.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("c=>__dg.ev(c)","nsBlock=function(){return false}");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    tick=lambda n:ev(f"(()=>{{for(let i=0;i<{n};i++){{S.distress=(S.distress||[]).filter(d=>d.sid!==_R.sid||d.keep);S.T+=10;strategicTick();updateEvents()}}return 1}})()")
    setup=await ev("""(()=>{const P=S.player;coDefault(P);undock();P.rp=5000;const br=SECTOR_DEFS.map(d=>d.id).filter(id=>sectorOwner(id)==='brood'||DEF[id].kind==='hive'),far=id=>Math.min(99,...br.map(b=>HOP[id][b]));const sid=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]&&!DEF[id].home).sort((a,b)=>far(b)-far(a))[0];exitSector();P.sector=sid;P.docked=null;enterSector(sid);P.cls='bulker';fitOf(P);refreshPlayerStats();
      devLedger(()=>{P.cargo={frame:2};P.credits+=30000});depFresh(P);const R=S.stations[sid];devLedger(()=>{P.co.fund=1;S.econ.treasury[P.co.w]=60000;inv.add(R.stock,'plate',2)});R.recr=6;crewHire(R,P,'skiff');crewHire(R,P,'skiff');R.hMax=R.hull=5e6;window._R=R;exitSector();P.sector=FAC_HOME(FAC_IDS[0]);enterSector(P.sector);
      return JSON.stringify({sid,crew:R.crew.map(c=>c.cls+':'+c.job),tr:S.econ.treasury[P.co.w]})})()""")
    print('setup',setup)
    await tick(2)
    o=json.loads(await ev("JSON.stringify({ovs:S.player.ovs,on:!!S.player.ov})"))
    check('a company with a base gets an overseer, off duty while you play',o['ovs'] and o['ovs'].get('trait') in ['Penny-pincher','Premium','Innovator','Expansionist','Cautious','Generous','Discounter','Restless'] and not o['on'],o)
    # appoint from the Allegiance panel: Premium, 25% reserve
    pan=await ev("""(()=>{dockTab='allegiance';const el=document.createElement('div');el.innerHTML=allegianceHtml(S.player);document.body.appendChild(el);if(!document.getElementById('ovBox'))return 'no box';document.getElementById('ovName').value='Vera Antell';const t=document.getElementById('ovT');t.value='Premium';t.dispatchEvent(new Event('change',{bubbles:true}));
      document.getElementById('ovRes').value='0.25';const tx=document.getElementById('ovTx').textContent;document.querySelector('[data-ov=set]').click();el.remove();return JSON.stringify({tx,ovs:S.player.ovs,msg:dockErr})})()""")
    G=json.loads(pan) if pan.startswith('{') else {}
    check('appointed on the Allegiance panel',G.get('ovs',{}).get('name')=='Vera Antell' and G['ovs']['trait']=='Premium' and 'Premium: prices your markets 15% higher' in G.get('tx',''),pan[:240])
    # brand part on the shelf: one line this base sells, its components in the store
    bp=await ev("""(()=>{const P=S.player,R=_R,N=brSlot(P,true);const k=Object.keys(ITEMS).find(id=>ITEMS[id].brand===N&&ITEMS[id].part&&!ITEMS[id].grade&&Object.keys(ITEMS[id].recipe).length&&!ITEMS[id].recipe.plate);if(!k)return 'none';
      devLedger(()=>{for(const c in ITEMS[k].recipe)inv.add(R.stock,c,ITEMS[k].recipe[c]*3)});R.sell=R.sell||{};R.sell[k]=0;window._K=k;return k})()""")
    # the pilot goes offline: the overseer takes charge (the server's offline list, faked for a single-player test)
    await ev("""(()=>{window._ovDuty=ovDuty;ovDuty=P=>P===S.player?'away':_ovDuty(P);const R=_R;devLedger(()=>{inv.take(R.stock,'plate',R.stock.plate||0);inv.add(R.stock,'fe',400)});return 1})()""")
    await tick(1)
    await ev("(()=>{_R.crew.pop();return 1})()")
    await tick(6)
    a=json.loads(await ev("""JSON.stringify({ov:S.player.ov&&{by:S.player.ov.by,floor:S.player.ov.floor},mg:_R.mg,crew:_R.crew.map(c=>c.cls+':'+c.job+(c.laid?':laid':'')),buy:_R.buy,sell:_R.sell,k:(_R.stock[_K]||0),log:(S.player.ov||{log:[]}).log.map(x=>x.msg)})"""))
    for l in a['log']:print('   log:',l[:170])
    check('offline: the overseer takes charge',a['ov'] and a['ov']['by']=='away',a['ov'])
    check('Premium prices the market 15% higher',abs((a['mg'] or 0)-1.15)<1e-9,a['mg'])
    check('a lost crew is hired back',sum(1 for c in a['crew'] if c.startswith('skiff'))==2 and any('hired a new' in l for l in a['log']),a['crew'])
    check('surplus ore is listed for sale',a['sell'].get('fe')==150,a['sell'])
    # laid up: the plate order, then (no trader brings it) a supply job after 10 minutes
    await ev("(()=>{for(const c of _R.crew)c.runK=.99;return 1})()");await tick(14)
    a=json.loads(await ev("""JSON.stringify({buy:_R.buy,laid:_R.crew.filter(c=>c.laid).length,jobs:pjList().filter(j=>j.sid===_R.sid).map(j=>j.kind+':'+j.item+':'+j.state),log:S.player.ov.log.map(x=>x.msg)})"""))
    check('laid-up crews: a buy order for Alloy Plate',a['buy'].get('plate')==20 and any('buy order' in l for l in a['log']),(a['buy'],a['laid']))
    await ev("(()=>{if(_R.crew.some(c=>c.laid))S.T+=600;return 1})()");await tick(14)
    a=json.loads(await ev("""JSON.stringify({laid:_R.crew.filter(c=>c.laid).length,jobs:pjList().filter(j=>j.sid===_R.sid).map(j=>j.kind+':'+j.item+':'+j.state),log:S.player.ov.log.map(x=>x.msg)})"""))
    check('brand parts this base sells are restocked from its store',bp!='none' and any('for the shelf' in l for l in a['log']),[bp,await ev("JSON.stringify({sid:_R.sid,k:_R.stock[_K]||0,sell:_R.sell[_K],rc:ITEMS[_K].recipe,have:Object.fromEntries(Object.keys(ITEMS[_K].recipe).map(c=>[c,_R.stock[c]||0])),cap:brGradeCap(_R),N:brSlot(S.player),lvl:depLvl(_R)})")])
    check('no trader brought it: a supply job is posted',any(j.startswith('supply:plate') for j in a['jobs']) or a['laid']==0,a)
    await ev("(()=>{devLedger(()=>inv.add(_R.stock,'plate',30));for(const c of _R.crew)c.runK=.99;return 1})()");await tick(7)
    # attack: crews home, then back to work when calm
    await ev("(()=>{distressCall(_R.sid,_R.name,'player',FAC_IDS[2]);_R.hull-=5000;S.distress.forEach(d=>{if(d.sid===_R.sid)d.keep=1});return 1})()")
    await ev("(()=>{for(let i=0;i<2;i++){S.T+=10;strategicTick();updateEvents()}return 1})()")
    a=json.loads(await ev("""JSON.stringify({crew:_R.crew.map(c=>c.job),log:S.player.ov.log.map(x=>x.msg)})"""))
    check('a base under attack: crews called home to guard it',all(j=='guard' for j in a['crew']) and any('under attack' in l for l in a['log']),a['crew'])
    await ev("(()=>{S.distress=(S.distress||[]).filter(d=>d.sid!==_R.sid);return 1})()");await tick(20)
    a=json.loads(await ev("""JSON.stringify({crew:_R.crew.map(c=>c.job),log:S.player.ov.log.map(x=>x.msg)})"""))
    check('the attack over, crews back to work',all(j=='mine' for j in a['crew']) and any('attack is over' in l for l in a['log']),a['crew'])
    # growing the company: a colony supported, modules queued, the hangar filled, gear upgraded
    g0=await ev("""(()=>{const P=S.player;const pl=Object.keys(PLANETS).find(k=>!coOf(k)&&!PLANETS[k].gas);let c;devLedger(()=>{c=coMake('player',pl,3,0,{})});window._C=c;P.ov.growT=0;P.ov.next=0;return JSON.stringify({col:c.name,route:c.route||null,crew:_R.crew.length,cap:crewCap(_R)})})()""")
    await tick(3)
    g=json.loads(await ev("""JSON.stringify({route:_C.route&&_C.route.src,jobs:pjList().filter(j=>j.sid===ccKey(_C)).map(j=>j.kind+':'+j.item),pq:(S.player.pq||[]).filter(x=>x.sid===_R.sid).map(x=>x.kind+':'+x.arg),crew:_R.crew.map(c=>c.cls),log:S.player.ov.log.map(x=>x.msg).slice(-8)})"""))
    for l in g['log']:print('   grow:',l[:170])
    check('a colony of yours gets a supply route from your base',g['route']==('s:'+json.loads(setup)['sid']),g['route'])
    check('a colony need running short gets a supply job',any(j.startswith('supply:') for j in g['jobs']),g['jobs'])
    check('the base grows: a development module is queued',any(x.startswith('dev:') for x in g['pq']),g['pq'])
    check('the hangar is filled',len(g['crew'])>2,g['crew'])
    up=json.loads(await ev("""(()=>{const P=S.player;devLedger(()=>{S.econ.treasury[P.co.w]+=60000});while(_R.crew.length<crewCap(_R))_R.crew.push({id:S.nextId++,name:'Filler '+_R.crew.length,cls:'skiff',job:'mine',laid:false,hired:S.T});P.ov.growT=0;P.ov.next=0;for(let i=0;i<2;i++){S.T+=10;strategicTick()}return JSON.stringify({crew:_R.crew.map(c=>c.cls),log:P.ov.log.map(x=>x.msg).slice(-3)})})()"""))
    check('with the hangar full, a crew moves up to a better hull',any(c in ('prospector','dredger') for c in up['crew']) and any('moves up' in l for l in up['log']),up)
    kit=json.loads(await ev("""(()=>{const P=S.player;for(const x of (P.pq||[]).filter(x=>x.sid===_R.sid))pqCancel(P,x.id);const d=devOf(_R);d.store=2;d.prod=1;d.def=1;d.armor=1;d.hangar=1;d.life=2;_R.dev=d;P.ov.growT=0;P.ov.next=0;for(let i=0;i<2;i++){S.T+=10;strategicTick()}return JSON.stringify({lvl:depLvl(_R),jobs:pjList().filter(j=>j.sid===_R.sid&&j.state!=='done').map(j=>j.kind+':'+j.item),log:P.ov.log.map(x=>x.msg).slice(-3)})})()"""))
    check('a full Depot sends for a Station Kit',any(j=='supply:kit_station' for j in kit['jobs']),kit)
    check('never below the reserve',await ev("S.econ.treasury[S.player.co.w]>=S.player.ov.floor"),await ev("S.econ.treasury[S.player.co.w]+' / '+S.player.ov.floor"))
    # back online: hand back, prices restored, report shown
    await ev("(()=>{ovDuty=_ovDuty;return 1})()");await tick(1);await pg.wait_for_timeout(2000)
    w=json.loads(await ev("JSON.stringify({ov:!!S.player.ov,mg:_R.mg==null?null:_R.mg,rep:S.player.ovRep&&{name:S.player.ovRep.name,lines:S.player.ovRep.log.length},pop:!!document.getElementById('ovRepPop')&&!document.getElementById('ovRepPop').hidden})"))
    check('back online: it hands back, prices restored, the report pops up',not w['ov'] and w['mg'] is None and w['rep'] and w['rep']['lines']>=5 and w['pop'],w)
    # "Let the AI run my company" on the Company screen, and take it back
    f=json.loads(await ev("""(()=>{const el=$('company');el.hidden=false;renderCompany();const b=document.querySelector('#aiBar [data-ov=fly]');if(!b)return JSON.stringify({no:1});const t0=b.textContent;b.click();for(let i=0;i<3;i++){S.T+=10;strategicTick()}const by=S.player.ov&&S.player.ov.by;renderCompany();const b2=document.querySelector('#aiBar [data-ov=fly]');const t1=b2&&b2.textContent;b2.click();for(let i=0;i<2;i++){S.T+=10;strategicTick()}return JSON.stringify({t0,by,t1,after:!!S.player.ov,rep:S.player.ovRep&&S.player.ovRep.by})})()"""))
    check('Company screen: "Let the AI run my company" hands over, "Take back" ends it with a report',f.get('t0')=='Let the AI run my company' and f.get('by')=='fly' and f.get('t1')=='Take back the company' and not f.get('after') and f.get('rep')=='fly',f)
    # declaring fills both roles
    d=await ev("""(()=>{const P=S.player,R=_R;delete P.ovs;devLedger(()=>{inv.add(R.stock,'keel',1);inv.add(R.stock,'frame',2);inv.add(R.stock,'seal',1);inv.add(R.stock,'plate',40)});staUp(P,R);const m=declare(P);return JSON.stringify({m,regent:P.regent,ovs:P.ovs})})()""")
    D=json.loads(d)
    check('declaring a faction appoints the stand-in and the overseer',D.get('regent') and D.get('ovs') and 'will run the company' in D['m'],d[:300])
    # "Let the AI run my faction": the stand-in holds it while you fly, no overlay, a key doesn't wake it; take it back
    await ev("(()=>{const el=$('company');el.hidden=false;renderCompany();document.querySelector('#aiBar [data-ov=rgfly]').click();return 1})()")
    await pg.wait_for_timeout(1500);await pg.keyboard.press('KeyW');await pg.wait_for_timeout(1200);await ev("(()=>{for(let i=0;i<2;i++){S.T+=10;strategicTick()}return 1})()")
    g=json.loads(await ev("JSON.stringify({asleep:!!S.player.asleep,fly:S.player.asleep&&S.player.asleep.fly,ov:!!document.getElementById('rgOv')&&!document.getElementById('rgOv').hidden,co:S.player.ov&&S.player.ov.by})"))
    check('Company screen: "Let the AI run my faction" hands over; no sleep screen; a key does not wake it; the overseer runs the company too',g['asleep'] and g['fly'] and not g['ov'] and g['co']=='sleep',g)
    # the faction's stand-in grows the faction: deeds next door while peaceful; pressing claims, a flip contract, when it can't buy
    fg=json.loads(await ev("""(()=>{const P=S.player,A=P.asleep;window._rgNext=rgNext;rgNext=()=>true;const f0='varkesh',cap=FAC_HOME(f0),free=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&!DEF[id].home&&HOP[cap][id]>=4&&!OUT_BY_SECTOR[id]);devLedger(()=>{for(const id of free.slice(0,2)){const R=makeStation(id,f0,'depot',{x:0,y:0,z:0},{});R.stock=R.stock||{}}});try{sectorOwnerReset()}catch(e){}standAdd(f0,40,'test',P);const out={glen:S.glen,deeds:dlList('power').length+dlList('rebel').length};
      devLedger(()=>{S.econ.treasury[P.co.w]+=400000});const n0=myDepots(P).length;A.growT=0;rgGrow(P);out.bought=myDepots(P).length-n0;out.log1=A.log.map(x=>x.msg).filter(m=>/Expands|deed/.test(m));
      devLedger(()=>{S.econ.treasury[P.co.w]=Math.max(0,rgFloor(P)+1000)});A.deedT=S.T-4000;A.T0=Math.min(A.T0,S.T-4000);const st0={};for(const f of FAC_IDS)st0[f]=standOf(f,P);
      let hostile=null;for(let i=0;i<30&&!hostile;i++){A.strikeT=0;A.deedT=S.T-4000;hostile=rgPress(P)}out.rival=A.rival;out.hostile=hostile;out.st=[st0[A.rival],A.rival&&standOf(A.rival,P)];
      devLedger(()=>{S.econ.treasury[P.co.w]+=60000});if(hostile)rgFlipPost(P,hostile);out.flip=bmoAll().filter(x=>x.k==='flip'&&x.by===P.co.w).map(x=>x.sid+':'+x.owner);out.name=out.flip.length?bmoClientName(P.co.w):'';
      out.log2=A.log.map(x=>x.msg).filter(m=>/presses claims|black-market/.test(m)).slice(-2);rgNext=_rgNext;return JSON.stringify(out)})()"""))
    print('  faction growth',json.dumps(fg)[:600])
    check('the stand-in buys the deed to a system next door when it can afford it',fg['bought']>=1 and any('Expands peacefully' in l for l in fg['log1']),fg.get('log1'))
    check('no deed it can buy: it presses claims on the weakest neighbour until hostile',fg['hostile'] and fg['st'][1]<fg['st'][0],fg['st'])
    check('hostile: a flip contract on a Depot next door, paid from the faction treasury',len(fg['flip'])==1 and fg['name']!='a company',fg['flip'])
    await ev("(()=>{for(let i=0;i<3;i++){S.T+=10;strategicTick()}renderCompany();document.querySelector('#aiBar [data-ov=rgfly]').click();return 1})()");await pg.wait_for_timeout(1200)
    g=json.loads(await ev("JSON.stringify({asleep:!!S.player.asleep,rep:S.player.rgRep&&S.player.rgRep.by,home:homeHtml.length>=0&&/Let the AI run my faction/.test(aiBarHtml(S.player))})"))
    check('"Take back the faction" ends it, with the stand-in\'s report',not g['asleep'] and g['rep']=='fly' and g['home'],g)
    # rejoining with both reports waiting: one screen holding both (Matt, 12 Dec 2026: "the ai screen pops up twice")
    await ev("(()=>{const P=S.player;for(const id of ['ovRepPop','rgRepPop']){const e=document.getElementById(id);if(e)e.hidden=true}P.rgRep={name:'Stand Inn',traits:['Cautious','Industrious'],by:'away',T0:S.T-900,T1:S.T,dur:900,cr0:0,cr1:0,sys0:1,sys1:1,log:[{msg:'rg line'}],seen:0};P.ovRep={name:'Over Seer',trait:'Cautious',by:'away',T0:S.T-900,T1:S.T+1,dur:900,cr0:0,cr1:0,sys0:1,sys1:1,log:[{msg:'ov line'}]};return 1})()")
    await pg.wait_for_timeout(3500)
    r=json.loads(await ev("JSON.stringify({vis:[...document.querySelectorAll('[role=dialog]')].filter(e=>!e.hidden&&e.offsetParent!==null||(!e.hidden&&getComputedStyle(e).display!=='none'&&e.id.endsWith('Pop'))).map(e=>e.id),txt:(document.getElementById('ovRepPop')||{}).textContent||''})"))
    check('rejoining: the stand-in\'s and the overseer\'s reports share one screen',r['vis']==['ovRepPop'] and 'Stand Inn' in r['txt'] and 'Over Seer' in r['txt'],r['vis'])
    led=await ev(LED);check('ledger exact',led=='exact',led)
    check('no page errors',not errs,errs[:3])
    await b.close()
  print('PASS' if not FAILS else 'FAILED: '+', '.join(FAILS))
asyncio.run(main())
