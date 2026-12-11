# usage: python3 tools/tests/mp_colrejoin.py $PWD/index.html  (needs Playwright with Chromium)
# A guest rejoins while landed at a colony (Matt, 11 Dec 2026: "logged back in while docked at a colony tower ... not getting
# menu and if I try to fly I'm stuck on the dock"). The host kept the guest landed ('col', no ship in space) while the guest's
# game dropped into flight, so the guest could neither fly nor land again. Now the guest is back on the pad with the colony's
# dock open, and lifting off puts them back in flight on the host.
import json
from mpkit import run

async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  await K.undock();await K.wait(1500)
  sid=await Hh("(()=>{const c=(S.cols||[]).find(c=>FAC_IDS.includes(c.owner)&&!hostile(S.pilots.clipid1.sworn||'player',c.owner))||(S.cols||[])[0];return c.sid})()")
  cid=await Hh("(()=>(S.cols||[]).find(c=>c.sid===%s).id)()"%json.dumps(sid))
  print('colony',sid,cid,flush=True)
  ok=await K.goto(sid);chk('the guest reaches the colony\'s system',ok,sid)
  await G("(()=>{const c=coById(%d);const q=coPos(c),p=W.player;p.x=q.x;p.y=q.y+20;p.z=q.z;p.vx=p.vy=p.vz=0;return 1})()"%cid);await K.wait(1500)
  await G("(()=>{coDockNow(coById(%d));return 1})()"%cid);await K.wait(2500)
  r=json.loads(await Hh("JSON.stringify({d:S.pilots.clipid1.docked,col:S.pilots.clipid1.colId,rp:!!MP.rp.clipid1})"))
  chk('the host has the guest landed at the colony',r['d']=='col' and r['col']==cid and not r['rp'],r)
  # the guest rejoins: the host welcomes it again, as after a reconnect
  await Hh("(()=>{const c=Object.values(MP.cl).find(c=>c.pid==='clipid1');hJoin(c);return 1})()");await K.wait(4000)
  g=json.loads(await G("JSON.stringify({d:S.player.docked,col:S.player.colId,open:!document.getElementById('dock').hidden,sid:W.sid})"))
  chk('after rejoining the guest is still at the colony\'s pad',g['d']=='col' and g['col']==cid and g['sid']==sid,g)
  chk('the colony\'s dock menu is open',g['open'],g)
  r=json.loads(await Hh("JSON.stringify({d:S.pilots.clipid1.docked,rp:!!MP.rp.clipid1})"))
  chk('host and guest agree the guest is landed',r['d']=='col' and not r['rp'],r)
  await G("(()=>{undock();return 1})()");await K.wait(3000)
  r=json.loads(await Hh("JSON.stringify({d:S.pilots.clipid1.docked,rp:!!MP.rp.clipid1})"))
  chk('lifting off puts the guest back in flight on the host',not r['d'] and r['rp'],r)
  g=json.loads(await G("JSON.stringify({d:S.player.docked,alive:W.player.alive})"))
  chk('the guest is flying',not g['d'] and g['alive'],g)
  # a dock the guest's game can't show (here: the colony gone from the guest's copy) no longer strands them: the guest
  # tells the host it is out in space
  await G("(()=>{coDockNow(coById(%d));return 1})()"%cid);await K.wait(2500)
  await Hh("(()=>{const c=Object.values(MP.cl).find(c=>c.pid==='clipid1');S.pilots.clipid1.colId=-99;hJoin(c);return 1})()");await K.wait(4000)
  r=json.loads(await Hh("JSON.stringify({d:S.pilots.clipid1.docked,rp:!!MP.rp.clipid1})"))
  g=json.loads(await G("JSON.stringify({d:S.player.docked})"))
  chk('a dock the guest can\'t show: host and guest both have them in flight',not r['d'] and r['rp'] and not g['d'],{'host':r,'guest':g})

run(body)
