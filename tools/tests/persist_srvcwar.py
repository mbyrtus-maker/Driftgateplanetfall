# Server-run on-foot runs, stage 4c (936_srvruns.js): a colony's ground war for a guest, through the real galaxy server, no host
# pilot. A guest fighting for the attackers sets down at a drop zone with nothing aboard and presses F: the server runs the fight
# in the colony's own streets for them (they lead), an objective worked by the server, they fall back to the lander: the zone keeps
# what is left (on the server). With companies aboard, F at the zone lands them for their side (the server's war numbers).
#   python3 tools/tests/persist_srvcwar.py     (build both copies first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  r=json.loads(await K.Hh("""(()=>{const sid=FAC_HOME('halcyon'),c=coOf(sid);if(!c)return JSON.stringify({err:'no colony'});const w=pwOf(sid);w.war=null;w.cool=0;const W2=pwStart(c,'varkesh','ground');W2.ph='ground';W2.z.forEach(z=>{z.a=3;z.d=2;z.own='d'});
    const P=S.pilots.clipid1;P.pwm={sid,side:'varkesh'};P.troops=0;P.cargo.food=0;P.cargo.med=0;return JSON.stringify({sid,cid:c.id,z:W2.z.map(z=>[z.x,z.z])})})()"""))
  K.check('a ground war on a colony, the guest signed on with the attackers',r and 'sid' in r,r);sid=r['sid'];z0=r['z'][0]
  await K.undock(3000);ok=await K.goto(sid,16);K.check('the guest flies to the colony\'s system (%s)'%sid,ok)
  await K.wait(2000)
  PUT="(()=>{const p=W.player;pfToSurf(p);W.coAnim=null;p.x=%f;p.z=%f;p.vx=p.vy=p.vz=0;p.pfHover=false;apOn=false;p.landed={pfg:1,aid:-1,t:W.t,x:p.x,z:p.z,yaw:0};pfGroundPlace(p,p.landed);return JSON.stringify({pf:pfIn(p),y:p.y,pw:!!(S.pw&&S.pw[W.sid]&&S.pw[W.sid].war),here:srvPwHere()})})()"%(z0[0],z0[1])
  g=json.loads(await K.G(PUT));await K.wait(2500);g=json.loads(await K.G(PUT))
  K.check('set down at drop zone 1 (the guest sees the war)',g['pf'] and g['pw'] and g['here'],g)
  await K.G("(()=>{pwKey();return 1})()");await K.wait(5000)
  s=json.loads(await K.Hh("(()=>{const R=SRUN.clipid1;return JSON.stringify({runs:Object.keys(SRUN),k:R&&R.k,cw:!!(R&&R.H.mis.cw),A:R&&R.H.bd&&R.H.bd.A,foes:R&&R.H.bd?R.H.bd.foes.filter(f=>!f.dead).length:0,LR:!!LR})})()"))
  g=json.loads(await K.G("(()=>{const H=LR;return JSON.stringify({in:!!H,mirror:!!(H&&H.mirror),lead:!!(H&&H.mis.lead),cw:!!(H&&H.mis.cw),dk:H&&H.dk,lander:!!(H&&H.st.find(s=>s.retreat))})})()"))
  K.check('F with nothing aboard: the server runs the drop zone fight for the guest, its own pilot not in it',s['runs']==['clipid1'] and s['k']=='cw' and s['cw'] and not s['LR'],s)
  K.check('the guest is on foot in the colony\'s streets, leading, the lander behind them',g['in'] and g['mirror'] and g['lead'] and g['cw'] and g['dk']=='col' and g['lander'],g)
  await K.wait(1500)
  g=json.loads(await K.G("JSON.stringify({foes:LR.bd.foes.length,allies:LR.bd.allies.length,obj:LR.st.filter(s=>s.cwObj).map(s=>s.cwObj)})"))
  K.check('the other side\'s soldiers and the guest\'s side\'s companies reach the leader; the objectives are in the streets',g['foes']>0 and g['allies']>0 and len(g['obj'])>0,g)
  # an objective (the enemy away), worked by the server: F at it
  await K.Hh("(()=>{const R=SRUN.clipid1;srvIn(R,()=>{for(const f of LR.bd.foes){f.off=true;f.x+=300}});return 1})()")
  k=await K.G("(()=>{const H=LR,s=H.st.find(s=>s.cwObj);H.x=s.x;H.z=s.z;H.y=s.y||0;H.room=s.room||bdRoomAt(H,s.x,s.z)||H.room;return s.cwObj})()");await K.wait(1500)
  await K.G("(()=>{const H=LR,s=H.st.find(s=>s.cwObj);H.site.use(H,s);return 1})()");await K.wait(2000)
  d=json.loads(await K.Hh("(()=>{const R=SRUN.clipid1;return JSON.stringify({done:R?Object.keys(R.H.mis.cw.done||{}):null,msg:R&&R.H.bd.msg})})()"))
  K.check('F at the objective (%s): the server works it'%k,d['done'] and k in d['done'],d)
  # back to the lander: the zone keeps what is left (on the server)
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1})()");await K.wait(1200)
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.site.use(H,s);return 1})()");await K.wait(4000)
  r=json.loads(await K.Hh("JSON.stringify({runs:Object.keys(SRUN),z:(()=>{const z=pwOf('%s').war.z[0];return{a:z.a,d:z.d,own:z.own}})()})"%sid))
  g=json.loads(await K.G("JSON.stringify({LR:!!LR,feed:FEED.slice(-3).map(f=>f.msg)})"))
  K.check('back to the lander: the run is gone, the zone keeps what is left on the server',r['runs']==[] and not g['LR'] and r['z']['a']>0,{**r,**g})
  # with companies aboard, F at the zone lands them for the attackers
  await K.Hh("(()=>{S.pilots.clipid1.troops=2;return 1})()");await K.wait(1500)
  a0=json.loads(await K.Hh("JSON.stringify(pwOf('%s').war.z.map(z=>z.a))"%sid))
  await K.G("(()=>{S.player.troops=2;pwKey();return 1})()");await K.wait(3000)
  r=json.loads(await K.Hh("JSON.stringify({a:pwOf('%s').war.z.map(z=>z.a),troops:S.pilots.clipid1.troops})"%sid))
  K.check('with companies aboard, F at the zone lands them for the attackers (the server\'s war numbers)',sum(r['a'])>=sum(a0)+2-1e-6 and r['troops']==0,{'before':a0,**r})
pkit_run(body)
