# usage: python3 tools/tests/mp_colwalk.py $PWD/index.html  (needs Playwright with Chromium; DG_OUT=<folder> keeps screenshots)
# A guest walks a colony (5 Dec 2026): the guest lands at a power's colony (the host accepts the landing, as for the hotel),
# its Overview offers the walk, it walks the Spaceport district (every public place reachable; the colony hall shut), the
# quick menu lists only what it may use, the hotel from the street takes the hotel's fee on the host, and the gate brings the
# dock back; the host lands there too and each finds the other in the cantina. Then the guest docks at the host's home station
# (a power's) and walks it: the public rooms open, the private rooms shut. Ledger exact.
import json,os
from mpkit import run,HP
J=json.dumps
OUT=os.environ.get('DG_OUT')
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  async def shot(pg,name,wait=1500):
    if OUT:
      await K.wait(wait)
      try:await pg.screenshot(path=os.path.join(OUT,name),timeout=90000)
      except Exception as e:print('  (no screenshot: %s)'%str(e)[:80],flush=True)
  await G("(()=>{htLock=function(){};return 1})()");await Hh("(()=>{htLock=function(){};return 1})()")
  # ---- the station the guest starts at (its own power's): walked as a visitor
  r=json.loads(await G("(()=>{dockTab='home';renderDock();const R=drAny(S.player);return JSON.stringify({any:!!R,owner:R&&R.owner,walk:$('dock').innerHTML.includes('data-act=\"depotwalk\"')})})()"))
  chk('a power\'s station offers the walk',r['any'] and r['walk'],r)
  m=await G("(()=>{try{dockClick('depotwalk','');return LR?'in':dockErr}catch(e){return 'err '+e.stack}})()");await K.wait(2500)
  r=json.loads(await G("(()=>{const H=LR;if(!H)return '{}';const rc=iwReach(H);return JSON.stringify({role:H.role,style:H.Pl.S.key,rooms:rc.rooms,open:H.st.filter(s=>!s.shut&&!s.kiosk).map(s=>s.id)})})()"))
  chk('the guest walks the station it starts at (a freeport or its power\'s): the concourse, tavern and market public, the private rooms shut',m=='in' and r.get('role')=='guest' and r['style'] in('varkesh','freeport') and all(k in r['rooms'] for k in('hangar','conc','tavern','market')) and not any(k in r['rooms'] for k in('office','cc')) and all(k in r['open'] for k in('term','jobs','mkt','news')),r)
  await G("(()=>{const H=LR,R=H.Pl.rooms.conc;H.x=0;H.z=R.z1-3;H.y=0;H.yaw=Math.PI;H.pitch=0;H.room='conc';return 1})()");await shot(K.C,'s3_guest_in_a_station_concourse.png')
  await G("(()=>{lrLeave(true);return 1})()");await K.wait(500)
  await K.undock();await K.wait(1500)
  sid=await Hh("(()=>{const c=(S.cols||[]).find(c=>FAC_IDS.includes(c.owner)&&!hostile(S.pilots.clipid1.sworn||'player',c.owner))||(S.cols||[])[0];return c.sid})()")
  cid=await Hh("(()=>(S.cols||[]).find(c=>c.sid===%s).id)()"%J(sid));print('colony',sid,cid,flush=True)
  chk('the guest reaches the colony\'s system',await K.goto(sid),sid)
  await Hh("(()=>{const P=%s;P.credits=Math.max(P.credits,500);return 1})()"%HP);await K.wait(1500)
  await G("(()=>{const c=coById(%d);const q=coPos(c),p=W.player;p.x=q.x;p.y=q.y+20;p.z=q.z;p.vx=p.vy=p.vz=0;return 1})()"%cid);await K.wait(1500)
  await G("(()=>{coDockNow(coById(%d));return 1})()"%cid);await K.wait(2500)
  r=json.loads(await Hh("JSON.stringify({d:%s.docked,col:%s.colId})"%(HP,HP)));chk('the host accepts the guest\'s landing',r['d']=='col' and r['col']==cid,r)
  r=json.loads(await G("(()=>{dockTab='home';renderDock();return JSON.stringify({walk:$('dock').innerHTML.includes('data-act=\"colwalk\"'),hotel:$('dock').innerHTML.includes('data-act=\"hotel\"')})})()"))
  chk('the guest\'s colony dock offers the walk beside the hotel',r['walk'] and r['hotel'],r)
  m=await G("(()=>{try{dockClick('colwalk','');return LR?'in':dockErr}catch(e){return 'err '+e.stack}})()");await K.wait(3000)
  r=json.loads(await G("(()=>{const H=LR;if(!H)return '{}';const rc=iwReach(H);return JSON.stringify({role:H.role,dist:H.dist,rooms:rc.rooms,miss:rc.miss.filter(id=>{const s=H.st.find(s=>s.id===id);return!(s&&/^backroom/.test(s.room||''))}),shut:H.st.filter(s=>s.shut).map(s=>s.id).sort(),fast:lrFastList(H).map(s=>s.id)})})()"))
  ADM=sorted(['admin','acrew','ajobs','aup','astore'])
  chk('the guest walks the colony\'s streets; the colony hall is shut to it and off its quick menu',m=='in' and r.get('role')=='guest' and 'cantina' in r['rooms'] and 'admin' not in r['rooms'] and sorted(r['miss'])==ADM and r['shut']==ADM and not any(a in r['fast'] for a in ADM) and 'ship' in r['fast'],r)
  await G("(()=>{const H=LR,R=H.Pl.rooms.street||H.Pl.rooms.yard;H.x=0;H.z=R.z0+3;H.y=0;H.yaw=0;H.pitch=.1;H.room=R.id;return 1})()");await shot(K.C,'s4_guest_on_a_colony_street.png',2500)
  # the host lands there too: each finds the other in the cantina
  await Hh("(()=>{const P=S.player;if(P.docked)undock();exitSector();P.sector=%s;P.docked=null;enterSector(%s);pfToSurf(W.player);const c=coById(%d);P.stand=P.stand||{};P.stand[c.owner]=30;coBuild(c);coDockNow(c);return P.docked})()"%(J(sid),J(sid),cid));await K.wait(4000)
  r=json.loads(await G("(()=>{LR.gT=-9;LR.site.refresh(LR);return JSON.stringify((LR.guests||[]).map(g=>g.name))})()"))
  chk('the guest finds the host in the cantina',r==['Hosty'],r)
  m=await Hh("(()=>{try{dockClick('colwalk','');return LR?'in':dockErr}catch(e){return 'err '+e.stack}})()");await K.wait(3000)
  r=json.loads(await Hh("JSON.stringify({in:!!LR,g:LR?(LR.guests||[]).map(g=>g.name):null})"));chk('the host, on foot, finds the guest in the cantina',r['in'] and r['g']==['Clie'],r)
  # (the user, 7 Dec 2026) the black market's hidden way in: a power's colony has a back room; the guest learns the way in for
  # itself, or the host shows it: a host who knows it, walking the same place, shows the guest (done on the host, in its name)
  r=json.loads(await Hh("(()=>{const H=LR,q=H.Pl.bmHid,pl=vdPlace(H);if(!q)return JSON.stringify({none:1,pl});const g=S.pilots.clipid1;if(g.bmKnown)delete g.bmKnown[pl.k];if(S.player.bmKnown)delete S.player.bmKnown[pl.k];H.bmShT=-9;bmShowTick(H);const before=bmKnown(g,pl.k);bmLearn(S.player,pl.k,'test');H.bmShT=-9;bmShowTick(H);return JSON.stringify({pk:pl.k,before,after:bmKnown(g,pl.k)})})()"))
  await K.wait(2500)
  r2=json.loads(await G("(()=>{const H=LR;H.site.refresh(H);const q=H.Pl.bmHid;return JSON.stringify({known:bmKnown(S.player,%s),hid:!!q,open:!!(q&&q.known),door:H.Pl.doors.some(d=>d.B&&/^backroom/.test(d.B.id)&&d.A.id!=='backroom_c')})})()"%J(r.get('pk'))))
  chk('a power\'s colony has a hidden back room; a host who knows the way in shows it to a guest walking the same place (the guest\'s record, its walk opens the way)',not r.get('none') and not r['before'] and r['after'] and r2['known'] and r2['hid'] and r2['open'] and r2['door'],{'host':r,'guest':r2})
  await Hh("(()=>{const H=LR,R=H.Pl.rooms.cantina;H.x=R.x0+2;H.z=(R.z0+R.z1)/2-3;H.y=0;H.yaw=1.3;H.pitch=-.05;H.room='cantina';return 1})()");await shot(K.H,'s4_colony_cantina_with_a_guest.png',2000)
  # the hotel from the street
  cr0=await Hh("%s.credits"%HP)
  r=json.loads(await G("(()=>{const H=LR,s=H.st.find(s=>s.hotel);H.x=s.x;H.z=s.z;H.y=0;H.room=s.room;lrUse();return JSON.stringify({ht:!!HT,lr:!!LR})})()"));await K.wait(2500)
  cr1=await Hh("%s.credits"%HP);chk('the hotel from the street: the hotel\'s room, its fee taken on the host',r['ht'] and not r['lr'] and abs(cr0-cr1-100)<1e-6,{'r':r,'paid':cr0-cr1})
  await G("(()=>{htLeave(true);return 1})()");await K.wait(1200)
  m=await G("(()=>{try{dockClick('colwalk','');return LR?'in':dockErr}catch(e){return 'err '+e.stack}})()");await K.wait(2000)
  r=json.loads(await G("(()=>{const H=LR,s=H.st.find(s=>s.leave);H.x=s.x;H.z=s.z;H.y=0;H.room='hall';lrUse();return JSON.stringify({out:!LR,dock:!$('dock').hidden,d:S.player.docked})})()"))
  chk('the gate to the pad brings the dock back',m=='in' and r['out'] and r['dock'] and r['d']=='col',r)
  await G("(()=>{undock();return 1})()");await K.wait(3000)
  r=json.loads(await Hh("JSON.stringify({d:%s.docked,rp:!!MP.rp.clipid1})"%HP));chk('lifting off puts the guest back in flight on the host',not r['d'] and r['rp'],r)
run(body)
