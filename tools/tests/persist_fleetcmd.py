# A guest through the real galaxy server (pkit.py): the Command screen's fleet groups (Matt, 13 Dec 2026). src/persist/1490_fleetcmd.js.
#   python3 tools/tests/persist_fleetcmd.py     (build the persistent copy first; FG_SHOTS=dir saves screenshots)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
SHOTS=os.environ.get('FG_SHOTS','')
async def shot(K,name):
  if SHOTS:
    os.makedirs(SHOTS,exist_ok=True);await K.C.screenshot(path=os.path.join(SHOTS,name+'.png'))
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  async def click(sel):
    await K.G("(()=>{const b=document.querySelector(%s);if(!b)throw new Error('no '+%s);b.click();return 1})()"%(json.dumps(sel),json.dumps(sel)));await K.wait(1500)
  async def pick(sel,val):
    await K.G("(()=>{const s=document.querySelector(%s);s.value=%s;s.dispatchEvent(new Event('change',{bubbles:true}));return 1})()"%(json.dumps(sel),json.dumps(val)));await K.wait(1500)
  GRP="(()=>{const L=(S.fgrp||{}).clipid1||[];return JSON.stringify(L.map(g=>({id:g.id,name:g.name,mem:g.mem,where:g.where,sys:g.sys,ord:g.ord,gd:g.gd})))})()"
  await K.Hh("(()=>{FG.hop=2;return 1})()")
  await K.G("(()=>{if(S.player.docked)undock();return 1})()");await K.wait(3000)
  home=await K.G("S.player.sector")
  nb=await K.G("(()=>{const nb=(NEIGH[S.player.sector]||[]).find(s=>!S.stations[s]&&DEF[s]&&DEF[s].kind!=='brood'&&!(S.sectors[s]&&S.sectors[s].brood));return nb||'none'})()")
  # the guest's depot there is built before it arrives, so its screen has the depot to dock at
  await K.Hh("(()=>{const P=S.pilots.clipid1,sid=%s;devLedger(()=>runAs('clipid1',()=>{if(!S.stations[sid])depMake(P,sid,stationSite(sid),{},{})}));return 1})()"%json.dumps(nb))
  j=await K.G("(()=>{doJump(%s);return %s})()"%(json.dumps(nb),json.dumps(nb)))
  await K.wait(6000)
  K.check('the guest jumps to a quiet system',j!='none' and await K.Hh("S.pilots.clipid1.sector")==j,j)
  sid=j
  # a depot of the guest's here with two crews, and an escort of the guest's beside it
  r=await HJ("""(()=>{const P=S.pilots.clipid1,sid=P.sector;let out={};
    devLedger(()=>{runAs('clipid1',()=>{let R=S.stations[sid];if(!R)R=depMake(P,sid,stationSite(sid),{},{});R=S.stations[sid];
      R.crew=[{id:9201,name:'Kade Orr',cls:'interceptor',job:'guard'},{id:9202,name:'Mira Venn',cls:'striker',job:'idle'}];out={sid,pid:R.pid}});
      const t=makeEscort(P.faction,sid,{},'clipid1');t.name='Lancer VI';out.cap=t.id;out.side=t.side});
    const w=WORLDS[sid]||openWorld(sid);inW(w,()=>{if(!W.stationEnt)addStationEnt(S.stations[sid])});return JSON.stringify(out)})()""")
  K.check('the guest owns a depot here with two crews and an escort',r.get('pid')=='clipid1' and r.get('cap'),r)
  cap=r['cap'];capside=r['side']
  await K.wait(3000)
  # the Command screen on the guest; a new group; every ship added to it by the screen's buttons
  await K.G("(()=>{fgPanel(true);return 1})()");await K.wait(2500)
  t=await K.G("document.querySelector('#fcmPanel .fgbody').innerText")
  K.check('the Command screen lists the unassigned crews and the capital ship','Kade Orr' in t and 'Mira Venn' in t and 'Lancer VI' in t,t[:300])
  await shot(K,'1_command_empty')
  await click('#fcmPanel [data-fcm=new]')
  for i in range(3):
    await click('#fcmPanel [data-fcm=add]')
  g=json.loads(await K.Hh(GRP))
  K.check('a group formed and the three ships joined it (on the server)',len(g)==1 and len(g[0]['mem'])==3 and g[0]['where']=='follow' and g[0]['ord']=='defend',g)
  gid=g[0]['id']
  c=await HJ("(()=>{const R=S.stations[%s];return JSON.stringify(R.crew.map(c=>[c.id,c.job,c.fjob,c.fg]))})()"%json.dumps(sid))
  K.check("the crews left their jobs for the group",all(x[1]=='fleet' and x[3]==gid for x in c) and sorted(x[2] for x in c)==['guard','idle'],c)
  await K.wait(3500)
  st=await HJ("""(()=>{const w=WORLDS[%s];let o={};inW(w,()=>{const G=pilotEntIn(W,'clipid1'),L=W.ents.filter(e=>e.fleet&&e.alive);o={n:L.length,d:L.map(e=>Math.round(d3(e,G))),side:L.map(e=>e.side),cap:W.ents.filter(e=>e.tok&&e.tok.id===%d).map(e=>e.side)}});return JSON.stringify(o)})()"""%(json.dumps(sid),cap))
  K.check('the crews fly with the guest as a group',st['n']==2 and all(x=='player' for x in st['side']),st)
  K.check("the capital keeps its own side",st['cap']==[capside],st)
  await shot(K,'2_command_group')
  # Defend: a raider 1.5 km off the guest is taken on by the crews and the escort
  await K.Hh("""(()=>{const w=WORLDS[%s];inW(w,()=>{const G=pilotEntIn(W,'clipid1');const e=makeNPC('pirate','pirate','interceptor',1,{},null);e.x=G.x+1500;e.y=G.y;e.z=G.z+200;e.fgTest=1;e.ai.t=99;W.ents.push(e)});return 1})()"""%json.dumps(sid))
  await K.wait(2500)
  st=await HJ("""(()=>{const w=WORLDS[%s];const f=w.ents.find(e=>e.fgTest===1&&e.alive),L=w.ents.filter(e=>e.fleet&&e.alive);const T=S.frigates.find(t=>t.id===%d),C=T&&T.ctl;return JSON.stringify({dead:!f,crews:L.filter(e=>e.ai.tgt&&e.ai.tgt.fgTest===1).length,cap:!!(C&&C.tgt&&C.tgt.fgTest===1),foe:!!(f&&w.fgFoes&&w.fgFoes.has(f))})})()"""%(json.dumps(sid),cap))
  K.check('Defend: the crews take on a raider near the guest',st['crews']>=1 or st['dead'],st)
  K.check('Defend: the escort targets it',st['cap'] or st['dead'],st)
  await K.Hh("(()=>{const w=WORLDS[%s];for(const e of w.ents)if(e.fgTest)e.alive=false;w.ents=w.ents.filter(e=>!e.fgTest);for(const e of w.ents)if(e.fleet)e.ai.tgt=null;return 1})()"%json.dumps(sid))
  # a raider 5.5 km off, idle: Defend leaves it be; Attack my target (the guest's lock) sends them after it
  rid=await K.Hh("""(()=>{const w=WORLDS[%s];let id=0;inW(w,()=>{const G=pilotEntIn(W,'clipid1');const e=makeNPC('pirate','pirate','heavy',1,{},null);e.x=G.x-5500;e.y=G.y;e.z=G.z;e.fgTest=2;e.ai.t=99;e.npcThink0=1;W.ents.push(e);id=e.id});return id})()"""%json.dumps(sid))
  await K.wait(2500)
  st=await HJ("""(()=>{const w=WORLDS[%s];return JSON.stringify({crews:w.ents.filter(e=>e.fleet&&e.alive&&e.ai.tgt&&e.ai.tgt.fgTest===2).length})})()"""%json.dumps(sid))
  K.check('Defend: a raider 5.5 km out is left alone',st['crews']==0,st)
  await click('#fcmPanel [data-fcm=ord][data-arg$=":tgt"]')
  await K.G("(()=>{const e=W.ents.find(x=>x.id===%s);W.tgt=e?{kind:'ship',ref:e}:null;return !!e})()"%json.dumps(rid))
  await K.wait(3500)
  st=await HJ("""(()=>{const w=WORLDS[%s];const T=S.frigates.find(t=>t.id===%d),C=T&&T.ctl;return JSON.stringify({lk:(MP.fglk||{}).clipid1,crews:w.ents.filter(e=>e.fleet&&e.alive&&e.ai.tgt&&e.ai.tgt.fgTest===2).length,cap:!!(C&&C.tgt&&C.tgt.fgTest===2)})})()"""%(json.dumps(sid),cap))
  K.check("Attack my target: the guest's lock reaches the server and the group goes for it",str(st['lk'])==str(rid) and st['crews']>=1 and st['cap'],st)
  # Attack: every hostile in the system
  await click('#fcmPanel [data-fcm=ord][data-arg$=":attack"]')
  await K.G("(()=>{W.tgt=null;return 1})()");await K.wait(3000)
  st=await HJ("""(()=>{const w=WORLDS[%s];return JSON.stringify({ord:S.fgrp.clipid1[0].ord,crews:w.ents.filter(e=>e.fleet&&e.alive&&e.ai.tgt&&e.ai.tgt.fgTest===2).length})})()"""%json.dumps(sid))
  K.check('Attack: with no lock they still go for the hostile in the system',st['ord']=='attack' and st['crews']>=1,st)
  await K.Hh("(()=>{const w=WORLDS[%s];for(const e of w.ents)if(e.fgTest)e.alive=false;w.ents=w.ents.filter(e=>!e.fgTest);for(const e of w.ents)if(e.fleet)e.ai.tgt=null;return 1})()"%json.dumps(sid))
  # Spread out: they fan out on a ring round the guest
  await click('#fcmPanel [data-fcm=ord][data-arg$=":spread"]')
  for i in range(12):
    await K.wait(2500)
    st=await HJ("""(()=>{const w=WORLDS[%s];let o={};inW(w,()=>{const G=pilotEntIn(W,'clipid1');o={d:W.ents.filter(e=>e.fleet&&e.alive).map(e=>Math.round(d3(e,G)))}});return JSON.stringify(o)})()"""%json.dumps(sid))
    if len(st['d'])==2 and min(st['d'])>1600:break
  K.check('Spread out: the crews fan out away from the guest',len(st['d'])==2 and min(st['d'])>1600,st)
  # Guard the escort: take it out of the group first (a group can't guard its own ship), then pick it in Guard…
  await click('#fcmPanel [data-fcm=rm][data-arg$=":c:%d"]'%cap)
  await pick('#fcmPanel select[data-fcm=gd]','c:%d'%cap)
  g=json.loads(await K.Hh(GRP))
  K.check('Guard: the group guards the escort',g[0]['ord']=='guard' and g[0]['gd']=={'k':'c','id':cap} and len(g[0]['mem'])==2,g)
  t=await K.G("document.querySelector('#fcmPanel .fgbody').innerText")
  K.check('the screen says who it guards','Guarding Lancer VI' in t,t[t.find('ALPHA'):][:200] if 'ALPHA' in t else t[-300:])
  await shot(K,'3_command_guard')
  # Deploy to another system: the crews jump there system by system and leave this one
  await pick('#fcmPanel select[data-fcm=dep]',home)
  await K.wait(26000)
  st=await HJ("""(()=>{const R=S.stations[%s];return JSON.stringify({at:R.crew.map(c=>c.fgAt),here:WORLDS[%s].ents.filter(e=>e.fleet&&e.alive).length,where:S.fgrp.clipid1[0].where,sys:S.fgrp.clipid1[0].sys})})()"""%(json.dumps(sid),json.dumps(sid)))
  K.check('Deploy: the crews jump to the system they were sent to',st['where']=='deploy' and st['sys']==home and all(a==home for a in st['at']) and st['here']==0,st)
  # saved with the galaxy
  sv=await HJ("(()=>{const c=serialize();const R=c.stations[%s];return JSON.stringify({g:c.fgrp&&c.fgrp.clipid1&&c.fgrp.clipid1.length,mem:c.fgrp.clipid1[0].mem.length,jobs:R.crew.map(c=>c.job)})})()"%json.dumps(sid))
  K.check('the groups and the crews\' orders are in the save',sv['g']==1 and sv['mem']==2 and sv['jobs']==['fleet','fleet'],sv)
  # Stand down: the crews fly home and go back to their jobs
  await click('#fcmPanel [data-fcm=dis]')
  await K.wait(26000)
  st=await HJ("(()=>{const R=S.stations[%s];return JSON.stringify({g:(S.fgrp.clipid1||[]).length,crew:R.crew.map(c=>[c.job,c.fgAt||null,!!c.fgRet])})})()"%json.dumps(sid))
  K.check('Stand down: the crews come home to their old jobs',st['g']==0 and sorted(x[0] for x in st['crew'])==['guard','idle'] and all(x[1] is None and not x[2] for x in st['crew']),st)
  await K.G("(()=>{fgPanel(false);return 1})()")
  # the capital's bridge: a Command tab (a group with the escort in it)
  await K.G("(()=>{fgSend('new','');return 1})()");await K.wait(1500)
  g=json.loads(await K.Hh(GRP));gid=g[0]['id']
  await K.G("(()=>{fgSend('add',%s);return 1})()"%json.dumps(gid+':c:%d'%cap));await K.wait(1500)
  await K.Hh("""(()=>{const g=MP.rp.clipid1,w=worldOf(g);inW(w,()=>{const e=W.ents.find(x=>x.alive&&x.tok&&x.tok.id===%d);if(e){e.x=g.x+e.st.radius+500;e.y=g.y;e.z=g.z;e.vx=e.vy=e.vz=0}});return 1})()"""%cap)
  await K.wait(2000)
  seen=await K.G("""(()=>{const F=W.ents.find(e=>e.role==='frigate'&&e.alive&&e.tok&&e.tok.id===%d);if(!F)return 'no';window._F=F;window._pin=setInterval(()=>{const p=W.player;if(S.player.docked)return;p.x=F.x-F.st.radius-150;p.y=F.y;p.z=F.z;p.vx=F.vx;p.vy=F.vy;p.vz=F.vz},40);return 'yes'})()"""%cap)
  await K.wait(1500)
  if seen=='yes':
    await K.G("(()=>{clearInterval(_pin);enterBridge(_F);return 1})()");await K.wait(2500)
    tabs=await K.G("(()=>{if(!W.bridge)return 'no bridge';sitChair();consoleAct('tab:cmd');return [...document.querySelectorAll('#fcTabs .tab')].map(b=>b.textContent).join(',')})()")
    await K.wait(2500)
    t=await K.G("(()=>{const h=document.getElementById('fcmHost');return h?h.innerText:'none'})()")
    K.check("the capital's bridge has a Command tab showing the groups",'Command' in tabs and 'Alpha group' in t and 'Lancer VI' in t,(tabs,t[:200]))
    await shot(K,'4_bridge_command')
    await K.G("(()=>{closeConsole();exitBridge();return 1})()");await K.wait(2500)
  else:K.check('the guest sees its escort to board',False,seen)
  # a corvette's console offers the Command tab
  ok=await K.G("cvConTabs({cls:'corvette',cvm:[]}).some(x=>x[0]==='cmd')")
  K.check("a corvette's console has a Command tab",ok)
  # the office of the guest's own depot: a Command table that opens the same screen
  print('before dock:',await K.G("JSON.stringify({se:!!W.stationEnt,rec:W.stationEnt&&W.stationEnt.rec&&W.stationEnt.rec.pid,sid:W.sid,docked:S.player.docked,br:!!W.bridge})"))
  for i in range(4):
    d=await K.dock()
    if d=='station':break
    await K.wait(2500)
  m=await K.G("(()=>{try{dockClick('depotwalk','');return LR?'in':dockErr}catch(e){return 'err '+e.stack}})()");await K.wait(3000)
  st=await GJ("""(()=>{const H=LR;if(!H)return JSON.stringify({in:false});const s=H.st.find(x=>x.id==='cmdt');if(!s)return JSON.stringify({in:true,st:H.st.map(x=>x.id)});
    H.x=s.x-1.5;H.z=s.z-4.2;H.y=s.y||IW.F;H.room='office';H.yaw=-.3;H.pitch=-.3;return JSON.stringify({in:true,tbl:true,perm:s.perm||null})})()""")
  K.check('the depot office has a Command table',st.get('tbl'),(d,m,st))
  await K.wait(2500);await shot(K,'5_office_table')
  if st.get('tbl'):
    await K.G("(()=>{lrPanel('cmd');return 1})()");await K.wait(3000)
    t=await K.G("(()=>{const e=document.getElementById('lrMenu');return e&&!e.hidden?e.innerText:'none'})()")
    K.check('the Command table opens the Command screen','command table' in t.lower() and 'alpha group' in t.lower(),t[:200])
    await shot(K,'6_office_command')
    await K.G("(()=>{lrPanel(null);return 1})()")
  await K.ledger('after the fleet orders')
pkit_run(body)
