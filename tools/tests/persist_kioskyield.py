# A kiosk gives way to the person you face (1844_kioskyield.js; Matt, 21 Dec 2026), through the real galaxy server: a guest
# docks at a power's station and walks its decks. At every kiosk with someone (or something) else to use within reach of its
# pad, standing on the pad and looking at them gives F to them, and looking back at the kiosk gives F to the kiosk.
#   python3 tools/tests/persist_kioskyield.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
PROBE="""(()=>{const H=LR;if(!H||!H.st)return JSON.stringify({err:'not walking'});const x0=H.x,z0=H.z,y0=H.y,yw=H.yaw,m0=H.mode,out=[];H.mode='walk';
  try{for(const k of H.st.filter(s=>s.kiosk)){H.x=k.x;H.z=k.z;H.y=k.y;
    const others=H.st.filter(s=>s!==k&&!s.kiosk&&Math.abs(s.y-k.y)<=1.4&&hyp(s.x-k.x,s.z-k.z)<LRM.use);
    H.yaw=Math.atan2(k.a[0]-H.x,k.a[1]-H.z);const atK=lrNear();
    for(const s of others){const a=s.a||[s.x,s.z];H.yaw=Math.atan2(a[0]-H.x,a[1]-H.z);const n=lrNear();out.push({k:k.id,s:s.id,name:s.name,got:n&&n.id,ok:n===s,kOk:atK===k})}
    if(!others.length){H.yaw=Math.atan2(k.a[0]-H.x,k.a[1]-H.z);out.push({k:k.id,alone:1,kOk:lrNear()===k})}}}
  finally{H.x=x0;H.z=z0;H.y=y0;H.yaw=yw;H.mode=m0}
  return JSON.stringify(out)})()"""
async def body(K):
  sid=await K.Hh("(()=>{const P=S.pilots.clipid1;const L=Object.values(S.stations).filter(R=>R&&R.hull>0&&['halcyon','ostrova','varkesh'].includes(R.owner)&&R.kind!=='depot'&&!R.pst);L.sort((a,b)=>HOP[P.sector][a.sid]-HOP[P.sector][b.sid]);return L[0].sid})()")
  await K.undock(2500)
  ok=await K.goto(sid);K.check('the guest flies to a power\'s station ('+sid+')',ok)
  d=await K.dock(3500);K.check('and docks there (on the server)',d=='station',d)
  await K.G("(()=>{htLock=function(){};if($('dock').hidden)openDock('home');dockClick('depotwalk','');return 1})()");await K.wait(3000)
  r=json.loads(await K.G(PROBE))
  K.check('the guest is walking the station',isinstance(r,list) and len(r)>0,r)
  pairs=[q for q in r if not q.get('alone')]
  K.check(f'{len(pairs)} use points lie within reach of a kiosk pad',len(pairs)>=1,r)
  bad=[q for q in pairs if not q['ok']]
  K.check('looking at each of them from the pad gives F to them, not the kiosk',not bad,bad)
  K.check('looking at the kiosk from its pad still gives F to the kiosk',all(q['kOk'] for q in r),[q for q in r if not q['kOk']])
  print(json.dumps(pairs,indent=0)[:1500])
pkit_run(body)
