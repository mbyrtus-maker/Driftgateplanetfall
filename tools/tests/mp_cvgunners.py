# A guest's corvette gunners fire on the host (Matt, 11 Dec 2026: "The AI on corvettes isn't working, my main battery never
# fired on my target, and my missiles swarm pods and torpedoes had to be fired by me"). Run on the persistent test copy:
#   python3 tools/tests/mp_cvgunners.py $PWD/test/index.html
# The guest flies an Ostrova corvette with a main battery, a Payload Bay and a laser; the host spawns Brood ships round it and
# turns the station Brood: the guest's guns, swarms or missiles, torpedoes and main battery fire on the host from the pilot's
# own bay load. Then Hold Fire stops them, a locked target reaches the host, and a seat shot from the guest lands on the host.
import json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mpkit import run,HP
RP="MP.rp.clipid1"
async def body(K):
  G,Hh,check=K.G,K.Hh,K.check
  print('fit',await Hh("runAs('clipid1',()=>devCvMe('ostrova',['weapons','payload','weapons']))"))
  await Hh("(()=>{const P=%s;P.cvo=['mbc',null,'laser'];P.cvo2=['pdl',null,'pdl'];return 1})()"%HP)
  await K.wait(1500)
  await G("(()=>{undock();return S.player.docked})()");await K.wait(3500)
  check('guest in flight in a corvette',await Hh("!!%s&&%s.cls==='corvette'&&!%s.docked"%(RP,RP,HP)),await Hh("String(%s.docked)"%HP))
  load0=await Hh("JSON.stringify(%s.cva)"%HP);print('bay load before',load0)
  # Brood fighters all round the corvette, and its station turned Brood within the battery's reach
  await Hh("""(()=>{const e=%s;inW(worldOf(e),()=>{e.vx=e.vy=e.vz=0;const SE=W.stationEnt;if(SE){window.__cvf=SE.fac;SE.fac='brood';SE.offline=false;e.x=SE.x+1500;e.y=SE.y;e.z=SE.z}
    for(const d of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const n=makeNPC('raider','brood','mite',1,{},'test');n.x=e.x+d[0]*500;n.y=e.y+d[1]*500;n.z=e.z+d[2]*500;n.vx=n.vy=n.vz=0;n.st=Object.assign({},n.st,{hull:99999,dmg:0});n.hull=99999;n.ai=n.ai||{};W.ents.push(n)}});return 1})()"""%RP)
  await G("(()=>{const p=W.player,SE=W.stationEnt;if(SE){p.x=SE.x+1500;p.y=SE.y;p.z=SE.z;p.vx=p.vy=p.vz=0}return 1})()")
  await Hh("(()=>{window.__cvs={shot:0,cap:0,msl:{},beam:0};const e=%s;const w=worldOf(e);window.__cvw=setInterval(()=>{for(const s of w.shots)if(s.src===e&&!s.__c){s.__c=1;if(s.cap)__cvs.cap++;else __cvs.shot++}for(const m of w.missiles)if(m.src===e&&!m.__c){m.__c=1;__cvs.msl[m.kind]=(__cvs.msl[m.kind]||0)+1}for(const b of w.beams)if(b.src===e&&!b.__c){b.__c=1;__cvs.beam++}},30);return 1})()"%RP)
  for i in range(16):
    await G("(()=>{const p=W.player,SE=W.stationEnt;if(SE){p.x=SE.x+1500;p.y=SE.y;p.z=SE.z;p.vx=p.vy=p.vz=0}return 1})()");await K.wait(1000)
  arc=json.loads(await Hh("(()=>{const e=%s;return inW(worldOf(e),()=>{const S0=cvSock(e,1),SE=W.stationEnt;return JSON.stringify({arc:cvArc(S0,SE.x,SE.y,SE.z),d:Math.round(d3(SE,S0)),big:!!runAs('clipid1',()=>cvgLend(e,S.pilots.clipid1,()=>cvBigFoes(e,S0,2600)))})})})()"%RP));print('payload bay to station',arc)
  st=json.loads(await Hh("JSON.stringify(__cvs)"));load1=await Hh("JSON.stringify(%s.cva)"%HP);print('fired',st,'bay load after',load1)
  check('the guest\'s gunners fire guns or lasers',st['shot']+st['beam']>0,st)
  check('the guest\'s Payload Bay launches',sum(st['msl'].values())>0,st['msl'])
  if arc['arc']:check('torpedoes at the hostile station',st['msl'].get('torpedo',0)>0,st['msl'])
  else:print('(the station is outside the Payload Bay\'s arc this run: no torpedo check)')
  check('the main battery fires',st['cap']>0,st['cap'])
  check('the load is spent from the pilot\'s record',load1!=load0,load1)
  # the station back to its owner (its guns would kill the guest), the guest healed
  await Hh("(()=>{const e=%s;inW(worldOf(e),()=>{if(W.stationEnt)W.stationEnt.fac=__cvf;e.hull=e.st.hull});return 1})()"%RP)
  err=await Hh("(cvGunners.err||0)+' '+(CVG.err||0)");check('no gunner errors',err=='0 0',err)
  # Hold Fire from the guest
  await G("(()=>{cvHoldToggle();return S.player.cvHold})()");await K.wait(1500)
  check('Hold Fire reaches the host',await Hh("!!%s.cvHold"%HP))
  await Hh("(()=>{__cvs.shot=__cvs.cap=__cvs.beam=0;__cvs.msl={};return 1})()");await K.wait(5000)
  st=json.loads(await Hh("JSON.stringify(__cvs)"));check('nothing fires on hold',st['shot']+st['cap']+st['beam']+sum(st['msl'].values())==0,st)
  print('guest after hold',await G("JSON.stringify({dead:!!W.dead,docked:S.player.docked,hold:S.player.cvHold,rp:!!0})"),await Hh("JSON.stringify({rp:!!%s,docked:%s.docked,hold:%s.cvHold})"%(RP,HP,HP)))
  await G("(()=>{cvHoldToggle();return S.player.cvHold})()");await K.wait(1500)
  check('Hold Fire off on the host',not await Hh("!!%s.cvHold"%HP))
  # a locked target reaches the host and the gunners take it first
  tid=await Hh("(()=>{const e=%s,w=worldOf(e);return w.ents.find(x=>x.side==='brood'&&x.alive&&x.type==='ship').id})()"%RP)
  print('guest state',await G("JSON.stringify({dead:!!W.dead,docked:S.player.docked,hull:Math.round(W.player.hull),cls:S.player.cls})"))
  print('guest sees target',await G("(()=>{const T=W.ents.find(x=>x.id===%s);if(T)W.tgt={kind:'ship',ref:T};return !!T})()"%json.dumps(tid)));await K.wait(1500)
  print('guest lock state',await G("JSON.stringify({tgt:W.tgt&&W.tgt.kind,id:W.tgt&&W.tgt.ref&&W.tgt.ref.id,tg:CVG.tg,si:CVG.si,sent:CVG.sent,run:typeof running!=='undefined'&&running,cl:NET.cl})"))
  check('the lock reaches the host',await Hh("MP.cvtg&&MP.cvtg.clipid1")==tid,await Hh("JSON.stringify(MP.cvtg||null)"))
  # a seat shot from the guest lands on the host (socket 3: the laser)
  print('seat take',await G("(()=>{const r=cvSeatTake(2);return r+' '+!!W.cvSeat})()"));await K.wait(1200)
  print('seat after',await G("JSON.stringify({seat:!!W.cvSeat,si:CVG.si,dead:!!W.dead,alive:W.player.alive})"),await Hh("JSON.stringify(MP.cvseat)"))
  check('the seat reaches the host',await Hh("MP.cvseat&&MP.cvseat.clipid1")==2)
  await Hh("(()=>{__cvs.beam=0;return 1})()")
  await G("(()=>{const G=W.cvSeat;keys.Space=true;setTimeout(()=>keys.Space=false,2500);return 1})()");await K.wait(3500)
  sent=await Hh("JSON.stringify(MP.cvsg&&MP.cvsg.clipid1)");print('host seat state',sent)
  check('the guest\'s seat shots fire on the host',sent not in ('null','undefined',None) and json.loads(sent).get('last',-99)>0,sent)
  await G("(()=>{cvSeatLeave(true);return 1})()");await K.wait(1000)
  check('leaving the seat reaches the host',await Hh("MP.cvseat.clipid1")==-1)
  await Hh("(()=>{clearInterval(__cvw);const e=%s;inW(worldOf(e),()=>{for(const n of W.ents)if(n.home==='test')n.alive=false;W.ents=W.ents.filter(n=>n.home!=='test')});return 1})()"%RP)
run(body,gfac='ostrova',gport='mw')
