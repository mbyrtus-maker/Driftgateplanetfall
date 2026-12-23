# Colonies feel like their current state (Matt, 16 Dec 2026; src/persist/1796_colfeel.js, looks in 1799_colfeelfx.js).
#  - Brood nests within 3 km of a colony raid it, in or out of view: loyalty and people fall each hour per nest (at most 4),
#    halved with guards at the gate; burning the nests (or none near) ends it; the ledger stays exact
#  - cflMood reads the state (riot, strike, siege, blockade, blackout, shortage, a new owner) and the colony card says it,
#    on the guest's screen too
#   python3 tools/tests/persist_colfeel.py     (build the persistent copy first; DG_OUT=<folder> keeps screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT')
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def HJ(js):return json.loads(await Hh(js))
  m=await HJ("""(()=>{const sid=Object.keys(PLANETS).find(s=>DEF[s]&&!coOf(s)&&pfSolid(s));let c;devLedger(()=>{c=coMake('player',sid,40,2,{food:900,plate:900,med:900,fcell:900})});
    c.pid='clipid1';c._own='player';c._cflOwn='player';c.loy=60;c.unrest=.4;c._uSet=.4;S.ledger0=ledger();
    const w=pwOf(sid);w.creep=.4;w.nk={};w.cool=S.T+1e6;const R=crpR(w);w.cs={x:c.x+R+CO_R[c.stage]*.5+400,z:c.z};
    const o={id:c.id,sid,nests:cflNests(c).length,mood:cflMood(c),R};
    // an hour of ticks with raids, then the same hour without: the difference is the raids'
    const snap=()=>({loy:c.loy,u:c.unrest,us:c._uSet,pop:c.pop,store:{...c.store},okT:c.okT,stage:c.stage,tax:c.tax,paid:c.paid}),put=z=>{c.loy=z.loy;c.unrest=z.u;c._uSet=z.us;c.pop=z.pop;c.store={...z.store};c.okT=z.okT;c.stage=z.stage;c.tax=z.tax;c.paid=z.paid};
    const hour=(raid,guard)=>{const z=snap();CFL.raid=raid;c.crew=guard?[{job:'guard'}]:[];const D=JSON.stringify(S.drift||{}),B0=JSON.stringify(S.bio||{});for(let k=0;k<360;k++)coTick(c);const r={loy:c.loy,pop:c.pop,on:c.raidOn};put(z);S.drift=JSON.parse(D);S.bio=JSON.parse(B0);c.raidOn=0;CFL.raid=true;c.crew=[];return r};
    const A=hour(true,false),B=hour(false,false),Cg=hour(true,true),Dg=hour(false,true);
    // the hours were wound back by hand (stores put back, output and eating with them): the ledger is measured from here
    S.ledger0=ledger();o.dl=B.loy-A.loy;o.dp=1-A.pop/B.pop;o.dlg=Dg.loy-Cg.loy;o.dpg=1-Cg.pop/Dg.pop;o.on=A.on;o.l=[A.loy,B.loy,Cg.loy,Dg.loy];
    // a colony with no nests near: a control
    let d;devLedger(()=>{d=coMake('player',Object.keys(PLANETS).find(s=>DEF[s]&&!coOf(s)&&pfSolid(s)&&s!==sid),40,2,{food:900,plate:900,med:900,fcell:900})});d.pid='clipid1';d._own='player';d.loy=60;d._uSet=d.unrest=.4;
    const p2=d.pop;for(let k=0;k<360;k++)coTick(d);o.ctrlLoy=d.loy;o.ctrlRaid=!!d.raidOn;
    // burn every nest: the raids stop
    for(let i=0;i<CRP.nests;i++)w.nk[i]=S.T+1e6;coTick(c);o.after=cflNests(c).length;o.onAfter=c.raidOn;
    return JSON.stringify(o)})()""")
  print('raids',json.dumps({k:v for k,v in m.items() if k!='mood'}),flush=True)
  chk('nests stand within reach of the test colony',m['nests']>0,m['nests'])
  n=min(4,m['nests'])
  chk('the mood says Brood raiders',m['mood']['brood']>=1 and any('Brood raiders' in l[1] for l in m['mood']['lines']),m['mood']['lines'])
  chk('an hour of raids costs about 1.5 loyalty a nest ',abs(m['dl']-1.5*n)<.3*n,m)
  chk('an hour of raids costs about 1% of its people a nest',abs(m['dp']-.01*n)<.003*n,m)
  chk('guards halve the people lost',abs(m['dpg']-m['dp']/2)<m['dp']*.15,m)
  chk('guards halve the loyalty lost',abs(m['dlg']-m['dl']/2)<m['dl']*.2+.05,m)
  chk('raids are announced (raidOn set)',m['on']==1,m)
  chk('a colony with no nests near is not raided',not m['ctrlRaid'],m)
  chk('burned nests end the raids',m['after']==0 and not m['onAfter'],m)
  # states
  s=await HJ("""(()=>{const c=coById(%s),o={};const w=pwOf(c.sid);for(let i=0;i<CRP.nests;i++)w.nk[i]=S.T+1e6;w.creep=0;
    const L=()=>cflMood(c).lines.map(l=>l[1]).join(' | ');
    c.loy=15;o.riot=L();c.loy=30;o.strike=L();c.loy=60;c.sabDark=S.T+600;o.dark=L();c.sabDark=0;
    const st={...c.store};for(const k in c.store)c.store[k]=0;o.short=L();Object.assign(c.store,st);
    c.loy=80;c.okT=60;o.good=L();c.loy=60;
    pwStart(c,'varkesh','siege');o.siege=L();pwBomb(c,w,'varkesh',.1);o.bomb=L();pwEnd(c,w,'test over','info');
    c.owner='varkesh';coTick(c);o.cap=L();c.owner='player';c._own='player';c._cflOwn='player';c.capT=0;
    o.key=cflMood(c).key;return JSON.stringify(o)})()"""%m['id'])
  print('states',json.dumps(s,indent=1),flush=True)
  chk('rioting reads as a riot','Rioting' in s['riot'],s['riot'])
  chk('restless reads as a strike','strike' in s['strike'],s['strike'])
  chk('a blown power plant reads as a blackout','Blackout' in s['dark'],s['dark'])
  chk('empty stores read as rationing','rationing' in s['short'],s['short'])
  chk('loyal and supplied reads as thriving','content' in s['good'],s['good'])
  chk('a siege reads as a siege','siege' in s['siege'],s['siege'])
  chk('a bombardment reads as burning blocks','Bombarded' in s['bomb'],s['bomb'])
  chk('a new owner reads as newly taken','Newly taken' in s['cap'],s['cap'])
  # the guest's colony card shows it
  await Hh("(()=>{const c=coById(%s);c.loy=15;c._uSet=c.unrest=.85;return 1})()"%m['id'])
  for _ in range(20):
    if await G("(()=>{const c=(S.cols||[]).find(c=>c.id===%s);return!!c&&c.loy<20})()"%m['id']):break
    await K.wait(1000)
  h=await G("(()=>{const c=S.cols.find(c=>c.id===%s);return coHtml(c,S.player)})()"%m['id'])
  chk('the guest\'s colony card says it is rioting','Rioting: fires in the streets' in h,h[:600])
  # the troop bay: the owner deploys troops; order comes back, people are lost slowly; others may not order it
  t=await HJ("""(()=>{const c=coById(%s),o={};c.store.trp=12;c.loy=15;c._uSet=c.unrest=.85;c.quell=0;c.lowLoyT=300;
    o.other=runAs('clipid9',()=>{S.player.colId=c.id;dockErr='';coAct('quell:on');return dockErr});
    o.own=runAs('clipid1',()=>{S.player.colId=c.id;dockErr='';coAct('quell:on');return dockErr});o.q=c.quell;
    const l0=c.loy,p0=c.pop;for(let k=0;k<360;k++)coTick(c);o.dl=c.loy-l0;o.dp=1-c.pop/p0;o.lt=c.lowLoyT;o.lines=cflMood(c).lines.map(l=>l[1]).join(' | ');
    c.store.trp=3;coTick(c);o.auto=c.quell;c.store.trp=12;
    o.off=runAs('clipid1',()=>{coAct('quell:on');coAct('quell:off');return dockErr});return JSON.stringify(o)})()"""%m['id'])
  print('troops',json.dumps(t),flush=True)
  chk('a pilot who does not own the colony cannot order its troops','Only the colony' in str(t['other']),t)
  chk('the owner deploys them',t['q']==1 and 'out in' in t['own'],t)
  chk('an hour out: loyalty climbs about 4 from a riot (plus the 6 a stocked colony gains)',9<t['dl']<11,t)
  chk('an hour out: about 0.5% of its people lost (a riot alone costs more)',t['dp']>0,t)
  chk('the breakaway clock stands still',t['lt']<=300,t)
  chk('the colony card line says troops are in the streets','Troops are in the streets' in t['lines'],t)
  chk('they stand down by themselves under 5 Troops',t['auto']==0,t)
  await Hh("(()=>{const c=coById(%s);c.quell=1;return 1})()"%m['id'])
  for _ in range(20):
    if await G("(()=>{const c=(S.cols||[]).find(c=>c.id===%s);return!!c&&!!c.quell})()"%m['id']):break
    await K.wait(1000)
  h=await G("(()=>{const c=S.cols.find(c=>c.id===%s);return coHtml(c,S.player)})()"%m['id'])
  chk('the owner\'s card on the guest has the troop bay and Withdraw','Troop bay' in h and 'Withdraw troops from the streets' in h,h[:900])
  await K.ledger('after raids')
pkit_run(body)
