# A guest through the real galaxy server (pkit.py): launching from your own base doesn't flare your shields (Matt, 14 Dec 2026:
# "something is flaring my shields like 3 times when I launch from my station").
# Nothing hits the ship: a launch starts inside the bay and the chase camera rode up to 430 m behind a corvette, through the
# station (src/persist/1559_launchcam.js). Checked here: no hit or shield loss on the server or the guest, the camera never goes
# behind the bay's mouth during the launch, and it is back in the chase view afterwards.
#   python3 tools/tests/persist_launchflare.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
J=json.dumps
PROBE_G="""(()=>{if(!window.__lf){window.__lf={ev:[]};const o=SFX.shield;SFX.shield=function(){const p=W&&W.player;__lf.ev.push({t:+W.t.toFixed(2),sh:p&&+p.shield.toFixed(1),cap:p&&p.st&&p.st.sCap,stack:new Error().stack.split('\\n').slice(2,5).join('|').slice(0,300)});return o.apply(this,arguments)}}
  __lf.ev=[];return 1})()"""
PROBE_H="""(()=>{if(!window.__lfh){window.__lfh={ev:[]};const o=damageShip;damageShip=function(e,dmg,src,at,kind){if(e&&e.rp==='clipid1')__lfh.ev.push({t:+W.t.toFixed(2),dmg:+(+dmg).toFixed(1),src,kind,sh:+e.shield.toFixed(1),from:at&&at.src?(at.src.name||at.src.role||at.src.id||'?')+':'+(at.src.side||''):at&&at.kind||'',stack:new Error().stack.split('\\n').slice(2,4).join('|').slice(0,240)});return o.apply(this,arguments)}}
  __lfh.ev=[];return 1})()"""
async def body(K):
  G,Hh,chk=K.G,K.Hh,K.check
  K.C.on('response',lambda r:print('  404:',r.url) if r.status==404 else None)
  async def HJ(js):return json.loads(await Hh(js))
  async def GJ(js):return json.loads(await G(js))
  await G("(()=>{if(S.player.docked)undock();return 1})()");await K.wait(3000)
  j=await G("(()=>{const nb=(NEIGH[S.player.sector]||[]).find(s=>!S.stations[s]&&DEF[s]&&DEF[s].kind!=='brood'&&!(S.sectors[s]&&S.sectors[s].brood)&&depCan(s));if(!nb)return 'none';doJump(nb);return nb})()")
  await K.wait(6000)
  chk('the guest jumps to a free system',j!='none' and await Hh("S.pilots.clipid1.sector")==j,j)
  # a corvette, as Matt flies (its chase camera rides furthest back)
  await Hh("(()=>{const r=runAs('clipid1',()=>devCvMe('halcyon',['weapons','hangar','payload']));const c=Object.values(MP.cl).find(x=>x&&x.pid==='clipid1');if(MP.rp.clipid1)spawnRP('clipid1');sendPR(c,true,true);return 1})()");await K.wait(3000)
  chk('the guest flies a corvette',await G("S.player.cls")=='corvette',await G("S.player.cls"))
  r=await HJ("""(()=>{const P=S.pilots.clipid1,sid=P.sector;let out={};
    devLedger(()=>{runAs('clipid1',()=>{const R=depMake(P,sid,stationSite(sid),{},{});Object.assign(devOf(R),{life:1,store:1,def:1,hangar:1});applyDev(R);
      R.pst=1;R.bld=['yard'];out={sid,pid:R.pid,pst:R.pst}})});
    const w=WORLDS[sid]||openWorld(sid);inW(w,()=>{if(!W.stationEnt)addStationEnt(S.stations[sid])});return JSON.stringify(out)})()""")
  chk('the guest owns a Station there',r.get('pid')=='clipid1',r)
  await K.wait(3000)
  for i in range(3):
    d=await K.dock()
    if d=='station':break
    await K.wait(2000)
  chk('docked at its Station',d=='station',d)
  await K.wait(4000)
  print('ship:',await G("JSON.stringify({cls:S.player.cls,r:W.player.st.radius,port:portName(W.stationEnt),bays:(bayDescs(W.stationEnt)||[]).length})"))
  # every frame of the launch: how far the camera stands in front of (+) or behind (-) the bay's mouth
  CAMP="""(()=>{window.__lc={f:[]};const o=updateCamera;if(!window.__lcW){window.__lcW=1;updateCamera=function(){const r=o.apply(this,arguments);try{const E=W.stationEnt,p=W.player;if(__lc.on&&E&&p&&!S.player.docked){const i=nearestPort(E,p),w=bayWorld(E,i);
      const s=q=>(q.x-w.x)*w.nx+(q.y-w.y)*w.ny+(q.z-w.z)*w.nz;__lc.f.push([+W.t.toFixed(2),Math.round(s(cam)),Math.round(s(p)),!!W.lcam])}}catch(e){}return r}}return 1})()"""
  for mode in ('chase','cockpit'):
    await G(PROBE_G);await Hh(PROBE_H);await G(CAMP)
    await G("(()=>{__lc.on=1;dockTab='home';cam.mode=%s;undock();return 1})()"%J(mode));await K.wait(4000)
    # the hold lasts until the chase spot clears the mouth (about 5 s of game time for a corvette); give a loaded machine time
    for i in range(30):
      if await G("!W.lcam&&W.t-__lc.f[0][0]>6"):break
      await K.wait(500)
    f=await GJ("JSON.stringify(__lc.f)");await G("(()=>{__lc.on=0;return 1})()")
    g=await GJ("JSON.stringify(__lf.ev)");h=await HJ("JSON.stringify(__lfh.ev)")
    behind=[x for x in f if x[1]<-5 and x[2]>-400]
    print(mode,'frames',len(f),'first',f[:3],'behind',behind[:5],'last',f[-2:])
    chk(mode+': no shield flare on the guest',len(g)==0,g[:3])
    chk(mode+': nothing hits the ship on the server',len(h)==0,h[:3])
    chk(mode+': the ship starts inside the bay',bool(f) and f[0][2]<0,f[:2])
    if mode=='chase':
      chk('chase: the camera never stands behind the bay\'s mouth during the launch',bool(f) and not behind,behind[:5])
      chk('chase: then it is back in the chase view, behind the ship',bool(f) and not f[-1][3] and f[-1][1]<f[-1][2],f[-1:])
    else:
      chk('cockpit: the launch camera stays out of the cockpit view',bool(f) and not any(x[3] and x[1]!=x[2] and abs(x[1]-x[2])>60 for x in f),f[:3])
    await K.dock();await K.wait(3000)
pkit_run(body,gport='hp',gfac='halcyon')
