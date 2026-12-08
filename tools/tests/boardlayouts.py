# usage: python3 tools/tests/boardlayouts.py   (DG_OUT=<folder> keeps screenshots)
# STEP 4: boarding layouts by target type. The escort's layout is unchanged (rooms, doors, stations); a destroyer's and a
# carrier's (and, with STAGE 3, a Depot's and each Station level's) are built from the same rules: every compartment reachable
# once its doors are open and none before, the garrison spread over all of them (the count from the garrison rules), the
# officer with the key in his compartment, the robots, the security console and the objective; the route longer by type.
# Run as the station's boarding exercise (no stakes). Ledger exact.
# (multi-floor, 7 Dec 2026) the bigger layouts span decks: each station is checked on its own floor height, and the garrison
# check covers the compartments on the route (stairwells, lifts, cross passages and dead ends may be left empty).
import asyncio,json,os,sys
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.environ.get('DG_GAME',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html')))
OUT=os.environ.get('DG_OUT')
LED="""(()=>{const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push(e);if(Math.abs(l.credits-S.ledger0.credits)>1e-6)b.push('cr');return b.length?'DRIFT '+b.join(' '):'exact'})()"""
fails=[]
def chk(name,ok,info=''):
  print(('ok   ' if ok else 'FAIL ')+name+(' · '+str(info) if info!='' else ''),flush=True)
  if not ok:fails.append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page(viewport={'width':1400,'height':860});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    await pg.goto(GAME+'?name=Tester',wait_until='domcontentloaded');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=120000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1500)
    await pg.wait_for_function('window.__dg&&__dg.ev("!!(S&&S.player)")',timeout=30000)
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await ev("(()=>{const F=bdOwnAll();F.armor='medium';F.util=['shield','grenade'];htLock=function(){};return 1})()")
    async def shot(n,w=900):
      if OUT:await pg.wait_for_timeout(w);await pg.screenshot(path=os.path.join(OUT,n))
    async def until(cond,secs=60):
      for i in range(int(secs*4)):
        if await ev(cond):return True
        await pg.wait_for_timeout(250)
      return False
    # the escort's layout is exactly the hand-built one
    r=json.loads(await ev("(()=>{BDR.on=false;BLD.on=false;const L=bdLayout({kind:'escort',name:'x'});BDR.on=true;BLD.on=true;return JSON.stringify({rooms:L.rooms.map(r=>[r.id,r.x0,r.x1,r.z0,r.z1,r.h]),doors:L.doors.map(d=>[d.a,d.b,d.c,d.gate,d.kind]),crates:L.crates.length,key:L.keyRoom,rb:L.robots.length})})()"))
    chk('with random layouts off, the escort layout is the hand-built one: breach, crew mess, engineering, bridge; a bulkhead, a lock, the bridge\'s key door; 13 crates; one robot',r['rooms']==[['breach',-5,5,-12,0,3.6],['mess',-7,7,-28.4,-12.4,3.6],['eng',-8,8,-46.8,-28.8,4.2],['bridge',-6,6,-59.2,-47.2,3.8]] and r['doors']==[['breach','mess',0,'g0','bulk'],['mess','eng',3,'g1','lock'],['eng','bridge',-3,'g2','key']] and r['crates']==13 and r['key']=='eng' and r['rb']==1,r)
    # (the user, 7 Dec 2026) random layouts: the objective exactly BDR.N rooms from the entry, whatever the draw (stairwells, lifts and
    # cross passages not counted); no two compartments over one another; the draws differ
    r=json.loads(await ev("""(()=>{const ov=(a,b)=>a.x0<b.x1-.05&&b.x0<a.x1-.05&&a.z0<b.z1-.05&&b.z0<a.z1-.05,o={};for(const[k,lv]of[['escort',0],['destroyer',0],['carrier',0],['depot',0],['station',1],['station',2],['station',3],['station',4],['station',5]]){let bad=0,ovl=0,err=0;const ords=new Set(),lens=new Set();
      for(let i=0;i<80;i++){let L;try{L=bdLayout({kind:k,lvl:lv,name:'R'+i,seed:7+i*104729})}catch(e){err++;continue}const n=bdLayRoute(L);lens.add(n);if(n!==BDR.N[bdLayNk({kind:k,lvl:lv})])bad++;for(let a=0;a<L.rooms.length;a++)for(let b=a+1;b<L.rooms.length;b++)if(ov(L.rooms[a],L.rooms[b]))ovl++;ords.add(L.rooms.map(r=>r.id).join(',')+'|'+L.doors.map(d=>(d.kind||'')+d.c).join(','))}
      o[k+(lv||'')]={N:BDR.N[bdLayNk({kind:k,lvl:lv})],lens:[...lens],bad,ovl,err,draws:ords.size}}return JSON.stringify(o)})()"""))
    chk('random layouts, 80 draws of every type: the objective always exactly N rooms from the entry (escort 3, destroyer 5, carrier 7, Depot 6, Station 6 to 10); nothing over anything; the draws differ',all(v['bad']==0 and v['ovl']==0 and v['err']==0 and v['lens']==[v['N']] and v['draws']>=8 for v in r.values()),r)
    # Pilot -> Loadout: the same saved loadout as the locker, owned items only
    r=json.loads(await ev("""(()=>{if($('dock').hidden)openDock('home');dockTab='loadout';renderDock();const B=$('dBody').innerHTML,tabs=$('dock').innerHTML.includes('Loadout');const b=$('dBody').querySelector('[data-act="bdlo"][data-arg="w:rifle"]');if(b)b.click();const w=bdFoot().wpn;dockClick('bdlo','w:carbine');const g=$('dBody').querySelector('[data-arg="g:emp"]');return JSON.stringify({tabs,btn:!!b,w,back:bdFoot().wpn,owned:B.includes('What you own'),gren:!!g})})()"""))
    chk('Pilot -> Loadout: what you own, and the main weapon (and the rest) set from it, the locker\'s loadout',r['tabs'] and r['btn'] and r['w']=='rifle' and r['back']=='carbine' and r['owned'],r)
    await ev("(()=>{dockTab='home';renderDock();return 1})()")
    plans={}
    kinds=[(k,{}) for k in ['escort','destroyer','carrier','depot','station1','station2','station3','station4','station5']]
    extra=os.environ.get('BL_KINDS')
    if extra:kinds=[(k,{}) for k in extra.split(',')]
    for kind,_ in kinds:
      await ev("(()=>{if(LR)lrLeave(true);bdExKind.v=%s;dockTab='home';if($('dock').hidden)openDock('home');renderDock();dockClick('bdex','');return 1})()"%json.dumps(kind));ok=await until('!!(LR&&LR.bd)',30)
      if not ok:chk(kind+': the exercise starts',False,await ev("dockErr"));continue
      await ev("(()=>{if(window.__es==null)window.__es=BRD.emp.see;BRD.g.see=0;BRD.r.see=0;BRD.emp.see=0;BRD.ally.see=0;BRD.drone.see=0;return 1})()")
      r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,Pl=H.Pl,G=B.foes.filter(f=>f.k!=='robot'),by={};for(const f of G)by[f.room]=(by[f.room]||0)+1;
        const reach0=iwReach(H).rooms.slice();for(const k in H.gates)H.gates[k].open=true;Pl._nav=null;const reach1=iwReach(H).rooms.slice(),h=H.st.find(s=>s.id==='helm'),path=bdPath(H,Pl.spawn[0],Pl.spawn[1],h.x,h.z);
        let len=0;if(path)for(let i=1;i<path.length;i++)len+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);
        const stOK=H.st.filter(s=>!lrFloorAt(Pl,s.x,s.z,s.y||0)).map(s=>s.id),gates=Object.keys(H.gates).length,kinds=Object.values(Pl.gk);
        for(const k in H.gates)H.gates[k].open=false;Pl._nav=null;
        return JSON.stringify({kind:H.mis.kind,rooms:Pl.ord,reach0,reach1,path:!!path,len:Math.round(len),stOK,gates,kinds,core:Pl.lay.rooms.filter(r=>!r.par&&!r.stair&&!r.lift&&!r.turn&&r.id!=='bay').map(r=>r.id),guards:G.length,N:Math.round(H.mis.G*BRD.co.size),by,key:B.foes.filter(f=>f.key).map(f=>f.room),robots:B.foes.filter(f=>f.k==='robot').map(f=>f.room),sec:!!H.st.find(s=>s.sec),obj:Pl.obj.room,ob:bdObjective(H),cover:Pl.cover.length,hulls:Pl.hulls.length})})()"""))
      plans[kind]=r
      allRooms=sum(1 for rm in r['core'] if rm not in r['by'])<=1
      chk(f"{kind}: {len(r['rooms'])} compartments ({', '.join(r['rooms'])}); only your bay (and at most the first) reachable until the doors open, all of them after; a way from the breach to the objective ({r['len']} m); every station on the deck",
          [x for x in r['reach0'] if x!='bay'] in ([],[r['rooms'][0]]) and sorted(x for x in r['reach1'] if x!='bay')==sorted(r['rooms']) and r['path'] and not r['stOK'],r)
      chk(f"{kind}: the whole garrison aboard ({r['guards']} = companies x 4), in the compartments on the route (one at most left empty: random layouts, 7 Dec 2026; a stairwell, a lift, a cross passage or a dead end may be empty too, the same garrison spread thinner); the officer with the key in {r['key']}; robots in {r['robots']}; a security console; the objective in {r['obj']}",
          r['guards']==r['N'] and allRooms and len(r['key'])==1 and len(r['robots'])>=1 and r['sec'],r)
      await shot(f'{kind}_0_breach.png',1200)
      # a look into each compartment from its doorway, for the deck plans
      if OUT:
        n=json.loads(await ev("JSON.stringify(LR.Pl.ord)"))
        for i,rm in enumerate(n):
          await ev("(()=>{const H=LR,R=H.Pl.rooms[%s];for(const k in H.gates)H.gates[k].open=true;H.x=(R.x0+R.x1)/2;H.z=R.z1-1.2;H.yaw=Math.PI;H.pitch=-.05;H.room=R.id;return 1})()"%json.dumps(rm))
          await shot(f'{kind}_{i+1}_{rm}.png',1500)
      await ev("(()=>{const H=LR;bdEnd(H,'retreat');return 1})()");await until('!LR',10)
    # the destroyer's heavy laser emplacement (user playtest, 6 Dec 2026)
    if not extra or 'destroyer' in extra:
      await ev("(()=>{if(LR)lrLeave(true);bdExKind.v='destroyer';dockTab='home';if($('dock').hidden)openDock('home');renderDock();dockClick('bdex','');return 1})()");await until('!!(LR&&LR.bd)',30)
      r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,e=B.foes.find(f=>f.emp),c=e&&e.crew;for(const k in H.gates)H.gates[k].open=true;H.Pl._nav=null;const D=bdDoorIn(H.Pl,'guns');
        return JSON.stringify({e:!!e,room:e&&e.room,crew:c&&c.room,manned:e&&bdEmpManned(e),hp:e&&e.hp,front:e&&bdEmpArc(e,D.x,D.z),behind:e&&bdEmpArc(e,e.x,e.z-3),st:!!H.st.find(s=>s.empGun),esc:0})})()"""))
      chk('the destroyer\'s gun deck holds a heavy laser emplacement facing the way in, crewed by a guard at its side; its arc covers the door, not behind it',r['e'] and r['room']=='guns' and r['crew']=='guns' and r['manned'] and r['front'] and not r['behind'] and r['st'],r)
      await ev("""(()=>{const H=LR,B=H.bd,D=bdDoorIn(H.Pl,'guns'),e=B.foes.find(f=>f.emp);BRD.emp.see=__es;H.x=D.x;H.z=D.z-1.5;H.room='guns';H.yaw=Math.atan2(e.x-H.x,e.z-H.z);H.pitch=-.05;B.hp=1e6;B.shield=1e6;window.__en=e.shotN||0;return 1})()""")
      await until('(LR.bd.foes.find(f=>f.emp).shotN||0)>__en+1',40);await shot('destroyer_emplacement.png',200)
      r=json.loads(await ev("""(()=>{const H=LR,B=H.bd,e=B.foes.find(f=>f.emp);const n1=(e.shotN||0)-__en;bdHurtFoe(H,e.crew,9999);window.__en=e.shotN||0;return JSON.stringify({n1,dmg:BRD.emp.dmg})})()"""))
      await pg.wait_for_timeout(4000)
      r2=json.loads(await ev("""(()=>{const H=LR,B=H.bd,e=B.foes.find(f=>f.emp),n2=(e.shotN||0)-__en;const s=H.st.find(s=>s.empGun);H.x=s.x;H.z=s.z;lrUseS(s);const o={n2,man:H.manEmp===e,wpn:B.wpn,cap:!!e.captured,off:!!e.off};bdShipTick(H,0);lrUseS(s);o.back=B.wpn;o.manAfter=!!H.manEmp;BRD.emp.see=0;B.hp=BRD.hp;B.shield=B.shieldMax;return JSON.stringify(o)})()"""))
      chk('it opens up on you in its arc (heavy hits); its crew down, it falls silent; then you man it yourself (its heavy laser in your hands) and let go again',r['n1']>0 and r2['n2']==0 and r2['man'] and r2['wpn']=='emp' and r2['cap'] and r2['off'] and r2['back']!='emp' and not r2['manAfter'],{'fire':r,'after':r2})
      r=json.loads(await ev("(()=>{const H=LR;bdEnd(H,'retreat');return JSON.stringify({esc:bdLayout({kind:'escort',name:'x'}).robots.filter(r=>r.emp).length})})()"))
      chk('the escort has no emplacement',r['esc']==0,r);await until('!LR',10)
    if 'escort' in plans and 'destroyer' in plans and 'carrier' in plans:
      e,d,c=plans['escort'],plans['destroyer'],plans['carrier']
      chk('longer routes by type: on the route an escort 4 compartments, a destroyer 6, a carrier 8 (random layouts, 7 Dec 2026: the objective N rooms from the entry); more doors to get through than an escort; the walk to the objective longer each time',len(e['core'])==4 and len(d['core'])==6 and len(c['core'])==8 and e['gates']<d['gates'] and e['gates']<c['gates'] and e['len']<d['len']<c['len'],[(k,len(v['rooms']),v['gates'],v['len']) for k,v in plans.items()])
      chk('the carrier\'s hangar deck has parked craft as cover',c['hulls']>=4 and 'hangar' in c['rooms'],c['hulls'])
    st=[k for k in ['depot','station1','station2','station3','station4','station5'] if k in plans]
    if len(st)==6:
      L=[plans[k]['len'] for k in st];R=[len(plans[k]['core']) for k in st]
      chk('stations and depots: the hangar first, the private core behind its key door, the command centre at the end of the route; more compartments on the route by level (random layouts, 7 Dec 2026: the walk in metres varies with the draw) (route m, compartments): '+str(list(zip(st,L,R))),all(R[i]<R[i+1] for i in range(1,5)) and R[0]==R[1] and all(plans[k]['core'][0]=='hangar' and plans[k]['core'][-1]=='cc' and plans[k]['obj']=='cc' and 'pass' in plans[k]['rooms'] for k in st),[(k,plans[k]['rooms'],plans[k]['kinds']) for k in st])
    chk('ledger exact',await ev(LED)=='exact')
    chk('no page errors',not errs,errs[:5])
    await b.close()
  print('\n'+('ALL OK' if not fails else f'{len(fails)} FAILED: '+'; '.join(fails)))
asyncio.run(main())
