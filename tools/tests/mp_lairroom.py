# usage: python3 tools/tests/mp_lairroom.py $PWD/index.html  (needs Playwright with Chromium)
# A guest walks its Lair (user, 4 Dec 2026): the guest builds a Lair, docks (the host accepts it), the Overview offers "Walk the
# Lair", the guest steps onto the deck with its own ship in the bay; the scrub-tags bench moves stolen goods into the stash on
# the host; the cargo area opens the dock's stash tab; lying on the bed tells the host, which cools the guest's heat faster
# (the galaxy's clock does not run fast in multiplayer); the boarding steps bring the dock back; launching ends the walk and
# puts the guest back in flight on the host; ledger exact.
import json
from mpkit import run,HP
J=json.dumps

async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  sec=await G("S.player.sector")
  sid=await Hh("""(()=>{const L=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]&&!DEF[id].home&&S.sectors[id].ast.some(a=>oreTotal(a)>=LAIR_B.rockMin+20&&!a.rift&&!a.comet));
    return L.sort((a,b)=>HOP[%s][a]-HOP[%s][b])[0]})()"""%(J(sec),J(sec)))
  await Hh("(()=>{const P=%s;P.rp=5000;devLedger(()=>{inv.add(P.cargo,'frame',1);inv.add(P.cargo,'plate',6)});return 1})()"%HP)
  await K.undock()
  chk('flew to %s'%sid,await K.goto(sid),await G("S.player.sector"))
  await G("""(()=>{const a=S.sectors[S.player.sector].ast.filter(r=>oreTotal(r)>=LAIR_B.rockMin+20&&!r.rift&&!r.comet)[0],p=W.player;p.x=a.x+astR(a)+150;p.y=a.y;p.z=a.z;p.vx=p.vy=p.vz=0;return 1})()""");await K.wait(2000)
  await G("lairBuildB()")
  for i in range(20):
    await K.wait(500)
    if await Hh("lairsOf(%s).length>0"%HP):break
  lid=await Hh("(()=>{const L=lairsOf(%s)[0];if(!L)return 0;L.build=Math.min(L.build,S.T);return L.id})()"%HP)
  chk('the guest\'s Lair is built (host)',bool(lid),lid)
  for i in range(40):
    if await G("(()=>{const L=(S.lairs||[]).find(x=>x.id===%d);return !!L&&!(L.build>S.T)})()"%lid):break
    await K.wait(1000)
  await K.wait(2500)
  await G("(()=>{const L=S.lairs.find(x=>x.id===%d);lairDock(L);return 1})()"%lid)
  for i in range(16):
    await K.wait(500)
    if await Hh("%s.docked"%HP)=='lair':break
  chk('docked at the Lair (host)',await Hh("%s.docked"%HP)=='lair')
  h=await G("(()=>{dockTab='home';renderDock();return document.getElementById('dock').innerHTML.includes('data-act=\"lairwalk\"')})()")
  chk('the guest\'s Lair dock offers the walk',h,h)
  m=await G("(()=>{try{return lrEnter()||'in'}catch(e){return 'err '+e}})()");await K.wait(2500)
  r=json.loads(await G("JSON.stringify({in:!!LR,own:!!LR&&lrOwner(LR.L),me:!!LR&&!!LR.me,cls:S.player.cls,shut:LR?LR.st.filter(s=>s.shut).map(s=>s.id):null,dock:!$('dock').hidden})"))
  chk('the guest is on the deck, its own ship in the bay, its own stations open',m=='in' and r['in'] and r['own'] and r['me'] and r['shut']==[] and not r['dock'],r)
  chk('the host still has the guest docked',await Hh("%s.docked"%HP)=='lair')
  # the scrub-tags bench: stolen goods into the stash, on the host
  await Hh("(()=>{const P=%s;devLedger(()=>{inv.add(P.cargo,'ir',6)});stolAdd(P,'ir','halcyon',6);sendPR(MP.cl[Object.keys(MP.cl)[0]],false,true);return 1})()"%HP)
  for i in range(30):
    await K.wait(500)
    st=await G("JSON.stringify(lrStolen(S.player))")
    if st!='[]':break
  print('  stolen on the guest:',st,flush=True)
  await G("(()=>{const s=LR.st.find(s=>s.id==='scrub');LR.x=s.x;LR.z=s.z;lrUse();return LR.panel})()");await K.wait(500)
  await G("(()=>{lrPanelAct('scruball');return 1})()")
  for i in range(20):
    await K.wait(500)
    if await Hh("(lairsOf(%s)[0].stash.ir||0)===6"%HP):break
  r=json.loads(await Hh("(()=>{const P=%s,L=lairsOf(P)[0];return JSON.stringify({stash:L.stash.ir||0,hold:P.cargo.ir||0,tags:P.stol||{},lt:(L.lt||[]).map(b=>b.k+':'+b.n)})})()"%HP))
  chk('the bench stashes the stolen goods on the host',r['stash']==6 and r['hold']==0 and r['lt']==['ir:6'],r)
  await G("(()=>{lrPanel(null);return 1})()")
  # the cargo area: the dock's stash tab over the room; closing it leaves the guest on the deck
  await G("(()=>{const s=LR.st.find(s=>s.id==='cargo');LR.x=s.x;LR.z=s.z;lrUse();return 1})()");await K.wait(800)
  r=json.loads(await G("JSON.stringify({in:!!LR,panel:LR&&LR.panel,dock:!$('dock').hidden,tab:dockTab})"))
  chk('the cargo area opens the stash tab',r['in'] and r['panel']=='dock' and r['dock'] and r['tab']=='storage',r)
  await G("(()=>{lrPanel(null);return 1})()");await K.wait(500)
  chk('closing it leaves the guest on the deck',await G("!!LR&&$('dock').hidden&&!LR.panel"))
  # the bed
  await Hh("(()=>{const P=%s;P.heat=P.heat||{};P.heat.halcyon=80;return 1})()"%HP)
  t0=await G("S.T")
  await G("(()=>{const s=LR.st.find(s=>s.id==='bed');LR.x=s.x;LR.z=s.z;LR.y=s.y;lrUse();return 1})()");await K.wait(1500)
  q='JSON.stringify({rest:%s.lrRest,heat:(%s.heat||{}).halcyon||0,T:S.T,c:SM.cool})'%(HP,HP)
  h0=json.loads(await Hh(q));await K.wait(5000);h1=json.loads(await Hh(q))
  chk('lying down tells the host',await G("lrResting()") and h1['rest']==1,h1)
  rate=(h0['heat']-h1['heat'])/max(1e-6,h1['T']-h0['T'])
  chk('the host cools the resting guest\'s heat about 5 times as fast (Lair 3, bed +2)',rate>4.4*h1['c'],{'rate':rate,'normal':h1['c']})
  t1=await G("S.T");chk('the galaxy\'s clock does not run fast in multiplayer',t1-t0<12,{'dt':t1-t0})
  await G("(()=>{lrStand();return 1})()");await K.wait(1500)
  chk('getting up tells the host',await Hh("!%s.lrRest"%HP))
  # out by the steps, then launch
  await G("(()=>{const s=LR.st.find(s=>s.id==='ramp');LR.x=s.x;LR.z=s.z;LR.y=0;lrUse();return 1})()");await K.wait(800)
  chk('the boarding steps bring the dock back',await G("!LR&&!$('dock').hidden&&S.player.docked==='lair'"))
  await G("(()=>{lrEnter();return 1})()");await K.wait(800);await G("(()=>{undock();return 1})()");await K.wait(3000)
  r=json.loads(await Hh("JSON.stringify({d:%s.docked,rp:!!MP.rp.clipid1})"%HP))
  chk('launching ends the walk and puts the guest back in flight on the host',not r['d'] and r['rp'] and await G("!LR"),r)

run(body)
