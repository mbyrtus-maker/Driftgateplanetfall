# A target stays targeted and locked while you fight it (Matt, 23 Dec 2026: "Targeted a pirate started shooting, got the message he
# wasn't locked and I couldn't get the machine gun lead indicator or more missiles to fire."; src/persist/2066_keeplock.js).
# A pirate the guest has locked breaks off (its role changes to 'flee'), then changes class: the guest keeps the same target, the
# lock and the lead marker, and a missile fired then flies at it. An outlaw under Halcyon's flag gets the lead marker too.
#   python3 tools/tests/persist_keeplock.py $PWD/test/index.html     (faked link; DG_PERSIST=1 for the real galaxy server)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mpkit import run
# one pass of the guest's lock and overlay on the target, held dead ahead: what the pilot has on screen
LOOK="""(()=>{const p=W.player,t=W.tgt&&W.tgt.ref,L=W.lock;let lead=0;const o=leadPoint;
  if(t){faceInstant(p,t.x-p.x,t.y-p.y,t.z-p.z);updateCamera(.016);leadPoint=function(e,T){if(e===p&&T===t)lead++;return o.apply(this,arguments)};try{drawOverlay()}finally{leadPoint=o}hudUpdate()}
  return JSON.stringify({id:t?String(t.id):null,role:t&&t.role,cls:t&&t.cls,side:t&&t.side,valid:!!(W.tgt&&validTgt(W.tgt)),locked:!!L.locked,ref:!!t&&L.ref===t,lead,panel:$('hTgt').textContent.slice(0,160)})})()"""
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  await K.undock();await K.wait(2000)
  async def hold(nid):   # the server holds the ship 700 m off the guest and still, and keeps both alive
    await K.Hh("""(()=>{clearInterval(window._hold);window._hold=setInterval(()=>__dg.ev(`(()=>{const e=MP.rp.clipid1,m=window._kl;if(!e||!m)return;e.hull=e.st.hull;e.shield=e.st.sCap;
      if(m.alive){m.hull=m.st.hull;m.x=window._kx[0];m.y=window._kx[1];m.z=window._kx[2];m.vx=m.vy=m.vz=0;m.cool=9;m.flares=0}})()`),30);return 1})()""")
  async def lockon(nid):
    await K.G(f"(()=>{{S.player.wpn='kinetic';S.player.rack=4;const t=W.ents.find(x=>x.id=={json.dumps(nid)});W.tgt=t?{{kind:'ship',ref:t}}:null;return 1}})()")
    for i in range(40):
      s=await GJ(LOOK)
      if s['locked']:break
      await K.wait(300)
    return s
  SPAWN="""m.x=e.x+700;m.y=e.y;m.z=e.z;window._kx=[m.x,m.y,m.z];window._kl=m;"""
  r=await HJ("""(()=>{const e=MP.rp.clipid1,w=worldOf(e);let m;inW(w,()=>{m=makeNPC('pirate','pirate','interceptor',1,{});"""+SPAWN+"""W.ents.push(m)});return JSON.stringify({nid:m.id})})()""")
  nid=r['nid'];await hold(nid);await K.wait(2500)
  s=await lockon(nid);K.check('the pirate is locked, with the lead marker',s['locked'] and s['lead']>0,s)
  # it breaks off: only its role changes
  await K.Hh("(()=>{window._kl.role='flee';return 1})()")
  lost=0
  for i in range(120):   # the server sends whole rows every 2 s of its own time: watch until the new role has come, then a little longer
    await K.wait(200);s=await GJ(LOOK)
    if not(s['id']==str(nid) and s['valid'] and s['locked'] and s['lead']>0):lost+=1
    if s['role']=='flee' and i>8:break
  K.check('it breaks off: still the target, still locked, lead marker still there',lost==0 and s['role']=='flee',[lost,s])
  # its class changes on the row (a rebuilt ship)
  await K.Hh("(()=>{const m=window._kl;m.cls='striker';return 1})()")
  lost=0
  for i in range(120):   # the server sends whole rows every 2 s of its own time: watch until the new class has come, as above
    await K.wait(200);s=await GJ(LOOK)
    if not(s['id']==str(nid) and s['valid'] and s['locked'] and s['ref']):lost+=1
    if s['cls']=='striker' and i>8:break
  K.check('its hull is redrawn: still the target and locked',lost==0 and s['cls']=='striker',[lost,s])
  await K.Hh("(()=>{S.pilots.clipid1.rack=4;window._fired=0;const o=launchMissile;launchMissile=function(e,t){if(e&&e.rp&&t===window._kl)window._fired++;return o.apply(this,arguments)};return 1})()")
  n=await GJ("(()=>{W.mslCd=0;S.player.rack=4;const n=S.player.rack;fireMissile();return JSON.stringify({n,after:S.player.rack,f:flashMsg&&flashMsg.m})})()")
  hit=False
  for i in range(12):
    await K.wait(150)
    if await K.Hh("window._fired"):hit=True;break
  K.check('another missile fires at it',n['after']<n['n'] and hit,[n,hit])
  await K.Hh("(()=>{const m=window._kl;m.alive=false;return 1})()");await K.wait(1500)
  s=await GJ(LOOK);K.check('destroyed: the target is let go',s['id'] is None,s)
  # an outlaw under a power's flag the guest stands Neutral with: the lead marker and 'hostile' in the panel
  r=await HJ("""(()=>{const P=S.pilots.clipid1,e=MP.rp.clipid1,w=worldOf(e);P.aggro={};P.stand.halcyon=0;P.stand.neutral=0;
    const C=olwNew();C.tr='Duelist';C.marq='halcyon';C.sector=P.sector;C.st='out';let g;inW(w,()=>{g=olwWing(C,false)});const m=g.members[0];window._klC=C;"""+SPAWN+"""return JSON.stringify({nid:m.id,side:m.side})})()""")
  await K.wait(2500);s=await lockon(r['nid'])
  K.check('an outlaw flying Halcyon\'s flag: locked, lead marker, hostile in the panel',s['locked'] and s['lead']>0 and 'hostile' in s['panel'] and s['side']=='halcyon',s)
  near=await GJ("(()=>{W.tgt=null;targetNearest('hostile');return JSON.stringify({id:W.tgt&&String(W.tgt.ref.id),halc:hostile('player','halcyon')})})()")
  K.check('Q takes it as the nearest hostile; Halcyon stays friendly',near['id']==str(r['nid']) and not near['halc'],near)
  c=await GJ(f"(()=>{{hudUpdate();const b=document.querySelector('#contacts [data-cid=\"{r['nid']}\"]');return JSON.stringify({{h:!!b&&b.classList.contains('h'),t:$('contacts').textContent.slice(0,60)}})}})()")
  K.check('Contacts lists it as hostile',c['h'],c)
  g=await HJ("(()=>{const e=MP.rp.clipid1,m=window._kl,w=worldOf(e);return JSON.stringify(inW(w,()=>({o:runAs('clipid1',()=>cvFoe(e,m)),side:runAs('clipid1',()=>hostE('player',{side:'halcyon',type:'ship'}))})))})()")
  K.check('its corvette gunners would fire on the outlaw, not on Halcyon',g['o'] and not g['side'],g)
  # a missile at a ship that isn't hostile: it locks, says so, and the launch turns it hostile; its owner's flag, crews and mates
  await K.Hh("(()=>{const m=window._kl;for(const x of(m.grp?m.grp.members:[m]))x.alive=false;window._klC.st='dead';window._kr=Object.keys(NEIGH).find(k=>!S.stations[k]&&k!==S.pilots.clipid1.sector);return 1})()")
  for kind,mk in (('an independent',"m=makeNPC('patrol','neutral','interceptor',1,{});m.indId=(indAll()[0]||{id:'x'}).id;"),('a Halcyon patrol',"m=makeNPC('patrol','halcyon','interceptor',1,{});"),("another company's crew","S.stations[window._kr]={pid:'otherpid',owner:'player',kind:'depot',crew:[]};m=makeNPC('crew','halcyon','interceptor',1,{});m.side='player';m.crewR=window._kr;")):
    r=await HJ("(()=>{const P=S.pilots.clipid1,e=MP.rp.clipid1,w=worldOf(e);P.aggro={};P.stand.halcyon=0;P.rack=4;let m;inW(w,()=>{"+mk+SPAWN+"W.ents.push(m)});m.ai.frz=1;return JSON.stringify({nid:m.id})})()")
    await K.wait(2500);s=await lockon(r['nid'])
    f=await GJ("(()=>JSON.stringify({foe:hfMineFoe(W.tgt.ref),host:hostile('player',W.tgt.ref.side)}))()")
    K.check(kind+': a missile locks though it is not hostile, with the gun lead',s['locked'] and s['lead']>0 and not f['foe'] and not f['host'],[s,f])
    await K.G("(()=>{W.mslCd=0;S.player.rack=4;fireMissile();return 1})()");await K.wait(2500)
    h=await HJ("(()=>{const P=S.pilots.clipid1;return JSON.stringify({foe:hfFoe(window._kl,'clipid1'),stand:P.stand.halcyon,aggro:hfAggroOf(P)})})()")
    f=await GJ("(()=>{hudUpdate();return JSON.stringify({foe:!!W.tgt&&(hfMineFoe(W.tgt.ref)||hostile('player',W.tgt.ref.side)),panel:$('hTgt').textContent.slice(0,90)})})()")
    K.check(kind+': one missile fired and it is hostile, on the server and on screen',h['foe'] and f['foe'] and 'hostile' in f['panel'] and list(h['aggro'])==(['halcyon'] if 'Halcyon' in kind else []),[h,f])
    await K.Hh("(()=>{window._kl.alive=false;delete S.stations[window._kr];return 1})()")
  # my own crew: no lock on screen, and the server refuses a launch
  r=await HJ("(()=>{const P=S.pilots.clipid1,e=MP.rp.clipid1,w=worldOf(e);P.aggro={};P.rack=4;let m;inW(w,()=>{S.stations[window._kr]={pid:'clipid1',owner:'player',kind:'depot',crew:[]};m=makeNPC('crew','halcyon','interceptor',1,{});m.side='player';m.crewR=window._kr;"+SPAWN+"W.ents.push(m)});m.ai.frz=1;return JSON.stringify({nid:m.id})})()")
  await K.wait(2500);await K.Hh("window._fired=0");g=await GJ(f"(()=>{{const t=W.ents.find(x=>x.id=={json.dumps(r['nid'])});W.tgt=t?{{kind:'ship',ref:t}}:null;const l=!!lockable(W.tgt);netSend({{t:'msl',tg:t&&t.id,k:'m',n:1}});return JSON.stringify({{have:!!t,l}})}})()")
  await K.wait(1500);h=await HJ("(()=>JSON.stringify({foe:hfFoe(window._kl,'clipid1'),fired:window._fired}))()")
  K.check('my own crew: no lock, and the server refuses the launch',g['have'] and not g['l'] and not h['foe'] and h['fired']==0,[g,h])
  await K.Hh("(()=>{delete S.stations[window._kr];return 1})()")
  await K.Hh("(()=>{clearInterval(window._hold);window._kl.alive=false;window._klC.st='dead';S.ledger0=ledger();return 1})()")
run(body,gcls='interceptor',gfac='varkesh',gport='ew')
