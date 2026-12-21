# Lie on the bunks, sit in the chairs (Matt, 21 Dec 2026; src/persist/1898_furseats.js), through the real galaxy server with two
# guests docked at one station. On foot: F at a bunk lies you down (the movement plays, then you are on it), the other pilot sees
# you lying on that bunk; F gets you up, back where you stood; a table's stool and a booth sit you, and the other pilot sees you
# seated. A corvette: getting up from the helm stands you out of the chair; a gunner's seat, a crew berth, the captain's bed, the
# window seat, the armchair and the desk (its console opens once you are down; a walking key stands you up); F at the helm sits
# you, then you fly. A capital's bridge: the command chair and the Helm chair sit you before their consoles open, and the bridge
# crew member in that chair stands aside. Screenshots go to $DG_OUT (default /tmp).
#   python3 tools/tests/persist_furseats.py     (build the test copy first: python3 tools/build.py --persist)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT','/tmp')
async def body(K):
  G,check=K.G,K.check
  async def G2(js):return await K.C2.evaluate("c=>__dg.ev(c)",js)
  async def GJ(js):return json.loads(await G(js))
  async def until(js,ms=15000,g=None):
    g=g or G
    for i in range(ms//300):
      if await g(js):return True
      await K.wait(300)
    return False
  async def shot(pg,n):await pg.screenshot(path=os.path.join(OUT,'furseats_'+n+'.png'))
  for g in (G,G2):check('a guest goes on foot at the station',await g("(()=>{drEnter();return !!LR})()"),'')
  kinds=await GJ("(()=>{const c={};for(const s of furSpots(LR))c[s.kind]=(c[s.kind]||0)+1;return JSON.stringify(c)})()")
  check('the station has bunks, stools, sofas and benches to use',all(kinds.get(k,0)>0 for k in('bunk','table','sofa','bench','booth','bar')),kinds)
  # stand by a free one of a kind, facing it
  async def goto(kind):
    return await GJ(f"""(()=>{{const H=LR,L=furSpots(H).filter(s=>s.kind==='{kind}'&&!s.up&&!s.link&&!furTaken(H,s));for(const sp of L)for(const d of[.9,1.1,1.3])for(let a=0;a<16;a++){{const an=a*Math.PI/8,x=sp.x+Math.sin(an)*d,z=sp.z+Math.cos(an)*d,f=lrFloorAt(H.Pl,x,z,sp.fy);
      if(f&&lrFreeAt(H,x,z,f.y)){{H.x=x;H.z=z;H.y=f.y;H.room=f.room;H.yaw=Math.atan2(sp.x-x,sp.z-z);H.pitch=-.2;const n=lrNear();return JSON.stringify({{ok:1,sp:[sp.x,sp.z,sp.fy],me:[x,z],near:n&&n.fur===sp}})}}}}return JSON.stringify({{ok:0}})}})()""")
  async def watch(sp,ps):
    await G2(f"(()=>{{const H=LR;for(const d of[3,2.5,3.5,2,4])for(let a=0;a<16;a++){{const an=a*Math.PI/8,x={sp[0]}+Math.sin(an)*d,z={sp[1]}+Math.cos(an)*d,f=lrFloorAt(H.Pl,x,z,{sp[2]});if(f&&lrFreeAt(H,x,z,f.y)){{H.x=x;H.z=z;H.y=f.y;H.room=f.room;H.yaw=Math.atan2({sp[0]}-x,{sp[1]}-z);H.pitch=-.3;return 1}}}}return 0}})()")
    L=[]
    for i in range(60):
      L=json.loads(await G2("JSON.stringify((LR.guests||[]).filter(n=>n.walker).map(n=>[n.name,n.ps||0,n.fig&&n.fig.act,+n.x.toFixed(2),+n.z.toFixed(2)]))"))
      if any(x[0]=='Clie' and x[1]==ps and x[2]==('lie' if ps==2 else 'sit') and abs(x[3]-sp[0])<.15 and abs(x[4]-sp[1])<.15 for x in L):return L,True
      await K.wait(500)
    return L,False
  # a bunk
  r=await goto('bunk');check('F at a bunk is "lie down"',r['ok'] and r['near'],r)
  await G("lrUse()");m=await GJ("JSON.stringify({mode:LR.mode,A:LR.furA&&1})");check('F starts the movement onto the bunk',m['mode']=='seat' and m['A'],m)
  ok=await until("!!(LR.mode==='seat'&&!LR.furA&&LR.fur&&LR.fur.k==='lie')");check('then you lie on it, looking up',ok,'')
  await K.wait(600);await shot(K.C,'1_lying_own_view')
  L,ok=await watch(r['sp'],2);check('the other pilot sees you lying on that bunk',ok,L)
  await K.wait(1200);await shot(K.C2,'2_lying_seen')
  me=r['me'];await G("lrUse()");ok=await until("!!(LR.mode==='walk'&&!LR.furA)")
  pos=await GJ("JSON.stringify({x:LR.x,z:LR.z})");check('F gets you up, back where you stood',ok and abs(pos['x']-me[0])<.01 and abs(pos['z']-me[1])<.01,pos)
  # a stool at a table, a booth
  for kind in('table','booth'):
    r=await goto(kind);check(f'F at a {kind} is "sit down"',r['ok'] and r['near'],r)
    await G("lrUse()");ok=await until("!!(LR.mode==='seat'&&!LR.furA)");check(f'you sit at the {kind}',ok,'')
    L,ok=await watch(r['sp'],1);check(f'the other pilot sees you seated at the {kind}',ok,L)
    await K.wait(1200);await shot(K.C2,f'3_seated_{kind}_seen');await shot(K.C,f'3_seated_{kind}_own_view')
    await G("(()=>{LR.keys={KeyW:true};return 1})()");ok=await until("!!(LR.mode==='walk'&&!LR.furA)");await G("(()=>{LR.keys={};return 1})()")
    check('a walking key stands you up',ok,'')
  for g in (G,G2):await g("(()=>{lrLeave(true);return 1})()")
  # ---- a corvette
  await K.Hh("runAs('clipid1',()=>devCvMe('freehold',['weapons','hangar','payload']))");await K.wait(2500)
  await G("(()=>{if(S.player.docked)undock();return 1})()");await K.wait(4000)
  await G("cvBrEnter()");r=await GJ("JSON.stringify({A:W.cvBr&&W.cvBr.furA&&W.cvBr.furA.then,fur:W.cvBr&&W.cvBr.fur&&W.cvBr.fur.id})")
  ok=await until("!!(W.cvBr&&!W.cvBr.furA&&!W.cvBr.fur)");check('getting up from the helm stands you out of the chair',r['A']=='up' and r['fur']=='helm' and ok,r)
  await G("(()=>{const B=W.cvBr;B.x=0;B.z=-3.9;B.yaw=Math.PI;B.pitch=0;return 1})()")
  r=await GJ("(()=>{const n=cvBrNear(),h=cvscSeats().length;cvBrUse();return JSON.stringify({near:n&&n.id,A:W.cvBr&&W.cvBr.furA&&W.cvBr.furA.then,crew:h,crew2:cvscSeats().length})})()")
  ok=await until("!!W.cvSeat");check("a gunner's seat sits you down (its AI gunner stands aside), then the gun is yours",r['A']=='use' and r['crew2']==r['crew']-1 and ok,r)
  await G("cvSeatLeave()");ok=await until("!!(W.cvBr&&!W.cvBr.furA&&!W.cvBr.fur)");check('out of the seat you stand up on the deck',ok,'')
  await G("(()=>{const B=W.cvBr;B.lv=1;B.cy=CVUP.y;B.x=-1.9;B.z=-2.95;B.yaw=-Math.PI/2;B.pitch=0;return 1})()")
  for sid,x,z,yaw in [('bunk',-1.9,-2.95,-1.57),('up_bed',-1.7,3.0,-1.5),('up_win',0,5.2,0),('arm',-1.8,4.6,-2),('up_desk',1.5,4.0,1.57)]:
    await G(f"(()=>{{const B=W.cvBr;B.x={x};B.z={z};B.yaw={yaw};B.pitch=0;return 1}})()")
    r=await GJ("(()=>{cvBrUse();const B=W.cvBr;return JSON.stringify({A:B.furA&&B.furA.then,fur:B.fur&&B.fur.id})})()")
    ok=await until("!!(W.cvBr&&!W.cvBr.furA&&W.cvBr.fur)");await K.wait(700);await shot(K.C,'4_corvette_'+sid)
    check(f'corvette {sid}: you lie or sit there',ok and r['fur'] and r['fur'].startswith(sid),r)
    if sid=='up_desk':
      check('the desk: its console opens once you are down',await G("cvConOpen()"),'')
      await G("cvConToggle(false)");await K.wait(300);check('closing it leaves you sitting',await G("!!W.cvBr.fur"),'')
      await G("(()=>{W.cvBr.keys={KeyS:true};return 1})()");ok=await until("!!(W.cvBr&&!W.cvBr.furA&&!W.cvBr.fur)");await G("(()=>{W.cvBr.keys={};return 1})()")
      check('a walking key stands you up',ok,'')
    else:
      await G("cvBrUse()");ok=await until("!!(W.cvBr&&!W.cvBr.furA&&!W.cvBr.fur)");check(f'corvette {sid}: F gets you up',ok,'')
  await G("(()=>{const B=W.cvBr;B.lv=0;B.cy=0;B.x=0;B.z=4.1;B.yaw=0;B.pitch=0;return 1})()")
  r=await GJ("(()=>{cvBrUse();return JSON.stringify({A:W.cvBr&&W.cvBr.furA&&W.cvBr.furA.then})})()")
  ok=await until("!W.cvBr");check('F at the helm sits you in the chair, then you fly',r['A']=='use' and ok,r)
  # ---- a capital's bridge
  cap=await K.Hh("(()=>{const P=S.pilots.clipid1;const t=runAs('clipid1',()=>makeEscort(P.faction,P.sector,{},'clipid1'));t.name='Seat Test';return t.id})()")
  await K.wait(2500)
  await K.Hh("""(()=>{const g=MP.rp.clipid1,w=worldOf(g);inW(w,()=>{const e=W.ents.find(x=>x.alive&&x.tok&&x.tok.id===%d);if(e){e.x=g.x+e.st.radius+500;e.y=g.y;e.z=g.z;e.vx=e.vy=e.vz=0}});return 1})()"""%cap)
  await K.wait(2500)
  seen=await G("""(()=>{const F=W.ents.find(e=>e.role==='frigate'&&e.alive&&e.tok&&e.tok.id===%d);if(!F)return 'no';enterBridge(F);return 'yes'})()"""%cap)
  check('aboard the escort\'s bridge',seen=='yes',seen);await K.wait(2500)
  await G("(()=>{const B=W.bridge;B.x=0;B.z=-3.4;B.yaw=0;sitChair();return 1})()")
  r=await GJ("JSON.stringify({A:W.bridge.furA&&W.bridge.furA.then,seat:W.bridge.seat,panel:W.bridge.panel})")
  ok=await until("!!(W.bridge&&!W.bridge.furA&&W.bridge.panel==='strat')");check('the command chair: you sit, then the console opens',r['A']=='strat' and not r['panel'] and ok,r)
  await G("closeConsole()");ok=await until("!!(W.bridge&&!W.bridge.furA&&!W.bridge.seat)");check('closing it stands you up',ok,'')
  await G("(()=>{const B=W.bridge;B.x=10;B.z=6.2;B.yaw=0;B.pitch=0;return 1})()")
  r=await GJ("(()=>{const n=bridgeNear();if(n)openConsole(n.id);return JSON.stringify({near:n&&n.id,A:W.bridge.furA&&W.bridge.furA.then})})()")
  ok=await until("!!(W.bridge&&!W.bridge.furA&&W.bridge.panel==='nav')");check("the Helm console sits you in its chair first",r['A']=='nav' and ok,r)
  await G("(()=>{$('fcon').hidden=true;return 1})()");await K.wait(800);await shot(K.C,'5_capital_helm_chair')
  await G("(()=>{$('fcon').hidden=false;closeConsole();return 1})()");ok=await until("!!(W.bridge&&!W.bridge.furA&&!W.bridge.furSeat)");check('closing it stands you up',ok,'')
  await G("(()=>{exitBridge();return 1})()");await K.wait(1500)
pkit_run(body,gfac='halcyon',gport='mw',two={'fac':'halcyon','cls':'interceptor','port':'mw'})
