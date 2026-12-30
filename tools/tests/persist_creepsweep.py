# The powers clear Brood creep from the worlds they hold (Matt, 30 Dec 2026; src/persist/2123_creepsweep.js). Through the real galaxy
# server, with a guest in the system: a power's sweep comes down through the planet's gate as real ships, burns the nests, the creep
# withers and the ships go home; out of sight a sweep does the same; no power's rig goes into creep; the company overseer posts no
# supply job no market can fill.
#   python3 tools/tests/persist_creepsweep.py     (build the persistent copy first)
#   PART=view or PART=off runs one half (they do not depend on each other)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
PART=os.environ.get('PART','')
# ---- in view
async def view(K,HJ,q):
  r=await HJ(f"""(()=>{{const sid={q},f=sectorOwner(sid),w=pwOf(sid);CSW.every=1e9;S.cswT=1e12;for(const x of S.raids.filter(x=>x.sweep))raidHome(x);window._L0=ledger();
    devLedger(()=>{{inv.addAll(S.econ.stock[f],{{plate:300,wire:200,coil:80,cu:300,frame:40,missile:30}})}});
    w.creep=.2;w.cs=crpSeed(sid);w.nk={{}};w.nh={{}};S.cswCd={{}};const r=cswSend(f);window._sr=r&&r.id;return JSON.stringify({{f,n:crpNests(sid,w).length,r:r&&{{sweep:r.sweep,n:r.ships.length,st:r.state,src:r.sector}}}})}})()""")
  K.check('the power sends a wing to the creep',r['r'] and r['r']['sweep']==json.loads(q) and r['r']['n']==3,r);f=r['f']
  await HJ(f"(()=>{{const r=raidOf(_sr);if(!r.live&&r.sector!=={q}){{r.sector={q};r.state='wait';r.until=1e12;}}return '1'}})()")
  seen=0;pf=0;last=None
  for k in range(75):
    await K.wait(2000)
    b=await HJ(f"""(()=>{{const w=S.pw[{q}],r=S.raids.find(x=>x.id===_sr),ww=WORLDS[{q}],E=ww.ents.filter(e=>e.alive&&e.raidR===_sr);return JSON.stringify({{c:+(w.creep||0).toFixed(3),n:w.creep>0?crpNests({q},w).length:0,r:r?[r.state,r.sector,r.sweep,r.ships.length,!!r.live]:0,e:E.map(e=>[Math.round(e.hull),pfIn(e)?1:0,Math.round(e.y)]),sh:ww.shots.filter(b=>b.nest).length}})}})()""")
    seen=max(seen,len(b['e']));pf=max(pf,sum(x[1] for x in b['e']))
    if k%4==0 or b!=last and b['n']!=(last or b)['n']:print(k*2,'s',json.dumps(b),flush=True)
    last=b
    if b['n']==0 or not b['r']:break
  K.check('they are real ships and go down to the planet',seen>=2 and pf>=2,[seen,pf])
  K.check('they burn every nest in view',last['n']==0 and last['r']!=0,last)
  # with no nests left the creep withers by itself (about 8 min for what is left here): see it start, then skip to the end of it
  await K.wait(25000);c=await K.Hh(f"S.pw[{q}].creep");K.check('the creep withers once the nests are gone',c<last['c'],[last['c'],c])
  await K.Hh(f"S.pw[{q}].creep=.0002");await K.wait(45000)
  K.check('the creep is gone',await K.Hh(f"!(S.pw[{q}].creep>CSW.min)"))
  h=await HJ("(()=>{const r=S.raids.find(x=>x.id===_sr);return JSON.stringify(r?{st:r.state,sw:r.sweep,n:r.ships.length}:{gone:1})})()")
  K.check('the wing then flies home',h.get('gone') or (h['st']=='home' and not h['sw']),h)
# ---- no rigs into creep, and out of view
async def off(K,HJ,q):
  o=await HJ(f"""(()=>{{S.cswT=1e12;let sid=null,f;for(const s in PLANETS){{f=sectorOwner(s);if(!WORLDS[s]&&FAC_IDS.includes(f)&&prSites(s).some(x=>!x.rig)&&!prwGarN(s,f)){{sid=s;break}}}}
    if(sid)devLedger(()=>inv.addAll(S.econ.stock[f],{{plate:300,wire:200,coil:80,cu:300,frame:40,missile:30}}));
    if(!sid)return JSON.stringify({{no:1,w:Object.keys(WORLDS),o:Object.keys(PLANETS).map(s=>s+sectorOwner(s))}});const w=pwOf(sid);w.creep=1;w.cs=crpSeed(sid);w.nk={{}};w.nh={{}};const crept=prSites(sid).filter(s=>!s.rig&&cswCrept(sid,s)).length;
    let during=0;cswHide(()=>{{during=prSites(sid).filter(s=>s.rig==='creep').length}});const after=prSites(sid).filter(s=>s.rig==='creep').length;
    const T0=S.T;w.creep=.4;S.cswCd={{}};const n0=crpNests(sid,w).length;const r=cswSend(f);let steps=0,saved=false;
    if(r){{r.sweep=sid;r.dest=sid;r.sector=sid;r.state='wait';r.until=1e12;saved=(serialize().raids||[]).some(x=>x.id===r.id&&x.sweep===sid);for(;steps<2000&&S.raids.includes(r)&&r.state!=='home';steps++){{S.T+=10;crpTick(sid);cswTick()}}}}S.T=T0;
    return JSON.stringify({{sid,crept,during,after,n0,steps,c:w.creep,sent:!!r,saved}})}})()""")
  K.check('sites under creep are closed to rigs while a power plans, and only then',o.get('crept',0)>0 and o['during']>=o['crept'] and o['after']==0,o)
  K.check('out of view a sweep clears the creep too',o.get('sent') and o['c']<=1e-4,o)
  K.check('a sweep is kept in the save',o.get('saved'),o)
  # ---- the overseer
  v=await HJ("""(()=>{const P=S.pilots.clipid1||Object.values(S.pilots).find(p=>p.name==='Clie');const oS=pjSrc;let calls=0;const oL=ovLog,log=[];ovLog=function(p,t){log.push(t)};
    P.ov=P.ov||{};const sid=Object.keys(S.stations)[0];const out={};const oT=CSW_OV;CSW_OV=1;
    pjSrc=()=>null;try{out.a=pjPost(P,sid+':supply:med:4');out.b=pjPost(P,sid+':supply:med:4');out.log=log.length;out.t=log[0]}finally{pjSrc=oS;CSW_OV=oT;ovLog=oL}delete P.ov.noMk;return JSON.stringify(out)})()""")
  K.check('the overseer posts nothing no market has, and says so once',v['a']=='' and v['b']=='' and v['log']==1,v)
  g=await HJ("""(()=>{const L=ledger(),d={};for(const e of RAWS){const x=L.tot[e]-S.ledger0.tot[e];if(Math.abs(x)>1e-6)d[e]=x}return JSON.stringify(d)})()""")
  K.check('the ledger is exact',not g,g)
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  await K.undock();await K.wait(1500)
  sid=await K.G("(()=>{const ok=s=>PLANETS[s]&&FAC_IDS.includes(sectorOwner(s));if(ok(S.player.sector))return S.player.sector;return Object.keys(PLANETS).filter(ok).sort((a,b)=>HOP[S.player.sector][a]-HOP[S.player.sector][b])[0]})()")
  K.check('the guest reaches a power\'s system with a planet',await K.goto(sid),sid);q=json.dumps(sid)
  if PART!='off':await view(K,HJ,q)
  if PART!='view':await off(K,HJ,q)
pkit_run(body)
