# A guest through the real galaxy server (pkit.py): Brood nests burned by a guest's shots, and recruits for a guest's base (hire
# from a colony of theirs in the system, take recruits aboard at a colony, put them ashore). Matt, 11 Dec 2026.
#   python3 tools/tests/persist_recruitnest.py     (build both copies first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  # a colony for the guest, with the system's base: the guest's own (as a deed with its colony leaves it)
  r=await HJ("""(()=>{const c=(S.cols||[]).find(c=>S.stations[c.sid]&&S.stations[c.sid].kind==='depot'&&S.stations[c.sid].owner!=='brood'&&!(S.pw&&S.pw[c.sid]&&S.pw[c.sid].war))||(S.cols||[])[0];if(!c)return JSON.stringify({none:1});
    const sid=c.sid,P=S.pilots.clipid1;let R=S.stations[sid];
    runAs('clipid1',()=>{devLedger(()=>{P.credits+=50000});if(R)dlGive(R,P,false);else R=depMake(P,sid,stationSite(sid),{},{});c.owner='player';c.pid=pkeyOf(P);c.crew=[];c.recr=3});
    P.sector=sid;P.docked='station';return JSON.stringify({sid,col:c.id,name:c.name,base:R.name,pid:R.pid,cpid:c.pid})})()""")
  K.check('a base and colony for the guest',r.get('pid')=='clipid1' and r.get('cpid')=='clipid1',r)
  sid=r['sid'];col=r['col']
  e=await K.act('crewhire',f'{sid}:courier',2500)
  h=await HJ(f"(()=>{{const R=S.stations[{json.dumps(sid)}],c=(S.cols||[]).find(x=>x.id==={json.dumps(col)});return JSON.stringify({{crew:(R.crew||[]).length,recr:c.recr}})}})()")
  K.check('the guest hires at their base with a recruit from their colony in the system',h['crew']==1 and abs(h['recr']-2)<.01,{**h,'msg':e})
  # hiring for the base from the Company screen while docked at a colony (Matt: "I should be able to run my company from any
  # docked position"); the recruit still comes from the base's own sources (here its colony in the system)
  await K.Hh(f"(()=>{{const c=(S.cols||[]).find(x=>x.id==={json.dumps(col)}),P=S.pilots.clipid1;P.docked='col';P.colId=c.id;return 1}})()")
  await K.wait(2500)
  await K.G(f"(()=>{{S.player.docked='col';S.player.colId={json.dumps(col)};S.player.sector={json.dumps(sid)};return 1}})()")
  g=await K.G(f"(()=>{{const P=S.player;coErr='';try{{coClick('crewhire',{json.dumps(sid)}+':courier')}}catch(e){{return 'ERR '+e.message}}return P.docked+'|'+coErr}})()")
  await K.wait(3000)
  h=await HJ(f"(()=>{{const R=S.stations[{json.dumps(sid)}],c=(S.cols||[]).find(x=>x.id==={json.dumps(col)});return JSON.stringify({{crew:(R.crew||[]).length,recr:c.recr}})}})()")
  ge=await K.G("coErr")
  K.check('hiring for the base from the Company screen while docked at a colony',h['crew']==2 and abs(h['recr']-1)<.01,{**h,'sent':g,'msg':ge})
  await K.Hh("(()=>{const P=S.pilots.clipid1;P.docked='station';delete P.colId;return 1})()");await K.wait(1500)
  # no recruits anywhere: the hire is refused with the colony message (as designed)
  await K.Hh(f"(()=>{{const c=(S.cols||[]).find(x=>x.id==={json.dumps(col)});c.recr=0;return 1}})()")
  e=await K.act('crewhire',f'{sid}:courier',2500)
  K.check('with no recruits the hire says crews come from colonies','No recruits' in (e or ''),e)
  # take recruits aboard at the colony: the guest's own ship's hold, not the server's
  await K.Hh(f"(()=>{{const c=(S.cols||[]).find(x=>x.id==={json.dumps(col)}),P=S.pilots.clipid1;c.recr=9;P.docked='col';P.colId=c.id;P.crewAboard=0;return 1}})()")
  hold=await K.Hh("crpHold(S.pilots.clipid1)");want=await K.Hh("(()=>{const P=S.pilots.clipid1;return Math.max(2,Math.floor(shipStats(P.faction,P.cls,P.tiers,P.tune).cargo/10))})()")
  e=await K.act('crpaboard',str(hold),2500)
  n=await K.Hh("S.pilots.clipid1.crewAboard||0")
  K.check('the guest takes recruits aboard at a colony (their own ship\'s room)',hold==want and n==min(9,hold),{'hold':hold,'want':want,'aboard':n,'msg':e})
  await K.wait(2500);gn=await K.G("S.player.crewAboard||0")
  K.check('the guest\'s copy shows the recruits aboard',gn==n,gn)
  await K.Hh("(()=>{const P=S.pilots.clipid1;P.docked='station';delete P.colId;return 1})()")
  e=await K.act('crpashore','',2500)
  a=await HJ(f"(()=>{{const R=S.stations[{json.dumps(sid)}];return JSON.stringify({{ship:S.pilots.clipid1.crewAboard||0,base:R.recr||0}})}})()")
  K.check('the guest puts them ashore at the base',a['ship']==0 and a['base']==n,{**a,'msg':e})
  await K.ledger('after recruits')
  # ---- Brood nests: a guest's shot burns one (on the server, which has no ship of its own over the planet)
  r=await HJ("""(()=>{const sid=Object.keys(PLANETS).find(s=>!PLANETS[s].gas&&!pfGas(s))||Object.keys(PLANETS)[0],w=pwOf(sid);w.creep=.3;w.cs=crpSeed(sid);w.nk={};w.nh={};
    const st0=standOf('neutral',S.pilots.clipid1),c0=w.creep,ww=WORLDS[sid]||openWorld(sid);let L=[],out={};
    inW(ww,()=>{L=crpNests(sid,w);const n=L[0],g=pfGas(sid)?coDeck(sid,n.x,n.z):coGround(sid,n.x,n.z),y=PF.Y+g+18,src={rp:'clipid1',alive:true,type:'ship',side:'player'};
      for(let k=0;k<3;k++){W.shots.push({x:n.x-30,y,z:n.z,vx:600,vy:0,vz:0,ttl:2,dmg:200,src,col:'#fff'});shotsUpdate(1/60)}
      out={nests:L.length,hp:w.nh[n.i],back:w.nk[n.i]>S.T}});
    return JSON.stringify({sid,...out,c0,c1:w.creep,st0,st1:standOf('neutral',S.pilots.clipid1)})})()""")
  K.check('a guest\'s shots burn a Brood nest on the server',r.get('nests',0)>0 and r.get('back') and abs(r['c0']-r['c1']-.05)<1e-6,r)
  K.check('the burn counts for the guest\'s standing',r['st1']>r['st0'],r)
  # the host's own shot (isPlayer) is left to 466_creep.js: not counted by the new code
  r=await HJ("""(()=>{const sid=Object.keys(PLANETS).find(s=>!PLANETS[s].gas&&!pfGas(s))||Object.keys(PLANETS)[0],w=pwOf(sid),ww=WORLDS[sid];const c0=w.creep;w.nh={};
    inW(ww,()=>{const n=crpNests(sid,w)[0],g=coGround(sid,n.x,n.z);W.shots.push({x:n.x-30,y:PF.Y+g+18,z:n.z,vx:600,vy:0,vz:0,ttl:2,dmg:500,src:{rp:'clipid1',isPlayer:true},col:'#fff'});nsT=1});return JSON.stringify({c0,c1:w.creep})})()""".replace('nsT=1','0'))
  K.check('a host shot is not counted by the guest path',r['c0']==r['c1'],r)
pkit_run(body)
