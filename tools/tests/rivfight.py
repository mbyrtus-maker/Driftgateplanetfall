# usage: python3 tools/tests/rivfight.py
# Rival vault hunters fight (the user, 9 Dec 2026: "Unless the other Vault hunters are going to engage in a firefight there's not
# much point in having them in the race"). On a hunt ship (the playtest's small vault): a rival on his way to a cache who sees
# you stops and fires (he no longer walks past you); he strips nothing while he fights; out of sight he comes after you to where
# he last saw you; the vault opening brings every rival to it; an awake robot and a rival fight each other, and a rival the
# robot puts down is no kill of yours; the ledger stays exact.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b.join(' '):'exact'})()"""
# put a unit on free floor in the player's room, d metres in front of the player (along +z or -z, whichever is floor)
PLACE="""function __put(H,u,d){const e=bdEye(H);let best=null,bs=1e9;for(let gx=-14;gx<=14;gx+=.5)for(let gz=-14;gz<=14;gz+=.5){const x=H.x+gx,z=H.z+gz,r=Math.hypot(gx,gz);if(r<3||r>14)continue;const y0=H.y||0;if(!lrFloorAt(H.Pl,x,z,y0)||!lrFreeAt(H,x,z,y0))continue;if(!bdLOS(H,[x,y0+1.45,z],e))continue;const sc=Math.abs(r-d);if(sc<bs){bs=sc;best=[x,z]}}
  if(!best)return false;const[x,z]=best;u.x=x;u.z=z;u.y=H.y||0;u.room=bdRoomAt(H,x,z)||u.room;u.yaw=Math.atan2(H.x-x,H.z-z);if(u.n){u.n.x=x;u.n.z=z;u.n.yaw=u.yaw;u.n.room=u.room}return true}"""
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:700] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1200,'height':760});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester&playtest=1',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{htLock=function(){};relInit();PLT.noDoor=1;return 1})()")
    # aboard the small hunt ship at its vault; the ship's own robots set aside; the rival crew comes aboard now
    r=json.loads(await ev("""(()=>{"""+PLACE+"""window.__put=__put;const m=ptJump('hu_vault');const H=LR;if(!H)return JSON.stringify({no:m});H.wkT0=W.t-999;wkWreckTick(H,.05);const R=H.bd.foes.filter(f=>f.rival);
      for(const f of R){f.off=true;f.x+=300}H.bd.hp=1e6;return JSON.stringify({n:R.length,hunt:!!H.mis.hunt})})()"""))
    chk('aboard a hunt ship: the rival crew comes aboard',r.get('n')==3 and r.get('hunt'),r)
    # one rival, on his way to a cache, comes into your room facing you
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,M=H.mis,f=B.foes.find(f=>f.rival);f.off=false;f.x-=300;const ok=__put(H,f,8);const c=M.lay.caches.find(q=>!q.last&&q.room!==f.room)||M.lay.caches[0];f.wkTgt=c.i;f.fall={room:c.room,x:c.x,z:c.z,loot:1};f.fell=true;f.path=null;
      f.seen=false;f.alertT=1e9;f.shotN=0;window.__rf=f;window.__c=c.i;window.__inv0=JSON.stringify(wkCacheInv(M.src[c.i]).map(x=>x[1]+x[2]));return JSON.stringify({ok,d:Math.hypot(f.x-H.x,f.z-H.z)})})()"""))
    chk('a rival placed in your room, facing you, on his way to a cache',r.get('ok'),r)
    for i in range(12):
      await pg.wait_for_timeout(1000)
      if await ev('(__rf.shotN||0)>0'):break
      if os.environ.get('RVDBG'):print('A',await ev("(()=>{const f=__rf,H=LR;return JSON.stringify({tg:f.tg?(f.tg.me?'me':'?'):null,seen:f.seen,aT:+(f.alertT-W.t).toFixed(1),pose:f.pose,fall:f.fall?Object.keys(f.fall).join():null,rx:!!f.rx,zz:f.zz,stun:(f.stunT||0)>W.t,see:bdSeeAny(H,[f.x,f.y+1.45,f.z],null,1),d:+Math.hypot(f.x-H.x,f.z-H.z).toFixed(1),down:!!H.bd.down,fy:f.y,hy:H.y,room:f.room,hr:bdRoomAt(H,H.x,H.z)})})()"))
    r=json.loads(await ev("""(()=>{const H=LR,f=__rf,M=H.mis;return JSON.stringify({shots:f.shotN||0,seen:!!f.seen,tg:!!(f.tg&&f.tg.me),fall:!!(f.fall&&f.fall.loot),d:Math.hypot(f.x-H.x,f.z-H.z),same:JSON.stringify(wkCacheInv(M.src[__c]).map(x=>x[1]+x[2]))===__inv0})})()"""))
    chk('he sees you, stops on his way and fires on you (no longer walking past); the cache he was making for is untouched',r['seen'] and r['shots']>0 and r['tg'] and r['same'],r)
    # out of sight: he comes after you
    r=json.loads(await ev("""(()=>{const H=LR,f=__rf;const blind=()=>!bdSeeAny(H,[f.x,(f.y||0)+1.45,f.z],null,1);const R=Object.keys(H.Pl.rooms).filter(k=>k!==bdRoomAt(H,H.x,H.z));
      // hide: stand somewhere he can't see
      let hid=false;for(const k of R){const q=H.Pl.rooms[k];const x=(q.x0+q.x1)/2,z=(q.z0+q.z1)/2;if(!lrFloorAt(H.Pl,x,z,q.y||0))continue;const ox=H.x,oz=H.z,oy=H.y;H.x=x;H.z=z;H.y=q.y||0;H.room=k;if(blind()&&bdPath(H,f.x,f.z,x,z)){hid=true;break}H.x=ox;H.z=oz;H.y=oy}
      window.__last=f.rvThr?f.rvThr.slice():null;return JSON.stringify({hid,last:!!__last})})()"""))
    chk('you slip out of his sight (he remembers where he last saw you)',r['hid'] and r['last'],r)
    for i in range(12):
      await pg.wait_for_timeout(1000)
      r=json.loads(await ev("""(()=>{const H=LR,f=__rf;return JSON.stringify({chase:!!(f.fall&&f.fall.chase),tg:!!f.tg,shots:f.shotN,to:f.fall?[f.fall.x,f.fall.z]:null,last:__last?[__last[0],__last[2]]:null,moved:f.rvGo!=null})})()"""))
      if r['chase']:break
    chk('after a few seconds out of sight he goes to where he last saw you',r['chase'],r)
    # the vault opens: every rival standing makes for it
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,M=H.mis;for(const f of B.foes)if(f.rival){f.off=false;if(f.x>200)f.x-=300;f.tg=null;f.rvThr=null}const s=H.st.find(s=>s.helm);H.x=s.x;H.z=s.z;H.y=H.Pl.rooms[H.Pl.obj.room].y||0;H.room=H.Pl.obj.room;H.site.def.use(H,s);const C=M.lay.caches.find(c=>c.last);
      const R=B.foes.filter(f=>f.rival&&!f.dead);return JSON.stringify({open:!!M.huOpen,n:R.length,all:R.every(f=>f.rvThr&&Math.hypot(f.rvThr[0]-C.x,f.rvThr[2]-C.z)<.01),msg:(B.msgs||[]).map(m=>m.t||m).join('|').slice(-300)})})()"""))
    chk('the vault opens: every rival standing hears it and makes for it',r['open'] and r['n']>0 and r['all'],r)
    await pg.wait_for_timeout(1500)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd;const R=B.foes.filter(f=>f.rival&&!f.dead);return JSON.stringify({going:R.filter(f=>f.fall&&f.fall.chase||f.tg).length,n:R.length})})()"""))
    chk('they are on their way to the vault (or already fighting you)',r['going']>0,r)
    # an awake robot and a rival: they fight each other, and a rival the robot puts down is no kill of yours
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd;const rb=B.foes.find(f=>f.k==='robot'&&!f.emp);if(!rb)return JSON.stringify({norb:1});for(const f of B.foes)if(f.rival&&f!==__rf){f.off=true;if(f.x<200)f.x+=300}
      const f=__rf;if(f.dead)return JSON.stringify({dead0:1});rb.dead=false;rb.off=false;if(rb.x>200)rb.x-=300;rb.hp=300;rb.armor=200;
      // the robot where you stand, the rival in front of it; you out of the way, unseen (down behind them both, out of reach)
      const hx=H.x,hz=H.z;const ok1=__put(H,f,7);rb.x=hx;rb.z=hz;rb.y=H.y||0;rb.room=bdRoomAt(H,hx,hz)||rb.room;rb.yaw=Math.atan2(f.x-hx,f.z-hz);rb.seen=true;rb.alertT=W.t;rb.zz=false;f.yaw=Math.atan2(hx-f.x,hz-f.z);
      f.fall=null;f.tg=null;f.hp=BRD.g.hp;f.armor=BRD.g.armor;f.shotN=0;rb.shotN=0;const R=Object.keys(H.Pl.rooms);let far=null;for(const k of R){const q=H.Pl.rooms[k];const x=(q.x0+q.x1)/2,z=(q.z0+q.z1)/2,y=q.y||0;if(!lrFloorAt(H.Pl,x,z,y))continue;if(!bdSeeAny(H,[f.x,f.y+1.45,f.z],{x,z,y,h:1.8,k:'g'},0)&&!bdSeeAny(H,[rb.x,rb.y+1.5,rb.z],{x,z,y,h:1.8,k:'g'},0)&&Math.hypot(x-f.x,z-f.z)>20){far=[x,z,k];break}}
      if(far){H.x=far[0];H.z=far[1];H.room=far[2];H.y=H.Pl.rooms[far[2]].y||0}window.__rb=rb;window.__k0=B.kills;return JSON.stringify({ok1,far:!!far})})()"""))
    chk('a robot awake and a rival face each other, you out of sight',r.get('ok1') and r.get('far'),r)
    for i in range(12):
      await pg.wait_for_timeout(1000)
      if os.environ.get('RVDBG'):print(await ev("(()=>{const f=__rf,rb=__rb,H=LR;return JSON.stringify({tg:f.tg?(f.tg.me?'me':f.tg.a===rb?'rb':'?'):null,seen:f.seen,aT:+(f.alertT-W.t).toFixed(1),pose:f.pose,cv:!!f.cv,cr:f.crouch,fall:!!f.fall,rx:!!f.rx,faced:f.faced,hp:+f.hp.toFixed(0),sees:wkRivSees(H,f,rb),rbseen:rb.seen,rbzz:rb.zz,los:bdSeeAny(H,[f.x,f.y+1.45,f.z],rb,0),d:+Math.hypot(f.x-rb.x,f.z-rb.z).toFixed(1),vent:+((f.ventT||0)-W.t).toFixed(1),ns:+(f.nextShot-W.t).toFixed(1)})})()"))
    r=json.loads(await ev("""(()=>{const H=LR,f=__rf,rb=__rb;return JSON.stringify({rbShots:rb.shotN||0,rvShots:f.shotN||0,rbHurt:rb.hp<300||rb.armor<200,rvHurt:f.dead||f.hp<BRD.g.hp||f.armor<BRD.g.armor})})()"""))
    chk('the robot fires on the rival and he fires back (both hit)',r['rbShots']>0 and r['rvShots']>0 and r['rbHurt'] and r['rvHurt'],r)
    await ev("(()=>{const f=__rf;if(!f.dead){f.hp=1;f.armor=0}return 1})()")
    for i in range(20):
      if await ev("__rf.dead"):break
      await pg.wait_for_timeout(1000)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,f=__rf;return JSON.stringify({rvDead:!!f.dead,by:f.rvBy||'',kills:B.kills-__k0})})()"""))
    chk('the robot puts him down, and it is not your kill',r['rvDead'] and r['by']=='robot' and r['kills']==0,r)
    led=await ev(LED);chk('ledger exact (what the rival carried stays real)',led=='exact',led)
    await ev("(()=>{if(LR)lrUseS(LR.st.find(s=>s.retreat));return 1})()")
    led=await ev(LED);chk('ledger exact after you leave',led=='exact',led)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('\n'+('ALL OK' if not fails else 'FAILED: '+', '.join(fails)))
asyncio.run(main())
