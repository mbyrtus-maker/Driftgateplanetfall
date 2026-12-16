# The corvette's Payload Bay reloads at a dock for a guest on the galaxy server (Matt, 15 Dec 2026).
#   DG_PERSIST=1 python3 tools/tests/persist_payreload.py $PWD/test/index.html
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mpkit import run
async def body(K):
  G,Hh,check=K.G,K.Hh,K.check
  async def HJ(js):return json.loads(await Hh(js))
  async def GJ(js):return json.loads(await G(js))
  await Hh("runAs('clipid1',()=>devCvMe('varkesh',['payload','weapons','armour']))");await K.wait(2500)
  ld="(()=>{const P=S.player||{};return JSON.stringify({})})()"
  srv=lambda: HJ("(()=>{const P=S.pilots.clipid1;const F=cvFit(P.cvm);return JSON.stringify({F,cva:P.cva,dk:P.docked})})()")
  print('fitted',await srv())
  await G("(()=>{if(S.player.docked)undock();return 1})()");await K.wait(4000)
  # spend the bay on the server, as the gunner does
  await Hh("(()=>{const P=S.pilots.clipid1;const F=cvFit(P.cvm);F.forEach((k,i)=>{if(k==='payload'){const a=cvBayLoad(P,i);a.torp=0;a.swarm=1;a.msl=2}});return 1})()")
  await K.wait(2000)
  print('spent server',await srv(),'guest',await G("JSON.stringify(S.player.cva)"))
  print('dock',await K.dock(5000))
  await K.wait(5000)
  s=await srv();g=await GJ("JSON.stringify({cva:S.player.cva,dk:S.player.docked})")
  print('docked server',s,'guest',g)
  i=s['F'].index('payload')
  check('server rearms the bay at a dock',s['cva'][i]=={'torp':4,'swarm':6,'msl':10},s)
  check('guest sees it rearmed',g['cva'][i]=={'torp':4,'swarm':6,'msl':10},g)
  # a long stay in another system that has since closed (its clock hours on): the rearm timer was left on that clock
  await G("(()=>{if(S.player.docked)undock();return 1})()");await K.wait(4000)
  print('worlds',await Hh("JSON.stringify(Object.values(WORLDS).map(w=>[w.sid,Math.round(w.t)]))"))
  await Hh("(()=>{if(typeof CVG!=='undefined')CVG.rT=Math.max(...Object.values(WORLDS).map(w=>w.t))+20000;return 1})()")
  await Hh("(()=>{const P=S.pilots.clipid1;const F=cvFit(P.cvm);F.forEach((k,i)=>{if(k==='payload'){const a=cvBayLoad(P,i);a.torp=0;a.swarm=1;a.msl=2}});return 1})()")
  await K.wait(1000)
  print('dock2',await K.dock(5000));await K.wait(6000)
  s=await srv();g=await GJ("JSON.stringify({cva:S.player.cva,dk:S.player.docked})")
  print('docked2 server',s,'guest',g)
  check('after a long stay in a closed system, the server rearms the bay at a dock',s['cva'][i]=={'torp':4,'swarm':6,'msl':10},s)
  check('after a long stay elsewhere, the guest sees it rearmed',g['cva'][i]=={'torp':4,'swarm':6,'msl':10},g)
  # a manned seat: a last shot timed on an older system's clock no longer leaves the seat's cooldown hours long
  await G("(()=>{if(S.player.docked)undock();return 1})()");await K.wait(4000)
  await Hh("(()=>{MP.cvsg=MP.cvsg||{};MP.cvsg.clipid1={cd:0,last:1e6,i:0,k:'payload'};return 1})()")
  await G("(()=>{netSend({t:'cvsf',i:0,alt:0,yaw:0,pitch:0});return 1})()");await K.wait(1500)
  s=await HJ("JSON.stringify({cd:MP.cvsg.clipid1.cd,last:MP.cvsg.clipid1.last})")
  check('a seat shot after a jump to a younger system keeps a short cooldown',s['cd']<10,s)
run(body)
