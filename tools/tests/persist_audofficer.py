# An Officer of a declared player faction requests an audience for the faction, on the galaxy server (Matt, 12 Dec 2026:
# "Faction heads and officers can request audience and only once a player faction has been declared."). Two guests: Clue
# (clipid2) heads a declared faction; Clie (clipid1) is a member of its company, docked at a Halcyon station. Below Officer
# the request is locked with why; at Officer it goes through the server as the faction's audience (on the head's record),
# the officer's ask is granted as the faction's agreement, and the head sees the same audience.
#   python3 tools/tests/persist_audofficer.py     (build both copies first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  async def J(js):return json.loads(await K.G(js))
  await K.wait(3000)
  d=await K.Hh("S.pilots.clipid1.docked+':'+S.pilots.clipid1.sector")
  K.check('the officer-to-be is docked at a Halcyon station',d=='station:hp',d)
  await K.Hh("""(()=>{const H=S.pilots.clipid2,O=S.pilots.clipid1;H.sworn=null;O.sworn=null;const fr=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id])[0];devLedger(()=>{const R=makeStation(fr,'player','depot',stationSite(fr),{});R.pid='clipid2';R.pst=1});runAs('clipid2',()=>{const P=S.player;P.co=P.co||{};P.co.ok=1;P.co.fund=1;P.decl={name:'Clue Free Company',T:S.T};P.props=[];fsInit(P)});
    const C=cmCo('clipid2');C.m.clipid1={r:2,t:Math.round(S.T),wd:[]};const L=leaderOf('halcyon');L.ship.alive=true;L.ship.aud=null;if(facStand(H,'halcyon')<20)fsAdd(H,'halcyon',30,'test');return 1})()""")
  for i in range(20):
    await K.wait(1000)
    if await K.G("cmMemberOf(pkeyOf(S.player))==='clipid2'&&!!(S.pilots.clipid2&&S.pilots.clipid2.decl)"):break
  g=await J("JSON.stringify({h:alDetail(S.player,'halcyon')})")
  b=g['h'][g['h'].find('data-co="audreq"'):][:80]
  K.check('an Associate: locked, only Officers and up',' disabled' in b and 'Only Officers and up of Clue Free Company' in g['h'],g['h'][-300:])
  await K.Hh("(()=>{cmCo('clipid2').m.clipid1.r=3;return 1})()")
  for i in range(20):
    await K.wait(1000)
    if await K.G("cmRankIn('clipid2','clipid1')>=3"):break
  g=await J("JSON.stringify({h:alDetail(S.player,'halcyon'),d:allegianceHtml(S.player)})")
  b=g['h'][g['h'].find('data-co="audreq"'):][:80]
  K.check('an Officer, docked at their station: the Request button is live','disabled' not in b and 'Request an audience' in g['d'],[b,g['h'][-250:]])
  await K.G("(()=>{coClick('audreq','halcyon');return 1})()");await K.wait(3000)
  s=json.loads(await K.Hh("JSON.stringify({h:(S.pilots.clipid2.aud||{}).halcyon||null,o:(S.pilots.clipid1.aud||{}).halcyon||null,sh:leaderOf('halcyon').ship.aud,by:S.pilots.clipid2.audBy})"))
  K.check('the server books it as the faction\'s audience, the flagship sets course',s['h'] and s['h']['stage']=='coming' and not s['o'] and s['sh'] and s['sh']['pk']=='clipid2' and s['by']=='clipid1',s)
  g=await J("JSON.stringify({d:allegianceHtml(S.player),h:alDetail(S.player,'halcyon')})")
  K.check('the officer sees it requested','Requested at' in g['d'] and 'Requested at' in g['h'],g['d'][:400])
  h2=await K.C2.evaluate("c=>__dg.ev(c)","audState(S.player,'halcyon')")
  K.check('the head sees the same audience','Requested at' in h2,h2)
  # the flagship docks; the officer asks for shared intel (the leader's answer set to yes for the moment)
  await K.Hh("(()=>{const A=S.pilots.clipid2.aud.halcyon,Sh=leaderOf('halcyon').ship;Sh.sid='hp';A.stage='here';A.until=S.T+300;Sh.aud.until=A.until;window.__ac=audChance;audChance=()=>1;return 1})()")
  await K.wait(2500)
  st0=await K.Hh("facStand(S.pilots.clipid2,'halcyon')")
  m=await K.act('audask','halcyon:intel:',3000)
  await K.Hh("(()=>{audChance=window.__ac;return 1})()")
  r=json.loads(await K.Hh("JSON.stringify({deals:(S.pilots.clipid2.deals||[]).map(d=>d.k),od:(S.pilots.clipid1.deals||[]).map(d=>d.k),st:facStand(S.pilots.clipid2,'halcyon')})"))
  K.check('the officer\'s ask is granted as the faction\'s agreement, paid in the faction\'s standing','intel' in r['deals'] and not r['od'] and r['st']<st0-5,{'msg':m,**r,'st0':st0})
pkit_run(body,gport='hp',gfac='halcyon',two={'fac':'halcyon','port':'mw'})
