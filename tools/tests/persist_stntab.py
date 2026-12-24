# The dock's Station tab goes into the Company screen (Matt, 24 Dec 2026; src/persist/2072_stntab.js), through the real galaxy
# server with two guests. Clie owns a company and a Station; Clue is let in to run it, then joins as a Recruit, then an Officer.
#   python3 tools/tests/persist_stntab.py     (build the persistent copy first; SHOTS=/some/dir saves screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
SHOTS=os.environ.get('SHOTS')
V="""JSON.stringify({tab:dockTab,tabs:[...document.querySelectorAll('#dTabs .mtab')].map(b=>b.textContent.replace(/\\d+$/,'')),sub:$('dSub').style.display,co:!$('company').hidden,sec:coSec,sel:coSel,hs:coHSub,as:cmAs,
  ct:[...document.querySelectorAll('#coTabs button')].map(b=>b.dataset.arg),on:((document.querySelector('#coBody .corow.on')||{}).textContent||''),nOn:document.querySelectorAll('#coBody .corow.on').length,
  strip:[...document.querySelectorAll('#coBody .codet .uxsub .cov')].map(b=>b.textContent),det:((document.querySelector('#coBody .codet')||{}).textContent||''),body:$('coBody').textContent,dock:$('dBody').textContent,err:coErr})"""
async def body(K):
  chk=K.check
  async def HJ(js):return json.loads(await K.Hh(js))
  async def G2(js):return await K.C2.evaluate("c=>__dg.ev(c)",js)
  async def view(g):return json.loads(await g(V))
  async def shot(pg,n,sel):
    if SHOTS:os.makedirs(SHOTS,exist_ok=True);await pg.locator(sel).screenshot(path=os.path.join(SHOTS,n+'.png'))
  async def until(f,n=30):
    for i in range(n):
      if await f():return True
      await K.wait(400)
    return False
  def click(sel):return "(()=>{const b=document.querySelector(%s);if(!b||b.disabled)return 'nobutton';b.click();return 'ok'})()"%json.dumps(sel)
  for pg in (K.C,K.C2):await pg.set_viewport_size({'width':1400,'height':900})
  # both guests' systems: Clie's Station is put where neither has to jump far
  sid=await K.Hh("""(()=>{const P=S.pilots.clipid1;runAs('clipid1',()=>devLedger(()=>{P.credits+=400000}));
    for(const h of [200,230,260,290,320,170,140,110,80,50,20,350]){runAs('clipid1',()=>coSave(S.player,'name=Clie%20Haulage;logo=0;design=1;hue='+h));if(coFunded(P))break}
    const sid=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]).sort((a,b)=>HOP.mw[a]+HOP.ew[a]-HOP.mw[b]-HOP.ew[b])[0];
    devLedger(()=>{const R=runAs('clipid1',()=>depMake(P,sid,stationSite(sid),{},{}));R.pst=1;R.bld=['yard','market'];R.name=DEF[sid].name+' Station';Object.assign(devOf(R),{life:2,store:1});applyDev(R);inv.addAll(R.stock,{plate:300,coil:60,wire:120,frame:4,lattice:20});R.grace=S.T+3600});return sid})()""")
  for g in (K.G,G2):await g("(()=>{const s=document.createElement('style');s.textContent='#pxCele{display:none!important}';document.head.appendChild(s);if(S.player.docked)undock();return 1})()")
  await K.wait(3000)
  async def fly(g,pid):
    for i in range(12):
      here=await g("S.player.sector")
      if here==sid:break
      await g("(()=>{doJump(NEIGH[S.player.sector].slice().sort((a,b)=>HOP[a][%s]-HOP[b][%s])[0]);return 1})()"%(json.dumps(sid),json.dumps(sid)));await K.wait(5000)
    for i in range(4):
      await g("(()=>{const p=W.player,E=W.stationEnt;if(E){p.x=E.x+(E.st&&E.st.radius||200)+150;p.y=E.y;p.z=E.z;p.vx=p.vy=p.vz=0}return 1})()");await K.wait(1500)
      await g("(()=>{S.player.docked='station';netSend({t:'dock',d:'station'});openDock('home');return 1})()");await K.wait(3000)
      if await K.Hh("S.pilots.%s.docked"%pid)=='station':return True
    return False
  chk('Clie docks at her Station',await fly(K.G,'clipid1'),sid);await K.wait(1500)
  # ---- the owner
  v=await view(K.G);await shot(K.C,'1_dock','#dock')
  chk('no Station tab; the rest are there',v['tabs']==['Overview','Ship','Jobs','Trade','Allegiance','Company','Pilot'],v['tabs'])
  chk('the line under the title is gone',v['sub']=='none',v['sub'])
  await K.G("(()=>{dockTop(DOCK_TOP.findIndex(g=>g[0]==='pilot'));return 1})()");chk('number keys follow the tabs: 7 is Pilot',await K.G("dockTab==='pilot'&&DOCK_TOP[6][0]==='pilot'"),'')
  await K.G("(()=>{dockClick('tab','home');uxGo('overview:summary');return 1})()")
  await K.C.click('#dTabs .mtab[data-arg="dcomp"]');await K.wait(600);await K.C.click('#coTabs [data-arg="holdings"]');await K.wait(600)
  v=await view(K.G);await shot(K.C,'2_holdings_status','#company')
  chk('Company, Holdings: the base you are docked at is picked and says so',v['co'] and v['sel']=='D:'+sid and 'docked here' in v['on'] and v['nOn']==1,v['on'])
  chk('its views, Post a job with them',v['strip']==['Status','Build & upgrade','Market & fees','Crews & guards','Store','Post a job'],v['strip'])
  chk('Status has the level, the buildings and the safe time','level 2 of 5' in v['det'] and 'Orbital' in v['det'] and 'Safe from strikes' in v['det'],v['det'][:300])
  await K.G(click('#coBody .codet [data-co="hsub"][data-arg="post"]'));await K.wait(500);await shot(K.C,'3_post_job','#company')
  await K.G(click('#coBody .codet [data-act="pjf"][data-arg="kind:guard"]'));await K.wait(400)
  r=await K.G(click('#coBody .codet [data-act="pjpost"]'))
  chk('Post works there, through the server',r=='ok' and await until(lambda:K.Hh("pjList().some(j=>j.pid==='clipid1'&&j.sid==='%s'&&j.kind==='guard')"%sid)),[r,await K.G("coErr")])
  await K.G(click('#coBody .codet [data-co="hsub"][data-arg="modules"]'));await K.wait(500)
  s0=await K.Hh("devOf(S.stations['%s']).store"%sid)
  r=await K.G(click('#coBody .codet [data-co="uxdev"][data-arg$=":store"]'))
  chk('a module is built from Holdings while docked',r=='ok' and await until(lambda:K.Hh("devOf(S.stations['%s']).store===%d"%(sid,s0+1))),[r,await K.G("coErr")])
  r=await K.G(click('#coBody .codet [data-act="baseacc"][data-arg="clipid2:1"]'))
  chk('"Who can run this base" works there',r=='ok' and await until(lambda:K.Hh("!!(S.stations['%s'].acc||{}).clipid2"%sid)),[r,await K.G("coErr")])
  await K.G("(()=>{$('company').hidden=true;dockTab='works';renderDock();return 1})()");v=await view(K.G)
  chk('an old link to Works opens Build & upgrade in Holdings, over the dock',v['co'] and v['hs']=='modules' and v['tab']=='home',[v['tab'],v['hs']])
  # ---- Clue, let in to run it, with no company
  chk('Clue docks there',await fly(G2,'clipid2'),'');await K.wait(1500)
  await G2("(()=>{dockClick('tab','dcomp');return 1})()");await K.wait(500);v=await view(G2);await shot(K.C2,'4_let_in_company_tab','#dock')
  chk('Clue: no Station tab, and the Company tab offers the base','Station' not in v['tabs'] and 'You can run' in v['dock'] and 'Set up your company' in v['dock'],[v['tabs'],v['dock'][:200]])
  chk('the line stays at someone else\'s base',v['sub']!='none','')
  r=await G2(click('#dBody [data-act="stnrun"]'));await K.wait(600);v=await view(G2);await shot(K.C2,'5_let_in_holdings','#company')
  chk('it opens in Clue\'s Holdings, owner named',r=='ok' and v['sel']=='D:'+sid and "Clie's" in v['on'] and v['nOn']==1 and 'level 2 of 5' in v['det'],[v['sel'],v['on'],v['det'][:200]])
  await K.wait(2500);v=await view(G2);chk('and stays picked through the redraws',v['sel']=='D:'+sid and v['nOn']==1,[v['sel'],v['on']])
  await G2("(()=>{coClick('mkset','%s:fe:sell:25');return 1})()"%sid)
  chk('Clue sets its market through the server',await until(lambda:K.Hh("(S.stations['%s'].sell||{}).fe===25"%sid)),await G2("coErr"))
  await G2("(()=>{coClick('sec','overview');return 1})()");v=await view(G2);chk('the base is not counted as Clue\'s on the Overview',await K.G("DEF['%s'].name"%sid) not in v['body'],v['body'][:200])
  # ---- a Recruit of the company who was let in
  await K.Hh("(()=>{const C=cmCo('clipid1');C.m.clipid2={r:1,T:S.T,n:'Clue'};cmBroadcast();return 1})()");await K.wait(4000)
  m=await G2("JSON.stringify(cmuMem())");await G2("(()=>{$('company').hidden=true;dockClick('tab','dcomp');return 1})()");await K.wait(1500);v=await view(G2)
  chk('a Recruit let in: the Company tab opens the base, with only Holdings and Members',v['co'] and v['sec']=='holdings' and v['sel']=='D:'+sid and sorted(v['ct'])==['holdings','members'],[m,v['sec'],v['sel'],v['ct']])
  await K.Hh("(()=>{delete S.stations['%s'].acc;return 1})()"%sid);await until(lambda:G2("(S.stations['%s'].acc||{}).clipid2?false:coSec==='members'"%sid),40);v=await view(G2)
  chk('no longer let in: back to Members only',v['sec']=='members' and v['ct']==['members'],[v['sec'],v['ct']])
  # ---- an Officer
  await K.Hh("(()=>{cmCo('clipid1').m.clipid2.r=3;cmBroadcast();return 1})()");await K.wait(4000)
  await G2("(()=>{$('company').hidden=true;dockTab='works';renderDock();return 1})()");await K.wait(1200);v=await view(G2);await shot(K.C2,'6_officer','#company')
  chk('an Officer: the company\'s own screen, on the base docked at',v['as']=='clipid1' and v['sel']=='D:'+sid and v['nOn']==1 and 'docked here' in v['on'] and 'Dock at' not in v['det'],[v['as'],v['sel'],v['on'],v['det'][:300]])
  s0=await K.Hh("devOf(S.stations['%s']).store"%sid);await K.Hh("(()=>{devLedger(()=>inv.addAll(S.stations['%s'].stock,{plate:300,coil:60,wire:120,frame:4,lattice:20}));return 1})()"%sid);await K.wait(3500)
  r=await G2(click('#coBody .codet [data-co="uxdev"][data-arg$=":store"]'))
  chk('an Officer docked there builds a module',r=='ok' and await until(lambda:K.Hh("devOf(S.stations['%s']).store===%d"%(sid,s0+1))),[r,await G2("coErr")])
  # ---- a colony's own dock: its Manage tab went the same way
  cid=await K.Hh("(()=>{let c;devLedger(()=>{c=coMake('player',Object.keys(PLANETS).find(s=>DEF[s]&&!coOf(s)&&pfSolid(s)),40,2,{food:300})});c.pid='clipid1';c._own='player';return c.id})()")
  await until(lambda:K.G("!!coById(%d)"%cid),40)
  v=json.loads(await K.G("(()=>{const P=S.player,c=coById(%d),k=[P.sector,P.docked,P.colId];$('company').hidden=true;try{P.sector=c.sid;P.docked='col';P.colId=c.id;dockTab='manage';coHSub='crews';renderDock();return %s}finally{[P.sector,P.docked,P.colId]=k;$('company').hidden=true;renderDock()}})()"%(cid,V)))
  chk('a colony you own: no Station tab, and Manage opens its Holdings page',v['co'] and v['sel']=='C:%d'%cid and v['hs']=='crews' and 'Station' not in v['tabs'] and 'docked here' in v['on'],[v['tabs'],v['sel'],v['hs'],v['on'],v['err']])
  # ---- on foot: a console opens Holdings, and closing it is back to walking
  await K.G("(()=>{$('company').hidden=true;return 1})()")
  r=await K.G("drEnter()||'in'");ok=r=='in' and await until(lambda:K.G("!!(LR&&LR.Pl&&!LR.panel)"));await K.wait(1500)
  if ok:
    await K.G("(()=>{coHSub='crews';lrDock('manage');return 1})()");await K.wait(1500);v=await view(K.G)
    chk('on foot a console opens Holdings on its view',v['co'] and v['sel']=='D:'+sid and v['hs']=='crews' and await K.G("LR.panel==='co'&&$('dock').hidden"),[v['co'],v['sel'],v['hs'],await K.G("LR.panel")])
    await K.C.keyboard.press('Escape');await K.wait(800);chk('Escape is back to walking',await K.G("$('company').hidden&&!!LR&&!LR.panel"),await K.G("String(LR&&LR.panel)"))
  else:chk('walks the Station',False,r)
pkit_run(body,two={'fac':'halcyon','cls':'interceptor','port':'mw'})
