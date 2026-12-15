# Spelunking (1721_spelunk.js), the persistent copy started on its own: welded stowage and bolted vent grilles in wreck walks.
# Many seeded layouts: how many sites get stowage and vents, no room overlaps another, every stowage room has a cache. Then on
# foot in a large wreck: F at a welded door only says so (no hack), the seam cutter scans and cuts it open from metres off, its
# cache holds 2 or 3 personal goods; a vent grille's seam is its own small frame, and cutting it opens the crawlspace.
#   python3 tools/tests/persist_spelunk.py     (build test/index.html first)
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','test','index.html')))
OUT=os.environ.get('DG_OUT')
SURVEY="""(()=>{const s=S.sectors[W.sid];s.wrecks=s.wrecks||[];const out={S:[0,0,0,0],L:[0,0,0,0],A:[0,0,0,0]},bad=[];
 for(const[cls,sz]of[['fighter','S'],['destroyer','L'],['carrier','A']])for(let i=0;i<60;i++){const w={id:900000+i*7+(sz==='S'?0:sz==='L'?1:2),cls,side:'varkesh',name:'T',x:0,y:0,z:0,R:40,pts:[{k:'x',ore:{fe:1}}]};s.wrecks.push(w);
  const L=wkLay({wr:w.id,sid:W.sid},null);s.wrecks.pop();const st=L.rooms.filter(r=>r.stow),cr=L.rooms.filter(r=>r.crawl);out[sz][0]++;out[sz][1]+=st.length;out[sz][2]+=cr.length;
  for(const r of st){if(!L.caches.some(c=>c.room===r.id&&c.stow))bad.push('no cache '+w.id);const d=L.doors.find(d=>d.b===r.id);if(!d||!d.gate||d.kind!=='weld')bad.push('door '+w.id)}
  for(const r of cr){const d=L.doors.find(d=>d.b===r.id);if(!d||d.kind!=='vent')bad.push('vent '+w.id);else out[sz][3]++}
  for(let a=0;a<L.rooms.length;a++)for(let b=a+1;b<L.rooms.length;b++){const p=L.rooms[a],q=L.rooms[b];if(Math.abs((p.y||0)-(q.y||0))>.5&&!p.stair&&!q.stair)continue;if(p.stair||q.stair||p.drop||q.drop||p.lift||q.lift)continue;
   if(p.x0<q.x1-.05&&q.x0<p.x1-.05&&p.z0<q.z1-.05&&q.z0<p.z1-.05)bad.push('overlap '+w.id+' '+p.id+'/'+q.id)}}
 return JSON.stringify({out,bad:bad.slice(0,8),nbad:bad.length})})()"""
MK="""(()=>{const P=S.player;if(P.docked)undock();const p=W.player;p.vx=p.vy=p.vz=0;const s=S.sectors[W.sid],o={};
 for(const[k,n]of[['fe',200],['xc',60],['plate',20]])inv.add(o,k,n);
 const pts=wreckPts(o,false);for(const q of pts)Object.assign(q,{id:S.nextId++,wpt:1,x:p.x+100,y:p.y,z:p.z,heat:0,last:oreTotal(q),h0:oreTotal(q)});
 // a large wreck that has sealed stowage and a crawlspace
 let w=null;for(let i=0;i<400;i++){const c={id:S.nextId++,cls:'destroyer',mf:'varkesh',side:'varkesh',name:'Ironclad',x:p.x+100,y:p.y,z:p.z,q:q0(),R:60,born:S.T,until:S.T+9999,pts};s.wrecks=s.wrecks||[];s.wrecks.push(c);
  const L=wkLay({wr:c.id,sid:W.sid},null);if(L.rooms.some(r=>r.stow)&&L.rooms.some(r=>r.crawl)){w=c;break}s.wrecks.pop()}if(!w)return JSON.stringify({found:0});
 const t=wkNearWreck();if(!t)return JSON.stringify({near:0});const ok=wkWreckEnter(t);return JSON.stringify({ok:!!ok,in:!!LR})})()"""
# stand back from a door of a kind (k m, facing it), every other door open and every foe down (no zero-g: afloat you drift)
GO="""(k=>{const H=LR,B=H.bd;H.Pl.zg=[];if(H.zg){H.zg.f=0;H.zg.h=0}H.ey=0;for(const f of B.foes){f.dead=true;f.hp=0}const D=H.Pl.doors.find(d=>d.L&&d.L.spk===k&&!H.gates[d.gate].open);if(!D)return JSON.stringify(null);
 for(const g in H.gates){const E=H.Pl.doors.find(d=>d.gate===g);if(!(E&&E.L&&E.L.spk))H.gates[g].open=true}H.Pl._nav=null;
 const A=D.A,ns=D.ax==='n'||D.ax==='s',sd=ns?(D.z<(A.z0+A.z1)/2?1:-1):(D.x<(A.x0+A.x1)/2?1:-1);let k0=0;H.y=A.y||0;
 for(let u=1.5;u<=(k==='vent'?4:7);u+=.25){const x=ns?D.x:D.x+sd*u,z=ns?D.z+sd*u:D.z;if(!lrFloorAt(H.Pl,x,z,H.y)||bdBlocked(H,x,H.y+1.2,z))break;k0=u}
 H.x=ns?D.x:D.x+sd*k0;H.z=ns?D.z+sd*k0:D.z;H.room=bdRoomAt(H,H.x,H.z)||A.id;const e=bdEye(H),cy=(D.y||0)+(k==='vent'?.5:1.3);H.yaw=Math.atan2(D.x-e[0],D.z-e[2]);H.pitch=Math.atan2(cy-e[1],Math.hypot(D.x-e[0],D.z-e[2]));
 const s=H.st.find(q=>q.gate===D.gate);return JSON.stringify({gate:D.gate,k:k0,room:D.L.b,stn:s?[s.x,s.z,s.name,s.sub]:null})})"""
TRACE="""(()=>{const H=LR,B=H.bd;window.__tr=setInterval(()=>{try{const c=B.cut;if(!c||!LR)return;const p=bdCutAt(c,c.d+.1),D=c.D,wx=c.ns?D.x+p[0]:D.x+c.sd*.12,wz=c.ns?D.z+c.sd*.12:D.z+p[0],wy=D.y+p[1],e=bdEye(H),dx=wx-e[0],dy=wy-e[1],dz=wz-e[2];H.yaw=Math.atan2(dx,dz);H.pitch=Math.asin(dy/Math.hypot(dx,dy,dz));B.trig=true}catch(x){}},16);return 1})()"""
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:600] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],**({'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}))
    pg=await b.new_page(viewport={'width':1200,'height':800});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=180000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=60000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{htLock=function(){};return 1})()")
    # the test browser draws a few frames a second: the cut is sped up (its speed is not what is tested here)
    await ev("(()=>{BRD.torch.spd=3;return 1})()")
    s=json.loads(await ev(SURVEY));o=s['out']
    chk('layouts: stowage and vents seeded, every one with its door and cache, no room overlaps another',s['nbad']==0 and o['L'][1]>0 and o['A'][1]>o['L'][1]*.8 and o['L'][2]>0,s)
    led0=await ev("JSON.stringify(ledger())")
    r=json.loads(await ev(MK));chk('in a large wreck with stowage and a crawlspace',r.get('in'),r);await pg.wait_for_timeout(1500)
    d=json.loads(await ev(GO+"('weld')"));chk('a welded door with room in front of it',d and d['k']>=3,d)
    if not d:return
    g=d['gate']
    # F at the door: only words, no hack
    await ev(f"(()=>{{const H=LR,s=H.st.find(q=>q.gate==='{g}');H.site.def.use(H,s);return 1}})()")
    m=await ev("LR.bd.msg");chk('F at a welded door: no lock to hack, it says so',(await ev(f"!LR.gates['{g}'].open&&!LR.hack"))and 'Welded' in m,m)
    await ev("(()=>{LR.site.def.onKey(LR,'KeyT');return 1})()");await pg.wait_for_timeout(700)
    await ev("(()=>{LR.site.def.onMouse(LR,2,1);return 1})()")
    for _ in range(20):
      await pg.wait_for_timeout(300)
      if await ev("!!LR.bd.cut"):break
    c=json.loads(await ev("JSON.stringify(LR.bd.cut&&{id:LR.bd.cut.id,len:LR.bd.cut.len,frame:LR.bd.cut.P===BRD.torch.frame,msg:LR.bd.msg})"))
    chk('the scan marks the whole frame and says a space is sealed behind it',c and c['id']==g and c['frame'] and 'sealed space' in c['msg'],c)
    if OUT:await pg.screenshot(path=os.path.join(OUT,'s1_weld_seams.png'))
    chk('a rival crew leaves the stowage cache alone while it is shut',await ev(f"spkShut(LR,'{d['room']}')"))
    await ev(TRACE)
    for _ in range(40):
      await pg.wait_for_timeout(1000)
      if await ev(f"!!LR.gates['{g}'].open"):break
    await ev("(()=>{clearInterval(window.__tr);LR.bd.trig=false;return 1})()")
    chk('cutting along the seams opens the welded door',await ev(f"!!LR.gates['{g}'].open"))
    pc=json.loads(await ev(f"(()=>{{const H=LR,M=H.mis,C=M.lay.caches.find(c=>c.room==='{d['room']}');if(!C)return'null';const L=pgCacheAll(M,C.i),st=H.st.find(q=>q.id==='wkc'+C.i);return JSON.stringify({{n:L.length,v:L.map(e=>e.v),stow:!!C.stow,name:st&&st.name}})}})()"))
    chk('the stowage cache holds 2 or 3 personal goods',pc and pc['stow'] and 2<=pc['n']<=3 and pc['name']=='Stowage cache',pc)
    # the vent
    await ev("(()=>{LR.bd.cut=null;return 1})()")
    d=json.loads(await ev(GO+"('vent')"));chk('a bolted vent grille',d and d['k']>=1.5,d)
    if d:
      g=d['gate']
      await ev(f"(()=>{{const H=LR,s=H.st.find(q=>q.gate==='{g}');H.site.def.use(H,s);return 1}})()")
      chk('F at a vent grille: no lock, it says so',(await ev(f"!LR.gates['{g}'].open"))and 'vent grille' in (await ev("LR.bd.msg")))
      await ev("(()=>{LR.site.def.onMouse(LR,2,1);return 1})()")
      for _ in range(20):
        await pg.wait_for_timeout(300)
        if await ev("!!LR.bd.cut"):break
      c=json.loads(await ev("JSON.stringify(LR.bd.cut&&{id:LR.bd.cut.id,len:LR.bd.cut.len,top:Math.max(...LR.bd.cut.P.map(p=>p[1])),msg:LR.bd.msg})"))
      chk('the scan marks the grille\'s own small frame',c and c['id']==g and c['top']<1,c)
      if OUT:await pg.screenshot(path=os.path.join(OUT,'s2_vent_seams.png'))
      await ev(TRACE)
      for _ in range(30):
        await pg.wait_for_timeout(1000)
        if await ev(f"!!LR.gates['{g}'].open"):break
      await ev("(()=>{clearInterval(window.__tr);LR.bd.trig=false;return 1})()")
      chk('cutting the grille opens the crawlspace',await ev(f"!!LR.gates['{g}'].open"))
    chk('no page errors',not [e for e in errs if '404' not in e],errs[:4])
    await b.close()
asyncio.run(main())
print('FAILED: '+', '.join(fails) if fails else 'all ok')
