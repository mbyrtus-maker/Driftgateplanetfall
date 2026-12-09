# usage: python3 tools/tests/stlsneak.py
# The user's playtest (9 Dec 2026): "stealth detection is a little too fast, I can't even assassinate guards". A guard alone at his
# post (calm, glancing either side); you come up behind him from 8 m, crouched and walking, five times each with his glance at a
# different point, and must reach knockout range (1.6 m) without him turning (suspicious or worse). From the side (70 degrees) at a
# walk he may notice you; from the front he must. Also the frag on a robot (BRD.blast.robotK): a stack of three in its lap leaves it
# badly hurt but standing.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT')
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:700] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
# helpers inside the game: one guard alone in the biggest compartment, facing +z; you placed d m from him at an angle (0 = in front)
HELP="""(()=>{window.__room=()=>{const H=LR,P=H.Pl;let b=null,ba=0;for(const id of P.ord){const R=P.rooms[id];if(!R||R.stair||R.lift)continue;const a=(R.x1-R.x0)*(R.z1-R.z0);if(a>ba){ba=a;b=id}}return b};
  window.__iso=(zf)=>{const H=LR,B=H.bd,id=__room(),R=H.Pl.rooms[id];const f=B.foes.find(f=>f.k!=='robot'&&!f.emp);for(const o of B.foes)if(o!==f)o.off=true;for(const c of H.cams||[])c.off=true;
    Object.assign(f,{beat:null,beat0:null,inv:null,srch:null,st:0,sus:0,seen:false,alertT:1e9,dead:false,ko:false,off:false,wit:0,room:id,zz:false,pT:W.t,wary:0,rx:null});let cx=(R.x0+R.x1)/2,cz=zf?R.z0+(R.z1-R.z0)*zf:R.z0+3;
    for(let k=0;k<40&&!bdNavFree(H,cx,cz);k++){cx+=(k%2?1:-1)*k*.4}f.x=cx;f.z=cz;f.y=R.y||0;f.yaw=0;f.gy=0;f.gx=cx;f.gz=cz;f.post={x:f.x,z:f.z,yaw:0};if(f.n){f.n.x=f.x;f.n.z=f.z}H.y=R.y||0;H.room=id;B.crouch=0;B.down=false;return f};
  window.__put=(f,d,ang)=>{const H=LR;for(const da of[0,.15,-.15,.3,-.3,.45,-.45]){const a=f.yaw+ang+da,x=f.x+Math.sin(a)*d,z=f.z+Math.cos(a)*d;if(!bdNavFree(H,x,z))continue;H.x=x;H.z=z;H.yaw=Math.atan2(f.x-x,f.z-z);H.pitch=0;
    const B=H.bd;B.stl.sx=x;B.stl.sz=z;B.stl.spd=0;if(bdSeeAny(H,[f.x,(f.y||0)+1.45,f.z],null,1)||Math.abs(ang)>1.5)return true}return false};
  window.__tk=(f,n,dt)=>{dt=dt||.05;for(let i=0;i<n;i++){W.t+=dt;if(f)bdFoeTick(LR,f,dt);stlTick(LR,dt)}};return 1})()"""
SOLVE="(()=>{const H=LR,Q=H.hack;if(!Q)return 'no hack';for(const d of Q.code.slice())bdHackKey(H,d);return 'ok'})()"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester&playtest=1',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{htLock=function(){};STL.cam.sweep=0;return 1})()")
    await ev("ptJump('s_ex')");await pg.wait_for_timeout(800);await ev(HELP)
    APPROACH="""((ang,crouch,spd,t0)=>{const H=LR,B=H.bd;const f=__iso();W.t+=t0;f.pT=W.t;if(!__put(f,8,ang))return {err:'no room'};B.crouch=crouch?1:0;let worst=0,d=8;
      for(let i=0;i<400;i++){const dx=f.x-H.x,dz=f.z-H.z;d=Math.hypot(dx,dz);if(d<=1.6)break;const st=Math.min(spd*.05,d-1.55);H.x+=dx/d*st;H.z+=dz/d*st;B.stl.spd=spd;__tk(f,1);worst=Math.max(worst,f.st|0,f.seen?3:0);if(worst>=1)break}
      return {reached:d<=1.6,worst,sus:+f.sus.toFixed(2)}})"""
    res={}
    for name,ang,cr,spd in [('behind crouched',3.14159,1,1.65),('behind walking',3.14159,0,3.3),('side 70deg walking',1.22,0,3.3),('front walking',0,0,3.3)]:
      L=[]
      for t0 in [0,1.3,2.9,4.4,6.1]:
        L.append(json.loads(await ev("JSON.stringify("+APPROACH+"(%f,%d,%f,%f))"%(ang,cr,spd,t0))))
      res[name]=L;print(name,L,flush=True)
    ok=lambda L:all(x.get('reached') and x.get('worst',9)==0 for x in L)
    chk('from behind, crouched: you reach knockout range every time without him turning',ok(res['behind crouched']),res['behind crouched'])
    chk('from behind, walking (not running): you reach knockout range every time without him turning',ok(res['behind walking']),res['behind walking'])
    chk('from the front, walking: he notices you every time',all(x.get('worst',0)>=1 for x in res['front walking']),res['front walking'])
    # ---- how much of the circle round him sees you (the user: "almost 360 degree vision"): you stand still at 6 m, at 24 bearings, for 6 s
    ARC="""((mode)=>{const H=LR,B=H.bd;let n=0;const L=[];for(let k=0;k<24;k++){const f=__iso();B.crouch=0;if(mode==='search'){stlSearch(H,f,f.x,f.z+.5)}const ang=k*Math.PI/12;if(!__put(f,6,ang)){L.push('x');continue}let hit=0;for(let i=0;i<120;i++){__tk(f,1);if(f.sus>.05||f.st>=1&&mode!=='search'){hit=1;break}}n+=hit;L.push(hit)}return {deg:n*15,L}})"""
    r={m:json.loads(await ev("JSON.stringify("+ARC+"('%s'))"%m)) for m in ['calm']}
    print('arc',r,flush=True)
    chk('a calm guard at his post notices you standing still in under half the circle round him',r['calm']['deg']<=165,r['calm'])
    # ---- bodies (the user, 9 Dec 2026: "detect bodies etc very quickly"): a body in his view takes a moment to make out; behind him, he doesn't
    BODY="""((d,ang,secs)=>{const H=LR,B=H.bd;const f=__iso();const b=B.foes.find(o=>o!==f&&o.k!=='robot'&&!o.emp);if(!b)return {err:'no second guard'};
      Object.assign(b,{off:false,dead:true,ko:true,found:0,wakeT:1e12,seen:false});let ok=false;for(const da of[0,.2,-.2,.4,-.4]){const a=f.yaw+ang+da;b.x=f.x+Math.sin(a)*d;b.z=f.z+Math.cos(a)*d;if(bdNavFree(H,b.x,b.z)&&bdLOS(H,[f.x,1.45+(f.y||0),f.z],[b.x,(b.y||0)+.35,b.z])){ok=true;break}}
      __put(f,30,Math.PI);let found=-1;const n=Math.round(secs/.05);for(let i=0;i<n;i++){__tk(f,1);if(b.found){found=+(i*.05).toFixed(2);break}}b.off=true;return {ok,found}})"""
    r={k:json.loads(await ev("JSON.stringify("+BODY+"(%f,%f,%f))"%a)) for k,a in {'front8':(8,0,6),'front3':(3,0,6),'behind3':(3,3.14159,6)}.items()}
    print('bodies',r,flush=True)
    chk('a body in front of him at 8 m takes over a second to make out, but he does find it',r['front8']['found']>1.0,r)
    chk('a body behind him at 3 m goes unnoticed',r['behind3']['found']==-1,r)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd;const f=B.foes.find(f=>f.k==='robot');if(!f)return JSON.stringify({err:'no robot'});f.dead=false;f.off=false;f.hp=BRD.r.hp;f.armor=BRD.r.armor;
      const s=bdSeeAny;for(let i=0;i<3;i++)bdBlast(H,f.x+.3,f.z,BRD.breach.fragR,BRD.breach.fragDmg);return JSON.stringify({hp:Math.round(f.hp),armor:Math.round(f.armor),dead:!!f.dead,hp0:BRD.r.hp})})()"""))
    chk('three frags in a robot\'s lap: its armour gone and under a third of its hull left, still standing',not r.get('dead') and r.get('armor',1)==0 and 0<r.get('hp',0)<r.get('hp0',0)/3,r)
    chk('no page errors',not errs,errs[:3])
    await b.close()
  print('\nALL OK' if not fails else f'\nFAILED: {fails}')
asyncio.run(main())
