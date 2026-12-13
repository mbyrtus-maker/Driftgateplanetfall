# Mercantile worlds (ice) and Forge worlds (rock) on the galaxy server (Matt, 13 Dec 2026; src/persist/1520_coltypes.js).
#  - ice worlds hold an Aurorite shaft and Helion and Kryon vents (no Riftstone mine: Matt, "those will remain rare space finds";
#    a galaxy that had them loses them cleanly, rigs on later sites kept); rock worlds two rich lodes; the guest's copy
#    names the same sites; the ledger stays exact
#  - a guest picks Mercantile for an ice colony from the Company screen in flight; the server sets it; the card explains it
#  - Mercantile trade income: x1.25 plus 15% per rare good stocked; a rig on a Riftstone mine yields Riftstone; a vent's rig
#    fuels itself; a Forge world's colony output runs faster and its owner's depot crews mine more
#   python3 tools/tests/persist_coltypes.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def HJ(js):return json.loads(await Hh(js))
  async def GJ(js):return json.loads(await G(js))
  h=await HJ("""(()=>{const o={};for(const sid in PLANETS){const t=PLANETS[sid].type;if(t!=='ice'&&t!=='rock')continue;o[sid]={t,x:prSites(sid).filter(s=>s.xk).map(s=>[s.xk,s.k,s.x,s.z,s.i,prWhat(s)])}}
    const L=ledger(),d={};for(const e of RAWS)d[e]=Math.round(L.tot[e]-S.ledger0.tot[e]);return JSON.stringify({o,d,v:S.xsV||0})})()""")
  ice=[s for s in h['o'] if h['o'][s]['t']=='ice'];rock=[s for s in h['o'] if h['o'][s]['t']=='rock']
  chk('every ice world has a shaft and two vents, no Riftstone mine',all(sorted(x[0] for x in h['o'][s]['x'])==['shaft','vent','vent'] for s in ice) and len(ice)==3,h['o'])
  chk('every rock world has two rich lodes',all([x[0] for x in h['o'][s]['x']]==['lode','lode'] for s in rock) and len(rock)>=1,h['o'])
  chk('the names read well',any(x[5]=='Helion vent' for s in ice for x in h['o'][s]['x']) and any(x[5]=='Aurorite shaft' for s in ice for x in h['o'][s]['x']),h['o'])
  chk('the ledger is exact with the new sites',all(v==0 for v in h['d'].values()),h['d'])
  await K.wait(3000)
  g=await GJ("""(()=>{const o={};for(const sid in PLANETS){const t=PLANETS[sid].type;if(t!=='ice'&&t!=='rock')continue;o[sid]=prSites(sid).filter(s=>s.xk).map(s=>[s.xk,s.k,s.x,s.z,s.i,prWhat(s)])}return JSON.stringify(o)})()""")
  chk('the guest has the same sites',all(g.get(s)==h['o'][s]['x'] for s in h['o']),{'g':g})
  # a guest's ice colony at City, no role
  r=await HJ("""(()=>{const sid=Object.keys(PLANETS).find(s=>PLANETS[s].type==='ice');let c=coOf(sid);
    devLedger(()=>{if(!c)c=coMake('player',sid,40,2,{food:900,plate:900,med:900,fcell:200})});c.owner='player';c.pid='clipid1';c.stage=2;c.pop=40;c.role=null;c.role2=null;c.roleCh=0;c.roleOff=0;c._own='player';
    return JSON.stringify({col:c.id,sid,L:roleOK(c)})})()""")
  chk('Mercantile is offered on an ice world',r['L'].count('merc')==1,r)
  col=r['col']
  for _ in range(20):
    if await G("(S.cols||[]).some(c=>c.id===%s&&c.pid==='clipid1')"%col):break
    await K.wait(1000)
  await G("(()=>{if(S.player.docked)undock();return 1})()")
  await K.wait(4000)
  g=await GJ(f"""(()=>{{const c=coById({col});const el=$('company');el.hidden=false;coTab='holdings';coSec='holdings';coSel='C:'+c.id;coHSub='status';renderCompany();
    const b=[...el.querySelectorAll('[data-co="corole"]')].map(x=>x.dataset.arg);return JSON.stringify({{b,t:el.textContent.includes('Bazaar world: luxury trade'),site:el.textContent.includes('Helion vent')&&!el.textContent.includes('Riftstone mine')}})}})()""")
  chk('the guest sees a Mercantile button, what it does and the world\'s special sites',any(a.startswith('1:merc:') for a in g.get('b',[])) and g.get('t') and g.get('site'),g)
  await G("(()=>{const b=[...$('company').querySelectorAll('[data-co=\"corole\"]')].find(x=>x.dataset.arg.startsWith('1:merc:'));b.click();return 1})()")
  ok=False
  for _ in range(20):
    await K.wait(1000)
    if await Hh("coById(%s).role"%col)=='merc':ok=True;break
  chk('the server sets Mercantile',ok)
  # trade income
  t=await HJ(f"""(()=>{{const c=coById({col});c.trate=2;c.trx=0;c.mcx=0;const k0=mcK(c);devLedger(()=>{{inv.add(c.store,'au',25);inv.add(c.store,'hl',25);inv.add(c.store,'kr',25)}});
    const k1=mcK(c);let got=0;const w=c.owner==='player'?'x':'';const c0=S.ledger0.credits;got=coMint(c,1000);return JSON.stringify({{k0,k1,got}})}})()""")
  chk('the Bazaar (was Mercantile) no longer multiplies tax (1544_colroles.js)',t['k0']==1 and t['k1']==1 and 990<=t['got']<=1010,t)
  for _ in range(20):
    g=await GJ(f"(()=>{{renderCompany();const c=coById({col});const t=$('company').textContent;const i=t.indexOf('Bazaar:');return JSON.stringify({{ok:t.includes('Rare goods stocked')&&t.includes('Bazaar: luxury trade'),role:c&&c.role,st:c&&c.store,s:t.slice(i,i+200)}})}})()")
    if g.get('ok'):break
    await K.wait(1500)
  chk('the guest\'s card shows the bonus now',g.get('ok'),g)
  # a galaxy made while the mines stood: put a mine back where it was drawn, rig it and the vent after it, then take it out
  r=await HJ(f"""(()=>{{const sid=coById({col}).sid,L=prSites(sid);for(const s of L)if(s.rig){{S.rigs=S.rigs.filter(R=>R.id!==s.rig);s.rig=null}}
    const r=prRng(prHash('xs'+sid));const all=L.slice(0,6);let mine=null;for(const[xk,k0,mul]of XS.ice){{let x=0,z=0,n=0;do{{x=(r()*2-1)*PF.EDGE*.8;z=(r()*2-1)*PF.EDGE*.8;n++}}while(n<60&&(hyp(x,z)<1600||all.some(s=>hyp(s.x-x,s.z-z)<1800)));
      const k=k0,amt=Math.round((PR.depAmt[0]+r()*(PR.depAmt[1]-PR.depAmt[0]))*mul);const o={{x:Math.round(x),z:Math.round(z),k,amt,rev:1,smp:1,kn:{{}},rig:null,xk}};all.push(o);if(xk==='mine')mine=o}}
    const pos0=L.map(s=>[s.x,s.z]);devLedger(()=>{{L.splice(7,0,mine);L.forEach((s,i)=>s.i=i)}});
    let A,B;devLedger(()=>{{A=prMakeRig('player',sid,L[7]);B=prMakeRig('player',sid,L[8])}});A.pid=B.pid='clipid1';A.silo={{hy:20,plate:10}};B.silo={{plate:10}};
    for(let i=0;i<20;i++){{prRigWork(A);prRigWork(B)}}const riftA=A.silo.rift||0,hlB=B.silo.hl||0;S.ledger0=ledger();const v0=(S.pilots.clipid1.vault.rift||0);
    S.xsV2=0;xsMinesGone();const l1=ledger(),d={{}};for(const e of RAWS){{const x=Math.round(l1.tot[e]-S.ledger0.tot[e]);if(x)d[e]=x}}
    return JSON.stringify({{riftA,hlB,same:JSON.stringify(L.map(s=>[s.x,s.z]))===JSON.stringify(pos0),idx:L.every((s,i)=>s.i===i),n:L.length,mines:L.filter(s=>s.xk==='mine').length,
      A:!!prRig(A.id),Bi:B.i,Bk:prSiteOf(B)&&prSiteOf(B).k,vault:(S.pilots.clipid1.vault.rift||0)-v0,kit:S.pilots.clipid1.vault.rigkit||0,d}})}})()""")
  chk('the old mine sat where the seed drew it (the vents keep their places)',r['riftA']>0 and r['hlB']>0,r)
  chk('the mine is gone, the sites after it move up, their rig follows',r['mines']==0 and r['n']==9 and r['idx'] and r['same'] and r['Bi']==7 and r['Bk']=='hl',r)
  chk('the mine\'s rig is packed into its owner\'s vault with its Riftstone',not r['A'] and r['vault']==r['riftA'] and r['kit']>=1,r)
  chk('the ledger is exact through the removal',not r['d'],r)
  # Forge: a rock colony of the guest's, with a depot of the guest's two jumps out or nearer
  f=await HJ("""(()=>{const sid=Object.keys(PLANETS).find(s=>PLANETS[s].type==='rock');let c=coOf(sid);devLedger(()=>{if(!c)c=coMake('player',sid,40,2,{food:900,plate:900,med:900,fcell:200})});
    c.owner='player';c.pid='clipid1';c.stage=2;c.pop=40;c._own='player';c.role=null;c.unrest=0;c.sabDark=0;
    const st=()=>prSites(c.sid).filter(s=>!s.rig).reduce((a,s)=>a+prAmt(s),0);const fill=()=>devLedger(()=>{for(const k of['food','plate','med','fcell'])inv.add(c.store,k,900)});
    const run=()=>{const a=st();for(let i=0;i<360;i++){coTick(c);c.pop=40;c.stage=2}return a-st()};
    fill();const base=run();roleSet(c,'forge',1);fill();const forged=run();
    const R={owner:'player',pid:'clipid1',sid:c.sid,kind:'depot'};const R2={owner:'player',pid:'someoneelse',sid:c.sid,kind:'depot'};
    return JSON.stringify({base,forged,k:fgMineK(R),k2:fgMineK(R2)})})()""")
  chk('a Forge world\'s colony produces more',f['forged']>f['base'],f)
  chk('Forge no longer speeds depot crews\' mining (1544_colroles.js)',f['k']==0 and f['k2']==0,f)
  d=await HJ("(()=>{const L=ledger(),d={};for(const e of RAWS){const x=Math.round(L.tot[e]-S.ledger0.tot[e]);if(x)d[e]=x}return JSON.stringify(d)})()")
  chk('the ledger is still exact',not d,d)
pkit_run(body,gport='hp')
