# A posted job to burn Brood nests, and the overseer posts it (Matt, 1 Jan 2027; src/persist/2180_nestjob.js), through the real galaxy
# server with a guest who owns a base and a colony beside creep:
#  off:  the overseer posts one for the colony's world at the Fast fee, once, even with six jobs open; an independent's fighter burns
#        the nests out of sight, is paid by the nest, and the ledger stays exact; another pilot who burns a nest gets its share;
#        a job whose nests are gone is withdrawn.
#  view: (a Heavy Fighter: a light one is often shot down by the nests' acid) in an open system the taker is a real ship that goes down to the planet and burns the nests.
#   PART=off or PART=view runs one part.   python3 tools/tests/persist_nestjob.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
PART=os.environ.get('PART','')
SET="""window.nsSet=function(sid){const P=S.pilots.clipid1;P.sworn=null;
  devLedger(()=>{runAs('clipid1',()=>{if(!coReady(P))coDefault(P)});P.co.ok=1;P.co.fund=1;P.co.w=P.co.w||'co_clie';S.econ.treasury[P.co.w]=5e6;P.decl={name:'Clie Free Company',T:S.T};
    const nb=[...NEIGH[sid],...SECTOR_DEFS.map(d=>d.id)].find(n=>!S.stations[n]&&canBuildIn(n,'player')&&!WORLDS[n]&&!OUT_BY_SECTOR[n]&&HOP[n][sid]<=3),M=makeStation(nb,'player','depot',stationSite(nb),{});M.pid='clipid1';M.name='Home';M.bld=[];M.stock={};window._nb=nb;
    S.cols=(S.cols||[]).filter(c=>c.sid!==sid);const c={...JSON.parse(JSON.stringify(S.cols[0])),id:S.nextId++,sid,name:'Riot Rest',owner:'player',pid:'clipid1',_own:'player',pop:1,stage:0,store:{},crew:[],route:null};S.cols.push(c);window._c=c;_c.loy=5;_c._uSet=_c.unrest=.95});
  const w=pwOf(sid);w.creep=.15;w.cs=crpSeed(sid);w.nk={};w.nh={};S.cswT=1e12;S.raids=S.raids.filter(r=>!r.sweep);return P};window.nsPost=function(P){const o=P.ov;P.ov=window._ov=window._ov||{floor:0,log:[]};try{runAs('clipid1',()=>ovNests(P))}finally{if(o)P.ov=o;else delete P.ov}};1"""
async def off(K,HJ):
  o=await HJ("""(()=>{const sid=Object.keys(PLANETS).find(s=>!WORLDS[s]&&!broodHeld(s)&&!prwGarN(s,'neutral')&&paVict(s,['brood']).length===0&&!DEF[s].home),P=nsSet(sid),r={sid};window._s=sid;S.ledger0=ledger();
    for(let i=0;i<6;i++)S.pj=pjList().concat([{id:S.nextId++,pid:'clipid1',sid:_nb,kind:'guard',state:'open',claimAt:1e12,bid:1,mean:1,n:0,posted:S.T}]);
    const post=()=>{nsPost(P);return pjList().filter(j=>j.kind==='nests')};const L=post();r.one=L.map(j=>[j.item,j.n,j.bid,j.mean,j.title=pjTitle(j)]);r.two=post().length;r.log=_ov.log.map(x=>x.msg);r.max=PJB.max_open;
    S.pj=pjList().filter(j=>j.kind==='nests');const j=S.pj[0];j.claimAt=S.T;for(const I of indAll())if(I.role==='fighter'&&I.st!=='dock')I.st='dock';
    NSJ.toll=0;const t0=S.econ.treasury[P.co.w],T0=S.T;let n=0;while(j.state!=='done'&&S.T<T0+7200){S.T+=10.02;strategicTick();n++}r.msg=j.msg;r.paid=j.paid;r.bid=j.bid;r.took=Math.round(S.T-T0);r.left=nsjN(sid);
    // another pilot burns one of a second job's nests
    const w=pwOf(sid);w.creep=.15;w.cs=crpSeed(sid);w.nk={};w.nh={};_ov.nestT={};S.pj=[];const j2=post()[0];j2.claimAt=1e12;const Q=S.pilots.zz9={...JSON.parse(JSON.stringify(P)),name:'Zed',credits:0,co:null,decl:null,ov:null};
    const b0=j2.bid,n2=j2.n,c0=S.econ.treasury[P.co.w];nsjBurnt(sid,{rp:'zz9'});r.share=[Q.credits,Math.round(b0/n2),j2.n-n2,c0-S.econ.treasury[P.co.w]];nsjBurnt(sid,{rp:'clipid1'});r.own=j2.n-n2;
    w.creep=0;pjTick();r.gone=[j2.state,j2.msg];delete S.pilots.zz9;
    const l=ledger();r.led=Math.max(...RAWS.map(k=>Math.abs(l.tot[k]-S.ledger0.tot[k])));return JSON.stringify(r)})()""")
  K.check('the overseer posts one job for the rioting colony\'s world, past six open jobs, at the Fast fee',len(o['one'])==1 and o['one'][0][0]==o['sid'] and o['one'][0][2]>o['one'][0][3] and o['two']==1 and o['max']==6,o['one'])
  K.check('its log says why',any('Riot Rest' in m and 'loyalty 5' in m for m in o['log']),o['log'])
  K.check('a fighter burns the nests out of sight and is paid',o['msg'] and 'burned' in o['msg'] and o['paid']>0 and o['left']==0,[o['msg'],o['took'],o['left']])
  K.check('another pilot is paid a share for a nest, the poster is not',o['share'][0]==o['share'][1]==o['share'][3] and o['share'][2]==-1 and o['own']==-1,o['share'])
  K.check('a job whose nests are gone is withdrawn',o['gone'][0]=='done' and 'gone' in o['gone'][1],o['gone'])
  K.check('the ledger is exact',o['led']==0,o['led'])
async def view(K,HJ):
  await K.undock();await K.wait(1500)
  sid=await K.G("Object.keys(PLANETS).filter(s=>!broodHeld(s)).sort((a,b)=>HOP[S.player.sector][a]-HOP[S.player.sector][b])[0]")
  K.check('the guest reaches a system with a planet',await K.goto(sid),sid);q=json.dumps(sid)
  a=await HJ(f"""(()=>{{const P=nsSet({q});NSJ.toll=0;pwOf({q}).creep=.04;nsPost(P);const j=pjList().find(j=>j.kind==='nests');j.claimAt=S.T;window._j=j;let I=indAll().find(I=>I.role==='fighter');if(!I)I=indNew(FREEPORTS[0].sid,'fighter');if(I){{I.st='dock';I.sector={q};I.cls='heavy'}}window._L=ledger();return JSON.stringify({{t:pjTitle(j),n:j.n,I:!!I}})}})()""")
  print(a);seen=pf=0;b=None
  for k in range(75):
    await K.wait(2000)
    b=await HJ(f"""(()=>{{const r=pjRunOf(_j.run),ww=WORLDS[{q}],e=ww&&ww.ents.find(e=>e.alive&&e.pjRun!=null&&r&&e.pjRun===r.id);return JSON.stringify({{st:_j.state,msg:_j.msg,fnd:_j.fnd,left:nsjN({q}),run:r&&[r.state,r.sector],e:!!e&&[Math.round(e.hull),pfIn(e)?1:0,Math.round(e.y)]}})}})()""")
    if b.get('e'):seen=1;pf=max(pf,b['e'][1])
    if k%5==0:print(k*2,'s',json.dumps(b),flush=True)
    if b['st']=='done':break
  K.check('the taker is a real ship and goes down to the planet',seen and pf,[seen,pf])
  K.check('it burns nests in view',(b['fnd'] or 0)>=1,b)
  K.check('the job ends paid',b['st']=='done' and 'burned' in (b['msg'] or ''),b)
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  await K.Hh(SET)
  if PART in('','off'):await off(K,HJ)
  if PART in('','view'):await view(K,HJ)
pkit_run(body)
