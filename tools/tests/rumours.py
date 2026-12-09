# usage: python3 tools/tests/rumours.py   (DG_OUT=<folder> keeps screenshots)
# Walk around step 5 (7 Dec 2026): rumours and the journal of leads; assignments from people you meet face to face.
# Stage 1: the galaxy seed (made once, saved, shuffles ruins, traps, dealers and vendor stock per galaxy); rumours point only at
# real things; the barkeep (paid to the place's owner), two spacers you overhear (free), the back-room dealer's "Heard anything?"
# (paid), a roaming black-market dealer who moves on (her wares, her rumours); the journal (J on foot, the dock's Overview): where
# you heard it, how reliable it seems, the system; mark and drop; the map's sector panel names marked leads; ledger exact.
# Stage 2 (assignments) is checked further down.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT')
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b.join(' '):'exact'})()"""
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:900] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
GOST="(()=>{if(LR)lrLeave(true);const P=S.player;if(P.docked)undock();exitSector();P.sector=%s;P.docked=null;enterSector(%s);const E=W.stationEnt,p=W.player;p.x=E.x;p.y=E.y;p.z=E.z;p.vx=p.vy=p.vz=0;P.docked='station';openDock('home');return 1})()"
async def stage2(pg,ev,chk,shot):
  # ---- Stage 2: assignments, face to face
  await ev(GOST%('"mw"','"mw"'));await pg.wait_for_timeout(1200)
  # the courier giver: the freeports' contact keeps his home here (the galaxy seed may put it elsewhere; a test needs one at mw)
  await ev("(()=>{const c=wkContacts().find(c=>c.pat==='neutral'),L=Object.values(S.stations).filter(R=>R&&R.owner===c.pat&&R.hull>0&&R.kind!=='hive').map(R=>R.sid).sort(),i=L.indexOf('mw');if(i>=0&&wkContactHome(c)!=='mw')c.seed=c.seed-(c.seed%L.length)+i;return wkContactHome(c)})()")
  await ev("(()=>{if($('dock').hidden)openDock('home');dockClick('depotwalk','');return 1})()");await pg.wait_for_timeout(2000)
  r=json.loads(await ev("""(()=>{const H=LR,P=S.player,pl=vdPlace(H),G=wkGiversAt(pl,P);return JSON.stringify({G:G.map(g=>[g.id,g.kind,g.payer]),st:G.map(g=>!!H.st.find(s=>s.wkGiver===g.id)),ppl:G.map(g=>H.Pl.npc.some(n=>n.giver===g.id)),reach:(()=>{const q=iwReach(H);return(q.cut||q.unreached||[]).length})()})})()"""))
  chk('the freeport\'s givers stand in its rooms, each a person you can walk up to (makers\' fixers; a stranger who is a real independent pilot in the system, if one is here)',len(r['G'])>=1 and all(r['st']) and all(r['ppl']) and r['reach']==0 and any(g[1]=='fixer' for g in r['G']),r)
  r=json.loads(await ev("""(()=>{const H=LR,P=S.player,pl=vdPlace(H),g=wkGiversAt(pl,P).find(g=>g.kind==='fixer');const s=H.st.find(x=>x.wkGiver===g.id);H.x=s.x;H.z=s.z;H.y=s.y;lrUseS(s);const D=H.wkD,html=document.getElementById('lrMenu').innerHTML;
    const offers=wkOffers(g,pl,P),o=offers[0];const n=D.opts.length;lrPanelAct('wkd','1');const dec=!wkOffers(g,pl,P).some(x=>x.key===o.key);return JSON.stringify({panel:H.panel,lines:D.lines.length,n,payer:g.payer,offer:o&&{kind:o.kind,pay:o.pay,sid:o.sid},dec,cap:Math.floor(wkPurse(g.payer)*WKA.cap),html:html.includes('I\\'ll take it')})})()"""))
  chk('E at a fixer: a few lines and 2 to 4 replies with a real offer (a real site, pay within what the maker\'s purse can spare); "Not for me" declines it',r['panel']=='wkdlg' and 2<=r['n']<=4 and r['html'] and r['offer'] and r['offer']['pay']<=r['cap'] and r['dec'],r)
  await shot('rum_3_giver.png',300)
  # a courier job from the stranger or the fixer; walked to the receiver in another station
  r=json.loads(await ev("""(()=>{const H=LR,P=S.player,pl=vdPlace(H);let g=null,o=null;for(const g1 of wkGiversAt(pl,P)){const o1=wkOffers(g1,pl,P).find(x=>x.kind==='courier');if(o1){g=g1;o=o1;break}}if(!o){const g1={id:'ct:neutral',kind:'contact',name:'test',payer:'neutral'};return JSON.stringify({none:wkGiversAt(pl,P).map(g=>g.id)})}
    const s=H.st.find(x=>x.wkGiver===g.id);H.x=s.x;H.z=s.z;H.y=s.y;let k=0;wkGiverTalk(H,g.id,0);while(H.wkD&&!H.wkD.lines.some(l=>l.includes(o.txt.slice(0,30)))&&k++<4)lrPanelAct('wkd',String(H.wkD.opts.findIndex(x=>/Anything else/.test(x.t))));
    lrPanelAct('wkd','0');const a=(P.asg||[]).find(x=>x.key===o.key);window.__a=a&&a.id;return JSON.stringify({g:g.id,a:a&&{kind:a.kind,st:a.tgt.st,payer:a.payer,pay:a.pay,until:a.until-S.T},msg:H.wkD&&H.wkD.lines[0]})})()"""))
  chk('"I\'ll take it": the courier assignment is yours, a sealed packet for a named receiver in another station, with a time limit',r.get('a') and r['a']['kind']=='courier' and r['a']['until']>0,r)
  # (the user, 8 Dec 2026) one job at a time from a giver: while you hold his, he offers nothing new and asks after it
  if r.get('g'):
    r1=json.loads(await ev("""(()=>{const H=LR,P=S.player,pl=vdPlace(H),g=wkGiversAt(pl,P).find(x=>x.id===%s);const offers=wkOffers(g,pl,P).length;wkGiverTalk(H,g.id,0);const D=H.wkD;const t=JSON.stringify({offers,lines:D.lines,opts:D.opts.map(o=>o.t)});lrPanel(null);return t})()"""%json.dumps(r['g'])))
    chk('while you hold a giver\'s job he offers nothing new: "Done with that job yet?", with "Still on it." and "I\'m dropping it."',r1['offers']==0 and any('Done with that job yet' in l for l in r1['lines']) and any('Still on it' in o for o in r1['opts']) and any('dropping it' in o for o in r1['opts']),r1)
  if r.get('a'):
    to=r['a']['st'];payer=r['a']['payer']
    await ev(GOST%(json.dumps(to),json.dumps(to)));await pg.wait_for_timeout(1200)
    await ev("(()=>{if($('dock').hidden)openDock('home');dockClick('depotwalk','');return 1})()");await pg.wait_for_timeout(2000)
    r=json.loads(await ev("""(()=>{const H=LR,P=S.player,a=P.asg.find(x=>x.id===__a);const s=H.st.find(x=>x.wkRcv===a.id);if(!s)return JSON.stringify({none:1,st:H.st.map(x=>x.id)});H.x=s.x;H.z=s.z;H.y=s.y;lrUseS(s);const who=H.wkD.who===a.tgt.who;
      const c0=P.credits,t0=wkPurse(a.payer);lrPanelAct('wkd','0');return JSON.stringify({who,state:a.state,paid:P.credits-c0,from:t0-wkPurse(a.payer),pay:a.pay,msg:H.wkD.lines[0],gone:(()=>{H.site.refresh(H);return!H.st.some(x=>x.wkRcv===a.id)})()})})()"""))
    chk('the receiver waits in the far station; handing the packet over in person pays the agreed sum from the giver\'s own purse; the receiver leaves',r.get('who') and r.get('state')=='paid' and r.get('paid')==r.get('pay') and r.get('from')==r.get('pay') and r.get('gone'),r)
    led=await ev(LED);chk('ledger exact after a courier assignment',led=='exact',led)
  # time running out: a second courier left too long fails
  r=json.loads(await ev("""(()=>{const P=S.player,a={id:S.nextId++,key:'x|courier|0|9',gid:'ct:neutral',gname:'Test',gkind:'contact',payer:'neutral',kind:'courier',tgt:{st:'cw',who:'Nobody'},sid:'cw',pay:300,at:'here',atK:'st:mw',atSid:'mw',T:S.T,until:S.T+5,state:'open'};(P.asg=P.asg||[]).push(a);S.T+=10;wkAsgTick();return JSON.stringify({state:a.state,why:a.why})})()"""))
  chk('a courier past its time fails ("Too late")',r['state']=='failed' and 'late' in r['why'],r)
  # ---- a power's officials: the duty officer, and the liaison for its sworn pilots; at war, a capture
  await ev(GOST%('"hp"','"hp"'));await pg.wait_for_timeout(1200)
  await ev("""(()=>{window.__ww=warWith;warWith=function(a,b){if((a==='halcyon'&&b==='varkesh')||(a==='varkesh'&&b==='halcyon'))return true;return __ww.apply(this,arguments)};S.player.sworn=null;if($('dock').hidden)openDock('home');dockClick('depotwalk','');return 1})()""");await pg.wait_for_timeout(2000)
  r=json.loads(await ev("""(()=>{const H=LR,P=S.player,pl=vdPlace(H),G=wkGiversAt(pl,P),of=G.find(g=>g.kind==='official'),sw=G.find(g=>g.kind==='sworn'),ct=G.find(g=>g.kind==='contact');const s=H.st.find(x=>x.wkGiver===sw.id);H.x=s.x;H.z=s.z;H.y=s.y;lrUseS(s);const refuse=H.wkD.lines[0];lrPanel(null);
    P.sworn='halcyon';const swo=wkOffers(sw,pl,P),ofo=wkOffers(of,pl,P);return JSON.stringify({kinds:G.map(g=>g.kind),refuse,sworn:swo.map(o=>o.kind),official:ofo.map(o=>o.kind),contact:ct?wkOffers(ct,pl,P).map(o=>o.kind):null,stations:G.every(g=>H.st.some(x=>x.wkGiver===g.id))})})()"""))
  chk('a power\'s home station: its duty officer, a liaison who briefs only its sworn pilots, its contact; at war the officials offer a capture of the enemy',set(['official','sworn']).issubset(r['kinds']) and 'sworn' in r['refuse'] and 'capture' in r['sworn'] and 'capture' in r['official'] and r['stations'],r)
  r=json.loads(await ev("""(()=>{const H=LR,P=S.player,pl=vdPlace(H),sw=wkGiversAt(pl,P).find(g=>g.kind==='sworn'),o=wkOffers(sw,pl,P).find(x=>x.kind==='capture');dockClick('wkacc',[pl.k,sw.id,o.key].join('|~|'));const a=P.asg.find(x=>x.key===o.key);window.__c=a.id;lrLeave(true);return JSON.stringify({a:{kind:a.kind,side:a.tgt.side,pay:a.pay,payer:a.payer}})})()"""))
  chk('the liaison\'s capture is taken: any ship or base of the enemy, paid by the power',r['a']['kind']=='capture' and r['a']['side']=='varkesh' and r['a']['payer']=='halcyon',r)
  # board a real crippled Varkesh destroyer on foot and take her (the boarding's own rules)
  async def until(cond,secs=60):
    for i in range(int(secs*4)):
      if await ev(cond):return True
      await pg.wait_for_timeout(250)
    return False
  await ev("""(()=>{window.__cap=pwCap;pwCap=()=>12;const h=hostile;hostile=function(a,b){if((a==='player'&&b==='varkesh')||(b==='player'&&a==='varkesh'))return true;return h.apply(this,arguments)};BRD.g.see=0;BRD.r.see=0;BRD.ally.see=0;BRD.drone.see=0;if(S.player.docked)undock();
    setInterval(()=>{try{const e=window.__e,p=W&&W.player;if(e&&e.alive&&p&&!W.bdOn&&!LR&&window.__pin){e.shield=0;e.hull=e.st.hull*.3;p.x=e.x+e.st.radius+40;p.y=e.y;p.z=e.z;p.vx=e.vx||0;p.vy=e.vy||0;p.vz=e.vz||0}}catch(x){}},30);return 1})()""")
  await until('!S.player.docked&&W.player&&W.player.alive',30)
  await ev("""(()=>{const p=W.player,P=S.player;let t;devLedger(()=>{t=makeDestroyer('varkesh',W.sid,{})});const e=W.ents.find(x=>x.alive&&x.tok===t);e.st.sCap=0;e.shield=0;e.hull=e.st.hull*.3;e.vx=e.vy=e.vz=0;e.wpnOff=1;p.x=e.x+e.st.radius+40;p.y=e.y;p.z=e.z;p.vx=p.vy=p.vz=0;P.troops=6;W.bdAsk=null;window.__e=e;window.__pin=1;S.ledger0=ledger();return 1})()""")
  await ev("(()=>{if(!W.bdAsk)asbKey();bdAskPick('go');return 1})()")
  ok=await until("!!(LR&&LR.bd&&LR.bd.allies&&LR.bd.allies.length)",60)
  if ok:
    await ev("(()=>{const H=LR,B=H.bd;for(const f of B.foes)if(!f.dead)bdHurtFoe(H,f,9999);for(const k in H.gates)H.gates[k].open=true;bdShipTick(H,0);const s=H.st.find(s=>s.id==='helm');H.x=s.x;H.z=s.z;H.room=H.Pl.obj.room;lrUseS(s);LR.site.def.panelAct(LR,'pz','scuttle');window.__pin=0;return 1})()")
    await pg.wait_for_timeout(500)
  r=json.loads(await ev("(()=>{const a=S.player.asg.find(x=>x.id===__c);return JSON.stringify({aboard:%s,state:a.state})})()"%('true' if ok else 'false')))
  chk('taking a Varkesh destroyer on foot completes the capture (report back to be paid)',r['aboard'] and r['state']=='done',r)
  await ev(GOST%('"hp"','"hp"'));await pg.wait_for_timeout(1200)
  await ev("(()=>{if($('dock').hidden)openDock('home');dockClick('depotwalk','');return 1})()");await pg.wait_for_timeout(2000)
  r=json.loads(await ev("""(()=>{const H=LR,P=S.player,pl=vdPlace(H),sw=wkGiversAt(pl,P).find(g=>g.kind==='sworn'),a=P.asg.find(x=>x.id===__c);const s=H.st.find(x=>x.wkGiver===sw.id);H.x=s.x;H.z=s.z;H.y=s.y;lrUseS(s);const first=H.wkD.opts[0].t;const c0=P.credits,t0=wkPurse('halcyon'),s0=standOf('halcyon');lrPanelAct('wkd','0');
    return JSON.stringify({first,state:a.state,paid:P.credits-c0,from:t0-wkPurse('halcyon'),pay:a.pay,stand:+(standOf('halcyon')-s0).toFixed(2),msg:H.wkD.lines[0]})})()"""))
  chk('back at the liaison, face to face: "I\'ll take my pay": the agreed sum from the Halcyon treasury (with the Charter dividend a Halcyon-sworn pilot earns), and standing with Halcyon',r['state']=='paid' and r['paid']>=r['pay'] and r['from']==r['paid'] and r['stand']>0 and 'pay' in r['first'],r)
  await shot('rum_4_paid.png',300)
  r=json.loads(await ev("(()=>{const P=S.player;JRN.tab='now';lrPanel('journal');const h=document.getElementById('lrMenu').innerHTML;lrPanel(null);return JSON.stringify({asg:h.includes('Assignments'),paid:h.includes('>paid</span>'),failed:h.includes('>failed</span>')})})()"))
  chk('the journal lists assignments: paid, failed',r['asg'] and r['paid'] and r['failed'],r)
  # a contact's relationship grows: tier 2 after two jobs; their rumours then free and "good" or better
  r=json.loads(await ev("""(()=>{const P=S.player,c0t=wkContacts().find(c=>c.pat==='halcyon'),pl=vdPlaceK('st:'+wkContactHome(c0t)),ct=wkGiversAt(pl,P).find(g=>g.kind==='contact');if(!ct)return JSON.stringify({none:1,home:wkContactHome(c0t)});const t1=wkTier(P,ct.id);P.wkRel=P.wkRel||{};P.wkRel[ct.id]={done:2};const t2=wkTier(P,ct.id),p1=wkOffers(ct,pl,P);const c0=P.credits;dockClick('wkcrum',[pl.k,ct.id].join('|~|'));
    return JSON.stringify({t1,t2,paid:c0-P.credits,msg:dockErr,rel:P.leads[0]&&P.leads[0].src==='contact'?WK.rel[P.leads[0].rel][0]:null})})()"""))
  chk('a contact\'s jobs grow with the relationship (tier 1, then 2 after two jobs); at tier 2 their rumours are free and "good"',r.get('t1')==1 and r.get('t2')==2 and r.get('paid')==0 and r.get('rel') in ('good','solid'),r)
  led=await ev(LED);chk('ledger exact at the end of stage 2',led=='exact',led)
  # ---- stolen blueprints from a back-room dealer (galaxy-seeded); building one's Pattern brings heat with the power it was lifted from
  r=json.loads(await ev("""(()=>{const P=S.player;P.credits=Math.max(P.credits,20000);const pl=vdPlaceK('st:mw'),v=vdVendors(pl).find(v=>v.kind==='black');let k=0,it=null;while(!(it=vdStock(pl,v).find(x=>x.key.startsWith('bs:')))&&k++<40)S.T+=VND.restock;if(!it)return JSON.stringify({none:1});
    const g=S.gseed;S.gseed=g+11;const other=JSON.stringify(vdStock(pl,v).filter(x=>x.key.startsWith('bs:')));S.gseed=g;
    const c0=P.credits,t0=S.econ.treasury[vdPayee(pl)];dockAction('vdbuy',pl.k+'|'+v.i+'|'+it.key);const msg=dockErr,id=it.key.split(':')[1],f=it.key.split(':')[2],left=vdStock(pl,v).find(x=>x.key===it.key).qty;
    const R=S.stations[P.sector],ow=R.owner;R.owner='player';devLedger(()=>{for(const q in PATT_R)inv.add(P.cargo,q,PATT_R[q])});const h0=heatOf(f,P);dockAction('rubuild','p'+id);const b=dockErr;R.owner=ow;
    return JSON.stringify({it,msg,paid:c0-P.credits,got:S.econ.treasury[vdPayee(pl)]-t0,left,bp:P.cargo['bps_'+id]||0,built:P.cargo['v_p'+id]||0,b,heat:heatOf(f,P)-h0,other:other!==JSON.stringify([it])})})()"""))
  chk('a back-room dealer sells a stolen blueprint now and then (which, and from whom, by the galaxy seed): one copy, paid to the dealer\'s patron; its Pattern builds at a Station of your own, with heat from the power it was stolen from',
      r.get('it') and r['paid']==r['it']['price']==r['got'] and r['left']==0 and r['bp']==1 and r['built']==1 and r['heat']>0 and r['other'],r)
  led=await ev(LED);chk('ledger exact after a stolen blueprint and its build',led=='exact',led)
  # ---- the storyline: the step 5 objectives in their acts, counted from what was done above
  r=json.loads(await ev("""(()=>{const P=S.player,st=id=>{const q=ACTS.flatMap(a=>a.steps).find(s=>s[0]===id);return q?stStepVal(P,q).ok:'missing'};const ct=wkContacts().find(c=>c.pat==='halcyon'),a={id:S.nextId++,key:'t|courier|0|9',gid:ct.id,gname:ct.name,gkind:'contact',payer:'halcyon',kind:'courier',tgt:{st:'hp',who:'x'},sid:'hp',pay:100,at:'x',atK:'st:hp',atSid:'hp',T:S.T,state:'done'};P.asg.push(a);P.wkRel[ct.id]={done:1};wkSettle(P,a);
    return JSON.stringify({i_rum:st('i_rum'),i_asg:st('i_asg'),v_asg:st('v_asg'),v_dealer:st('v_dealer'),iv_contact:st('iv_contact'),acts:ACTS.filter(A=>A.steps.some(s=>/^(i_rum|i_asg|ii_chart|ii_walk|iii_board|iv_contact|v_asg|v_dealer)$/.test(s[0]))).map(A=>A.n),ready2:ACTS[1].ready.map(x=>x[2]||0)})})()"""))
  chk('the storyline: hear a rumour and take an assignment (Act I), a contact who trusts you (Act IV), an official\'s assignment paid face to face and a roaming dealer found (Act V) all count; Act II\'s cash covers a chart',
      r['i_rum'] is True and r['i_asg'] is True and r['v_asg'] is True and r['v_dealer'] is True and r['iv_contact'] is True and r['acts']==[1,2,3,4,5] and 4800 in r['ready2'],r)
  led=await ev(LED);chk('ledger exact after the storyline checks',led=='exact',led)
  await ev("(()=>{warWith=__ww;return 1})()")
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    # brokers' secret traits filter offers (secret.py tests them); off here so the kinds tested are always offered
    await ev("(()=>{if(typeof WKG==='object')WKG.on=false;return 1})()")
    async def shot(n,w=900):
      if OUT:await pg.wait_for_timeout(w);await pg.screenshot(path=os.path.join(OUT,n))
    await ev("(()=>{htLock=function(){};window.__bml=Object.assign({},BMW.learn);for(const k in BMW.learn)BMW.learn[k]=0;S.player.credits=Math.max(S.player.credits,20000);S.ledger0=ledger();dockTab='home';if($('dock').hidden)openDock('home');renderDock();return 1})()")
    # ---- the galaxy seed
    r=json.loads(await ev("""(()=>{const g=S.gseed,ser=serialize();const fates=ruL().map(s=>wkFate(s)),tr=fates.filter(f=>f==='trap').length;
      const d0=wkDealers().map(d=>d.name+':'+d.route.join(',')).join('|');const keep=S.gseed;S.gseed=keep+7;wkDealers.g=null;const d1=wkDealers().map(d=>d.name+':'+d.route.join(',')).join('|');const f1=ruL().map(s=>wkFate(s));S.gseed=keep;wkDealers.g=null;
      const pl=vdPlaceK('st:mw'),st0=vdStock(pl,vdVendors(pl).find(v=>v.kind==='black')).map(x=>x.key+x.qty).join();S.gseed=keep+7;const st1=vdStock(pl,vdVendors(pl).find(v=>v.kind==='black')).map(x=>x.key+x.qty).join();S.gseed=keep;
      return JSON.stringify({g,saved:ser.gseed===g,n:fates.length,tr,vault:ruL().filter(s=>s.sz==='V').map(wkFate),dealersDiffer:d0!==d1,fatesDiffer:fates.join()!==f1.join(),stockDiffer:st0!==st1})})()"""))
    chk('a galaxy seed is made and saved with the galaxy; another seed reshuffles the dealers, which ruins are traps and the black-market stock; the Vault is never a trap',
        r['g']>0 and r['saved'] and r['dealersDiffer'] and r['fatesDiffer'] and r['stockDiffer'] and 0<r['tr']<r['n'] and r['vault']==['vault'],r)
    # ---- rumours point only at real things
    r=json.loads(await ev("""(()=>{const C=wkCands('mw',5);const bad=C.filter(c=>c.k==='ruin'?!wkSiteOK(ruById(c.ref.ru)):c.k==='dealer'?!wkDealers().some(d=>d.id===c.ref.dl):c.k==='convoy'?!(S.traders||[]).some(t=>t.id===c.ref.tr):false);return JSON.stringify({n:C.length,kinds:[...new Set(C.map(c=>c.k))],bad:bad.length})})()"""))
    chk('the rumours a place can tell are all about real sites, dealers and freighters in reach',r['n']>3 and r['bad']==0 and 'ruin' in r['kinds'],r)
    # ---- on foot at the freeport: the talkers, the barkeep
    await ev("(()=>{if($('dock').hidden)openDock('home');dockClick('depotwalk','');return 1})()");await pg.wait_for_timeout(2500)
    r=json.loads(await ev("""(()=>{const H=LR,s=H.st.find(x=>x.wkOver),bar=H.st.find(x=>x.panel==='rumour');return JSON.stringify({in:!!H,talk:!!s,room:s&&s.room,folk:H.Pl.npc.filter(n=>n.talk).length,bar:!!bar,reach:(()=>{const q=iwReach(H);return(q.cut||q.unreached||[]).length})()})})()"""))
    chk('the freeport on foot: two spacers talking in the tavern (a place to listen), the bar, every station still reachable',r['in'] and r['talk'] and r['folk']==2 and r['bar'] and r['reach']==0,r)
    r=json.loads(await ev("""(()=>{const H=LR,P=S.player,s=H.st.find(x=>x.wkOver);H.x=s.x;H.z=s.z;H.y=s.y;const n0=(P.leads||[]).length,c0=P.credits;lrUseS(s);const html=document.getElementById('lrMenu').innerHTML;const n1=(P.leads||[]).length;const L=P.leads[0];lrPanelAct('wkd','0');
      lrUseS(s);const again=H.wkD&&H.wkD.lines[0];lrPanel(null);return JSON.stringify({panel:html.includes('Two spacers'),added:n1-n0,paid:c0-P.credits,src:L&&L.src,rel:L&&WK.rel[L.rel][0],sid:L&&L.sid,again,closed:H.panel})})()"""))
    chk('listening in (E): a free rumour from overheard talk ("drunk talk" or "hearsay"), into the journal; nothing new from them again this hour',r['panel'] and r['added']==1 and r['paid']==0 and r['src']=='over' and r['rel'] in ('drunk talk','hearsay') and 'moved on' in (r['again'] or ''),r)
    await shot('rum_0_overheard.png',300)
    r=json.loads(await ev("""(()=>{const H=LR,P=S.player,s=H.st.find(x=>x.panel==='rumour');H.x=s.x;H.z=s.z;H.y=s.y;lrUseS(s);const has=document.getElementById('lrMenu').innerHTML.includes('Buy a drink and listen');
      const c0=P.credits,t0=S.econ.treasury.neutral,n0=P.leads.length;document.querySelector('#lrMenu [data-lr="wkbar"]').click();const html=document.getElementById('lrMenu').innerHTML;
      return JSON.stringify({has,paid:c0-P.credits,got:S.econ.treasury.neutral-t0,added:P.leads.length-n0,rel:WK.rel[P.leads[0].rel][0],src:P.leads[0].src,shift:html.includes('Nothing more this shift')})})()"""))
    chk('the barkeep: a rumour for 60 cr, every credit to the freeports\' purse, "fair", once a shift',r['has'] and r['paid']==60 and r['got']==60 and r['added']==1 and r['rel']=='fair' and r['src']=='bar' and r['shift'],r)
    await shot('rum_1_barkeep.png',300)
    led=await ev(LED);chk('ledger exact after paying for rumours',led=='exact',led)
    # the back-room dealer's "Heard anything?"
    r=json.loads(await ev("""(()=>{const H=LR,P=S.player,s=H.st.find(x=>x.vendor&&x.dlg);if(!s)return JSON.stringify({none:1});H.x=s.x;H.z=s.z;H.y=s.y;lrUseS(s);const c0=P.credits,n0=P.leads.length;lrPanelAct('vdt','rumour');const html=document.getElementById('lrMenu').innerHTML;
      const L=P.leads[0];return JSON.stringify({paid:c0-P.credits,added:P.leads.length-n0,rel:L&&WK.rel[L.rel][0],shown:html.includes(L?L.txt.slice(0,20):'@@'),found:L&&L.k==='ruin'?(L.tr?!!ruById(L.ref.ru).found[pkeyOf(P)]:true):true})})()"""))
    chk('the back-room dealer\'s "Heard anything?" sells a real rumour (250 cr, "good"); a true ruin lead from him marks the site for you',r.get('paid')==250 and r.get('added')==1 and r.get('rel')=='good' and r.get('shown') and r.get('found'),r)
    # a roaming dealer: bring the hour round to one whose round reaches this freeport
    r=json.loads(await ev("""(()=>{const H=LR,P=S.player;const d=wkDealers().find(d=>d.route.includes('mw'));if(!d)return JSON.stringify({none:1,ds:wkDealers().map(d=>d.route)});let k=0;while(wkDealerSid(d)!=='mw'&&k++<20)S.T+=WK.dwell;
      H.site.refresh(H);const s=H.st.find(x=>x.wkDealer===d.id);if(!s)return JSON.stringify({noStation:1,T:S.T});H.x=s.x;H.z=s.z;H.y=s.y;lrUseS(s);const talk=H.panel==='wkdlg'&&document.getElementById('lrMenu').innerHTML.includes(d.name);
      const c0=P.credits,n0=P.leads.length;lrPanelAct('wkd','1');const paid=c0-P.credits,added=P.leads.length-n0;lrPanelAct('wkd','0');const ven=H.panel==='vendor'&&vdVendors(vdPlace(H)).some(v=>v.i===3&&v.dl===d.id)&&document.getElementById('lrMenu').innerHTML.includes(d.name);
      const pl3=vdPlace(H),v3=vdVendors(pl3).find(v=>v.i===3),it3=vdStock(pl3,v3).filter(x=>x.qty!==0&&!vdOwned(bdFoot(),x.key)).sort((a,b)=>a.price-b.price)[0];let bought=0;if(it3){const c3=P.credits;dockClick('vdbuy',pl3.k+'|3|'+it3.key);bought=c3-P.credits}lrPanel(null);S.T+=WK.dwell;H.site.refresh(H);const gone=!H.st.some(x=>x.wkDealer===d.id);const reach=(()=>{const q=iwReach(H);return(q.cut||q.unreached||[]).length})();return JSON.stringify({d:d.name,talk,paid,added,ven,gone,reach,bought})})()"""))
    chk('a roaming black-market dealer keeps a table here this hour: she talks, sells a rumour (250 cr), shows black-market wares (a buy, paid to the dealer\'s patron); then the dealer moves on',r.get('talk') and r.get('paid')==250 and r.get('added')==1 and r.get('ven') and r.get('bought',0)>0 and r.get('gone') and r.get('reach')==0,r)
    led=await ev(LED);chk('ledger exact after the dealers',led=='exact',led)
    # ---- the journal on foot (J) and in the dock
    await pg.keyboard.press('KeyJ');await pg.wait_for_timeout(300)
    r=json.loads(await ev("""(()=>{const H=LR,P=S.player;lrPanelKey(2);const html=document.getElementById('lrMenu').innerHTML;lrPanelKey(3);const clues=document.getElementById('lrMenu').innerHTML;lrPanelKey(2);const L=P.leads[P.leads.length-1];document.querySelector('#lrMenu [data-lr="wklead"][data-arg="'+L.id+'|mark"]').click();const marked=L.mark;
      const D=P.leads[0];document.querySelector('#lrMenu [data-lr="wklead"][data-arg="'+D.id+'|drop"]').click();const dropped=!P.leads.includes(D);return JSON.stringify({panel:H.panel,n:P.leads.length,rows:(html.match(/\|drop"/g)||[]).length,where:html.includes(DEF[L.sid].name),heard:clues.includes('the barkeep · '),marked,dropped,map:mpHtml(L.sid).includes('marked lead')})})()"""))
    await shot('rum_2_journal.png',300)
    chk('J opens the journal: Leads lists every lead on one line with its system and how reliable it seems, Clues has the words with where you heard them; Mark and Drop work; the map names a marked lead',r['panel']=='journal' and r['rows']==r['n']+1 and r['where'] and r['heard'] and r['marked']==1 and r['dropped'] and r['map'],r)
    await pg.keyboard.press('KeyJ');await pg.wait_for_timeout(200)
    r=await ev("(()=>{const H=LR;const p=H.panel;lrMenu();dockTab='home';JRN.tab='leads';renderDock();const t=document.getElementById('dBody').innerHTML;return JSON.stringify({p,dock:t.includes('jr-dock'),btn:!!document.querySelector('#dBody [data-act=wklead]')})})()")
    r=json.loads(r);chk('J closes it; the dock\'s Overview shows the same journal with its buttons',r['p'] in (None,'') and r['dock'] and r['btn'],r)
    # (the user, 7 Dec 2026) the black market's hidden way in: learned from the barkeep's paid rumour ("the back way in at X")
    r=json.loads(await ev("""(()=>{const P=S.player,pl=vdPlaceK('st:'+P.sector);if(P.bmKnown)delete P.bmKnown[pl.k];BMW.learn.bar=1;P.wkHeard={};const c0=P.credits;dockClick('wkrum',pl.k+'|bar');BMW.learn.bar=0;const L=(P.leads||[])[0];
      return JSON.stringify({msg:dockErr,k:L&&L.k,known:bmKnown(P,pl.k),paid:c0-P.credits,txt:L&&L.txt})})()"""))
    chk('the barkeep\'s paid rumour can be the black market\'s back way in ("the back way in at X"): a lead in the journal, and from then on you know it',r['k']=='bmway' and r['known'] and r['paid']>0 and 'back way' in (r['txt'] or ''),r)
    led=await ev(LED);chk('ledger exact at the end of stage 1',led=='exact',led)
    if '--stage1' not in sys.argv:await stage2(pg,ev,chk,shot)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('PASS' if not fails else 'FAILED: '+', '.join(fails))
asyncio.run(main())
