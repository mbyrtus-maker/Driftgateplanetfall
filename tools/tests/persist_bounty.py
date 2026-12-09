# Bounty and Defend contracts for a guest through the real galaxy server (the persistent test copy, pkit.py): the guest sees them
# on the Jobs board, takes them through the server, the server counts the guest's kills and time held, pays from the issuer's
# treasury, and the guest's HUD shows the count. Drop works in flight.
#   python3 tools/tests/persist_bounty.py     (build both copies first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
HP="S.pilots.clipid1"
async def body(K):
  async def J(js):return json.loads(await K.G(js))
  async def HJ(js):return json.loads(await K.Hh(js))
  d=await K.dock();K.check('the guest docks',d=='station',d)
  sec=await K.Hh(HP+".sector")
  # the server posts bounties (every issuer, odds forced) and a Defend contract for an attack on the station the guest is at
  r=await HJ("""(()=>{BTY.p=1;S.btyT=0;btyTick();const R=S.stations[%s];S.events.push({id:S.nextId++,type:'offensive',att:R.owner==='brood'?'pirate':'brood',st:R.sid,stName:R.name,sector:R.sid,eta:S.T+900,force:{},n:0,tier:1,cls:[],stage:'inbound'});
    S.econ.treasury[R.owner]=Math.max(S.econ.treasury[R.owner]||0,0);dfjTick();return JSON.stringify({b:btyAll().length,d:dfjAll().map(j=>j.f+':'+j.kind),own:R.owner})})()"""%json.dumps(sec))
  K.check('the server posts bounties and a Defend contract',r['b']>0 and len(r['d'])>0,r)
  await K.wait(4000)
  d=await K.dock();gd=await K.G('S.player.docked')
  K.check('the guest is docked at the station (server)',d=='station',[d,gd])
  g=await J("(()=>{const d0=S.player.docked;S.player.docked='station';const L=jobsList(dockCtx(),S.player,[],false,false);S.player.docked=d0;return JSON.stringify({b:L.filter(x=>String(x.id).startsWith('bty:')).map(x=>x.id),d:L.filter(x=>String(x.id).startsWith('dfj:')).map(x=>x.id),sync:(S.bty&&S.bty.L||[]).length})})()")
  K.check('the guest\'s Jobs board lists them',len(g['b'])>0 and len(g['d'])>0,g)
  # take a bounty: the server records the guest as taker, and the issuer as the job the guest flies
  bid=g['b'][0].split(':')[1]
  e=await K.act('btytake',bid,2500)
  r=await HJ("(()=>{const j=btyFind(%s);return JSON.stringify({taker:j&&j.taker,vs:j&&j.vs,n:j&&j.n,f:j&&j.f,job:S.pilots.clipid1.job})})()"%json.dumps(bid))
  K.check('the guest takes a bounty through the server',r['taker']=='clipid1',{**r,'msg':e})
  # kills credited to the guest (its damage share) on the server, all but the last
  c0=await K.Hh(HP+".credits")
  await K.Hh("(()=>{const j=btyFind(%s);for(let i=0;i<j.n-1;i++)payKill({type:'ship',side:j.vs,role:'fighter',cls:'striker',tier:1,alive:true,dmg:{clipid1:80,_ai:20}},null,{gk:'clipid1'});return 1})()"%json.dumps(bid))
  await K.wait(3500)
  h=await K.G("(()=>{const h=jobHudRow();return JSON.stringify({rows:(h.match(/Bounty/g)||[]).length,txt:h.replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ').slice(0,160)})})()")
  K.check('the guest\'s HUD and journal show the count',json.loads(h)['rows']>=1,h)
  await K.Hh("(()=>{const j=btyFind(%s);payKill({type:'ship',side:j.vs,role:'fighter',cls:'striker',tier:1,alive:true,dmg:{clipid1:80,_ai:20}},null,{gk:'clipid1'});return 1})()"%json.dumps(bid))
  await K.wait(3000)
  c1=await K.Hh(HP+".credits");gone=await K.Hh("!btyFind(%s)"%json.dumps(bid));gc=await K.G("S.player.credits")
  K.check('the server pays the guest when the bounty is done',gone and c1-c0>=1000,{'paid':c1-c0,'guest sees':gc-c0})
  # Defend: take it docked at the attacked station, the server counts the time held
  did=g['d'][0].split(':')[1]
  e=await K.act('dfjtake',did,2500)
  r=await HJ("(()=>{const j=dfjFind(%s);return JSON.stringify({taker:j&&j.taker,mins:j&&j.mins,pay:j&&dfjPay(j)})})()"%json.dumps(did))
  K.check('the guest takes a Defend contract',r['taker']=='clipid1',{**r,'msg':e})
  c0=await K.Hh(HP+".credits")
  await K.Hh("(()=>{const j=dfjFind(%s);for(let i=0;i<j.mins*6+2&&dfjFind(%s);i++){S.T+=10;dfjTick()}return 1})()"%(json.dumps(did),json.dumps(did)))
  await K.wait(2500)
  c1=await K.Hh(HP+".credits")
  K.check('holding the station for the time pays the guest',c1-c0>=r['pay']*0.99 and await K.Hh("!dfjFind(%s)"%json.dumps(did)),{'paid':c1-c0,'pay':r['pay']})
  # a second bounty, dropped in flight
  await K.Hh("(()=>{BTY.p=1;S.btyT=0;btyTick();return 1})()");await K.wait(3000)
  bid2=await K.G("(()=>{const j=(S.bty.L||[]).find(x=>!x.taker);return j?String(j.id):''})()")
  if bid2:
    await K.act('btytake',bid2,2500);await K.undock()
    e=await K.act('btydrop',bid2,2500);t=await K.Hh("(()=>{const j=btyFind(%s);return j?String(j.taker):'gone'})()"%json.dumps(bid2))
    K.check('the guest drops a bounty in flight',t=='null',[t,e])
  # an Unbound cull held by the guest makes the Unbound hostile to them (here under a letter of marque, which otherwise keeps the
  # Unbound peaceful), on the server and on the guest's own screen; dropping it ends that
  await K.Hh("(()=>{const P=S.pilots.clipid1;P.marque='halcyon';BTY.p=1;for(let i=0;i<6&&!btyAll().some(x=>!x.taker&&x.vs==='pirate');i++){S.btyT=0;btyTick()}return 1})()");await K.wait(3000)
  b0=await HJ("(()=>{const e=MP.rp.clipid1||{rp:'clipid1',side:'player',type:'ship'};return JSON.stringify({srv:hostE('pirate',e),ph:pilotHostile(S.pilots.clipid1,'pirate')})})()");g0=await K.G("hostile('player','pirate')")
  jid=await K.Hh("(()=>{const j=btyAll().find(x=>!x.taker&&x.vs==='pirate');if(!j)return '';j.taker='clipid1';j.until=S.T+3600;return String(j.id)})()");await K.wait(3500)
  b1=await HJ("(()=>{const e=MP.rp.clipid1||{rp:'clipid1',side:'player',type:'ship'};return JSON.stringify({srv:hostE('pirate',e),ph:pilotHostile(S.pilots.clipid1,'pirate')})})()");g1=await K.G("hostile('player','pirate')")
  e=await K.act('btydrop',jid,2500);b2=await HJ("(()=>{const e=MP.rp.clipid1||{rp:'clipid1',side:'player',type:'ship'};return JSON.stringify({srv:hostE('pirate',e)})})()");g2=await K.G("hostile('player','pirate')")
  await K.Hh("(()=>{S.pilots.clipid1.marque=null;return 1})()")
  K.check('a held Unbound cull makes the Unbound hostile to the guest (server and guest), and dropping it ends that',jid!='' and not b0['srv'] and not g0 and b1['srv'] and g1 and not b2['srv'] and not g2,{'before':[b0,g0],'holding':[b1,g1],'dropped':[b2,g2],'msg':e})
  await K.ledger('after bounties')
pkit_run(body)
