# A corvette's crew walk its bridge, and the pilot sees them (src/persist/2042_cvcrewwalk.js; Matt, 23 Dec 2026). Two guests
# docked at one station; the second joins the first's corvette crew and goes aboard at launch, in the Weapons Bay seat (as in
# persist_cvjoincrew.py). The leave-seat key stands them up on the bridge, drawn from the pilot's corvette; they walk; the pilot
# walks the bridge too and each screen has the other walking. F at the Payload Bay seat sits them there and the pilot's bridge
# names them at it; the leave-seat key twice stands them up and sits them back in the first free seat. Ledger exact.
# (Matt, 23 Dec 2026: "Fix the upper walk around on the ladder and the avatar look in the seat") The crew member climbs the
# ladder to the upper deck and the pilot, climbing too, sees them there; seated, they wear their own Character look.
#   python3 tools/tests/persist_cvcrewwalk.py     (build test/index.html first; CHROME=/opt/pw-browsers/chromium if needed)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
# keys go to the page's body, as a real key press does (the window's capture listeners first)
def KEY(code):return f"(()=>{{document.body.dispatchEvent(new KeyboardEvent('keydown',{{code:'{code}',bubbles:true}}));setTimeout(()=>document.body.dispatchEvent(new KeyboardEvent('keyup',{{code:'{code}',bubbles:true}})),60);return 1}})()"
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
  check('the Home tab offers "Join Clie\'s crew"',h['b'] and "Join Clie's crew" in h['b'] and '2 ' in h['b'],h)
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
  def HOLD(code,ms):return f"(()=>{{document.body.dispatchEvent(new KeyboardEvent('keydown',{{code:'{code}',bubbles:true}}));setTimeout(()=>document.body.dispatchEvent(new KeyboardEvent('keyup',{{code:'{code}',bubbles:true}})),{ms});return 1}})()"
  out=os.environ.get('DG_OUT','/tmp')
  await G2("(()=>{lkSet({g:'f',a:4,h:10,s:'face1',c:'horns'});return 1})()")
  mk=await G2("(()=>{const c=Object.keys(KEY_DEF).find(k=>k==='cvleave');return KEY_DEF.cvleave==='Minus'?'Minus':KEY_DEF.cvleave})()")
  await G2("(()=>{MP.cvcs.t=0;return 1})()")
  await G2(KEY(mk));await K.wait(2500)
  r=await HJ("JSON.stringify(MP.cvcrew.clipid2.i)")
  g=await G2J("JSON.stringify({wk:MP.cvcs&&MP.cvcs.wk?[MP.cvcs.wk.x,MP.cvcs.wk.z]:null,fit:!!(MP.cvcfit&&MP.cvcfit.p_clipid1&&MP.cvcfit.p_clipid1.cvm),on:!!cvcwOn(),err:(window.__dgErr||[]).map(e=>e.where+':'+e.msg)})")
  check('the leave-seat key stands the crew up on the bridge beside their seat',r==-1 and g['wk'] and abs(g['wk'][1]+4.05)<.2 and g['fit'] and g['on'],[r,g])
  await G2(HOLD('KeyW',1000));await K.wait(1800)
  g2=await G2J("JSON.stringify({wk:[MP.cvcs.wk.x,MP.cvcs.wk.z],err:(window.__dgErr||[]).map(e=>e.where+':'+e.msg)})")
  r=await HJ("JSON.stringify(MP.cvwalk&&MP.cvwalk.clipid2?[MP.cvwalk.clipid2.x,MP.cvwalk.clipid2.z,MP.cvwalk.clipid2.own]:null)")
  check('W walks them across the deck, and the server knows where they stand',g2['wk'][1]>g['wk'][1]+.3 and r and r[2]=='clipid1' and abs(r[1]-g2['wk'][1])<.3,[g['wk'],g2,r])
  check('the crew\'s screen draws the deck with no errors',not [e for e in g2['err'] if 'mp3' not in e],g2['err'])
  # the pilot walks the bridge too
  m=await G("(()=>{flash(cvBrEnter());return W.cvBr?'walk':'no'})()")
  await K.wait(2500)
  o=await G("(()=>JSON.stringify({P:MP.cvwk&&MP.cvwk.P?Object.values(MP.cvwk.P).map(n=>[n.pid,n.name,Math.round(n.x*10)/10,Math.round(n.z*10)/10]):null,n:cvcwPeers(0).length}))()")
  o=json.loads(o)
  check('the pilot, walking the bridge, sees the crew member walking there',m=='walk' and o['P'] and o['P'][0][0]=='clipid2' and o['n']==1,o)
  for _ in range(8):
    g=await G2J("JSON.stringify({P:MP.cvwk&&MP.cvwk.P?Object.values(MP.cvwk.P).map(n=>[n.pid,n.name,n.x,n.z]):null})")
    if g['P']:break
    await K.wait(700)
  check('the crew member sees the pilot walking',g['P'] and any(p[0]=='clipid1' for p in g['P']),g)
  await G("(()=>{const B=W.cvBr;B.x=1.2;B.z=-2.2;B.yaw=-.46;B.pitch=-.08;return 1})()")
  await G2("(()=>{const B=MP.cvcs.wk;B.x=-1.6;B.z=3.4;B.yaw=Math.PI-.5;B.pitch=-.1;return 1})()")
  await K.wait(2000)
  o=await G("(()=>JSON.stringify({L:cvcwPeers(W.cvBr.lv).map(n=>[n.pid,Math.round(n.tx*10)/10,Math.round(n.tz*10)/10,n.walk]),age:MP.cvwk?Math.round(performance.now()-MP.cvwk.at):null,wk:!!WKP.ready,lk:typeof WKLOOK!=='undefined'&&WKLOOK.on}))()")
  o=json.loads(o)
  check('the pilot has the crew member where they stand',o['L'] and abs(o['L'][0][1]+1.6)<.3 and abs(o['L'][0][2]-3.4)<.3,o)
  await K.wait(3000)
  await K.C2.screenshot(path=os.path.join(out,'cvcrewwalk_crew.png'))
  await K.C.screenshot(path=os.path.join(out,'cvcrewwalk_pilot.png'))
  # F at the Payload Bay seat sits them there; the pilot's bridge names them at it
  ak=await G2("keyPh('act')")
  # the ladder: F at its foot climbs to the upper deck; the pilot climbs too and sees them there
  await G2("(()=>{const B=MP.cvcs.wk;B.x=2.0;B.z=-1.9;B.yaw=Math.PI;return 1})()");await K.wait(600)
  await G2(KEY(ak))
  for _ in range(30):
    await K.wait(1000)
    u=await G2J("JSON.stringify({lv:MP.cvcs.wk&&(MP.cvcs.wk.lv||0),cy:MP.cvcs.wk&&MP.cvcs.wk.cy,cl:!!(MP.cvcs.wk&&MP.cvcs.wk.climb)})")
    if u.get('lv')==1 and not u['cl']:break
  r=await HJ("JSON.stringify(MP.cvwalk&&MP.cvwalk.clipid2?MP.cvwalk.clipid2.lv:null)")
  check('F at the ladder climbs the crew member to the upper deck',u.get('lv')==1 and r==1,[u,r])
  await G("(()=>{const B=W.cvBr;B.x=2.0;B.z=-1.9;B.lv=0;B.cy=0;cvUpClimb(1);return 1})()")
  for _ in range(30):
    await K.wait(1000)
    o=await G("JSON.stringify({lv:W.cvBr.lv||0,cl:!!W.cvBr.climb,n:cvcwPeers(1).map(n=>n.pid)})")
    o=json.loads(o)
    if o.get('lv')==1 and not o['cl']:break
  await K.wait(1500)
  o=json.loads(await G("JSON.stringify({lv:W.cvBr.lv||0,n:cvcwPeers(1).map(n=>n.pid)})"))
  check('the pilot, upstairs too, sees them on the upper deck',o.get('lv')==1 and 'clipid2' in o['n'],o)
  await G2("(()=>{const B=MP.cvcs.wk;B.x=-1.2;B.z=-4.6;B.yaw=0;return 1})()")
  await G("(()=>{const B=W.cvBr;B.x=1.4;B.z=0.6;B.yaw=Math.PI+.35;B.pitch=-.1;return 1})()");await K.wait(3000)
  await K.C.screenshot(path=os.path.join(out,'cvcrewwalk_upper.png'))
  # down again: F at the ladder's top
  await G2("(()=>{const B=MP.cvcs.wk;B.x=2.05;B.z=-2.3;B.yaw=Math.PI;return 1})()");await K.wait(600)
  await G2(KEY(ak))
  for _ in range(30):
    await K.wait(1000)
    u=await G2J("JSON.stringify({lv:MP.cvcs.wk&&(MP.cvcs.wk.lv||0),cl:!!(MP.cvcs.wk&&MP.cvcs.wk.climb)})")
    if u.get('lv')==0 and not u['cl']:break
  check('F at the ladder\'s top climbs them back down to the bridge',u.get('lv')==0 and not u['cl'],u)
  await G("(()=>{const B=W.cvBr;B.climb=null;B.lv=0;B.cy=0;B.x=1.2;B.z=-2.2;return 1})()")
  await G2("(()=>{const B=MP.cvcs.wk;B.x=2.6;B.z=-1.6;B.yaw=Math.PI/2;return 1})()");await K.wait(600)
  await G2(KEY(ak));await K.wait(2500)
  r=await HJ("JSON.stringify(MP.cvcrew.clipid2.i)");g=await G2J("JSON.stringify({i:MP.cvcs.i,wk:!!MP.cvcs.wk})")
  check('F at the Payload Bay seat sits them in it',r==1 and g['i']==1 and not g['wk'],[r,g])
  await K.wait(2500)
  lab=await G("(()=>{const s=cvBrStations(S.player).find(x=>x.i===1&&x.seat);return s?s.sub:'none'})()")
  check('the pilot\'s bridge names the crew member at that seat, not "AI gunner"','Clue' in lab and 'AI gunner' not in lab,lab)
  await G("(()=>{const B=W.cvBr;B.x=.6;B.z=-2.6;B.yaw=1.4;B.pitch=-.12;return 1})()");await K.wait(1200)
  await K.C.screenshot(path=os.path.join(out,'cvcrewwalk_pilot_seat.png'))
  o=json.loads(await G("JSON.stringify({sat:(CVCW.sat||[]).map(x=>[x.pid,x.s.i]),lk:!!cvcwFig('clipid2').F.L.lk,b:cvcwFig('clipid2').b})"))
  check('seated, the crew member wears their own Character look, not the AI gunner\'s',['clipid2',1] in o['sat'] and o['lk'] and o['b']==1,o)
  # stand up, then the leave-seat key sits them back in the first free seat
  await G2("(()=>{MP.cvcs.t=0;return 1})()")
  for _ in range(4):
    await G2(KEY(mk));await K.wait(1500)
    w1=await G2J("JSON.stringify({wk:!!(MP.cvcs&&MP.cvcs.wk),why:window.__fl||''})")
    if w1['wk']:break
  await G2(KEY(mk));await K.wait(2500)
  r=await HJ("JSON.stringify(MP.cvcrew.clipid2.i)");g=await G2J("JSON.stringify({i:MP.cvcs.i,wk:!!MP.cvcs.wk})")
  check('standing up and the leave-seat key again sits them in the first free seat',w1['wk'] and r==0 and g['i']==0 and not g['wk'],[w1,r,g])
pkit_run(body,gcls='interceptor',gfac='halcyon',gport='mw',two={'fac':'halcyon','cls':'interceptor','port':'mw'})
