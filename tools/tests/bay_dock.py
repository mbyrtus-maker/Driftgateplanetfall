# Driftgate Planetfall: the bay mouths are the docking points (2 Dec 2026). A headless check in the built game:
#  1. batteries and bays: on every escort, destroyer and the Ravager, no main battery stands on, beside or in the way out of
#     a bay mouth (battOf seats against bayDescs);
#  2. docking with a capital ship goes by its bay: out of range on the far side of the hull although near the hull, in range
#     at the mouth; the 5 s docking ends inside the bay, behind the field; leaving the bridge comes out along the bay's
#     way out; the autopilot comes round to the mouth (Halcyon Peregrine: bay at the stern; Ostrova Prism: bay under the
#     keel; Halcyon Sovereign: four bays);
#  3. a carrier's craft is taken aboard at a bay mouth, not off the far side of the hull;
#  4. a station: in range by its bay mouths, docking ends inside the bay, undocking starts inside it and comes out.
# Usage: flock /tmp/dgplanetfall-browser.lock python3 tools/tests/bay_dock.py [index.html]
import asyncio,json,os,sys
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__))
GAME='file://'+os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,'..','..','index.html'))
SETUP=r"""(()=>{const P=S.player;if(P.docked)undock();wkDescs=function(){return[]};window.__E=null;window.__pin=1;
 window.__clear=function(){for(const e of W.ents)if(e!==W.player&&e.type==='ship'){e.alive=false;if(e.tok)e.tok.dummy=1}W.ents=W.ents.filter(e=>e===W.player||e.type!=='ship'||e.alive);W.shots.length=0;W.missiles.length=0;W.bayFx=[];__E=null};
 window.__cap=function(side,kind){__clear();S.player.sworn=side;const mk={escort:makeEscort,destroyer:makeDestroyer,carrier:makeCarrier}[kind];let t;devLedger(()=>{t=mk(side,W.sid,{})});const e=W.ents.find(x=>x.alive&&x.tok===t);
   for(const k of W.ents)if(k!==e&&k!==W.player&&k.type==='ship')k.alive=false;W.ents=W.ents.filter(x=>x===W.player||x.type!=='ship'||x.alive);__E=e;e.x=1800;e.y=700;e.z=-2200;e.q.x=e.q.y=e.q.z=0;e.q.w=1;e.vx=e.vy=e.vz=0;return e};
 const wu=worldUpdate;worldUpdate=function(dt){const e=__E;if(e&&__pin){e.x=1800;e.y=700;e.z=-2200;e.q.x=e.q.y=e.q.z=0;e.q.w=1;e.vx=e.vy=e.vz=0;if(e.ai)e.ai.tgt=null}const p=W.player;if(p){p.hull=p.st.hull;p.alive=true}return wu.apply(this,arguments)};
 // the player at a point given in bay i's own frame: along its way out (f), to its right (r), up (u)
 window.__at=function(E,i,f,r,u){const w=bayWorld(E,i,{q:q0()}),p=W.player,rx=w.uy*w.nz-w.uz*w.ny,ry=w.uz*w.nx-w.ux*w.nz,rz=w.ux*w.ny-w.uy*w.nx;p.x=w.x+w.nx*f+rx*r+w.ux*u;p.y=w.y+w.ny*f+ry*r+w.uy*u;p.z=w.z+w.nz*f+rz*r+w.uz*u;p.vx=E.vx||0;p.vy=E.vy||0;p.vz=E.vz||0;return 1};
 // where the player is in the frame of the nearest bay of E: f along the way out, lat off its axis, d from the mouth
 window.__rel=function(E){const p=W.player,i=bayNearest(E,p),w=bayWorld(E,i,{q:q0()}),x=p.x-w.x,y=p.y-w.y,z=p.z-w.z,f=x*w.nx+y*w.ny+z*w.nz;return{i,f:+f.toFixed(1),lat:+Math.hypot(x-w.nx*f,y-w.ny*f,z-w.nz*f).toFixed(1),d:+Math.hypot(x,y,z).toFixed(1),w:+w.b.w.toFixed(1),h:+w.b.h.toFixed(1),c:+d3(E,p).toFixed(1)}};
 return 1})()"""
OVER=r"""(()=>{const out=[];for(const[side,kind]of[['halcyon','escort'],['halcyon','destroyer'],['varkesh','escort'],['varkesh','destroyer'],['ostrova','escort'],['ostrova','destroyer'],['brood','escort'],['brood','destroyer'],['pirate','carrier'],['freehold','escort'],['freehold','destroyer']]){
  let e;try{e=__cap(side,kind)}catch(x){out.push({ship:side+' '+kind,err:String(x).slice(0,80)});continue}const k=e.st.radius*1.25,D=bayDescs(e)||[],B=battOf(e),L=B?B.L:[],rows=[];
  D.forEach((b,bi)=>{const n=b.n,u=b.u,r=[u[1]*n[2]-u[2]*n[1],u[2]*n[0]-u[0]*n[2],u[0]*n[1]-u[1]*n[0]];L.forEach((m,mi)=>{const rb=m.s*k,len=BATT_G.len*m.s*k;let worst=null;
     // the turret's body, and points along its barrels at rest
     for(let t=0;t<=4;t++){const a=t/4*len,P=[m.p[0]*k,m.p[1]*k,m.p[2]*k+(m.r<0?-a:a)],v=[P[0]-b.p[0],P[1]-b.p[1],P[2]-b.p[2]],dn=v[0]*n[0]+v[1]*n[1]+v[2]*n[2],du=v[0]*u[0]+v[1]*u[1]+v[2]*u[2],dr=v[0]*r[0]+v[1]*r[1]+v[2]*r[2],rad=t?rb*.25:rb;
       const gr=Math.max(0,Math.abs(dr)-b.w*1.3-rad),gu=Math.max(0,Math.abs(du)-b.h*1.6-rad),lat=Math.hypot(gr,gu),on=lat<=0&&Math.abs(dn)<rb*1.6+b.h*.5,way=lat<=0&&dn>0&&dn<400;
       const gap=on||way?0:Math.hypot(lat,Math.max(0,-dn-rb,0));if(!worst||gap<worst.gap)worst={gap:+gap.toFixed(1),on,way,t}}
     rows.push({bay:bi,batt:mi,clear_m:worst.gap,on:worst.on,inWay:worst.way})})});
  out.push({ship:side+' '+kind,mdl:bayCapMdl(e),bays:D.length,batteries:L.length,bad:rows.filter(x=>x.on||x.inWay),min_clear_m:rows.length?Math.min(...rows.map(x=>x.clear_m)):null})}
 return JSON.stringify(out)})()"""
async def main():
  fails=[]
  def ck(ok,what):
    print(('  ok   ' if ok else '  FAIL ')+what,flush=True)
    if not ok:fails.append(what)
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':960,'height':600});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=90000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(3500)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    J=lambda c:ev(f"JSON.stringify({c})")
    await ev(SETUP)
    print('1. batteries and bays',flush=True)
    for r in json.loads(await ev(OVER)):
      if 'err' in r:print('  -    ',r);continue
      ck(not r['bad'],f"{r['ship']} ({r['mdl']}): {r['batteries']} batteries, {r['bays']} bay(s), nearest battery {r['min_clear_m']} m clear of a bay's collar and way out"+(' '+json.dumps(r['bad']) if r['bad'] else ''))
    print('2. docking with a capital ship',flush=True)
    for side,kind,name in (('halcyon','destroyer','Peregrine (bay at the stern)'),('ostrova','destroyer','Prism (bay under the keel)'),('halcyon','carrier','Sovereign (four bays)'),('varkesh','carrier','Bastille (three gates)')):
      print(' ',name,flush=True)
      info=json.loads(await ev(f"(()=>{{const e=__cap('{side}','{kind}'),D=bayDescs(e),k=e.st.radius*1.25;return JSON.stringify({{n:D.length,bays:D.map(b=>({{p:b.p.map(v=>+(v/k).toFixed(2)),n:b.n}})),R:k}})}})()"))
      print('    bays:',info['bays'],flush=True)
      # far side of the hull from bay 0: near the hull (inside the old range), beyond the bay's range
      far=json.loads(await ev("(()=>{const e=__E,p=W.player,w=bayWorld(e,0,{q:q0()}),k=e.st.radius*1.25;let dx=e.x-w.x,dy=e.y-w.y,dz=e.z-w.z;const l=Math.hypot(dx,dy,dz)||1;p.x=e.x+dx/l*(k+250);p.y=e.y+dy/l*(k+250);p.z=e.z+dz/l*(k+250);p.vx=p.vy=p.vz=0;const c=dockChoice(),r=__rel(e);return JSON.stringify({k:c&&c.k,old:d3(e,p)<k+320,r})})()"))
      ck(far['old'] and far['k']!='frigate',f"{name}: 250 m off the hull on the side away from the bay ({far['r']['d']} m from the nearest mouth): no dock offered (the old rule would have)")
      near=json.loads(await ev("(()=>{const e=__E;__at(e,0,180,40,10);const c=dockChoice();return JSON.stringify({k:c&&c.k,same:!!c&&c.e===e,r:__rel(e)})})()"))
      ck(near['k']=='frigate' and near['same'],f"{name}: 180 m out from the bay mouth: dock offered")
      ok=await ev("tryDock()");d0=json.loads(await J("{b:W.docking&&W.docking.berth,bay:W.docking&&W.docking.bayIn}"))
      ck(bool(ok) and d0['b']==0 and d0['bay']==1,f"{name}: docking started, taking bay {d0['b']}")
      tr=[]
      for k in range(120):
        await pg.wait_for_timeout(200);s=json.loads(await J("{t:W.docking?+W.docking.t.toFixed(2):null,br:!!W.bridge,r:__rel(__E)}"));tr.append(s)
        if s['br']:break
      last=[s for s in tr if s['t'] is not None][-1];mid=[s for s in tr if s['t'] is not None and 1.9<s['t']<2.6]
      print('    track (t, along the way out, off axis):',[(s['t'],s['r']['f'],s['r']['lat']) for s in tr if s['t'] is not None][::3],flush=True)
      ck(tr[-1]['br'],f"{name}: aboard (on the bridge) after the docking's 5 s")
      ck(last['r']['f']<0 and last['r']['lat']<last['r']['w'],f"{name}: the docking ended inside the bay ({-last['r']['f']} m behind the field, {last['r']['lat']} m off its axis)")
      ck(bool(mid) and mid[0]['r']['f']>30 and mid[0]['r']['lat']<25,f"{name}: lined up on the bay's axis outside the mouth before going in")
      await ev("exitBridge()");tr=[]
      for k in range(60):
        await pg.wait_for_timeout(200);tr.append(json.loads(await J("{det:!!W.detach,r:__rel(__E)}")))
        if not tr[-1]['det'] and k>3:break
      print('    leaving (along the way out, off axis):',[(s['r']['f'],s['r']['lat']) for s in tr][::3],flush=True)
      ck(tr[0]['r']['f']<25 and tr[-1]['r']['f']>40 and max(s['r']['lat'] for s in tr)<30 and not tr[-1]['det'],f"{name}: leaving the bridge, the ship came out of the same bay along its way out ({tr[0]['r']['f']} m to {tr[-1]['r']['f']} m)")
      # the autopilot from the far side
      await ev("__cap('%s','%s');1"%(side,kind))
      await ev("(()=>{const e=__E,p=W.player,w=bayWorld(e,0,{q:q0()});p.x=w.x-w.nx*900+w.ux*60;p.y=w.y-w.ny*900+w.uy*60;p.z=w.z-w.nz*900+w.uz*60;p.vx=p.vy=p.vz=0;W.tgt={kind:'ship',ref:e};apOn=true;return 1})()")
      r=None
      for k in range(110):
        await pg.wait_for_timeout(500);r=json.loads(await ev("(()=>{try{return JSON.stringify({ap:apOn,r:__rel(__E),c:(dockChoice()||{}).k})}catch(x){return JSON.stringify({ap:false,err:String(x),alive:__E.alive,inw:W.ents.includes(__E),p:!!W.player,pa:W.player&&W.player.alive,dead:W.dead,docked:S.player.docked,sid:W.sid,r:{f:0,d:9999,lat:0},c:null})}})()"))
        if r.get('err'):print('    autopilot check broke:',r,flush=True)
        if not r['ap']:break
      ck(r is not None and not r['ap'] and r['c']=='frigate' and r['r']['f']>0 and r['r']['d']<200,f"{name}: the autopilot, started 900 m behind the bay, came round and stopped {r['r']['d']} m out from the mouth ({r['r']['lat']} m off its axis), in range to dock")
    print('3. a carrier\'s craft come home to a bay',flush=True)
    r=json.loads(await ev("(()=>{const M=__cap('halcyon','carrier'),k=M.st.radius*1.25;M.load=M.load||{};const mk=()=>{const p=makeNPC('flight','halcyon','interceptor',1,{},M.home);p.fac=M.fac;p.mom=M;W.ents.push(p);(M.flights=M.flights||[]).push(p);return p};const a=mk(),b=mk(),w=bayWorld(M,0,{q:q0()});a.x=M.x-80;a.y=M.y+60;a.z=M.z-M.st.radius-60;const da=d3(a,M)<M.st.radius+110;carHome(a,M,.03);b.x=w.x+w.nx*70;b.y=w.y+w.ny*70;b.z=w.z+w.nz*70;carHome(b,M,.03);return JSON.stringify({oldWouldStow:da,aAlive:a.alive!==false&&W.ents.includes(a),bStowed:!W.ents.includes(b),fx:(W.bayFx||[]).length})})()"))
    ck(r['oldWouldStow'] and r['aAlive'],"a craft by the carrier's stern, away from its bays, is not taken aboard there (the old rule took it)")
    ck(r['bStowed'],"a craft 70 m out from a bay mouth is taken aboard"+(' and drawn flying in through it' if r['fx'] else ''))
    print('4. a station',flush=True)
    await ev("__clear();__E=null;exitSector();W=null;S.player.sector=FAC_HOME('halcyon');S.player.sworn='halcyon';S.player.faction='halcyon';enterSector(S.player.sector);__clear();1")
    r=json.loads(await ev("(()=>{const E=W.stationEnt,p=W.player,D=bayDescs(E);let best=null;for(let a=0;a<64;a++){const x=E.x+Math.cos(a/64*6.283)*285,z=E.z+Math.sin(a/64*6.283)*285;p.x=x;p.y=E.y;p.z=z;const r=__rel(E);if(!best||r.d>best.r.d)best={r,x,z}}p.x=best.x;p.z=best.z;p.vx=p.vy=p.vz=0;const far=dockTarget();__at(E,0,150,20,5);const near=dockTarget();return JSON.stringify({n:D.length,can:canDock(E),far:!!far,fard:best.r.d,near:near===E})})()"))
    print('   ',r,flush=True)
    if r['fard']>260:ck(not r['far'],f"285 m from the station's middle but {r['fard']} m from every bay mouth: no dock offered")
    ck(r['near'] and r['can'],"150 m out from a bay mouth: dock offered")
    ok=await ev("tryDock()");tr=[]
    for k in range(120):
      await pg.wait_for_timeout(200);s=json.loads(await J("{t:W.docking?+W.docking.t.toFixed(2):null,dk:S.player.docked,r:W.docking?__rel(W.stationEnt):null}"));tr.append(s)
      if s['dk']:break
    last=[s for s in tr if s['r']][-1]
    ck(bool(ok) and tr[-1]['dk']=='station',"docked at the station after the docking's 5 s")
    ck(last['r']['f']<0 and last['r']['lat']<last['r']['w'],f"the docking ended inside the bay ({-last['r']['f']} m behind the field)")
    a=json.loads(await ev("(()=>{undock();return JSON.stringify(__rel(W.stationEnt))})()"));await pg.wait_for_timeout(4000);c=json.loads(await J("__rel(W.stationEnt)"))
    ck(a['f']<20 and a['lat']<a['w'] and c['f']>a['f']+30,f"undocking started in the bay ({a['f']} m) and came out along its way out ({c['f']} m a few seconds on)")
    e2=await J("{mark:!!bayMarkDraw.err,chg:!!mgChargeDraw.err,bay:!!bayDraw.err}");print('   draw errors:',e2,'page errors:',errs[:5],flush=True)
    ck(not errs and 'true' not in e2,"no page or drawing errors")
    await b.close()
  print('\nFAILED: %d'%len(fails) if fails else '\nall passed');sys.exit(1 if fails else 0)
asyncio.run(main())
