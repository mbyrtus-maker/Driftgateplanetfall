# A guest through the real galaxy server (pkit.py): launching from a planet's ports and pads (Matt, 13 Dec 2026: "Space ports
# and pads should never launch you into mountains they should turn your ship to an open direction and launch you up first then
# forward"; src/persist/1424_padlaunch.js). For each kind of launch (a Metropolis's Spaceport and Market deck, its Shipyard and
# Exchange tower bays, a rig, and a hidden market set at the foot of the planet's highest peak facing it) the guest lands, launches
# and flies on hands-off for 5 s; the test samples the ship and checks it never comes near the ground or a building, climbs
# straight up before going forward, and that the server's copy of the ship followed it without damage.
#   python3 tools/tests/persist_padlaunch.py     (build test/index.html first: python3 tools/build.py --persist)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
SAMPLER=r"""(()=>{window.__S=[];clearInterval(window.__SI);window.__SI=setInterval(()=>{try{const p=W.player,A=W.coAnim,r=(p.st&&p.st.radius)||12;
  __S.push({t:+performance.now().toFixed(0),x:p.x,y:p.y,z:p.z,cl:p.y-PF.Y-plTop(W.sid,p.x,p.z,plGrid(W.sid))-r,ph:A?(A.t<A.t0?'out':A.t<A.t0+A.tc?'up':'fwd'):'free',pl:!!(A&&A.pl),hull:p.hull})}catch(e){__S.push({err:e.message})}},100);return 1})()"""
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  r=await HJ("""(()=>{const P=S.pilots.clipid1;let c=(S.cols||[]).find(c=>c.sid===P.sector&&!hostile(P.sworn||'player',c.owner));if(!c)return JSON.stringify({none:1,sec:P.sector});
    c.stage=3;return JSON.stringify({col:c.id,sid:c.sid,owner:c.owner})})()""")
  K.check('a friendly colony in the guest\'s system',r.get('col') is not None,r)
  col=r['col']
  await K.G("(()=>{if(S.player.docked)undock();return 1})()")
  await K.wait(8000)
  g=await GJ(f"""(()=>{{const c=coById({json.dumps(col)});c.stage=3;const p=W.player;pfToSurf(p);coBuild(c);const P=coPads(c);
    // before: how many of the galaxy's colony spaceports had a fixed heading that met higher ground than the 260 m lift
    let bad=0,n=0;for(const C of S.cols||[]){{if(!PLANETS[C.sid])continue;const q=coPad(C),a=coRnd(C.id,8,8)*TAU;n++;if(PF.Y+plNeed(C.sid,q.x,q.z,Math.sin(a),Math.cos(a),null,90)+12>q.y+260)bad++}}
    return JSON.stringify({{pads:P.map(x=>[x.k,!!x.bay]),bad,n}})}})()""")
  print('   pads',g['pads'],' old fixed heading into higher ground at',g['bad'],'of',g['n'],'colony spaceports',flush=True)
  K.check('a Metropolis: Spaceport, Market deck and two tower bays',[k for k,_ in g['pads']]==['port','market','yard','exch'] and g['pads'][2][1] and g['pads'][3][1],g)
  ONLY=os.environ.get('ONLY','')
  async def fly(label,start_js,secs=70):
    if ONLY and label.split(' ')[0] not in ONLY.split(','):return
    await K.G(SAMPLER)
    s=await GJ(start_js)
    if s.get('skip'):print('   skip',label,s,flush=True);return
    for i in range(secs*2):
      await K.wait(500)
      if await K.G("!W.coAnim"):break
    await K.wait(5000)
    S=json.loads(await K.G("(()=>{clearInterval(__SI);return JSON.stringify(__S)})()"))
    errs=[x for x in S if 'err' in x]
    S=[x for x in S if 'err' not in x]
    up=[x for x in S if x['ph']=='up'];fw=[x for x in S if x['ph']=='fwd'];fr=[x for x in S if x['ph']=='free']
    y0=S[0]['y'] if S else 0
    air=[x for x in S if x['ph'] in('fwd','free') or (x['ph']=='up' and x['y']-y0>=40)]
    mn=min(x['cl'] for x in air) if air else -1
    if os.environ.get('DBG'):print('   worst',min(air,key=lambda x:x['cl']) if air else None,'phases',[(x['ph'],round(x['y']-y0),round(x['cl'])) for x in S][::3],flush=True)
    drift=max((((x['x']-up[0]['x'])**2+(x['z']-up[0]['z'])**2)**.5 for x in up),default=-1)
    rise=(up[-1]['y']-up[0]['y']) if up else 0
    hull0,hull1=S[0]['hull'],S[-1]['hull']
    h=await HJ("(()=>{const e=MP.rp.clipid1,P=S.pilots.clipid1;return JSON.stringify(e?{x:e.x,y:e.y,z:e.z,hull:e.hull,docked:P.docked||null}:{none:1,docked:P.docked||null})})()")
    gp=await GJ("JSON.stringify({x:W.player.x,y:W.player.y,z:W.player.z,docked:S.player.docked||null})")
    sd=((h.get('x',1e9)-gp['x'])**2+(h.get('y',1e9)-gp['y'])**2+(h.get('z',1e9)-gp['z'])**2)**.5
    print(f'   {label}: start {s}  min clearance {mn:.0f} m, climbed {rise:.0f} m with {drift:.1f} m drift, {len(fw)} forward and {len(fr)} free samples, {len(S)} samples, last {S[-1] if S else None}, hull {hull0:.0f}->{hull1:.0f}, server {sd:.0f} m off',flush=True)
    K.check(f'{label}: no sampling errors',not errs,errs[:3])
    K.check(f'{label}: never closer than 25 m to the ground or a building once off the pad',mn>25,mn)
    K.check(f'{label}: climbs straight up first (rises 200 m or more, under 2 m sideways)',rise>=200 and 0<=drift<2,(rise,drift))
    K.check(f'{label}: then flies out',len(fw)>5 and len(fr)>5,(len(fw),len(fr)))
    K.check(f'{label}: no damage',hull1>=hull0-0.5,(hull0,hull1))
    K.check(f'{label}: the server\'s copy of the ship is with the guest, in flight',sd<400 and not h.get('docked') and not gp['docked'],(sd,h,gp))
  for i,k in enumerate(['port','market','yard','exch']):
    if ONLY and k not in ONLY.split(','):continue
    g=await GJ(f"""(()=>{{const c=coById({json.dumps(col)}),q=coPads(c)[{i}],p=W.player;let n=[0,1];if(q.bay)n=LBY_N[q.bay.f];p.x=q.x+n[0]*(q.bay?120:60);p.y=q.y+(q.bay?0:60);p.z=q.z+n[1]*(q.bay?120:60);p.vx=p.vy=p.vz=0;
      const ok=coDock(c);return JSON.stringify({{ok,pad:W.coPadI}})}})()""")
    K.check(f'{k}: the guest starts the landing',g.get('ok') and g.get('pad')==i,g)
    for _ in range(30):
      await K.wait(1000)
      if await K.G("!W.coAnim"):break
    await K.wait(3000)
    h=await HJ("(()=>{const P=S.pilots.clipid1;return JSON.stringify({docked:P.docked,pad:P.colPad})})()")
    K.check(f'{k}: landed, on the server too',h.get('docked')=='col' and h.get('pad')==i,h)
    await fly(k,"(()=>{undock();const A=W.coAnim;return JSON.stringify(A?{pl:!!A.pl,bay:!!A.lb,climb:Math.round(A.y1-A.y0),yaw:Math.round(A.yaw*57.3)}:{none:1})})()")
  # a hidden market at the foot of the planet's highest peak, the ship facing the peak
  await fly('hidden market under the peak',"""(()=>{const sid=W.sid,g=pfGrid(sid);let bi=-1;for(let k=0;k<g.h.length;k++){const x=-PF.HALF+(k%g.n1)*g.cell,z=-PF.HALF+((k/g.n1)|0)*g.cell;if(Math.abs(x)<PF.EDGE-2000&&Math.abs(z)<PF.EDGE-2000&&(bi<0||g.h[k]>g.h[bi]))bi=k}const i=bi%g.n1,j=(bi/g.n1)|0,px=-PF.HALF+i*g.cell,pz=-PF.HALF+j*g.cell;
    let a=0,H=null;for(let t=0;t<16&&!H;t++){a=t/16*TAU;const x=px+Math.sin(a)*700,z=pz+Math.cos(a)*700;if(Math.abs(x)<PF.EDGE-800&&Math.abs(z)<PF.EDGE-800)H={x:Math.round(x),z:Math.round(z),stock:{},kit:{},t:S.T}}
    if(!H)return JSON.stringify({skip:'peak at the edge'});S.hmk=S.hmk||{};S.hmk[sid]=H;const p=W.player,gy=coGround(sid,H.x,H.z);p.x=H.x;p.y=PF.Y+gy+30;p.z=H.z;faceInstant(p,px-H.x,0,pz-H.z);p.vx=p.vy=p.vz=0;
    S.player.docked='hmk';S.player.hmSid=sid;undock();const A=W.coAnim;return JSON.stringify(A?{peak:Math.round(g.h[bi]),ground:Math.round(gy),climb:Math.round(A.y1-A.y0),turned:Math.round(Math.abs(((A.yaw-Math.atan2(px-H.x,pz-H.z))*57.3+540)%360-180))}:{none:1})})()""")
  # a rig on the planet's first site, if it has one
  await fly('rig',"""(()=>{const sid=W.sid,s=prSites(sid)[0];if(!s)return JSON.stringify({skip:'no rig sites'});S.rigs=S.rigs||[];const R={id:'tstrig',sid,i:0,owner:'player',kit:{},silo:{}};S.rigs.push(R);
    const q=prRigPos(R),p=W.player;p.x=q.x;p.y=q.y+40;p.z=q.z;p.vx=p.vy=p.vz=0;S.player.docked='rig';S.player.rigId='tstrig';undock();S.rigs=S.rigs.filter(x=>x!==R);const A=W.coAnim;return JSON.stringify(A?{climb:Math.round(A.y1-A.y0)}:{none:1})})()""")
pkit_run(body,gport='hp')
