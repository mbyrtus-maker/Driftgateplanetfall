# No contradictory relations on the boards (Matt, 14 Dec 2026: "You cannot be neutral and embargoing people and you cannot be at
# war with people but maintain a tradepact."), on the galaxy server: a Neutral embargo lifts, a war ends a pact, a new embargo
# drops relations to Hostile, and a declared faction at war with a power loses its agreements with it and its trade pact tag.
#   python3 tools/tests/persist_relsane.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
HP="S.pilots.clipid1"
async def body(K):
  async def J(js):return json.loads(await K.Hh(js))
  # two powers: Neutral with an embargo, at war with a pact
  await K.Hh("(()=>{const a=pairOf('halcyon','varkesh'),b=pairOf('halcyon','ostrova');a.war=0;a.ally=0;a.emb=1;S.rel.halcyon.varkesh=S.rel.varkesh.halcyon=-3;b.war=1;b.warT=S.T;b.pact=S.T+900;return 1})()")
  await K.wait(25000)
  s=await J("JSON.stringify({e:pairOf('halcyon','varkesh').emb,p:pairOf('halcyon','ostrova').pact,c:S.chron.slice(-6).map(x=>x.msg)})")
  K.check('a Neutral embargo lifts, with a Chronicle line',not s['e'] and any('lift their embargo' in m for m in s['c']),s)
  K.check('a war ends a trade pact',not s['p'],s)
  s=await J("(()=>{const P=pairOf('varkesh','ostrova');P.war=0;P.ally=0;P.emb=0;S.rel.varkesh.ostrova=S.rel.ostrova.varkesh=5;evEmbargo('varkesh','ostrova');return JSON.stringify({v:relOf('varkesh','ostrova'),b:relBandOf('varkesh','ostrova'),e:P.emb})})()")
  K.check('declaring an embargo drops relations to Hostile',s['e'] and s['b']==1 and s['v']<=-20,s)
  # the guest heads a declared faction with a trade pact and open trade with Halcyon, then goes to war with it
  await K.Hh("(()=>{runAs('clipid1',()=>{S.player.sworn=null;S.player.decl={name:'Harbingers',T:S.T,inf:50,infV:1};S.player.props=[];S.player.deals=[{f:'halcyon',k:'tpact',x:null,until:S.T+1500},{f:'halcyon',k:'trade',x:null,until:S.T+1500},{f:'varkesh',k:'tpact',x:null,until:S.T+1500}]});return 1})()")
  await K.wait(12000)
  s=await J("JSON.stringify(%s.deals.map(d=>d.f+':'+d.k))"%HP)
  K.check('at peace the agreements stand',len(s)==3,s)
  await K.Hh("(()=>{runAs('clipid1',()=>standAdd('halcyon',-200,'test',S.player));return 1})()")
  await K.wait(12000)
  s=await J("JSON.stringify({d:%s.deals.map(d=>d.f+':'+d.k),w:pilotHostile(%s,'halcyon'),cell:relTbl(relSides(),'<span>')})"%(HP,HP))
  K.check('at war with Halcyon its agreements with Halcyon end, Varkesh\'s stand',s['w'] and s['d']==['varkesh:tpact'],s['d'])
  f=await K.G("FEED.map(x=>x.msg).filter(m=>m.includes('agreements with them end')).join('|')")
  K.check('the guest is told',"Halcyon" in f and 'trade pact' in f,f)
  m=await K.Hh("(()=>{const P=%s;const L=leaderOf('halcyon');let r;runAs('clipid1',()=>{r=audAsk(S.player,'halcyon','tpact')});return r})()"%HP)
  K.check('at war, Halcyon hears no trade pact request','hears only a ceasefire' in m,m)
pkit_run(body,gport='hp',gfac='halcyon')
