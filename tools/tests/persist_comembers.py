# Company members and ranks through the real galaxy server (pkit.py, two guests; Matt, 12 Dec 2026; src/persist/1112_comembers.js):
# the Company screen's Members section, an invite from one guest to another (accept and decline), promote and demote through the
# five ranks, what each rank may do (draw limits, invites, managing ranks), leaving, and the roster in the server's save.
#   python3 tools/tests/persist_comembers.py     (build the persistent copy first: python3 tools/build.py --persist)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OPEN="(()=>{const el=$('company');el.hidden=false;coClick('sec','members');return 1})()"
def CLICK(arg):return "(()=>{const b=[...document.querySelectorAll('#company [data-co=\"cm\"]')].find(x=>x.dataset.arg==="+json.dumps(arg)+");if(!b||b.disabled)return 'nobutton';b.click();return 'ok'})()"
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def G2(js):return await K.C2.evaluate("c=>__dg.ev(c)",js)
  async def settle(ms=2500):await K.wait(ms)
  for pg in (K.C,K.C2):pg.on('response',lambda r:print('  404:',r.url) if r.status==404 else None)
  # Clie (clipid1) sets up a company with a treasury
  r=await HJ("""(()=>{const P=S.pilots.clipid1;runAs('clipid1',()=>devLedger(()=>{P.credits+=300000}));
    let m='';for(const h of [200,230,260,290,320,170,140,110,80,50,20,350]){m=runAs('clipid1',()=>coSave(S.player,'name=Clie%20Haulage;logo=0;design=1;hue='+h));if(coFunded(P))break}return JSON.stringify({m,f:coFunded(P),t:P.co?S.econ.treasury[P.co.w]:0})})()""")
  K.check('the owner sets up a company with a treasury',r['f'] and r['t']>=100000,r)
  await settle(6000)
  g=json.loads(await K.G(OPEN+";JSON.stringify({tabs:[...document.querySelectorAll('#coTabs button')].map(b=>b.textContent),body:$('coBody').innerText})"))
  K.check('the Company screen has a Members section before Identity',g['tabs'][-2:]==['Members','Identity'],g['tabs'])
  K.check('the owner sees Clue to invite, and not the server pilot','Clue' in g['body'] and 'invite a pilot' in g['body'].lower() and 'server' not in g['body'].lower().split('invite a pilot')[1].split('ranks')[0],g['body'][:600])
  K.check('the ranks are listed','Recruit' in g['body'] and 'Executive' in g['body'],'')
  # invite Clue from the button
  K.check('Invite button',await K.G(CLICK('invite|clipid2|clipid1'))=='ok','')
  await settle()
  h=await HJ("JSON.stringify(S.cmem.clipid1||{})")
  K.check('the server holds the invite',('clipid2' in h.get('inv',{})),h)
  K.check('the owner sees the server\'s answer',"Invited Clue" in await K.G("coErr"),await K.G("coErr"))
  # Clue sees it and accepts
  await settle(3000)
  g=json.loads(await G2(OPEN+";JSON.stringify({tabs:[...document.querySelectorAll('#coTabs button')].map(b=>b.textContent),body:$('coBody').innerText})"))
  K.check('Clue\'s Members tab counts the invite','Members · 1' in g['tabs'],g['tabs'])
  K.check('and shows it with Accept','invites for you' in g['body'].lower() and 'clie haulage' in g['body'].lower() and 'accept' in g['body'].lower(),g['body'][:400])
  K.check('Accept button',await G2(CLICK('accept|clipid1|'))=='ok','')
  await settle()
  h=await HJ("JSON.stringify(S.cmem.clipid1)")
  K.check('Clue joins as a Recruit',h['m'].get('clipid2',{}).get('r')==1 and not h['inv'],h)
  # a Recruit can pay in but not draw, invite or manage
  r=await HJ("(()=>{const w=S.pilots.clipid1.co.w;runAs('clipid2',()=>devLedger(()=>{S.player.credits+=20000}));return JSON.stringify({t:S.econ.treasury[w],c:S.pilots.clipid2.credits})})()")
  await settle(1500)
  await G2("(()=>{coClick('cm','dep|1000|clipid1');return 1})()");await settle()
  r2=await HJ("(()=>{const w=S.pilots.clipid1.co.w;return JSON.stringify({t:S.econ.treasury[w],c:S.pilots.clipid2.credits})})()")
  K.check('a Recruit pays 1,000 cr into the treasury',r2['t']-r['t']==1000 and r['c']-r2['c']==1000,[r,r2])
  await G2("(()=>{coClick('cm','wd|1000|clipid1');return 1})()");await settle()
  K.check('a Recruit can\'t draw',"can't draw" in await G2("coErr"),await G2("coErr"))
  K.check('a Recruit has no draw buttons',await G2(CLICK('wd|1000|clipid1'))=='nobutton','')
  await G2("(()=>{coClick('cm','invite|clipid1|clipid1');return 1})()");await settle()
  K.check('a Recruit can\'t invite','Officers and up' in await G2("coErr"),await G2("coErr"))
  # the owner promotes Clue: Associate draws up to 10,000 a day
  K.check('Promote button',await K.G(CLICK('promote|clipid2|clipid1'))=='ok','');await settle()
  K.check('Clue is an Associate',await K.Hh("S.cmem.clipid1.m.clipid2.r")==2,'')
  K.check('Clue hears of the promotion',await G2("[...document.querySelectorAll('#feed *')].some(e=>/promoted to Associate/.test(e.textContent))||/promoted to Associate/.test(document.body.innerText)"),'')
  await G2("(()=>{coClick('cm','wd|10000|clipid1');return 1})()");await settle()
  await G2("(()=>{coClick('cm','wd|1000|clipid1');return 1})()");await settle()
  e=await G2("coErr");r3=await HJ("(()=>{const w=S.pilots.clipid1.co.w;return JSON.stringify({t:S.econ.treasury[w],c:S.pilots.clipid2.credits})})()")
  K.check('an Associate draws 10,000 cr, then hits the daily limit',r2['t']-r3['t']==10000 and r3['c']-r2['c']==10000 and 'for today' in e,[r2,r3,e])
  # up to Executive and back down; a sixth promotion is refused
  for i in range(3):await K.G("(()=>{coClick('cm','promote|clipid2|clipid1');return 1})()");await settle(1800)
  K.check('promoted to Executive (rank 5)',await K.Hh("S.cmem.clipid1.m.clipid2.r")==5,'')
  K.check('no promotion past Executive',await K.G(CLICK('promote|clipid2|clipid1'))=='nobutton','')
  await K.G("(()=>{coClick('cm','promote|clipid2|clipid1');return 1})()");await settle()
  K.check('the server refuses a sixth rank','highest rank' in await K.G("coErr"),await K.G("coErr"))
  await K.G("(()=>{coClick('cm','demote|clipid2|clipid1');return 1})()");await settle()
  K.check('demoted to Director',await K.Hh("S.cmem.clipid1.m.clipid2.r")==4,'')
  g=await G2("$('coBody').innerText")
  K.check('a Director sees the invite list','invite a pilot' in g.lower() and 'your rank: 4 · director' in g.lower(),g[:500])
  K.check('a member can\'t change their own rank or the owner\'s',await G2(CLICK('demote|clipid2|clipid1'))=='nobutton','')
  # in the save
  s=await HJ("(()=>{const c=hostSave();return JSON.stringify(c.S.cmem)})()")
  K.check('the roster is in the server save',s.get('clipid1',{}).get('m',{}).get('clipid2',{}).get('r')==4 and len(s['clipid1']['log'])>=5,s)
  # leave, a new invite, decline
  K.check('Leave button',await G2(CLICK('leave||'))=='ok','');await settle()
  K.check('Clue left',not await K.Hh("!!S.cmem.clipid1.m.clipid2"),'')
  await K.G("(()=>{coClick('cm','invite|clipid2|clipid1');return 1})()");await settle(3000)
  K.check('Decline button',await G2(CLICK('decline|clipid1|'))=='ok','');await settle()
  h=await HJ("JSON.stringify(S.cmem.clipid1)")
  K.check('the invite is gone and Clue is not a member',not h['inv'] and 'clipid2' not in h['m'],h)
  K.check('the log reads right','Clue declined the invite' in json.dumps(h['log']),h['log'][-3:])
  await K.G("(()=>{$('company').hidden=true;return 1})()");await G2("(()=>{$('company').hidden=true;return 1})()")
pkit_run(body,two={'fac':'halcyon','cls':'interceptor','port':'mw'})
