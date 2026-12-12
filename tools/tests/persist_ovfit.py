# A guest through the real galaxy server (pkit.py): the dock's Overview never scrolls sideways (Matt, 12 Dec 2026: "overview
# screen scrolls right and left now it shouldn't do that"; src/persist/1301_ovfit.js).
#  - the guest leads a declared faction with a long name and trade pacts with all three powers (the widest "Between the powers"
#    table), and holds goods at three other stations (three "Ship here" buttons)
#  - at window widths 1024, 1280, 1400, 1600 and 1920 the docked Overview has nothing wider than its panel
#   python3 tools/tests/persist_ovfit.py      (build both copies first; DG_OUT=<folder> keeps screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
J=json.dumps;HP="S.pilots.clipid1"
OUT=os.environ.get('DG_OUT')
# every element in the dock panel that is wider than the box it scrolls in (or the window), worst first
OVER="""(()=>{const d=$('dock'),W=innerWidth,o=[];for(const e of [d,...d.querySelectorAll('*')]){const cs=getComputedStyle(e);if(e.offsetParent===null&&e!==d)continue;
  if(/auto|scroll/.test(cs.overflowX)&&e.scrollWidth>e.clientWidth+1)o.push({el:(e.id||e.className||e.tagName)+'',sw:e.scrollWidth,cw:e.clientWidth});
  const r=e.getBoundingClientRect();if(r.width&&r.right>W+1)o.push({el:(e.id||e.className||e.tagName)+'',right:Math.round(r.right),W})}
  const root=document.scrollingElement;if(root.scrollWidth>root.clientWidth+1)o.push({el:'page',sw:root.scrollWidth,cw:root.clientWidth});return JSON.stringify(o.slice(0,6))})()"""
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  K.C.on('response',lambda r:print('  404:',r.url) if r.status==404 else None)
  if await Hh("%s.docked"%HP)!='station':await K.dock()
  sec=await G("S.player.sector")
  # a declared faction with a long name (kept without a Station for the test: declTick is stubbed on the server), pacts with every power; sworn to Varkesh so goods elsewhere offer "Ship here"
  r=await Hh("""(()=>{const P=%s;declTick=function(){};P.decl={name:'Smaggler Free Company',T:S.T};fsInit(P);P.deals=FAC_IDS.map(f=>({f,k:'tpact',x:null,until:S.T+3600}));
    P.sworn=P.sworn||'varkesh';const far=Object.keys(S.stations).filter(id=>id!==P.sector&&S.stations[id].kind!=='lair').slice(0,3);P.vaults=P.vaults||{};
    devLedger(()=>{for(const id of far){P.vaults[id]=P.vaults[id]||{};inv.add(P.vaults[id],'fe',300)}});S.ledger0=ledger();return JSON.stringify({far,sworn:P.sworn})})()"""%HP)
  print('setup',r,flush=True)
  await K.wait(3000)
  chk('the guest sees its declared faction',await G("!!(S.player.decl&&relPFs().length)"),await G("JSON.stringify(S.player.decl||null)"))
  await G("(()=>{openDock('home');dockTab='home';renderDock();return 1})()");await K.wait(800)
  h=await G("$('dBody')?$('dBody').innerHTML:document.getElementById('dock').innerHTML")
  chk('the Overview has the faction column and Ship here buttons','Smaggler Free Company' in h and 'ovrel' in h,'')
  print('Ship here buttons:',h.count('data-act="shipv"'),flush=True)
  for w in (1024,1280,1400,1600,1920):
    await K.C.set_viewport_size({'width':w,'height':900});await K.wait(600)
    for i in range(20):
      await G("(()=>{renderDock();return 1})()");await K.wait(500)
      n=await G("document.querySelectorAll('#dock .ovrel thead th').length")
      if n==5:break
    chk('the faction column is on the board at %d px'%w,n==5,n)
    o=json.loads(await G(OVER))
    chk('no sideways scroll on the Overview at %d px'%w,not o,o)
    if OUT:
      await G("(()=>{for(const e of document.querySelectorAll('#lvlUp,.lvlup,#plvUp,.toast'))e.remove();return 1})()")
      await K.C.screenshot(path=os.path.join(OUT,'overview_%d.png'%w))
pkit_run(body)
