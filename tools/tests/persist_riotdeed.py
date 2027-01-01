# No deed to a Depot that would rebel at once (Matt, 31 Dec 2026), through the real galaxy server with a guest who heads a declared
# faction (src/persist/2177_riotdeed.js):
#  1. its colony beside a rebel Depot riots: the deed is refused with the reason, no credits move, and the stand-in doesn't buy it;
#  2. restless, or content but under loyalty 60, or creep about: the broker sells it, the stand-in still waits;
#  3. at 60 with no creep: the stand-in buys it, and the base is still the faction's after the minute's check;
#  4. another company's rioting colony stops nobody.
#   python3 tools/tests/persist_riotdeed.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  o=json.loads(await K.Hh("""(()=>{const P=S.pilots.clipid1,r={};P.sworn=null;
    const sid=SECTOR_DEFS.map(d=>d.id).find(s=>PLANETS[s]&&!DEF[s].home&&!WORLDS[s]&&!OUT_BY_SECTOR[s]&&(!S.stations[s]||S.stations[s].kind==='depot')&&NEIGH[s].some(n=>!S.stations[n]&&canBuildIn(n,'player')&&!WORLDS[n]&&!OUT_BY_SECTOR[n]));
    const nb=NEIGH[sid].find(n=>!S.stations[n]&&canBuildIn(n,'player')&&!WORLDS[n]&&!OUT_BY_SECTOR[n]);r.sys=[sid,nb];
    devLedger(()=>{runAs('clipid1',()=>{if(!coReady(P))coDefault(P)});P.co.ok=1;P.co.fund=1;P.co.w=P.co.w||'co_clie';S.econ.treasury[P.co.w]=5e6;P.decl={name:'Clie Free Company',T:S.T};
      const M=makeStation(nb,'player','depot',stationSite(nb),{});M.pid='clipid1';M.name='Home';M.bld=[];M.stock={};
      if(S.stations[sid])delete S.stations[sid];S.cols=(S.cols||[]).filter(c=>c.sid!==sid);
      const R=makeStation(sid,'neutral','depot',stationSite(sid),{});R.name='Rebel Depot';R.rebel={from:'player',T:S.T,fav:{}};
      const c0=S.cols[0],c={...JSON.parse(JSON.stringify(c0)),id:S.nextId++,sid,name:'Riot Rest',owner:'player',pid:'clipid1',_own:'player',pop:1,stage:0,store:{},crew:[],route:null};S.cols.push(c);window._c=c});
    S.ledger0=ledger();const R=S.stations[sid],w=P.co.w,set=v=>{_c.loy=v;_c._uSet=_c.unrest=1-v/100};
    P.asleep=P.asleep||{T0:S.T,log:[],tr:[]};P.asleep.tr=P.asleep.tr||[];
    const ai=()=>{const t0=S.econ.treasury[w];const ok=runAs('clipid1',()=>rgExpand(P));return[ok,R.owner,Math.round(t0-S.econ.treasury[w])]};
    // only this deed is on the list, so nothing else is bought
    const D=dlList;dlList=function(){return D.apply(this,arguments).filter(x=>x.sid===sid)};
    try{set(2);const t0=S.econ.treasury[w];r.no=runAs('clipid1',()=>dlBuy(P,'pw:'+sid));r.noCr=S.econ.treasury[w]-t0;r.ai1=ai();
      set(30);r.why2=runAs('clipid1',()=>dlWhy(P,R));r.ai2=ai();set(59);r.ai2b=ai();set(70);const pw=pwOf(sid),c0w=pw.creep;pw.creep=.05;r.ai2c=ai();pw.creep=0;
      set(2);_c.pid='someone';r.why4=runAs('clipid1',()=>dlWhy(P,R));_c.pid='clipid1';
      set(60);r.price=dlPrice(R);r.ai3=ai();pflOvrHour(1/60);r.after=R.owner;
      set(2);pflOvrHour(1/60);r.riot=R.owner}finally{dlList=D}
    const l=ledger();r.led=Math.max(...RAWS.map(k=>Math.abs(l.tot[k]-S.ledger0.tot[k])));return JSON.stringify(r)})()"""))
  K.check('1. a rioting colony: the deed is refused with the reason, nothing paid','Riot Rest' in o['no'] and 'rioting' in o['no'] and o['noCr']==0,o)
  K.check('and the stand-in leaves it',o['ai1']==[False,'neutral',0],o['ai1'])
  K.check('2. restless: a pilot may buy, the stand-in waits',o['why2']=='' and o['ai2']==[False,'neutral',0],[o['why2'],o['ai2']])
  K.check('under 60, or creep about: it still waits',o['ai2b']==[False,'neutral',0] and o['ai2c']==[False,'neutral',0],[o['ai2b'],o['ai2c']])
  K.check('3. content: the stand-in buys and keeps it',o['ai3'][0] is True and o['ai3'][1]=='player' and o['ai3'][2]==o['price'] and o['after']=='player',o)
  K.check('a base whose colony riots still rebels',o['riot']=='neutral',o['riot'])
  K.check("4. another company's riot stops nobody",o['why4']=='',o['why4'])
  K.check('the ledger is exact',o['led']==0,o['led'])
  f=json.loads(await K.Hh("""(()=>{const P=S.pilots.clipid1,w=P.co.w,T=S.econ.treasury,r={},c0=ledger();T.neutral=6e6;delete S.rdqB;const t0=T[w];rdqBack();r.other=T[w]-t0;
    P.decl.name='Harbingers';rdqBack();r.noLoss=T[w]-t0;S.rebLog=[[1,'hu','pf:clipid1','colonies']];const sum=T[w]+T.neutral;rdqBack();r.back=T[w]-t0;r.sum=T[w]+T.neutral-sum;rdqBack();r.twice=T[w]-t0;
    delete S.rdqB;T.neutral=1e6;const t1=T[w];rdqBack();r.part=T[w]-t1;rdqBack();T.neutral=9e6;rdqBack();r.rest=T[w]-t1;return JSON.stringify(r)})()"""))
  K.check('5. the refund: only Harbingers after losing Hushfall, 4,000,000 cr, once, out of the Compact',[f['other'],f['noLoss'],f['back'],f['sum'],f['twice']]==[0,0,4000000,0,4000000],f)
  K.check('a short Compact pays what it can, then the rest',f['part']==750000 and f['rest']==4000000,f)
pkit_run(body)
