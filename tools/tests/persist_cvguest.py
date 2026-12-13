# Every corvette module and console for a guest pilot on the galaxy server (Matt, 13 Dec 2026; src/persist/1409_cvguest.js).
# A guest flies corvettes with each module and runs every console button from the guest's own screen; the checks read the
# server. Prints a pass/fail matrix at the end.
#   DG_PERSIST=1 python3 tools/tests/persist_cvguest.py $PWD/test/index.html
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mpkit import run
MATRIX=[]
async def body(K):
  G,Hh,check=K.G,K.Hh,K.check
  def mark(area,name,ok,info=''):
    MATRIX.append((area,name,'PASS' if ok else 'FAIL'));check(f'[{area}] {name}',ok,info)
  async def HJ(js):return json.loads(await Hh(js))
  async def GJ(js):return json.loads(await G(js))
  async def click(cv,arg=''):
    return await G(f"(()=>{{cvConClick({{target:{{closest:()=>({{dataset:{{cv:{json.dumps(cv)},arg:{json.dumps(arg)}}}}})}}}});return (flashMsg&&flashMsg.m)||''}})()")
  async def fit(fac,mods):
    await G("(()=>{if(!S.player.docked&&W.player){}return 1})()")
    r=await Hh(f"runAs('clipid1',()=>devCvMe({json.dumps(fac)},{json.dumps(mods)}))");await K.wait(1500)
    await Hh("(()=>{const P=S.pilots.clipid1;P.credits=Math.max(P.credits,50000);return 1})()")
    f=await HJ("(()=>{const P=S.pilots.clipid1,F=cvFit(P.cvm);return JSON.stringify({pay:F.every((k,i)=>k!=='payload'||['torp','swarm','msl'].every(x=>cvBayLoad(P,i)[x]===CVM.mix[x])),bay:(P.bay||{}).drone,cap:cvDroneCap(P),cvs:P.cvs,tr:P.troops,trm:cvTroopMax(P),tp:P.cvTp})})()")
    mark('Dev menu','+'.join(x or '-' for x in mods)+': added full (payload, drones, tender stores, troops, torpedo tube)',f['pay'] and f['bay']==f['cap'] and f['cvs']==100 and f['tr']==f['trm'] and f['tp']==2,f)
    await K.wait(1500);await G("(()=>{if(S.player.docked)undock();return 1})()");await K.wait(4000)
    return r
  async def redock():
    print('dock',await K.dock())
  srv=lambda js:HJ("(()=>{const P=S.pilots.clipid1,e=MP.rp.clipid1;return JSON.stringify("+js+")})()")
  # ================= fit 1: Mining Bay, Hangar Bay, Stealth Suite
  print('fit',await fit('varkesh',['mining','hangar','stealth']))
  s=await srv("{cls:P.cls,cvm:P.cvm,bay:(P.bay||{}).drone,guards:e?(e.drones||[]).filter(d=>d.alive&&!d.cvMine).length:-1,miners:e?(e.drones||[]).filter(d=>d.alive&&d.cvMine).length:-1,cap:cvGuardCap(P),mcap:cvMineCap(P)}")
  print('fit1 server',s)
  mark('Hangar','guard drones launch as only the guard share (mining drones stay racked)',s['guards']==s['cap'] and s['miners']==0 and s['bay']==s['mcap'],s)
  # the bridge: F at the Mining Bay's station opens its console tab
  r=await GJ("(()=>{const p=W.player;cvBrEnter();const st=cvBrStations(S.player).find(x=>x.k==='mining');W.cvBr.x=st.x;W.cvBr.z=st.z+.4;cvBrUse();const out={open:cvConOpen(),tab:cvConTab,sub:st.sub};cvConToggle(false);try{cvBrLeave()}catch(e){}return JSON.stringify(out)})()")
  mark('Bridge','F at the Mining Bay station opens the console on its tab',r['open'] and r['tab']=='mining' and 'F for its controls' in r['sub'],r)
  # Mining: move a rock near, speed the lasers for the test, pick an ore, deploy
  ore=await Hh("(()=>{const e=MP.rp.clipid1;let k=null;inW(worldOf(e),()=>{const s=S.sectors[W.sid];const a=s.ast.find(x=>!x.wpt&&oreTotal(x)>20);if(a){a.x=e.x+500;a.y=e.y;a.z=e.z;k=mainOre(a)}});CVMB.rate=4;return k||''})()")
  print('ore',ore)
  m=await click('mnore',ore);await K.wait(1500)
  s=await srv("{ore:P.cvOre}")
  mark('Mining','ore pick reaches the server',s['ore']==(ore or None),[m,s])
  c0=await srv("{t:Object.values(P.cargo||{}).reduce((a,b)=>a+b,0)}")
  m=await click('mngo');await K.wait(2500)
  s=await srv("{go:P.cvMineGo,miners:(e.drones||[]).filter(d=>d.alive&&d.cvMine).length,side:((e.drones||[]).find(d=>d.cvMine)||{}).side,home:((e.drones||[]).find(d=>d.cvMine)||{}).home}")
  fl=await G("(flashMsg&&flashMsg.m)||''")
  print('deploy',m,fl,s)
  mark('Mining','Deploy launches the drones on the server (no "host" refusal)',s['go'] and s['miners']>0 and 'host' not in fl,[fl,s])
  mark('Mining','the drones are the pilot\'s (side and bay)',s['side']!='player' and str(s['home']).startswith('pbay:clipid1'),s)
  g=await G("(()=>{cvConTab='mining';cvConToggle(true);const h=$('cvCon').innerHTML;cvConToggle(false);const m=h.match(/(\\d+) out/);return m?m[1]:'0'})()")
  mark('Mining','the guest\'s console shows the drones out',int(g)>0,g)
  got=None
  for i in range(25):
    await K.wait(2000)
    c=await srv("{t:Object.values(P.cargo||{}).reduce((a,b)=>a+b,0),mined:P.cvMined||{},st:(e.drones||[]).filter(d=>d.cvMine).map(d=>d.ai.mst)}")
    if c['t']>c0['t']:got=c;break
  print('mined',got or c)
  mark('Mining','drones bring ore home into the guest\'s hold',got is not None,got or c)
  m=await click('mnrec')
  for i in range(15):
    await K.wait(2000)
    s=await srv("{miners:(e.drones||[]).filter(d=>d.alive&&d.cvMine).length,bay:(P.bay||{}).drone,go:P.cvMineGo}")
    if s['miners']==0:break
  mark('Mining','Recall racks the drones back in the guest\'s bay',s['miners']==0 and not s['go'] and s['bay']>=4,s)
  l=await Hh("(()=>{const L=ledger();return L.exact===false?'off':'ok'})()")
  # Hangar: a berth to fighter and back
  m=await click('berth','1:0');await K.wait(1500)
  s=await srv("{b:cvBerths(P,1),guards:(e.drones||[]).filter(d=>d.alive&&!d.cvMine).length,cap:cvGuardCap(P)}")
  mark('Hangar','a berth change reaches the server and the guard drones follow it',s['b'][0]=='fighter' and s['guards']<=s['cap'] and s['cap']==2,s)
  await K.wait(1500);g=await G("JSON.stringify(cvBerths(S.player,1))")
  mark('Hangar','the change survives the next sync on the guest',json.loads(g)[0]=='fighter',g)
  await click('berth','1:0');await K.wait(1500)
  # Hangar: launch in your own berthed ship and land again
  await click('berth','1:0');await K.wait(1500)
  print('ships',await Hh("JSON.stringify((S.pilots.clipid1.ships||[]).map(x=>x.cls))"))
  r=await HJ("""(()=>{const P=S.pilots.clipid1;let b=(P.ships||[]).find(x=>x&&CVB.cls(x.cls));if(!b){P.ships=P.ships||[];devLedger(()=>{const k=JSON.parse(JSON.stringify(shipRec(P)));k.cls='interceptor';k.cvm=null;k.hullInv={};k.bay={};k.cargo={};P.ships.push(k);b=k})}b.cvBerth=1;return JSON.stringify({cls:b.cls,berths:cvFighterBerths(P)})})()""")
  print('berthed',r);await K.wait(1500)
  m=await click('launch');await K.wait(4000)
  s=await srv("{cls:P.cls,rp:e&&e.cls,own:!!W&&Object.values(WORLDS).some(w=>w.ents.some(x=>x.cvOwnRec&&x.alive))}")
  g=await GJ("JSON.stringify({cls:S.player.cls,ent:W.player&&W.player.cls,fl:flashMsg&&flashMsg.m})")
  print('launch',s,g)
  mark('Hangar','Launch in your berthed ship: the server swaps you into it and the corvette follows',s['cls']==r['cls'] and s['rp']==r['cls'] and s['own'],[s,g])
  mark('Hangar','the guest flies the berthed ship',g['cls']==r['cls'] and g['ent']==r['cls'],g)
  await Hh("(()=>{const e=MP.rp.clipid1;let c=null;for(const w of Object.values(WORLDS))for(const x of w.ents)if(x.cvOwnRec&&x.alive)c=x;if(c&&e){c.x=e.x+80;c.y=e.y;c.z=e.z;c.vx=e.vx;c.vy=e.vy;c.vz=e.vz}return 1})()")
  await K.wait(1000)
  await G("(()=>{cvLandOwn();return 1})()");await K.wait(4000)
  s=await srv("{cls:P.cls,rp:e&&e.cls,b:!!(P.ships||[]).find(x=>x&&x.cvBerth)}")
  g=await GJ("JSON.stringify({cls:S.player.cls,ent:W.player&&W.player.cls,fl:flashMsg&&flashMsg.m})")
  print('land',s,g)
  mark('Hangar','9 near the corvette lands you back at its helm',s['cls']=='corvette' and s['rp']=='corvette' and s['b'] and g['cls']=='corvette',[s,g])
  # Stealth
  r=await G("(()=>{W.player.energy=W.player.st.eCap;stealthOn();return String(!!W.player.stealth)})()");await K.wait(1500)
  s=await srv("{st:!!e.stealth,R:e.maskR,guards:(e.drones||[]).filter(d=>d.alive&&!d.cvMine).length}")
  mark('Stealth','the cloak takes on the server (hidden beyond 900 m)',r=='true' and s['st'] and s['R']==900,[r,s])
  # the drain (eCap/120 per s) is smaller than a corvette's regen, as in single-player, so the meter rarely falls: check that
  # the drain runs for the guest's ship on the server (whose energy each sync hands back) and on the guest's own screen
  await Hh("(()=>{window.__stn=0;const o=cvStealthTick;cvStealthTick=function(){if(W.player===MP.rp.clipid1&&W.player.stealth)__stn++;return o.apply(this,arguments)};window.__sto=o;return 1})()")
  await G("(()=>{window.__stn=0;const o=cvStealthTick;cvStealthTick=function(){if(W.player&&W.player.stealth)__stn++;return o.apply(this,arguments)};window.__sto=o;return 1})()")
  await K.wait(3000)
  n=await HJ("JSON.stringify({s:__stn})");g=await GJ("JSON.stringify({g:__stn})")
  await Hh("(()=>{cvStealthTick=__sto;return 1})()");await G("(()=>{cvStealthTick=__sto;return 1})()")
  print('stealth dbg',await G("JSON.stringify({st:!!W.player.stealth,e:W.player.energy,cap:W.player.st.eCap})"))
  mark('Stealth','the cloak\'s reactor drain runs on the server and the guest',n['s']>20 and g['g']>5,[n,g])
  await G("(()=>{stealthOff(false);return 1})()");await K.wait(1500)
  s=await srv("{st:!!e.stealth}")
  mark('Stealth','powering up drops the cloak on the server',not s['st'],s)
  # Hold fire (997) still round-trips
  await G("(()=>{cvHoldToggle();return 1})()");await K.wait(1200);s=await srv("{h:!!P.cvHold}")
  mark('Gunners','Hold Fire reaches the server',s['h'],s);await G("(()=>{cvHoldToggle();return 1})()")
  # ================= fit 2: Tender Bay, Intel Suite, Prospector
  await redock()
  print('fit',await fit('halcyon',['tender','intel','prospector']))
  m=await click('ten');await K.wait(1500);s=await srv("{off:!!P.cvTenOff}")
  mark('Tender','turning the tender off reaches the server',s['off'],[m,s]);await click('ten');await K.wait(1200)
  r=await HJ("""(()=>{const e=MP.rp.clipid1,P=S.pilots.clipid1;let n=null;inW(worldOf(e),()=>{n=makeNPC('patrol',P.sworn||'halcyon','interceptor',1,{});n.side=P.sworn||e.side;n.x=e.x+120;n.y=e.y;n.z=e.z;n.hull=n.st.hull*.4;n.ai.frz=1;W.ents.push(n)});window._tn=n;P.cvs=CVI.ten.max;return JSON.stringify({h:n.hull,s:P.cvs})})()""")
  await K.wait(5000)
  s=await HJ("(()=>{const n=window._tn,e=MP.rp.clipid1,P=S.pilots.clipid1;n.x=e.x+120;n.y=e.y;n.z=e.z;return JSON.stringify({h:n.hull,s:P.cvs})})()")
  mark('Tender','the tender repairs a friendly ship near the guest and spends stores',s['h']>r['h'] and s['s']<r['s'],[r,s])
  sid=await G("(NEIGH[S.player.sector]||[])[0]||''")
  m=await click('rec',sid);await K.wait(1500)
  s=await srv("{r:(P.cvr||[]).map(d=>d.sid)}")
  mark('Intel','a recon drone goes out on the server',sid in s['r'],[m,s])
  m=await click('pro');await K.wait(2000)
  s=await srv("{q:P.cvProQ,pl:!!PLANETS[P.sector]}")
  fl=await G("(flashMsg&&flashMsg.m)||''")
  print('pro',fl,s)
  if s['pl']:
    mark('Prospector','a survey starts on the server and the guest sees it',s['q'] is not None,[fl,s])
    for i in range(14):
      await K.wait(2000);s=await srv("{q:P.cvProQ,cd:(P.cvPro||0)>S.T}")
      if s['cd']:break
    mark('Prospector','the survey finishes and resets',s['cd'],s)
  else:
    mark('Prospector','with no planet the console says so (server answered)','planet' in fl.lower(),fl)
  # ================= fit 3: Troop Bay, Weapons Bay, Payload Bay
  await redock()
  print('fit',await fit('varkesh',['troops','weapons','payload']))
  r=await Hh("(()=>{const P=S.pilots.clipid1;for(let i=0;i<3;i++){const a=cvBayLoad(P,i);a.torp=a.swarm=a.msl=0}return 1})()")
  r=await Hh("(()=>{const r=runAs('clipid1',()=>devCvMe('varkesh',['troops','weapons','payload']));const c=Object.values(MP.cl).find(x=>x&&x.pid==='clipid1');if(MP.rp.clipid1)spawnRP('clipid1');sendPR(c,true,true);return r})()");await K.wait(2500)
  f=await HJ("(()=>{const P=S.pilots.clipid1;return JSON.stringify({dk:P.docked,a:cvBayLoad(P,2)})})()")
  mark('Dev menu','in flight: the developer panel refills an emptied Payload Bay',not f['dk'] and f['a']['torp']==4 and f['a']['swarm']==6 and f['a']['msl']==10,f)
  s=await srv("{tr:P.troops,max:cvTroopMax(P)}")
  mark('Troops','companies aboard',s['tr']==s['max'] and s['max']==3,s)
  r=await HJ("""(()=>{const e=MP.rp.clipid1;let F=null;inW(worldOf(e),()=>{const t=devEnemyFrig?null:null});return JSON.stringify(1)})()""")
  ok=await HJ("""(()=>{const e=MP.rp.clipid1,P=S.pilots.clipid1;let T=null;inW(worldOf(e),()=>{T=W.ents.find(x=>x.tok&&x.alive)});if(!T){runAs('clipid1',()=>devEnemyFrig('halcyon',false,true));inW(worldOf(e),()=>{T=W.ents.find(x=>x.tok&&x.alive)})}
    if(!T)return JSON.stringify({none:1});T.side='pirate';T.fac='pirate';if(T.tok)T.tok.side='pirate';T.shield=0;T.hull=T.st.hull*.2;T.x=e.x+300;T.y=e.y;T.z=e.z;T.ai.frz=1;P.cvHold=true;MP.cvtg=MP.cvtg||{};MP.cvtg.clipid1=T.id;CVI.tro.ok={escort:1,frigate:1,carrier:1};CVI.tro.land=1;window._ft=T;return JSON.stringify({id:T.id,cls:T.cls})})()""")
  print('capital',ok)
  got=None
  for i in range(12):
    await G(f"(()=>{{const t=W.ents.find(x=>x.id=={json.dumps(ok.get('id'))});if(t)W.tgt={{kind:'ship',ref:t}};return 1}})()")
    await K.wait(1500)
    s=await HJ("(()=>{const T=window._ft,e=MP.rp.clipid1,P=S.pilots.clipid1;if(T){T.shield=0;T.alive=true;T.hull=T.st.hull*.2;T.x=e.x+300;T.y=e.y;T.z=e.z}return JSON.stringify({alive:T?T.alive:null,hull:T?Math.round(T.hull):0,lock:cvgLock(e)===T,boardable:T?cvBoardable(e,T):null,tr:P.troops,b:T?T.cvBoard||0:-1,side:T&&T.tok?T.tok.side:null,own:T&&T.tok?T.tok.owner:null})})()")
    if s.get('own')=='clipid1':got=s;break
  mark('Troops','companies land on the guest\'s locked capital and take it',got is not None,got or s)
  # ================= every module, in every socket position, in combination
  await_fits=[['weapons','payload','hangar'],['tender','troops','cargo'],['smuggling','intel','stealth'],['booster','prospector','mining'],['armour','weapons','cargo'],
    ['hangar','mining','armour'],['payload','stealth','booster'],['intel','tender','smuggling'],['prospector','armour','troops'],['cargo','cargo','booster'],[None,'mining',None],['armour','armour','armour']]
  for F in await_fits:
    await redock();await fit('varkesh',F)
    s=await srv("{cvm:P.cvm,cargo:Math.round(e?e.st.cargo:-1),hull:Math.round(e?e.st.hull:-1),sh:Math.round(e?e.st.sCap:-1),tabs:cvConTabs(P).map(t=>t[0]),hide:hideCap(P),g:cvGuardCap(P),m:cvMineCap(P),tr:cvTroopMax(P)}")
    g=await GJ("JSON.stringify({cvm:S.player.cvm,cargo:Math.round(W.player.st.cargo),hull:Math.round(W.player.st.hull),sh:Math.round(W.player.st.sCap),tabs:(cvConToggle(true),cvConToggle(false),cvConTabs(S.player).map(t=>t[0])),hide:hideCap(S.player)})")
    ok=s['cvm']==g['cvm']==[x for x in F] and s['cargo']==g['cargo'] and s['hull']==g['hull'] and s['sh']==g['sh'] and s['tabs']==g['tabs'] and s['hide']==g['hide']
    mark('Combos','+'.join(x or '-' for x in F)+': fit, stats, hold and console tabs match on the server and the guest',ok,[s,g])
  print('combos: the gunners, payload bay and seat were checked by persist_cvlaunch / mp_cvgunners')
  print('\nMATRIX');[print(f'{a:10s} {r:4s}  {n}') for a,n,r in MATRIX]
run(body,gfac='halcyon',gport='hp')
