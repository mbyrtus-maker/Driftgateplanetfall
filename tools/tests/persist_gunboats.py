# The gunboats in flight on the galaxy server, with a second pilot watching (Matt, 22 Dec 2026; src/persist/1976_gbform.js, 1979_gbguns.js).
# K opens and closes one, and the other pilot sees it; a closed Huckster is a Medium Hauler to the other pilot and turns into a gunboat
# as it opens; damage a second on the server matches the agreed numbers open and closed; missiles, swarm pods, torpedoes and the heavy
# cannon fire only when open and only at what they are for; point defense brings missiles down; the storyline step counts.
#   DG_PERSIST=1 python3 tools/tests/persist_gunboats.py      (PART=1 the guns, PART=2 the launchers, GB=<classes>; both by default)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
HP="S.pilots.clipid1";RP="MP.rp.clipid1"
PART=os.environ.get('PART','12')
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def G2(js):return await K.C2.evaluate("c=>__dg.ev(c)",js)
  async def key(k):await K.C.bring_to_front();await K.C.keyboard.press(k)
  async def until(f,js,want,secs=8):
    v=None
    for i in range(int(secs*4)):
      v=await f(js)
      if want(v):return v
      await K.wait(250)
    return v
  await K.undock()
  await G2("(()=>{dockTab='home';undock();return 1})()");await K.wait(3500)
  chk('both in one system',await G("S.player.sector")==await G2("S.player.sector"))
  # side by side in the open
  hold="(()=>{clearInterval(window.__fly);window.__fly=setInterval(()=>{const p=W.player;if(!p)return;p.x=%d;p.y=1200;p.z=3300;p.vx=p.vy=p.vz=0;p.energy=p.st.eCap;qLook(1,0,0,0,1,0,p.q)},4);return 1})()"
  await G(hold%2600);await G2(hold%2400)
  # what the first pilot's fire does to a still target, on the server
  await Hh("""(()=>{window.__h={};window.__c=0;const o=damageShip;damageShip=function(t,d,side,src,kind){if(t&&t.gbT){const k=kind||'?';__h[k]=(__h[k]||0)+d;__c++;return}return o.apply(this,arguments)};
    window.__m=[];const L=launchMissile;launchMissile=function(e,T,g,k){if(e&&e.rp==='clipid1')__m.push(k||'missile');return L.apply(this,arguments)};
    const Q=launchSwarm;launchSwarm=function(e){if(e&&e.rp==='clipid1')__m.push('swarm');return Q.apply(this,arguments)};
    window.__put=(D,cap)=>{const e=MP.rp.clipid1;return inW(worldOf(e),()=>{W.ents=W.ents.filter(n=>!n.gbT);W.shots=[];let n;if(cap){const t=devLedger(()=>makeEscort('brood',W.sid,{},undefined,true));n=W.ents.find(x=>x.tok===t);n.gbT=1;n.flights=[];n.st=Object.assign({},n.st,{maxSpd:0,thrust:0,dmg:0,turn:0});window.__n=n;__h={};window.__D=D;return n.id}
      n=makeNPC('raider','brood','mite',1,{},null);n.gbT=1;n.x=e.x+D;n.y=e.y;n.z=e.z;n.st=Object.assign({},n.st,{maxSpd:0,thrust:0,dmg:0,turn:0,radius:60});n.train=1;W.ents.push(n);window.__n=n;__h={};window.__D=D;return n.id})};
    setInterval(()=>{const e=MP.rp.clipid1,n=window.__n;if(e&&n){n.x=e.x+__D;n.y=e.y;n.z=e.z;n.vx=n.vy=n.vz=0;n.hull=n.st.hull;n.alive=true}if(e){e.energy=e.st.eCap;e.hull=e.st.hull}},4);return 1})()""")
  async def setcls(c):
    r=await Hh("runAs('clipid1',()=>devHull('%s'))"%c);await K.wait(2600)
    chk('flies '+c,await G("S.player.cls")==c and await Hh(RP+".cls")==c,r)
  async def openup(on=True):
    if bool(await G("!!W.player.gbo"))!=on:await key('KeyK')
    w=lambda v:v==(1 if on else 0)
    await until(G,"W.player.gbk||0",w,20)
    return await until(Hh,RP+".gbk",w,9)
  async def rate(w,secs=6):
    # damage over a fixed stretch of the server's own clock
    await G("(()=>{S.player.wpn='%s';S.player.ammo=1200;return 1})()"%w);await Hh("(()=>{const P=%s;P.wpn='%s';P.ammo=1200;return 1})()"%(HP,w));await K.wait(500)
    await G("(()=>{keys.Space=true;return 1})()");await K.wait(1500)
    a=json.loads(await Hh("(()=>{__h={};__c=0;return JSON.stringify(worldOf(%s).t)})()"%RP));await K.wait(secs*1000)
    r=json.loads(await Hh("(()=>JSON.stringify({t:worldOf(%s).t,h:__h,c:__c}))()"%RP));await G("(()=>{keys.Space=false;return 1})()");await K.wait(1200)
    # the server's 30 ticks a second hold every ship's laser to about 7.6 shots a second of its 10, so a laser is judged by the shot
    if w=='laser':return {k:v/max(1,r['c'])*10 for k,v in r['h'].items()}
    return {k:v/(r['t']-a) for k,v in r['h'].items()}
  SP=json.loads(await Hh("JSON.stringify(GBX.k)"))
  # the test's own hull changes are booked, so the ledger is measured from here on
  # ---- the Huckster's disguise
  await setcls('gbhuckster')
  pup="(()=>{const e=W.pup&&W.pup.p_clipid1;return JSON.stringify(e?{cls:e.cls,dis:!!e.gbDis,o:!!e.gbo,k:e.gbk||0}:null)})()"
  v=json.loads(await until(G2,pup,lambda v:'"dis":true' in v and '"freighter"' in v))
  chk('closed, the other pilot has a Medium Hauler',v and v['cls']=='freighter' and v['dis'],v)
  await G2("(()=>{W.tgt={kind:'ship',ref:W.pup.p_clipid1};return 1})()");await K.wait(1200)
  t=await G2("$('hud')?$('hud').textContent:document.body.innerText");chk('nothing on the other pilot\'s HUD names the Huckster','huckster' not in t.lower() and 'gunboat' not in t.lower(),[t[max(0,t.lower().find('gunboat')-80):][:160]])
  ro=await G2("JSON.stringify(MP.roster||[])");chk('the pilot list gives the disguised hull away to nobody','huckster' not in ro.lower(),ro[:300])
  await key('KeyK');v=json.loads(await until(G2,pup,lambda v:'"o":true' in v,6))
  chk('opening, it turns into a gunboat for the other pilot',v and v['cls']=='gbhuckster' and v['o'],v)
  chk('the other pilot keeps it targeted',await G2("!!(W.tgt&&W.tgt.ref===W.pup.p_clipid1)"))
  k=await until(Hh,RP+".gbk",lambda v:v==1);chk('open on the server',k==1,k)
  st=json.loads(await Hh("(()=>{const s=%s.st;return JSON.stringify([s.maxSpd/s.gb0.v,s.radius/s.gb0.r])})()"%RP));chk('open: x.76 speed, x1.2 size',abs(st[0]-.76)<.01 and abs(st[1]-1.2)<.01,st)
  s=await until(Hh,"stCt(%s,'gbopen')"%HP,lambda v:v>=1,4);chk('the storyline step counts',s>=1,s)
  await openup(False);v=json.loads(await until(G2,pup,lambda v:'"dis":true' in v));chk('closed again, a Medium Hauler again',v and v['cls']=='freighter',v)
  # ---- rounds: a Huckster taken on after a hull with no machine gun starts full; key 1 swaps its pods and nose guns (2018_magload.js)
  await Hh("(()=>{const P=%s;runAs('clipid1',()=>{devHull('corvette')});return 1})()"%HP);await K.wait(3000)
  z=await Hh(HP+".ammo");await Hh("runAs('clipid1',()=>devHull('gbhuckster'))");await K.wait(3000)
  chk('from a corvette (%s rounds), the Huckster has a full magazine'%z,z==0 and await G("S.player.ammo")==1200,[z,await G("S.player.ammo")])
  await openup();await G("(()=>{window.__f={};const c=(k,n,a)=>{if(a>n)__f[k+(a-n)]=(__f[k+(a-n)]||0)+1};const o=fire,l=fireLaser;fire=function(e){const n=W.shots.length,r=o.apply(this,arguments);if(e===W.player)c('mg',n,W.shots.length);return r};fireLaser=function(e){const N=()=>(W.gbB||[]).length;W.gbB=[];const r=l.apply(this,arguments);if(e===W.player)c('las',0,N());return r};return 1})()")
  got=[]
  for i in range(2):
    await G("(()=>{__f={};return 1})()");await K.C.bring_to_front();await K.C.keyboard.down('Space');await K.wait(2000);await K.C.keyboard.up('Space');got.append(await G("Object.keys(__f).join()"));await key('Digit1');await K.wait(1500)
  chk('Space fires the pods and, after 1, the nose lasers',sorted(got)==['las4','mg4'],got)
  r=json.loads(await Hh("(()=>{const P=%s;P.ammo=700;P.gbTp=2;const r=shipRec(P),Q={cls:'corvette',tiers:{...P.tiers}};shipLoad(Q,r);return JSON.stringify([Q.ammo,Q.gbTp])})()"%HP));chk('a berthed ship keeps its own rounds and torpedoes',r==[700,2],r)
  await openup(False)
  if '1' in PART:await K.ledger('before the guns')
  # ---- guns, open and closed
  for c in [] if '1' not in PART else os.environ.get('GB','gbcaltrop,gbwindlass,gblariat,gbhuckster,gbjackdaw,gbthistle').split(','):
    D=SP[c[2:]];await setcls(c);await Hh("__put(600)")
    sh=D['shut'];cl=await rate('kinetic',4);cm=sum(cl.values());w=D['mg']*sh['f'] if sh and sh['k']=='m' else 0
    chk(c+' closed machine guns %d/s'%w,abs(cm-w)<=max(3,w*.17),round(cm,1))
    if D['las']:
      cl=sum((await rate('laser',4)).values());w=D['las']*sh['f'] if sh and sh['k']=='l' else 0;chk(c+' closed lasers %d/s'%w,abs(cl-w)<=max(3,w*.05),round(cl,1))
    chk(c+' opens',await openup()==1);m=sum((await rate('kinetic')).values());chk(c+' open machine guns %d/s'%D['mg'],abs(m-D['mg'])<=D['mg']*.17,round(m,1))
    if D['las']:
      l=sum((await rate('laser')).values());chk(c+' open lasers %d/s'%D['las'],abs(l-D['las'])<=D['las']*.05,round(l,1))
    await openup(False)
  if '2' not in PART:return
  # ---- launchers and the cannon (the Windlass has them all)
  await setcls('gbwindlass');await Hh("__put(700,true)");await K.wait(1500)
  aim="(()=>{const id='%s';const T=W.ents.find(e=>e.type==='ship'&&btBig(e)&&hostile('player',e.side));if(!T)return 'no target';W.tgt={kind:'ship',ref:T};W.lock={locked:true,ref:T,p:1};W.mslCd=0;S.player.msel='%s';fireMissile();return (flashMsg&&flashMsg.m)+' | big '+btBig(T)})()"
  r=await G(aim%('','rack'));await K.wait(1200);chk('closed, the launchers refuse',await Hh("__m.length")==0 and 'battle formation' in r,r)
  await openup();await Hh("(()=>{__h={};return 1})()")
  for k,n in (('rack','missile'),('swarm','swarm'),('gbtorp','torpedo')):
    await Hh('__put(700,true)');await K.wait(1200)
    a=await Hh("__m.length");r=await G(aim%('',k));await K.wait(2600);L=json.loads(await Hh("JSON.stringify(__m)"));chk(n+' launches on the server',len(L)>a,[r,L[a:]])
  tp=await Hh(HP+".gbTp");chk('a torpedo left the tube',tp==3,tp)
  await Hh("(()=>{const e=%s;inW(worldOf(e),()=>{W.missiles.length=0});__h={};return 1})()"%RP)
  await Hh('__put(700,true)');await K.wait(2800)
  r=await G(aim%('','gbcan'));await K.wait(3500);h=json.loads(await Hh("JSON.stringify(__h)"));chk('the heavy cannon hits a capital ship for about 150',any(abs(v-150)<25 for v in h.values()),[r,h])
  # with nothing targeted it fires straight ahead, on the server too, and hits a hostile fighter in the way (Matt, 23 Dec 2026)
  await Hh('__put(700)');await Hh("(()=>{%s.gbHcd=0;return 1})()"%RP);await G("(()=>{W.player.gbHcd=0;return 1})()");await K.wait(1200)
  r=await G("(()=>{W.tgt=null;W.lock={locked:false,ref:null,p:0};S.player.msel='gbcan';flashMsg=null;fireMissile();return JSON.stringify([W.player.gbHcd,flashMsg&&flashMsg.m])})()");await K.wait(3000)
  h=json.loads(await Hh("JSON.stringify(__h)"));chk('with no target the cannon fires straight ahead and hits what is there',json.loads(r)[0]>7 and any(abs(v-150)<25 for v in h.values()),[r,h])
  # ---- point defense, closed too
  await openup(False);await Hh('__put(700)')
  n=0
  for i in range(3):
    await Hh("""(()=>{const e=%s;return inW(worldOf(e),()=>{W._gbPdN=0;const n=__n;for(let i=0;i<6;i++)launchMissile(n,e,1,'missile',0,true);for(const m of W.missiles)if(m.src===n){m.x=e.x+580;m.y=e.y+rnd(-20,20);m.z=e.z}return 1})})()"""%RP)
    await K.wait(4000);n+=await Hh("worldOf(%s)._gbPdN||0"%RP)
  chk('point defense brings missiles down while closed',n>=1,'%d of 18'%n)
pkit_run(body,gfac='varkesh',gport='mw',two={'fac':'halcyon','port':'mw'})
