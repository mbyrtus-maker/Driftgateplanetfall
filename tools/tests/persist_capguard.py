# The powers' idle capitals hunt the Brood Queen, then guard home (Matt, 1 Jan 2027: nine of them parked at Rustmere), through the real
# galaxy server with a guest in the galaxy (src/persist/2183_capguard.js, 1322_queenhunt.js):
#  1. an idle lead in an empty system goes to one of its own side's stations, two leads to two stations, and stays there;
#     one under attack comes first; an empty system with an enemy capital in it is still worth going to.
#  2. once the Queen is out every power sends whole groups that fit in half its capitals, chosen alike each tick; the chrysalis is
#     hunted only by a power she holds back; when she is dead they are let go.
#  3. an escort falling back for repairs leaves its group and gets there.
#  4. a capital in view of the guest flies off on the hunt.
#   python3 tools/tests/persist_capguard.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  o=await HJ("""(()=>{const r={},F0=S.frigates,S0=S.stations,E0=S.events,D0=S.dev,R0=Math.random;const f='halcyon';
    const L=SECTOR_DEFS.map(d=>d.id),e=L.find(s=>!WORLDS[s]&&DEF[s].kind==='deep'),own=L.filter(s=>s!==e&&!WORLDS[s]&&DEF[s].kind!=='hive').sort((a,b)=>HOP[e][a]-HOP[e][b]).slice(0,3);
    const mk=(id,cls,at,x)=>Object.assign({id,side:f,cls,name:'T'+id,hull:cls==='escort'?1400:2600,sector:at,dest:at,aload:1,load:{},wing:[]},x||{});
    const st=(s,ow)=>({sid:s,owner:ow,kind:'depot',hull:1000,hMax:1000,stock:{}}),run=n=>{for(let i=0;i<n;i++){S.T+=10;capitalTick();crtTick();qhTick()}};
    const T0=S.T;try{
      // every other system is a neutral depot, as in a galaxy somebody else holds
      const base=()=>{S.stations={};for(const s of L)if(s!==e)S.stations[s]=st(s,own.includes(s)?f:'neutral');S.events=[];S.dev=null};
      base();const a=mk(9e6,'carrier',e),b=mk(9e6+1,'frigate',e);S.frigates=[a,b];run(150);r.own=own;r.posts=[a.sector,b.sector];run(60);r.stay=[a.sector,b.sector];
      base();a.sector=a.dest=e;S.frigates=[a];S.events=[{id:9e6+9,type:'offensive',stage:'inbound',sector:own[2],att:'brood',force:{}}];r.hit=[cpgPost(a),own[2]];
      base();S.frigates=[a,mk(9e6+2,'frigate',e,{side:'brood'})];r.foe=cpgIdleAt(a,e);
      // 2. the hunt
      base();const q=L.filter(s=>S.stations[s]&&!own.includes(s)&&HOP[e][s]>=2&&DEF[s].kind!=='hive')[0];
      const c=mk(1,'carrier',e),c1=mk(2,'escort',e,{grp:1}),c2=mk(3,'escort',e,{grp:1}),d=mk(4,'frigate',own[0]),d1=mk(5,'escort',own[0],{grp:4});S.frigates=[c,c1,c2,d,d1];
      S.dev={st:'chrysalis',T0:S.T,sid:q,until:S.T+1e6,hp:1500,store:{},log:[],min:1e9};qhTick();r.chr=S.frigates.filter(t=>t.qh).map(t=>t.id);
      Object.assign(S.dev,{st:'queen',hull:3000,hullMax:3000,blad:[300],hatch:S.T,jumpAt:S.T+1e6});qhTick();r.go=S.frigates.filter(t=>t.qh).map(t=>t.id);run(200);
      r.go2=S.frigates.filter(t=>t.qh).map(t=>t.id);r.at=[d.sector,d1.sector,q];r.home=own.includes(c.sector);S.dev.st='dead';qhTick();r.rel=S.frigates.some(t=>t.qh);run(150);r.back=[own.includes(d.sector),own.includes(d1.sector)];
      // one group only: an escort goes, the rest stay
      base();S.frigates=[mk(1,'carrier',e),mk(2,'escort',e,{grp:1}),mk(3,'escort',e,{grp:1})];S.dev={st:'queen',T0:S.T,sid:q,hull:3000,hullMax:3000,blad:[300],hatch:S.T,jumpAt:S.T+1e6,store:{},log:[],min:1e9};qhTick();r.one=S.frigates.filter(t=>t.qh).map(t=>t.cls);
      // 3. repairs
      base();const g=mk(1,'carrier',own[0]),h=mk(2,'escort',e,{grp:1,hull:200,crt:own[1],crtT:S.T});g.qh=0;S.frigates=[g,h];for(let i=0;i<120&&h.sector!==own[1];i++){S.T+=10;capitalTick();crtTick()}r.rep=[h.sector,own[1]];
    }finally{S.frigates=F0;S.stations=S0;S.events=E0;S.dev=D0;S.T=T0}return JSON.stringify(r)})()""")
  print(json.dumps(o))
  K.check('1. two idle leads leave the empty system for two stations of their own side',all(s in o['own'] for s in o['posts']) and len(set(o['posts']))==2,o['posts'])
  K.check('and stay at stations of their own',all(s in o['own'] for s in o['stay']),o['stay'])
  K.check('a station under attack comes first',o['hit'][0]==o['hit'][1],o['hit'])
  K.check('an empty system with an enemy capital is not idle',o['foe'] is False)
  K.check('2. the chrysalis: a power it does not hold back stays home',o['chr']==[],o['chr'])
  K.check('the Queen: the group that fits in half goes, the carrier and its escorts stay',sorted(o['go'])==[4,5] and sorted(o['go2'])==[4,5],[o['go'],o['go2']])
  K.check('they reach her while the carrier guards home',o['at'][0]==o['at'][2]==o['at'][1] and o['home'],[o['at'],o['home']])
  K.check('when she is dead they go home',not o['rel'] and all(o['back']),[o['rel'],o['back']])
  K.check('a fleet of one group sends one escort',o['one']==['escort'],o['one'])
  K.check('3. an escort falling back reaches its repair base',o['rep'][0]==o['rep'][1],o['rep'])
  # 4. in view: a Destroyer beside the guest, the Queen two systems off
  v=await HJ("""(()=>{const sid=S.pilots.clipid1.sector,to=SECTOR_DEFS.map(d=>d.id).find(s=>HOP[sid][s]===2&&!WORLDS[s]);let t;devLedger(()=>{t=makeCarrier('ostrova',sid,{})});window._t=t.id;
    S.dev={st:'queen',T0:S.T,sid:to,hull:3000,hullMax:3000,blad:[300,300,300,300],hatch:S.T,jumpAt:S.T+1e6,store:{},log:[]};return JSON.stringify({sid,to,live:!!t.live})})()""")
  s=None
  for i in range(90):
    await K.wait(2000);s=await HJ("(()=>{const t=S.frigates.find(x=>x.id===_t);return JSON.stringify(t?{at:t.sector,qh:!!t.qh,dest:t.dest,live:!!t.live}:{gone:1})})()")
    if s.get('gone') or s['at']!=v['sid']:break
  K.check('4. a capital in view flies off to hunt her',not s.get('gone') and s['qh'] and s['dest']==v['to'] and s['at']!=v['sid'],[v,s])
  f=await K.G("FEED.some(f=>/turns on the Brood Queen: it sends/.test(f.msg))")
  K.check('the pilot is told',f)
pkit_run(body)
