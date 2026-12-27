# One company, one colour and one symbol on every screen (2108_onecolour.js, 1316_copal.js; Matt, 26 Dec 2026: "Why do you still
# render my company color as crimson... do not default to the crimson anywhere in the code" / "And symbol"). Two guests on the real
# galaxy server: Clie sets a company up (Cobalt, symbol 4, a Halcyon hull, no declared faction), Clue has no company. The server
# then makes the company's crew ship, Station and an unowned "you" effect fire, jump and explode, and both screens are read.
#   python3 tools/tests/persist_onecolour.py     (build the test copy first; DG_OUT=<folder> keeps screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT');COB='#4775e1';CRI='#e14766';GOLD='#f0b24a'
PROF="""(()=>{const el=$('company');el.hidden=false;coTab='profile';renderCompany();const b=$('coBody'),on=k=>[...b.querySelectorAll('[data-arg^="'+k+':"]')].filter(x=>x.getAttribute('aria-pressed')==='true').map(x=>x.dataset.arg);
  return JSON.stringify({hue:on('hue'),logo:on('logo'),n:b.querySelectorAll('[data-arg^="hue:"]').length})})()"""
HOOK="""(()=>{window.__fx=[];for(const n of['w','b']){}const f0=fxWarp,b0=fxBoom;fxWarp=function(p,c){__fx.push('warp '+c);return f0.apply(this,arguments)};fxBoom=function(p,r,c){__fx.push('boom '+c);return b0.apply(this,arguments)};
  const a0=applySnap;applySnap=function(m){for(const v of m.ev||[]){if(v[0]==='s')__fx.push('shot '+v[9]);if(v[0]==='b')__fx.push('beam '+v[5])}for(const q of m.m||[])__fx.push('missile '+q[10]);return a0.apply(this,arguments)};return 1})()"""
async def body(K):
  G,chk=K.G,K.check
  async def G2(js):return await K.C2.evaluate("c=>__dg.ev(c)",js)
  async def HJ(js):return json.loads(await K.Hh(js))
  # ---- setting a company up: nothing is picked for you
  chk('with no company you are plain gold, on the server too',[await G("(()=>{coSync();return PLAYER_COL})()"),await K.Hh("coCol('nobody')"),await K.Hh("PLAYER_COL")]==[GOLD]*3)
  p=json.loads(await G(PROF));chk('the company form starts with no colour and no symbol picked',p['n']==7 and not p['hue'] and not p['logo'],p)
  await K.Hh("(()=>{runAs('clipid1',()=>devLedger(()=>{S.player.credits+=300000}));return 1})()")
  async def save():
    await G("(()=>{coClick('cosave');return 1})()")
    for i in range(30):
      await K.wait(300);e=await G("coErr")
      if e and e!='Working…':return e
  e=await save();chk('Save asks for a colour',e=='Pick one of the colour tiles.',e)
  await G("(()=>{coClick('cof','hue:222');return 1})()");e=await save();chk('then for a symbol',e=='Pick a logo.',e)
  await G("(()=>{coClick('cof','logo:4');return 1})()");e=await save()
  r=await HJ("(()=>{const P=S.pilots.clipid1;return JSON.stringify([S.brands[S.brandOf.clipid1].col,P.co.logo,coFunded(P)])})()")
  chk('the company is saved with what was picked',r==[COB,4,True],[e,r])
  await G("(()=>{$('company').hidden=true;return 1})()")
  # ---- its Station, one jump out, with both pilots there
  sid=await K.Hh("""(()=>{const sid=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]).sort((a,b)=>HOP[S.pilots.clipid1.sector][a]-HOP[S.pilots.clipid1.sector][b])[0];
    devLedger(()=>{const R=makeStation(sid,'player','depot',stationSite(sid),{});R.pid='clipid1';R.pst=1;R.bld=[];R.name='Clie Station'});return sid})()""")
  other=json.loads(await G2("(()=>{const s=%s;return JSON.stringify([ocSys(s,'player'),mpHtml(s).includes('%s'),mpHtml(s).includes('%s'),ocIn(s,null,()=>sideCol('player')),PLAYER_COL])})()"%(json.dumps(sid),COB,CRI))) if await wait(K,G2,"!!S.stations['%s']"%sid) else None
  chk("from another system, the map shows the Station's system in its company's colour to a pilot with none",other==[COB,True,False,COB,GOLD],other)
  await K.undock();chk('Clie flew to '+sid,await K.goto(sid))
  await G2("(()=>{dockTab='home';undock();return 1})()");await K.wait(2500)
  for i in range(12):
    if await G2("S.player.sector")==sid:break
    await G2("(()=>{const s=%s;const n=NEIGH[S.player.sector].slice().sort((a,b)=>HOP[a][s]-HOP[b][s])[0];doJump(n);return 1})()"%json.dumps(sid));await K.wait(3500)
  chk('Clue is there too',await G2("S.player.sector")==sid);await K.wait(2500)
  for g in (G,G2):await g(HOOK)
  await K.wait(500)
  r=await HJ("""(()=>{const w=WORLDS[%s];return inW(w,()=>devLedger(()=>{const mk=(x)=>{const e=makeNPC('patrol','halcyon','interceptor',1,{},null);e.side='player';e.scOwn='clipid1';e.x=1500+x;e.y=300;e.z=0;e.vx=e.vy=e.vz=0;W.ents.push(e);return e},e=mk(0),t=mk(400);
    fxWarp(e,PLAYER_COL);fxWarp(e,sideCol(e.side));e.cool=0;e.energy=99;fire(e);W.beams.push({src:e,x:t.x,y:t.y,z:t.z,ttl:.11,col:sideCol(e.side)});launchMissile(e,t,1);
    const rp=MP.rp.clipid1;if(rp)launchMissile(rp,t,1);turretShot(W.stationEnt,t,900,0,'player',60);fxBoom(W.stationEnt,20,sideCol(W.stationEnt.fac));fxBoom({x:0,y:900,z:0},20,sideCol('player'));
    fxWarp({x:0,y:950,z:0},NEUTRAL.col);fxWarp({x:0,y:950,z:0},sideCol('varkesh'));const id=e.id;window.__ids=[e,t];window.__r=JSON.stringify({id,rp:!!rp})})),window.__r})()"""%json.dumps(sid))
  await K.wait(2500);print(r)
  for g,n in ((G,'the owner'),(G2,'a pilot with no company')):
    L=json.loads(await g("JSON.stringify([...new Set(__fx)])"));print(n,L)
    chk(f"{n} sees no Crimson",not [x for x in L if CRI in x],L)
    chk(f"{n} sees the company's shots, laser, missiles, jump flashes and explosions in Cobalt",all(k+' '+COB in L for k in ('shot','beam','missile','warp','boom')) and not [x for x in L if GOLD in x],L)
    chk(f"{n}: an independent's and a power's own effects keep their colours",'warp #e8c878' in L and any(x.startswith('warp ') and x not in ('warp '+COB,'warp #e8c878') for x in L),L)
    m=json.loads(await g("(()=>{const e=W.ents.find(x=>x.id===%s);return JSON.stringify({sc:e&&scCol(e),st:sideCol('player'),logo:bmLogoOf(W.stationEnt.rec),sys:ocSys(W.sid,'player')})})()"%json.dumps(r['id'])))
    chk(f"{n}: the crew's marker, the Station and its symbol are the company's",m=={'sc':COB,'st':COB,'logo':4,'sys':COB},m)
  # the online list
  h=await G2("(()=>{netHud();return $('netChip').innerHTML})()");chk("the online list shows the owner in the company's colour",(COB in h) and CRI not in h,h[:400])
  # the board inside the base: the picked symbol; blank, not a crown, when none was picked
  b=json.loads(await G2("""(()=>{const R=W.stationEnt.rec,d=lg=>{const c=document.createElement('canvas');c.width=640;c.height=260;const P=S.pilots.clipid1,l0=P.co.logo;P.co.logo=lg;try{const x=c.getContext('2d'),P0=window.Path2D,seen=[];window.Path2D=function(q){seen.push(CO_LOGO.findIndex(L=>L.d===q));return new P0(q)};try{drLogoScreen(x,640,260,R,'sans-serif')}finally{window.Path2D=P0}return[seen,bmLogoOf(R)]}finally{P.co.logo=l0}};return JSON.stringify([d(4),d(null)])})()"""))
  chk('the board shows the picked symbol, and a blank board (never the crown) when there is none',b==[[[4],4],[[],-1]],b)
  if OUT:
    for pg,n in ((K.C,'owner'),(K.C2,'visitor')):await pg.screenshot(path=os.path.join(OUT,n+'.png'))
  await K.Hh("(()=>{devLedger(()=>{for(const w of Object.values(WORLDS))for(const e of window.__ids||[]){const i=w.ents.indexOf(e);if(i>=0)w.ents.splice(i,1)}});return 1})()")
async def wait(K,g,js,n=40):
  for i in range(n):
    if await g(js):return True
    await K.wait(500)
  return False
pkit_run(body,gport='mw',gfac='halcyon',two={'port':'mw'})
