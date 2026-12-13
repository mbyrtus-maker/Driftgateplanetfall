# The security console unseals the doors (1436_secunseal.js; Matt, 13 Dec 2026: "the security console when disabled doesn't
# unseal the doors. I had to cut through all of them."), through the real galaxy server: a guest goes into a battle wreck (the
# server runs the walk for them), the alarm goes off on the server and seals every shut door; the guest walks to the security
# console and keys its code in on their own screen (the server's puzzle); every sealed door is unsealed (back to its lock) on
# the server and on the guest's screen, and a door the guest then hacks opens. Tries a few wrecks until one has a console.
#   python3 tools/tests/persist_secunseal.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
WRECK="""((pid,fac)=>{let w=null;runAs(pid,()=>{let t;devLedger(()=>{t=makeDestroyer(fac,W.sid,{})});const e=W.ents.find(x=>x.alive&&x.tok===t);w=makeWreck(e);e.alive=false;W.ents=W.ents.filter(x=>x!==e);S.frigates=S.frigates.filter(x=>x!==t)});S.ledger0=ledger();return JSON.stringify(w?{id:w.id,x:w.x,y:w.y,z:w.z,R:w.R}:null)})"""
async def body(K):
  await K.G("(()=>{if(S.player.docked){dockTab='home';undock()}return 1})()");await K.wait(4000)
  done=False
  for rep in range(8):
    w=json.loads(await K.Hh(WRECK+"('clipid1','%s')"%['varkesh','ostrova','halcyon'][rep%3]))
    if not w:continue
    await K.wait(2500)
    await K.G(f"(()=>{{const p=W.player;p.x={w['x']}+{w['R']}+60;p.y={w['y']};p.z={w['z']};p.vx=p.vy=p.vz=0;return 1}})()");await K.wait(1500)
    await K.G("(()=>{asbKey();return 1})()");await K.wait(5000)
    has=json.loads(await K.G("JSON.stringify({in:!!LR,sec:!!(LR&&LR.st.find(s=>s.sec))})"))
    if not has['in']:continue
    if not has['sec']:
      await K.G("(()=>{netSend({t:'bdleave'});return 1})()");await K.wait(4000);continue
    # the alarm on the server: every shut door sealed
    s=json.loads(await K.Hh("(()=>{const R=SRUN.clipid1;let o;srvIn(R,()=>{bdAlarm(LR);o=Object.entries(LR.gates).map(([k,g])=>[k,!!g.open,!!g.sealed])});return JSON.stringify(o)})()"))
    await K.wait(2000)
    g=json.loads(await K.G("JSON.stringify(Object.entries(LR.gates).map(([k,g])=>[k,!!g.open,!!g.sealed]))"))
    sealed=[x[0] for x in s if x[2]]
    K.check('the alarm seals the shut doors, on the server and the guest\'s screen',len(sealed)>0 and all(x[2] for x in g if x[0] in sealed),{'srv':s,'guest':g})
    # the guest at the console: F, and the server's code keyed in on the guest's screen
    await K.G("(()=>{const H=LR,s=H.st.find(x=>x.sec);H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;window.__sc=s;return 1})()");await K.wait(1500)
    await K.G("(()=>{LR.site.use(LR,window.__sc);return 1})()");await K.wait(2000)
    code=json.loads(await K.Hh("JSON.stringify(SRUN.clipid1.H.hack&&SRUN.clipid1.H.hack.code)"))
    K.check('the console\'s puzzle opens for the guest (worked on the server)',bool(code),code)
    if not code:break
    for d in code:await K.G(f"(()=>{{LR.site.panelKey(LR,{d});return 1}})()");await K.wait(600)
    await K.wait(2000)
    s2=json.loads(await K.Hh("(()=>{const H=SRUN.clipid1.H;return JSON.stringify({sec:!!H.secDone,alarm:!!H.bd.alarm,g:Object.entries(H.gates).map(([k,g])=>[k,!!g.open,!!g.sealed]),msg:H.bd.msg})})()"))
    g2=json.loads(await K.G("JSON.stringify({g:Object.entries(LR.gates).map(([k,g])=>[k,!!g.open,!!g.sealed]),msg:String(LR.bd.msg||'')})"))
    K.check('the console goes down: the alarm is silenced and every sealed door is unsealed on the server',s2['sec'] and not s2['alarm'] and not any(x[2] for x in s2['g']),s2)
    K.check('the guest\'s screen shows them unsealed',not any(x[2] for x in g2['g']),g2)
    # a once-sealed lock can now be hacked open (not torch-only)
    gid=next((x[0] for x in s2['g'] if not x[1] and x[0] in sealed),None)
    r=json.loads(await K.G(f"(()=>{{const H=LR,s=H.st.find(x=>x.gate==='{gid}');if(!s)return JSON.stringify({{none:1}});H.x=s.x;H.z=s.z;H.room=bdRoomAt(H,H.x,H.z)||H.room;window.__ds=s;return JSON.stringify({{id:s.id}})}})()")) if gid else {'none':1}
    if not r.get('none'):
      await K.wait(1200);await K.G("(()=>{LR.site.use(LR,window.__ds);return 1})()");await K.wait(2000)
      srvmsg=await K.Hh("(()=>{const H=SRUN.clipid1.H;return JSON.stringify({hack:H.hack&&H.hack.what,msg:H.bd.msg,bulk:bdGK(H,'%s')})})()"%gid)
      print('door after unseal:',srvmsg,flush=True)
      j=json.loads(srvmsg)
      K.check('a door the alarm sealed is no longer torch-only (its lock or bulkhead works again)',j['hack']==gid or j['bulk'] in('bulk','key') or 'Sealed' not in (j['msg'] or ''),j)
    done=True;break
  K.check('a wreck with a security console was walked',done)
pkit_run(body,gfac='halcyon')
