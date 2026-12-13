# A colony's tax rate on the galaxy server (Matt, 13 Dec 2026: "You should be able to set a colony tax rate, higher makes them
# less loyal lower can raise loyalty and help prolong losses effects"; src/persist/1517_coltaxrate.js).
#  - a guest sets their colony's rate from Company -> Holdings -> the colony's Status (dropdown + Set tax rate); the server keeps it
#  - the pick in the dropdown holds through rebuilds until the button is pressed
#  - Heavy pays three times what Light does; Light gains loyalty where Heavy loses it; Light softens a shortage's losses
#  - only the owner may set it; a colony that changes hands goes back to Standard; the AI powers set theirs
#  - Holdings' row and Income show the rate; the ledger stays exact
#   python3 tools/tests/persist_coltaxrate.py     (build the persistent copy first; DG_OUT=<folder> keeps screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT')
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def HJ(js):return json.loads(await Hh(js))
  cid=await Hh("""(()=>{runAs('clipid1',()=>{devLedger(()=>{const P=S.player;coDefault(P);P.co.fund=1;P.co.w='co_clipid1';S.econ.treasury[P.co.w]=(S.econ.treasury[P.co.w]||0)+50000})});
    const sid=Object.keys(PLANETS).find(s=>DEF[s]&&!coOf(s)&&pfSolid(s));let c;devLedger(()=>{c=coMake('player',sid,60,2,{food:900,plate:900,med:900})});
    c.pid='clipid1';c._own='player';c.loy=60;c.unrest=.4;c._uSet=.4;S.ledger0=ledger();return c.id})()""")
  chk('a guest colony was made',cid is not None,cid)
  # the guest opens the colony's Status in Holdings, once the server's state has brought the colony
  for _ in range(20):
    if await G("(S.cols||[]).some(c=>c.id===%s)"%cid):break
    await K.wait(1000)
  K.C.on('response',lambda r:print('  404:',r.url) if r.status==404 else None)
  await G("(()=>{const el=$('company');el.hidden=false;uxGo('holdings:C:%s:status');renderCompany();return 1})()"%cid)
  await K.wait(1500)
  has=await G("!!document.querySelector('#company select[data-ctr=\"%s\"]')"%cid)
  chk('the colony\'s Status has a tax rate dropdown',has,await G("JSON.stringify({sec:coSec,sel:coSel,sub:coHSub,cols:S.cols.filter(c=>c.pid==='clipid1').map(c=>[c.id,c.owner]),key:pkeyOf(S.player),t:$('coBody').textContent.slice(0,600)})"))
  if not has:return
  chk('it reads Standard to start',await G("document.querySelector('#company select[data-ctr=\"%s\"]').value"%cid)=='2')
  sel='#company select[data-ctr="%s"]'%cid
  await K.C.focus(sel);await K.C.select_option(sel,'4')
  await K.wait(3500)
  chk('the pick holds through rebuilds until Set is pressed',await G("document.querySelector('%s').value"%sel.replace("'","\\'"))=='4')
  chk('the server has not changed it yet',await Hh("S.cols.find(c=>c.id===%s).trate"%cid)==2)
  if OUT:
    await G("(()=>{for(const e of document.querySelectorAll('#lvlUp,.lvlup,#plvUp,.toast'))e.remove();return 1})()")
    await K.C.screenshot(path=os.path.join(OUT,'holdings_rate.png'))
  await K.C.click('#company button[data-co="cotax"][data-arg="%s"]'%cid)
  await K.wait(3000)
  chk('the server set Heavy',await Hh("S.cols.find(c=>c.id===%s).trate"%cid)==4,await G("coErr"))
  chk('the guest sees the answer',('Heavy' in (await G("coErr")) or 'Heavy' in await G("$('coBody').textContent")),await G("coErr"))
  chk('the guest\'s copy reads Heavy',await G("(S.cols.find(c=>c.id===%s)||{}).trate"%cid)==4)
  if OUT:await K.C.screenshot(path=os.path.join(OUT,'holdings_heavy.png'))
  # only the owner
  r=await Hh("trSet(S.player,%s,0)"%cid)
  chk('another pilot cannot set it',r.startswith('Only its owner'),r)
  # the numbers: two like colonies, Light and Heavy, ticked by hand on the server
  m=await HJ("""(()=>{const mk=i=>{const sid=Object.keys(PLANETS).find(s=>DEF[s]&&!coOf(s)&&pfSolid(s));let c;devLedger(()=>{c=coMake('player',sid,60,2,{food:900,plate:900,med:900})});
      c.pid='clipid1';c._own='player';c.loy=60;c.unrest=.4;c._uSet=.4;trSync(c);c.trate=i;return c};
    const a=mk(0),b=mk(4),s=mk(2);S.ledger0=ledger();for(let k=0;k<360;k++){coTick(a);coTick(b);coTick(s)}
    const o={pa:a.paid||0,pb:b.paid||0,ps:s.paid||0,la:a.loy,lb:b.loy,ls:s.loy};
    devLedger(()=>{for(const c of[a,b])for(const k in c.store)c.store[k]=0});a.loy=b.loy=60;a._uSet=a.unrest=b._uSet=b.unrest=.4;
    for(let k=0;k<120;k++){coTick(a);coTick(b)}o.sa=a.loy;o.sb=b.loy;
    const n0=a.loy;loyAdd(a,-10);o.ba=n0-a.loy;const n1=b.loy;loyAdd(b,-10);o.bb=n1-b.loy;
    o.ids=[a.id,b.id,s.id];return JSON.stringify(o)})()""")
  print('numbers',m,flush=True)
  chk('Heavy pays about three times Light',m['pa']>0 and 2.6<m['pb']/m['pa']<3.4,m)
  chk('Standard sits between',m['pa']<m['ps']<m['pb'],m)
  chk('stocked: Light ends more loyal than Standard, Standard more than Heavy',m['la']>m['ls']>m['lb'],m)
  chk('short of everything: Light loses less loyalty than Heavy',60-m['sa']<60-m['sb'],m)
  chk('a bombardment-sized loss is halved at Light and grows at Heavy',abs(m['ba']-5)<.01 and abs(m['bb']-15)<.01,m)
  # a colony that changes hands goes back to Standard
  r=await Hh("(()=>{const c=S.cols.find(c=>c.id===%s);cqGive(c,'neutral',null);return trSync(c)})()"%m['ids'][1])
  chk('a colony that changes hands goes back to Standard',r==2,r)
  # the AI powers set theirs
  r=await HJ("""(()=>{const L=S.cols.filter(c=>FAC_IDS.includes(c.owner));if(!L.length)return'[]';const c=L[0],l0=c.loy;c.loy=20;trAiTick();const a=c.trate;c.loy=l0;trAiTick();return JSON.stringify([a,c.trate])})()""")
  chk('an AI power sets Light on a colony near breaking',not r or r[0]==0,r)
  # Holdings row and Income
  await K.wait(4000)
  sm=await G("(()=>{uxGo('overview:summary');renderCompany();return $('coBody').textContent})()")
  chk('Holdings row shows the rate','Heavy tax' in sm,sm[:900])
  inc=await G("(()=>{uxGo('overview:income');coPk.economy='col%s';renderCompany();return $('coBody').textContent})()"%cid)
  chk('Income names the colony\'s rate','Tax rate: Heavy' in inc,inc[:900])
  if OUT:await K.C.screenshot(path=os.path.join(OUT,'income_rate.png'))
  await K.ledger('after tax rates')
pkit_run(body)
