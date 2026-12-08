# usage: python3 tools/tests/decks.py   (DG_OUT=<folder> keeps screenshots)
# Boardings over more than one deck (the user, 7 Dec 2026: "For the larger builds go up and down floors, side compartments not
# always forward. Etc."). Checks: the layouts (no two compartments over one another in plan; carriers, Depots and Stations span
# decks, turn and double back, with dead ends; a destroyer one stair; an escort flat; the objective up, down or level by seed);
# a soldier walks the whole route over the decks on the floor under him; no sight through a deck wall, sight down a stairwell;
# a grenade dropped down the stairwell lands at its foot; the lift (its door the stair door's kind, a ride up and down, the call
# panel, its doorways only meet the floor at the car's deck, guards never path through it); the dead ends (the armoury's locker
# once; the strongroom's safe: empty on an exercise, the owner's pay chest from the owner's treasury on a real boarding, the ledger
# exact); the guards on the floor of their deck; the objective line and the deck on the HUD; the co-op snapshot carries the lifts.
# Run in the playtest sandbox (?playtest=1: nothing is saved).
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
    await ev("(()=>{htLock=function(){};return 1})()")
    async def shot(n,w=900):
      if OUT:await pg.wait_for_timeout(w);await pg.screenshot(path=os.path.join(OUT,n))
    # ---- the layouts
    r=json.loads(await ev("""(()=>{const ov=(a,b)=>a.x0<b.x1-.05&&b.x0<a.x1-.05&&a.z0<b.z1-.05&&b.z0<a.z1-.05,out={};
      for(const M of [{kind:'escort',name:'E'},{kind:'destroyer',name:'Dx'},{kind:'carrier',name:'Cx'},{kind:'depot',lvl:0,name:'Dp'},{kind:'station',lvl:1,name:'S1'},{kind:'station',lvl:3,name:'S3'},{kind:'station',lvl:5,name:'S5'}]){const L=bdLayout(M);let bad=0;for(let i=0;i<L.rooms.length;i++)for(let j=i+1;j<L.rooms.length;j++)if(ov(L.rooms[i],L.rooms[j]))bad++;
        out[M.kind+(M.lvl||'')]={bad,decks:new Set(L.rooms.map(r=>r.y||0)).size,stairs:L.rooms.filter(r=>r.stair).length,lifts:(L.lifts||[]).length,back:L.rooms.filter(r=>r.back).length,deads:L.rooms.filter(r=>r.dead).map(r=>r.dead).sort().join('/')}}
      const ys=[];for(let i=0;i<16;i++){const L=bdLayout({kind:'carrier',name:'Hull '+i}),o=L.rooms.find(r=>r.id===L.obj.room);ys.push(o.y||0)}out.objY=[...new Set(ys)].sort((a,b)=>a-b);return JSON.stringify(out)})()"""))
    big=[r[k] for k in ['carrier','depot','station1','station3','station5']]
    chk('no two compartments stand over one another in plan, on any layout',all(r[k]['bad']==0 for k in r if k!='objY'),r)
    chk('carriers, Depots and Stations span two or more decks, turn and double back, with dead ends (armoury, security office or strongroom); the carrier and the Stations have a lift',
        all(x['decks']>=2 and x['back']>0 and x['deads'] for x in big) and r['carrier']['lifts']==1 and r['station1']['lifts']==1 and r['station5']['lifts']==1,r)
    chk('a destroyer: one stairwell, two decks, no lift; an escort: one deck as before',r['destroyer']['stairs']==1 and r['destroyer']['decks']==2 and r['destroyer']['lifts']==0 and r['escort']['decks']==1 and r['escort']['stairs']==0,r)
    chk('the objective lands above, below or on the breach\'s deck by the layout\'s seed',any(y>0 for y in r['objY']) and any(y<0 for y in r['objY']),r['objY'])
    # ---- the stairs: a soldier walks the route over the decks
    m=await ev("ptJump('stairs')");await pg.wait_for_timeout(800)
    r=json.loads(await ev("""(()=>{const H=LR,Pl=H.Pl;for(const g in H.gates)H.gates[g].open=true;Pl._nav=null;H.bd.foes.forEach(f=>{f.dead=true});const O=Pl.obj,a=H.bd.allies[0];a.x=Pl.spawn[0];a.z=Pl.spawn[1];a.path=null;let arr=false,i=0,off=0,maxY=0,minY=0;const seen=[];
      for(;i<8000&&!arr;i++){arr=bdAllyGo(H,a,O.x,O.z,1/30);bdDeckTick(H,1/30);if(Math.abs(a.y-bdFY(H,a.x,a.z,a.y))>.05)off++;maxY=Math.max(maxY,a.y);minY=Math.min(minY,a.y);const rm=bdRoomAt(H,a.x,a.z);if(rm&&seen[seen.length-1]!==rm)seen.push(rm)}
      return JSON.stringify({arr,off,maxY,minY,objY:Pl.rooms[O.room].y||0,decks:Pl.decks,seen})})()"""))
    chk('a soldier walks from the breach to the bridge over the decks (up and down the stairwells), always on the floor under him',m=='' and r['arr'] and r['off']==0 and 'stairs' in r['seen'] and 'xpass' in r['seen'] and (r['maxY']>=4.4 or r['minY']<=-4.4),r)
    r=json.loads(await ev("""(()=>{const H=LR,Pl=H.Pl,s=Pl.rooms.stairs,hg=Pl.rooms.hangar,m=Pl.doors.find(d=>d.B.id==='stairs'&&!(d.L&&d.L.lift)).A,mx=(s.x0+s.x1)/2;const f=z=>bdFY0(H,mx,z)+1.5;
      return JSON.stringify({wall:bdLOS(H,[m.x0+2,(m.y||0)+1.5,m.z0+2],[hg.x0+3,(hg.y||0)+1.5,hg.z1-3]),stair:bdLOS(H,[mx,f(s.z1-1),s.z1-1],[mx,f(s.z0+1),s.z0+1]),floor:bdLOS(H,[hg.x0+3,(hg.y||0)+1.5,hg.z1-3],[hg.x0+3,(hg.y||0)-3,hg.z1-3])})})()"""))
    chk('no sight or shot through a deck wall or a floor; down the stairwell, yes',not r['wall'] and r['stair'] and not r['floor'],r)
    r=json.loads(await ev("""(()=>{const H=LR,Pl=H.Pl,s=Pl.rooms.stairs,st=Pl.lay.rooms.find(o=>o.id==='stairs').stair,top=st.y1>st.y0;const far=bdDeckFar(Pl.lay,Pl.lay.rooms.find(o=>o.id==='stairs'));const zt=far?s.z1-1.5:s.z0+1.5,zb=far?s.z0+1:s.z1-1;
      // stand at the top of the flight and drop a grenade down it
      const zTop=top?zt:zb;H.x=(s.x0+s.x1)/2;H.z=zTop;H.y=bdFY0(H,H.x,H.z);H.yaw=Math.atan2(0,(top?zb:zt)-zTop);H.pitch=-.25;const B=H.bd;B.gren={frag:3};B.gsel='frag';B.cook=0;bdThrow(H);const N=B.nades[B.nades.length-1],p=N.pts[N.pts.length-1];
      return JSON.stringify({from:+H.y.toFixed(2),land:+(+p[1]).toFixed(2),floor:+bdFY0(H,p[0],p[2]).toFixed(2)})})()"""))
    chk('a grenade dropped from the top of the stairwell falls down it and lands on the floor where it comes to rest',r['land']<r['from']-1.5 and abs(r['land']-r['floor']-.08)<.05,r)
    await shot('decks_stairs.png')
    # ---- the lift
    r=json.loads(await ev("""(()=>{const H=LR,Pl=H.Pl,f=Object.values(Pl.lifts)[0],out={};const dS=Pl.doors.find(d=>d.B.id==='stairs'),dL=Pl.doors.find(d=>d.B.id===f.room);out.kinds=[dS.gate?Pl.gk[dS.gate]:null,dL.gate?Pl.gk[dL.gate]:null];
      for(const g in H.gates)H.gates[g].open=true;f.y=f.to=f.y0;H.x=f.cx;H.z=f.z1+2.5;H.y=f.y0;let k=0;for(;k<60;k++)if(!lrTry(H,H.x,H.z-.1))break;out.inCar=bdRoomAt(H,H.x,H.z)===f.room;
      const s=H.st.find(q=>q.liftCar);out.use=BD_SHIP.def.use(H,s);for(let i=0;i<240;i++)bdDeckTick(H,1/30);out.yUp=+H.y.toFixed(2);out.stn=s.y;
      let k2=0;for(;k2<200;k2++)if(!lrTry(H,H.x,H.z-.1))break;out.outTop=bdRoomAt(H,H.x,H.z);out.yOut=+H.y.toFixed(2);
      H.x=f.cx;H.z=f.z1+2.5;H.y=f.y0;let k3=0;for(;k3<60;k3++)if(!lrTry(H,H.x,H.z-.1))break;out.blocked=H.z>f.z1-1.2;out.bz=+H.z.toFixed(2);
      const c=H.st.find(q=>q.liftCall&&Math.abs(q.lv-f.y0)<.01);BD_SHIP.def.use(H,c);for(let i=0;i<240;i++)bdDeckTick(H,1/30);out.called=f.y===f.y0;
      const N=bdNav(H);let n=0;for(let j=0;j<N.nz;j++)for(let i=0;i<N.nx;i++){const x=N.x0+i*N.c,z=N.z0+j*N.c;if(x>f.x0&&x<f.x1&&z>f.z0&&z<f.z1&&N.ok[j*N.nx+i])n++}out.aiCells=n;out.y0=f.y0;out.y1=f.y1;
      return JSON.stringify(out)})()"""))
    chk('the lift: its door the same kind as the stair door; in, F, up a deck (the panel rides with the car); out at the top; the bottom doorway no longer meets the floor; the call panel brings it back; guards and soldiers never path through it',
        r['kinds'][0]==r['kinds'][1] and r['inCar'] and r['use'] and abs(r['yUp']-r['y1'])<.01 and abs(r['stn']-r['y1'])<.01 and r['outTop']=='hangar' and abs(r['yOut']-r['y1'])<.01 and r['blocked'] and r['called'] and r['aiCells']==0,r)
    # ---- the guards on their decks; the objective line; the deck on the HUD; the co-op snapshot
    await ev("ptJump('stairs')");await pg.wait_for_timeout(2500)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,Pl=H.Pl;const off=B.foes.filter(f=>!f.dead&&Math.abs((f.y||0)-bdFY(H,f.x,f.z,f.y||0))>.05).length,up=B.foes.filter(f=>Math.abs(f.y||0)>4).length;
      const O=Pl.obj,R=Pl.rooms[O.room];H.y=Pl.decks.find(d=>Math.abs(d-(R.y||0))>1);const ob=bdObjective(H);let snap=null;try{snap=bdcSnap(H,{B:H.bd,fxq:[],evq:[],pid:'x',A:1})}catch(e){snap={err:e.message}}
      return JSON.stringify({off,up,ob,lf:snap&&snap.lf,deck:bdDeckOf(H,H.y),n:Pl.decks.length})})()"""))
    chk('every guard stands on the floor of his own deck (some on the deck above or below)',r['off']==0 and r['up']>0,r)
    chk('the objective line says when the objective is on another deck, and which way; the co-op snapshot carries the lift',(' deck' in r['ob'] and (' up' in r['ob'] or ' down' in r['ob'])) and isinstance(r['lf'],list) and len(r['lf'])==1,r)
    # ---- a side branch (a Station's lift lobby)
    m=await ev("ptJump('branch')");await pg.wait_for_timeout(800)
    r=json.loads(await ev("(()=>{const H=LR,Pl=H.Pl;return JSON.stringify({room:H.room,sec:!!H.st.find(s=>s.sec&&s.room==='secoff'),arms:!!Pl.rooms.arms,par:Pl.rooms.secoff&&Pl.rooms.secoff.par,y:H.y})})()"))
    chk('a side branch: the lift lobby, a deck up or down, with the security office (the security console) and the armoury off it',m=='' and r['room']=='lobby' and r['sec'] and r['arms'] and r['par']=='lobby' and r['y']!=0,r)
    await shot('decks_branch.png')
    # ---- the dead ends
    m=await ev("ptJump('armoury')");await pg.wait_for_timeout(800)
    r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,s=lrNear();B.cells=0;B.shield=0;const a=BD_SHIP.def.use(H,s),c1=B.cells,sh=B.shield;B.cells=0;BD_SHIP.def.use(H,s);return JSON.stringify({s:s&&s.id,a,c1,sh,max:B.shieldMax,again:B.cells})})()"""))
    chk('the armoury\'s arms locker: spare cells and a fresh shield pack, once',m=='' and r['a'] and r['c1']>0 and (not r['max'] or r['sh']==r['max']) and r['again']==0,r)
    r=json.loads(await ev("""(()=>{const H=LR,M=H.mis,P=S.player;const before={cr:P.credits};bdDeckSafe(H,'x1');const ex=H.bd.msg;
      // the same safe on a real boarding: the owner's pay chest, from the owner's treasury
      const T=S.econ.treasury,own=M.owner,t0=T[own],c0=P.credits;M.real=1;M.ex=0;bdDeckSafe(H,'x2');const got=P.credits-c0,lost=t0-T[own];M.real=0;M.ex=1;
      return JSON.stringify({ex,got,lost,want:Math.min(BDECK.loot[M.kind],Math.floor(t0)),msg:H.bd.msg,led:"""+LED+"""})})()"""))
    chk('the strongroom\'s safe: empty on an exercise; on a real boarding the owner\'s pay chest moves from the owner\'s treasury to you; the ledger exact',
        'empty' in r['ex'] and r['got']==r['lost'] and r['got']==r['want'] and r['got']>0 and r['led']=='exact',r)
    r=json.loads(await ev("(()=>{const P=S.player,A=ACTS.find(a=>a.n===5),ids=['v_decks','v_safe','v_lock'],have=ids.every(i=>A.steps.some(s=>s[0]===i));return JSON.stringify({have,decks:stCt(P,'bddeck'),safe:stCt(P,'bdsafe'),live:pxLive()&&pxHuman(P)})})()"))
    chk('the storyline: Act V has the three steps (another deck, a strongroom safe, a lockdown); the deck change and the safe were counted',r['have'] and (not r['live'] or (r['decks']>=1 and r['safe']>=1)),r)
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('PASS' if not fails else 'FAILED: '+'; '.join(fails))
asyncio.run(main())
