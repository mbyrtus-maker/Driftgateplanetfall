# Pilots crew a friend's corvette on the galaxy server (src/persist/1880_cvjoincrew.js; Matt, 20 Dec 2026). Two guests docked
# at one station: the first in a corvette with a Weapons Bay, a Payload Bay and a Hangar Bay. The second sees "Join <pilot>'s
# crew" on the dock's Home tab and clicks it; the first launches and the second goes with them, into the Weapons Bay seat. Their
# shots are fired on the server from that seat (the corvette's Hold Fire keeps its AI gunners quiet, so every round is the
# crew's). 9 moves them to the Payload Bay seat; the pilot taking that seat moves them back. F launches them in their own ship.
# Then the berth: the second guest flies to the corvette and presses 9, lands in its fighter berth, and 9 takes a gunner's seat.
# The pilot puts them ashore from the console. Ledger exact.
#   python3 tools/tests/persist_cvjoincrew.py     (build test/index.html first; CHROME=/opt/pw-browsers/chromium if needed)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
def KEY(code):return f"(()=>{{dispatchEvent(new KeyboardEvent('keydown',{{code:'{code}',bubbles:true}}));setTimeout(()=>dispatchEvent(new KeyboardEvent('keyup',{{code:'{code}',bubbles:true}})),60);return 1}})()"
async def body(K):
  Hh,G,check=K.Hh,K.G,K.check
  async def G2(js):return await K.C2.evaluate("c=>__dg.ev(c)",js)
  async def HJ(js):return json.loads(await Hh(js))
  async def G2J(js):return json.loads(await G2(js))
  for _ in range(60):
    if await G2("!!(typeof S==='object'&&S&&S.player&&NET.cl)"):break
    await K.wait(1000)
  await Hh("(()=>{window.__GOD={clipid1:1,clipid2:1};{const o=damageShip;damageShip=function(e){if(e&&e.rp&&window.__GOD[e.rp])return;return o.apply(this,arguments)}}return 1})()")
  m=await Hh("runAs('clipid1',()=>devCvMe('freehold',['weapons','payload','hangar']))")
  await Hh("(()=>{const P=S.pilots.clipid1;P.cvb=[null,null,['fighter','drones']];return 1})()")
  await K.wait(3000)
  st=await HJ("JSON.stringify(['clipid1','clipid2'].map(p=>[S.pilots[p].cls,S.pilots[p].docked,S.pilots[p].sector]))")
  check('both guests docked at one station, the first in a corvette',st[0][0]=='corvette' and st[0][1]=='station' and st[1][1]=='station' and st[0][2]==st[1][2],[m,st])
  # the second guest sees the corvette on the Home tab
  for _ in range(10):
    if await G2("!!(MP.cvjl&&MP.cvjl.L.some(x=>x[0]==='clipid1'))"):break
    await K.wait(1000)
  h=await G2J("(()=>{dockTab='home';renderDock();const b=$('dBody').querySelector('[data-cvj=\"clipid1\"]');return JSON.stringify({b:b?b.textContent:null,L:MP.cvjl})})()")
  check('the Home tab offers "Join Clie\'s crew"',h['b'] and "Join Clie's crew" in h['b'] and '2 gunner' in h['b'],h)
  await G2("(()=>{$('dBody').querySelector('[data-cvj=\"clipid1\"]').click();return 1})()")
  await K.wait(2500)
  r=await HJ("JSON.stringify({f:S.pilots.clipid2.cvCrewFor||null})")
  g=await G2J("JSON.stringify({err:dockErr,on:MP.cvjl&&MP.cvjl.on})")
  check('clicking it signs the second guest on',r['f']=='clipid1' and g['on']=='clipid1' and 'crew' in (g['err'] or ''),[r,g])
  await K.wait(2500)
  o=await G("(()=>{renderDock();return MP.cvcls?JSON.stringify(MP.cvcls):'none'})()")
  check('the pilot sees who signed on',"Clue" in o,o)
  # the pilot launches: the crew go with them, into the Weapons Bay seat
  await G("(()=>{dockTab='home';undock();return 1})()")
  await K.wait(5000)
  r=await HJ("JSON.stringify({d:S.pilots.clipid2.docked,seat:S.pilots.clipid2.seatId,R:MP.cvcrew&&MP.cvcrew.clipid2?{own:MP.cvcrew.clipid2.own,i:MP.cvcrew.clipid2.i}:null,rp:!!MP.rp.clipid2,cv:!!MP.rp.clipid1})")
  g=await G2J("JSON.stringify({d:S.player.docked,gs:!!W.gunseat,C:MP.cvcs?{i:MP.cvcs.i,lab:MP.cvcs.lab,n:MP.cvcs.seats.length}:null,dock:$('dock').hidden})")
  check('at launch the crew go aboard, in the Weapons Bay seat',r['d']=='turret' and r['seat']=='p_clipid1' and r['R'] and r['R']['i']==0 and not r['rp'] and r['cv'],r)
  check('the crew\'s screen is aboard, in that seat, dock closed',g['d']=='turret' and g['gs'] and g['C'] and g['C']['i']==0 and g['C']['lab'].startswith('Weapons') and g['dock'],g)
  # fire: Hold Fire keeps the AI gunners quiet; every round from the corvette is the crew's
  await Hh("(()=>{S.pilots.clipid1.cvHold=true;window.__cvS=0;{const o=cvSeatFire;cvSeatFire=function(p,G){const c0=G.cd;const r=o.apply(this,arguments);if(p&&p.rp==='clipid1'&&G.cd>c0&&G.cd>0)window.__cvS++;return r}}return 1})()")
  await G2("(()=>{keys.Space=true;return 1})()")
  await K.wait(3000)
  await G2("(()=>{keys.Space=false;return 1})()")
  n=await Hh("window.__cvS")
  check('the crew\'s shots are fired on the server from the seat',n>=2,n)
  await K.wait(1000)
  await K.C2.screenshot(path=os.path.join(os.environ.get('DG_OUT','/tmp'),'cvjoincrew_seat.png'))
  # 9: the next seat (the Payload Bay)
  await G2(KEY('Digit9'));await K.wait(2000)
  r=await HJ("JSON.stringify(MP.cvcrew.clipid2.i)");g=await G2J("JSON.stringify({i:MP.cvcs.i,lab:MP.cvcs.lab})")
  check('9 moves the crew to the Payload Bay seat',r==1 and g['i']==1 and g['lab'].startswith('Payload'),[r,g])
  # the pilot takes that seat: the crew move to a free one
  await G("(()=>{flash(cvSeatTake(1));return 1})()");await K.wait(2500)
  r=await HJ("JSON.stringify(MP.cvcrew.clipid2.i)")
  check('the pilot taking the seat moves the crew to the free Weapons Bay seat',r==0,r)
  await G("cvSeatLeave(true)");await K.wait(1000)
  c=await G("(()=>{cvConTab='crew';cvConToggle(true);cvConRender();const t=$('cvCon').textContent;cvConToggle(false);return t})()")
  check('the pilot\'s console Crew tab names the crew in their seat',('Clue' in c) and ('Put ashore' in c),c[:300])
  # F: the crew launch in their own ship
  await G2("(()=>{actPress();return 1})()");await K.wait(3000)
  r=await HJ("JSON.stringify({d:S.pilots.clipid2.docked,rp:!!MP.rp.clipid2,R:!!(MP.cvcrew&&MP.cvcrew.clipid2)})")
  g=await G2J("JSON.stringify({d:S.player.docked,gs:!!W.gunseat,C:!!MP.cvcs,alive:!!(W.player&&W.player.alive)})")
  check('F launches the crew in their own ship',r['d'] is None and r['rp'] and not r['R'] and not g['gs'] and not g['d'] and g['alive'],[r,g])
  # the berth: fly to the corvette, 9 lands, 9 takes a seat
  await K.wait(1500)
  for _ in range(6):
    ok=await G2("(()=>{const e=Object.values(W.pup||{}).find(x=>x.id==='p_clipid1');if(!e)return false;const p=W.player;p.x=e.x+120;p.y=e.y;p.z=e.z;p.vx=e.vx;p.vy=e.vy;p.vz=e.vz;return !!cvGuestCand()})()")
    if ok:break
    await K.wait(800)
  await G2(KEY('Digit9'));await K.wait(3000)
  r=await HJ("JSON.stringify({d:S.pilots.clipid2.docked,R:MP.cvcrew&&MP.cvcrew.clipid2?MP.cvcrew.clipid2.i:null})")
  check('9 beside the corvette lands in its fighter berth, as crew',r['d']=='turret' and r['R']==-1,[ok,r])
  await G2(KEY('Digit9'));await K.wait(2500)
  r=await HJ("JSON.stringify(MP.cvcrew&&MP.cvcrew.clipid2?MP.cvcrew.clipid2.i:null)");g=await G2J("JSON.stringify(MP.cvcs&&MP.cvcs.i)")
  check('from the berth, 9 takes a gunner\'s seat',r==0 and g==0,[r,g])
  # the pilot puts them ashore
  await G("(()=>{netSend({t:'cvcrewkick',pid:'clipid2'});return 1})()");await K.wait(3000)
  r=await HJ("JSON.stringify({d:S.pilots.clipid2.docked,rp:!!MP.rp.clipid2})");g=await G2J("JSON.stringify({gs:!!W.gunseat,C:!!MP.cvcs})")
  check('the pilot puts the crew ashore: they are in their own ship',r['d'] is None and r['rp'] and not g['gs'] and not g['C'],[r,g])
pkit_run(body,gcls='interceptor',gfac='halcyon',gport='mw',two={'fac':'halcyon','cls':'interceptor','port':'mw'})
