# In-game mail through the real galaxy server (pkit.py, two guests; Matt, 20 Dec 2026; src/persist/1826_mail.js): a company
# invite reaches a pilot with no company as a letter with Accept, on the dock's setup page and in the Overview's "Needs you";
# letters between pilots (write, unread chip, open, reply, delete); company letters; no guest sees another's letters in the
# galaxy sync; the mail is in the server's save.
#   python3 tools/tests/persist_mail.py     (build the persistent copy first: python3 tools/build.py --persist)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OPENM="(()=>{$('company').hidden=true;JRN.tab='mail';jrToggle(true);return 1})()"
def CLICK(arg):return "(()=>{const b=[...document.querySelectorAll('#jrSheet [data-act=\"mail\"]')].find(x=>x.dataset.arg==="+json.dumps(arg)+");if(!b||b.disabled)return 'nobutton';b.click();return 'ok'})()"
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def G2(js):return await K.C2.evaluate("c=>__dg.ev(c)",js)
  async def settle(ms=2500):await K.wait(ms)
  for pg in (K.C,K.C2):pg.on('response',lambda r:print('  404:',r.url) if r.status==404 else None)
  r=await HJ("""(()=>{const P=S.pilots.clipid1;runAs('clipid1',()=>devLedger(()=>{P.credits+=300000}));
    let m='';for(const h of [200,230,260,290,320,170,140,110,80,50,20,350]){m=runAs('clipid1',()=>coSave(S.player,'name=Clie%20Haulage;logo=0;design=1;hue='+h));if(coFunded(P))break}return JSON.stringify({f:coFunded(P)})})()""")
  K.check('the owner sets up a company',r['f'],r)
  await settle(6000)
  # Clie invites Clue from the Members section
  await K.G("(()=>{const el=$('company');el.hidden=false;coClick('sec','members');return 1})()")
  K.check('Invite button',await K.G("(()=>{const b=[...document.querySelectorAll('#company [data-co=\"cm\"]')].find(x=>x.dataset.arg==='invite|clipid2|clipid1');if(!b)return 'nobutton';b.click();return 'ok'})()")=='ok','')
  await settle(3500)
  box=json.loads(await G2("JSON.stringify(MLS.box)"))
  inv=[x for x in box if x.get('k')=='inv']
  K.check('Clue gets the invite as a letter',len(inv)==1 and inv[0]['co']=='clipid1' and 'Clie Haulage' in inv[0]['sub'],box)
  K.check('the HUD shows an unread chip',await G2("(hudUpdate(),($('hChips').querySelector('.mlchip')||{}).textContent||'')")=='✉ 1 unread','')
  # the dock's setup page (where GMan looked) shows it with Accept
  d=await G2("(()=>{$('company').hidden=true;if(!S.player.docked)return 'not docked';dockClick('tab','dcomp');renderDock();return $('dBody').innerText})()")
  K.check('the dock\'s Company tab shows the invite over the setup page','invites for you' in d.lower() and 'clie haulage' in d.lower() and d.lower().index('invites for you')<d.lower().index('set up your company'),d[:400])
  # the Company screen: Overview's Needs you, Mail tab count
  g=json.loads(await G2("(()=>{const el=$('company');el.hidden=false;coClick('sec','overview');return JSON.stringify({tabs:[...document.querySelectorAll('#coTabs button')].map(b=>b.textContent),body:$('coBody').innerText})})()"))
  K.check('the Company screen has no Mail tab (it is in the Journal)',not any(t.startswith('Mail') for t in g['tabs']),g['tabs'])
  K.check('Needs you lists the invite and the letter','invited you to join' in g['body'] and 'unread letter' in g['body'],g['body'][:500])
  # Needs you's Read opens the Journal at Mail, whose tab counts the letter
  await G2("(()=>{const b=[...document.querySelectorAll('#company [data-co=\"mlopen\"]')][0];b.click();return 1})()")
  g=json.loads(await G2("JSON.stringify({open:jrOpen(),tab:JRN.tab,co:$('company').hidden,tabs:[...document.querySelectorAll('#jrSheet .jr-tab')].map(b=>b.innerText.replace(/\\s+/g,' ').trim())})"))
  K.check('Read opens the Journal at Mail',g['open'] and g['tab']=='mail' and g['co'],g)
  K.check('the Journal\'s Mail tab counts the unread letter',any(t.startswith('MAIL 1') or t.startswith('Mail 1') for t in g['tabs']),g['tabs'])
  # the dock's Pilot → Journal shows it too
  d=await G2("(()=>{jrToggle(false);dockTab='journal';renderDock();return $('dBody').innerText})()")
  K.check('the dock\'s Pilot → Journal shows the Mail tab and the letter','invite: join clie haulage' in d.lower() and 'write' in d.lower(),d[:500])
  K.check('a Journal button in the dock opens the letter',await G2("(()=>{const b=[...document.querySelectorAll('#dBody [data-act=\"mail\"]')].find(x=>/^open\\|/.test(x.dataset.arg));if(!b)return 'nobutton';b.click();return /invites you to join/.test($('dBody').innerText)?'ok':'noread'})()")=='ok','')
  await G2("(()=>{MLS.sel=null;dockTab='home';renderDock();return 1})()")
  # open the letter, accept from it
  await G2(OPENM);K.check('open the invite letter',await G2(CLICK('open|'+inv[0]['id']))=='ok','')
  await settle(1500)
  b=await G2("$('jrSheet').innerText")
  K.check('the letter reads with Accept and Decline','invites you to join' in b and 'accept' in b.lower() and 'decline' in b.lower(),b[:600])
  K.check('it is marked read on the server',await K.Hh(f"S.mail.clipid2.find(x=>x.id==='{inv[0]['id']}').r")==1,'')
  K.check('Accept in the letter',await G2(CLICK('inv|accept|clipid1'))=='ok','')
  await settle(3000)
  K.check('Clue joins Clie Haulage',await K.Hh("(S.cmem.clipid1.m.clipid2||{}).r")==1,'')
  box=json.loads(await K.Hh("JSON.stringify(S.mail.clipid1||[])"))
  K.check('Clie gets a company letter that Clue joined',any(x.get('k')=='co' and 'joined' in x['sub'] for x in box),box)
  # Clie writes to Clue
  await K.G(OPENM);await K.G(CLICK('view|write'))
  await K.G("(()=>{const t=$('mlTo');t.value='clipid2';t.dispatchEvent(new Event('change',{bubbles:true}));const s=$('mlSub');s.value='Ore run';s.dispatchEvent(new Event('input',{bubbles:true}));const x=$('mlTxt');x.value='Meet me at Mirrorwater.\\nBring a hauler.';x.dispatchEvent(new Event('input',{bubbles:true}));return 1})()")
  K.check('Send',await K.G(CLICK('send|'))=='ok','')
  await settle(3000)
  K.check('Clie sees it sent',"Sent to Clue" in await K.G("MLS.err"),await K.G("MLS.err"))
  K.check('and the draft is cleared, Sent shown',json.loads(await K.G("JSON.stringify([MLS.draft.sub,MLS.view])"))==['','sent'],'')
  box=json.loads(await G2("JSON.stringify(MLS.box)"))
  L=[x for x in box if x.get('sub')=='Ore run']
  K.check('Clue has the letter, unread, with line breaks kept',len(L)==1 and not L[0]['r'] and L[0]['txt']=='Meet me at Mirrorwater.\nBring a hauler.' and L[0]['fn']=='Clie',L)
  K.check('Clue heard of it',await G2("/New mail from Clie: Ore run/.test(document.body.innerText)||[...document.querySelectorAll('#feed *')].some(e=>/New mail from Clie/.test(e.textContent))"),'')
  # privacy: Clue's sync carries no mailboxes; Clue's box holds only Clue's letters
  K.check('the galaxy sync carries no mail',await K.Hh("(()=>{const c=Object.values(MP.cl).find(x=>x.pid==='clipid2');const m=syncMsg(c),w=mpState();return !('mail' in m.s)&&!('mail' in w)&&!!S.mail.clipid1})()"),'')
  K.check('Clue\'s screen has no one else\'s letters',await G2("!S.mail||!S.mail.clipid1"),await G2("JSON.stringify(Object.keys(S.mail||{}))"))
  # reply
  await G2(OPENM);await G2(CLICK('view|inbox'));await G2(CLICK('open|'+L[0]['id']));await settle(1000)
  K.check('Reply',await G2(CLICK('reply|'+L[0]['id']))=='ok','')
  K.check('the reply is addressed and quoted',json.loads(await G2("JSON.stringify([$('mlTo').value,$('mlSub').value,/> Bring a hauler/.test($('mlTxt').value)])"))==['clipid2'.replace('2','1'),'Re: Ore run',True],'')
  await G2("(()=>{const x=$('mlTxt');x.value='On my way.'+x.value;x.dispatchEvent(new Event('input',{bubbles:true}));return 1})()")
  await G2(CLICK('send|'));await settle(3000)
  box=json.loads(await K.Hh("JSON.stringify(S.mail.clipid1)"))
  K.check('Clie has the reply',any(x.get('sub')=='Re: Ore run' and x['txt'].startswith('On my way.') and not x.get('out') for x in box),[x['sub'] for x in box])
  # to everyone in the company
  await G2(CLICK('view|write'))
  await G2("(()=>{const t=$('mlTo');t.value='co:clipid1';t.dispatchEvent(new Event('change',{bubbles:true}));const s=$('mlSub');s.value='All hands';s.dispatchEvent(new Event('input',{bubbles:true}));return 1})()")
  await G2(CLICK('send|'));await settle(2500)
  K.check('a letter to everyone in the company reaches the owner',await K.Hh("S.mail.clipid1.some(x=>x.sub==='All hands'&&!x.out)"),await G2("MLS.err"))
  # a refused send keeps the draft
  await G2(CLICK('view|write'))
  await G2("(()=>{const t=$('mlTo');t.value='';t.dispatchEvent(new Event('change',{bubbles:true}));const s=$('mlSub');s.value='Keep me';s.dispatchEvent(new Event('input',{bubbles:true}));return 1})()")
  await G2(CLICK('send|'));await settle(800)
  K.check('no recipient: refused and the draft kept','Choose who' in await G2("MLS.err") and await G2("$('mlSub').value")=='Keep me','')
  # delete
  await G2(CLICK('view|inbox'));await G2(CLICK('open|'+L[0]['id']));await G2(CLICK('del|'+L[0]['id']));await settle(2500)
  K.check('Delete removes the letter on the server',await K.Hh(f"!S.mail.clipid2.some(x=>x.id==='{L[0]['id']}')"),'')
  # unread chip gone once everything is read
  await G2(CLICK('readall|'));await settle(2500)
  K.check('no unread chip once read',await G2("(hudUpdate(),!$('hChips').querySelector('.mlchip'))"),'')
  s=await HJ("(()=>{const c=hostSave();return JSON.stringify({n:(c.S.mail.clipid2||[]).length,m:(c.S.mail.clipid1||[]).length})})()")
  K.check('the mail is in the server save',s['n']>=2 and s['m']>=3,s)
  await K.G("(()=>{jrToggle(false);return 1})()");await G2("(()=>{jrToggle(false);return 1})()")
pkit_run(body,two={'fac':'halcyon','cls':'interceptor','port':'mw'})
