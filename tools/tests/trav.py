# usage: python3 tools/tests/trav.py   (DG_OUT=<folder> keeps screenshots)
# Wreck traversal, stage A (the user, 7 Dec 2026): vault waist-high debris (Space, facing it), climb collapsed decks, crawl through a
# crawlspace (forced crouch, slower), drop down a deck hole (one way). Checks: the layouts carry them, seeded per site (large wrecks
# and ruins most, small ones less; a boarding now and then a buckled bulkhead); nothing over anything; the route still walkable; the
# debris blocks you until you vault it (Space), and is no wall to shots over it at standing height... it is cover; a soldier paths
# over the debris, up the slope and through the crawlspace; nobody paths through a deck hole; you drop down it and cannot climb back;
# in a crawlspace you are down and slow; the caches stay real (one moved into a crawlspace, none made); the ledger exact.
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
    await ev("(()=>{htLock=function(){};BRD.g.see=0;BRD.r.see=0;BRD.emp.see=0;return 1})()")
    # ---- the layouts, over many sites (by key: the generator's own seeding)
    r=json.loads(await ev("""(()=>{const ov=(a,b)=>a.x0<b.x1-.05&&b.x0<a.x1-.05&&a.z0<b.z1-.05&&b.z0<a.z1-.05,o={};const sz0=wkTgtSize;
      for(const sz of['S','L','A']){wkTgtSize=()=>sz;let n=0,cl=0,dr=0,cw=0,vt=0,bad=0,caches=0,cx=0;for(let i=0;i<60;i++){const t={sid:'mw',wr:'test'+sz+i};let L;try{L=wkLay(t,{})}catch(e){bad++;continue}n++;
        for(let a=0;a<L.rooms.length;a++)for(let c=a+1;c<L.rooms.length;c++)if(ov(L.rooms[a],L.rooms[c]))bad++;
        cl+=L.rooms.some(q=>q.climb)?1:0;dr+=(L.drops||[]).length?1:0;cw+=L.rooms.some(q=>q.crawl)?1:0;vt+=(L.vaults||[]).length?1:0;caches+=L.caches.length;cx+=L.caches.filter(c=>{const R=L.rooms.find(q=>q.id===c.room);return R&&(R.stair||R.drop)}).length}
        o[sz]={n,cl,dr,cw,vt,bad,caches,cx}}wkTgtSize=sz0;return JSON.stringify(o)})()"""))
    chk('wreck and ruin layouts carry the moves, seeded per site: collapsed decks to climb, deck holes, crawlspaces, debris (large sites most); nothing over anything; no cache on a slope or in a hole',
        all(r[k]['bad']==0 for k in r) and r['L']['cl']>20 and r['A']['dr']>5 and r['A']['cw']>15 and r['L']['vt']>10 and all(r[k]['cx']==0 for k in r),r)
    # ---- in a large wreck: the moves
    m=await ev("ptJump('t_vault')");await pg.wait_for_timeout(1200)
    r=json.loads(await ev("""(()=>{const H=LR;if(!H||!H.Pl.vaults||!H.Pl.vaults.length)return JSON.stringify({none:1});const v=H.Pl.vaults[0],z0=H.z;let k=0;for(;k<40;k++)if(!lrTry(H,H.x,H.z-.08))break;const blocked=H.z>v.z1-.1;
      ptFace(H,H.x,v.z0-3);const near=!!wtVaultNear(H);const ok=wtVault(H);for(let i=0;i<40;i++){W.t+=.03;wtTick(H)}const over=H.z<v.z0&&!H.vlt;
      const shot=bdLOS(H,[H.x,v.y+.8,v.z1+1.5],[H.x,v.y+.8,v.z0-1.5]),high=bdLOS(H,[H.x,v.y+1.6,v.z1+1.5],[H.x,v.y+1.6,v.z0-1.5]);return JSON.stringify({blocked,near,ok,over,shot,high})})()"""))
    chk('debris across a compartment: you cannot walk through it; facing it close by, Space vaults you over; it stops a low shot (cover), not a standing one',m=='' and r.get('blocked') and r.get('near') and r.get('ok') and r.get('over') and not r.get('shot') and r.get('high'),{'msg':m,'r':r})
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,Pl=H.Pl,v=Pl.vaults[0],a=B.allies.find(a=>!a.dead)||B.foes.find(f=>!f.dead&&f.k!=='robot');if(!a)return JSON.stringify({noAlly:1});a.x=(v.x0+v.x1)/2;a.z=v.z1+2;a.y=v.y;a.path=null;let arr=false,i=0,over=false;for(;i<900&&!arr;i++){W.t+=1/30;arr=bdGoTo(H,a,a.x,v.z0-3,1/30,BRD.ally.spd);wtTick(H);if(a.trav==='vault')over=true}return JSON.stringify({arr,over})})()"""))
    chk('a scavenger (or a soldier) clambers over the debris (slower, its state "vault" for the art)',r.get('arr') and r.get('over'),r)
    m=await ev("ptJump('t_climb')");await pg.wait_for_timeout(1200)
    r=json.loads(await ev("""(()=>{const H=LR;const cr=H.Pl.lay.rooms.find(q=>q.climb);if(!cr)return JSON.stringify({none:1});const y0=H.y,sd=H.trDir||-1,far=sd<0?cr.z0-2:cr.z1+2;let k=0;for(;k<200;k++){if(!lrTry(H,H.x,H.z+sd*.1))break;if(sd<0?H.z<cr.z0-1:H.z>cr.z1+1)break}const y1=H.y;
      const a=H.bd.allies.find(a=>!a.dead)||H.bd.foes.find(f=>!f.dead&&f.k!=='robot');a.x=(cr.x0+cr.x1)/2;a.z=sd<0?cr.z1+1.5:cr.z0-1.5;a.y=y0;a.path=null;let arr=false,on=false;for(let i=0;i<900&&!arr;i++){W.t+=1/30;arr=bdGoTo(H,a,(cr.x0+cr.x1)/2,far,1/30,BRD.ally.spd);if(typeof bdDeckTick==='function')bdDeckTick(H,1/30);wtTick(H);if(a.trav==='climb')on=true}
      return JSON.stringify({y0,y1,sd,ay2:+(a.y-y0).toFixed(2),rise:typeof cr.stair==='object'?cr.stair.y1-cr.stair.y0:cr.stair,arr,on,ay:a.y})})()"""))
    chk('a collapsed deck: you climb (or go down) it a whole deck; a scavenger does too',m=='' and r.get('arr') and r.get('on') and abs(abs(r['y1']-r['y0'])-abs(r['rise']))<.1 and abs(abs(r['ay2'])-abs(r['rise']))<.1,{'msg':m,'r':r})
    m=await ev("ptJump('t_crawl')");await pg.wait_for_timeout(1200)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd;const cr=H.Pl.lay.rooms.find(q=>q.crawl);if(!cr)return JSON.stringify({none:1});const sd=cr.x0>H.x?1:-1;let k=0;for(;k<120;k++){if(!lrTry(H,H.x+sd*.1,H.z))break;if(bdRoomAt(H,H.x,H.z)===cr.id)break}
      const pos=[+H.x.toFixed(2),+H.z.toFixed(2),H.y,H.room,k,sd];for(let i=0;i<20;i++){W.t+=.05;bdTick(H)}const inC=bdRoomAt(H,H.x,H.z)===cr.id,cache=H.mis.lay.caches.some(c=>c.room===cr.id)||!H.mis.lay.caches.some(c=>!c.last);const low=bdLOS(H,[(cr.x0+cr.x1)/2,1.6,(cr.z0+cr.z1)/2],[(cr.x0+cr.x1)/2,1.6,(cr.z0+cr.z1)/2-1]);
      const P0=H.Pl.rooms[cr.par];return JSON.stringify({pos,cr:[cr.x0,cr.x1,cr.z0,cr.z1,cr.y],par:P0&&[P0.x0,P0.x1],dr:H.Pl.doors.filter(d=>d.B.id===cr.id).map(d=>[d.x,d.z,d.w]),sol:H.Pl.sol.filter(q=>Math.abs(q[1]-(cr.z0+cr.z1)/2)<2.5&&q[0]>Math.min(cr.x0,P0.x0)-1&&q[0]<Math.max(cr.x1,P0.x1)+1).map(q=>q.slice(0,6)),inC,trav:H.trav,crouch:+B.crouch.toFixed(2),spd:+(H.spd||0).toFixed(2),cache,low})})()"""))
    chk('a crawlspace: in it you are down on all fours (crouched, slow), with a cache inside (when the site has one to spare); nothing passes over its low ceiling',m=='' and r.get('inC') and r.get('trav')=='crawl' and r.get('crouch',0)>.8 and r.get('spd',1)<.8 and r.get('cache') and not r.get('low'),{'msg':m,'r':r})
    m=await ev("ptJump('t_drop')");await pg.wait_for_timeout(1200)
    r=json.loads(await ev("""(()=>{const H=LR;const d=(H.Pl.drops||[])[0];if(!d)return JSON.stringify({none:1});const y0=H.y,hp0=H.bd.hp;const dir=(d.lz0+d.lz1)/2<(d.z0+d.z1)/2?1:-1;let k=0;for(;k<60;k++){if(!lrTry(H,H.x,H.z+dir*.1))break;if(H.y<d.hi-.5)break}const down=H.y,hurt=hp0-H.bd.hp;
      let back=false;for(let j=0;j<60;j++){if(!lrTry(H,H.x,H.z-dir*.1))break;if(H.y>d.lo+.5){back=true;break}}const N=bdNav(H);let ai=0;for(let j=0;j<N.nz;j++)for(let i=0;i<N.nx;i++){const x=N.x0+i*N.c,z=N.z0+j*N.c;if(x>d.x0&&x<d.x1&&z>d.z0&&z<d.z1&&N.ok[j*N.nx+i])ai++}
      return JSON.stringify({y0,down,hi:d.hi,lo:d.lo,hurt,back,ai})})()"""))
    chk('a deck hole: you walk off its ledge and drop a deck (a jolt); you cannot climb back up it; no one else paths through it',m=='' and abs(r.get('down',9)-r.get('lo',0))<.05 and r.get('hurt',0)>0 and not r.get('back') and r.get('ai',1)==0,{'msg':m,'r':r})
    # ---- a ladder shaft: up it with Space at its foot, down it with Space at the top; the AI does not path through it
    m=await ev("ptJump('t_ladder')");await pg.wait_for_timeout(1200)
    r=json.loads(await ev("""(()=>{const H=LR;const d=(H.Pl.drops||[]).find(d=>d.ladder);if(!d)return JSON.stringify({none:1});const y0=H.y,near=wtLadderNear(H),hp0=H.bd.hp;let fx=[];const o=IW_ART.travFx;IW_ART.travFx=(H2,e,i)=>fx.push(e);
      let up=false,y1=0,dn=false,y2=0;try{up=wtLadder(H);for(let i=0;i<80&&H.lad;i++){W.t+=.03;wtTick(H)}y1=H.y;const L=d.lad;ptFace(H,H.x,L.z-L.up*3);const n2=wtLadderNear(H);dn=wtLadder(H);for(let i=0;i<80&&H.lad;i++){W.t+=.03;wtTick(H)}y2=H.y;
        return JSON.stringify({y0,lo:d.lo,hi:d.hi,near:!!(near&&near.up),up,y1,n2:!!(n2&&!n2.up),dn,y2,hurt:hp0-H.bd.hp,fx,vents:(H.Pl.vents||[]).length,crawl:(H.Pl.crawls||[]).length})}finally{IW_ART.travFx=o}})()"""))
    chk('a ladder shaft: at its foot Space climbs you a deck (no jolt); at the top Space takes you back down; the art gets "ladder"; a crawlspace\'s mouth is a vent grille for the art',
        m=='' and r.get('near') and r.get('up') and abs(r.get('y1',0)-r.get('hi',9))<.05 and r.get('n2') and r.get('dn') and abs(r.get('y2',9)-r.get('lo',0))<.05 and r.get('hurt')==0 and r.get('fx')==['ladder','ladder'] and r.get('vents')==r.get('crawl'),{'msg':m,'r':r})
    # ---- a boarding now and then: a buckled bulkhead to vault
    r=json.loads(await ev("""(()=>{let n=0;for(let i=0;i<60;i++){const L=bdLayout({kind:'carrier',name:'V'+i,seed:900+i*97});if((L.vaults||[]).length)n++}return JSON.stringify({n})})()"""))
    chk('in a boarding, now and then (about a third of draws) a buckled bulkhead to vault',r['n']>=8 and r['n']<=35,r)
    led=await ev(LED);chk('ledger exact',led=='exact',led)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('PASS' if not fails else 'FAILED: '+'; '.join(fails))
asyncio.run(main())
