# usage: python3 tools/tests/mp_depot.py $PWD/index.html  (needs Playwright with Chromium; DG_OUT=<folder> keeps screenshots)
# Guests at another pilot's Depot and Station, on foot (user, 5 Dec 2026: "Guests especially officers should have access to
# everything").
# 1. The host owns a Depot. A guest who is no member docks there: its dock is a visitor's (its own vault, no Works), the host
#    refuses the owner's actions (modules, raising to a Station, the market, crews) and leaves the store alone; on foot the
#    guest can walk every room, the owner's stations are shut, the tavern, the ship terminal, the fabricator and the map
#    table are open; the host (docked there) stands in the tavern by name.
# 2. The Depot becomes a Station: the private rooms (office, quarters, command centre) are behind a door a plain guest can't
#    pass; the public concourse is open.
# 3. The host declares a faction, the guest joins and is promoted to Officer (the founder's Promote: 'fjrank'): the guest's
#    own record carries the rank, every station opens but the Company screen, the private door opens, and the host accepts
#    its orders: a module built from the store, a crew hired from the owner's treasury (or the game's own answer that
#    there are no recruits: the order reached the owner's crewHire), a building added; the owner's brand
#    stays the owner's.
# Ledger exact throughout.
import json,os
from mpkit import run,HP
J=json.dumps
OUT=os.environ.get('DG_OUT')

async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def shot(pg,name,wait=1500):
    if OUT:
      await K.wait(wait)
      try:await pg.screenshot(path=os.path.join(OUT,name),timeout=90000)
      except Exception as e:print('  (no screenshot: %s)'%str(e)[:80],flush=True)
  await G("(()=>{htLock=function(){};return 1})()");await Hh("(()=>{htLock=function(){};return 1})()")
  sec=await G("S.player.sector")
  # ---- the host's Depot: a Lair built by the game's own lairBuildB in a system near the guest, raised by depFromLair
  r=json.loads(await Hh("""(()=>{const P=S.player;coDefault(P);undock();P.rp=5000;const sid=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!DEF[id].home&&S.sectors[id].ast.filter(a=>oreTotal(a)>=60&&!a.rift&&!a.comet).length>=3).sort((a,b)=>HOP[%s][a]-HOP[%s][b])[0];
    exitSector();P.sector=sid;P.docked=null;enterSector(sid);const a=S.sectors[sid].ast.filter(r=>oreTotal(r)>=60&&!r.rift&&!r.comet)[0],e=W.player;e.x=a.x+astR(a)+200;e.y=a.y;e.z=a.z;
    devLedger(()=>{P.cargo={frame:3,plate:6}});lairBuildB();const L=lairsOf(P)[0];if(!L)return JSON.stringify({err:'no lair'});S.T=Math.max(S.T,L.build+1);L.build=Math.min(L.build,S.T-1);lairWorldB(.1);lairDock(L);dockAction('depotup');const R=S.stations[sid];
    if(R)devLedger(()=>{inv.add(R.stock,'plate',300);inv.add(R.stock,'wire',120);inv.add(R.stock,'coil',80);inv.add(R.stock,'lattice',12);inv.add(R.stock,'frame',8);inv.add(R.stock,'fe',40);P.credits+=60000;devOf(R).life=1;devOf(R).prod=1});
    return JSON.stringify({sid,ok:!!R&&R.owner==='player',pid:R&&R.pid,docked:P.docked,msg:dockErr})})()"""%(J(sec),J(sec))))
  sid=r.get('sid');chk('the host has a Depot in %s and is docked at it'%sid,r.get('ok') and r.get('docked')=='station',r)
  await K.undock();chk('the guest flew to %s'%sid,await K.goto(sid),await G("S.player.sector"));await K.wait(3000)
  # the Depot reaches the guest's copy of the system with a sync: wait for it, and dock again if the first try came too soon
  for i in range(30):
    if await G("!!(W.stationEnt&&S.stations[%s])"%J(sid)):break
    await K.wait(1000)
  d=await K.dock()
  if d!='station':
    await G("(()=>{S.player.docked=null;$('dock').hidden=true;return 1})()");await K.wait(3000);d=await K.dock()
  chk('the host accepts the guest at its Depot',d=='station',d);await K.wait(2000)
  r=json.loads(await G("(()=>{dockTab='home';renderDock();const c=dockCtx(),R=drRec(S.player);return JSON.stringify({rec:!!R,role:R&&drRole(R,S.player),vis:!!c.drGuest,store:c.storageName,sub:c.sub,tabs:[...document.querySelectorAll('#dTabs [data-arg]')].map(b=>b.dataset.arg),walk:$('dock').innerHTML.includes('data-act=\"depotwalk\"')})})()"))
  chk('the visitor\'s dock: its own vault, no Works, the walk offered',r['rec'] and r['role']=='guest' and r['vis'] and r['store']=='Vault' and r['walk'] and not any(t in r['tabs'] for t in('works','manage','bjobs','bco')),r)
  q="(()=>{const R=S.stations[%s],d=devOf(R);return JSON.stringify({dev:DEV_KEYS.map(k=>d[k]||0).join(''),pst:R.pst||0,bld:(R.bld||[]).join(','),crew:(R.crew||[]).length,stock:invMass(R.stock),sell:JSON.stringify(R.sell||{}),cr:S.player.credits})})()"%J(sid)
  h0=await Hh(q);errs={}
  for a,arg in(('dev','store'),('staup',sid),('mkset',sid+':plate:sell:10'),('crewhire',sid+':prospector'),('stabld',sid+':market'),('feeset',sid+':dock:1')):errs[a]=await K.act(a,arg,1500)
  h1=await Hh(q);chk('the host refuses the owner\'s actions for a plain guest (modules, Station, market, crews, fees)',h0==h1 and all('to run' in (e or '') for e in errs.values()),{'before':h0,'after':h1,'errs':errs})
  e=await K.act('rearm','',1500);chk('a guest can rearm',e is not None and 'to run' not in (e or ''),e)
  m=await G("(()=>{try{dockClick('depotwalk','');return LR?'in':dockErr}catch(e){return 'err '+e.stack}})()");await K.wait(2500)
  r=json.loads(await G("(()=>{const H=LR;if(!H)return '{}';const rc=iwReach(H);return JSON.stringify({role:H.role,shut:H.st.filter(s=>s.shut).map(s=>s.id).sort(),open:H.st.filter(s=>!s.shut&&!s.kiosk).map(s=>s.id).sort(),rooms:rc.rooms,miss:rc.miss,guests:(H.guests||[]).map(g=>g.name+':'+g.sub),hulls:H.site.hulls(H).length})})()"))
  chk('the guest walks every room of the host\'s Depot; the owner\'s stations are shut, the shared ones open',m=='in' and r.get('role')=='guest' and r['shut']==['desk','post','up','works'] and all(k in r['open'] for k in('term','jobs','hire','news','fab','map','bed','cargo')) and all(k in r['rooms'] for k in('tavern','craft','office','bed','cc')) and r['miss']==[],r)
  chk('the host, docked there, stands in the tavern by name; the guest sees its own ship only',r.get('guests')==['Hosty:the owner'] and r.get('hulls')==1,r)
  await G("(()=>{const H=LR,R=H.Pl.rooms.tavern;H.x=R.x1-3;H.z=R.z1-3;H.y=0;H.yaw=3.9;H.pitch=-.05;H.room='tavern';return 1})()");await shot(K.C,'s1_guest_view_host_in_the_tavern.png')
  r=json.loads(await G("(()=>{const H=LR,o={};for(const id of['desk','post','up','works']){const s=H.st.find(s=>s.id===id);H.x=s.x;H.z=s.z;H.y=s.y;lrUse();o[id]=H.panel}const L=lrFastList(H).map(s=>s.id);return JSON.stringify({o,fast:L})})()"))
  chk('E at the owner\'s stations opens nothing, and the quick menu lists only what the guest may use',all(v is None for v in r['o'].values()) and not any(k in r['fast'] for k in('desk','post','up','works')) and 'jobs' in r['fast'],r)
  r=json.loads(await G("(()=>{const H=LR,o={};for(const id of['fab','term','jobs','map']){const s=H.st.find(s=>s.id===id);H.x=s.x;H.z=s.z;H.y=s.y;lrUseS(s);o[id]=H.panel==='dock'?'dock:'+dockTab:H.panel;lrPanel(null);$('dock').hidden=true}return JSON.stringify(o)})()"))
  chk('the guest\'s own screens open: fabricate (its own hold), its ship\'s fit, jobs, the map table',r['fab']=='dock:fab' and r['term']=='dock:upg' and str(r['jobs']).startswith('dock:') and r['map']=='map',r)
  # the host walks too: the guest is in its tavern
  m=await Hh("(()=>{try{dockClick('depotwalk','');return LR?'in':dockErr}catch(e){return 'err '+e.stack}})()");await K.wait(2500)
  r=json.loads(await Hh("JSON.stringify({in:!!LR,role:LR&&LR.role,guests:LR?(LR.guests||[]).map(g=>g.name+':'+g.sub):null})"))
  chk('the host, on foot, finds the guest in the tavern',m=='in' and r['role']=='owner' and r['guests']==['Clie:visiting pilot'],r)
  await Hh("(()=>{const H=LR,R=H.Pl.rooms.tavern;H.x=R.x1-3;H.z=R.z1-3;H.y=0;H.yaw=3.9;H.pitch=-.05;H.room='tavern';return 1})()");await shot(K.H,'s1_a_guest_in_the_tavern.png')
  await K.ledger('after the plain visit')
  # ---- a Station: the private door
  r=json.loads(await Hh("(()=>{const P=S.player,R=S.stations[%s];devLedger(()=>{inv.addAll(R.stock,STA.cost)});dockAction('staup',R.sid);const m=dockErr;dockAction('stabld',R.sid+':market');return JSON.stringify({pst:R.pst,m,b:dockErr})})()"%J(sid)));await K.wait(4000)
  chk('the host raises it to a Station with a market wing',r['pst']==1,r)
  for i in range(60):
    if await G("!!(S.stations[%s]||{}).pst"%J(sid)):break
    await K.wait(1000)
  await K.wait(2500)
  r=json.loads(await G("(()=>{const H=LR;H.site.refresh(H);const rc=iwReach(H);return JSON.stringify({pst:H.R.pst||0,rooms:rc.rooms,miss:rc.miss,bed:H.st.find(s=>s.id==='bed').shut,map:H.st.find(s=>s.id==='map').shut})})()"))
  chk('a plain guest in the Station: the concourse and market wing are public, the private rooms behind the locked door',r['pst']==1 and 'conc' in r['rooms'] and 'market' in r['rooms'] and not any(k in r['rooms'] for k in('office','bed','cc','stair')) and r['bed'] and r['map'],r)
  # ---- the host declares; the guest joins and is made an Officer
  r=json.loads(await Hh("(()=>{dockAction('declare','shield:hull');return JSON.stringify({decl:!!S.player.decl,m:dockErr})})()"));chk('the host declares its faction',r['decl'],r);await K.wait(2500)
  hk=await Hh("pkeyOf(S.player)");e=await K.act('fjoin',hk,2000);r=json.loads(await Hh("JSON.stringify({apps:(S.player.decl.apps||[]).map(a=>a.k)})"))
  chk('the guest applies to join',r['apps']==['clipid1'],{'err':e,'r':r})
  r=json.loads(await Hh("(()=>{dockAction('fapp','clipid1:y');const a=dockErr;const P=%s;return JSON.stringify({a,fmem:P.fmem,rank:(fjMem(S.player).clipid1||{}).rank})})()"%HP));await K.wait(2500)
  chk('the host accepts: a Recruit',r['rank']==1 and bool(r['fmem']),r)
  # the rank reaches the guest with its pilot record: a frame of the host's, which headless can take a second or more over
  for i in range(40):
    if await G("(S.player.frank|0)>=1"):break
    await K.wait(500)
  r=json.loads(await G("(()=>{const R=drRec(S.player);return JSON.stringify({frank:S.player.frank,role:drRole(R,S.player)})})()"))
  chk('a Recruit is still a plain guest here',r['role']=='guest' and r['frank']==1,r)
  r=json.loads(await Hh("(()=>{dockAction('fjrank','clipid1:3');return JSON.stringify({m:dockErr,rank:fjMem(S.player).clipid1.rank,html:allegianceHtml(S.player).includes('data-co=\"fjrank\"')})})()"));await K.wait(3000)
  chk('the founder promotes the guest to Officer (Allegiance roster: Promote)',r['rank']==3 and r['html'],r)
  for i in range(40):
    if await G("(S.player.frank|0)>=3"):break
    await K.wait(500)
  r=json.loads(await G("(()=>{const H=LR;H.site.refresh(H);const R=drRec(S.player),rc=iwReach(H),c=dockCtx();return JSON.stringify({frank:S.player.frank,role:drRole(R,S.player),shut:H.st.filter(s=>s.shut).map(s=>s.id),rooms:rc.rooms,miss:rc.miss,own:!!c.ownBase,bo:!!c.baseOwner,store:c.storageName})})()"))
  chk('the Officer: every station open, the private rooms open, the owner\'s store and screens',r['frank']==3 and r['role']=='officer' and r['shut']==[] and all(k in r['rooms'] for k in('office','bed','cc','conc')) and r['miss']==[] and r['own'] and not r['bo'] and r['store']!='Vault',r)
  r=json.loads(await G("(()=>{const H=LR,s=H.st.find(s=>s.id==='desk');H.x=s.x;H.z=s.z;H.y=s.y;lrUse();const html=document.getElementById('lrMenu').innerHTML;lrPanelKey(1);const p=H.panel;lrPanel(null);return JSON.stringify({desk:html.includes('the owner\\'s'),co:html.includes('data-lr=\"co\"'),p})})()"))
  chk('the company desk: an Officer has the base and its market, not the Company screen (name, brand, colour)',r['desk'] and not r['co'] and r['p']=='desk',r)
  h0=json.loads(await Hh(q));b0=await Hh("JSON.stringify([S.brandOf,S.brands,S.player.co])")
  e1=await K.act('dev','store',2500);e2=await K.act('crewhire',sid+':prospector',2500);e3=await K.act('stabld',sid+':storage',2500);e4=await K.act('mkset',sid+':plate:sell:10',2500);e5=await K.act('baseacc','clipid1:1',3500)
  h1=json.loads(await Hh(q));b1=await Hh("JSON.stringify([S.brandOf,S.brands,S.player.co])")
  chk('the host accepts the Officer\'s orders: a module from the store, a crew from the owner\'s treasury, a building, the market',h1['dev']!=h0['dev'] and (h1['crew']==h0['crew']+1 or 'recruits' in (e2 or '')) and 'storage' in h1['bld'] and 'plate' in h1['sell'] and h1['stock']<h0['stock'],{'before':h0,'after':h1,'errs':[e1,e2,e3,e4]})
  chk('who runs the base and the owner\'s brand stay the owner\'s',b0==b1 and 'owner' in (e5 or ''),{'e5':e5})
  await K.wait(2500);r=json.loads(await G("(()=>{const H=LR;H.site.refresh(H);return JSON.stringify({rooms:Object.keys(H.Pl.rooms),store:!!H.Pl.rooms.store})})()"))
  chk('the guest\'s walk follows the new building',r['store'],r)
  await G("(()=>{const H=LR,R=H.Pl.rooms.cc;H.x=3;H.z=R.z0+3;H.y=R.y;H.yaw=.4;H.pitch=-.1;H.room='cc';return 1})()");await shot(K.C,'s1_officer_guest_in_the_command_centre.png')
  await G("(()=>{const H=LR;H.x=H.Pl.spawn[0];H.z=H.Pl.spawn[1];H.y=0;H.room='hangar';lrFast(false);return 1})()");await shot(K.C,'fast_menu_officer_guest.png',800)
  await G("(()=>{lrPanel(null);const s=LR.st.find(s=>s.id==='ramp');LR.x=s.x;LR.z=s.z;LR.y=0;LR.room='hangar';lrUse();return 1})()");await K.wait(800)
  chk('the boarding steps bring the dock back',await G("!LR&&!$('dock').hidden&&S.player.docked==='station'"))
  await G("(()=>{undock();return 1})()");await K.wait(3000)
  r=json.loads(await Hh("JSON.stringify({d:%s.docked,rp:!!MP.rp.clipid1})"%HP));chk('launching puts the guest back in flight on the host',not r['d'] and r['rp'],r)

run(body)
