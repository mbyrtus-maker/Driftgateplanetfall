# A farm world feeds itself and two others at any size, and the five farm worlds feed the whole galaxy (Matt, 30 Dec 2026;
# src/persist/2162_farmrule.js). Runs the real colony tick on the persistent copy's server.
#   python3 tools/tests/persist_farmrule.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
SETUP="""window._mk=(sid,pop,o)=>{const st=pop>=80?3:pop>=25?2:pop>=5?1:0;return Object.assign({id:'t'+sid,sid,owner:'neutral',name:sid,pop,stage:st,store:{food:0},kit:{},acc:{},unrest:0,okT:0,shortT:0,lowT:0,t0:S.T,x:0,z:0,route:null,tax:0},o||{})};
 window._run=(cols,h,tick)=>{const k0=S.cols,b0=S.bio,d0=S.drift,CG=[CO.grow,CO.shrink];S.cols=cols;S.bio=JSON.parse(JSON.stringify(b0));S.drift={...d0};CO.grow=CO.shrink=0;try{return tick(cols)}finally{S.cols=k0;S.bio=b0;S.drift=d0;[CO.grow,CO.shrink]=CG}};0"""
async def test(K):
  async def HJ(s):
    r=await K.Hh(s);return json.loads(r) if isinstance(r,str) else r
  await K.Hh("(()=>{"+SETUP+"})()")
  # one farm world alone: made an hour against its own need and two hungry worlds of its size
  r=await HJ("""(()=>{const out=[];for(const sid of['vb','os'])for(const pop of[.5,1,5,20,25,40,80,200,320])for(const un of[0,.95]){const c=_mk(sid,pop,{role:'farm',unrest:un});
    _run([c],10,()=>{S.bio[sid]={amt:1e6,cap:1e6};const b0=1e6;let need=0;for(let i=0;i<3600;i++){c.unrest=un;c.store={plate:9e5,med:9e5,fcell:9e5,pcell:9e5,catal:9e5,food:0};c.store.food=50;const f0=c.store.food;const a0=S.bio[sid].amt;coTick(c);need+=CO.need.food*1.2*2*c.pop*coH()+coRate(c,'food')*coH()}
      const made=(b0-S.bio[sid].amt)/3;out.push([sid,pop,un,+(made/10).toFixed(2),+(need/10).toFixed(2)])})}return JSON.stringify(out)})()""")
  for x in r:print(x)
  K.check('makes its own Food and two other worlds\' at every size, unrest or not',all(x[3]>=x[4]*.97-.1 for x in r),[x for x in r if x[3]<x[4]*.97-.1])
  # the whole galaxy
  g=await HJ("""(()=>{const res={};const P=Object.keys(PLANETS),farm=s=>['jungle','ocean'].includes(PLANETS[s].type);
    const tot=cols=>_run(cols,0,()=>[cols.reduce((a,c)=>a+coRate(c,'food'),0),cols.filter(c=>farm(c.sid)).reduce((a,c)=>a+frmBase(c),0),cols.filter(c=>farm(c.sid)).reduce((a,c)=>a+frmRate(c),0)].map(x=>Math.round(x*10)/10));
    const tf0=JSON.parse(JSON.stringify(S.tf||{}));const set=(pf,o)=>P.map((s,i)=>_mk(s,pf(s),{...(farm(s)?{role:'farm'}:{}),owner:'o'+i,...(o||{})}));
    for(const p of[1,5,25,80,200,320])res['every world '+p+'k']=tot(set(()=>p));
    const full=s=>200*(pfSolid(s)?TF.cap3[tfTier(s)]:1),dome=1+DOME.capK*DOME.max[3];
    const terr=(n,t)=>{for(const s of P)if(pfSolid(s))tfOf(s).tier=t(s);res[n+', all full']=tot(set(full));res[n+', all full with 4 biodomes']=tot(set(s=>full(s)*dome))};
    terr('new worlds',s=>TF.start[PLANETS[s].type]);terr('terraforming as in this game',s=>(tf0[s]||{tier:1}).tier);terr('all Garden',()=>2);S.tf=tf0;
    res.today=(()=>{const cols=(S.cols||[]).map(c=>_mk(c.sid,c.pop,{stage:c.stage,owner:c.owner,role:farm(c.sid)?'farm':c.role,unrest:c.unrest}));return tot(cols)})();return JSON.stringify(res)})()""")
  for k in g:print(k,'eaten, made before, made now',g[k])
  K.check('five farm worlds feed all fifteen at every size',all(v[2]>=v[0] for v in g.values()),g)
  # the biomass loop: 15 worlds, Food shared out by hand each tick as the haulers would, 48 hours; nobody goes hungry, and nothing is made
  l=await HJ("""(()=>{const P=Object.keys(PLANETS),farm=s=>['jungle','ocean'].includes(PLANETS[s].type),cols=P.map((s,i)=>_mk(s,farm(s)?20:20,{...(farm(s)?{role:'farm'}:{}),owner:'neutral',store:{food:60}}));
    return JSON.stringify(_run(cols,48,()=>{for(const s in S.bio)if(farm(s))S.bio[s]={amt:2000,cap:9000};const bm=()=>Object.values(S.bio).reduce((a,b)=>a+b.amt,0)+(S.drift.bm||0)+cols.reduce((a,c)=>a+3*(c.store.food||0),0);const deb=0,b0=bm();let hungry=0,min=1e9;
      const sec=S.sectors;S.sectors={};try{for(let i=0;i<48*360;i++){for(const c of cols){c.store.plate=c.store.med=9999;coTick(c);if((c.store.food||0)<1)hungry++}coBioTick();
        const F=cols.filter(c=>farm(c.sid));for(const c of cols)if(!farm(c.sid)&&(c.store.food||0)<40){const f=F.slice().sort((a,b)=>b.store.food-a.store.food)[0],n=Math.min(20,Math.max(0,f.store.food-40));f.store.food-=n;c.store.food+=n}
        min=Math.min(min,...F.map(c=>S.bio[c.sid].amt))}}finally{S.sectors=sec}return{hungry,min,d:bm()-b0}}))})()""")
  print(l);K.check('48 hours of 15 worlds on five farms: nobody goes hungry',l['hungry']==0,l);K.check('no Biomass made or lost',l['d']==0,l)
  c=await K.Hh("(()=>{const c=(S.cols||[]).find(c=>frmIs(c));return coHtml(c,S.player)})()");K.check('the card says what it makes','Food/h' in c and 'two other worlds' in c,c[-300:])
  await K.Hh("(()=>{S.ledger0=ledger();return 1})()")
pkit_run(test)
