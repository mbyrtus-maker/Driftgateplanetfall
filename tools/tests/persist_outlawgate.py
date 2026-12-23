# A wanted outlaw that jumps out is gone from the system (Matt, 23 Dec 2026: "Alex took a warrant job for Vesna Kroll he appeared to
# jump systems then teleported back into the system we were in and killed Alex."; src/persist/2057_outlawgate.js), through the real
# galaxy server with two pilots in the system. A Warlord under Ostrova's flag turns on a warrant holder who comes close and does not run. A Turncoat breaks off and jumps:
# no new ship of it may appear there, and it arrives next door with its damage and the wing it has left. Then the way home, the dock
# there, shelter at a sponsor's station, and a spree leg by the right gate.
#   python3 tools/tests/persist_outlawgate.py     (build first)
import json,os,sys,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
FLY="""window._fly=(sec,stop)=>{for(let k=0;k<sec*10;k++){S.T+=.1;for(const id of Object.keys(WORLDS)){const w=WORLDS[id];if(w)inW(w,()=>{for(const p of w.ents)if(p.rp){p.hull=p.st.hull;p.shield=p.st.sCap}worldUpdate(.1)})}if(k%100===99)olwTick();if(stop&&stop())return k/10}return -1};
  window._st=()=>{const C=window._C,x=olwEnt(C);return{st:C.st,sector:C.sector,k:C.run&&C.run.k,ship:x?x.w.sid:null,hull:x?+(x.e.hull/x.e.st.hull).toFixed(2):null,wing:x?x.w.ents.filter(m=>m.alive&&m.outW===C.id).length:null,role:x?x.e.role:null}};"""
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def G2(c):return await K.C2.evaluate("c=>__dg.ev(c)",c)
  await K.undock();await G2("(()=>{dockTab='home';undock();return 1})()");await K.wait(3000)
  r=await HJ("(()=>{"+FLY+"""const ps=Object.keys(S.pilots).filter(k=>MP.rp[k]),sid=S.pilots[ps[0]].sector;for(const C of olwAll())if(C.st!=='dead')C.next=1e12,C.st='home',C.run=null;S.outl.arr=1e12;
    const h=Object.keys(S.stations).filter(k=>S.stations[k].owner==='ostrova'&&S.stations[k].hull>0).sort((a,b)=>HOP[sid][a]-HOP[sid][b]).find(k=>HOP[sid][k]>=2);
    const C=olwNew();Object.assign(C,{name:'Vesna Kroll',nick:'Red Vesna',tr:'Warlord',pt:'Hotshot',cls:'striker',marq:'ostrova',lair:null,home:{sid:h},st:'out',sector:sid});for(const k in S.pilots)if(k!=='me')C.hunt[k]=S.T;
    C.run={k:'prowl',to:sid,path:trPath(h,sid),leg:HOP[h][sid],until:S.T+5000};window._C=C;window._home=h;window._sid=sid;
    inv.addAll(S.econ.stock.ostrova,{plate:300,coil:100,missile:60});S.ledger0=ledger();olwTick();return JSON.stringify(Object.assign(_st(),{sid,home:h,hops:HOP[sid][h],pilots:ps.map(k=>S.pilots[k].sector)}))})()""")
  print('start',r,flush=True)
  K.check('two pilots share the system with the outlaw and its three wingmen',len(r['pilots'])==2 and len(set(r['pilots']))==1 and r['ship']==r['sid'] and r['wing']==3,r)
  # a warrant holder comes up to it after it has been here a while: it turns on them and stays (Matt, 23 Dec 2026: "Target of
  # warrant keeps running when Alex gets close")
  r=await HJ("""(()=>{const x=olwEnt(_C),ps=Object.keys(MP.rp).map(k=>MP.rp[k]).filter(Boolean);for(const k in S.pilots){const P=S.pilots[k];P.sworn=null;P.aggro={};for(const f in P.stand||{})P.stand[f]=0}for(const p of ps){p.x=9000;p.z=9000;p.vx=p.vz=0}for(const m of x.w.ents)if(m.outId===_C.id||m.outW===_C.id){m.ai.hunt=null;m.ai.huntUntil=0;m.hfFoe=null;m.hfAtk=null;m.ai.tgt=null}
    const dm=damageShip;damageShip=()=>0;window._e1=x.e;const t0=_fly(170,()=>['leave','flee'].includes(_e1.role));const idle=Object.assign(_st(),{life:Math.round(_e1.life),host:ps.map(p=>hostE(_e1.side,p)),sides:ps.map(p=>p.side)}),L=[];
    for(let i=0;i<20;i++){for(const p of ps){if(_e1.alive&&i%5===0){p.x=_e1.x+900;p.y=_e1.y;p.z=_e1.z}p.vx=p.vy=p.vz=0}_fly(3);L.push([_e1.alive,_e1.role,_e1.ai.tgt&&!!_e1.ai.tgt.rp,_e1.gj?'gate':'',Math.round(d3(_e1,ps[0]))])}
    damageShip=dm;return JSON.stringify({t0,idle,L})})()""")
  print('near',r,flush=True)
  K.check('left alone it stays, and a warrant holder who comes close is attacked, not run from',r['t0']<0 and all(l[0] and l[1] not in('leave','flee') for l in r['L']) and sum(1 for l in r['L'] if l[2])>=15,r['L'])
  # hurt and down to one wingman it fights on (a Warlord); it does not run
  r=await HJ("""(()=>{const x=olwEnt(_C);x.e.hull=x.e.st.hull*.25;let n=0;inW(x.w,()=>{for(const m of x.w.ents.slice())if(m.outW===_C.id&&n<2){n++;killShip(m,'neutral')}});const dm=damageShip;damageShip=()=>0;const t=_fly(30,()=>['leave','flee'].includes(_e1.role));damageShip=dm;return JSON.stringify({t,s:_st()})})()""")
  K.check('its wing cut down and its hull at a quarter, the Warlord fights on',r['t']<0 and r['s']['wing']==1,r)
  # a Turncoat at half hull breaks off and jumps with the one wingman it has left. The systems on its way home are open, as if pilots were there
  r=await HJ("""(()=>{const x=olwEnt(_C);_C.tr='Turncoat';_C.pt='Skittish';x.e.pt='Skittish';x.e.hull=x.e.st.hull*.5;window._e1=x.e;const way=trPath(_sid,_home);for(const id of way.slice(1))if(!WORLDS[id])openWorld(id);
    const t=_fly(300,()=>!_e1.alive),a=_st();const t2=_fly(20,()=>!!olwEnt(_C));return JSON.stringify({way,t,killed:!!_e1.killed,gate:_e1.gj&&_e1.gj.g.to,after:a,t2,later:_st()})})()""")
  print('jump',r,flush=True);sid=r['way'][0]
  K.check('the outlaw breaks off and jumps out by a gate',r['t']>=0 and not r['killed'] and bool(r['gate']),r)
  gone=r['later']['ship']!=sid
  K.check('no new ship of it appears in the system it left',gone,r['later'])
  if not gone:return
  L=r['later'];K.check('it comes out next door, on the way home, with its damage and one wingman, still running',L['ship']==r['gate']==r['way'][1] and .45<L['hull']<.55 and L['wing']<=1 and L['role']=='leave',L)
  await K.wait(3000)
  Q="(()=>{const C=S.outl.L.find(C=>C.nick==='Red Vesna'&&C.st==='out');return JSON.stringify({ships:W.ents.filter(e=>e.alive&&e.pname&&e.pname.includes('Red Vesna')).length,sec:C&&C.sector})})()"
  for nm,g in(('first',K.G),('second',G2)):
    t0=time.time()
    while True:
      v=json.loads(await g(Q))
      if v.get('sec')==L['sector'] or time.time()-t0>30:break
      await K.wait(1000)
    v['s']=round(time.time()-t0);K.check(f'the {nm} pilot sees it gone, and its record next door',v['ships']==0 and v.get('sec')==L['sector'],v)
  # gate by gate, each on the way, until it docks at its own station
  r=await HJ("""(()=>{const seen=[_C.sector],docked=()=>_C.st==='home';let back=0;const t=_fly(1500,()=>{const x=olwEnt(_C);if(_C.sector!==seen[seen.length-1])seen.push(_C.sector);if(x&&x.w.sid===_sid)back++;return docked()});return JSON.stringify({t,seen,back,end:_st(),hurt:_C.hurt})})()""")
  print('home',r,flush=True)
  K.check('it runs home gate by gate, never back, and docks there healed',r['t']>0 and r['back']==0 and r['seen'][-1]==r['end']['sector'] and r['end']['st']=='home' and r['end']['ship'] is None and not r['hurt'],r)
  # a new spree: it sets out from its station, by the gates on its route, and is whole again
  r=await HJ("""(()=>{_fly(40);const to=trPath(_home,_sid)[1],D=WORLDS[_home].stationEnt;_C.tr='Warlord';_C.pt='Hotshot';_C.run={k:'out',to,path:[_home,to],leg:0,next:S.T+20};_C.st='out';olwTick();const x=olwEnt(_C),e=x&&x.e,a=_st(),d=e?Math.round(d3(e,D)):null;const t=_fly(400,()=>!e||!e.alive),g=e&&e.gj&&e.gj.g.to;_fly(10);
    const b=_st();const dm=damageShip;damageShip=()=>0;const e2=(olwEnt(_C)||{}).e,ev=[];let lr='';const t2=_fly(200,()=>{if(e2&&e2.role!==lr){lr=e2.role;ev.push([lr,e2.olGo||0,Math.round(e2.hull),e2.pt,_C.tr,_C.run&&_C.run.k,_C.run&&_C.run.leg,Math.round(S.T-(_C.run&&_C.run.next||0))])}return false});damageShip=dm;return JSON.stringify({to,a,d,t,g,b,ev,idle:_st()})})()""")
  print('spree',r,flush=True)
  K.check('it sets out from its dock with a whole hull and wing',r['a']['hull']==1 and r['a']['wing']==3 and r['d']<700,r)
  K.check('it takes its route\'s gate and arrives by it',r['g']==r['to'] and r['b']['ship']==r['to'],r)
  K.check('with nobody to fight it stays its time instead of jumping out and back',r['idle']['ship']==r['to'] and r['idle']['k']=='prowl',[r['ev'],r['idle']])
  # a lair outlaw at home goes into its hulk
  r=await HJ("""(()=>{const x=olwEnt(_C);if(x)inW(x.w,()=>{for(const m of x.w.ents.slice())if(m.outId===_C.id||m.outW===_C.id){m.olGo=0;_C.st='home';despawn(m)}});const C=olwNew();C.marq=null;C.tr='Duelist';C.pt='Duelist';if(!C.lair&&!olwLairMake(C))return JSON.stringify({no:1});
    inv.addAll(S.econ.stock.pirate,{plate:100,coil:40,missile:20});S.ledger0=ledger();const h=olwHome(C),nb=NEIGH[h][0];if(!WORLDS[h])openWorld(h);C.cls='striker';C.sector=h;C.st='out';C.run={k:'home',path:[nb,h],leg:1,next:S.T+15};window._C=C;olwTick();const a=_st(),e=olwEnt(C)&&olwEnt(C).e;const t=_fly(400,()=>C.st==='home');
    return JSON.stringify({a,t,b:_st(),d:e?Math.round(d3(e,C.lair)-C.lair.R):null})})()""")
  print('lair',r,flush=True)
  K.check('a lair outlaw comes home into its hulk',r.get('a',{}).get('role') is not None and r['t']>0 and r['b']['ship'] is None and r['d']<120,r)
pkit_run(body,two={'fac':'varkesh','port':'ew'})
