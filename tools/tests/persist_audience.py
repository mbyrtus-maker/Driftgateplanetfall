# Requesting an audience with a power, for a guest on the galaxy server (Matt, 12 Dec 2026: "I don't see in the allegiance tab
# where I can request an audience with a power"). The Company screen's Allegiance tab shows an Audience block on each power,
# locked with its reason until the pilot heads a declared faction and docks at that power's station; the request goes through
# the server, the leader's flagship sets course, and the guest's screen shows it coming. The dock's Allegiance tab at a dock
# that isn't a power's station lists where audiences stand with each power.
#   python3 tools/tests/persist_audience.py     (build both copies first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
HP="S.pilots.clipid1"
async def body(K):
  async def J(js):return json.loads(await K.G(js))
  d0=await K.G("S.player.docked");await K.wait(3000);d1=await K.G("S.player.docked");d=await K.Hh(HP+".docked")
  K.check('the guest is docked at a Halcyon station',d=='station' and d1=='station',[d0,d1,d])
  sec=await K.Hh(HP+".sector");own=await K.Hh(f"S.stations[{json.dumps(sec)}].owner")
  K.check('it is a Halcyon station',own=='halcyon',[sec,own])
  # not declared: the block shows, locked, with why
  g=await J("JSON.stringify({h:alDetail(S.player,'halcyon'),d:allegianceHtml(S.player)})")
  b0=g['h'][g['h'].find('data-co="audreq"'):][:80]
  K.check('Company Allegiance: the Audience block shows, locked, saying why','data-co="audreq"' in g['h'] and 'disabled' in b0 and 'head and officers of a declared faction' in g['h'],g['h'][-600:])
  x=await J("(()=>{const c=dockCtx(),R=S.stations[S.player.sector];return JSON.stringify({dk:S.player.docked,fi:FAC_IDS.includes('halcyon'),sec:S.player.sector,R:R?[R.sid,R.owner,R.name]:null,cs:c&&c.station?[c.station.sid,c.station.owner,c.station.name]:Object.keys(c||{}).slice(0,12),keys:Object.keys(S.stations).slice(0,8),c:!!c,a:c?audHtml(c,S.player):'',sw:S.player.sworn})})()")
  K.check('the dock Allegiance tab says audiences need a declared faction','heads of factions' in g['d'],[x,g['d'][:300]])
  # the server makes the guest the head of a declared faction, the leader flying
  await K.Hh("(()=>{runAs('clipid1',()=>{S.player.sworn=null;S.player.decl={name:'Test Free Company',T:S.T};S.player.props=[]});const L=leaderOf('halcyon');L.ship.alive=true;L.ship.aud=null;if(standOf('halcyon',S.pilots.clipid1)<0)runAs('clipid1',()=>standAdd('halcyon',20,'test',S.player));return 1})()")
  await K.wait(3000)
  g=await J("JSON.stringify({h:alDetail(S.player,'halcyon'),v:alDetail(S.player,'varkesh'),decl:!!S.player.decl})")
  btn=g['h'][g['h'].find('data-co="audreq"'):][:80]
  K.check('declared, at their station: the Request button is live',g['decl'] and 'disabled' not in btn,btn)
  K.check('another power: locked, pointing to its nearest station','Dock at one of their stations' in g['v'] or 'holds no station' in g['v'],g['v'][-400:])
  # the guest asks from the Company screen: the server sends the flagship
  await K.G("(()=>{coClick('audreq','halcyon');return 1})()");await K.wait(3000)
  s=json.loads(await K.Hh("JSON.stringify({a:(%s.aud||{}).halcyon||null,sh:leaderOf('halcyon').ship.aud})"%HP))
  K.check('the server records the audience and the flagship sets course',s['a'] and s['a']['stage'] in('coming','here') and s['sh'] and s['sh']['pk']=='clipid1',s)
  g=await J("JSON.stringify({h:alDetail(S.player,'halcyon'),e:coErr,d:allegianceHtml(S.player)})")
  K.check('the guest sees it requested',('Requested at' in g['h'] or 'Open now' in g['h']) and ('flagship' in g['d'] or 'receives you' in g['d']),[g['e'],g['h'][-300:]])
  # docked somewhere that isn't a power's station: the dock tab lists each power
  g=await J("(()=>{const P=S.player,s0=P.sector,fp=Object.keys(S.stations).find(k=>!FAC_IDS.includes(S.stations[k].owner));P.sector=fp;let h='';try{h=allegianceHtml(P)}finally{P.sector=s0}return JSON.stringify({fp,h})})()")
  K.check('elsewhere, the dock Allegiance tab lists audiences with each power','Audiences with the powers' in g['h'] and 'Requested at' in g['h'],[g['fp'],g['h'][:700]])
pkit_run(body,gport='hp',gfac='halcyon')
