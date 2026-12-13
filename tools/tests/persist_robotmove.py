# Security robots on foot, through the real galaxy server (1169_robotmove.js, 1172_robothack.js; Matt, 12 Dec 2026: "you can
# cheese the droid ... hide behind a wall and peak out to hit their legs and they can't shoot you", and "while they are down create
# a puzzle hacking game to shut them off. From emp"). A guest boards a crippled escort from their own Assault Bay (the server runs
# the boarding, as persist_srvboard.py). The guards are put down; the leader stands out of the robot's sight, round a wall, and
# shoots it: the robot walks round to where it sees the leader (with RBM.on=false, the old robot, it stands where it is). Then an
# EMP downs it: the guest walks up, F opens its service port (the server's panel on the guest's screen), the relays are worked
# from the guest's keys and the robot is shut off for good (it does not wake when the EMP wears off). A second robot's port, run
# out of moves, reboots it.
#   python3 tools/tests/persist_robotmove.py     (build test/index.html first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
SETUP="(()=>{pwCap=()=>12;if(NET.host){const d=damageShip;damageShip=function(e){if(e&&e.rp==='clipid1')return;return d.apply(this,arguments)};bdHurtMe=function(){}}const h=hostile;hostile=function(a,b){if((a==='player'&&b==='varkesh')||(b==='player'&&a==='varkesh'))return true;return h.apply(this,arguments)};return 1})()"
# on the server, in the run: the robot (one made if the garrison has none), and a spot for the leader out of its sight, round a wall
PLACE="""(()=>{let out=null;const R=SRUN.clipid1;srvIn(R,()=>{const H=LR,B=H.bd,t=W.t;for(const k in H.gates)H.gates[k].open=true;
  for(const f of B.foes)if(f.k==='robot'&&!f.dead){f.off=true;f.empT=0}
  const N=bdNav(H),pts=[];for(let j=0;j<N.nz;j+=3)for(let i=0;i<N.nx;i+=3)if(N.ok[j*N.nx+i])pts.push([N.x0+i*N.c,N.z0+j*N.c]);
  const eye=(x,z,h)=>[x,bdFY0(H,x,z)+h,z];let best=null,np=0;
  for(let k=0;k<4000&&!best&&np<25;k++){const a=pts[Math.floor(Math.random()*pts.length)],b=pts[Math.floor(Math.random()*pts.length)],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d<7||d>13)continue;
    if([[0,0],[1.6,0],[-1.6,0],[0,1.6],[0,-1.6]].some(o=>bdLOS(H,eye(a[0]+o[0],a[1]+o[1],1.5),eye(b[0],b[1],1.66))||bdLOS(H,eye(a[0]+o[0],a[1]+o[1],1.5),eye(b[0],b[1],1.0))))continue;np++;const P=bdPath(H,a[0],a[1],b[0],b[1]);if(!P)continue;let L=0,x=a[0],z=a[1];for(const q of P){L+=Math.hypot(q[0]-x,q[1]-z);x=q[0];z=q[1]}if(L>20)continue;best={a,b,L}}
  if(!best)return;const R0=BRD.r;let rb=B.foes.find(f=>f.k==='robot'&&!f.emp);if(!rb){rb={x:0,z:0,y:0,yaw:0,hp:R0.hp,armor:R0.armor,r:R0.r,h:R0.h,dead:false,seen:false,alertT:1e9,nextShot:0,burst:0,k:'robot',room:''};B.foes.push(rb)}
  Object.assign(rb,{x:best.a[0],z:best.a[1],y:bdFY0(H,best.a[0],best.a[1]),dead:false,off:false,empT:0,hp:R0.hp*5,armor:R0.armor,seen:false,alertT:1e9,tg:null,thr:null,path:null,rbm:null,shotN:0,rbhOff:0,rbh:null,vx:0,vz:0});rb.room=bdRoomAt(H,rb.x,rb.z)||rb.room;
  BRD.r.see=45;R.lastU=W.t+6;out={i:B.foes.indexOf(rb),r:best.a,p:best.b,L:best.L}});return JSON.stringify(out)})()"""
# the leader's shot at the robot, from where it cannot see them (what the leg-peek cheese did): it is hurt and knows where from
HIT="(()=>{const R=SRUN.clipid1;srvIn(R,()=>{const H=LR,f=H.bd.foes[%d];bdHurtFoe(H,f,6)});return 1})()"
STATE="(()=>{const R=SRUN.clipid1,H=R.H,f=H.bd.foes[%d],e=bdEye(H);return JSON.stringify({x:f.x,z:f.z,sees:bdLOS(H,[f.x,(f.y||0)+1.5,f.z],e),shots:f.shotN|0,k:f.rbm&&f.rbm.k,n:f.rbm&&f.rbm.n||0,hx:H.x,hz:H.z,off:!!f.off,seen:!!f.seen})})()"
async def body(K):
  await K.Hh(SETUP);await K.G(SETUP)
  await K.G("(()=>{const o=lrErr;lrErr=function(e){window.__lrE=String(e&&e.stack||e).slice(0,400);return o.apply(this,arguments)};return 1})()")
  await K.Hh("(()=>{const o=bdBoardDone;bdBoardDone=function(x){window.__why=JSON.stringify(x)+(new Error).stack.slice(0,900);return o.apply(this,arguments)};const l=lrLeave;lrLeave=function(){if(SRUN.clipid1&&LR===SRUN.clipid1.H)window.__lv=(new Error).stack.slice(0,1200);return l.apply(this,arguments)};return 1})()")
  await K.undock(3000)
  r=json.loads(await K.Hh("""(()=>{let t,e;runAs('clipid1',()=>{const p=W.player;devLedger(()=>{t=makeEscort('varkesh',W.sid,{})});e=W.ents.find(x=>x.alive&&x.tok===t);if(!e)return;e.st.sCap=0;e.shield=0;e.hull=e.st.hull*.3;if(e.tok)e.tok.spin=null;e.vx=e.vy=e.vz=0;e.wpnOff=1;
      e.x=p.x+e.st.radius+40;e.y=p.y;e.z=p.z;const x0=e.x,y0=e.y,z0=e.z;window.__esc=e;const iv=setInterval(()=>{try{if(!e.alive){clearInterval(iv);return}e.shield=0;e.hull=e.st.hull*.3;if(e.tok)e.tok.spin=null;e.x=x0;e.y=y0;e.z=z0;e.vx=e.vy=e.vz=0}catch(x){}},50)});
      S.pilots.clipid1.troops=4;BRD.g.see=0;BRD.r.see=0;BRD.ally.see=0;return JSON.stringify({e:!!e})})()"""))
  K.check('a crippled Varkesh escort beside the guest on the server',r['e'],r)
  await K.wait(3000)
  await K.G("(()=>{S.player.troops=4;const n=srvAsbNear(),p=W.player;if(n){p.vx=p.vy=p.vz=0;p.x=n.t.e.x+n.t.r+40;p.y=n.t.e.y;p.z=n.t.e.z}return 1})()");await K.wait(2500)
  await K.G("(()=>{asbKey();return 1})()");await K.wait(1000);await K.G("(()=>{bdAskPick('go');return 1})()");await K.wait(6000)
  g=json.loads(await K.G("(()=>{const H=LR;return JSON.stringify({in:!!H,mirror:!!(H&&H.mirror),lead:!!(H&&H.mis&&H.mis.lead)})})()"))
  K.check('the server runs the boarding; the guest is aboard and leads',g['in'] and g['mirror'] and g['lead'],g)
  # the allies stand still and hold fire so only the robot and the leader matter
  await K.Hh("(()=>{const R=SRUN.clipid1;srvIn(R,()=>{if(LR.bd.drone)LR.bd.drone.offT=1e9});return 1})()")
  async def scene(on):
    await K.Hh("RBM.on=%s"%('true' if on else 'false'))
    pl=json.loads(await K.Hh(PLACE))
    if not pl:return None
    await K.G("(()=>{const H=LR;H.x=%s;H.z=%s;H.room=bdRoomAt(H,H.x,H.z)||H.room;H.bd.crouch=0;return 1})()"%(pl['p'][0],pl['p'][1]));await K.wait(1500)
    i=pl['i']
    if not await K.Hh("!!SRUN.clipid1"):print('ended:',await K.Hh("String(window.__fin)+' WHY '+String(window.__why)+' LV '+String(window.__lv)"),await K.G("JSON.stringify(FEED.slice(-2).map(f=>f.msg))"),pl,flush=True)
    s0=json.loads(await K.Hh(STATE%i))
    seen=False;path=((s0['x']-pl['r'][0])**2+(s0['z']-pl['r'][1])**2)**.5;last=s0;tr=[]
    for k in range(32):
      if k%4==0:await K.Hh(HIT%i)
      await K.G("(()=>{const H=LR;H.x=%s;H.z=%s;return 1})()"%(pl['p'][0],pl['p'][1]))
      await K.wait(500);s=json.loads(await K.Hh(STATE%i));path+=((s['x']-last['x'])**2+(s['z']-last['z'])**2)**.5;last=s;tr.append((round(s['x'],1),round(s['z'],1),s['k']))
      if s['sees']:seen=True
      if seen and s['shots']>0:break
    return {'pl':pl,'s0':s0,'end':last,'walked':round(path,1),'saw':seen,'fired':last['shots'],'tr':tr[::4]}
  old=await scene(False)
  print('old robot:',json.dumps(old),flush=True)
  K.check('(before) the old robot, shot from round a wall, stays where it is and never gets a shot',old and not old['saw'] and old['walked']<3,old)
  new=await scene(True)
  print('new robot:',json.dumps(new),flush=True)
  K.check('the robot, shot from round a wall, walks round to where it sees the leader and fires',new and new['saw'] and new['fired']>0 and new['walked']>=2,new)
  steps=await K.G("(()=>{return JSON.stringify({n:PF_RST.n||0,st:PF_RST.st})})()")
  print('guest robot steps heard:',steps,flush=True)
  i=new['pl']['i']
  # an EMP downs it; the leader walks up to it: F names its service port
  # (13 Dec 2026, Matt: "Extend an emp's effect to 30 seconds") a real EMP grenade bursts at its feet on the server: down for 30 s
  await K.Hh("(()=>{const R=SRUN.clipid1;srvIn(R,()=>{const H=LR,f=H.bd.foes[%d];H.bd.nades.push({k:'emp',gk:'emp',pts:[[f.x,1,f.z,0],[f.x,.2,f.z,.05]],t0:W.t-.05,t:W.t,x:f.x,z:f.z,mine:1})});return 1})()"%i);await K.wait(1200)
  e=json.loads(await K.Hh("(()=>{const f=SRUN.clipid1.H.bd.foes[%d];return JSON.stringify({off:!!f.off,left:f.empT-W.t,empT:BRD.gren.empT})})()"%i))
  K.check('an EMP grenade downs the robot on the server for 30 s',e['off'] and e['empT']==30 and 20<=e['left']<=30,e)
  fx=json.loads(await K.Hh("(()=>{const f=SRUN.clipid1.H.bd.foes[%d];return JSON.stringify([f.x,f.z])})()"%i))
  await K.G("(()=>{const H=LR;H.x=%s;H.z=%s+1.2;H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1})()"%(fx[0],fx[1]));await K.wait(3000)
  r=json.loads(await K.G("(()=>{const s=lrNear();return JSON.stringify({rbh:s&&s.rbh,name:s&&s.name,sub:s&&s.sub,L:LR.rbhL})})()"))
  K.check('beside the downed robot the guest\'s F is its service port (the server says it can be hacked)',r['rbh']==i,r)
  K.check('the guest is shown the 30 s knockdown counting down (over 20 s left after walking up)',any(x[0]==i and x[1]>20 for x in (r['L'] or [])),r)
  print('srv before use:',await K.Hh("(()=>{const R=SRUN.clipid1,H=R.H,f=H.bd.foes[%d];return JSON.stringify({hx:H.x,hz:H.z,fx:f.x,fz:f.z,off:f.off,empT:f.empT-W.t,can:rbhCan(f)})})()"%i),flush=True)
  await K.G("(()=>{lrUseS(lrNear());return 1})()");await K.wait(2000)
  g=json.loads(await K.G("(()=>{const H=LR;return JSON.stringify({msg:H.bd.msg,p:H.panel,k:H.srvP&&H.srvP.k,txt:((document.getElementById('lrMenu')||{}).innerText||'').slice(0,240)})})()"))
  K.check('the relay puzzle opens on the guest\'s screen (the server\'s panel)',g.get('k')=='rbh' and g.get('p')=='rbh' and 'relay' in g['txt'].lower(),g)
  sol=json.loads(await K.Hh("(()=>{const f=SRUN.clipid1.H.bd.foes[%d];return JSON.stringify({sol:f.rbh&&f.rbh.sol,moves:f.rbh&&f.rbh.moves,wake:f.empT-W.t})})()"%i))
  K.check('the port holds a solvable grid and gives time to work it',sol['sol'] and sol['moves']>=len(sol['sol'])+2 and sol['wake']>=6,sol)
  for k in sol['sol']:
    await K.G("(()=>{LR.site.panelKey(LR,%d);return 1})()"%(k+1));await K.wait(700)
  r=json.loads(await K.Hh("(()=>{const f=SRUN.clipid1.H.bd.foes[%d];return JSON.stringify({off:!!f.off,perm:!!f.rbhOff,empT:f.empT,panel:SRUN.clipid1.panel||null})})()"%i))
  g=json.loads(await K.G("(()=>{const H=LR;return JSON.stringify({p:H.panel||null,msg:H.bd.msg,near:(lrNear()||{}).rbh})})()"))
  K.check('working the relays from the guest\'s keys shuts the robot off for good on the server; the panel closes',r['off'] and r['perm'] and not r['empT'] and not r['panel'] and not g['p'],{**r,**g})
  K.check('and the guest is told; the port is no longer offered',('shut off' in (g['msg'] or '')) and g.get('near') is None,g)
  await K.Hh("(()=>{const R=SRUN.clipid1;srvIn(R,()=>{bdTick(LR)});return 1})()");await K.wait(1000)
  r=json.loads(await K.Hh("(()=>{const f=SRUN.clipid1.H.bd.foes[%d];return JSON.stringify({off:!!f.off})})()"%i))
  K.check('it stays off after the EMP would have worn off',r['off'],r)
  # a second robot: its port run out of moves reboots it
  j=int(await K.Hh("""(()=>{let j=-1;const R=SRUN.clipid1;srvIn(R,()=>{const H=LR,B=H.bd,R0=BRD.r,a=B.foes[%d];const rb={x:a.x+1.5,z:a.z,y:a.y,yaw:0,hp:R0.hp,armor:R0.armor,r:R0.r,h:R0.h,dead:false,seen:false,alertT:1e9,nextShot:0,burst:0,k:'robot',room:a.room,off:true,empT:W.t+BRD.gren.empT,spk:W.t};B.foes.push(rb);j=B.foes.length-1});return j})()"""%i))
  await K.wait(1500)
  await K.G("(()=>{const H=LR;H.x+=1.4;return 1})()");await K.wait(1200)
  r=json.loads(await K.G("(()=>{const s=lrNear();return JSON.stringify({rbh:s&&s.rbh})})()"))
  K.check('a second downed robot offers its port',r['rbh']==j,r)
  await K.G("(()=>{lrUseS(lrNear());return 1})()");await K.wait(1800)
  q=json.loads(await K.Hh("(()=>{const f=SRUN.clipid1.H.bd.foes[%d];return JSON.stringify({sol:f.rbh.sol,moves:f.rbh.moves})})()"%j))
  wrong=[k for k in range(9) if k not in q['sol']][0]
  for n in range(q['moves']):
    await K.G("(()=>{LR.site.panelKey(LR,%d);return 1})()"%(wrong+1));await K.wait(500)
  await K.wait(1500)
  r=json.loads(await K.Hh("(()=>{const f=SRUN.clipid1.H.bd.foes[%d];return JSON.stringify({off:!!f.off,perm:!!f.rbhOff})})()"%j))
  g=json.loads(await K.G("(()=>{const H=LR;return JSON.stringify({p:H.panel||null,msg:H.bd.msg})})()"))
  K.check('running out of moves trips its watchdog: it reboots, not shut off',not r['off'] and not r['perm'] and not g['p'],{**r,**g})
pkit_run(body,gfac='halcyon')
