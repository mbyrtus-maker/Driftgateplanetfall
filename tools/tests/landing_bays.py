# Driftgate Planetfall: planet landing bays (3 Dec 2026). A headless check in the built game:
#  1. which landing places are bays: an Outpost and a Town keep pads only; a City has a Shipyard tower bay; a Metropolis a
#     Shipyard and an Exchange tower bay; the Spaceport and the Market deck stay open pads; the lane in front of each bay is
#     clear of the colony's buildings;
#  2. landing at a tower bay: the dock prompt is offered by the mouth, the colony landing's own speed limit holds, the
#     landing takes the colony landing's own time, lines up on the bay's axis, ends inside the bay behind the field, and
#     opens the Shipyard's own offerings; leaving comes out along the bay's axis in the launch's own 5.5 s;
#  3. landing at a kept pad (the Market deck) is as before: down onto the deck, and straight up off it;
#  4. the autopilot brings the ship to a stand off the mouth;
#  5. nothing errors on a gas giant (in the cloud), at night, or on a planet with no colony.
# Usage: flock /tmp/dgplanetfall-browser.lock python3 tools/tests/landing_bays.py [index.html]
import asyncio,json,os,sys
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__))
GAME='file://'+os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,'..','..','index.html'))
SETUP=r"""(()=>{const P=S.player;if(P.docked)undock();wkDescs=function(){return[]};
 const wu=worldUpdate;worldUpdate=function(dt){const p=W.player;if(p){p.hull=p.st.hull;p.alive=true}for(const e of W.ents)if(e!==p&&e.type==='ship'&&e.npc)e.alive=false;return wu.apply(this,arguments)};
 window.__go=function(sid,owner,stage){if(P.docked)undock();W.coAnim=null;apOn=false;if(W.sid!==sid){exitSector();W=null;P.sector=sid;enterSector(sid)}const p=W.player;pfToSurf(p);S.wx={};let c=coOf(sid);if(owner){if(!c)c=coMake(owner,sid,40,stage,{});c.owner=owner;c.stage=stage;c.pop=[3,12,40,120][stage];P.stand=P.stand||{};P.stand[owner]=30;coBuild(c);coPads(c)}
   return c?{pads:coPads(c).map(q=>q.bay?'bay:'+q.bn:'pad:'+q.n),towers:(lbBays(c)||[]).map(T=>T.sty+':'+T.k)}:{pads:[],towers:[]}};
 // the player at a point in the frame of pad i's bay: f out along its axis, r to the side, u up
 window.__at=function(i,f,r,u){const c=coOf(W.sid),T=coPads(c)[i].bay,w=bayWorld(T.E,0,{q:q0()}),p=W.player;p.landed=null;p.pfHover=false;p.x=w.x+w.nx*f+w.nz*r;p.y=w.y+u;p.z=w.z+w.nz*f-w.nx*r;p.vx=p.vy=p.vz=0;p.pfSpd=null;faceInstant(p,-w.nx,0,-w.nz);return 1};
 window.__rel=function(i){const c=coOf(W.sid),T=coPads(c)[i].bay,w=bayWorld(T.E,0,{q:q0()}),p=W.player,x=p.x-w.x,y=p.y-w.y,z=p.z-w.z,f=x*w.nx+z*w.nz;return{f:+f.toFixed(1),lat:+Math.hypot(x-w.nx*f,y,z-w.nz*f).toFixed(1),d:+Math.hypot(x,y,z).toFixed(1)}};
 // what stands in the lane in front of pad i's bay (the colony's solid boxes, not the tower's own)
 window.__lane=function(i){const c=coOf(W.sid),L=CO_L[c.id],T=coPads(c)[i].bay,w=bayWorld(T.E,0,{q:q0()}),bad=new Set();for(let f=30;f<=500;f+=20)for(const r of[-45,0,45]){const x=w.x+w.nx*f+w.nz*r,z=w.z+w.nz*f-w.nx*r,y=w.y-PF.Y;for(const b of L.grid.get(Math.floor(x/200)+','+Math.floor(z/200))||[])if(!b.lb&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&b.y1>y-LBY.hh-25&&b.y0<y+LBY.hh+25)bad.add(Math.round(b.x0)+','+Math.round(b.z0)+','+Math.round(b.y1-y))}
   let gr=-1e9;for(let f=30;f<=500;f+=20)gr=Math.max(gr,coGround(W.sid,w.x+w.nx*f,w.z+w.nz*f)-(w.y-PF.Y));return{bad:[...bad],ground:Math.round(gr)}};
 return 1})()"""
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
    await ev(SETUP);SID='vb'
    print('1. which landing places are bays',flush=True)
    want={0:(['pad:Spaceport'],0),1:(['pad:Spaceport','pad:Market pad'],0),2:(['pad:Spaceport','pad:Market pad','bay:Shipyard bay'],1),3:(['pad:Spaceport','pad:Market pad','bay:Shipyard bay','bay:Exchange bay'],2)}
    for st in range(4):
      r=json.loads(await J(f"__go('{SID}','halcyon',{st})"));ck(r['pads']==want[st][0] and len(r['towers'])==want[st][1],f"stage {st}: {r['pads']} towers {r['towers']}")
    for i in (2,3):
      r=json.loads(await J(f"__lane({i})"));ck(not r['bad'] and r['ground']<-40,f"pad {i}: the 500 m in front of the mouth is clear (buildings in the way: {r['bad']}; highest ground {r['ground']} m against the mouth)")
    for own,sty in (('varkesh','varkesh'),('ostrova','ostrova'),('neutral','free'),('freehold','freehold'),('pirate','pirate'),('brood','brood'),('halcyon','halcyon')):
      r=json.loads(await J(f"(()=>{{const c=coOf('{SID}');c.owner='{own}';const B=lbBays(c);return{{sty:B[0].sty,bay:bayDescs(B[0].E)[0].sty,tris:lbMesh(c,B[0]).g.n/3}}}})()"));ck(r['sty']==sty and r['tris']>100,f"owner {own}: tower style {r['sty']}, bay style {r['bay']}, {int(r['tris'])} triangles")
    await pg.wait_for_timeout(1500)
    print('2. landing at a tower bay (the Shipyard)',flush=True)
    await ev("__at(2,2800,0,0)");r=json.loads(await J("(()=>{const n=coNear();return{pad:n&&n.pad.i}})()"));ck(r['pad']!=2,f"2,800 m out from the mouth: this bay is not offered (the pads' 2,500 m)")
    await ev("__at(2,400,60,20)");r=json.loads(await J("(()=>{const n=coNear(),c=dockChoice();return{k:c&&c.k,pad:n&&n.pad.i,bay:!!(n&&n.pad.bay),d:n&&Math.round(n.d)}})()"));ck(r['k']=='col' and r['pad']==2 and r['bay'],f"400 m out: dock offered at the bay mouth ({r})")
    r=json.loads(await J("(()=>{const p=W.player;p.vx=300;const ok=tryDock();p.vx=0;return{ok,anim:!!W.coAnim}})()"));ck(not r['ok'] and not r['anim'],"at 300 m/s: refused (the colony pads' own 260 m/s limit)")
    r=json.loads(await J("(()=>{const d0=__rel(2).d,ok=tryDock(),A=W.coAnim;return{ok,lb:A&&A.lb,k:A&&A.k,dur:A&&A.dur,want:clamp(d0/170,4,10)}})()"));ck(r['ok'] and r['lb']==2 and r['k']=='land' and abs(r['dur']-r['want'])<.01,f"landing started through the bay, {r['dur']:.1f} s (the colony landing's own time for that distance)")
    tr=[]
    for k in range(500):
      await pg.wait_for_timeout(150);s=json.loads(await J("{t:W.coAnim?+W.coAnim.t.toFixed(2):null,line:W.coAnim?W.coAnim.dur-W.coAnim.t2:0,dk:S.player.docked,r:__rel(2),py:+(W.player.y-coPads(coOf(W.sid))[2].y).toFixed(1)}"));tr.append(s)
      if s['dk']:break
    fl=[s for s in tr if s['t'] is not None and s['t']>s['line']+.15];last=tr[-1]
    print('    track (t, out along the axis, off it):',[(s['t'],s['r']['f'],s['r']['lat']) for s in tr if s['t'] is not None][::4],flush=True)
    ck(last['dk']=='col',"docked at the colony after the landing")
    ck(bool(fl) and max(s['r']['lat'] for s in fl)<3 and fl[0]['r']['f']>40 and max(abs(s['py']) for s in fl)<2,f"the last stretch is level along the bay's axis from outside the mouth (from {fl[0]['r']['f'] if fl else '?'} m out)")
    ck(last['r']['f']<-10 and last['r']['lat']<10,f"it ended inside the bay ({-last['r']['f']} m behind the field)")
    r=json.loads(await J("(()=>{const c=dockCtx();return{pad:c.pad,fab:!!c.fab,hulls:!!c.hulls,colPad:S.player.colPad,name:c.name}})()"));ck(r['pad']=='yard' and r['fab'] and r['hulls'] and r['colPad']==2,f"docked at the Shipyard with its own offerings ({r['name']})")
    await pg.wait_for_timeout(600);r=json.loads(await J("(()=>{const q=coPads(coOf(W.sid))[2];return{d:Math.round(hyp(cam.x-q.x,cam.y-q.y,cam.z-q.z))}})()"));ck(200<r['d']<320,f"docked camera stands off the mouth ({r['d']} m)")
    await ev("undock()");tr=[];
    for k in range(500):
      await pg.wait_for_timeout(150);s=json.loads(await J("{a:W.coAnim?W.coAnim.k:null,lb:W.coAnim?W.coAnim.lb:null,t:W.coAnim?+W.coAnim.t.toFixed(2):null,r:__rel(2),sp:Math.round(hyp(W.player.vx,W.player.vy,W.player.vz)),dk:S.player.docked,pad:W.coPadI}"));tr.append(s)
      if not s['a']:break
    an=[s for s in tr if s['a']];print('    leaving (t, out along the axis, off it):',[(s['t'],s['r']['f'],s['r']['lat']) for s in an][::4],flush=True)
    ck(an and an[0]['a']=='off' and an[0]['lb']==2 and an[0]['r']['f']<0,"launch starts inside the bay")
    ck(an and max(s['r']['lat'] for s in an)<3 and tr[-1]['r']['f']>120 and not tr[-1]['a'] and tr[-1]['sp']>60 and tr[-1]['pad']==0,f"it came out through the mouth along the axis and flew off ({tr[-1]['r']['f']} m out at {tr[-1]['sp']} m/s)")
    ck(an and 5.0<an[-1]['t']<=5.6,f"the launch took its own 5.5 s (last seen at {an[-1]['t']} s)")
    print('3. landing at a kept pad (the Market deck)',flush=True)
    r=json.loads(await J("(()=>{const c=coOf(W.sid),q=coPads(c)[1],p=W.player;p.x=q.x+150;p.y=q.y+90;p.z=q.z;p.vx=p.vy=p.vz=0;p.pfSpd=null;const n=coNear(),ok=tryDock(),A=W.coAnim;return{pad:n&&n.pad.i,bay:!!(n&&n.pad.bay),ok,lb:A&&A.lb||0,k:A&&A.k}})()"));ck(r['pad']==1 and not r['bay'] and r['ok'] and not r['lb'] and r['k']=='land',f"the Market deck is an open pad and lands as before ({r})")
    for k in range(500):
      await pg.wait_for_timeout(150)
      if await ev("!!S.player.docked"):break
    r=json.loads(await J("(()=>{const c=coOf(W.sid),q=coPads(c)[1],p=W.player,x=dockCtx();return{dk:S.player.docked,pad:x.pad,dx:Math.round(hyp(p.x-q.x,p.z-q.z)),dy:+(p.y-q.y-(p.st.radius||12)-2).toFixed(1)}})()"));ck(r['dk']=='col' and r['pad']=='market' and r['dx']<2 and abs(r['dy'])<1,f"set down on the deck ({r})")
    y0=await ev("W.player.y");await ev("undock()");await pg.wait_for_function("window.__dg.ev('!W.coAnim||W.coAnim.t>2.6')",timeout=60000);r=json.loads(await J("{a:W.coAnim&&W.coAnim.k,lb:W.coAnim&&W.coAnim.lb||0,up:Math.round(W.player.y-(%s))}"%y0));ck(r['a']=='off' and not r['lb'] and r['up']>80,f"take-off is straight up off the deck ({r['up']} m up after 2.6 s)")
    for k in range(500):
      await pg.wait_for_timeout(150)
      if not await ev("!!W.coAnim"):break
    print('4. the autopilot to the mouth',flush=True)
    await ev("__at(2,700,260,150)");r=json.loads(await J("(()=>{W.tgt=null;S.player.route=null;toggleAutopilot();return{on:apOn,k:W.tgt&&W.tgt.kind}})()"));ck(r['on'] and r['k']=='lbay',f"autopilot on with no other destination takes the tower bay in reach ({r})")
    for k in range(900):
      await pg.wait_for_timeout(250)
      if not await ev("apOn"):break
    r=json.loads(await J("{on:apOn,r:__rel(2),hov:!!W.player.pfHover,sp:Math.round(hyp(W.player.vx,W.player.vy,W.player.vz)),alive:W.player.alive&&!W.dead}"));ck(not r['on'] and r['alive'] and 40<r['r']['f']<200 and r['r']['lat']<50 and r['hov'],f"it arrived standing off the mouth, hovering ({r})")
    r=json.loads(await J("(()=>{const c=dockChoice();return{k:c&&c.k,pad:coNear()&&coNear().pad.i}})()"));ck(r['k']=='col' and r['pad']==2,"from there E docks at the bay")
    print('5. gas giant, night, no colony',flush=True)
    gas=await ev("Object.keys(PLANETS).find(k=>PLANETS[k].type==='gas')")
    r=json.loads(await J(f"__go('{gas}','ostrova',2)"));ck(len(r['towers'])==1,f"gas giant {gas}: {r['pads']}")
    await ev("__at(2,300,40,10)");await pg.wait_for_timeout(1200)
    await ev("(()=>{const p=W.player;p.y=PF.Y+pfH(W.sid,p.x,p.z)-150;return 1})()");await pg.wait_for_timeout(1200);r=json.loads(await J("{fog:+W.pfLook.fog.toFixed(5),k:+lbBays(coOf(W.sid))[0].E.bayK.toFixed(3)}"));ck(r['k']<.6,f"down in the cloud the tower and its bay fade into the haze (drawn at {r['k']} of full)")
    await ev("(()=>{let b=0,bk=9;for(let d=0;d<PF.DAY;d+=20){const k=pfDay(W.sid).k;if(k<bk){bk=k;b=d}S.T+=20}S.T+=b;__at(2,300,40,10);return 1})()");await pg.wait_for_timeout(1200);r=json.loads(await J("{night:+W.pfLook.night.toFixed(2)}"));ck(r['night']>.8,f"night ({r['night']}): drawn")
    emp=await ev("Object.keys(PLANETS).find(k=>!coOf(k)&&PLANETS[k].type!=='gas')")
    if emp:
      r=json.loads(await J(f"(()=>{{__go('{emp}');W.tgt=null;toggleAutopilot();const n=lbNear(W.player,LBY.mark),c=dockChoice();return{{near:!!n,ap:apOn,k:c&&c.k}}}})()"));await pg.wait_for_timeout(1200);ck(not r['near'] and not r['ap'],f"a planet with no colony ({emp}): no bay, autopilot has no destination ({r})")
    fe=await ev("JSON.stringify((window.__dgErr||[]).slice(0,4))")
    ck(not errs and fe=='[]',f"no errors ({errs[:4]} {fe})")
    await b.close()
  print('PASS' if not fails else f'FAILED: {len(fails)}',flush=True);sys.exit(1 if fails else 0)
asyncio.run(main())
