# Tavern music and Matt's alarm (1139_tavalarm.js; Matt, 12 Dec 2026), through the real galaxy server: a guest docked at a power's
# station walks the deck; in the tavern the tavern track is wanted, loads from ../music/ and plays at MUS_TAV.vol of the music
# volume; out of the tavern the space music is back. Matt's alarm decodes and stands in for the alarm loop; a red alert on the
# walk loops it, and it stops when the alert ends. Matt's robot shot (1142_robotshot.js) decodes and plays for a robot's shot, panned
# to the side the robot stands on. A walking robot thumps Matt's footstep once a stride (1145_robotstep.js) and is silent standing;
# the cutting torch loops Matt's torch while it cuts and stops after.
#   python3 tools/tests/persist_tavalarm.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
async def body(K):
  for k in ['tavern','alarm','robotshot','robotstep','torch']:
    f=os.path.join(ROOT,'music',k+'.mp3');K.check(f'music/{k}.mp3 is there',os.path.exists(f) and os.path.getsize(f)>5000)
  sid=await K.Hh("(()=>{const P=S.pilots.clipid1;const L=Object.values(S.stations).filter(R=>R&&R.hull>0&&['halcyon','ostrova','varkesh'].includes(R.owner)&&R.kind!=='depot'&&!R.pst);L.sort((a,b)=>HOP[P.sector][a.sid]-HOP[P.sector][b.sid]);return L[0].sid})()")
  await K.undock(2500)
  ok=await K.goto(sid);K.check('the guest flies to a power\'s station ('+sid+')',ok)
  d=await K.dock(3500);K.check('and docks there (on the server)',d=='station',d)
  await K.G("(()=>{AU.on.music=true;AU.on.sfx=true;try{AU.ctx&&AU.ctx.resume()}catch(e){}if($('dock').hidden)openDock('home');dockClick('depotwalk','');return 1})()");await K.wait(3000)
  r=json.loads(await K.G("(()=>{const H=LR;const T=H&&Object.keys(H.Pl.rooms).find(id=>H.Pl.rooms[id].use==='tavern');return JSON.stringify({in:!!H,room:H&&H.room,tav:T,name:T&&H.Pl.names&&H.Pl.names[T],k:musKey()})})()"))
  K.check('on foot on the deck, a tavern here, the space music outside it',r['in'] and r['tav'] and r['k']!='tavern',r)
  await K.G("(()=>{const H=LR,id=Object.keys(H.Pl.rooms).find(id=>H.Pl.rooms[id].use==='tavern'),R=H.Pl.rooms[id];H.x=(R.x0+R.x1)/2;H.z=(R.z0+R.z1)/2;H.room=id;return 1})()")
  for i in range(25):
    await K.wait(1000)
    if await K.G("(()=>{const a=MZ.el.tavern;return !!(a&&a.duration>0&&a._v>0)})()"):break
  r=json.loads(await K.G("(()=>{const a=MZ.el.tavern;return JSON.stringify({room:LR.room,k:musKey(),el:!!a,bad:!!MZ.bad.tavern,src:a&&a.src.split('/').slice(-2).join('/'),dur:a&&a.duration,playing:a&&!a.paused,v:a&&a._v,vol:a&&a.volume,mvol:AU.on.mvol})})()"))
  K.check('in the tavern the tavern track is wanted, loads from ../music/ and plays',r['k']=='tavern' and r['el'] and not r['bad'] and r['src']=='music/tavern.mp3' and (r['dur'] or 0)>30 and r['playing'] and r['v']>0,r)
  K.check('and quietly: at MUS_TAV.vol of the music volume',r['vol']>0 and abs(r['vol']-r['v']*r['mvol']/100*.35)<.02,r)
  await K.G("(()=>{const H=LR,id=Object.keys(H.Pl.rooms).find(id=>H.Pl.rooms[id].use!=='tavern'&&!H.Pl.rooms[id].sky),R=H.Pl.rooms[id];H.x=(R.x0+R.x1)/2;H.z=(R.z0+R.z1)/2;H.room=id;return 1})()")
  for i in range(20):
    await K.wait(1000)
    if await K.G("(()=>MZ.el.tavern._v<.05)()"):break
  r=json.loads(await K.G("(()=>{const a=MZ.el.tavern;return JSON.stringify({room:LR.room,k:musKey(),v:a._v})})()"))
  K.check('out of the tavern the space music is wanted again and the tavern track fades out',r['k']!='tavern' and r['v']<.05,r)
  r=json.loads(await K.G("JSON.stringify({ok:auOK(),st:PF_ALM.st,mine:!!PF_ALM.b&&SND.b.alarmL===PF_ALM.b,dur:PF_ALM.b&&PF_ALM.b.duration})"))
  K.check("Matt's alarm decodes and stands in for the on-foot alarm loop",r['mine'] and r['dur']>5,r)
  await K.G("(()=>{RA.force=true;return 1})()");await K.wait(3000)
  r=json.loads(await K.G("JSON.stringify({ra:!!LR._raOn,loop:!!PF_ALM.L,g:PF_ALM.L&&PF_ALM.L.g.gain.value})"))
  K.check("a red alert on the walk loops Matt's alarm",r['ra'] and r['loop'] and r['g']>.05,r)
  await K.G("(()=>{RA.force=false;return 1})()");await K.wait(4000)
  r=json.loads(await K.G("JSON.stringify({ra:!!LR._raOn,loop:!!PF_ALM.L})"))
  K.check('all clear: the alarm stops',not r['ra'] and not r['loop'],r)
  r=json.loads(await K.G("""(()=>{const H=LR,n0=PF_RBS.n||0,R=[-Math.cos(H.yaw)*5,Math.sin(H.yaw)*5];bdSnd('robotFire',bdVol(H.x+R[0],H.z+R[1]));const pr=PF_RBS.pan;bdSnd('robotFire',bdVol(H.x-R[0],H.z-R[1]));const pl=PF_RBS.pan;
    const F=[Math.sin(H.yaw)*5,Math.cos(H.yaw)*5];bdSnd('robotFire',bdVol(H.x+F[0],H.z+F[1]));return JSON.stringify({st:PF_RBS.st,dur:PF_RBS.b&&PF_RBS.b.duration,n:(PF_RBS.n||0)-n0,right:pr,left:pl,ahead:PF_RBS.pan})})()"""))
  K.check("a security robot's shot plays Matt's sound, panned right, left or centre by where the robot stands",r['st']==2 and r['n']==3 and r['right']>.5 and r['left']<-.5 and abs(r['ahead'])<.05,r)
  # a robot walking 5 m past you (a frame for each 5 cm), then standing
  r=json.loads(await K.G("(()=>{const H=LR,fake=!H.bd;if(fake)H.bd={foes:[]};const rb={k:'robot',x:H.x+2,z:H.z,dead:false,off:false};H.bd.foes.push(rb);const n0=PF_RST.n||0;auFrame();for(let i=0;i<100;i++){rb.x+=.05;auFrame()}const n1=(PF_RST.n||0)-n0;for(let i=0;i<40;i++)auFrame();const n2=(PF_RST.n||0)-n0;H.bd.foes=H.bd.foes.filter(f=>f!==rb);if(fake)H.bd=null;return JSON.stringify({st:PF_RST.st,n1,n2})})()"))
  K.check("a security robot walking 5 m thumps Matt's footstep once a stride (4 times), and stops when it stands",r['st']==2 and r['n1']==4 and r['n2']==4,r)
  r1=json.loads(await K.G("(()=>{bdSnd('torch');auFrame();return JSON.stringify({st:PF_TOR.st,loop:!!PF_TOR.L,dur:PF_TOR.b&&PF_TOR.b.duration})})()"))
  await K.wait(1500);r2=json.loads(await K.G("(()=>{auFrame();return JSON.stringify({loop:!!PF_TOR.L})})()"))
  await K.wait(1500);r3=json.loads(await K.G("(()=>{auFrame();return JSON.stringify({loop:!!PF_TOR.L})})()"))
  r1['g']=1;r2=r3
  K.check("the torch loops Matt's torch while it cuts and stops after",r1['st']==2 and r1['loop'] and r1['g']>.2 and not r2['loop'],[r1,r2])
pkit_run(body)
