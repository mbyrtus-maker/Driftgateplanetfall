# Your own Freehold hulls wear your company's colour (src/persist/1901_owncol.js), and an Officer running the company sees their own
# credits and no owner-only AI button (src/persist/1904_cmoview.js), through the real galaxy server with two guests (21 Dec 2026,
# found testing Smaggler and GMan together on a copy of the server's galaxy).
#   python3 tools/tests/persist_owncol.py     (build the persistent copy first: python3 tools/build.py --persist)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def G2(js):return await K.C2.evaluate("c=>__dg.ev(c)",js)
  for pg in (K.C,K.C2):pg.on('response',lambda r:print('  404:',r.url) if r.status==404 else None)
  r=json.loads(await K.G("JSON.stringify({fh:fhCol()})"))
  K.check('with no company, your Freehold hulls keep the default colour',r['fh']==await K.G("CO_DEF"),r)
  # Clie sets up a company with a treasury and a colour
  r=await HJ("""(()=>{const P=S.pilots.clipid1;runAs('clipid1',()=>devLedger(()=>{P.credits+=300000}));
    let m='';for(const h of [200,230,260,290,320,170,140,110,80,50,20,350]){m=runAs('clipid1',()=>coSave(S.player,'name=Clie%20Haulage;logo=0;design=1;hue='+h));if(coFunded(P))break}return JSON.stringify({m,f:coFunded(P),col:coCol('clipid1')})})()""")
  K.check('the owner sets up a company with a colour',r['f'] and r['col']!=await K.G("CO_DEF"),r)
  col=r['col']
  # Clue joins as an Officer (rank 3)
  await K.Hh("(()=>{const D=cmData();D.clipid1=D.clipid1||{m:{},inv:{},log:[]};D.clipid1.m.clipid2={r:3,t:S.T,wd:[]};cmBroadcast();return 1})()")
  for i in range(40):
    a=json.loads(await K.G("JSON.stringify({fh:fhCol(),mine:coMine(),dec:!!facFounder(S.player)})"))
    if a['fh']==col:break
    await K.wait(500)
  K.check("the owner's own Freehold hulls wear the company colour, as other pilots see them",a['fh']==col==a['mine'] and not a['dec'],a)
  for i in range(40):
    b=json.loads(await G2("JSON.stringify({fh:fhCol(),of:cmMemberOf(cmMe())})"))
    if b['fh']==col:break
    await K.wait(500)
  K.check("a member's own Freehold hulls wear the company's colour",b['fh']==col and b['of']=='clipid1',b)
  # the meshes painted in the old colour are dropped
  await K.wait(2000)
  k=json.loads(await K.G("JSON.stringify({c:OWC.c})"));K.check('the colour change is noticed (old Freehold meshes dropped)',k['c']==col,k)
  # the Officer runs the company: own credits in the header, no owner-only AI button
  await G2("(()=>{cmAs='clipid1';const el=$('company');el.hidden=false;coClick('sec','overview');return 1})()");await K.wait(2500)
  g=json.loads(await G2("JSON.stringify({sub:$('coSub').textContent,fly:!!document.querySelector('#aiBar [data-ov=\"fly\"]'),bar:$('aiBar')?$('aiBar').innerText:'',cr:fmt(S.player.credits),own:fmt(S.pilots.clipid1?S.pilots.clipid1.credits:0),as:cmAs})"))
  K.check("the Officer's header shows their own credits and no Rating",g['as']=='clipid1' and g['sub'].startswith('your credits '+g['cr']) and 'Rating' not in g['sub'],g)
  K.check("the Officer gets no Take back / Let the AI button",not g['fly'] and (not g['bar'] or "owner's choice" in g['bar']),g)
  await G2("(()=>{$('company').hidden=true;cmAs=null;return 1})()")
  await K.G("(()=>{const el=$('company');el.hidden=false;coClick('sec','overview');return 1})()");await K.wait(2500)
  g=json.loads(await K.G("JSON.stringify({sub:$('coSub').textContent,cr:fmt(S.player.credits)})"))
  K.check("the owner's own header still shows their credits and Rating",g['sub'].startswith(g['cr']+' cr · Rating'),g)
pkit_run(body,gfac='halcyon',gport='mw',two={'fac':'halcyon','cls':'interceptor','port':'mw'})
