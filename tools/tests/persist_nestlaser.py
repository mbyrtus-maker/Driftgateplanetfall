# Lasers burn Brood nests, a corvette's gunners fire at them, and the Brood a nest calls really attack (Matt, 25 Dec 2026;
# src/persist/2096_nestlaser.js, 1595_nestdef.js). A guest in a corvette through the real galaxy server, low over a planet with creep.
#   python3 tools/tests/persist_nestlaser.py     [guns|call]   (one half or, by default, both; build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
PART=sys.argv[1] if len(sys.argv)>1 else ''
RST="(()=>{S.ledger0=ledger();return 1})()"
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  await K.undock();await K.wait(2000)
  sid=await K.G("(()=>{const ok=s=>PLANETS[s]&&!pfGas(s);if(ok(S.player.sector))return S.player.sector;return Object.keys(PLANETS).filter(ok).sort((a,b)=>HOP[S.player.sector][a]-HOP[S.player.sector][b])[0]})()")
  K.check('the guest reaches a system with a planet',await K.goto(sid),sid);q=json.dumps(sid)
  await K.Hh("runAs('clipid1',()=>devCvMe('halcyon',['weapons','payload','weapons']))");await K.wait(2000)
  await K.G("(()=>{if(S.player.docked)undock();return 1})()");await K.wait(3000)
  r=await HJ(f"""(()=>{{const sid={q},w=pwOf(sid);w.creep=.3;w.cs=crpSeed(sid);w.nk={{}};w.nh={{}};const L=crpNests(sid,w);inW(WORLDS[sid],()=>{{for(const e of W.ents)if(e.type==='ship'&&e.side==='brood'&&e.npc)e.alive=false}});
    S.wx={{}};NDF.dmg=0;return JSON.stringify({{n:L.length,i:L[0].i}})}})()""");ni=r['i'];await K.wait(3500)
  # hold the guest's corvette 600 m from the nest in clear view of it, its nose on the nest
  a=await K.G(f"""(()=>{{let b=null;window._up=0;window._tgt=()=>ntList({q}).find(x=>x.i=={ni});window._put=function(){{const n=_tgt(),p=W.player,sid={q};if(!n)return 0;
    if(!b)for(let a=0;a<24&&!b;a++){{const x=n.x+Math.cos(a/24*TAU)*600,z=n.z+Math.sin(a/24*TAU)*600,y=PF.Y+coGround(sid,x,z)+110;if(pfLOS({{x:n.x,y:n.y+16,z:n.z}},{{x,y,z}}))b={{x,y,z}}}}
    if(!b)return -1;Object.assign(p,b);p.vx=p.vy=p.vz=0;p.pfHover=true;p.energy=p.st.eCap;qLook(n.x-p.x,n.y-p.y+_up,n.z-p.z,0,1,0,p.q);return 1}};setInterval(()=>{{try{{__dg.ev('_put()')}}catch(e){{}}}},15);return _put()}})()""")
  await K.wait(3000);a=await K.G('_put()');await K.Hh(RST);K.check('the guest hovers by the nest in a corvette',a==1 and await K.Hh("MP.rp.clipid1.cls")=='corvette',a)
  hp=lambda:K.Hh(f"ntHp(ntObj({q},crpNests({q},S.pw[{q}]).find(x=>x.i=={ni})||{{i:{ni},x:0,z:0}}))")
  heal=f"(()=>{{const w=S.pw[{q}];w.nh={{}};w.nk={{}};w.creep=.3;return 1}})()"
  if PART!='call':await guns(K,HJ,q,ni,hp,heal)
  if PART!='guns':await call(K,HJ,q,ni)
async def guns(K,HJ,q,ni,hp,heal):
  # the helm's laser, with the guest's own trigger; gunners told to hold
  await K.Hh("(()=>{const P=S.pilots.clipid1;P.cvHold=true;P.fit.w=P.fit.w.map(()=>'laser');P.wpn='laser';return 1})()")
  await K.G("(()=>{const P=S.player;P.cvHold=true;P.fit.w=P.fit.w.map(()=>'laser');P.wpn='laser';W.tgt=null;return 1})()");await K.wait(1200);await K.Hh(RST)
  async def trig(ms):
    h0=await hp();await K.G("(()=>{keys.Space=true;return 1})()");await K.wait(ms);await K.G("(()=>{keys.Space=false;return 1})()");await K.wait(500);return h0,await hp()
  # 200 m off the nose the same laser must miss
  await K.G("_up=300,1");await K.wait(500);h=await trig(1500);K.check('a laser aimed over the nest does nothing',h[0]==h[1],h);await K.G("_up=0,1");await K.wait(500)
  h=await trig(2500);K.check('the corvette\'s own laser burns the nest',h[1]<h[0]-.02,h)
  # AI gunners: hold fire keeps them quiet; released, each gun fires at the targeted nest
  await K.G("(()=>{W.tgt={kind:'nest',ref:_tgt()};return 1})()");await K.wait(1500)
  await K.Hh(heal);h0=await hp();await K.wait(1500);K.check('Hold Fire holds the gunners',await hp()==h0)
  K.check('the server knows the targeted nest',str(await K.Hh("MP.cvtg.clipid1")).startswith('nest:'))
  for g in('laser','pdl','cannon','pdg','flak','mbc'):
    # each gun one step at a time on the server, straight at the nest from a socket that faces it, targeted and not
    d=await HJ(f"""(()=>{{const o={{}};inW(WORLDS[{q}],()=>runAs('clipid1',()=>{{const e=MP.rp.clipid1,n=ntList({q}).find(x=>x.i=={ni}),keep={{x:e.x,y:e.y,z:e.z,q:{{...e.q}}}};const S0a=cvSock(e,0);const P=S.pilots.clipid1;P.cvo=['{g}',null,'{g}'];P.cvo2=['{g}',null,'{g}'];
      e.x=n.x+(e.x-n.x)*.7;e.z=n.z+(e.z-n.z)*.7;const face=(()=>{{for(let k=0;k<64;k++){{e.q=qLook(Math.cos(k),Math.sin(k*1.7)*.6,Math.sin(k),Math.sin(k*.9),Math.cos(k*.9),0,q0());const s=cvSock(e,0);if(cvArc(s,n.x,n.y,n.z)&&s.nx*(n.x-s.x)+s.ny*(n.y-s.y)+s.nz*(n.z-s.z)>200)return 1}}return 0}})();
      for(const tg of[1,0]){{const w=S.pw[{q}];w.nh={{}};const c=MP.cvtg.clipid1;if(!tg)MP.cvtg.clipid1=null;const sh=W.shots;W.shots=[];const G={{cd:0}};cvgLend(e,P,()=>{{for(let k=0;k<12;k++){{G.cd=0;cvGun(e,0,cvSock(e,0),G,.05)}}}});
        const fl=W.cvgF;for(let k=0;k<60;k++){{shotsUpdate(1/30);if(W.cvgF)for(let j=W.cvgF.length-1;j>=0;j--){{const s=W.cvgF[j];s.x+=s.vx/30;s.y+=s.vy/30;s.z+=s.vz/30;s.fuse-=1/30;if(s.fuse<=0){{W.cvgF.splice(j,1);cvgnBurst(s)}}}}}}
        o[tg?'tg':'free']=Math.round((1-Math.min(1,(w.nh[{ni}]==null?420:w.nh[{ni}])/420))*420)+((w.nk[{ni}]||0)>S.T?420:0);o[tg?'tgAny':'any']=Object.keys(w.nh).length;w.nk={{}};w.creep=.3;W.shots=sh;MP.cvtg.clipid1=c}}o.face=face;Object.assign(e,keep)}}));return JSON.stringify(o)}})()""")
    K.check(f'the Weapons Bay\'s {g} burns a targeted nest',d['tg']>0,d)
    K.check(f'{g}, nest not targeted: '+('holds' if g=='mbc' else 'fires at the nearest'),(d['any']==0)==(g=='mbc'),d)
  # the seat's lasers
  for g in('laser','pdl'):
    d=await HJ(f"""(()=>{{let o={{}};inW(WORLDS[{q}],()=>runAs('clipid1',()=>{{const e=MP.rp.clipid1,P=S.pilots.clipid1,n=ntList({q}).find(x=>x.i=={ni}),kq={{...e.q}};S.pw[{q}].nh={{}};P.cvo=['{g}',null,'{g}'];
      for(let k=0;k<64;k++){{e.q=qLook(Math.cos(k),Math.sin(k*1.7)*.6,Math.sin(k),Math.sin(k*.9),Math.cos(k*.9),0,q0());const s=cvSock(e,0);if(cvArc(s,n.x,n.y,n.z)&&s.nx*(n.x-s.x)+s.ny*(n.y-s.y)+s.nz*(n.z-s.z)>200)break}}
      const s=cvSock(e,0),l=localAim(e,n.x-s.x,n.y-s.y,n.z-s.z),G={{i:0,k:'weapons',yaw:l.yaw,pitch:l.pitch,cd:0}},sp=keys.Space;keys.Space=true;cvgLend(e,P,()=>{{for(let k=0;k<4;k++){{G.cd=0;cvSeatFire(e,G,.02)}}}});keys.Space=sp;o={{h:ntHp(n)}};e.q=kq}}));return JSON.stringify(o)}})()""")
    K.check(f'the gunner\'s seat {g} burns the nest',d['h']<1,d)
  # the Payload Bay: spends its load on a nest only when it is targeted
  d=await HJ(f"""(()=>{{const o={{}};inW(WORLDS[{q}],()=>runAs('clipid1',()=>{{const e=MP.rp.clipid1,P=S.pilots.clipid1,n=ntList({q}).find(x=>x.i=={ni}),kq={{...e.q}};
    for(let k=0;k<64;k++){{e.q=qLook(Math.cos(k),Math.sin(k*1.7)*.6,Math.sin(k),Math.sin(k*.9),Math.cos(k*.9),0,q0());const s=cvSock(e,1);if(cvArc(s,n.x,n.y,n.z)&&s.nx*(n.x-s.x)+s.ny*(n.y-s.y)+s.nz*(n.z-s.z)>200)break}}
    for(const tg of[0,1]){{const c=MP.cvtg.clipid1;if(!tg)MP.cvtg.clipid1=null;const m0=W.missiles.length,l0=cvPayN(cvBayLoad(P,1));cvgLend(e,P,()=>cvPayload(e,1,cvSock(e,1),{{cd:0}},.05));o[tg?'tg':'free']=[l0-cvPayN(cvBayLoad(P,1)),W.missiles.slice(m0).filter(m=>m.tgt===n).length];MP.cvtg.clipid1=c}}e.q=kq}}));return JSON.stringify(o)}})()""")
  K.check('the Payload Bay fires at a targeted nest, never at one not targeted',d['free'][0]==0 and d['tg'][0]==1 and d['tg'][1]>0,d)
async def call(K,HJ,q,ni):
  # the scream: ships from the gate's space side and from the far side of the surface come and hit the guest
  r=await HJ(f"""(()=>{{const sid={q},w=S.pw[sid];w.nh={{}};NDF_S[sid].nh={{}};NDF_S[sid].callT=-1e9;const ids=[];inW(WORLDS[sid],()=>{{const p=MP.rp.clipid1;devLedger(()=>{{for(let k=0;k<4;k++){{const e=makeNPC(k%2?'raider':'patrol','brood','striker',2,{{}},'stock:brood'),G=pfGeo(sid),g=G.ring,n=G.n;
      if(k<2){{e.x=g.x-n.x*900+k*60;e.y=g.y-n.y*900;e.z=g.z-n.z*900}}else{{e.x=p.x+(p.x>0?-1:1)*(3500+k*100);e.z=p.z;e.y=PF.Y+pfH(sid,e.x,e.z)+300}}W.ents.push(e);ids.push(e.id)}}}})}});
    globalThis._b=ids;globalThis._dm={{}};const o=damageShip;damageShip=function(e,d,s,at){{if(e&&e.rp==='clipid1'&&at&&at.src&&_b.includes(at.src.id)){{_dm[at.src.id]=(_dm[at.src.id]||0)+d;return}}return o.apply(this,arguments)}};S.pilots.clipid1.cvHold=true;globalThis._dead=[];const ks=killShip;killShip=function(e,by,at){{if(_b.includes(e.id))_dead.push([e.id,String(by),Math.round(e.y-PF.Y-pfH(sid,e.x,e.z)),(new Error).stack.split('\\n').slice(2,6).map(x=>x.trim().split(' ')[1]).join('<')]);return ks.apply(this,arguments)}};S.ledger0=ledger();return JSON.stringify(ids)}})()""")
  await K.wait(400);await K.Hh(f"(()=>{{const w=S.pw[{q}];w.nh[{ni}]=380;return 1}})()")
  await K.wait(1500);await K.Hh(f"(()=>{{for(const e of WORLDS[{q}].ents)if(_b.includes(e.id))e.life=400;return 1}})()")   # past the age a patrol gives up and leaves
  went=set();back=0;near={}
  for k in range(60):
    await K.wait(1000)
    b=await HJ(f"(()=>{{const w=WORLDS[{q}],p=MP.rp.clipid1;return JSON.stringify({{dm:_dm,b:w.ents.filter(e=>_b.includes(e.id)&&e.alive).map(e=>[e.id,pfIn(e)?1:0,Math.round(d3(e,p)),e.role])}})}})()")
    for i,s,d,role in b['b']:
      if s:went.add(i)
      elif i in went:back+=1
      near[i]=min(near.get(i,1e9),d)
    if k%6==0:print(k,b,flush=True)
    if len(b['dm'])==4 and k>40:break
  K.check('every ship the nest calls reaches the guest and hits them',len(b['dm'])==4,[b,near])
  K.check('none turns back through the gate on the way',back==0,back)
  print('lost',await K.Hh('JSON.stringify(_dead)'));K.check('none of them flies into the ground',await K.Hh("_dead.filter(x=>x[1]==='null').length")==0)
  await K.ledger('after the fight')
  await K.Hh(f"(()=>{{inW(WORLDS[{q}],()=>devLedger(()=>{{for(const x of W.ents)if(_b.includes(x.id))x.alive=false}}));return 1}})()")
pkit_run(body)
