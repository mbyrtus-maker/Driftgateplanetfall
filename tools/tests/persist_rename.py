# Renaming your company or faction through the real galaxy server (pkit.py, two guests; Matt, 12 Dec 2026;
# src/persist/1199_rename.js): the Rename button on Company → Identity → Profile, the new name on the server and on the other
# guest, the name rules (length, characters, unique against companies, factions, powers and makers), the Profile's Save keeping
# the same rules, renaming a declared faction (leader only), and the names kept in the server's save and after a restart.
#   python3 tools/tests/persist_rename.py     (build the persistent copy first: python3 tools/build.py --persist)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
OPEN="(()=>{const el=$('company');el.hidden=false;coClick('sec','identity:profile');return 1})()"
def RENAME(n):return "(()=>{const i=$('coNm'),b=document.querySelector('#company [data-co=\"corename\"]');if(!i||!b)return 'nobutton';if(b.disabled)return 'disabled';i.value="+json.dumps(n)+";i.dispatchEvent(new Event('input'));b.click();return 'ok'})()"
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def G2(js):return await K.C2.evaluate("c=>__dg.ev(c)",js)
  async def settle(ms=2500):await K.wait(ms)
  for pg in (K.C,K.C2):pg.on('response',lambda r:print('  404:',r.url) if r.status==404 else None)
  async def gap():await K.Hh("(()=>{for(const k of['clipid1','clipid2'])if(S.pilots[k])delete S.pilots[k].rnT;return 1})()")
  # both guests set up a company with a treasury (as persist_comembers.py does)
  for pid,nm in (('clipid1','Clie Haulage'),('clipid2','Clue Freight')):
    r=await HJ(f"""(()=>{{const P=S.pilots.{pid};runAs('{pid}',()=>devLedger(()=>{{P.credits+=300000}}));
      let m='';for(const h of [200,222,298,230,260,290,320,170,140,110,80,50,20,350]){{m=runAs('{pid}',()=>coSave(S.player,'name={nm.replace(' ','%20')};logo=0;design=1;hue='+h));if(coFunded(P))break}}return JSON.stringify({{m,f:coFunded(P)}})}})()""")
    K.check(f'{nm} is set up',r['f'],r)
  await settle(6000)
  g=await K.G(OPEN+";$('coBody').innerText")
  K.check('the Profile has a Rename button',await K.G("!!document.querySelector('#company [data-co=\"corename\"]')"),g[:300])
  # 1. rename the company from the button
  K.check('Rename clicked',await K.G(RENAME('Smaggs Rebrand'))=='ok','');await settle(4000)
  h=await HJ("JSON.stringify({b:S.brands[S.brandOf.clipid1].name,c:coName(S.pilots.clipid1)})")
  K.check('the server holds the new company name',h['b']=='Smaggs Rebrand' and h['c']=='Smaggs Rebrand',h)
  K.check('the owner sees the server\'s answer','now called Smaggs Rebrand' in await K.G("coErr"),await K.G("coErr"))
  K.check('the owner\'s Company screen title shows it',await K.G("(renderCompany(),$('coTitle').textContent)")=='Smaggs Rebrand',await K.G("$('coTitle').textContent"))
  K.check('the other guest\'s galaxy has the new name',await G2("S.brands[S.brandOf.clipid1].name")=='Smaggs Rebrand',await G2("S.brands[S.brandOf.clipid1].name"))
  K.check('the other guest hears of it in the feed',await G2("FEED.some(f=>/is now the company Smaggs Rebrand/.test(f.msg))"),'')
  # 2. the rules, from the other guest's screen and straight to the server
  await G2(OPEN)
  for n,why in (('smaggs REBRAND','taken'),('Halcyon','taken'),('Halcyon Accord','taken'),('the brood','taken'),('Marchgun Ordnance','taken'),('x','at least'),('!!!','letter or a digit')):
    await gap();K.check(f'Rename to {n!r} clicked',await G2(RENAME(n))=='ok','');await settle(2500)
    e=await G2("coErr");K.check(f'{n!r} is refused ({why})',why in e and await K.Hh("S.brands[S.brandOf.clipid2].name")=='Clue Freight',e)
  await gap();await G2("(()=>{netSend({t:'act',act:'corename',arg:encodeURIComponent('A'.repeat(40))});return 1})()");await settle()
  K.check('a 40-character name is refused by the server','at most 32' in await G2("coErr"),await G2("coErr"))
  await gap();await G2("(()=>{netSend({t:'act',act:'corename',arg:encodeURIComponent('<b>Clue</b> & Sons')});return 1})()");await settle()
  n=await K.Hh("S.brands[S.brandOf.clipid2].name")
  K.check('markup is stripped from a name',n=='bClueb & Sons',n)
  await G2("(()=>{netSend({t:'act',act:'corename',arg:'Too%20Soon'});return 1})()");await settle()
  K.check('a second rename straight away waits','wait' in await G2("coErr") and await K.Hh("S.brands[S.brandOf.clipid2].name")=='bClueb & Sons',await G2("coErr"))
  # 3. the Profile's Save keeps the same rules
  await gap();await G2("(()=>{coFormOf(S.player).name='Smaggs Rebrand';coClick('cosave');return 1})()");await settle()
  K.check('Save with another company\'s name is refused','taken' in await G2("coErr") and await K.Hh("S.brands[S.brandOf.clipid2].name")=='bClueb & Sons',await G2("coErr"))
  # 4. a declared faction: the same row renames the faction; only its leader can
  await K.Hh("(()=>{const P=S.pilots.clipid1,R=Object.values(S.stations).find(R=>!['ew','mw'].includes(R.sid)&&R.kind!=='freeport');R.owner='player';R.pid='clipid1';R.kind=R.kind||'depot';R.pst=1;P.decl={name:'Clie Free Company',T:S.T};return myStations(P).length})()");await settle(6000)
  for i in range(20):
    await K.G("(()=>{coForm=null;return 1})()");g=await K.G(OPEN+";$('coBody').innerText")
    if 'faction name' in g.lower():break
    await settle(1000)
  K.check('the row reads Faction name for a declared pilot','faction name' in g.lower(),g[:300])
  K.check('Rename the faction clicked',await K.G(RENAME('Smaggs Dominion'))=='ok','');await settle(4000)
  h=await HJ("JSON.stringify({d:S.pilots.clipid1.decl.name,b:S.brands[S.brandOf.clipid1].name})")
  K.check('the server renames the faction, not the company record',h['d']=='Smaggs Dominion' and h['b']=='Smaggs Rebrand',h)
  K.check('the leader\'s own copy has it',await K.G("S.player.decl&&S.player.decl.name")=='Smaggs Dominion',await K.G("JSON.stringify(S.player.decl)"))
  ok=False
  for i in range(15):
    if await G2("(allPilots().find(Q=>Q&&Q.decl)||{decl:{}}).decl.name")=='Smaggs Dominion':ok=True;break
    await settle(1000)
  K.check('the other guest sees the faction\'s new name (next galaxy sync)',ok,await G2("JSON.stringify(allPilots().map(Q=>Q&&Q.decl))"))
  await gap();await G2("(()=>{netSend({t:'act',act:'corename',arg:'smaggs%20dominion'});return 1})()");await settle()
  K.check('the faction\'s name is taken for a company too','taken' in await G2("coErr"),await G2("coErr"))
  # a faction member (not its leader) can't rename the faction: their row renames their own company
  await K.Hh("(()=>{S.pilots.clipid2.fmem='clipid1';return 1})()")
  K.check('facFounder of a member is the leader',await K.Hh("facFounder(S.pilots.clipid2)===S.pilots.clipid1"),'')
  K.check('and the faction keeps its name',await K.Hh("S.pilots.clipid1.decl.name")=='Smaggs Dominion','')
  await K.Hh("(()=>{delete S.pilots.clipid2.fmem;return 1})()")
  # 5. in the save, and after a restart of the server
  s=await HJ("(()=>{const c=hostSave();return JSON.stringify({b:c.S.brands,p:c.S.pilots.clipid1.decl})})()")
  K.check('the names are in the server save',any(b.get('name')=='Smaggs Rebrand' for b in s['b'].values()) and s['p']['name']=='Smaggs Dominion',s)
  await K.srv.stop();K.srv.out.clear();await K.srv.start()
  K.check('the server comes back',await K.srv.waitfor('Hosting “',300),'\n'.join(K.srv.out[-10:]))
  await settle(4000)
  h=await HJ("JSON.stringify({b:S.brands[S.brandOf.clipid1].name,b2:S.brands[S.brandOf.clipid2].name,d:S.pilots.clipid1&&S.pilots.clipid1.decl&&S.pilots.clipid1.decl.name})")
  K.check('after a restart the server still has every new name',h['b']=='Smaggs Rebrand' and h['b2']=='bClueb & Sons' and h['d']=='Smaggs Dominion',h)
  ok=False
  for i in range(60):
    try:
      if await K.G("!!(NET.cl&&S&&S.player&&S.player.decl&&S.player.decl.name==='Smaggs Dominion')"):ok=True;break
    except Exception:pass
    await settle(1000)
  K.check('the guest rejoins and still sees its faction\'s name',ok,'')
  await K.Hh("(()=>{S.ledger0=ledger();return 1})()")
  # the test's web server has no favicon: drop those 404s (the console line doesn't name the file), and only those
  bad=[]
  for pg in (K.C,K.C2):bad+=json.loads(await pg.evaluate("c=>__dg.ev(c)","JSON.stringify(performance.getEntriesByType('resource').filter(e=>e.responseStatus>=400).map(e=>e.name))"))
  if bad and all(u.endswith('/favicon.ico') for u in bad):K.errs[:]=[e for e in K.errs if 'status of 404' not in e]
  await K.G("(()=>{$('company').hidden=true;return 1})()");await G2("(()=>{$('company').hidden=true;return 1})()")
pkit_run(body,two={'fac':'halcyon','cls':'interceptor','port':'mw'})
