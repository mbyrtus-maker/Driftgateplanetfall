# A guest through the real galaxy server (pkit.py): the hack practice console (Matt, 13 Dec 2026; src/persist/1433_hackpract.js).
# The hotel room's console offers it (key 3); a Depot's or Station's Quarters has a console of its own. Each hack (door lock,
# alarm panel, security console, robot relays, torch cut) is played to a win and a loss, with nothing sent to the server and
# nothing changed in the galaxy (the ledger stays exact); only a win's story tag (Act I's "Crack a hack at a practice console") goes to the server.
#   python3 tools/tests/persist_hackpract.py     (build the persistent copy first; SHOTS=dir saves screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
SHOTS=os.environ.get('SHOTS','')
KEY="(k=>{document.body.dispatchEvent(new KeyboardEvent('keydown',{code:k,bubbles:true}));document.body.dispatchEvent(new KeyboardEvent('keyup',{code:k,bubbles:true}))})"
OUT="(()=>{try{if(HT)htLeave(true)}catch(e){}try{lrLeave&&lrLeave()}catch(e){}if(LR)try{LR=null}catch(e){}return 1})()"
ST="JSON.stringify({ht:HT&&HT.panel,lr:LR&&LR.panel,mode:HKS.mode,kind:HKS.kind,res:HKS.res,Q:HKS.Q&&{tries:HKS.Q.tries,moves:HKS.Q.moves,n:HKS.Q.code&&HKS.Q.code.length,d:HKS.Q.d,len:HKS.Q.len},st:HKS.st})"
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  async def shot(n):
    if SHOTS:
      os.makedirs(SHOTS,exist_ok=True);await K.C.screenshot(path=os.path.join(SHOTS,n+'.png'))
  async def keys(*ks):
    for k in ks:await K.G("(()=>{"+KEY+"("+json.dumps(k)+");return 1})()")
  async def code_solve():
    await K.G("(()=>{for(const d of HKS.Q.code)("+KEY[1:-1]+")('Digit'+d);return 1})()")
  K.C.on('response',lambda r:print('404',r.url) if r.status==404 else None)
  sent=await K.G("(()=>{window.__hkN=0;const o=netSend;netSend=function(m){if(m&&/hk/.test(JSON.stringify(m)))window.__hkN++;return o.apply(this,arguments)};return 1})()")
  r=await HJ("""(()=>{const P=S.pilots.clipid1;let c=(S.cols||[]).find(c=>c.sid===P.sector)||(S.cols||[])[0];if(!c)return JSON.stringify({none:1});
    runAs('clipid1',()=>devLedger(()=>{P.credits+=5000}));P.docked='col';P.colId=c.id;return JSON.stringify({col:c.id})})()""")
  K.check('a colony for the guest',r.get('col') is not None,r)
  await K.wait(2500)
  await K.G(f"(()=>{{S.player.docked='col';S.player.colId={json.dumps(r['col'])};return 1}})()")
  # ---- the hotel room: the console's third choice
  g=await GJ("(()=>{let m='';try{m=htEnter()}catch(e){m='ERR '+e.message}if(!HT)return JSON.stringify({no:m});const s=htPlan(HT.li).st.find(s=>s.id==='con');HT.x=s.x;HT.z=s.z;HT.on='g';HT.y=0;HT.yaw=Math.atan2(HT.L.desk.x-s.x,HT.L.desk.z-s.z);htUse();const el=document.getElementById('htMenu');return JSON.stringify({panel:HT.panel,btn:!!(el&&el.querySelector('[data-ht=\"hkp\"]')),sub:s.sub,fast:HT_FN.con[1]})})()")
  K.check('the hotel console offers Hack practice',g.get('panel')=='menu' and g.get('btn') and 'hack practice' in g.get('sub','') and 'hack practice' in g.get('fast',''),g)
  await K.G("(()=>{const o=htLeave;window.__hl=[];htLeave=function(){__hl.push(JSON.stringify({d:S.player.docked,c:S.player.colId,dock:!document.getElementById('dock').hidden,W:!!W.player,dead:W.dead,sid:W.sid})+new Error().stack.replace(/http[^)]*index.html[^:]*:/g,"").slice(0,1500));return o.apply(this,arguments)};return 1})()")
  await shot('1_hotel_console_menu')
  await keys('Digit3')
  g=await GJ(ST);K.check('key 3: the practice list',g['ht']=='hkp' and g['mode']=='list',g)
  await shot('2_hotel_practice_list')
  # door lock, tier 1: solved by its code
  await keys('Digit1');g=await GJ(ST);K.check('1: a door lock, a 3-symbol code, 5 tries',g['mode']=='code' and g['kind']=='door' and g['Q']['n']==3 and g['Q']['tries']==5,g)
  await keys('Digit1','Digit2','Digit3');await shot('3_hotel_door_lock_try')
  await code_solve();g=await GJ(ST);K.check('the right code cracks it, and the tally counts it',g['res'] and g['res']['won'] and g['st']['door']['won']==1,g)
  await shot('4_hotel_door_lock_done')
  await K.wait(2500)
  h=await HJ("(()=>{const P=S.pilots.clipid1;const st=ACTS[0].steps.find(s=>s[0]==='i_hackp');return JSON.stringify({n:stCt(P,'hackp'),check:!!(st&&st[3](P))})})()")
  K.check('the server counts the win for Act I\'s practice step',h['n']>=1 and h['check'],h)
  # a loss: tier 3 with the kit and the drone (more tries), then wrong guesses until it runs out
  await keys('Escape')
  print('HL',await K.G("JSON.stringify(window.__hl)"))
  await K.G("(()=>{hkpAct('hkp:tier:2');hkpAct('hkp:kit');hkpAct('hkp:drone');return 1})()")
  await keys('Digit2');g=await GJ(ST);K.check('alarm panel, tier 3 with a kit and the drone: 5 symbols, 7+2+1 tries',g['kind']=='alarm' and g['Q']['n']==5 and g['Q']['tries']==10,g)
  await K.G("(()=>{const c=HKS.Q.code,w=c.map(d=>d%4+1);for(let i=0;i<12&&!HKS.res;i++)for(const d of w)("+KEY[1:-1]+")('Digit'+d);return 1})()")
  g=await GJ(ST);K.check('out of tries: failed, nothing else happens',g['res'] and not g['res']['won'] and g['st']['alarm']['lost']==1 and g['ht']=='hkp',g)
  await shot('5_hotel_alarm_failed')
  # the security console: a tier harder (capped at tier 3)
  await K.G("(()=>{hkpAct('hkp:back');hkpAct('hkp:tier:0');hkpAct('hkp:kit');hkpAct('hkp:drone');return 1})()")
  await keys('Digit3');g=await GJ(ST);K.check('security console at tier 1 plays as tier 2 (4 symbols, 6 tries)',g['kind']=='sec' and g['Q']['n']==4 and g['Q']['tries']==6,g)
  await code_solve();g=await GJ(ST);K.check('security console cracked',g['res'] and g['res']['won'],g)
  # the robot's relays: its own solution, pressed on the number keys
  await keys('Escape','Digit4');g=await GJ(ST);K.check('4: the robot service port',g['mode']=='robot' and g['Q']['moves']>=6,g)
  await shot('6_hotel_robot_port')
  await K.G("(()=>{for(const k of HKS.Q.sol.slice())("+KEY[1:-1]+")('Digit'+(k+1));return 1})()")
  g=await GJ(ST);K.check('working the right relays shuts it off',g['res'] and g['res']['won'],g)
  await shot('7_hotel_robot_done')
  # the torch: hold the button and follow the line (moved along it frame by frame, as a mouse would)
  await keys('Escape','Digit5');g=await GJ(ST);K.check('5: the torch on a plain lock',g['mode']=='torch' and g['Q']['len']>3,g)
  await K.G("(()=>{const Q=HKS.Q;Q.trig=true;let d=0;window.__hkT=setInterval(()=>{if(!HKS.Q||HKS.res){clearInterval(window.__hkT);return}Q.aim=hkpCutAt(Q,Q.d+.05)},30);return 1})()")
  await K.wait(3000);await shot('8_hotel_torch_cutting')
  for i in range(30):
    if await K.G('!!HKS.res'):break
    await K.wait(1000)
  g=await GJ(ST);K.check('tracing the line cuts it through',g['res'] and g['res']['won'] and g['Q']['d']>=g['Q']['len'],g)
  await K.G("(()=>{hkpAct('hkp:again');HKS.Q.trig=true;HKS.Q.aim=[0,0.05];return 1})()");await K.wait(1500)
  g=await GJ(ST);K.check('off the line, the torch does not cut',g['Q']['d']==0 and not g['res'],g)
  await keys('KeyF');g=await GJ(ST);K.check('F closes the practice',not g['ht'],g)
  await K.G(OUT)
  # ---- a Station's or Depot's Quarters: its own console
  g=await HJ("(()=>{const P=S.pilots.clipid1;delete P.colId;const R=S.stations[P.sector];P.docked=R&&R.hull>0?'station':null;return JSON.stringify({sec:P.sector,R:R&&{owner:R.owner,kind:R.kind,pst:!!R.pst}})})()")
  print('station',g)
  await K.wait(2500)
  await K.G("(()=>{S.player.docked='station';delete S.player.colId;return 1})()")
  m=await K.G("(()=>{try{dockClick('depotwalk','');return LR?'in':dockErr}catch(e){return 'err '+e.stack}})()")
  await K.wait(2500)
  g=await GJ("(()=>{if(!LR)return JSON.stringify({no:1});const s=LR.st.find(s=>s.id==='hkp'),R=LR.Pl.rooms.bed;return JSON.stringify({s:s&&{x:s.x,z:s.z,room:s.room,perm:s.perm,shut:!!s.shut},bed:R&&[R.x0,R.x1,R.z0,R.z1],con:LR.Pl.props.filter(p=>p.k==='console'&&R&&p.x>R.x0&&p.x<R.x1&&p.z>R.z0&&p.z<R.z1).length})})()")
  K.check('the Quarters has a Hack practice console',m=='in' and g.get('s') and g['s']['room']=='bed' and g['con']>=1,{'walk':m,**g})
  if g.get('s'):
    g=await GJ("(()=>{const s=LR.st.find(s=>s.id==='hkp');LR.x=s.x;LR.z=s.z;LR.y=s.y;LR.room=s.room;LR.yaw=Math.atan2(s.a[0]-s.x,s.a[1]-s.z);LR.pitch=-.08;cam.snap=true;return JSON.stringify({near:(lrNear()||{}).id})})()")
    K.check('standing at it, F uses it',g.get('near')=='hkp',g)
    await K.G("(()=>{const s=LR.st.find(s=>s.id==='hkp'),sv=[LR.x,LR.z];LR.z=s.z-3.5;LR.x=s.x+1.5;LR.yaw=Math.atan2(s.a[0]-LR.x,s.a[1]-LR.z);LR.pitch=-.1;cam.snap=true;window.__sv=sv;return 1})()")
    await K.wait(800);await shot('9a_quarters_room')
    await K.G("(()=>{LR.x=__sv[0];LR.z=__sv[1];const s=LR.st.find(s=>s.id==='hkp');LR.yaw=Math.atan2(s.a[0]-LR.x,s.a[1]-LR.z);LR.pitch=-.08;cam.snap=true;return 1})()")
    await K.wait(800);await shot('9_quarters_console')
    await keys('KeyF');g=await GJ(ST);K.check('F opens the practice list on foot',g['lr']=='hkp' and g['mode']=='list',g)
    await K.C.click('#lrMenu [data-lr="hkp:go:robot"]');g=await GJ(ST);K.check('clicking a hack starts it',g['mode']=='robot',g)
    await K.C.click('#lrMenu [data-lr="hkp:reveal"]');g=await GJ(ST);K.check('Give up shows an answer',g['res'] and not g['res']['won'],g)
    await shot('10_quarters_robot_reveal')
    await keys('Escape','Escape');g=await GJ(ST);K.check('Esc back to the list, then closed',not g['lr'],g)
  await K.G(OUT)
  K.errs[:]=[e for e in K.errs if 'Failed to load resource' not in e]
  n=await K.G("window.__hkN");K.check('nothing else was sent to the server',n<=0,n)
pkit_run(body,gport='hp')
