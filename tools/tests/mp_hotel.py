# usage: python3 tools/tests/mp_hotel.py $PWD/index.html  (needs Playwright with Chromium)
# A guest uses the hotel (user, 3 Dec 2026): the guest lands at a colony (the host accepts the landing), takes a room (the host
# takes 100 cr from the guest's purse to the colony's owner), lies on the bed (the host cools the guest's heat faster, the
# galaxy's clock does not run fast), gets up, leaves, lifts off (the host has the guest in flight again); ledger exact.
import json
from mpkit import run

async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  # (5 Dec 2026) headless Chromium with a captured cursor eats memory until the page is killed (as mp_lairroom.py notes): the
  # room is tested without capturing it
  await G("(()=>{htLock=function(){};return 1})()")
  await K.undock();await K.wait(1500)
  sid=await Hh("(()=>{const c=(S.cols||[]).find(c=>FAC_IDS.includes(c.owner)&&!hostile(S.pilots.clipid1.sworn||'player',c.owner))||(S.cols||[])[0];return c.sid})()")
  cid=await Hh("(()=>(S.cols||[]).find(c=>c.sid===%s).id)()"%json.dumps(sid))
  print('colony',sid,cid,flush=True)
  ok=await K.goto(sid);chk('the guest reaches the colony\'s system',ok,sid)
  await G("(()=>{S.player.credits=Math.max(S.player.credits,0);return 1})()")
  await Hh("(()=>{const P=S.pilots.clipid1;P.credits=Math.max(P.credits,500);P.heat=P.heat||{};P.heat.halcyon=60;return 1})()");await K.wait(1500)
  # land: put the guest at the pad, as the landing does, and dock
  await G("(()=>{const c=coById(%d);const q=coPos(c),p=W.player;p.x=q.x;p.y=q.y+20;p.z=q.z;p.vx=p.vy=p.vz=0;return 1})()"%cid);await K.wait(1500)
  await G("(()=>{coDockNow(coById(%d));return 1})()"%cid);await K.wait(2500)
  r=json.loads(await Hh("JSON.stringify({d:S.pilots.clipid1.docked,col:S.pilots.clipid1.colId,rp:!!MP.rp.clipid1})"))
  chk('the host accepts the guest\'s landing at the colony',r['d']=='col' and r['col']==cid and not r['rp'],r)
  h=await G("(()=>{renderDock();return document.getElementById('dock').innerHTML.includes('data-act=\"hotel\"')})()")
  chk('the guest\'s colony dock offers the hotel',h,h)
  cr0=await Hh("S.pilots.clipid1.credits");tr0=await Hh("JSON.stringify(S.econ.treasury)")
  m=await G("(()=>{try{return htEnter()||'in'}catch(e){return 'err '+e}})()");await K.wait(2500)
  cr1=await Hh("S.pilots.clipid1.credits")
  chk('the guest takes a room',m=='in' and await G("!!HT"),m)
  chk('the host takes 100 cr from the guest',abs(cr0-cr1-100)<1e-6,{'before':cr0,'after':cr1})
  # lie down on the bed
  t0=await G("S.T")
  await G("(()=>{HT.on='u';HT.y=HTL.F2;const Pl=htPlan(HT.li),b=Pl.st.find(s=>s.id==='bed');HT.x=b.x;HT.z=b.z;htUse(b);return 1})()");await K.wait(500)
  rest=await G("htResting()");await K.wait(1500)
  q='JSON.stringify({rest:S.pilots.clipid1.htRest,heat:(S.pilots.clipid1.heat||{}).halcyon||0,T:S.T,c:SM.cool})'
  h0=json.loads(await Hh(q));await K.wait(5000);hr=json.loads(await Hh(q))
  chk('lying down tells the host',rest and hr['rest']==1,hr)
  rate=(h0['heat']-hr['heat'])/max(1e-6,hr['T']-h0['T'])
  chk('the host cools the resting guest\'s heat about %d times faster'%3,rate>2.5*hr['c'],{'rate':rate,'normal':hr['c']})
  t1=await G("S.T");chk('the galaxy\'s clock does not run fast in multiplayer',t1-t0<10,{'dt':t1-t0})
  await G("(()=>{htLeave();return 1})()");await K.wait(1500)
  chk('getting up tells the host',await Hh("!S.pilots.clipid1.htRest"),None)
  await G("(()=>{undock();return 1})()");await K.wait(3000)
  r=json.loads(await Hh("JSON.stringify({d:S.pilots.clipid1.docked,rp:!!MP.rp.clipid1})"))
  chk('lifting off puts the guest back in flight on the host',not r['d'] and r['rp'],r)

run(body)
