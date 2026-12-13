# Company -> Holdings filter on the galaxy server (Matt, 13 Dec 2026: "In holdings give me a filter - all (default) stations,
# Depots, colonies"; src/persist/1526_holdfilt.js).
#  - a guest with a Station, a Depot and a colony sees chips All · Stations · Depots · Colonies with counts, All picked
#  - each chip shows only its kind of base, and the picked base follows the filter
#  - the pick holds through the screen's rebuilds and server updates; nothing goes to the server; the ledger stays exact
#   python3 tools/tests/persist_holdfilt.py     (build the persistent copy first; DG_OUT=<folder> keeps screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OUT=os.environ.get('DG_OUT')
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def HJ(js):return json.loads(await Hh(js))
  await K.C.set_viewport_size({'width':1400,'height':900})
  r=await HJ("""(()=>{const P=S.pilots.clipid1,L=Object.keys(DEF).filter(s=>!S.stations[s]&&DEF[s].kind!=='brood'&&!(S.sectors[s]&&S.sectors[s].brood)&&depCan(s)).slice(0,2);
    const out={sids:L};devLedger(()=>{runAs('clipid1',()=>{const a=depMake(P,L[0],stationSite(L[0]),{},{});const b=depMake(P,L[1],stationSite(L[1]),{},{});a.pst=1;a.bld=[];out.st=a.sid;out.dp=b.sid})});
    const sid=Object.keys(PLANETS).find(s=>DEF[s]&&!coOf(s)&&pfSolid(s));let c;devLedger(()=>{c=coMake('player',sid,60,2,{food:900,plate:900,med:900})});
    c.pid='clipid1';c._own='player';out.cid=c.id;S.ledger0=ledger();return JSON.stringify(out)})()""")
  chk('the guest owns a Station, a Depot and a colony',r.get('st') and r.get('dp') and r.get('cid') is not None,r)
  for _ in range(20):
    if await G("(S.cols||[]).some(c=>c.id===%s)&&myDepots(S.player).length>=2"%r['cid']):break
    await K.wait(1000)
  await G("(()=>{const el=$('company');el.hidden=false;uxGo('holdings');renderCompany();return 1})()")
  await K.wait(1500)
  async def view():
    return json.loads(await G("JSON.stringify({chips:[...document.querySelectorAll('#coBody .hfchips .cov')].map(b=>[b.textContent,b.classList.contains('on')]),rows:[...document.querySelectorAll('#coBody .corow[data-co=\"cosel\"]')].map(b=>b.dataset.arg),sel:coSel,body:$('coBody').textContent.slice(0,300)})"))
  v=await view()
  chk('four chips, All picked by default',[c[0].split(' ·')[0] for c in v['chips']]==['All','Stations','Depots','Colonies'] and v['chips'][0][1],v)
  chk('All lists the Station, the Depot and the colony',{'D:'+r['st'],'D:'+r['dp'],'C:%s'%r['cid']}<=set(v['rows']),v)
  chk('counts on the chips',v['chips'][1][0].endswith('· 1') and v['chips'][2][0].endswith('· 1') and v['chips'][3][0].endswith('· 1'),v['chips'])
  if OUT:await K.C.screenshot(path=os.path.join(OUT,'holdings_all.png'))
  for arg,key in [('station','D:'+r['st']),('depot','D:'+r['dp']),('colony','C:%s'%r['cid'])]:
    await K.C.click('#coBody button[data-co="hfilt"][data-arg="%s"]'%arg)
    await K.wait(800)
    v=await view()
    chk('%s shows only its base, and picks it'%arg,v['rows']==[key] and v['sel']==key,v)
    if OUT:await K.C.screenshot(path=os.path.join(OUT,'holdings_%s.png'%arg))
  await K.wait(4000)
  v=await view()
  chk('the pick holds through rebuilds and server updates',v['rows']==['C:%s'%r['cid']] and v['chips'][3][1],v)
  await K.C.click('#coBody button[data-co="hfilt"][data-arg="all"]');await K.wait(800)
  v=await view()
  chk('All brings every base back',len(v['rows'])>=3,v)
  await K.ledger('after the holdings filter')
pkit_run(body)
