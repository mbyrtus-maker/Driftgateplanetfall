# A guest through the real galaxy server (pkit.py): a colony's troops go out and come back, and its supply route is set, from the
# Company screen in flight, from a station's dock and landed at the colony (Matt, 22 Dec 2026: "There's a deploy troops to the
# streets, but no withdraw troops from the streets"; src/persist/2018_colorders.js). Real button clicks on the guest's screen.
#   python3 tools/tests/persist_colorders.py     (build the persistent copy first; DG_OUT=<folder> keeps screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT')
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def GJ(js):return json.loads(await G(js))
  async def shot(n):
    if OUT:await K.C.screenshot(path=os.path.join(OUT,n))
  r=json.loads(await Hh("""(()=>{const P=S.pilots.clipid1,L=Object.keys(PLANETS).filter(s=>DEF[s]&&!coOf(s)&&pfSolid(s)),sid=L.includes(P.sector)?P.sector:L[0];let c,d;
    devLedger(()=>{c=coMake('player',sid,40,2,{food:900,plate:900,med:900,fcell:900,trp:12});d=coMake('player',L.find(s=>s!==sid),40,2,{food:900,plate:900,med:900,fcell:900,trp:12})});
    c.pid='clipid1';c._own='player';c.loy=15;c._uSet=c.unrest=.85;d.pid='someoneelse';d._own='player';
    P.vaults=P.vaults||{};P.vaults.hp=P.vaults.hp||{};return JSON.stringify({id:c.id,other:d.id,sid,sec:P.sector})})()"""))
  cid=r['id'];print(r,flush=True)
  async def until(fn,want,n=24):
    for _ in range(n):
      v=await fn()
      if v==want:return v
      await K.wait(500)
    return v
  quell=lambda:Hh("coById(%d).quell||0"%cid)
  BT="(()=>{const o={};for(const b of $('%s').querySelectorAll('button'))if(/troops (to|from) the streets/.test(b.textContent))o[b.textContent.split(' ')[0]]=b.disabled?0:1;return JSON.stringify(o)})()"
  async def click(root,txt):
    return await G("(()=>{const b=[...$('%s').querySelectorAll('button')].find(b=>b.textContent.includes('%s'));if(!b||b.disabled)return 0;b.click();return 1})()"%(root,txt))
  async def both(root,where):
    v=await until(lambda:GJ(BT%root),{'Deploy':1,'Withdraw':0})
    chk(where+': Deploy can be clicked, Withdraw is there but greyed out',v=={'Deploy':1,'Withdraw':0},v)
    await click(root,'Deploy troops');q=await until(quell,1);chk(where+': Deploy puts them out on the server',q==1,q)
    v=await until(lambda:GJ(BT%root),{'Deploy':0,'Withdraw':1});chk(where+': the screen now offers Withdraw',v=={'Deploy':0,'Withdraw':1},v)
    await shot('out_%s.png'%root)
    await click(root,'Withdraw troops');q=await until(quell,0);chk(where+': Withdraw brings them back on the server',q==0,q)
    v=await until(lambda:GJ(BT%root),{'Deploy':1,'Withdraw':0});chk(where+': the screen offers Deploy again',v=={'Deploy':1,'Withdraw':0},v)
  await until(lambda:G("!!coById(%d)"%cid),True)
  COMP="(()=>{const el=$('company');el.hidden=false;coTab='holdings';coSec='holdings';coSel='C:%d';coHSub='status';renderCompany();return 1})()"%cid
  await G(COMP);await both('company','Company screen, docked at a station')
  chk('the Company screen says what came of it','back in their bay' in str(await G('coErr')),await G('coErr'))
  await click('company','Keep 6 h');src=await G("(()=>{const b=$('company').querySelector('[data-arg^=\"%d|src:\"]');if(!b)return 0;b.click();return b.dataset.arg})()"%cid)
  rt=await until(lambda:Hh("coById(%d).route?1:0"%cid),1);chk('the supply route is set from the Company screen too',bool(src) and rt==1,[src,rt])
  await until(lambda:click('company','Stop route'),1);rt=await until(lambda:Hh("coById(%d).route?1:0"%cid),0);chk('and stopped',rt==0,rt)
  await G("(()=>{$('company').hidden=true;undock();return 1})()");await K.wait(4000)
  await G(COMP);await both('company','Company screen, in flight')
  e=await Hh("runAs('clipid1',()=>{const w=S.player.colId;dockErr='';dockAction('colo','%d|quell:on');return dockErr+'|'+(S.player.colId===w)+'|'+(coById(%d).quell||0)})"%(r['other'],r['other']))
  chk("another pilot's colony is refused, with a reason","isn't yours" in e and e.endswith('|true|0'),e)
  # a company Officer running the company sends it as the owner
  chk('Officers may send it',await Hh("CMO_ACTS.has('colo')&&CO_REMOTE.has('colo')"))
  # landed at the colony
  await G("(()=>{$('company').hidden=true;return 1})()")
  await Hh("(()=>{const P=S.pilots.clipid1;P.docked='col';P.colId=%d;return 1})()"%cid)
  await G("(()=>{S.player.docked='col';S.player.colId=%d;openDock('home');return 1})()"%cid);await K.wait(2500)
  print('dock',await G("JSON.stringify([dockTab,$('dock').hidden,S.player.docked,S.player.sector,$('dBody').textContent.slice(0,200)])"),flush=True)
  await both('dBody','landed at the colony')
  h=await G("$('dBody').innerText")
  chk('its card has the needs, the tax rate and the hotel, and no "host\'s game"',all(x in h for x in('Supply route','Tax rate','Hotel')) and "host's game" not in h,h[:300])
  # a power's colony: sell it what it needs, from the same card
  u=json.loads(await Hh("""(()=>{const P=S.pilots.clipid1,c=S.cols.find(c=>FAC_IDS.includes(c.owner)),k=coNeeds(c)[0];devLedger(()=>{inv.take(c.store,k,c.store[k]||0);P.cargo=P.cargo||{};inv.add(P.cargo,k,5);S.econ.treasury[c.owner]+=50000});P.colId=c.id;return JSON.stringify({id:c.id,k,n:P.cargo[k],cr:P.credits})})()"""))
  await G("(()=>{S.player.colId=%d;openDock('home');return 1})()"%u['id'])
  ok=await until(lambda:G("(()=>{const b=$('dBody').querySelector('[data-arg=\"sell:%s\"]');if(!b||b.disabled)return 0;b.click();return 1})()"%u['k']),1)
  n=await until(lambda:Hh("S.pilots.clipid1.cargo.%s||0"%u['k']),0)
  chk("a power's colony buys its needs from a landed pilot",ok==1 and n==0 and await Hh("S.pilots.clipid1.credits")>u['cr'],[u,ok,n])
  chk("and shows no troop orders there",(await GJ(BT%'dBody'))=={},'')
  await K.ledger('after the orders')
pkit_run(body,gport='hp')
