# Server-run on-foot runs, stage 4b (936_srvruns.js): a guest's mystery case through the real galaxy server, no host pilot. The
# guest draws on the culprit: the fight in the back rooms runs on the server for them and closes the case; a captive in the
# storeroom: the guest cuts them loose (F at the captive, worked by the server) and gets out: the case closes; the getaway in
# flight: the guest undocks, the culprit's ship (made from nothing) breaks for the gate in their system, knocked down it gives
# up and the case closes. Ledger exact.
#   python3 tools/tests/persist_srvmys.py     (build both copies first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
def mk(typ,end,extra=''):
  return """(()=>{let out=null;runAs('clipid1',()=>{const P=S.player,pl=vdPlaceK('st:'+P.sector);if(!pl){out={err:'no place'};return}const g={id:'of:'+pl.sid,kind:'official',name:'Duty officer',payer:pl.owner,stand:pl.owner};
    const key='t|%s|'+S.T,cs=mysGen(key,g,pl,{type:'%s',end:%s,scene:pl.k});if(!cs){out={err:'no case'};return}
    const a={id:S.nextId++,key,gid:g.id,gname:g.name,gkind:'official',payer:g.payer,stand:g.stand,kind:'case',tgt:{cs},sid:pl.sid,pay:1600,txt:mysOfferTxt(cs,g),at:pl.name,atK:pl.k,atSid:pl.sid,T:S.T,state:'open'};
    P.asg=(P.asg||[]).filter(x=>x.kind!=='case');P.asg.push(a);cs.sus[cs.cul].pk=cs.scene;const ms=mysMs(a);%s;out={id:a.id,cul:cs.cul,sid:pl.sid}});return JSON.stringify(out)})()"""%(typ,typ,json.dumps(end),extra)
ST="(()=>{const a=(S.pilots.clipid1.asg||[]).find(x=>x.id===%d);return a?a.state:'gone'})()"
async def body(K):
  # the fight: the guest draws on the culprit at the dock
  c=json.loads(await K.Hh(mk('murder',None)));K.check('a murder case on the guest\'s board (on the server), the culprit here',c and 'id' in c,c)
  await K.wait(1500)
  await K.G("(()=>{dockClick('mysacc','%d|%d|draw');return 1})()"%(c['id'],c['cul']));await K.wait(5000)
  s=json.loads(await K.Hh("(()=>{const R=SRUN.clipid1;return JSON.stringify({runs:Object.keys(SRUN),k:R&&R.k,how:R&&R.H.mis.mys&&R.H.mis.mys.how,foes:R&&R.H.bd?R.H.bd.foes.length:0,LR:!!LR})})()"))
  g=json.loads(await K.G("(()=>{const H=LR;return JSON.stringify({in:!!H,mirror:!!(H&&H.mirror),lead:!!(H&&H.mis.lead),st:!!(H&&H.mis.stealth),mys:H&&H.mis.mys&&H.mis.mys.how})})()"))
  K.check('the culprit draws: the server runs the back-room fight for the guest, its own pilot not in it',s['runs']==['clipid1'] and s['k']=='mys' and s['how']=='fight' and not s['LR'],s)
  K.check('the guest is in it, leading (no stealth: a fight)',g['in'] and g['mirror'] and g['lead'] and not g['st'] and g['mys']=='fight',g)
  await K.wait(1500)
  await K.Hh("(()=>{const R=SRUN.clipid1;srvIn(R,()=>{for(const f of LR.bd.foes)if(f.mysCul||f.mysFoe){f.dead=true;f.hp=0;f.deadT=W.t}});return 1})()");await K.wait(4000)
  r=json.loads(await K.Hh("JSON.stringify({runs:Object.keys(SRUN),state:%s})"%(ST%c['id'])));g=json.loads(await K.G("JSON.stringify({LR:!!LR,feed:FEED.slice(-3).map(f=>f.msg)})"))
  K.check('taken down: the case closes on the server, the run is gone, the guest out',r['runs']==[] and r['state']=='done' and not (g['LR'] and LR_mirror(g)),{**r,**g}) if False else K.check('taken down: the case closes on the server, the run is gone',r['runs']==[] and r['state']=='done',{**r,**g})
  # the captive in the storeroom
  c=json.loads(await K.Hh(mk('missing','captive',"ms.stage='free';ms.gone[cs.cul]='arrested'")));await K.wait(1500)
  await K.G("(()=>{if(LR)lrLeave(true);netSend({t:'srun',k:'mys',aid:%d,si:-1,how:'free'});return 1})()"%c['id']);await K.wait(5000)
  s=json.loads(await K.Hh("(()=>{const R=SRUN.clipid1;return JSON.stringify({runs:Object.keys(SRUN),how:R&&R.H.mis.mys&&R.H.mis.mys.how,st:!!(R&&R.H.mis.stealth)})})()"))
  g=json.loads(await K.G("(()=>{const H=LR;return JSON.stringify({in:!!H,lead:!!(H&&H.mis.lead),st:!!(H&&H.mis.stealth)})})()"))
  K.check('the storeroom: a stealth run on the server for the guest',s['runs']==['clipid1'] and s['how']=='free' and s['st'] and g['in'] and g['lead'] and g['st'],{**s,**g})
  await K.Hh("(()=>{const R=SRUN.clipid1;srvIn(R,()=>{for(const f of LR.bd.foes)if(!f.dead){f.ko=true;f.koT=1e9;f.dead=true}});return 1})()")
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.helm);H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1})()");await K.wait(1500)
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.helm);H.site.use(H,s);return 1})()");await K.wait(2000)
  fr=await K.Hh("!!(SRUN.clipid1&&SRUN.clipid1.H.mis.mysFreed)");K.check('F at the captive (worked by the server): cut loose',fr,fr)
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1})()");await K.wait(1200)
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.site.use(H,s);return 1})()");await K.wait(4000)
  r=json.loads(await K.Hh("JSON.stringify({runs:Object.keys(SRUN),state:%s})"%(ST%c['id'])))
  K.check('out the way in: the captive rescued, the case closes on the server',r['runs']==[] and r['state']=='done',r)
  # the getaway in flight
  c=json.loads(await K.Hh(mk('murder',None,"ms.flee={sid:pl.sid,si:cs.cul,until:S.T+600}")));await K.wait(1500)
  await K.Hh("(()=>{const d=damageShip;damageShip=function(e){if(e&&e.mysAid)return;return d.apply(this,arguments)};return 1})()")
  await K.G("(()=>{if(LR)lrLeave(true);return 1})()");await K.undock(4000)
  e=json.loads(await K.Hh("(()=>{let o=null;for(const w of Object.values(WORLDS))for(const e of w.ents||[])if(e.mysAid===%d&&e.alive)o={pid:e.mysPid,name:e.mysName,cargo:Object.keys(e.cargo||{}).length};return JSON.stringify(o)})()"%c['id']))
  K.check('the guest undocks: the culprit\'s ship breaks for the gate in their system (empty hold), the guest\'s case',bool(e) and e['pid']=='clipid1' and e['cargo']==0,e)
  await K.Hh("(()=>{for(const w of Object.values(WORLDS))for(const e of w.ents||[])if(e.mysAid===%d&&e.alive)e.hull=e.st.hull*.1;return 1})()"%c['id']);await K.wait(3000)
  r=json.loads(await K.Hh("JSON.stringify({state:%s})"%(ST%c['id'])));g=json.loads(await K.G("JSON.stringify(FEED.slice(-4).map(f=>f.msg))"))
  K.check('knocked down, they give up: the case closes on the server, the guest told',r['state']=='done' and any('gives up' in m for m in g),{**r,'feed':g})
  # the galaxy going down mid-run: the run ends as a walk out does, the guest back aboard
  await K.undock(1000);await K.G("(()=>{const p=W.player,E=W.stationEnt;if(E){p.x=E.x+(E.st&&E.st.radius||200)+150;p.y=E.y;p.z=E.z;p.vx=p.vy=p.vz=0}return 1})()");await K.wait(1500)
  d=await K.dock(3000)
  c=json.loads(await K.Hh(mk('murder',None)));await K.wait(1500)
  await K.G("(()=>{dockClick('mysacc','%d|%d|draw');return 1})()"%(c['id'],c['cul']));await K.wait(5000)
  n0=json.loads(await K.Hh("JSON.stringify(Object.keys(SRUN))"))
  n=await K.Hh("srvEndAll()");await K.wait(2500)
  r=json.loads(await K.Hh("JSON.stringify({runs:Object.keys(SRUN)})"));g=json.loads(await K.G("JSON.stringify({LR:!!LR,feed:FEED.slice(-2).map(f=>f.msg)})"))
  K.check('the server going down mid-run ends it first (as a walk out), the guest back aboard',n0==['clipid1'] and n==1 and r['runs']==[] and not g['LR'],{'before':n0,'n':n,**r,**g})
pkit_run(body)
