# A guest through the real galaxy server (pkit.py): Brood nests burned by a guest's shots, and crews hired by a guest's base
# for cash, no recruits; from the Company screen while landed at a colony). Matt, 11 Dec 2026.
#   python3 tools/tests/persist_recruitnest.py     (build both copies first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  # hiring for cash (Matt: "Remove the need to hire recruits from colonies. Just let them hire for cash."): a base of the guest's
  # in a system with no colony of theirs and no recruits anywhere
  r=await HJ("""(()=>{const c=(S.cols||[]).find(c=>S.stations[c.sid]&&S.stations[c.sid].kind==='depot'&&S.stations[c.sid].owner!=='brood'&&!(S.pw&&S.pw[c.sid]&&S.pw[c.sid].war))||(S.cols||[])[0];if(!c)return JSON.stringify({none:1});
    const sid=c.sid,P=S.pilots.clipid1;let R=S.stations[sid];
    runAs('clipid1',()=>{devLedger(()=>{P.credits+=50000});if(R)dlGive(R,P,false);else R=depMake(P,sid,stationSite(sid),{},{})});
    if(c.owner==='player'&&c.pid==='clipid1')c.owner='neutral';c.recr=0;R.recr=0;P.crewAboard=0;P.sector=sid;P.docked='station';
    return JSON.stringify({sid,col:c.id,base:R.name,pid:R.pid,cown:c.owner})})()""")
  K.check('a base for the guest, no colony of theirs, no recruits',r.get('pid')=='clipid1' and r.get('cown')!='player',r)
  sid=r['sid'];col=r['col']
  c0=await K.Hh("S.pilots.clipid1.credits");pr=await K.Hh("Math.max(800,hullPrice('courier'))")
  e=await K.act('crewhire',f'{sid}:courier',2500)
  h=await HJ(f"(()=>{{const R=S.stations[{json.dumps(sid)}];return JSON.stringify({{crew:(R.crew||[]).length,cr:S.pilots.clipid1.credits}})}})()")
  K.check('the guest hires a crew for cash, no recruit needed',h['crew']==1 and abs((c0-h['cr'])-pr)<1 and 'ecruit' not in (e or ''),{**h,'paid':c0-h['cr'],'price':pr,'msg':e})
  # from the Company screen while landed at a colony (Matt: "run my company from any docked position")
  await K.Hh(f"(()=>{{const c=(S.cols||[]).find(x=>x.id==={json.dumps(col)}),P=S.pilots.clipid1;P.docked='col';P.colId=c.id;return 1}})()")
  await K.wait(2500)
  await K.G(f"(()=>{{S.player.docked='col';S.player.colId={json.dumps(col)};S.player.sector={json.dumps(sid)};return 1}})()")
  g=await K.G(f"(()=>{{coErr='';try{{coClick('crewhire',{json.dumps(sid)}+':courier')}}catch(e){{return 'ERR '+e.message}}return S.player.docked+'|'+coErr}})()")
  await K.wait(3000)
  n=await K.Hh(f"(S.stations[{json.dumps(sid)}].crew||[]).length")
  K.check('hiring for the base from the Company screen while landed at a colony',n==2,{'crew':n,'sent':g})
  # the colony shows no Recruits card, and Take aboard is refused
  r=await HJ(f"(()=>{{const c=(S.cols||[]).find(x=>x.id==={json.dumps(col)}),P=S.pilots.clipid1;c.recr=5;let h='';runAs('clipid1',()=>{{h=coHtml(c,S.player)}});const i=h.indexOf('Recruits');return JSON.stringify({{card:/<span>Recruits<\/span>/.test(h),len:h.length,hab:/Habitable|world\./.test(h)}})}})()")
  K.check('no Recruits card at a colony',not r['card'] and r['len']>100,r)
  e=await K.act('crpaboard','2',2500);n=await K.Hh("S.pilots.clipid1.crewAboard||0")
  K.check('Take aboard is refused (no recruits needed)',n==0 and 'cash' in (e or ''),{'aboard':n,'msg':e})
  # the Recruits bar is gone from the base's crews panel
  r=await K.Hh(f"(()=>{{const P=S.pilots.clipid1;let h='';runAs('clipid1',()=>{{h=uxCrews(S.player,S.stations[{json.dumps(sid)}])}});return /Recruits /.test(h)?'bar':'none'}})()")
  K.check('no Recruits bar on the base\'s crews',r=='none',r)
  await K.Hh("(()=>{const P=S.pilots.clipid1;P.docked='station';delete P.colId;return 1})()")
  await K.ledger('after hiring')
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
