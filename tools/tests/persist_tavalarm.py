# Tavern music and Matt's alarm (1139_tavalarm.js; Matt, 12 Dec 2026), through the real galaxy server: a guest docked at a power's
# station walks the deck; in the tavern the tavern track is wanted, loads from ../music/ and plays at MUS_TAV.vol of the music
# volume; out of the tavern the space music is back. Matt's alarm decodes and stands in for the alarm loop; a red alert on the
# walk loops it, and it stops when the alert ends.
#   python3 tools/tests/persist_tavalarm.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
async def body(K):
  for k in ['tavern','alarm']:
    f=os.path.join(ROOT,'music',k+'.mp3');K.check(f'music/{k}.mp3 is there',os.path.exists(f) and os.path.getsize(f)>50000)
  sid=await K.Hh("(()=>{const P=S.pilots.clipid1;const L=Object.values(S.stations).filter(R=>R&&R.hull>0&&['halcyon','ostrova','varkesh'].includes(R.owner)&&R.kind!=='depot'&&!R.pst);L.sort((a,b)=>HOP[P.sector][a.sid]-HOP[P.sector][b.sid]);return L[0].sid})()")
  await K.undock(2500)
  ok=await K.goto(sid);K.check('the guest flies to a power\'s station ('+sid+')',ok)
  d=await K.dock(3500);K.check('and docks there (on the server)',d=='station',d)
  await K.G("(()=>{AU.on.music=true;AU.on.sfx=true;try{AU.ctx&&AU.ctx.resume()}catch(e){}if($('dock').hidden)openDock('home');dockClick('depotwalk','');return 1})()");await K.wait(3000)
  r=json.loads(await K.G("(()=>{const H=LR;const T=H&&Object.keys(H.Pl.rooms).find(id=>H.Pl.rooms[id].use==='tavern');return JSON.stringify({in:!!H,room:H&&H.room,tav:T,name:T&&H.Pl.names&&H.Pl.names[T],k:musKey()})})()"))
  K.check('on foot on the deck, a tavern here, the space music outside it',r['in'] and r['tav'] and r['k']!='tavern',r)
  await K.G("(()=>{const H=LR,id=Object.keys(H.Pl.rooms).find(id=>H.Pl.rooms[id].use==='tavern'),R=H.Pl.rooms[id];H.x=(R.x0+R.x1)/2;H.z=(R.z0+R.z1)/2;H.room=id;return 1})()")
  await K.wait(7000)
  r=json.loads(await K.G("(()=>{const a=MZ.el.tavern;return JSON.stringify({room:LR.room,k:musKey(),el:!!a,bad:!!MZ.bad.tavern,src:a&&a.src.split('/').slice(-2).join('/'),dur:a&&a.duration,playing:a&&!a.paused,v:a&&a._v,vol:a&&a.volume,mvol:AU.on.mvol})})()"))
  K.check('in the tavern the tavern track is wanted, loads from ../music/ and plays',r['k']=='tavern' and r['el'] and not r['bad'] and r['src']=='music/tavern.mp3' and (r['dur'] or 0)>30 and r['playing'] and r['v']>0,r)
  K.check('and quietly: at MUS_TAV.vol of the music volume',r['vol']>0 and abs(r['vol']-r['v']*r['mvol']/100*.35)<.02,r)
  await K.G("(()=>{const H=LR,id=Object.keys(H.Pl.rooms).find(id=>H.Pl.rooms[id].use!=='tavern'&&!H.Pl.rooms[id].sky),R=H.Pl.rooms[id];H.x=(R.x0+R.x1)/2;H.z=(R.z0+R.z1)/2;H.room=id;return 1})()")
  await K.wait(6000)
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
pkit_run(body)
