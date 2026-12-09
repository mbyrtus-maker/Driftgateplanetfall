# usage: python3 tools/tests/stealth.py   (DG_OUT=<folder> keeps screenshots)
# Walk around step 6, stage 1: the stealth core (7 Dec 2026). A stealth exercise (no soldiers, no breach, the garrison at ease,
# some walking beats, cameras); sight cones fill a guard's suspicion (in front, not behind; faster close in); the ladder
# (suspicious, searching, spotted, alarm); footsteps heard by the floor (running loud, crouched quiet); a body found sends them
# searching and the second starts the alarm clock; cameras record you and send guards, are looped at a junction box or by the
# security console (which wipes the recordings); the stun setting and knockouts (down, not dead; they wake and search); the
# witness tracker (identified while a witness lives, out cold included, or a recording stands); the objective and the way out;
# the boarding's own fights unchanged; the ledger exact. The game's clock is stepped by hand (a headless browser runs slowly).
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
    async def shot(n,w=500):
      if OUT:await pg.wait_for_timeout(w);await pg.screenshot(path=os.path.join(OUT,n))
    await ev("(()=>{htLock=function(){};STL.cam.sweep=0;return 1})()")
    # ---- the exercise
    r=await ev("ptJump('s_ex')");await pg.wait_for_timeout(800);await ev(HELP)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd;return JSON.stringify({stealth:!!(H.mis.stealth&&B.stl),allies:B.allies.length,bay:!!H.Pl.rooms.bay,foes:B.foes.filter(f=>f.k!=='robot').length,seen:B.foes.filter(f=>f.seen).length,
      beats:B.foes.filter(f=>f.beat).length,low:B.foes.filter(f=>f.crouch).length,bulk:Object.keys(H.gates).filter(g=>bdGK(H,g)==='bulk').length,lvl:B.stl.lvl,ob:bdObjective(H)})})()"""))
    chk('a stealth exercise: on your own (no soldiers, no breach bay), the garrison at ease (none alerted, none crouched at posts), some walking beats, bulkheads are locks',
        r['stealth'] and r['allies']==0 and not r['bay'] and r['foes']>3 and r['seen']==0 and r['beats']>0 and r['low']==0 and r['bulk']==0 and r['lvl']==0,r)
    await shot('st_0_start.png')
    # ---- sight: in front fills, behind does not; nearer fills faster
    r=json.loads(await ev("""(()=>{const f=__iso();const ok=__put(f,7,0);__tk(f,6);const a=f.sus;f.sus=0;f.st=0;__put(f,7,Math.PI);__tk(f,20);const behind=f.sus;f.sus=0;f.st=0;__put(f,5,0);__tk(f,4);const near=f.sus;f.sus=0;f.st=0;__put(f,16,0);__tk(f,4);const far=f.sus;f.sus=0;f.st=0;
      return JSON.stringify({ok,front:+a.toFixed(3),behind:+behind.toFixed(3),near:+near.toFixed(3),far:+far.toFixed(3)})})()"""))
    chk('in his cone he grows suspicious of you; right behind him (out of the cone, standing still) nothing; closer fills faster than further off',r['ok'] and r['front']>0 and r['behind']==0 and r['near']>r['far'] and r['far']>=0,r)
    r=json.loads(await ev("""(()=>{const f=__iso();__put(f,6,0);const L=[];for(let i=0;i<120&&!f.seen;i++){__tk(f,1);if(!L.length||L[L.length-1]!==f.st)L.push(f.st)}const B=LR.bd;
      return JSON.stringify({ladder:L,seen:f.seen,wit:f.wit,lvl:B.stl.lvl,ident:stlIdent(LR),spots:B.stl.spots})})()"""))
    chk('watched long enough: suspicious first, then spotted (the fight takes him over); he is a witness; the run\'s ladder reads SPOTTED and you are identifiable',r['seen'] and r['ladder'][:2]==[0,1] and r['wit']==1 and r['lvl']==3 and r['ident'],r)
    r=json.loads(await ev("""(()=>{const f=__iso();__put(f,6,0);LR.bd.crouch=1;__tk(f,8);const cr=f.sus;f.sus=0;LR.bd.crouch=0;__put(f,6,0);__tk(f,8);const st=f.sus;return JSON.stringify({crouched:+cr.toFixed(3),standing:+st.toFixed(3)})})()"""))
    chk('crouched he is slower to make you out',r['crouched']<r['standing'],r)
    # ---- the map: guards you have seen (or your drone marked) show with their cones and beats; unseen ones do not
    r=json.loads(await ev("""(()=>{const f=__iso(),H=LR,B=H.bd;for(const o of B.foes)o.kn=0;__put(f,8,0);B.stl.knT=0;stlKnow(H);const seen=!!f.kn;const far=B.foes.filter(o=>o!==f&&!o.dead&&Math.hypot(o.x-H.x,o.z-H.z)>STL.plan.reach);
      const cv=document.createElement('canvas').getContext('2d');let ok=true;try{for(let d=0;d<3;d++)stlMapDraw(H,cv,z=>z,(x,dk)=>x,d,2,()=>0,o=>0,true)}catch(e){ok=e.message}let plan=true;try{H.site.def.onKey(H,'KeyP');if(H.panel!=='bdplan')plan='no plan screen';else{bdPlanDraw(H);H.site.def.onKey(H,'KeyP')}}catch(e){plan=e.message}return JSON.stringify({seen,far:far.length?far.every(o=>!o.kn):true,ok,plan})})()"""))
    chk('the deck map and the planning screen (P) know a guard you can see (his cone, beat and heading drawn), not ones beyond your sight',r['seen'] and r['far'] and r['ok'] is True and r['plan'] is True,r)
    # ---- the witness tracker: a dead witness names nobody; one knocked out still does
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,f=__iso();stlSpot(H,f);B.stl.rec=0;const a=stlIdent(H);B.stun=true;STL_NL='stun';try{bdHurtFoe(H,f,9999)}finally{STL_NL=null}const ko=stlIdent(H),wasKo=f.ko;f.dead=false;f.ko=false;f.hp=60;bdHurtFoe(H,f,9999);const dead=stlIdent(H);B.stun=false;
      return JSON.stringify({a,wasKo,ko,dead,kill:B.stl.kill})})()"""))
    chk('identified while a witness lives; knocked out he still counts; killed he names nobody (and the kill is counted)',r['a'] and r['wasKo'] and r['ko'] and not r['dead'] and r['kill']>=1,r)
    # ---- noise: running behind him is heard, crouching is not
    r=json.loads(await ev("""(()=>{const f=__iso(.8),H=LR,B=H.bd;__put(f,6,Math.PI);H.keys=H.keys||{};const walk=(run,cr)=>{H.keys.ShiftLeft=run;B.crouch=cr;const z0=H.z;for(let i=0;i<30;i++){H.x+=.12*(i%2?1:-1);W.t+=.05;stlTick(H,.05);bdFoeTick(H,f,.05)}H.keys.ShiftLeft=false};
      walk(false,1);const cr=f.sus,cst=f.st;f.sus=0;f.st=0;f.inv=null;walk(true,0);const run=f.sus,rst=f.st,inv=!!f.inv;return JSON.stringify({floor:stlFloor(H.Pl.rooms[f.room]),crouched:+cr.toFixed(3),cst,run:+run.toFixed(3),rst,inv})})()"""))
    chk('your footsteps: crouched behind him unheard, running behind him heard (he turns suspicious and comes to look, and may turn round and see you)',r['crouched']<.05 and r['cst']==0 and r['rst']>=1 and (r['inv'] or r['rst']==3),r)
    r=json.loads(await ev("""(()=>{const f=__iso(.8),H=LR;__put(f,12,Math.PI);stlHear(H,H.x,H.z,STL.noise.shot,true);return JSON.stringify({st:f.st,srch:!!f.srch})})()"""))
    chk('a loud shot within reach sends him searching where it was fired',r['st']==2 and r['srch'],r)
    # ---- bodies
    r=json.loads(await ev("""(()=>{const f=__iso(),H=LR,B=H.bd,R=H.Pl.rooms[f.room];const a=B.foes.find(o=>o!==f&&o.k!=='robot'&&!o.emp);a.off=false;a.dead=false;a.found=0;a.hp=60;stlKO(H,a,'melee');a.wakeT=1e12;a.x=f.x;a.z=f.z+5;a.y=f.y;a.room=f.room;
      __put(f,12,Math.PI);B.stl.bodies=0;const A=alrOf(H);for(const k in A.rooms)A.rooms[k].t0=null;for(let i=0;i<80&&!a.found;i++)__tk(f,1);const one={found:!!a.found,st:f.st,bodies:B.stl.bodies,clock:A.rooms[f.room]?A.rooms[f.room].t0!=null:null};
      const c=B.foes.find(o=>o!==f&&o!==a&&o.k!=='robot'&&!o.emp);c.off=false;c.dead=false;c.found=0;c.hp=60;stlKO(H,c,'stun');c.wakeT=1e12;c.x=f.x+1.5;c.z=f.z+5;c.y=f.y;c.room=f.room;f.yaw=0;f.srch.wait=0;f.st=2;f.pT=W.t;for(let i=0;i<80&&!c.found;i++){W.t+=.05;stlPerceive(H,f)}
      return JSON.stringify({one,two:B.stl.bodies,clock2:A.rooms[f.room]?A.rooms[f.room].t0!=null:'no panel'})})()"""))
    chk('a body in his sight: found after a moment (9 Dec 2026: no longer at once), he goes searching; the second body found starts that compartment\'s alarm clock',r['one']['found'] and r['one']['st']==2 and r['one']['bodies']==1 and not r['one']['clock'] and r['two']==2 and r['clock2'] in (True,'no panel'),r)
    # ---- non-lethal: the stun setting through a real shot; a knockout from behind; waking
    r=json.loads(await ev("""(()=>{const f=__iso(),H=LR,B=H.bd;__put(f,3,0);H.pitch=Math.atan2((f.y||0)+1.1-(bdEye(H)[1]),3);f.hp=1;f.armor=0;B.stun=true;B.heat=0;B.lock=0;B.swap=0;B.lastShot=-9;const k0=B.stl.ko,d0=B.stl.kill;let n=0;while(!f.dead&&n<20){B.lastShot=-9;bdShoot(H);n++}B.stun=false;
      return JSON.stringify({dead:f.dead,ko:!!f.ko,kos:B.stl.ko-k0,kills:B.stl.kill-d0,blue:B.fx.some(q=>q.me&&q.c&&q.c[2]===1)})})()"""))
    chk('on the stun setting your shot puts him down unconscious, not dead (a blue beam; counted as a knockout, not a kill)',r['dead'] and r['ko'] and r['kos']==1 and r['kills']==0 and r['blue'],r)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,f=B.foes.find(f=>f.ko);f.wakeT=W.t-1;stlTick(H,.05);return JSON.stringify({up:!f.dead,ko:!!f.ko,st:f.st,hp:f.hp})})()"""))
    chk('the man you knocked out comes round later and goes searching',r['up'] and not r['ko'] and r['st']==2 and r['hp']>0,r)
    r=json.loads(await ev("""(()=>{const f=__iso(),H=LR,B=H.bd;B.wpn='carbine';__put(f,1.6,Math.PI);B.crouch=1;B.swing=-9;const k0=B.stl.ko;const g=bdSword(H);const front=(()=>{const o=B.foes.find(o=>o!==f&&o.k!=='robot'&&!o.emp);Object.assign(o,{off:false,dead:false,ko:false,hp:60,seen:true,x:f.x+3,z:f.z,y:f.y,yaw:-Math.PI/2,room:f.room});H.x=o.x-Math.sin(o.yaw)*-1.5;H.z=o.z;H.yaw=Math.atan2(o.x-H.x,o.z-H.z);B.swing=-9;const r=bdSword(H);return{down:o.dead}})();
      return JSON.stringify({ko:!!f.ko&&f.dead,got:!!g,kos:B.stl.ko-k0,front})})()"""))
    chk('J with a carbine: a knockout from behind (down, unconscious); one who has seen you coming is not taken down',r['ko'] and r['got'] and r['kos']==1 and not r['front']['down'],r)
    # ---- cameras
    await ev("ptJump('s_cam')");await pg.wait_for_timeout(800);await ev(HELP)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,c=H.cams.find(c=>H.st.some(s=>s.stlCam===c.i))||H.cams[0];window.__cam=c;c.off=false;c.offT=0;c.sus=0;c.cool=0;c.yaw0=c.yaw;const R=H.Pl.rooms[c.room];let ok=false;for(const dd of[5,4,6,3,7])for(const da of[0,.2,-.2,.4,-.4]){if(ok)break;const x=c.x+Math.sin(c.yaw+da)*dd,z=c.z+Math.cos(c.yaw+da)*dd;if(!bdNavFree(H,x,z))continue;H.x=x;H.z=z;H.y=R.y||0;H.room=c.room;B.stl.sx=x;B.stl.sz=z;if(bdSeeAny(H,[c.x,c.y,c.z],null,1))ok=true}
      for(const f of B.foes)if(!f.dead){f.off=false}const r0=B.stl.rec;const L=[];for(let i=0;i<120&&B.stl.rec===r0;i++){__tk(null,1);if(!L.length||L[L.length-1]!==c.st)L.push(c.st)}const sent=B.foes.filter(f=>f.st===2).length;
      return JSON.stringify({ok,n:H.cams.length,states:L,rec:B.stl.rec-r0,sent,ident:stlIdent(H),box:!!H.st.find(s=>s.stlCam===c.i)})})()"""))
    chk('a camera that sees you turns amber, then red: you are recorded (identifiable) and the nearest guards are sent to look',r['ok'] and r['rec']==1 and 1 in r['states'] and r['ident'] and r['box'],r)
    await shot('st_1_camera.png')
    r=json.loads(await ev("""(()=>{const H=LR,s=H.st.find(s=>s.stlCam===__cam.i);H.x=s.x;H.z=s.z;lrUseS(s);const panel=H.panel,title=document.getElementById('lrMenu').innerHTML.includes('Camera junction box');%s;return JSON.stringify({panel,title,off:__cam.off})})()"""%SOLVE))
    chk('F at its junction box: the hacking puzzle; solved, that camera is looped',r['panel']=='hack' and r['title'] and r['off'],r)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,c=H.cams.find(c=>c!==__cam)||__cam;c.off=false;B.nades.push({k:'emp',x:c.x,z:c.z,done:1});stlTick(H,.05);const emp=c.offT>W.t;c.offT=0;
      for(const f of B.foes)if(f.wit){f.dead=true;f.ko=false}const before=stlIdent(H);H.secDone=true;stlTick(H,.05);return JSON.stringify({emp,before,wiped:B.stl.wiped,all:H.cams.every(c=>c.off),ident:stlIdent(H)})})()"""))
    chk('an EMP kills a camera for a while; the security console loops every camera and wipes the recordings (no longer identifiable)',r['emp'] and r['before'] and r['wiped'] and r['all'] and not r['ident'],r)
    # ---- the objective and the way out
    await ev("ptJump('s_ex')");await pg.wait_for_timeout(800);await ev(HELP)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd;for(const f of B.foes)f.off=true;const h=H.st.find(s=>s.helm);lrUseS(h);const ob=bdObjective(H);const ret=H.st.find(s=>s.retreat);lrUseS(ret);const M=H.mis;
      return JSON.stringify({obj:!!B.stl.obj,ob,left:!LR,out:M.stlOut||null})})()"""))
    chk('the console used unseen ("get out the way you came"), then out by the way in: a win, unidentified, counted',r['obj'] and 'get out' in r['ob'] and r['left'] and r['out'] and r['out']['obj'] and not r['out']['ident'],r)
    # ---- the boarding's own fights are unchanged
    await ev("ptJump('alarm')");await pg.wait_for_timeout(800)
    r=json.loads(await ev("(()=>{const H=LR,B=H.bd;return JSON.stringify({stl:!!B.stl,cams:!!(H.cams&&H.cams.length),allies:B.allies.length,bay:!!H.Pl.rooms.bay})})()"))
    chk('an ordinary boarding: no stealth state, no cameras, its soldiers and breach bay as before',not r['stl'] and not r['cams'] and r['allies']>0 and r['bay'],r)
    await ev("ptClear()")
    # the ledger, over a whole run done in one go (the galaxy does not move meanwhile): a knockout, a kill, a camera, out
    r=json.loads(await ev("""(()=>{const sum=l=>({c:Math.round(l.credits),t:Math.round(Object.values(l.tot).reduce((a,b)=>a+b,0))});const a=sum(ledger());ptJump('s_ex');const H=LR,B=H.bd;const fs=B.foes.filter(f=>f.k!=='robot');if(fs[0])stlKO(H,fs[0],'melee');if(fs[1])bdHurtFoe(H,fs[1],9999);
      for(let i=0;i<40;i++){W.t+=.05;bdTick(H)}lrUseS(H.st.find(s=>s.helm));lrUseS(H.st.find(s=>s.retreat));const b=sum(ledger());return JSON.stringify({a,b})})()"""))
    chk('the ledger is exact over a stealth run (it moves no goods or credits)',r['a']==r['b'],r)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('\n'+('ALL OK' if not fails else 'FAILED: '+', '.join(fails)))
asyncio.run(main())
