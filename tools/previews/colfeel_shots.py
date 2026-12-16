# usage: python3 tools/previews/colfeel_shots.py [OUT_DIR] [scene ...]
# Screenshots of the looks of a colony's state (src/persist/1799_colfeelfx.js) on the persistent copy (test/index.html):
# each state is set on a real colony (loyalty, creep and nests, a siege, a blackout...) and shot in flight and on foot.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(ROOT,'test','index.html')))
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/colfeel/'
ONLY=sys.argv[2:]
RESET="""(()=>{const c=coOf('hp'),w=pwOf('hp');c.quell=0;c.loy=60;c._uSet=c.unrest=.4;c.sabDark=0;c.capT=0;w.creep=0;w.cs=null;w.nk={};w.war=null;w.bombT=0;w.dark=0;for(const k of coNeeds(c))c.store[k]=Math.max(c.store[k]||0,400);CFX.fl.length=0;return 1})()"""
SET={
 'calm':"1",
 'brood':"(()=>{const c=coOf('hp'),w=pwOf('hp'),a=Math.atan2(-c.z,-c.x),d=CO_R[c.stage]*.5+4243+500;w.creep=.08;w.cs={x:c.x+Math.cos(a)*d,z:c.z+Math.sin(a)*d};w.nk={};return cflNests(c).length})()",
 'brood3':"(()=>{const c=coOf('hp'),w=pwOf('hp'),a=Math.atan2(-c.z,-c.x),d=CO_R[c.stage]*.6+2600;w.creep=.05;w.cs={x:c.x+Math.cos(a)*d,z:c.z+Math.sin(a)*d};w.nk={};w.cool=0;pwStart(c,'brood','ground');return cflNests(c).length})()",
 'riot':"(()=>{const c=coOf('hp');c.loy=17;c._uSet=c.unrest=.83;return loyState(c)})()",
 'breaking':"(()=>{const c=coOf('hp');c.loy=6;c._uSet=c.unrest=.94;c.lowLoyT=S.T;return loyState(c)})()",
 'strike':"(()=>{const c=coOf('hp');c.loy=31;c._uSet=c.unrest=.69;return loyState(c)})()",
 'dark':"(()=>{const c=coOf('hp');c.sabDark=S.T+99999;return 1})()",
 'siege':"(()=>{const c=coOf('hp');pwStart(c,'varkesh','siege');return 1})()",
 'ground':"(()=>{const c=coOf('hp');pwStart(c,'varkesh','ground');pwOf('hp').bombT=S.T;return 1})()",
 'short':"(()=>{const c=coOf('hp');for(const k of coNeeds(c))c.store[k]=0;return cflShort(c)})()",
 'captured':"(()=>{const c=coOf('hp');c.owner='varkesh';c._own='varkesh';c.capT=S.T;return 1})()",
 'troops':"(()=>{const c=coOf('hp');c.store.trp=20;c.quell=0;return 1})()",
 'quell':"(()=>{const c=coOf('hp');c.store.trp=20;c.quell=1;c.loy=17;c._uSet=c.unrest=.83;return loyState(c)})()",
 'thriving':"(()=>{const c=coOf('hp');c.loy=92;c._uSet=c.unrest=.08;return cflMood(c).thriving})()",
}
# name, state, stage, night, view: ('fly', dist, height, bearing offset, look height) or ('walk', room, fx, fz, yaw, pitch)
SCENES=[
 ('calm_flight','calm',2,0,('fly',2600,700,0,150)),
 ('brood_raid_flight','brood',2,0,('edge',900,330,.5)),
 ('brood_raid_flight_wide','brood',2,0,('edge',2600,900,-.4)),
 ('brood_streets_flight','brood3',2,0,('fly',2300,650,.6,200)),
 ('riot_flight','riot',2,0,('fly',1700,560,.3,180)),
 ('riot_flight_night','riot',2,1,('fly',1700,560,.3,180)),
 ('breaking_flight','breaking',2,0,('fly',2400,800,1.4,200)),
 ('strike_flight_night','strike',2,1,('fly',3600,900,2.2,150)),
 ('blackout_night_before','calm',2,1,('fly',2600,700,0,150)),
 ('blackout_night','dark',2,1,('fly',2600,700,0,150)),
 ('siege_flak','siege',2,0,('fly',3200,500,.9,900)),
 ('siege_flak_night','siege',2,1,('fly',3200,500,.9,900)),
 ('ground_war_flight','ground',2,1,('fly',2400,1100,.2,300)),
 ('thriving_fireworks','thriving',2,1,('fly',2200,420,.2,620)),
 ('calm_foot','calm',1,0,('walk','street',.5,.03,0,.08)),
 ('riot_foot','riot',1,0,('walk','street',.5,.3,0,.06)),
 ('riot_foot_crowd','riot',1,0,('walk','street',.8,.5,-.9,.02)),
 ('riot_foot_faces','riot',1,0,('walk','street',.5,.3,0,.06)),
 ('strike_foot_faces','strike',1,0,('walk','street',.5,.3,0,.06)),
 ('riot_foot_night','riot',1,1,('walk','street',.5,.3,0,.06)),
 ('breaking_foot','breaking',2,0,('walk','street',.5,.3,0,.06)),
 ('strike_foot','strike',1,0,('walk','street',.25,.62,.9,.02)),
 ('brood_alarm_foot','brood',1,0,('walk','street',.5,.03,0,.1)),
 ('brood_alarm_foot_sky','brood',1,0,('walk','street',.5,.55,'nest',.28)),
 ('shortage_foot','short',1,0,('walk','street',.25,.62,.9,.02)),
 ('blackout_foot_night','dark',1,1,('walk','street',.5,.03,0,.08)),
 ('siege_foot','ground',1,0,('walk','street',.5,.14,0,.08)),
 ('captured_foot','captured',1,0,('walk','street',.5,.03,0,.08)),
 ('thriving_foot','thriving',1,0,('walk','street',.5,.03,0,.14)),
 ('troopbay_guards_a','troops',1,0,('walk','admin',.7,.62,1.57,.05)),
 ('troopbay_guards_b','troops',1,0,('walk','admin',.7,.62,-1.57,.05)),
 ('troopbay_inside_a','troops',1,0,('walk','tbay',.85,.5,1.57,.05)),
 ('troopbay_inside_b','troops',1,0,('walk','tbay',.85,.5,-1.57,.05)),
 ('quell_foot','quell',1,0,('walk','street',.5,.3,0,.06)),
 ('riot_foot_outpost','riot',0,0,('walk','yard',.5,.05,0,.08)),
 ('riot_foot_exchange','riot',2,0,('walkx','plaza',.5,.08,0,.08)),
]
async def main():
  os.makedirs(OUT,exist_ok=True)
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],executable_path=os.environ.get('CHROME','/opt/pw-browsers/chromium'));pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{htLock=function(){};window.CFXCAM=null;const o=updateCamera;updateCamera=function(dt){const r=o.apply(this,arguments);const C=window.CFXCAM;if(C&&!LR){cam.x=C.x;cam.y=C.y;cam.z=C.z;qLook(C.tx-C.x,C.ty-C.y,C.tz-C.z,0,1,0,cam.q)}return r};return 1})()")
    print('colony',await ev("""(()=>{const P=S.player;undock();exitSector();P.sector='hp';P.docked=null;enterSector('hp');pfToSurf(W.player);let c=coOf('hp');if(!c)c=coMake('halcyon','hp',2,0,{});P.stand=P.stand||{};P.stand.halcyon=30;window.T0=S.T;return JSON.stringify({id:c.id,owner:c.owner,stage:c.stage,x:c.x,z:c.z,art:typeof RART!=='undefined'&&RART.ok,q:typeof RGX!=='undefined'&&RGX.q})})()"""))
    async def clock(night):
      # the hour: the brightest of the day, or deep night
      await ev("(()=>{let best=0,bk=-9;for(let d=0;d<PF.DAY;d+=40){const t0=S.T;S.T=window.T0+d;const D=pfDay('hp');S.T=t0;const k=%s;if(k>bk){bk=k;best=d}}S.T=window.T0+best;return best})()"%('-D.y' if night else 'D.y'))
    async def land(stage,owner='halcyon'):
      await ev("(()=>{if(LR)lrLeave(true);if(HT)htLeave(true);const P=S.player;if(P.docked)undock();return 1})()");await pg.wait_for_timeout(500)
      await ev("(()=>{const c=coOf('hp');c.owner=%s;c._own=c.owner;if(c.stage!==%d){c.stage=%d;c.pop=[3,12,40,120][%d];delete CO_L[c.id];delete CO_K[c.id];CFX.st={}}coUrbSync(W.sid);coBuild(c);coDockNow(c);$('dock').hidden=true;return 1})()"%(json.dumps(owner),stage,stage,stage))
    for name,state,stage,night,view in SCENES:
      if ONLY and not any(o in name for o in ONLY):continue
      await pg.evaluate('clearInterval(window.CFXHOLD)');await land(stage);await ev(RESET);await clock(night);r=await ev(SET[state]);await pg.evaluate('c=>{clearInterval(window.CFXHOLD);window.CFXHOLD=c?setInterval(()=>{try{__dg.ev(c)}catch(e){}},250):0}',SET[state] if state in('siege','ground','brood3') else '')
      await ev("(()=>{CFX.mood={};return 1})()")
      mood=await ev("(()=>{const M=cflMood(coOf('hp'));return M.key+' nests '+M.nests+' brood '+M.brood+' loy '+M.loy})()")
      if view[0] in('fly','edge'):
        if view[0]=='fly':
          _,dist,hgt,brg,look=view
          await ev("(()=>{const c=coOf('hp'),g=coGround('hp',c.x,c.z),a=Math.atan2(-c.z,-c.x)+%f;window.CFXCAM={x:c.x+Math.cos(a)*%f,y:PF.Y+g+%f,z:c.z+Math.sin(a)*%f,tx:c.x,ty:PF.Y+g+%f,tz:c.z};return 1})()"%(brg,dist,hgt,dist,look))
        else:
          # looking along the edge of town the raid hits, from beside the first burning block
          _,dist,hgt,brg=view
          await ev("(()=>{cfxScene(coOf('hp'));return 1})()")
          await ev("(()=>{const c=coOf('hp'),s=CFX.st[c.id],f=s.fires.find(f=>f.k==='b'),n=s.src[0],a=Math.atan2(f.z-n.z,f.x-n.x)+%f;window.CFXCAM={x:f.x+Math.cos(a)*%f,y:f.y+%f,z:f.z+Math.sin(a)*%f,tx:f.x,ty:f.y+120,tz:f.z};return 1})()"%(brg,dist,hgt,dist))
        await pg.evaluate("['hud','hTgt','fcCmd','comms','train'].forEach(i=>{const e=document.getElementById(i);if(e)e.style.visibility='hidden'})")
        await pg.wait_for_timeout(14000)
      else:
        await pg.evaluate("['hud','hTgt','fcCmd','comms','train'].forEach(i=>{const e=document.getElementById(i);if(e)e.style.visibility=''})")
        await ev("(()=>{window.CFXCAM=null;$('dock').hidden=false;dockTab='home';renderDock();return 1})()")
        m=await ev("(()=>{try{dockClick('colwalk','');return LR?'in':dockErr}catch(e){return 'err '+e.stack}})()");await pg.wait_for_timeout(2500)
        if view[0]=='walkx':await ev("(()=>{const H=LR;H.dist='exchange';H.x=2e9;return 1})()");await pg.wait_for_timeout(2500)
        _,room,fx,fz,yaw,pitch=view
        if yaw=='nest':yaw=float(await ev("(()=>LR.Pl.cfx&&LR.Pl.cfx.aim||0)()"))
        await ev("(()=>{const H=LR,R=H.Pl.rooms[%s];H.x=R.x0+(R.x1-R.x0)*%f;H.z=R.z0+(R.z1-R.z0)*%f;H.y=R.y;H.yaw=%f;H.pitch=%f;H.room=R.id;return 1})()"%(json.dumps(room),fx,fz,yaw,pitch))
        if name.endswith('_faces'):await ev("(()=>{const H=LR,L=H.Pl.npc.filter(n=>n.cfx&&(n.act==='chant'||n.act==='placard'));if(!L.length)return 0;let x=0,z=0;for(const n of L){x+=n.x;z+=n.z}x/=L.length;z/=L.length;const yw=L[0].yaw||0,cx=x+Math.sin(yw)*5.5+Math.cos(yw)*1.5,cz=z+Math.cos(yw)*5.5-Math.sin(yw)*1.5;H.x=cx;H.z=cz;H.yaw=Math.atan2(x-cx,z-cz);H.pitch=.05;return 1})()")
        await pg.wait_for_timeout(6000)
        mood+=' · walk '+str(m)+' · '+str(await ev("(()=>{const X=LR&&LR.Pl&&LR.Pl.cfx;return X?('geo '+X.geo.length+' fl '+X.fl.length+' npc '+LR.Pl.npc.filter(n=>n.cfx).length):'no cfx'})()"))
      if os.environ.get('DBG'):print('  dbg',await ev(os.environ['DBG']))
      path=os.path.join(OUT,name+'.png')
      try:await pg.screenshot(path=path,timeout=120000)
      except Exception as e:print('  no screenshot',str(e)[:80])
      print(name,'·',state,r,'·',mood,flush=True)
      if view[0]!='fly' and view[0]!='edge':await ev("(()=>{if(LR)lrLeave(true);return 1})()")
      if state=='captured':await ev("(()=>{const c=coOf('hp');c.owner='halcyon';c._own='halcyon';return 1})()")
    for e in errs[:20]:print('ERR',e)
    await b.close()
asyncio.run(main())
