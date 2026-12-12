# A guest through the real galaxy server (pkit.py): Act II's ruin steps as Matt asked (12 Dec 2026: "Get a scout. Find a ruin or a
# wreck and explore it on foot, get the cached artifact in the last chest and bring it back to a station"; src/persist/1130_ruinstory.js).
# A Scout finds a Small ruin, goes in on foot (the server runs the walk), takes the artifact from the last chest (the step counts),
# leaves the way in (the artifact is in the ship's hold), docks and sells it (the next step counts). Ledger exact throughout.
#   python3 tools/tests/persist_ruinstory.py     (build test/index.html first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
H="S.pilots.clipid1"
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  await K.Hh(f"(()=>{{const P={H};const X=pxOf(P);X.plv=5;const St=stOf(P);for(const s of ACTS[0].steps)St.done[s[0]]=S.T;St.acts[1]=S.T;for(const id of['ii_land','ii_survey'])St.done[id]=S.T;return 1}})()")
  await K.Hh(f"(()=>{{const P={H};P.cls='scout';P.fit=null;fitOf(P);return 1}})()");await K.wait(2500)
  await K.G("(()=>{S.player.cls='scout';S.player.fit=null;fitOf(S.player);return 1})()")
  j=await K.G("stHtml(S.player)")
  K.check('journal: the ruin step in four parts','1. Get a Scout.' in j and '3. Go in on foot.' in j and '4. Take the artifact from the last chest.' in j and 'explore it on foot' in j,'')
  await K.undock();await K.wait(2000)
  await K.Hh("(()=>{S.ledger0=ledger();return 1})()")
  sid=(await GJ("JSON.stringify({s:S.player.sector})"))['s']
  r=await HJ(f"(()=>{{const s=ruL().find(s=>s.sid==={json.dumps(sid)}&&!s.spent&&!s.pool&&!s.hidden&&s.sz==='S'&&Object.keys(s.loot).some(k=>k.startsWith('a_')));if(!s)return '{{}}';s.found.clipid1=1;const q=ruPos(s);return JSON.stringify({{id:s.id,x:q.x,y:q.y,z:q.z,arts:Object.keys(s.loot).filter(k=>k.startsWith('a_'))}})}})()")
  K.check('a Small ruin with an artifact, found by the guest',r.get('id') is not None,r)
  await K.wait(3000)
  await K.G(f"""(()=>{{clearInterval(window.__hold);const p=W.player,sid=W.sid;window.__hold=setInterval(()=>{{p.x={r['x']}+120;p.z={r['z']};p.y=PF.Y+pfH(sid,p.x,p.z)+40;p.vx=p.vy=p.vz=0}},30);return 1}})()""")
  await K.wait(1500)
  n=await GJ("JSON.stringify({near:wkNearWreck()})")
  K.check('beside the ruin the guest can go in on foot',n['near'] and n['near'].get('ru')==r['id'],n)
  await K.G("clearInterval(window.__hold)")
  await K.G("(()=>{asbKey();return 1})()");await K.wait(5000)
  sr=await HJ("JSON.stringify({runs:Object.keys(SRUN)})")
  K.check('the server runs the walk','clipid1' in sr['runs'],sr)
  # the last chest holds the artifact; take it (the server checks the guest is at the chest: move the guest's body there)
  c=await HJ(f"(()=>{{const H=SRUN.clipid1.H,M=H.mis,li=M.lay.caches.findIndex(c=>c.last);const items=wkCacheInv(M.src[li]).map(x=>x[1]);const s=H.st.find(q=>q.wkCache===li||q.helm);for(const f of H.bd.foes)f.dead=true;return JSON.stringify({{li,items,x:s.x,z:s.z}})}})()")
  K.check('the last chest holds the artifact',any(k.startswith('a_') for k in c['items']),c)
  art=[k for k in c['items'] if k.startswith('a_')][0]
  await K.Hh(f"(()=>{{const H=SRUN.clipid1.H;H.x={c['x']};H.z={c['z']};H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1}})()")
  await K.G(f"(()=>{{const H=LR;H.x={c['x']};H.z={c['z']};H.room=bdRoomAt(H,H.x,H.z)||H.room;netSend({{t:'wkt',ci:{c['li']},a:'{art}|1'}});return 1}})()");await K.wait(2500)
  t=await HJ(f"(()=>JSON.stringify({{bag:{H}.wkBag||{{}},ev:stCt({H},'artcache'),done:!!stOf({H}).done.ii_dig}}))()")
  K.check('taking the artifact from the last chest counts',t['ev']>=1 and art in t['bag'],t)
  # out the way in
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;return 1})()");await K.wait(1200)
  await K.G("(()=>{const H=LR,s=H.st.find(x=>x.retreat);H.site.use(H,s);return 1})()");await K.wait(4000)
  o=await HJ(f"(()=>JSON.stringify({{runs:Object.keys(SRUN),cargo:{H}.cargo['{art}']||0,bag:{H}.wkBag||{{}}}}))()")
  K.check('out the way in: the artifact is in the ship\'s hold',not o['runs'] and o['cargo']>=1 and art not in o['bag'],o)
  for i in range(12):
    await K.wait(1000);dn=await HJ(f"(()=>JSON.stringify({{d:!!stOf({H}).done.ii_dig}}))()")
    if dn['d']:break
  K.check('Act II: the ruin step is done',dn['d'],dn)
  await K.ledger('after the walk')
  j=await K.G("stHtml(S.player)")
  K.check('journal: the sell step says to sell it at a station','Bring the artifact back to a station' in j,'')
  print('docked:',await K.dock())
  res=await K.act('sell',art+':1',3000);print('sell:',res)
  h=await HJ(f"(()=>JSON.stringify({{n:stCt({H},'artsold')}}))()")
  K.check('selling it at the station counts',h['n']>=1,(h,res))
  await K.ledger('after the sale')
pkit_run(body,gport='hp',gfac='halcyon')
