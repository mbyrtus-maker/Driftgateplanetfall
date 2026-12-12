# A guest through the real galaxy server (pkit.py): Act II "The record", step by step (Matt, 12 Dec 2026: "Doesn't say how to
# survey or when its completed, no info on how to find a ruin, no idea what 'watch who comes for it' is"; src/persist/1088_storyhow.js).
# A Scout surveys a solid world and finds a ruin from low, a Medium Miner digs it out with its laser through the core cut, the
# artifact is sold (and a collector named), a chart, on-foot gear and a tram ride count, and the journal says how for each step.
#   python3 tools/tests/persist_act2.py     (build both copies first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
H="S.pilots.clipid1"
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  async def GJ(js):return json.loads(await K.G(js))
  # the guest at Pilot level 5 with Act I done, so Act II is the open act; cash for the chart and the gear
  await K.Hh(f"(()=>{{const P={H};const X=pxOf(P);X.plv=5;const St=stOf(P);for(const s of ACTS[0].steps)St.done[s[0]]=S.T;St.acts[1]=S.T;runAs('clipid1',()=>devLedger(()=>{{P.credits+=20000}}));return 1}})()")
  await K.wait(2500)
  # into a Scout at the dock, then out into flight
  await K.Hh(f"(()=>{{const P={H};P.cls='scout';P.fit=null;fitOf(P);return 1}})()");await K.wait(2500)
  await K.G("(()=>{S.player.cls='scout';S.player.fit=null;fitOf(S.player);return 1})()")
  await K.undock();await K.wait(2000)
  g=await GJ("JSON.stringify({sec:S.player.sector,d:S.player.docked,cls:S.player.cls,pf:pfSolid(S.player.sector)})");print('guest:',g)
  K.check('the guest flies a Scout in a system with a solid world',g['pf'] and g['cls'] in ('scout','scout2','vesper'),g)
  sid=g['sec']
  # ---- the journal before: each open step says how
  j=await K.G("stHtml(S.player)")
  for k in ('inside the ring marked on your HUD','core cut','who will fly out in person','back way in','gunsmith or the outfitter','City size or bigger'):
    K.check('journal says how: '+k,k in j,'')
  K.check('journal: progress lines (no deposits, no ruins yet)','No deposits surveyed yet' in j and 'No ruins found yet' in j,'')
  K.check('journal: names the colonies with a tram, or says walking a street counts','Colonies with a tram:' in j or 'walking any colony' in j,'')
  # (the test swaps hulls by hand, which the ledger counts as hulls made or lost: measure from after each swap)
  await K.Hh("(()=>{S.ledger0=ledger();return 1})()")
  await K.ledger('in flight in a Scout')
  # ---- 1. survey: hold the Scout 250 m over the ground, 600 m from an uncharted deposit
  s=await HJ(f"(()=>{{try{{prInit()}}catch(e){{}}const L=prSites({json.dumps(sid)}).filter(s=>!s.rev&&!s.m);const s=L[0];if(!s)return JSON.stringify({{none:1}});return JSON.stringify({{i:s.i,x:s.x,z:s.z}})}})()")
  K.check('an uncharted deposit on the world',s.get('i') is not None,s)
  async def hold(x,z,agl,look=None):
    lk='null' if look is None else json.dumps(look)
    await K.G(f"""(()=>{{clearInterval(window.__hold);const p=W.player;const sid=W.sid;window.__hold=setInterval(()=>{{const y=PF.Y+pfH(sid,{x},{z})+{agl};p.x={x};p.y=y;p.z={z};p.vx=p.vy=p.vz=0;const L={lk};
      if(L){{const ty=PF.Y+pfH(sid,L[0],L[1])+(L[2]||0);qLook(L[0]-p.x,ty-p.y,L[1]-p.z,0,1,0,p.q);qNorm(p.q)}}}},30);return 1}})()""")
  await hold(s['x']+600,s['z'],250)
  await K.wait(4500)
  h=await HJ(f"(()=>{{const P={H},st=ACTS[1].steps.find(s=>s[0]==='ii_survey');return JSON.stringify({{svd:(P.svd||[]).length,rp:!!MP.rp.clipid1,pf:pfIn(MP.rp.clipid1),agl:Math.round(MP.rp.clipid1.y-PF.Y-pfH({json.dumps(sid)},MP.rp.clipid1.x,MP.rp.clipid1.z)),check:!!st[3](P),done:!!stOf(P).done.ii_survey}})}})()")
  K.check('the server surveys for the guest\'s Scout and the step counts',h['svd']>=1 and h['check'],h)
  await K.ledger('after the survey')
  # ---- 2. find a ruin: 250 m up, 800 m from a Small ruin
  r=await HJ(f"(()=>{{const s=ruL().find(s=>s.sid==={json.dumps(sid)}&&!s.spent&&!s.pool&&!s.hidden&&s.sz==='S');if(!s)return JSON.stringify({{none:1}});const q=ruPos(s);return JSON.stringify({{id:s.id,x:q.x,z:q.z,r:RU.sz[s.sz].r}})}})()")
  K.check('a Small ruin on the world',r.get('id') is not None,r)
  await hold(r['x']+800,r['z'],250)
  await K.wait(3500)
  f=await HJ(f"(()=>{{const s=ruById({r['id']});return JSON.stringify({{found:!!s.found.clipid1}})}})()")
  K.check('the server finds the ruin for the guest\'s Scout',f['found'],f)
  for i in range(10):
    await K.wait(1000)
    j=await K.G("stHtml(S.player)")
    if "Ruins you have found: Small ruin" in j:break
  K.check('journal: lists the ruin found',"Ruins you have found: Small ruin" in j,'')
  # ---- 3. dig: a Medium Miner with its laser, nose on the ruin from 200 m, F held; started at 97% (in the core cut)
  await K.Hh(f"(()=>{{const P={H};P.cls='prospector';P.fit={{cls:'prospector',w:['charge','mlaser','gun'],u:['land'],g:[1,1,1],ug:[1]}};P.mtool='mlaser';const e=MP.rp.clipid1;if(e){{e.st=fitStats(P);e.cls=P.cls;e.energy=e.st.eCap;e.hull=e.st.hull}}const s=ruById({r['id']});s.dig=.97;S.ledger0=ledger();return 1}})()")
  await K.wait(2500)
  await K.G("(()=>{S.player.cls='prospector';S.player.fit={cls:'prospector',w:['charge','mlaser','gun'],u:['land'],g:[1,1,1],ug:[1]};S.player.mtool='mlaser';return 1})()")
  await hold(r['x']+200,r['z'],40,[r['x'],r['z'],r['r']*.25])
  await K.wait(1500)
  g=await GJ("(()=>{const s=ruTarget(W.player);return JSON.stringify({tgt:s?s.id:null,ml:mtoolOf(S.player),bl:blHull(S.player.cls)})})()")
  K.check('the guest\'s laser is on the ruin',g['tgt']==r['id'],g)
  await K.G("(()=>{keys.KeyF=true;return 1})()")
  d=None
  for i in range(30):
    await K.wait(1000)
    d=await HJ(f"(()=>{{const s=ruById({r['id']}),P={H};return JSON.stringify({{dig:s.dig,core:s.core,spent:s.spent,ru:(MP.inp.clipid1||{{}}).ru||0,arts:Object.keys(P.cargo).filter(k=>/^a_/.test(k)&&P.cargo[k]>0),coreEv:stCt(P,'core')}})}})()")
    if d['spent']:break
  await K.G("(()=>{keys.KeyF=false;clearInterval(window.__hold);return 1})()")
  print('dig:',d)
  K.check('the guest\'s input carries the ruin (the server cuts it)',d['spent'] or d['ru']==r['id'],d)
  K.check('the server digs the ruin out for the guest, core intact',d['spent'] and d['core']=='ok' and d['coreEv']>=1,d)
  K.check('the ruin\'s artifact is in the guest\'s hold',len(d['arts'])>=1,d)
  await K.ledger('after the dig')
  for i in range(12):
    await K.wait(1000)
    h=await HJ(f"(()=>JSON.stringify({{dig:!!stOf({H}).done.ii_dig,survey:!!stOf({H}).done.ii_survey}}))()")
    if h['dig']:break
  K.check('Act II: the dig step is done',h['dig'],h)
  await K.ledger('before the sale')
  # ---- 4. sell the artifact at the station: the receipt names its collector
  print('docked:',await K.dock())
  art=d['arts'][0] if d['arts'] else 'a_idol'
  res=await K.act('sell',art+':1',3000)
  print('sell:',res)
  h=await HJ(f"(()=>JSON.stringify({{n:stCt({H},'artsold')}}))()")
  K.check('the artifact sale counts for the guest',h['n']>=1,(h,res))
  K.check('the receipt says who comes for it','in person' in str(res),res)
  await K.ledger('after the sale')
  # ---- 5. a chart from a lawless place's dealer stock, the way in learned; 6. on-foot gear
  pk=await K.Hh("(()=>{for(const sid in S.stations){const pl=vdPlaceK('st:'+sid);if(pl&&pl.lawless&&wkChartStock(pl).length)return 'st:'+sid}return ''})()")
  K.check('a lawless station with charts',bool(pk),pk)
  key=await K.Hh(f"wkChartStock(vdPlaceK({json.dumps(pk)}))[0].key")
  await K.Hh(f"(()=>{{bmLearn({H},{json.dumps(pk)},'rumour');return 1}})()")
  res=await K.act('wkchart',f"{pk}|~|{key}",2500);print('chart:',res)
  h=await HJ(f"(()=>JSON.stringify({{chart:stCt({H},'chart'),way:stCt({H},'bmway')}}))()")
  K.check('the chart counts for the guest',h['chart']>=1 and h['way']>=1,(h,res))
  vk=await K.Hh(f"(()=>{{const pl=vdPlaceK('st:'+{H}.sector);const it=vdStock(pl,vdVendors(pl)[1]).find(x=>x.qty!==0&&x.price<15000);return pl&&it?pl.k+'|1|'+it.key:''}})()")
  res=await K.act('vdbuy',vk,2500);print('gear:',vk,res)
  h=await HJ(f"(()=>JSON.stringify({{n:stCt({H},'ok:vdbuy')}}))()");K.check('on-foot gear counts for the guest',h['n']>=1,(h,res))
  await K.ledger('after chart and gear')
  # ---- 7. the tram (as the colony walk's tram stop sends it), and the fallback when no colony is City size
  await K.G("(()=>{stWalk('tram');return 1})()");await K.wait(2000)
  h=await HJ(f"(()=>{{const P={H},st=ACTS[1].steps.find(s=>s[0]==='ii_tram');return JSON.stringify({{n:stCt(P,'tram'),ok:!!st[3](P)}})}})()")
  K.check('the tram ride counts for the guest',h['n']>=1 and h['ok'],h)
  h=await HJ(f"""(()=>{{const P={H},st=ACTS[1].steps.find(s=>s[0]==='ii_tram'),E=stG(P).ev,t=E.tram,s0=(S.cols||[]).map(c=>c.stage);delete E.tram;E.street=1;
    (S.cols||[]).forEach(c=>c.stage=Math.min(c.stage,1));const a=!!st[3](P);(S.cols||[]).forEach((c,i)=>c.stage=s0[i]);const big=(S.cols||[]).some(c=>c.stage>=2),b=!!st[3](P);E.tram=t;return JSON.stringify({{noCity:a,withCity:big?b:false}})}})()""")
  K.check('with no City-size colony, walking a street counts for the tram step (and not when there is one)',h['noCity'] and not h['withCity'],h)
  # ---- the journal afterwards (docked: done steps ticked, the rest still say how)
  await K.wait(2500)
  j=await K.G("stHtml(S.player)")
  K.check('journal: the finished steps show done','✓ Fly a survey job' in j and '✓ Find a ruin' in j,'')
  # ======== the other acts (Matt: "check all the other acts as well")
  # Act III open: its journal lines
  await K.Hh(f"(()=>{{const P={H};pxOf(P).plv=6;const St=stOf(P);for(const s of ACTS[1].steps)St.done[s[0]]=St.done[s[0]]||S.T;St.acts[2]=S.T;return 1}})()")
  await K.wait(2500)
  j=await K.G("stHtml(S.player)")
  for k in ('drop a probe','Rig Kit in a Heavy Hauler','Prospect job','Middle and Deep bands','sealed packet'):
    K.check('Act III journal says how: '+k,k in j,'')
  # a gas probe from a guest's Scout: F under the cloud tops goes to the server, the probe falls and charts the wells for them
  await K.Hh(f"(()=>{{const P={H};P.cls='scout';P.fit=null;fitOf(P);return 1}})()");await K.wait(2000)
  await K.G("(()=>{S.player.cls='scout';S.player.fit=null;fitOf(S.player);return 1})()")
  await K.undock();await K.wait(2000)
  await K.Hh("(()=>{S.ledger0=ledger();return 1})()")
  ok=await K.goto('cv');K.check('the guest reaches the gas giant\'s system',ok,'')
  w=await HJ("(()=>{try{prInit()}catch(e){}const L=prSites('cv').filter(s=>s.b===1&&s.m&&!s.smp);const s=L[0];return JSON.stringify(s?{x:s.x,z:s.z,i:s.i}:{none:1})})()")
  K.check('a Middle-band well in the gas giant',w.get('x') is not None,w)
  await hold(w['x']+400,w['z'],-240)
  await K.wait(2500)
  g=await GJ("(()=>{const p=W.player;return JSON.stringify({pf:pfIn(p),band:prBand(p),agl:Math.round(pfAgl(p))})})()");print('in the band:',g)
  K.check('the guest\'s Scout is in the Middle band',g['band']==1,g)
  await K.G("(()=>{flashMsg=null;prKey();return 1})()")
  for i in range(10):
    await K.wait(1000)
    h=await HJ(f"(()=>{{const P={H},st=ACTS[2].steps.find(s=>s[0]==='iii_probe');return JSON.stringify({{gas:stSvd(P,true),ok:!!st[3](P)}})}})()")
    if h['ok']:break
  K.check('the server drops the guest\'s probe and charts the wells (Act III probe step)',h['ok'],h)
  await K.G("(()=>{clearInterval(window.__hold);return 1})()")
  await K.ledger('after the probe')
  # a stealth exercise's clean exit, counted on the guest's own screen, reaches the server
  await K.G("(()=>{stEv(S.player,'stclean');return 1})()");await K.wait(2500)
  h=await HJ(f"(()=>JSON.stringify({{n:stCt({H},'stclean')}}))()");K.check('a guest\'s clean stealth exercise counts on the server',h['n']>=1,h)
  # a courier hand-over now raises its tag; a capital a guest commands counts for them
  h=await HJ(f"(()=>{{const P={H},st=ACTS.flatMap(a=>a.steps).find(s=>s[0]==='vii_cap');const a=!!st[3](P);S.frigates=S.frigates||[];const t={{id:'t_test',owner:'clipid1',alive:true}};S.frigates.push(t);const b=!!st[3](P);S.frigates.splice(S.frigates.indexOf(t),1);return JSON.stringify({{before:a,with:b}})}})()")
  K.check('a capital ship a guest commands counts for Act VII',(not h['before']) and h['with'],h)
  h=await K.Hh("String(wkGive).includes('ok:wkgive')");K.check('a courier hand-over raises the story\'s tag',h,'')
  await K.Hh(f"(()=>{{const P={H};P.docked=null;return 1}})()")
pkit_run(body,gport='hp',gfac='halcyon')
