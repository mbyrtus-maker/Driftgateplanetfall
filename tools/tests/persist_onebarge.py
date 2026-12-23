# One Mining barge per asteroid field (Matt, 22 Dec 2026: "There's should be like 1 barge for multiple miners in a roid farm";
# src/persist/2024_onebarge.js), on the galaxy server. A guest's base with six barge crews keeps one, the rest go back to Heavy Miners
# with the money returned; a second can't be hired; a rich overseer left to grow for hours never makes a second; the miners unload on it.
#   DG_PERSIST=1 python3 tools/tests/persist_onebarge.py
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
P="S.pilots.clipid1"
async def body(K):
  Hh,chk=K.Hh,K.check
  async def J(js):return json.loads(await Hh("(()=>JSON.stringify(%s))()"%js))
  LED="(()=>{const l=ledger(),b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)b.push([e,l.tot[e]-S.ledger0.tot[e]]);if(Math.abs(l.credits-S.ledger0.credits)>1)b.push(['cr',l.credits-S.ledger0.credits]);return b})()"
  r=await J("""(()=>{const P=%s,sid=P.sector,n=SECTOR_DEFS.map(d=>d.id).filter(k=>!S.stations[k]&&!WORLDS[k]&&depCan(k)&&S.sectors[k].ast.filter(a=>!a.rift&&!a.comet&&oreTotal(a)>0).length>8)[0];
    devLedger(()=>{P.cargo.kit_depot=1});runAs('clipid1',()=>{coDefault(P);const o=W.sid;W.sid=n;try{depFresh(S.player)}finally{W.sid=o}});delete P.cargo.kit_depot;const R=S.stations[n];window._R=R;P.rp=1e6;pxOf(P).plv=12;
    devLedger(()=>{P.co.fund=1;S.econ.treasury[P.co.w]=3e6;S.econ.treasury.neutral=(S.econ.treasury.neutral||0)+1e6;R.stock.plate=4000});R.hMax=R.hull=5e6;R.dev=R.dev||{};R.dev.hangar=4;S.ledger0=ledger();
    const a=crewHire(R,P,'dredger'),b=crewHire(R,P,'mbarge'),c=crewHire(R,P,'mbarge');return{n,o:R.owner,a,b,c,crew:R.crew.map(c=>c.cls)}})()"""%P)
  chk('a base takes one barge crew and refuses a second',r['crew']==['dredger','mbarge'] and 'already' in r['c'],r)
  # ---- the galaxy as it was: six of them, in an open system
  r=await J("""(()=>{const P=%s,R=_R;while(R.crew.length<7)R.crew.push({...R.crew[1],id:S.nextId++,name:'Extra '+R.crew.length,mb:null});const w=openWorld(R.sid);window._w=w;inW(w,()=>{W.crwT=0;for(let i=0;i<150;i++){W.t+=.1;worldUpdate(.1)}});S.ledger0=ledger();
    const n0=w.ents.filter(e=>e.cls==='mbarge'&&e.alive).length,t0=S.econ.treasury[P.co.w];obgTidy();inW(w,()=>{W.crwT=0;for(let i=0;i<600;i++){W.t+=.1;S.T+=.1;worldUpdate(.1)}});
    return{n0,n1:w.ents.filter(e=>e.cls==='mbarge'&&e.alive).length,dr:w.ents.filter(e=>e.cls==='dredger'&&e.crewId&&e.alive).length,crew:R.crew.map(c=>c.cls+':'+c.job),back:S.econ.treasury[P.co.w]-t0,each:hullPrice('mbarge')-hullPrice('dredger')}})()"""%P)
  chk('six barges in the field become one, with Heavy Miners round it',r['n0']==6 and r['n1']==1 and r['dr']==6 and r['crew'].count('mbarge:mine')==1 and r['crew'].count('dredger:mine')==6,r)
  chk('the price difference comes back to the company',r['back']==5*r['each'],r);chk('ledger exact · tidied',await J(LED)==[],await J(LED))
  r=await J("(()=>{const w=_w;let pad=0;inW(w,()=>{const b=w.ents.find(e=>e.cls==='mbarge');for(const e of w.ents)if(e.cls==='dredger'&&e.crewId){e.x=b.x+400;e.y=b.y;e.z=b.z}for(let i=0;i<3000;i++){W.t+=.1;S.T+=.1;worldUpdate(.1);if(i%10===0)for(const e of w.ents)if(e.crewId&&e.mbL)pad=Math.max(pad,w.ents.filter(e=>e.crewId&&e.mbL).length)}});closeWorld(w);for(let i=0;i<4;i++){for(const r of mbRuns())r.next=0;mbrTick()}return{pad,runs:mbRuns().length}})()")
  chk('the miners land on it to unload',r['pad']>=1,r);chk('ledger exact · working',await J(LED)==[],await J(LED))
  # ---- an overseer with money to burn, 12 hours
  r=await J("""(()=>{const P=%s,R=_R;R.crew.splice(0);runAs('clipid1',()=>{ovSet(P,'Vera|Expansionist|0|always')});let mx=0,mb=0,first=null;for(let i=0;i<4320;i++){S.T+=10;R.hull=R.hMax;if(i%%60===0)devLedger(()=>{S.econ.treasury[P.co.w]=5e6;R.stock.plate=2000});strategicTick();updateEvents();const n=obgHas(R,'mbarge');if(n&&!first)first=R.crew.map(c=>c.cls);mx=Math.max(mx,n);mb=Math.max(mb,obgHas(R,'bulkfr'))}
    return{o:R.owner,mx,mb,first,crew:R.crew.map(c=>c.cls),cap:crewCap(R),log:((P.ov||{}).log||[]).map(x=>x.msg).filter(m=>/barge|moves up/i.test(m)).slice(-4)}})()"""%P)
  chk('a rich overseer hires one barge, after its miners, and never a second',r['mx']==1 and r['first'].count('mbarge')==1 and len([c for c in r['first'] if c in('skiff','prospector','dredger')])>=2 and r['mb']<=1,r)
pkit_run(body,gfac='halcyon',gport='mw')
