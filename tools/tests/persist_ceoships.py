# The makers' CEOs in a Heavy Fighter, a gunboat or a corvette, on the galaxy server (Matt, 23 Dec 2026; src/persist/2054_ceoships.js).
# Every CEO has one of the three; the trip to a freeport flies it, armed from the store it leaves; a pilot sees the right hull and the
# CEO's name; an AI gunboat opens battle formation at a hostile, fires every weapon it has, closes again and runs when hurt; the
# Huckster is a Medium Hauler until it opens; the artifact errand flies it too; the ledger stays exact, a lost trip included.
#   DG_PERSIST=1 python3 tools/tests/persist_ceoships.py      (GB=gbcaltrop,other runs a part)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
ONLY=os.environ.get('GB','')
GB={'halcyon':'gbcaltrop','varkesh':'gbwindlass','ostrova':'gblariat'}
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  J=lambda s:json.loads(s)
  async def until(f,js,want,secs=20):
    v=None
    for i in range(int(secs*4)):
      v=await f(js)
      if want(v):return v
      await K.wait(250)
    return v
  await K.undock();await K.wait(1500)
  sid=await G("S.player.sector")
  await Hh("(()=>{setInterval(()=>{const e=MP.rp.clipid1;if(e){e.hull=e.st.hull;e.shield=e.st.sCap}},50);return 1})()")
  # ---- the choice
  r=J(await Hh("JSON.stringify(Object.keys(MAKERS).map(m=>[m,MAKERS[m].home,ceOf(m).ceo,ceoRide(m)]))"))
  chk('every CEO has a Heavy Fighter, a gunboat or a corvette',len(r)==12 and all(x[3] and x[3]['cls'] in('heavy','corvette',GB.get(x[1],'gbhuckster')) for x in r),r)
  r=J(await Hh("""(()=>{const c=ceOf('tcy'),was=[c.ceo,c.ceoT],o={};for(const t of CE.ceos){o[t]={};for(let i=0;i<400;i++){c.ceo=t;c.ceoT=i+.5;const k=ceoRide('tcy').cls;o[t][k]=(o[t][k]||0)+1}}[c.ceo,c.ceoT]=was;return JSON.stringify(o)})()"""))
  chk('every trait can choose each of the three',all(len(v)==3 for v in r.values()),r)
  chk('the same CEO keeps the same ship',await Hh("ceoRide('hf').cls===(delete ceOf('hf').rideK,ceoRide('hf').cls)"))
  # ---- in flight: each gunboat, launched as the game does and brought into the pilot's system
  await Hh("""(()=>{window.__ev=[];const L=launchMissile;launchMissile=function(e,T,g,k){if(e&&e.ceoT0)__ev.push(k||'missile');return L.apply(this,arguments)};const Q=launchSwarm;launchSwarm=function(e){if(e&&e.ceoT0)__ev.push('swarm');return Q.apply(this,arguments)};
    const S0=gbShell;gbShell=function(e){if(e.ceoT0)__ev.push('cannon');return S0.apply(this,arguments)};
    window.__dm={};const D=damageShip;damageShip=function(t,d,side,at,k){const s=at&&at.src;if(t&&t.ceoF&&s&&s.ceoT0){__dm[k]=(__dm[k]||0)+d}return D.apply(this,arguments)};
    window.__why='';const DS=despawn;despawn=function(e){if(e.ceoT0)__why+=' despawn '+new Error().stack.split('\\n').slice(2,5).join('|');return DS.apply(this,arguments)};const KS=killShip;killShip=function(e,src,at){if(e.ceoT0)__why+=' killed by '+src+' '+(at&&at.kind||'')+(at&&at.src&&at.src.cls||'');return KS.apply(this,arguments)};window.__go=(m,cls)=>{for(const t of S.traders.filter(t=>t.ceo)){haulLost(t,t.sector,'brood');S.traders=S.traders.filter(x=>x!==t)}const c=ceOf(m);ceoRide(m);c.ride={cls};
      for(const k of['missile','swarm','torpedo'])devLedger(()=>inv.add(mkStock(mkAtHome(m)),k,10));const h=mkAtHome(m).owner;if(FAC_IDS.includes(h))devLedger(()=>{for(const k in HULL_COST[cls])inv.add(S.econ.stock[h],k,60)});
      const t=ceoLaunch(m);if(!t)return null;const w=WORLDS['%s'];
      if(!t.live){t.sector='%s';t.path=['%s',NEIGH['%s'][0]];t.leg=0;inW(w,()=>spawnTrader(t,false))}
      const e=w.ents.find(x=>x.tradeT===t),p=MP.rp.clipid1;e.ceoT0=1;e.x=p.x+500;e.y=p.y+900;e.z=p.z;__ev=[];__dm={};window.__e=e;window.__t=t;return JSON.stringify({cls:e.cls,load:e.load,hull:(S.trHull[t.id]||{}).cls||null,side:e.side,id:e.id})};
    window.__foe=()=>inW(WORLDS['%s'],()=>{const e=__e,n=makeNPC('raider','brood','mite',1,{},null);n.ceoF=1;n.x=e.x+700;n.y=e.y+200;n.z=e.z;n.st=Object.assign({},n.st,{maxSpd:0,thrust:0,dmg:0,hull:90000,sCap:300});n.hull=90000;n.shield=300;clearInterval(window.__si);window.__si=setInterval(()=>{n.shield=Date.now()%%8000<4000?300:0},100);W.ents.push(n);window.__n=n;return n.id});return 1})()"""%((sid,)*5))
  led=lambda:Hh("(()=>{const a=ledger(),b=S.ledger0,o=[];for(const k in a.tot)if(Math.abs(a.tot[k]-b.tot[k])>.01)o.push(k+(a.tot[k]-b.tot[k]));if(Math.abs(a.credits-b.credits)>1)o.push('cr'+(a.credits-b.credits));return o.join()||'exact'})()")
  for m,cls in[('tcy','gbcaltrop'),('hf','gbwindlass'),('sw','gblariat'),('cr','gbhuckster')]:
    if ONLY and cls not in ONLY:continue
    D=J(await Hh("JSON.stringify(gbSpec('%s'))"%cls));r=await Hh("__go('%s','%s')"%(m,cls));r=J(r) if r else {};i=r.get('id')
    chk(cls+' launches armed from the store',r.get('cls')==cls and r['load'].get('missile')==D['msl'] and r['load'].get('swarm')==D['pods'] and r['load'].get('torpedo')==D['torp'],r)
    if m!='cr':chk(cls+' is the hull its power put in service',r.get('hull')==cls,r)
    pup="(()=>{const e=W.pup&&W.pup['%s'];return JSON.stringify(e?{c:e.cls,o:!!e.gbo,k:e.gbk||0,l:shipLabel(e)}:null)})()"%i
    v=J(await until(G,pup,lambda v:v!='null'));want='freighter' if m=='cr' else cls
    chk(cls+' on the pilot\'s screen, closed, with the CEO\'s name',v and v['c']==want and not v['o'] and ' CEO ' in v['l'],v)
    await Hh("__foe()");v=J(await until(G,pup,lambda v:'"o":true' in v,15));chk(cls+' opens at a hostile, seen by the pilot',v and v['c']==cls and v['o'],[v,await Hh('__why+" "+JSON.stringify([__e.role,!!__e.gj,__e.ai.arrived,__e.ai.tgt&&__e.ai.tgt.cls,__e.gbo,__e.gbk,__e.alive,Math.round(d3(__e,__n)),__e.ai.dest.type])')])
    need={'missile','swarm'}|({'cannon'} if D['cannon'] else set())
    ev=J(await until(Hh,"JSON.stringify([[...new Set(__ev)],Object.keys(__dm).filter(k=>__dm[k]>0),__n.alive,__e.alive])",lambda v:need<=set(J(v)[0]) and {'kinetic','laser'}<=set(J(v)[1]),70))
    chk(cls+' fires its launchers',need<=set(ev[0]),ev);chk(cls+' hits with machine guns and lasers',{'kinetic','laser'}<=set(ev[1]),[ev,await Hh("JSON.stringify(__dm)")])
    await Hh("(()=>{inW(WORLDS['%s'],()=>{W.ents=W.ents.filter(x=>!x.ceoF)});return 1})()"%sid)
    v=J(await until(G,pup,lambda v:'"o":false' in v and '"k":0,' in v,20));chk(cls+' closes when it is over',v and not v['o'] and v['c'] in(want,),v)
    if m=='hf':
      await Hh("(()=>{__foe();__e.hull=__e.st.hull*.3;return 1})()");await K.wait(4000);chk('hurt, it runs and stays closed',await Hh("!__e.gbo&&!__e.ai.tgt"))
      await Hh("(()=>{inW(WORLDS['%s'],()=>{W.ents=W.ents.filter(x=>!x.ceoF)});return 1})()"%sid)
    await Hh("(()=>{inW(WORLDS['%s'],()=>{returnHome(__e);despawn(__e)});__t.live=false;return 1})()"%sid)
    if m=='tcy':r=await Hh("(()=>{traderArrive(__t);S.traders=S.traders.filter(x=>x!==__t);spTrCheck();return spTrPool('halcyon').gbcaltrop||0})()");chk('home again, its hull waits in the merchant fleet',r==1,r)
    else:await Hh("(()=>{haulLost(__t,'%s','brood');S.traders=S.traders.filter(x=>x!==__t);spTrCheck();return 1})()"%sid)
    x=await led();chk('ledger after '+cls,x=='exact',x)
  if ONLY and 'other' not in ONLY:return
  # ---- the other two
  for cls in('heavy','corvette'):
    r=J(await Hh("(()=>{const r=__go('cr','heavy');if('%s'==='heavy')return r;inW(WORLDS['%s'],()=>{returnHome(__e);despawn(__e)});haulLost(__t,'%s','brood');S.traders=S.traders.filter(x=>x!==__t);const c=ceOf('wf');ceoRide('wf');c.ride={cls:'corvette',fit:['cargo','tender','weapons']};for(const t of S.traders.filter(t=>t.ceo))S.traders=S.traders.filter(x=>x!==t);const t=ceoLaunch('wf'),e=WORLDS['%s'].ents.find(x=>x.tradeT===t);window.__e=e;window.__t=t;e.ceoT0=1;return JSON.stringify({cls:e.cls,cvm:e.cvm,t:t.cls,id:e.id})})()"%(cls,sid,sid,sid)))
    chk('a CEO in a '+cls,r['cls']==cls and(cls=='heavy' or r['cvm']==['cargo','tender','weapons']),r)
    if cls=='heavy':await Hh("__foe()");v=await until(Hh,"(__dm.kinetic||0)+(__dm.laser||0)",lambda v:v>0,30);chk('the Heavy Fighter fights back',v>0,v);await Hh("(()=>{inW(WORLDS['%s'],()=>{W.ents=W.ents.filter(x=>!x.ceoF);returnHome(__e);despawn(__e)});return 1})()"%sid)
  # ---- shot down: a new CEO, who chooses again, and what it carried lies there
  r=J(await Hh("(()=>{const r=JSON.parse(__go('cr','gbhuckster')),c=ceOf('cr'),t0=c.ceoT;inW(WORLDS['%s'],()=>killShip(__e,'brood',null));spTrCheck();return JSON.stringify({load:r.load,ns:c.ceoT>t0,key:!!c.rideK&&ceoRide('cr').cls,left:S.traders.some(t=>t===__t),crate:S.sectors['%s'].crates.slice(-1)[0]})})()"%(sid,sid)))
  chk('shot down: the board names a new CEO with a ship of their own choice',r['ns'] and r['key'] and not r['left'] and r['crate'],r);x=await led();chk('ledger after the loss',x=='exact',x)
  # ---- the errand for an artifact
  r=J(await Hh("""(()=>{const k=Object.keys(alS()).find(k=>k.startsWith('ceo:mg'))||'ceo:mg',R=alRec(k);const c=ceOf('mg');ceoRide('mg');c.ride={cls:'gbwindlass'};R.ship=R.ship||{sid:'%s',home:'vk',alive:true,move:0};R.ship.live=0;devLedger(()=>{for(const i of['missile','swarm','torpedo','plate','coil'])inv.add(S.econ.stock.varkesh,i,40)});alCeoSpawn(k,WORLDS['%s']);const e=alCeoEnt(k);window.__y=e;return JSON.stringify(e?{cls:e.cls,load:e.load,n:e.grp.members.length,hull:e.hull,name:e.pname}:null)})()"""%(sid,sid)))
  chk('the artifact errand flies the gunboat, armed, with its escort',r and r['cls']=='gbwindlass' and r['load'].get('torpedo')==4 and r['n']>=2 and r['hull']>1000,r)
  x=await led();chk('ledger after the errand',x=='exact',x);await K.wait(3000);chk('no server script error',await Hh("CEOS_ERR+GBF.err")==0)
pkit_run(body)
