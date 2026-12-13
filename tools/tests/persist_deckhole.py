# A wreck's deck hole and the unstuck key (1421_deckhole.js, 1424_unstuck.js; Matt, 13 Dec 2026: "can't go through this doorway
# I'm stuck" / "There's no unstuck key so I literally can't move"), through the real galaxy server: a guest goes into a battle
# wreck with a collapsed deck going down and a deck hole beside it (the server runs the walk for them). With the doors open,
# every doorway on the guest's screen can be walked through both ways; from the upper deck the guest drops down the hole and
# walks out through the lower door (the hole is no pit); K frees a guest whose vault hung and puts them on open floor (the
# server's copy follows), K again sends them to the way in. The ruins track is the one wanted inside.
#   python3 tools/tests/persist_deckhole.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
WRECK="""((pid,fac)=>{let w=null;WT.force='all';runAs(pid,()=>{let t;devLedger(()=>{t=makeDestroyer(fac,W.sid,{})});const e=W.ents.find(x=>x.alive&&x.tok===t);w=makeWreck(e);e.alive=false;W.ents=W.ents.filter(x=>x!==e);S.frigates=S.frigates.filter(x=>x!==t)});S.ledger0=ledger();return JSON.stringify(w?{id:w.id,x:w.x,y:w.y,z:w.z,R:w.R}:null)})"""
async def body(K):
  await K.G("(()=>{if(S.player.docked){dockTab='home';undock()}return 1})()");await K.wait(4000)
  holes=0;downs=0
  for rep in range(8):
    if downs and rep>=3:break
    w=json.loads(await K.Hh(WRECK+"('clipid1','%s')"%['varkesh','ostrova','halcyon'][rep%3]))
    if not w:print('no wreck this time',flush=True);continue
    await K.wait(2500)
    await K.G(f"(()=>{{const p=W.player;p.x={w['x']}+{w['R']}+60;p.y={w['y']};p.z={w['z']};p.vx=p.vy=p.vz=0;return 1}})()");await K.wait(1500)
    await K.G("(()=>{asbKey();return 1})()");await K.wait(5000)
    g=json.loads(await K.G("JSON.stringify({in:!!LR,mirror:!!(LR&&LR.mirror),drops:LR&&LR.Pl.drops?LR.Pl.drops.map(d=>({room:d.room,hi:d.hi,lo:d.lo,lz0:d.lz0,lz1:d.lz1,z0:d.z0,z1:d.z1})):[],mus:musKey()})"))
    K.check(f'wreck {rep+1}: the guest is inside, the server runs it; the ruins track is wanted',g['in'] and g['mirror'] and g['mus']=='ruins',g)
    await K.Hh("(()=>{const R=SRUN.clipid1;if(R)srvIn(R,()=>{for(const f of LR.bd.foes)if(!f.dead)bdHurtFoe(LR,f,9999);for(const k in LR.gates)LR.gates[k].open=true});return 1})()");await K.wait(2500)
    bad=json.loads(await K.G("JSON.stringify(dhDoorAudit(LR))"))
    K.check(f'wreck {rep+1}: every open doorway can be walked through both ways on the guest\'s screen',bad==[],bad)
    # down the hole from the upper deck, and out through the lower door: real keys, the guest's own steps
    for d in g['drops']:
      holes+=1;downs+=1 if d['hi']==0 else 0
      r=json.loads(await K.G(f"""(async()=>{{const H=LR,P=H.Pl,d=P.drops.find(q=>q.room==='{d['room']}'),hiZ1=Math.abs(d.lz1-d.z1)<.01,x=(d.x0+d.x1)/2;
        const lo=P.doors.find(D=>(D.A.id===d.room||D.B.id===d.room)&&Math.abs((D.y||0)-d.lo)<.1);
        const f=lrFloorAt(P,x,(d.lz0+d.lz1)/2,d.hi);H.x=x;H.z=(d.lz0+d.lz1)/2;H.y=f?f.y:d.hi;H.room=d.room;const sleep=ms=>new Promise(r=>setTimeout(r,ms));
        const walk=async(tx,tz,ms)=>{{const t0=performance.now();while(performance.now()-t0<ms){{const dx=tx-H.x,dz=tz-H.z;if(Math.hypot(dx,dz)<.3)break;H.yaw=Math.atan2(dx,dz);H.keys.KeyW=true;await sleep(60)}}H.keys.KeyW=false}};
        await walk(x,hiZ1?d.z0+1:d.z1-1,9000);const down=Math.abs(H.y-d.lo)<.05;
        if(lo)await walk(lo.x,lo.z+(hiZ1?-1.2:1.2),14000);const out=!!lo&&H.room!==d.room&&Math.abs(H.y-d.lo)<.05;
        return JSON.stringify({{down,out,lo:!!lo,at:[+H.x.toFixed(2),+H.z.toFixed(2),+H.y.toFixed(2)],room:H.room}})}})()"""))
      K.check(f'wreck {rep+1}: from the upper deck the guest drops down the hole ({d["room"]}) and walks out through the lower door',r['down'] and r['out'],r)
    # a hung vault: the guest cannot move; K puts them on open floor, the server's body follows; K again: the way in
    r=json.loads(await K.G("""(async()=>{const H=LR,sleep=ms=>new Promise(r=>setTimeout(r,ms));{const s=H.Pl.spawn,f=lrFloorAt(H.Pl,s[0],s[1],s[3]||0);H.x=s[0];H.z=s[1];H.y=f?f.y:0;H.room=f?f.room:H.room;if(H.zg)H.zg.f=0;await sleep(300)}H.vlt={x0:H.x,z0:H.z,x1:H.x,z1:H.z,y:H.y,t0:W.t+1e6,dur:.7,h:1.1};const x0=H.x,z0=H.z;
      H.keys.KeyW=true;await sleep(500);H.keys.KeyW=false;const stuck=Math.hypot(H.x-x0,H.z-z0)<.01;H.site.def.onKey(H,'KeyK');const freed=!H.vlt;const x1=H.x,z1=H.z;
      H.keys.KeyW=true;await sleep(500);H.keys.KeyW=false;const moved=Math.hypot(H.x-x1,H.z-z1);return JSON.stringify({stuck,freed,moved:+moved.toFixed(2),x:H.x,z:H.z,msg:H.bd.msg})})()"""))
    K.check(f'wreck {rep+1}: a hung vault holds the guest; K frees them and they walk again',r['stuck'] and r['freed'] and r['moved']>.1,r)
    await K.wait(1500)
    h=json.loads(await K.Hh("(()=>{const R=SRUN.clipid1;return R?JSON.stringify({x:R.H.x,z:R.H.z}):'null'})()"))
    gx=json.loads(await K.G("JSON.stringify({x:LR.x,z:LR.z})"))
    K.check(f'wreck {rep+1}: the server\'s copy of the guest follows',h and abs(h['x']-gx['x'])<.3 and abs(h['z']-gx['z'])<.3,[h,gx])
    r=json.loads(await K.G("""(()=>{const H=LR;H.unsT=0;H.site.def.onKey(H,'KeyK');H.site.def.onKey(H,'KeyK');const s=H.Pl.spawn;return JSON.stringify({d:Math.hypot(H.x-s[0],H.z-s[1]),msg:H.bd.msg})})()"""))
    K.check(f'wreck {rep+1}: K twice: back at the way in',r['d']<.05 and 'back at the way in' in r['msg'],r)
    await K.G("(()=>{netSend({t:'bdleave'});return 1})()");await K.wait(4000)
    K.check(f'wreck {rep+1}: out again',not await K.G("!!LR"))
  K.check('the wrecks had deck holes to walk, one of them beside a collapsed deck going down (the one that trapped Matt)',holes>0 and downs>0,{'holes':holes,'down':downs})
pkit_run(body,gfac='halcyon')
