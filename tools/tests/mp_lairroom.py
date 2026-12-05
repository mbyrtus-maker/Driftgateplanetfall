# usage: python3 tools/tests/mp_lairroom.py $PWD/index.html  (needs Playwright with Chromium; DG_OUT=<folder> keeps screenshots)
# Guests and the Lair's interior (user, 4 Dec 2026).
# 1. A guest visits the HOST's Lair: the host has a level 2 Lair with goods in its stash and a ship in its berth; the guest sees
#    it, slips in with the game's own docking (lairNear, lairEnter), the host accepts and repairs it; the visitor's dock has no
#    stash, workshop or shipyard and offers the walk; the owner's dock actions (stash moves, upgrade, berth swap, depot) are
#    refused by the host, rearming is not; on the deck the guest sees its own ship only (no berthed ship) and the owner's
#    stations are shut; lying on the bed tells the host, which cools the guest's heat faster (the clock does not run fast);
#    the boarding steps bring the dock back; launching puts the guest in flight on the host.
# 2. The guest's OWN Lair (built at the same rock: it stands clear of the host's): walked with every station open; the
#    scrub-tags bench stashes stolen goods on the host.
# 3. The host's Lair goes while the guest is docked in it: the guest is put back in space.
# Ledger exact throughout.
import json,os
from mpkit import run,HP
J=json.dumps
OUT=os.environ.get('DG_OUT')

async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def shot(name):
    if OUT:
      await K.wait(1500)
      try:await K.C.screenshot(path=os.path.join(OUT,name),timeout=90000)
      except Exception as e:print('  (no screenshot: %s)'%str(e)[:80],flush=True)
  # headless Chromium with a captured cursor (pointer lock) crawls and eats memory until the page is killed: the walk is tested
  # without capturing it (the room asks for it through htLock)
  await G("(()=>{htLock=function(){};return 1})()")
  sec=await G("S.player.sector")
  sid=await Hh("""(()=>{const L=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]&&!DEF[id].home&&S.sectors[id].ast.some(a=>oreTotal(a)>=LAIR_B.rockMin+20&&!a.rift&&!a.comet));
    return L.sort((a,b)=>HOP[%s][a]-HOP[%s][b])[0]})()"""%(J(sec),J(sec)))
  # ================= the host's Lair, built there by the game's own lairMake (level 2, a stash, a berthed ship)
  lid=await Hh("""(()=>{const P=S.player,sid=%s;if(!WORLDS[sid])openWorld(sid);const a=S.sectors[sid].ast.filter(r=>oreTotal(r)>=LAIR_B.rockMin+20&&!r.rift&&!r.comet)[0];
    devLedger(()=>{inv.add(P.cargo,'frame',1);inv.add(P.cargo,'plate',6)});inW(WORLDS[sid],()=>lairMake(P,a));const L=(S.lairs||[]).find(x=>x.sid===sid&&x.pid===pkeyOf(P));if(!L)return 0;
    devLedger(()=>{L.build=0;L.lvl=2;inv.add(L.stash,'fe',10);L.berth=Object.assign(shipRec(P),{cls:'heavy',bay:{},hullInv:{}})});return L.id})()"""%J(sid))
  chk('the host has a Lair in %s'%sid,bool(lid),lid)
  r=json.loads(await Hh("(()=>{const L=S.lairs.find(x=>x.id===%d),o=lairOut(),s=S.sectors[L.sid];let ahead=0;for(const r of s.ast){const dx=r.x-L.x,dy=r.y-L.y,dz=r.z-L.z,t=dx*o.x+dy*o.y+dz*o.z,lat=Math.sqrt(Math.max(0,dx*dx+dy*dy+dz*dz-t*t));if(t>0&&t<600&&lat<astR(r)+60)ahead++}return JSON.stringify({out:L.out,ahead})})()"%lid))
  chk('its bay mouth faces open space (no rock within 600 m ahead)',r['out']==1 and r['ahead']==0,r)
  await K.undock()
  chk('the guest flew to %s'%sid,await K.goto(sid),await G("S.player.sector"))
  for i in range(40):
    if await G("(()=>{const L=(S.lairs||[]).find(x=>x.id===%d);return !!L&&!(L.build>S.T)})()"%lid):break
    await K.wait(500)
  await Hh("(()=>{const P=%s;P.hull=Math.max(1,(P.hull||100)*.5);const e=MP.rp.clipid1;if(e)e.hull=Math.max(1,e.hull*.5);return 1})()"%HP)
  await G("(()=>{const L=S.lairs.find(x=>x.id===%d),p=W.player;p.x=L.x+140;p.y=L.y+30;p.z=L.z+60;p.vx=p.vy=p.vz=0;return 1})()"%lid);await K.wait(2500)
  near=await G("(()=>{const L=lairNear();return L?JSON.stringify({id:L.id,mine:L.pid===(curPid()||'me')}):'none'})()")
  chk('the guest can dock at the host\'s Lair (lairNear)',near!='none' and json.loads(near)['id']==lid and not json.loads(near)['mine'],near)
  await shot('guest_approaches_the_hosts_lair.png')
  await G("(()=>{lairEnter(lairNear());return 1})()")
  for i in range(120):
    await K.wait(500)
    if await G("S.player.docked")=='lair':break
  if await G("S.player.docked")!='lair':
    print('  (the slide did not finish at this frame rate: docking directly)',flush=True);await G("(()=>{W.lairIn=null;lairDock(S.lairs.find(x=>x.id===%d));return 1})()"%lid)
  for i in range(20):
    await K.wait(500)
    if await Hh("%s.docked"%HP)=='lair':break
  r=json.loads(await Hh("(()=>{const P=%s,st=shipStats(P.faction,P.cls,P.tiers,P.tune);return JSON.stringify({d:P.docked,lair:P.lairId,rp:!!MP.rp.clipid1,full:P.hull>=st.hull-1})})()"%HP))
  chk('the host accepts the guest at its Lair and repairs it',r['d']=='lair' and r['lair']==lid and not r['rp'] and r['full'],r)
  await K.wait(1500)
  r=json.loads(await G("(()=>{dockTab='home';renderDock();const c=dockCtx();return JSON.stringify({docked:S.player.docked,title:$('dTitle').textContent,sub:c.sub,vis:!!c.visitor,tabs:[...document.querySelectorAll('#dTabs [data-arg]')].map(b=>b.dataset.arg),walk:$('dock').innerHTML.includes('data-act=\"lairwalk\"'),stashShown:Object.keys(c.storage).length})})()"))
  chk('the visitor\'s dock: the host\'s Lair by name, no stash, workshop or shipyard, the walk offered',r['docked']=='lair' and r['vis'] and 'Hosty' in r['title'] and r['walk'] and r['stashShown']==0 and not any(t in r['tabs'] for t in('storage','fab','ship')),r)
  await shot('guest_visitor_dock_at_the_hosts_lair.png')
  # the owner's actions are refused
  q="(()=>{const P=%s,L=S.lairs.find(x=>x.id===%d);return JSON.stringify({fe:L&&L.stash.fe||0,lvl:L&&L.lvl,berth:L&&L.berth&&L.berth.cls,cls:P.cls,hold:invMass(P.cargo),lairs:(S.lairs||[]).length,depot:!!S.stations[%s]})})()"%(HP,lid,J(sid))
  h0=await Hh(q);errs={}
  for a,arg in(('mv','fe:out:all'),('mvall','out'),('stashall',''),('lairup',lid),('lbswap',lid),('depotup',''),('fit','w:0:')):
    errs[a]=await K.act(a,arg,1500)
  h1=await Hh(q)
  chk('the owner\'s dock actions are refused for a visitor (stash, upgrade, berth, depot, fit)',h0==h1 and all('owner' in (e or '') for e in errs.values()),{'before':h0,'after':h1,'errs':errs})
  e=await K.act('rearm','',1500);chk('a visitor can rearm',e is not None and 'owner' not in (e or ''),e)
  # ---- on the deck
  m=await G("(()=>{try{return lrEnter()||'in'}catch(e){return 'err '+e}})()");await K.wait(2500)
  r=json.loads(await G("JSON.stringify({in:!!LR,own:!!LR&&lrOwner(LR.L),me:!!LR&&!!LR.me,bs:!!LR&&!!LR.bs,lv:LR&&LR.lv,shut:LR?LR.st.filter(s=>s.shut).map(s=>s.id):null,dock:!$('dock').hidden})"))
  chk('the guest walks the host\'s Lair: its own ship, no berthed ship, the owner\'s stations shut',m=='in' and r['in'] and not r['own'] and r['me'] and not r['bs'] and r['lv']==2 and sorted(r['shut'])==['berth','cargo','scrub','shop','up'] and not r['dock'],r)
  await G("(()=>{LR.x=0;LR.z=-9;LR.yaw=Math.PI;LR.pitch=.12;return 1})()");await shot('guest_in_the_hosts_lair_only_its_own_ship.png')
  await G("(()=>{LR.x=LR.Pl.ship.x-10;LR.z=-LR.Pl.D+16;LR.yaw=.3;LR.pitch=.12;return 1})()");await shot('guest_in_the_hosts_lair_view_out.png')
  r=json.loads(await G("(()=>{const o=[];for(const id of['cargo','scrub','berth','shop','up']){const s=LR.st.find(s=>s.id===id);LR.x=s.x;LR.z=s.z;LR.y=s.y;lrUse();o.push(LR.panel)}lrPanelAct('lairup');lrPanelAct('swap');lrPanelAct('scruball');return JSON.stringify({panels:o,dock:!$('dock').hidden})})()"));await K.wait(1500)
  chk('E at the owner\'s stations opens nothing',r['panels']==[None]*5 and not r['dock'] and await Hh(q)==h0,r)
  chk('the host still has the guest docked',await Hh("%s.docked"%HP)=='lair')
  # the bed
  await Hh("(()=>{const P=%s;P.heat=P.heat||{};P.heat.halcyon=80;return 1})()"%HP);t0=await G("S.T")
  await G("(()=>{const s=LR.st.find(s=>s.id==='bed');LR.x=s.x;LR.z=s.z;LR.y=s.y;lrUse();return 1})()");await K.wait(1500)
  qh='JSON.stringify({rest:%s.lrRest,heat:(%s.heat||{}).halcyon||0,T:S.T,c:SM.cool})'%(HP,HP)
  a=json.loads(await Hh(qh));await K.wait(5000);b=json.loads(await Hh(qh))
  chk('lying down tells the host',await G("lrResting()") and b['rest']==1,b)
  rate=(a['heat']-b['heat'])/max(1e-6,b['T']-a['T'])
  chk('the host cools the resting guest\'s heat about 5 times as fast (Lair 3, bed +2)',rate>4.4*b['c'],{'rate':rate,'normal':b['c']})
  t1=await G("S.T");chk('the galaxy\'s clock does not run fast in multiplayer',t1-t0<12,{'dt':t1-t0})
  await G("(()=>{lrStand();return 1})()");await K.wait(1500);chk('getting up tells the host',await Hh("!%s.lrRest"%HP))
  await G("(()=>{const s=LR.st.find(s=>s.id==='ramp');LR.x=s.x;LR.z=s.z;LR.y=0;lrUse();return 1})()");await K.wait(800)
  chk('the boarding steps bring the dock back',await G("!LR&&!$('dock').hidden&&S.player.docked==='lair'"))
  await G("(()=>{undock();return 1})()");await K.wait(3000)
  r=json.loads(await Hh("JSON.stringify({d:%s.docked,rp:!!MP.rp.clipid1})"%HP));chk('launching puts the guest back in flight on the host',not r['d'] and r['rp'],r)
  await K.ledger('after the visit')
  # ================= the guest's own Lair, at the same rock
  await Hh("(()=>{const P=%s;P.rp=5000;devLedger(()=>{inv.add(P.cargo,'frame',1);inv.add(P.cargo,'plate',6)});return 1})()"%HP)
  await G("""(()=>{const a=S.sectors[S.player.sector].ast.filter(r=>oreTotal(r)>=LAIR_B.rockMin+20&&!r.rift&&!r.comet)[0],p=W.player;p.x=a.x+astR(a)+150;p.y=a.y;p.z=a.z;p.vx=p.vy=p.vz=0;return 1})()""");await K.wait(2500)
  await G("lairBuildB()")
  for i in range(20):
    await K.wait(500)
    if await Hh("lairsOf(%s).length>0"%HP):break
  mine=await Hh("(()=>{const L=lairsOf(%s)[0];if(!L)return 0;L.build=Math.min(L.build,S.T);return L.id})()"%HP)
  d=await Hh("(()=>{const A=S.lairs.find(x=>x.id===%d),B=S.lairs.find(x=>x.id===%d);return A&&B?Math.round(d3(A,B)):-1})()"%(lid,mine or 0))
  chk('the guest\'s own Lair is built, clear of the host\'s',bool(mine) and d>=280,{'id':mine,'apart':d})
  for i in range(40):
    if await G("(()=>{const L=(S.lairs||[]).find(x=>x.id===%d);return !!L&&!(L.build>S.T)})()"%(mine or 0)):break
    await K.wait(1000)
  await K.wait(1500);await G("(()=>{const L=S.lairs.find(x=>x.id===%d);lairDock(L);return 1})()"%(mine or 0))
  for i in range(20):
    await K.wait(500)
    if await Hh("%s.docked"%HP)=='lair':break
  m=await G("(()=>{try{return lrEnter()||'in'}catch(e){return 'err '+e}})()");await K.wait(2000)
  r=json.loads(await G("JSON.stringify({in:!!LR,own:!!LR&&lrOwner(LR.L),shut:LR?LR.st.filter(s=>s.shut).map(s=>s.id):null,vis:!!dockCtx().visitor})"))
  chk('the guest walks its own Lair with every station open',m=='in' and r['in'] and r['own'] and r['shut']==[] and not r['vis'],r)
  await Hh("(()=>{const P=%s;devLedger(()=>{inv.add(P.cargo,'ir',6)});stolAdd(P,'ir','halcyon',6);sendPR(MP.cl[Object.keys(MP.cl)[0]],false,true);return 1})()"%HP)
  for i in range(30):
    await K.wait(500)
    if await G("JSON.stringify(lrStolen(S.player))")!='[]':break
  await G("(()=>{const s=LR.st.find(s=>s.id==='scrub');LR.x=s.x;LR.z=s.z;lrUse();lrPanelAct('scruball');return LR.panel})()")
  for i in range(20):
    await K.wait(500)
    if await Hh("(lairsOf(%s)[0].stash.ir||0)===6"%HP):break
  r=json.loads(await Hh("(()=>{const P=%s,L=lairsOf(P)[0];return JSON.stringify({stash:L.stash.ir||0,hold:P.cargo.ir||0,lt:(L.lt||[]).map(b=>b.k+':'+b.n)})})()"%HP))
  chk('the bench stashes the stolen goods on the host',r['stash']==6 and r['hold']==0 and r['lt']==['ir:6'],r)
  await G("(()=>{lrLeave(true);undock();return 1})()");await K.wait(3000)
  chk('launching from its own Lair',await Hh("!%s.docked&&!!MP.rp.clipid1"%HP) and await G("!LR"))
  # ================= the host's Lair goes with the guest docked in it
  await G("(()=>{const L=S.lairs.find(x=>x.id===%d),p=W.player;p.x=L.x+100;p.y=L.y;p.z=L.z;p.vx=p.vy=p.vz=0;return 1})()"%lid);await K.wait(2500)
  await G("(()=>{lairDock(S.lairs.find(x=>x.id===%d));return 1})()"%lid)
  for i in range(20):
    await K.wait(500)
    if await Hh("%s.docked"%HP)=='lair':break
  chk('docked at the host\'s Lair again',await Hh("%s.docked==='lair'&&%s.lairId===%d"%(HP,HP,lid)))
  await Hh("(()=>{devLedger(()=>{S.lairs=S.lairs.filter(x=>x.id!==%d)});return 1})()"%lid)
  for i in range(30):
    await K.wait(500)
    if not await Hh("%s.docked"%HP):break
  await K.wait(2500)
  r=json.loads(await Hh("JSON.stringify({d:%s.docked,rp:!!MP.rp.clipid1})"%HP));g=await G("JSON.stringify({d:S.player.docked,dock:!$('dock').hidden})")
  chk('when the Lair goes the visitor is put back in space',not r['d'] and r['rp'] and not json.loads(g)['d'],{'host':r,'guest':g})

run(body)
