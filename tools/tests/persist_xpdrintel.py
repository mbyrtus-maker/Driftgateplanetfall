# A scout's transponder shows the power it runs intel for (2051_xpdrintel.js; Matt, 23 Dec 2026). Two guests on the real galaxy
# server: Clue flies a Varkesh scout, belongs to Clie's company, and picks Ostrova under "Intel work for". On Clie's screen Clue
# reads as Ostrova (marker, tag, hull name, target panel, roster) and not as the company or the hull; it ends with nobody picked,
# with standing too low, and in another kind of ship. Nothing about who is hostile changes.
#   python3 tools/tests/persist_xpdrintel.py     (build the test copy first: python3 tools/build.py --persist)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  async def G2(js):return await K.C2.evaluate("c=>__dg.ev(c)",js)
  bar=await G2("(()=>{const c=dockCtx();return c?intelBarHtml(c,S.player):''})()")
  K.check('the Jobs tab says what the transponder will do','transponder' in bar,bar[-300:])
  for g in (K.G,G2):await g("(()=>{undock();return 1})()")
  await K.wait(5000)
  await K.Hh("""(()=>{const P=S.pilots.clipid1;runAs('clipid1',()=>{devLedger(()=>coDefault(S.player))});const N=brSlot(P,true);S.brands[N].col=cpCol(cpOfHue(222));S.brands[N].name='Harbingers';
    const D=cmData();D.clipid1=D.clipid1||{m:{},inv:{}};D.clipid1.m=D.clipid1.m||{};D.clipid1.m.clipid2={r:3,t:Math.round(S.T),wd:[]};
    const Q=S.pilots.clipid2;devLedger(()=>{Q.faction='varkesh';Q.cls='scout2';Q.fit={cls:'scout2',w:[],u:[],g:[],ug:[]}});runAs('clipid2',()=>refreshPlayerStats());const e=MP.rp.clipid2;if(e){e.cls='scout2';e.fac='varkesh'}
    Q.job=null;Q.intelFor=null;Q.stand=Q.stand||{};Q.stand.ostrova=5;return 1})()""")
  look="""(()=>{const e=W.ents.find(x=>x.rp==='clipid2'&&x.alive);if(!e)return JSON.stringify({none:1});W.tgt={kind:'ship',ref:e};hudUpdate();drawOverlay();const h=$('hTgt'),r=MP.roster.find(x=>x[0]==='clipid2');
    return JSON.stringify({side:e.side,fac:e.fac,cls:e.cls,xpi:e.xpi||null,sc:scCol(e),want:sideCol('ostrova'),nm:ctName(e),lab:shipLabel(e),hull:hullName('ostrova',e.cls),tn:h.querySelector('.tn').textContent,ts:h.querySelector('.ts').textContent,ros:r&&r[2],host:hostile('player',e.side)})})()"""
  async def L(tag):
    await K.wait(7000);r=json.loads(await K.G(look));print(tag,r,flush=True);return r
  r0=await L('before')
  K.check('before a pick: the company, in its colour',r0.get('xpi') is None and r0.get('sc')=='#4775e1' and r0['nm'].startswith('[Harbingers]'),r0)
  await K.Hh("(()=>{S.pilots.clipid2.intelFor='ostrova';return 1})()")
  r=await L('ostrova')
  K.check("marker, radar and Contacts are in Ostrova's colour",r.get('sc')==r.get('want'),r)
  K.check('the tag is [O], not the company',r['nm'].startswith('[O] ') and 'Harbingers' not in r['nm'],r)
  K.check("the hull is named as Ostrova's",r['hull'] in r['lab'] and r['tn']==r['hull'],r)
  K.check('the target panel says Ostrova','strova' in r['ts'].split('·')[0],r)
  K.check('so does the roster behind the map and Pilots online',r['ros']=='ostrova',r)
  K.check('side, real hull and hostility are untouched',(r['side'],r['fac'],r['host'])==(r0['side'],r0['fac'],r0['host']),[r0,r])
  h=await K.Hh("S.pilots.clipid2.faction+' '+S.pilots.clipid2.sworn");K.check("the server's record keeps the hull's line",h.startswith('varkesh'),h)
  if os.environ.get('DG_OUT'):
    await K.G("(()=>{const e=W.ents.find(x=>x.rp==='clipid2'),p=W.player;W.tgt={kind:'ship',ref:e};return 1})()");await K.C.screenshot(path=os.environ['DG_OUT'])
  await K.Hh("(()=>{S.pilots.clipid2.stand.ostrova=-60;return 1})()");r=await L('low standing')
  K.check('standing too low for intel work: the company again',r['xpi'] is None and r['nm'].startswith('[Harbingers]') and r['ros']=='varkesh',r)
  await K.Hh("(()=>{const Q=S.pilots.clipid2;Q.stand.ostrova=5;Q.job={id:'bm:1',kind:'scout',by:'halcyon'};return 1})()");r=await L('job')
  K.check('a selected intel job overrides the pick',r['xpi']=='halcyon' and r['ros']=='halcyon',r)
  await K.Hh("(()=>{const Q=S.pilots.clipid2;Q.job=null;devLedger(()=>{Q.cls='interceptor'});MP.rp.clipid2.cls='interceptor';return 1})()");r=await L('fighter')
  K.check('in a fighter: the company again',r['xpi'] is None and r['nm'].startswith('[Harbingers]'),r)
pkit_run(body,gport='mw',two={'port':'mw'})
