# The overseer manages your shares, if you choose, through the real galaxy server (pkit.py; Matt, 21 Dec 2026: "I'd like my AI to
# be able to handle my Shares as well if I choose."; src/persist/1961_ovshares.js):
#  - a guest with a company and a Depot sets "The company's and mine" on Company → Shares; the server keeps it
#  - while the guest is online (the overseer off duty) it buys a rising maker's shares for the pilot and the company, within the cap
#  - at most 10 of one maker; it keeps the reserve; credits stay exact
#  - it sells a struggling maker's shares at once, and the trades show in the Shares screen's log
#  - a new appointment keeps the setting; "Leave them to me" stops it
#   python3 tools/tests/persist_ovshares.py     (build the persistent copy first: python3 tools/build.py --persist)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
HP="S.pilots.clipid1"
OPEN="(()=>{const el=$('company');el.hidden=false;coClick('sec','products');return 1})()"
LEDC="Math.round(ledger().credits)"
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def HJ(js):return json.loads(await Hh(js))
  if await Hh("%s.docked"%HP)!='station':await K.dock()
  r=await HJ("""(()=>{const P=%s;declTick=function(){};let sid;runAs('clipid1',()=>{coDefault(P);devLedger(()=>{P.co.fund=1;S.econ.treasury[P.co.w]=400000;P.credits+=400000});
      sid=SECTOR_DEFS.map(d=>d.id).filter(id=>depCan(id)&&!OUT_BY_SECTOR[id]&&!DEF[id].home)[0];const fort={};devLedger(()=>inv.addAll(fort,DEP.cost));depMake(P,sid,stationSite(sid),fort,{});ovOf(P)});
    ceHour();S.ledger0=ledger();return JSON.stringify({sid,can:ovCan(P),f:coFunded(P),ovs:P.ovs})})()"""%HP)
  print('setup',r,flush=True)
  chk('the guest has a company with a base and an overseer',r['can'] and r['f'] and r['ovs'],r)
  await K.wait(5000)
  await G(OPEN);await K.wait(1500)
  g=await G("$('coBody').innerText")
  chk('Company → Shares offers the overseer setting','manage shares' in g.lower() and bool(await G("!!$('ovshM')&&!!$('ovshC')")),g[:400])
  await G("(()=>{$('ovshM').value='both';$('ovshC').value='25';document.querySelector('#company [data-co=ovshset]').click();return 1})()");await K.wait(2500)
  s=await HJ("JSON.stringify(%s.ovs)"%HP)
  chk('the server keeps "the company\'s and mine" at 25%',s.get('shm')=='both' and s.get('shcap')==25,s)
  chk('the guest sees the answer','manages' in await G("coErr"),await G("coErr"))
  # a maker rises 100% in six hours and pays dividends; the overseer's turn (the pilot online, the overseer off duty)
  r=await HJ("""(()=>{const P=%s,w=coWal(P);const L=Object.keys(MAKERS).filter(x=>ceAlive(x)&&ceOf(x).px>0);const m=L[0];window._m=m;
    for(const x of L){const c=ceOf(x);c.pxH=[100,100,100,100,100,100,100,100];c.lastDiv=0}
    const c=ceOf(m);c.pxH=[100,100,100,100,100,100,100,200];c.lastDiv=50;c.str=0;c.floorH=0;
    const c0=P.credits,t0=S.econ.treasury[w],L0=%s;P.ovsh={};runAs('clipid1',()=>ovshTurn(P));
    return JSON.stringify({m,on:!!P.ov,me:shMine(m,'clipid1'),co:shCo(m,w),paidMe:c0-P.credits,paidCo:t0-S.econ.treasury[w],same:%s===L0,px:shBuyPx(m)})})()"""%(HP,LEDC,LEDC))
  chk('the overseer is off duty (the pilot online)',not r['on'],r)
  chk('it buys the rising maker for the pilot and for the company',r['me']>0 and r['co']>0 and r['paidMe']==r['me']*r['px'] and r['paidCo']==r['co']*r['px'],r)
  chk('it keeps the credits exact',r['same'],r)
  # more turns: never more than 10 of one maker in a purse, never past the cap
  r=await HJ("""(()=>{const P=%s,w=coWal(P),m=_m;for(let i=0;i<6;i++){P.ovsh.buyT=0;P.ovsh.chkT=0;runAs('clipid1',()=>ovshTurn(P))}
    const U=ovshPurses(P);return JSON.stringify({me:shMine(m,'clipid1'),co:shCo(m,w),fr:U.map(u=>ovshWorth(u)/(u.cash()+ovshWorth(u)))})})()"""%HP)
  chk('at most 10 of one maker in each purse',r['me']<=10 and r['co']<=10 and r['me']>0,r)
  chk('shares stay within 25% of each purse',all(f<=.26 for f in r['fr']),r)
  # a tiny cap stops buying; reserve kept
  r=await HJ("""(()=>{const P=%s,m2=Object.keys(MAKERS).find(x=>x!==_m&&ceAlive(x)&&ceOf(x).px>0);const c=ceOf(m2);c.pxH=[100,100,100,100,100,100,100,300];c.lastDiv=80;c.str=0;c.floorH=0;
    const c0=P.credits;P.credits=Math.round(shBuyPx(m2)*0.5);P.ovsh.buyT=0;P.ovsh.chkT=0;runAs('clipid1',()=>ovshTurn(P));const got=shMine(m2,'clipid1');P.credits=c0;return JSON.stringify({got})})()"""%HP)
  chk('with no spare cash it buys nothing for the pilot',r['got']==0,r)
  # the maker struggles: sold at once (the minute check), for both purses
  r=await HJ("""(()=>{const P=%s,w=coWal(P),m=_m;ceOf(m).str=1;P.ovsh.chkT=0;P.ovsh.buyT=S.T+9999;const L0=%s;runAs('clipid1',()=>ovshTurn(P));
    return JSON.stringify({me:shMine(m,'clipid1'),co:shCo(m,w),same:%s===L0,log:(P.ovsh.log||[]).map(x=>x.msg)})})()"""%(HP,LEDC,LEDC))
  chk('it sells a struggling maker\'s shares at once, for both',r['me']==0 and r['co']==0 and r['same'],r)
  chk('the trades are logged',any('struggling' in x for x in r['log']) and any('Bought' in x for x in r['log']),r['log'])
  await K.wait(4000);await G(OPEN);await K.wait(1500)
  g=await G("$('coBody').innerText")
  chk('the guest\'s Shares screen shows the overseer\'s trades','struggling' in g,g[:700])
  # a new appointment keeps the setting
  await G("(()=>{netSend({t:'act',act:'ovset',arg:'Ada|Cautious|0.25|off'});return 1})()");await K.wait(2500)
  s=await HJ("JSON.stringify(%s.ovs)"%HP)
  chk('a new appointment keeps the share setting',s.get('trait')=='Cautious' and s.get('shm')=='both',s)
  # Leave them to me: no more trades
  await G(OPEN);await K.wait(1000)
  await G("(()=>{$('ovshM').value='';document.querySelector('#company [data-co=ovshset]').click();return 1})()");await K.wait(2500)
  r=await HJ("""(()=>{const P=%s,m=_m;ceOf(m).str=0;const n0=shMine(m,'clipid1');P.ovsh.buyT=0;P.ovsh.chkT=0;runAs('clipid1',()=>ovshTurn(P));return JSON.stringify({shm:P.ovs.shm,n0,n:shMine(m,'clipid1')})})()"""%HP)
  chk('"Leave them to me" stops it',r['shm']=='' and r['n']==r['n0'],r)
  await G("(()=>{$('company').hidden=true;return 1})()")
pkit_run(body)
