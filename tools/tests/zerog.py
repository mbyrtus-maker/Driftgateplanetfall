# usage: python3 tools/tests/zerog.py   (DG_OUT=<folder> keeps screenshots)
# Zero-g compartments in breached wrecks (the user, 7 Dec 2026): space wrecks (not ruins) carry a dead compartment or two, seeded per
# site; in one you float (lift off as you walk in), Space pushes you off a surface in reach (nothing in reach, nothing happens), the
# suit jets nudge you, you bounce off the walls; a shot pushes you back (recoil); mag-boots (X) put you on the deck, walking slower;
# debris drifts inside the room (from the clock: the same on every machine); grenades fly straight; your soldiers walk it on
# mag-boots; drifting low out of the room you land. Ledger exact. Playtest sandbox.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT')
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b.join(' '):'exact'})()"""
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:900] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1300,'height':800});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester&playtest=1',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{htLock=function(){};BRD.g.see=0;BRD.r.see=0;BRD.emp.see=0;S.ledger0=ledger();return 1})()")
    # ---- the layouts: wrecks carry dead compartments (seeded per site), ruins none
    r=json.loads(await ev("""(()=>{const o={};const sz0=wkTgtSize;wkTgtSize=()=>'L';let wr=0,ru=0,n=0,bad=0,same=true;
      for(let i=0;i<60;i++){const L=wkLay({sid:'mw',wr:'zg'+i},{});n++;if((L.zg||[]).length)wr++;for(const id of L.zg||[]){const q=L.rooms.find(x=>x.id===id);if(!q||q.stair||q.drop||q.crawl||q.climb||q.par)bad++}
        const L2=wkLay({sid:'mw',wr:'zg'+i},{});if((L2.zg||[]).join()!==(L.zg||[]).join())same=false;
        const rl=ruL();if(rl.length){const R=wkLay({ru:rl[i%rl.length].id},{});if((R.zg||[]).length)ru++}}
      wkTgtSize=sz0;return JSON.stringify({n,wr,ru,bad,same})})()"""))
    chk('space wrecks carry zero-g compartments (seeded per site: the same site, the same rooms); ruins none; never a stairwell, hole, crawlspace or slope',r['wr']>=15 and r['ru']==0 and r['bad']==0 and r['same'],r)
    m=await ev("ptJump('zerog')");await pg.wait_for_timeout(1200)
    r=json.loads(await ev("""(()=>{const H=LR;if(!H||!H.Pl.zg)return JSON.stringify({none:1});lrPanel(null);for(let i=0;i<5;i++){W.t+=.05;wzTick(H,.05)}return JSON.stringify({zg:H.Pl.zg,room:H.room,f:H.zg&&H.zg.f,h:H.zg&&H.zg.h,deb:H.Pl.zgDeb.length})})()"""))
    chk('the playtest jump: in a dead compartment you float (lifting off the deck); debris in the room',m=='' and r.get('f')==1 and r.get('deb',0)>=3,{'msg':m,'r':r})
    if OUT:await pg.wait_for_timeout(800);await pg.screenshot(path=os.path.join(OUT,'zerog_0.png'))
    # push off: nothing in reach mid-room; at a wall, Space sends you off along your look; you drift and bounce back off the far wall
    r=json.loads(await ev("""(()=>{const H=LR,Z=H.zg,R=H.Pl.rooms[H.Pl.zg[0]];Z.vx=Z.vy=Z.vz=0;Z.h=.88;H.x=(R.x0+R.x1)/2;H.z=(R.z0+R.z1)/2;H.pitch=0;H.yaw=0;const mid=wzTouch(H);wzPush(H);const v0=Math.hypot(Z.vx,Z.vz);
      let zz=(R.z0+R.z1)/2;for(let z=R.z0+1.2;z<R.z1-1.2;z+=.4){if(!H.Pl.doors.some(D=>(D.ax==='e'||D.ax==='w')&&Math.abs(D.z-z)<D.w/2+1.2&&(Math.abs(D.x-R.x0)<1||Math.abs(D.x-R.x1)<1))){zz=z;break}}H.z=zz;H.x=R.x0+.9;H.yaw=Math.PI/2;const ok=wzPush(H),vx=Z.vx;let maxX=H.x,back=false;for(let i=0;i<400;i++){W.t+=.03;wzTick(H,.03);maxX=Math.max(maxX,H.x);if(Z.vx<0)back=true;if(back&&i>5)break}
      return JSON.stringify({mid,v0,ok,vx:+vx.toFixed(2),maxX:+maxX.toFixed(1),x1:R.x1,back,f:Z.f,h:+Z.h.toFixed(2)})})()"""))
    chk('push off: nothing to push off mid-room; at a wall Space sends you off along your look; you drift across and bounce off the far wall',not r['mid'] and r['v0']==0 and r['ok'] and r['vx']>3 and r['maxX']>r['x1']-1.5 and r['back'] and r['f']==1,r)
    # recoil
    r=json.loads(await ev("""(()=>{const H=LR,Z=H.zg,B=H.bd;Z.vx=Z.vy=Z.vz=0;H.yaw=0;H.pitch=0;B.heat=0;B.cd=0;bdShoot(H);return JSON.stringify({vz:+Z.vz.toFixed(3),vx:+Z.vx.toFixed(3),wpn:B.wpn})})()"""))
    chk('recoil: a shot fired afloat pushes you back along your aim',r['vz']<-.1,r)
    # grenades fly straight in zero-g
    r=json.loads(await ev("""(()=>{const H=LR,Z=H.zg,R=H.Pl.rooms[H.Pl.zg[0]];Z.vx=Z.vy=Z.vz=0;Z.h=.8;H.x=(R.x0+R.x1)/2;H.z=R.z0+1.5;H.yaw=0;H.pitch=0;const pts=bdThrowPath(H),ys=pts.slice(0,8).map(p=>p[1]);return JSON.stringify({n:pts.length,dy:+(Math.max(...ys)-Math.min(...ys)).toFixed(3),last:pts[pts.length-1][3]})})()"""))
    chk('a grenade thrown in zero-g flies straight (no drop), until its fuse',r['dy']<.02 and r['last']>=2,r)
    # debris: inside its room, moving with the clock
    r=json.loads(await ev("""(()=>{const H=LR,L=H.Pl.zgDeb;let out=0,moved=0;for(const d of L){const R=H.Pl.rooms[d.room],a=wzDebAt(H,d,10),b2=wzDebAt(H,d,40);for(const p of[a,b2])if(p.x<R.x0||p.x>R.x1||p.z<R.z0||p.z>R.z1||p.y<(R.y||0)||p.y>(R.y||0)+R.h)out++;if(Math.hypot(a.x-b2.x,a.z-b2.z,a.y-b2.y)>.2)moved++}
      let got=null;const o=IW_ART.zgDeb;IW_ART.zgDeb=(H2,rel,list,t)=>{got=list.length;return true};const on=IW_ART.on;IW_ART.on=1;try{H.site.def.live(H,()=>{},W.t)}catch(e){}finally{IW_ART.zgDeb=o;IW_ART.on=on}return JSON.stringify({n:L.length,out,moved,got})})()"""))
    chk('debris drifts inside its room with the clock (the same on every machine); IW_ART.zgDeb gets the list',r['out']==0 and r['moved']>=r['n']-1 and r['got']==r['n'],r)
    # mag-boots: on near the deck, you walk it slower; not from high up; off, you float again
    r=json.loads(await ev("""(()=>{const H=LR,Z=H.zg;Z.vx=Z.vy=Z.vz=0;Z.h=2.2;wzMag(H);const high=Z.mag;Z.h=.4;wzMag(H);const on=Z.mag&&!Z.f&&Z.h===0;bdTick(H,.03);const spd=H.spd;for(let i=0;i<5;i++){W.t+=.03;wzTick(H,.03)}const stay=!Z.f;
      wzMag(H);const off=!Z.mag&&Z.f;return JSON.stringify({high,on,spd:+(spd||0).toFixed(2),stay,off})})()"""))
    chk('mag-boots (X): not from high up; near the deck they take hold and you walk it slower (no floating); off, you float again',not r['high'] and r['on'] and 0<r['spd']<=.65 and r['stay'] and r['off'],r)
    # your soldiers walk it on mag-boots (the art's flag)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,R=H.Pl.rooms[H.Pl.zg[0]],a=B.allies.find(a=>!a.dead)||B.foes.find(f=>!f.dead&&f.k!=='robot');if(!a)return JSON.stringify({noAlly:1});a.x=(R.x0+R.x1)/2;a.z=(R.z0+R.z1)/2;a.y=R.y||0;bdTick(H,.03);return JSON.stringify({zg:a.zg,nzg:a.n&&a.n.zg,gear:B.foes.filter(f=>!f.dead&&f.k!=='robot').every(f=>f.n&&f.n.zgGear)})})()"""))
    chk('a scavenger (or a soldier) in a dead compartment walks it on mag-boots (slower; flagged for the art); the scavengers wear zero-g gear',r.get('zg')==1 and r.get('gear'),r)
    # drifting low out through the doorway into gravity: you land
    r=json.loads(await ev("""(()=>{const H=LR,Z=H.zg,Pl=H.Pl,id=Pl.zg[0],D=Pl.doors.find(d=>(d.A.id===id||d.B.id===id)&&!Pl.zg.includes(d.A.id===id?d.B.id:d.A.id));if(!D)return JSON.stringify({noDoor:1});for(const k in H.gates||{})H.gates[k].open=true;
      const R=Pl.rooms[id],O=D.A.id===id?D.B:D.A,ns=D.ax==='n'||D.ax==='s',sd=ns?Math.sign((O.z0+O.z1)/2-D.z):Math.sign((O.x0+O.x1)/2-D.x);H.x=ns?D.x:D.x-sd*1.2;H.z=ns?D.z-sd*1.2:D.z;H.y=R.y||0;H.room=id;Z.mag=0;Z.f=1;Z.h=.2;Z.vy=0;Z.vx=ns?0:sd*1.5;Z.vz=ns?sd*1.5:0;
      let land=false;for(let i=0;i<120;i++){W.t+=.03;wzTick(H,.03);if(!Z.f){land=true;break}}return JSON.stringify({land,room:H.room,out:!Pl.zg.includes(H.room),h:Z.h})})()"""))
    chk('drifting low out through a doorway into gravity, you land on the deck there',r.get('land') and r.get('out') and r.get('h')==0,r)
    led=await ev(LED);chk('ledger exact',led=='exact',led)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('PASS' if not fails else 'FAILED: '+'; '.join(fails))
asyncio.run(main())
