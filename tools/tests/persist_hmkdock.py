# A guest through the real galaxy server (pkit.py): sets down at an Unbound hidden market, buys there, lifts off
# (src/persist/1500_hmkdock.js; Matt, 13 Dec 2026, the host-only sweep).
#   python3 tools/tests/persist_hmkdock.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
H="S.pilots.clipid1"
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  await K.G("(()=>{if(S.player.docked)undock();return 1})()");await K.wait(8000)
  sid=await K.G("S.player.sector")
  K.check('the guest is in a system with a world to land on',await K.G(f"!!(PLANETS[{json.dumps(sid)}]&&pfSurf({json.dumps(sid)}))"),sid)
  # a market on the surface, a little way off, stocked from the pirates' own store
  m=await HJ(f"""(()=>{{const sid={json.dumps(sid)};S.hmk=S.hmk||{{}};const H={{x:2400,z:-1800,stock:{{}},kit:{{}},t:S.T}};S.hmk[sid]=H;
    const ps=S.econ.stock.pirate;let k=null;for(const x of['food','med','fcell','fe','cu'])if((ps[x]||0)>=3){{k=x;break}}if(k)inv.add(H.stock,k,inv.take(ps,k,3));
    return JSON.stringify({{k,x:H.x,z:H.z}})}})()""")
  K.check('a hidden market with goods',m.get('k'),m)
  await K.wait(3000)
  g=await GJ(f"""(()=>{{const sid={json.dumps(sid)},p=W.player;pfToSurf(p);const gy=pfGas(sid)?coDeck(sid,{m['x']},{m['z']}):coGround(sid,{m['x']},{m['z']});p.x={m['x']}+80;p.y=PF.Y+gy+60;p.z={m['z']};p.vx=p.vy=p.vz=0;
    return JSON.stringify({{near:!!hmNear()}})}})()""")
  K.check('the guest hovers by the market',g['near'],g)
  await K.wait(2000)
  await K.G("(()=>{flashMsg=null;tryDock();return 1})()");await K.wait(4000)
  g=await GJ("JSON.stringify({d:S.player.docked,hm:S.player.hmSid,dock:!$('dock').hidden,m:flashMsg&&flashMsg.m})")
  h=await HJ(f"JSON.stringify({{d:{H}.docked,hm:{H}.hmSid,rp:!!MP.rp.clipid1}})")
  print('guest:',g,'server:',h)
  K.check('the guest sets down at the market',g['d']=='hmk' and g['dock'],g)
  K.check('the server holds the guest docked at the market',h['d']=='hmk' and h['hm']==sid and not h['rp'],h)
  K.check('the market survives the state sync on the guest',g['hm']==sid,g)
  # buy one at the market's own screen: the action runs on the server
  b0=await HJ(f"JSON.stringify({{n:({H}.cargo[{json.dumps(m['k'])}]||0),cr:{H}.credits}})")
  await K.G(f"(()=>{{dockErr='';dockClick('buy',{json.dumps(m['k']+':1')});return 1}})()");await K.wait(3500)
  b1=await HJ(f"JSON.stringify({{n:({H}.cargo[{json.dumps(m['k'])}]||0),cr:{H}.credits}})");r=await K.G("dockErr")
  print('buy:',b0,b1,r)
  K.check('the guest buys at the market (not "not docked here")',b1['n']==b0['n']+1 and b1['cr']<b0['cr'],{'before':b0,'after':b1,'answer':r})
  await K.G("(()=>{undock();return 1})()");await K.wait(4000)
  h=await HJ(f"JSON.stringify({{d:{H}.docked,hm:{H}.hmSid||null,rp:!!MP.rp.clipid1}})");g=await GJ("JSON.stringify({d:S.player.docked})")
  K.check('the guest lifts off and flies again on the server',g['d'] is None and h['d'] is None and h['rp'],{**h,**g})
pkit_run(body,gport='hp',gfac='halcyon')
