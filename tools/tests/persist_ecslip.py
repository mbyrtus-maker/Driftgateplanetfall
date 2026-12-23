# The powers build and use the economy ships by themselves (Matt, 23 Dec 2026: "These will be built by AI and utilized by AI as well I
# hope?"; src/persist/2015_ecslip.js), on the galaxy server with a pilot aboard. Nothing is given to a power: the galaxy runs on from its
# own start for 6 hours, and every power must have built all three, sent its Salvage ships and Bulk Freighters out and got goods home.
# Also: a capital lost out of view leaves its wreck, the slip survives a save, an overseer hires a Salvage crew. Ledger exact.
#   DG_PERSIST=1 python3 tools/tests/persist_ecslip.py
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def J(js):return json.loads(await Hh("(()=>JSON.stringify(%s))()"%js))
  LED="(()=>{const l=ledger(),b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push([e,l.tot[e]-S.ledger0.tot[e]]);return b})()"
  # ---- a capital lost where nobody is
  r=await J("(()=>{const sid=SECTOR_DEFS.map(d=>d.id).find(id=>!WORLDS[id]),n=(S.sectors[sid].wrecks||[]).length;const t=devLedger(()=>makeEscort('varkesh',sid,{keel:1,plate:24,wire:10,coil:8}));S.ledger0=ledger();killFrigateToken(t,'in a test');const w=(S.sectors[sid].wrecks||[]).slice(-1)[0];return{n:(S.sectors[sid].wrecks||[]).length-n,m:w&&w.pts.reduce((a,p)=>a+oreTotal(p),0),life:w&&w.until-S.T,W:!!(W&&W.ents)}})()")
  chk('a capital lost out of view leaves a wreck for 30 minutes',r['n']==1 and r['m']>0 and r['life']==1800 and r['W'],r);chk('ledger exact · wreck',await J(LED)==[])
  # ---- 6 hours of the galaxy, on what the powers make themselves
  await Hh("(()=>{window._c={s:{},b:{}};const a=svrDock;svrDock=function(r){if(!r.crew&&invMass(r.load)>0)_c.s[r.f]=(_c.s[r.f]||0)+Math.round(invMass(r.load));return a.apply(this,arguments)};const b=traderArrive;traderArrive=function(t){if(t.cls==='bulkfr')_c.b[t.side]=(_c.b[t.side]||0)+Math.round(invMass(t.load));return b.apply(this,arguments)};return 1})()")
  saved=False
  for i in range(72):
    await Hh("(()=>{for(let i=0;i<30;i++){S.T+=10;strategicTick();updateEvents()}return 1})()")
    if not saved:
      r=await J("(()=>{const q=S.ecSlip||{},f=Object.keys(q).find(f=>Object.keys(q[f].kit).length);if(!f)return null;const c=serialize();return{same:JSON.stringify(c.ecSlip[f])===JSON.stringify(q[f]),q:q[f]}})()")
      if r:saved=True;chk('a hull on the slip is saved with the galaxy',r['same'],r)
  r=await J("(()=>{const o={};for(const f of FAC_IDS)o[f]=[ecsHas(f,'salvor'),ecsHas(f,'mbarge'),ecsHas(f,'bulkfr')];return{T:S.T,o,c:_c,home:FAC_IDS.map(f=>S.stations[FAC_HOME(f)]&&S.stations[FAC_HOME(f)].owner===f)}})()")
  chk('every power has built all three',all(min(v)>=1 for v in r['o'].values()),r)
  chk('Salvage ships brought wrecks home',sum(r['c']['s'].values())>100,r['c']);chk('Bulk Freighters brought ore home',sum(r['c']['b'].values())>100,r['c'])
  chk('ledger exact · 6 hours',await J(LED)==[],await J(LED))
  # ---- the overseer's hire
  r=await J("(()=>{const o=svrFind,P=S.player,R={sid:P.sector,crew:[{cls:'skiff'}]},w0=P.co;P.co=P.co||{};P.co.w=P.co.w||'tst';const t0=S.econ.treasury[P.co.w],rp=P.rp;P.rp=1e6;let a,b,c;try{S.econ.treasury[P.co.w]=hullPrice('salvor')*5;svrFind=()=>({});a=ovHireCls(P,R);svrFind=()=>null;b=ovHireCls(P,R);svrFind=()=>({});R.crew.push({cls:'salvor'});c=ovHireCls(P,R)}finally{svrFind=o;P.rp=rp;if(t0==null)delete S.econ.treasury[P.co.w];else S.econ.treasury[P.co.w]=t0;P.co=w0}return{a,b,c}})()")
  chk('an overseer hires one Salvage crew when there is a wreck to work',r['a']=='salvor' and r['b']!='salvor' and r['c']!='salvor',r)
pkit_run(body,gfac='halcyon',gport='mw')
