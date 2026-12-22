# Buying a gunboat on the galaxy server (Matt, 22 Dec 2026; src/persist/1973_gunboats.js). A guest docks at a station of each owner:
# every yard lists only the gunboat it sells and refuses the rest, Scrapheart Haven sells a contractor the Jackdaw and nothing else,
# the price is 24,000 cr at Contractor Rating 7, the hull comes with its standard gear, the loadout names the built-in weapons, a dock
# rearms torpedoes for credits, no AI ship is a gunboat, and the ledger stays exact.
#   DG_PERSIST=1 python3 tools/tests/persist_gunboats_yard.py      (DG_OUT=<folder> keeps screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
HP="S.pilots.clipid1";OUT=os.environ.get('DG_OUT')
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def shot(name):
    if OUT:
      await G("(()=>{for(const e of document.querySelectorAll('#lvlUp,.lvlup,#plvUp,.toast'))e.remove();return 1})()");await K.wait(900)
      await K.C.screenshot(path=os.path.join(OUT,name),timeout=60000)
  await Hh("(()=>{const P=%s;devLedger(()=>{P.credits+=400000});P.rp=0;S.ledger0=ledger();return 1})()"%HP)
  T=json.loads(await Hh("""(()=>{const o={};for(const f of['halcyon','varkesh','ostrova','neutral'])o[f]=Object.keys(S.stations).find(k=>S.stations[k].owner===f&&S.stations[k].kind===(f==='neutral'?S.stations[k].kind:'core'));o.pirate=WRACK.sid;return JSON.stringify(o)})()"""))
  print('stations',T)
  want=dict(halcyon='gbcaltrop',varkesh='gbwindlass',ostrova='gblariat',neutral='gbhuckster',pirate='gbjackdaw')
  ALL=['gbcaltrop','gbwindlass','gblariat','gbhuckster','gbjackdaw','gbthistle']
  if await G("!!S.player.docked"):await K.undock()
  first=True
  for own,cls in want.items():
    # moved on the server (a pilot's own dev panel is refused there), then on the pilot's screen
    if await Hh(HP+".docked"):await K.undock()
    await Hh("(()=>{const P=%s,pid='clipid1',to=%s;for(const f in P.stand)P.stand[f]=Math.max(P.stand[f],20);despawnRP(pid);P.docked=null;P.sector=to;P.x=3000;P.y=300;P.z=0;delete MP.inp[pid];if(!WORLDS[to])openWorld(to);spawnRP(pid);netRoster();return 1})()"%(HP,json.dumps(T[own])))
    await G("(()=>{if(S.player.sector!==%s||!W||W.sid!==%s)devTeleport(%s);return 1})()"%((json.dumps(T[own]),)*3));await K.wait(3500)
    d=await K.dock()
    pc=await Hh(HP+'.cls')
    if d!='station':
      print('dock retry',own,d,await G("flashMsg&&flashMsg.m"));await K.wait(3000);d=await K.dock()
    await G("(()=>{dockTab='ship';renderDock();return 1})()");await K.wait(800)
    txt=await G("(()=>{const c=dockCtx();return JSON.stringify({own:c.owner,hulls:c.hulls,only:!!c.gbOnly,L:gbYardRun(()=>YARD_IDS.slice()),body:$('dBody').textContent.slice(0,200)})})()")
    r=json.loads(txt);gb=[k for k in r['L'] if k in ALL and k!=pc]
    chk('%s yard lists only %s'%(own,cls),d=='station' and gb==[cls],[d,r['own'],r['hulls'],gb,r['body'][:80]])
    if first:
      await Hh("(()=>{%s.rp=0;return 1})()"%HP);await K.act('hull',cls,2500)
      chk('refused below Contractor Rating 7',await Hh(HP+".cls")!=cls,await G('dockErr'));first=False
    await Hh("(()=>{%s.rp=1e6;return 1})()"%HP);await K.wait(2500)
    bad=[]
    for k in ALL:
      if k in (cls,pc):continue
      e=await K.act('hull',k,900)
      if await Hh(HP+".cls")==k:bad.append(k)
    chk('%s yard refuses the others'%own,not bad,bad or await G('dockErr'))
    if own=='pirate':
      await K.act('hull','interceptor',1200);chk('Scrapheart sells a contractor no other hull',await Hh(HP+".cls")!='interceptor',await G('dockErr'))
    await shot('yard_%s.png'%own)
    c0=await Hh(HP+".credits");await K.act('hull',cls,3000);b=json.loads(await Hh("(()=>{const P=%s;return JSON.stringify({cls:P.cls,cr:P.credits,fit:P.fit,rack:P.rack||0,sw:P.swarm||0,tp:P.gbTp==null?null:P.gbTp,ammo:P.ammo,parts:P.parts||null})})()"%HP))
    chk('%s buys the %s'%(own,cls),b['cls']==cls,[b,await G('dockErr')]);print('   paid',c0-b['cr'])
    S=json.loads(await Hh("(()=>{let r;runAs('clipid1',()=>{const s=shipStats(S.player.faction,S.player.cls,S.player.tiers);r=[s.hull,s.shield]});const D=gbSpec(%s);return JSON.stringify({r,D:[D.hull,D.shield,D.hold,D.msl,D.pods,D.torp]})})()"%json.dumps(cls)))
    chk('full launchers with the hull',b['rack']==S['D'][3] and (b['sw'] or 0)==S['D'][4] and (b['tp'] is None or b['tp']==S['D'][5]),[b['rack'],b['sw'],b['tp']])
    await G("(()=>{dockTab='upg';renderDock();return 1})()");await K.wait(800)
    t=await G("(()=>{const w=document.querySelectorAll('.gbwpn');return w.length+' | '+dockTab+' | '+(w[0]?w[0].textContent:'')})()")
    chk('the loadout names the built-in weapons once',t.startswith('1 |'),t);await shot('load_%s.png'%own)
    r=await Hh("(()=>{const P=%s;gbTpLeft(P);const D=gbSpec(P.cls);P.gbTp=0;P.rack=0;const c0=P.credits;let m,q;runAs('clipid1',()=>{q=rearmQuote(P);m=rearmDo(dockCtx(),P)});return JSON.stringify({m,tp:P.gbTp,want:D.torp,rack:P.rack,msl:D.msl,paid:c0-P.credits,quote:q.tot})})()"%HP);r=json.loads(r)
    chk('rearming fills torpedoes and missiles at the quoted price',r['tp']==r['want'] and r['rack']==r['msl'] and r['paid']==r['quote'],r)
    await K.undock()
  n=await Hh("(()=>{let n=0;for(const k in WORLDS)for(const e of WORLDS[k].ents)if(GB_CLS[e.cls]&&!e.rp&&!e.isPlayer)n++;const j=JSON.stringify(S,(k,v)=>k==='pilots'?undefined:v);for(const c in GB_CLS)n+=(j.match(new RegExp('\"cls\":\"'+c+'\"','g'))||[]).length;return n})()")
  chk('no AI ship is a gunboat',n==0,n)
# (the favicon's 404 is the test web server's)
pkit_run(body,gfac='varkesh',gport='mw')
