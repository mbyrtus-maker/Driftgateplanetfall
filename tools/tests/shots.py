# usage: python3 tools/tests/shots.py   (DG_OUT=<folder> keeps screenshots)
# Only visible geometry stops a shot (the user's playtest, 8 Dec 2026: "Station L5 open areas are still blocked by invisible walls
# when trying to fire on the robot or guards in the distance" and "For the stealth exercise there's just a ton of invisible objects
# blocking my shots"). Shots (the shared blocker, bdBlocked) swept between random points 1.4 to 1.6 m up across the big open rooms of
# a level 5 Station, a carrier and the stealth exercise; every stop must be a drawn thing: a wall where the line leaves the room, a
# crate or debris that is drawn (P.cv / a vault line), a parked hull's own cells, a drawn prop, or the geometry audit's block on drawn
# geometry. A parked hull: a line through its box where the hull is not passes; one through the hull is stopped. Playtest sandbox.
import asyncio,json,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:900] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
SWEEP="""(()=>{const H=LR,Pl=H.Pl;if(!H||!Pl)return JSON.stringify({none:1});lrPanel(null);
  const cvs=(Pl.cv||[]).map(c=>({x:c[0],z:c[1],w:c[2],d:c[3]}));const drawnCrate=c=>cvs.some(q=>Math.abs(q.x-c.x)<.05&&Math.abs(q.z-c.z)<.05)||(Pl.vaults||[]).some(v=>Math.abs((v.x0+v.x1)/2-c.x)<.05&&Math.abs((v.z0+v.z1)/2-c.z)<.05);
  const props=Pl.props||[];const nearProp=(x,z,r)=>props.some(p=>Math.hypot((p.x!==undefined?p.x:p[1])-x,(p.z!==undefined?p.z:p[2])-z)<r);
  const why=(x,y,z)=>{let open=false;for(const id in Pl.rooms){const R=Pl.rooms[id];if(x>=R.x0&&x<=R.x1&&z>=R.z0&&z<=R.z1&&y>=R.y-.2&&y<=R.y+R.h){open=true;break}}if(!open&&!bdInDoor(H,x,y,z))return['wall'];
    for(const c of Pl.cover||[])if(Math.abs(x-c.x)<c.hw&&Math.abs(z-c.z)<c.hd&&y<c.y+c.h&&y>c.y-.1&&(!c.cells||bdHullHit(c,x,y,z)))return[c.cells?'hull':drawnCrate(c)?'crate':'cover?',c];
    for(const q of Pl.sol)if(q.h&&Math.abs(x-q[0])<q[2]&&Math.abs(z-q[1])<q[3]&&y>=q[4]-.1&&y<q[4]+q.h)return[q[5]==='a'?'audit':nearProp(q[0],q[1],Math.max(q[2],q[3])+.6)?'prop':'sol?',q];return null};
  const big=Object.keys(Pl.rooms).map(id=>[id,Pl.rooms[id]]).filter(([id,R])=>(R.x1-R.x0)*(R.z1-R.z0)>=180&&!R.stair).sort((a,b)=>(b[1].x1-b[1].x0)*(b[1].z1-b[1].z0)-(a[1].x1-a[1].x0)*(a[1].z1-a[1].z0)).slice(0,5);
  const out={},odd=[];let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  for(const[id,R]of big){const y=R.y||0,res={};for(let i=0;i<80;i++){const ax=R.x0+1+rnd()*(R.x1-R.x0-2),az=R.z0+1+rnd()*(R.z1-R.z0-2),bx=R.x0+1+rnd()*(R.x1-R.x0-2),bz=R.z0+1+rnd()*(R.z1-R.z0-2),L=Math.hypot(bx-ax,bz-az);if(L<6)continue;
      for(let u=.3;u<L;u+=.22){const k=u/L,x=ax+(bx-ax)*k,yy=y+1.5-.1*k,z=az+(bz-az)*k;if(!bdBlocked(H,x,yy,z))continue;const w=why(x,yy,z)||['?'];res[w[0]]=(res[w[0]]||0)+1;if(/\\?/.test(w[0])&&odd.length<6)odd.push([id,w[0],JSON.stringify(w[1]||'').slice(0,160)]);break}}out[id]=res}
  // the parked hulls: through the box where the hull is not, and through the hull
  const hulls=(Pl.cover||[]).filter(c=>c.cells);let gapOK=0,gapBad=0,hullHit=0;for(const c of hulls){for(let i=0;i<40;i++){const x=c.x+(rnd()*2-1)*c.hw,z=c.z+(rnd()*2-1)*c.hd,y=c.y+rnd()*c.h;const h=bdHullHit(c,x,y,z);
      if(h){hullHit++;continue}let other=false;for(const o of Pl.cover||[])if(o!==c&&Math.abs(x-o.x)<o.hw&&Math.abs(z-o.z)<o.hd&&y<o.y+o.h&&y>o.y-.1&&(!o.cells||bdHullHit(o,x,y,z)))other=true;for(const q of Pl.sol)if(q.h&&Math.abs(x-q[0])<q[2]&&Math.abs(z-q[1])<q[3]&&y>=q[4]-.1&&y<q[4]+q.h)other=true;if(other)continue;if(bdBlocked(H,x,y,z))gapBad++;else gapOK++}}
  return JSON.stringify({kind:H.mis&&H.mis.kind,rooms:big.map(b=>b[0]),out,odd,hulls:hulls.length,gapOK,gapBad,hullHit})})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1300,'height':800});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester&playtest=1',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{htLock=function(){};BRD.g.see=0;BRD.r.see=0;return 1})()")
    for jid,lab in(('st5','a level 5 Station'),('carrier','a carrier'),('s_body','the stealth exercise')):
      m=await ev("(()=>{if(LR)lrLeave(true);return ptJump(%s)})()"%json.dumps(jid));await pg.wait_for_timeout(1800)
      r=json.loads(await ev(SWEEP))
      unk=sum(v for room in r.get('out',{}).values() for k,v in room.items() if '?' in k)
      chk('%s: across its big open rooms every shot that stops is stopped by something drawn (walls, crates, debris, hulls, props); a parked hull passes shots through its box where the hull is not'%lab,m=='' and not r.get('none') and unk==0 and r.get('gapBad',0)==0,{'msg':m,'r':r})
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('PASS' if not fails else 'FAILED: '+'; '.join(fails))
asyncio.run(main())
