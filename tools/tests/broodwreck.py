# usage: python3 tools/tests/broodwreck.py   (DG_OUT=<folder> keeps screenshots; N=<wrecks> each side, default 8)
# Brood wrecks on foot (Matt's playtest, 9 Dec 2026: "Had the wreck of a gullet brood ship. Boarded used the wrong tileset ...,
# failed the hack and the torch didn't work"). A Gullet's wreck boarded on foot is dressed in the Brood's flesh (the Queen's insides,
# no human art), its doors are living membranes (no hacking puzzle; F says so; T's torch cuts the short line even after an alarm; the
# objective says so), it has no security robots and no console. A power's wreck keeps its door locks and hacking. In both, over N
# seeded layouts each, every door lock can be reached and used where it stands (the lock at the top of a collapsed deck stood at the
# slope's foot height, out of reach) and the torch cuts every door; the ledger stays exact.
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT');N=int(os.environ.get('N','8'))
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-S.ledger0.tot[e]).toFixed(2));if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b.join(' '):'exact'})()"""
# a capital wreck beside you (the ledger is measured from here: the test's salvage is the only thing it adds), and in on foot
MK="""(side=>{const P=S.player;if(P.docked)undock();const p=W.player;p.vx=p.vy=p.vz=0;const s=S.sectors[W.sid],o={};
 for(const[k,n]of[['fe',200],['xc',60],['plate',20]])inv.add(o,k,n);
 const pts=wreckPts(o,side==='brood');for(const q of pts)Object.assign(q,{id:S.nextId++,wpt:1,x:p.x+100,y:p.y,z:p.z,heat:0,last:oreTotal(q),h0:oreTotal(q)});
 const w={id:S.nextId++,cls:'destroyer',mf:side,side,name:side==='brood'?'Gullet':'Ironclad',x:p.x+100,y:p.y,z:p.z,q:q0(),R:60,born:S.T,until:S.T+9999,pts};s.wrecks=s.wrecks||[];s.wrecks.push(w);window.__w=w;
 S.ledger0=ledger();const t=wkNearWreck();if(!t)return JSON.stringify({near:0});const ok=wkWreckEnter(t);const H=LR;
 return JSON.stringify({ok,style:H&&H.Pl&&H.Pl.S&&H.Pl.S.key,bw:!!(H&&H.Pl&&H.Pl.bw),robots:H?H.bd.foes.filter(f=>f.k==='robot').length:-1,sec:H?H.st.some(x=>x.sec):null,kinds:H?H.st.filter(x=>x.gate).map(x=>bdGK(H,x.gate)):[],art:typeof QFM==='object'&&QFM.ready})})"""
LEAVE="(()=>{if(LR)lrLeave(true);W.wkOn=null;const s=S.sectors[W.sid];s.wrecks=s.wrecks.filter(w=>w!==__w);return 1})()"
# every shut door: stand at its lock, check F's answer, fail the hack where there is one (the alarm seals the doors), then trace the torch's line
SWEEP="""(()=>{const H=LR,B=H.bd,out=[];for(const f of B.foes){f.dead=true;f.hp=0}
 for(const s of H.st.filter(x=>x.gate)){const g=H.gates[s.gate];if(g.open)continue;const D=H.Pl.doors.find(d=>d.gate===s.gate);B.cut=null;H.hack=null;lrPanel(null);
  H.x=s.x;H.z=s.z;H.y=D.y||0;H.yaw=Math.atan2(D.x-H.x,D.z-H.z);const n=lrNear(),r={g:s.gate,kind:bdGK(H,s.gate),reach:!!(n&&n.gate===s.gate),sy:s.y,dy:D.y||0};
  lrUseS(s);r.hack=!!H.hack;if(H.hack){let k=0;while(H.hack&&k++<200){const Q=H.hack;bdHackKey(H,Q.code[Q.guess.length]%4+1)}r.alarm=B.alarm;r.sealed=!!g.sealed}else r.say=B.say||B.msg;
  bdTorch(H);const c=B.cut;r.cut=!!c;if(c){r.line=+c.len.toFixed(2);B.trig=true;let it=0;while(B.cut&&it++<1500){const p=bdCutAt(c,c.d+.12),tx=c.ns?D.x+p[0]:D.x+c.sd*.12,tz=c.ns?D.z+c.sd*.12:D.z+p[0],ty=(D.y||0)+p[1],e=bdEye(H),dx=tx-e[0],dy=ty-e[1],dz=tz-e[2];
   H.yaw=Math.atan2(dx,dz);H.pitch=Math.atan2(dy,Math.hypot(dx,dz));B.hp=100;bdShipTick(H,1/30);W.t+=1/30}B.trig=false}r.open=!!g.open;r.obj=bdObjective(H);out.push(r)}
 return JSON.stringify(out)})()"""
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info)[:700] if info!='' else ''),flush=True)
  if not ok:fails.append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1280,'height':760});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{htLock=function(){};return 1})()");await pg.wait_for_function('window.__dg&&__dg.ev("typeof QFM===\'object\'&&QFM.ready")',timeout=60000)
    for side in ['brood','varkesh']:
      bad=[];firsts=[];n=0
      for k in range(N):
        r=json.loads(await ev(MK+"('"+side+"')"));await pg.wait_for_timeout(400)
        if k==0:
          if side=='brood':
            chk('a Brood wreck inside: the flesh set and the Queen\'s dressing, no security robots, no console, every door a membrane',r.get('ok') and r.get('style')=='brood' and r.get('bw') and r.get('robots')==0 and r.get('sec') is False and r.get('kinds') and all(x=='membrane' for x in r['kinds']),r)
            if OUT:
              await ev("(()=>{const H=LR;for(const f of H.bd.foes){f.dead=true;f.hp=0}H.x=H.Pl.spawn[0];H.z=H.Pl.spawn[1]-2;H.yaw=Math.PI;H.pitch=0;return 1})()");await pg.wait_for_timeout(1500);await pg.screenshot(path=os.path.join(OUT,'bw_inside.png'))
          else:
            chk('a power\'s wreck keeps its own set and its door locks',r.get('ok') and r.get('style')!='brood' and not r.get('bw') and r.get('kinds') and all(x!='membrane' for x in r['kinds']),r)
        S2=json.loads(await ev(SWEEP));n+=len(S2);firsts+=S2[:1]
        bad+=[x for x in S2 if not(x['reach'] and x['cut'] and x['open'])]
        led=await ev(LED)
        if led!='exact':bad.append({'ledger':led})
        await ev(LEAVE);await pg.wait_for_timeout(200)
      if side=='brood':
        chk('Brood membranes: F starts no hacking puzzle and says how through; the objective names the membrane; the torch\'s short line (never the whole frame)',all(not x['hack'] and 'membrane' in (x.get('say') or '').lower() and x['line']<4 for x in firsts) and all('membrane' in x['obj'].lower() or x['open'] for x in firsts),firsts[:2])
      else:
        chk('a power\'s wreck: F starts the hacking puzzle; failing it sounds the alarm and seals the doors',all(x['hack'] and x['alarm'] and x['sealed'] for x in firsts),firsts[:2])
      chk(f'{side}: over {N} wrecks ({n} doors) every door lock is reachable where it stands and the torch cuts every door; ledger exact',n>0 and not bad,bad[:3])
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('ALL OK' if not fails else 'FAILED: '+'; '.join(fails))
asyncio.run(main())
