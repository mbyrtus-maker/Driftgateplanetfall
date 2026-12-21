# Colony music (src/persist/1814_colmusic.js; Matt, 20 Dec 2026: "Need new music for the colonies so it isn't repeating the music
# from space."), through the real galaxy server: a guest in a system with a colony hears the space track out in space; flying low
# over the colony it wants the colony playlist, which loads from ../music/ and fades in; landed at the colony and walking its
# streets it stays; battle music still cuts in over the colony in flight; a track that ends moves on to another colony track.
#   python3 tools/tests/persist_colmusic.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
J=json.dumps;ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  K.C.on('response',lambda r:print('  404:',r.url) if r.status==404 else None)
  for n in ['colonylife','colonylife2','colonylife3']:
    f=os.path.join(ROOT,'music',n+'.mp3');chk('music/%s.mp3 is there'%n,os.path.exists(f) and os.path.getsize(f)>500000)
  await G("(()=>{AU.on.music=true;return 1})()")
  sec=await G("S.player.sector")
  sid=await Hh("""(()=>{const L=S.cols.map(c=>c.sid).filter(s=>HOP[%s][s]!=null);return L.sort((a,b)=>HOP[%s][a]-HOP[%s][b])[0]})()"""%(J(sec),J(sec),J(sec)))
  chk('a colony to visit: %s'%sid,bool(sid),sid)
  await K.undock()
  chk('flew there',await K.goto(sid),await G("S.player.sector"))
  await K.wait(3000)
  k=await G("(()=>{const p=W.player;p.x=0;p.y=0;p.z=0;p.vx=p.vy=p.vz=0;MZ.bt=-1e9;return JSON.stringify([PF.Y,pfIn(p),musKey()])})()")
  chk('out in space, the space track (not the colony list)',json.loads(k)[2]!='colonylife',k)
  r=json.loads(await G("""(()=>{const c=coOf(W.sid),q=coPos(c),p=W.player;p.x=q.x+900;p.y=q.y+400;p.z=q.z;p.vx=p.vy=p.vz=0;MZ.bt=-1e9;
    return JSON.stringify({id:c.id,in:pfIn(p),k:musKey()})})()"""))
  chk('flying low over the colony, the colony list is wanted',r['in'] and r['k']=='colonylife',r)
  cid=r['id']
  await K.wait(7000)
  r=json.loads(await G("(()=>{const a=MZ.el.colonylife;return JSON.stringify({el:!!a,bad:!!MZ.bad.colonylife,src:a&&a.src.split('/').slice(-2).join('/'),dur:a&&a.duration,playing:a&&!a.paused,v:a&&a._v,k:musKey()})})()"))
  chk('it loads from ../music/ and fades in',r['el'] and not r['bad'] and r['src']=='music/colonylife.mp3' and (r['dur'] or 0)>60 and r['playing'] and r['v']>0,r)
  k=await G("(()=>{musHit(true);return musKey()})()")
  chk('a fight over the colony still brings the battle track',k=='battle',k)
  await G("(()=>{MZ.bt=-1e9;return 1})()")
  k=await G("(()=>{const p=W.player;p.x+=20000;return musKey()})()")
  chk('far across the planet, away from the colony, the space track again',k!='colonylife',k)
  # land at the colony (as coltrans does) and walk its streets
  await G("(()=>{const c=coOf(W.sid),q=coPos(c),p=W.player;p.x=q.x;p.y=q.y+30;p.z=q.z;p.vx=p.vy=p.vz=0;return 1})()");await K.wait(1500)
  await Hh("(()=>{const P=S.pilots.clipid1;P.docked='col';P.colId=%s;return 1})()"%J(cid))
  await G("(()=>{S.player.docked='col';S.player.colId=%s;openDock('home');return 1})()"%J(cid));await K.wait(2500)
  k=await G("musKey()")
  chk('landed at the colony (the dock menu), the colony list',k=='colonylife',k)
  await G("(()=>{dockClick('colwalk','');return 1})()");await K.wait(3000)
  r=json.loads(await G("JSON.stringify({walk:!!LR,room:LR&&LR.room,tav:musTav(),k:musKey()})"))
  chk('walking its streets, the colony list (the cantina keeps its tavern track)',r['walk'] and (r['k']=='colonylife' or (r['tav'] and r['k']=='tavern')),r)
  # a track that ends moves on to one of the other two
  r=json.loads(await G("(()=>{const a=MZ.el.colonylife,s0=a.src;a.dispatchEvent(new Event('ended'));return JSON.stringify({s0:s0.split('/').pop(),s1:a.src.split('/').pop()})})()"))
  chk('when a colony track ends, the next is another colony track',r['s1']!=r['s0'] and r['s1'] in ['colonylife2.mp3','colonylife3.mp3','colonylife.mp3'],r)
pkit_run(body)
