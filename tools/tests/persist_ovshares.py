# The overseer invests a fund you give it, in your own shares only, through the real galaxy server (pkit.py; Matt, 21 and 23 Dec
# 2026; src/persist/1961_ovshares.js):
#  - shares a company held move to its owner once, at no cost; buying for a company is refused
#  - a guest with a company and a Depot sets a fund on Company → Shares; the server keeps it
#  - the overseer (off duty, the pilot online) buys a rising maker for the pilot from the fund; the fund goes down by what it paid
#  - at most 10 of one maker; never more than the fund
#  - it sells a struggling maker at once, only the shares it bought (hand-bought ones stay), the takings back into the fund
#  - the trades show on the guest's Shares screen; Stop ends it; credits stay exact
#   python3 tools/tests/persist_ovshares.py     (build the persistent copy first: python3 tools/build.py --persist)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
HP="S.pilots.clipid1"
OPEN="(()=>{const el=$('company');el.hidden=false;coClick('sec','products');return 1})()"
BODY="(()=>{const b=$('coBody');return b?b.innerText:'(no coBody) '+$('company').innerText.slice(0,300)})()"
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
  r=await HJ("""(()=>{const P=%s,w=coWal(P);const m=Object.keys(MAKERS).find(x=>ceAlive(x)&&ceOf(x).px>0);const s=shOf(m);const iss=shIssuers(m)[0];s.w[iss]-=4;s.w[w]=4;
    const c0=P.credits,t0=S.econ.treasury[w],L0=%s;S.ovshMig=0;ovshMigrate();
    return JSON.stringify({m,co:shCo(m,w),me:shMine(m,'clipid1'),dc:P.credits-c0,dt:S.econ.treasury[w]-t0,same:%s===L0,buy:shBuy({w},m,1)})})()"""%(HP,LEDC,LEDC))
  chk('a company\'s shares move to its owner at no cost',r['co']==0 and r['me']==4 and r['dc']==0 and r['dt']==0 and r['same'],r)
  chk('buying for a company is refused','don\'t hold shares' in r['buy'],r['buy'])
  hand=r['m']
  await K.wait(4000)
  await G(OPEN);await K.wait(1500)
  g=await G(BODY)
  chk('Company → Shares offers the fund','fund' in g.lower() and bool(await G("!!$('ovshF')")),g[:500])
  await G("(()=>{$('ovshF').value='20000';document.querySelector('#company [data-co=ovshset][data-arg=set]').click();return 1})()");await K.wait(2500)
  s=await HJ("JSON.stringify(%s.ovsh)"%HP)
  chk('the server keeps a fund of 20,000 cr',s.get('fund')==20000 and s.get('on')==1,s)
  chk('the guest sees the answer','20,000' in await G("coErr"),await G("coErr"))
  r=await HJ("""(()=>{const P=%s,w=coWal(P);const L=Object.keys(MAKERS).filter(x=>ceAlive(x)&&ceOf(x).px>0);for(const x of L){const c=ceOf(x);c.pxH=[100,100,100,100,100,100,100,100];c.lastDiv=0}
    const m=L.find(x=>x!=='%s');window._m=m;const c=ceOf(m);c.pxH=[100,100,100,100,100,100,100,200];c.lastDiv=50;c.str=0;c.floorH=0;
    const c0=P.credits,f0=P.ovsh.fund,t0=S.econ.treasury[w],L0=%s;P.ovsh.chkT=0;P.ovsh.buyT=0;runAs('clipid1',()=>ovshTurn(P));
    return JSON.stringify({m,on:!!P.ov,me:shMine(m,'clipid1'),own:P.ovsh.own,paid:c0-P.credits,df:f0-P.ovsh.fund,dt:t0-S.econ.treasury[w],co:shCo(m,w),same:%s===L0,px:shBuyPx(m)})})()"""%(HP,hand,LEDC,LEDC))
  chk('the overseer is off duty (the pilot online)',not r['on'],r)
  chk('it buys the rising maker for the pilot from the fund',r['me']>0 and (r['own'] or {}).get(r['m'])==r['me'] and r['paid']==r['me']*r['px'] and r['df']==r['paid'],r)
  chk('the company treasury is untouched and holds no shares',r['dt']==0 and r['co']==0,r)
  chk('it keeps the credits exact',r['same'],r)
  r=await HJ("""(()=>{const P=%s,m=_m;let spent=0;for(let i=0;i<8;i++){const c0=P.credits;P.ovsh.buyT=0;P.ovsh.chkT=0;runAs('clipid1',()=>ovshTurn(P));spent+=c0-P.credits}
    return JSON.stringify({me:shMine(m,'clipid1'),fund:P.ovsh.fund,spent})})()"""%HP)
  chk('at most 10 of one maker',r['me']<=10 and r['me']>0,r)
  chk('never more than the fund',r['fund']>=0,r)
  r=await HJ("""(()=>{const P=%s,m=_m;ceOf(m).str=1;ceOf('%s').str=1;const f0=P.ovsh.fund,c0=P.credits,L0=%s;P.ovsh.chkT=0;P.ovsh.buyT=S.T+9999;runAs('clipid1',()=>ovshTurn(P));
    return JSON.stringify({me:shMine(m,'clipid1'),hand:shMine('%s','clipid1'),got:P.credits-c0,df:P.ovsh.fund-f0,same:%s===L0,log:(P.ovsh.log||[]).map(x=>x.msg)})})()"""%(HP,hand,LEDC,hand,LEDC))
  chk('it sells a struggling maker it bought, the takings back into the fund',r['me']==0 and r['got']>0 and r['df']==r['got'] and r['same'],r)
  chk('shares you bought yourself are left alone',r['hand']==4,r)
  chk('the trades are logged',any('struggling' in x for x in r['log']) and any('Bought' in x for x in r['log']),r['log'])
  await K.wait(4000);await G(OPEN);await K.wait(1500)
  g=await G(BODY)
  chk('the guest\'s Shares screen shows the fund and the trades','left in the fund' in g and 'struggling' in g,g[:900])
  # a small fund (a third of it less than one share) still buys one share; with nothing to buy the screen says why
  r=await HJ("""(()=>{const P=%s;const m=Object.keys(MAKERS).find(x=>ceAlive(x)&&ceOf(x).px>0&&x!==_m&&x!=='%s');window._m3=m;const c=ceOf(m);c.pxH=[100,100,100,100,100,100,100,300];c.lastDiv=80;c.str=0;c.floorH=0;
    const px=shBuyPx(m);P.ovsh.fund=Math.round(px*1.5);P.ovsh.chkT=0;P.ovsh.buyT=0;runAs('clipid1',()=>ovshTurn(P));const n=shMine(m,'clipid1');
    for(const x in MAKERS){const d=ceOf(x);if(d){d.lastDiv=0}}P.ovsh.fund=50000;P.ovsh.chkT=0;P.ovsh.buyT=0;runAs('clipid1',()=>ovshTurn(P));return JSON.stringify({n,why:P.ovsh.why})})()"""%(HP,hand))
  chk('a small fund still buys one share',r['n']==1,r)
  chk('with nothing to buy it says why','No maker qualifies' in (r['why'] or ''),r)
  await K.wait(4000);await G(OPEN);await K.wait(1500)
  g=await G(BODY)
  chk('the guest\'s screen shows why and when it looks next','No maker qualifies' in g and 'Next look at the makers' in g,g[:900])
  await G("(()=>{const b=document.querySelector('#company [data-co=ovshset][data-arg=stop]');if(b)b.click();return 1})()");await K.wait(2500)
  r=await HJ("""(()=>{const P=%s;const m=Object.keys(MAKERS).find(x=>ceAlive(x)&&ceOf(x).px>0&&x!==_m&&x!=='%s');const c=ceOf(m);c.pxH=[100,100,100,100,100,100,100,300];c.lastDiv=80;c.str=0;c.floorH=0;
    const n0=shMine(m,'clipid1');P.ovsh.chkT=0;P.ovsh.buyT=0;runAs('clipid1',()=>ovshTurn(P));return JSON.stringify({on:P.ovsh.on,fund:P.ovsh.fund,n0,n:shMine(m,'clipid1')})})()"""%(HP,hand))
  chk('Stop ends it',not r['on'] and r['fund']==0 and r['n']==r['n0'],r)
  await G("(()=>{$('company').hidden=true;return 1})()")
pkit_run(body)
