# A guest through the real galaxy server (pkit.py): survey jobs with a marked area (Matt, 12 Dec 2026: "for doing a sweep for
# prospecting that needs to be a job that identifies an area that you can scan to successfully find one"; src/persist/1121_survjobs.js).
# The powers post survey jobs; the guest sees one on the Jobs board, takes it (Act II's new "Take a survey job" step counts),
# flies a Scout low inside the marked ring over a deposit another pilot already charted, and the server charts it for the
# guest and pays from the power's treasury; the survey step counts, the ledger stays exact. A deposit charted by someone else
# also counts on an ordinary low pass.
#   python3 tools/tests/persist_survjobs.py     (build test/index.html first: python3 tools/build.py --persist)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
H="S.pilots.clipid1"
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  # Act II open, the guest in a Scout at the dock
  await K.Hh(f"(()=>{{const P={H};const X=pxOf(P);X.plv=5;const St=stOf(P);for(const s of ACTS[0].steps)St.done[s[0]]=S.T;St.acts[1]=S.T;P.cls='scout';P.fit=null;fitOf(P);return 1}})()")
  await K.wait(2500)
  await K.G("(()=>{S.player.cls='scout';S.player.fit=null;fitOf(S.player);return 1})()")
  sid=await K.G("S.player.sector")
  K.check('the guest is in a system with a solid world',await K.G(f"pfSolid({json.dumps(sid)})"),sid)
  # ---- the powers post survey jobs
  h=await HJ("(()=>{svjS().t={};svjTick();return JSON.stringify({n:svjL().length,f:[...new Set(svjL().map(j=>j.f))],ok:svjL().every(j=>{const s=svjSite(j);return s&&!s.m&&Math.hypot(s.x-j.x,s.z-j.z)+j.r<=PR.survR})})})()")
  K.check('the powers post survey jobs, each ring wholly within survey range of its deposit',h['n']>=1 and h['ok'],h)
  K.check('no old-style survey contracts posted',await K.Hh("(()=>{pjxAdd({kind:'survey',key:'t',by:'halcyon',sid:'x',pts:[]});return !(S.pjx&&S.pjx.L||[]).some(j=>j.kind==='survey'&&!j.taken)})()"),'')
  # a job on this world, over a deposit that another pilot has already charted (s.rev): the job must still find it
  s=await HJ(f"""(()=>{{const L=prSites({json.dumps(sid)}).filter(s=>!s.m&&!s.rig);const s=L[0],o=L[1];s.rev=1;if(o)o.rev=1;const P={H};P.svd=(P.svd||[]).filter(x=>x.sid!=={json.dumps(sid)});
    const f=FAC_IDS.find(f=>!pilotHostile(P,f));const Q=svjS();Q.L=Q.L.filter(j=>j.sid!=={json.dumps(sid)});const j={{id:Q.n++,f,sid:{json.dumps(sid)},i:s.i,x:s.x+400,z:s.z,r:SVJ.areaR,pay:700,T0:S.T,until:S.T+2400,taker:null}};Q.L.push(j);
    return JSON.stringify({{id:j.id,f,x:j.x,z:j.z,dx:s.x,dz:s.z,o:o?{{x:o.x,z:o.z,i:o.i}}:null}})}})()""")
  await K.wait(2500)
  print('docked:',await K.G("S.player.docked"),await K.Hh(f"{H}.docked"))
  for i in range(10):
    if await K.G(f"(S.svj&&S.svj.L||[]).some(j=>j.id==={s['id']})"):break
    await K.wait(1000)
  rows=await GJ(f"(()=>{{let L=[];try{{L=jobsList(dockCtx(),S.player,[],false,false)}}catch(e){{return JSON.stringify({{err:String(e)}})}}return JSON.stringify(L.filter(r=>/^svj:/.test(r.id)).map(r=>({{id:r.id,t:r.title,ty:r.ty,btn:r.btn}})))}})()")
  print('board:',rows)
  K.check('the guest\'s Jobs board lists the survey job',isinstance(rows,list) and any(r['id']==f"svj:{s['id']}" for r in rows),rows)
  res=await K.act('svjtake',s['id'],2500);print('take:',res)
  h=await HJ(f"(()=>{{const j=svjById({s['id']}),P={H};return JSON.stringify({{taker:j&&j.taker,ev:stCt(P,'svjob'),step:!!ACTS[1].steps.find(x=>x[0]==='ii_svjob')[3](P),route:P.route}})}})()")
  K.check('the guest takes the job (the server holds it for them, course set)',h['taker']=='clipid1' and h['route']==sid,(h,res))
  K.check('Act II: "Take a survey job" counts',h['ev']>=1 and h['step'],h)
  j=await K.G("stHtml(S.player)")
  K.check('journal: the survey step points at the job\'s marked area','inside the ring marked on your HUD' in j and 'Your survey job' in j,'')
  cr0=await K.Hh(f"{H}.credits");tr0=await K.Hh(f"S.econ.treasury[{json.dumps(s['f'])}]")
  await K.Hh("(()=>{S.ledger0=ledger();return 1})()")
  await K.undock();await K.wait(1500)
  # ---- fly the ring: 350 m up, inside the ring but on its far side from the deposit (1.2 km from it)
  async def hold(x,z,agl):
    await K.G(f"""(()=>{{clearInterval(window.__hold);const p=W.player,sid=W.sid;window.__hold=setInterval(()=>{{p.x={x};p.y=PF.Y+pfH(sid,{x},{z})+{agl};p.z={z};p.vx=p.vy=p.vz=0}},30);return 1}})()""")
  # first well outside the ring (3 km off): the guest's screen knows the job and draws its ring; nothing is charted yet
  await hold(s['x']+3000,s['z']+1500,350)
  await K.wait(3000)
  g=await GJ("(()=>{const P=S.player,L=svjMine(P);let err='';try{pfHud()}catch(e){err=String(e)}return JSON.stringify({mine:L.length,pf:pfIn(W.player),err})})()")
  K.check('the guest\'s own screen knows the job and draws the HUD ring',g['mine']>=1 and g['pf'] and not g['err'],g)
  K.check('outside the ring nothing is charted yet',await K.Hh(f"!!svjById({s['id']})"),'')
  # then inside it, on the far side from the deposit
  await hold(s['x']+800,s['z'],350)
  await K.wait(5000)
  h=await HJ(f"(()=>{{const P={H};return JSON.stringify({{job:!!svjById({s['id']}),svd:(P.svd||[]).some(x=>x.sid==={json.dumps(sid)}&&x.i===prSites({json.dumps(sid)}).find(q=>q.x==={s['dx']}&&q.z==={s['dz']}).i),cr:P.credits,tr:S.econ.treasury[{json.dumps(s['f'])}],done:stCt(P,'svjdone'),step:!!ACTS[1].steps.find(x=>x[0]==='ii_survey')[3](P)}})}})()")
  print('after the pass:',h,'credits before',cr0,'treasury before',tr0)
  K.check('the server charts the job\'s deposit for the guest (already charted by someone else)',h['svd'] and not h['job'] and h['done']>=1,h)
  K.check('paid 700 cr (from the power\'s treasury; the ledger check below covers the credits)',abs((h['cr']-cr0)-700)<1e-6,(h,cr0,tr0))
  K.check('Act II: the survey step counts',h['step'],h)
  await K.ledger('after the survey job')
  # ---- an ordinary low pass over another already-charted deposit counts for the guest too
  if s['o']:
    await hold(s['o']['x']+500,s['o']['z'],300);await K.wait(3500)
    h=await HJ(f"(()=>JSON.stringify({{svd:({H}.svd||[]).some(x=>x.sid==={json.dumps(sid)}&&x.i==={s['o']['i']})}}))()")
    K.check('a deposit charted by another pilot counts on an ordinary pass',h['svd'],h)
  await K.G("(()=>{clearInterval(window.__hold);return 1})()")
pkit_run(body,gport='hp',gfac='halcyon')
