# Beacons last 4 hours, AI scouts leave most held ones alone, and riskier systems pay more (Matt, 22 Dec 2026: "Beacons should
# stay flipped a lot longer" / "Beacons should also increase pay based on risk"; src/persist/1991_bcnpay.js), through the real
# galaxy server: a guest scout flips a beacon in a deep system, is paid by risk, keeps it past the old 2 minutes, and it lapses at 4 h.
#   python3 tools/tests/persist_bcnpay.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  await K.undock();await K.wait(2000)
  r=await HJ("""(()=>{const P=S.pilots.clipid1,sid=P.sector,B=S.beacons[sid];B.owner=null;B.by=null;B.sec=null;DEF[sid].kind='deep';
    P.cls='scout2';P.fit={cls:'scout2',w:[],u:[],g:[],ug:[]};runAs('clipid1',()=>refreshPlayerStats());const F=fitOf(P);let i=F.u.indexOf('bdev');if(i<0){i=F.u.findIndex(x=>!x);if(i<0)i=F.u.length;F.u[i]='bdev';F.ug[i]=1}
    P.intelFor='halcyon';S.bcnMis={halcyon:[],varkesh:[],ostrova:[]};S.ledger0=ledger();window.__f=[];{const o=payKey;payKey=function(k,f,n){const g=o.apply(this,arguments);if(k==='clipid1')__f.push([f,n,g]);return g}}
    window.sectorOwner0=sectorOwner(sid);return JSON.stringify({sid,B:[B.x,B.y,B.z],own:sectorOwner(sid),lock:BCN_LOCK,fade:BCN_FADE,hold:BCN_T,lim:BCN_RES_T,tiers:SECTOR_DEFS.reduce((a,d)=>{const t=bpkTier(d.id);(a[t]=a[t]||[]).push(d.kind);return a},{}),T:S.T})})()""")
  print('server',r,flush=True);sid=r['sid'];SJ=json.dumps(sid);B=r['B']
  K.check('lock 3 min, open 4 h, hold 10 s, pay 10 min',[r['lock'],r['fade'],r['hold'],r['lim']]==[180,14400,10,600],r)
  K.check('dens and hives are the top tier, deep and contested the middle',all(k not in('den','hive','deep','contested') for k in r['tiers'].get('0',[])) and 'den' not in r['tiers'].get('1',[]),r['tiers'])
  await K.G(f"(()=>{{DEF[{SJ}].kind='deep';return 1}})()");await K.wait(2000)
  chip=''
  for i in range(90):
    await K.G(f"(()=>{{const p=W.player;p.x={B[0]}+40;p.y={B[1]};p.z={B[2]};p.vx=p.vy=p.vz=0;return 1}})()");await K.wait(800)
    h=await HJ(f"JSON.stringify({{o:S.beacons[{SJ}].owner,by:S.beacons[{SJ}].by,f:__f}})")
    if h['o']:break
  print('flip',h,flush=True)
  K.check('the guest flips it for Halcyon',h['o']=='halcyon' and h['by']=='clipid1',h)
  K.check('a deep system pays 400 cr a flip',any(x[1]==400 and x[2]>0 for x in h['f']),h['f'])
  await K.wait(2000)
  g=await GJ("JSON.stringify(FEED.filter(f=>/Beacon in/.test(f.msg)).map(f=>f.msg))");print(g)
  K.check('the message says 4 hours and 19 cr a minute',any('within 4 hours' in m and '19 cr a minute' in m for m in g),g)
  # a minute's pay, 200 s after the flip (past the lock)
  await K.Hh(f"(()=>{{const B=S.beacons[{SJ}];__f.length=0;B.sec=B.T=B.byT=S.T-200;B.pay=S.T-61;beaconTick();bcnSend({SJ});return 1}})()")
  h=await HJ("JSON.stringify(__f)");K.check('a minute pays 19 cr, once',[x[1] for x in h]==[19],h)
  await K.wait(1500)
  g=await GJ(f"(()=>{{mapSel={SJ};renderMapSide();return JSON.stringify({{m:$('mapSide').innerText,chip:beaconChip()}})}})()");m=' '.join(g['m'].split());print(g['chip'],m[:900])
  K.check('the map says neutral in 3 h 5x min, 19 cr/min and what a flip pays','neutral in 3 h 5' in m and '19 cr/min' in m and '400 cr a flip' in m,m[:600])
  # pay stops 10 minutes after the last flip; the beacon does not
  h=await HJ(f"(()=>{{const B=S.beacons[{SJ}];__f.length=0;B.sec=B.T=B.byT=S.T-7200;B.pay=B.T+600;const o=sectorOwner;sectorOwner=()=>null;beaconTick();sectorOwner=o;return JSON.stringify({{o:B.owner,f:__f,st:bcnState(B)}})}})()")
  K.check('after 2 hours it is still held and pays nothing more',h['o']=='halcyon' and not h['f'],h)
  # AI flips: never from a power it is not hostile to; from an enemy yes; in view a scout holds off, then goes
  h=await HJ(f"""(()=>{{const B=S.beacons[{SJ}],oh=hostile;let hs=false;hostile=function(a,b){{if([a,b].includes('varkesh')&&[a,b].includes('halcyon'))return hs;return oh.apply(this,arguments)}};const R={{}};
    beaconFlip({SJ},'varkesh',null);R.peace=B.owner;
    inW(WORLDS[{SJ}],()=>{{const e=spawnScout({{id:99999,side:'varkesh',sector:{SJ},load:{{}}}},false);R.goalPeace=!!scoutBeaconGoal(e);R.flPeace=bcnFlipper(e);hs=true;const T0=S.T;let n=0;delete e.bpkAt;while(!scoutBeaconGoal(e)&&n<2000){{n++;e.bpkAt=0}}R.goalWar=n;R.flWar=bcnFlipper(e);despawn(e)}});
    beaconFlip({SJ},'varkesh',null);R.war=B.owner;hostile=oh;return JSON.stringify(R)}})()""");print(h)
  K.check('an AI scout leaves a beacon of a power it is not hostile to',h['peace']=='halcyon' and not h['goalPeace'] and not h['flPeace'],h)
  K.check('an AI scout takes an enemy\'s, in its own time',h['war']=='varkesh' and h['goalWar']<2000 and h['flWar'] and h['flWar']['side']=='varkesh',h)
  # lapse after 4 h, a mission's bounty by risk
  h=await HJ(f"""(()=>{{const B=S.beacons[{SJ}],R={{}},o=sectorOwner;sectorOwner=()=>null;B.sec=S.T-180-14401;beaconTick();sectorOwner=o;R.o=B.owner;
    SECTOR_DEFS.filter(d=>d.kind==='void').forEach((d,i)=>{{d.kind=['void','deep','den'][i%3]}});   // the opening's missions are all in safe space: spread the risks
    S.bcnMis={{halcyon:[],varkesh:[],ostrova:[]}};
    for(let i=0;i<400;i++){{for(const f in S.bcnMis)S.bcnMis[f]=S.bcnMis[f].slice(-2);bcnMissionsTick();for(const f in S.bcnMis)for(const m of S.bcnMis[f])if(m.rk){{const b=m.vs?350:250;(R[bpkTier(m.sid)]=R[bpkTier(m.sid)]||new Set()).add(m.reward/b)}}}}for(const k in R)if(R[k] instanceof Set)R[k]=[...R[k]];
    const l=ledger();R.cr=l.credits-S.ledger0.credits;return JSON.stringify(R)}})()""");print(h)
  K.check('it drops to neutral 4 hours after the lock',h['o'] is None,h)
  K.check('mission bounties follow the risk',all(all(abs(x-k)<.02 for x in h.get(t,[k])) for t,k in(('0',1),('1',1.6),('2',2.5))) and '1' in h and '2' in h,h)
  K.check('the credits stay exact',abs(h['cr'])<1e-6,h)
pkit_run(body,gcls='interceptor',gfac='varkesh',gport='ew')
