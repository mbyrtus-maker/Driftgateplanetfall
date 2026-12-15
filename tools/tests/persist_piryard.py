# The Unbound's capital shipyard at Scrapheart Haven belongs to the Unbound (Matt, 15 Dec 2026: "The ravager is firing on its own
# orbital shipyard"; src/persist/1739_piryard.js). On the real galaxy server, with the server pilot and the guest sworn to powers:
#  - the yard work in The Wrack is the Unbound's on the server and on the guest (it was the server pilot's / guest's power)
#  - the Ravager's side is not hostile to it, so the Ravager never fires on it; a power's pilot still can
#  - the Unbound's torpedo on the yard does nothing; a power's does
#  - Scrapheart Haven stands clear of the Wrack Salvage Yard (outpost at the centre), so neither shield sits in the other
#    ("There also appears to be a shielded object inside a shield"; src/persist/1742_havenclear.js): a save with it 818 m out
#    moves it, new sites keep 1,250 m, and on the guest the two bubbles no longer meet
#   python3 tools/tests/persist_piryard.py      (build test/index.html first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  H=lambda js:K.Hh(js)
  await H("(()=>{S.player.sworn='halcyon';S.player.faction='halcyon';pirSetup();return 1})()")
  await K.G("(()=>{S.player.sworn='varkesh';return 1})()")
  q="""(()=>{const w=wkDescs(S.yards.pirate.sector).find(x=>x.key==='pirate');return JSON.stringify(w?{fac:w.fac,rav:hostile('pirate',w.fac),hal:hostile('halcyon',w.fac)}:null)})()"""
  s=json.loads(await H(q));K.check('server: the yard in The Wrack is the Unbound\'s',s and s['fac']=='pirate',s)
  K.check('server: the Ravager\'s side is not hostile to it, a power\'s is',s and not s['rav'] and s['hal'],s)
  await K.wait(2500)
  g=json.loads(await K.G(q));K.check('guest: the yard is the Unbound\'s',g and g['fac']=='pirate',g)
  d=json.loads(await H("""(()=>{const w=wkDescs(S.yards.pirate.sector).find(x=>x.key==='pirate');w.col=[{x:0,y:0,z:0,r:1}];const h0=wkHp(w);
    damageWorks(w,800,'pirate','torpedo');const h1=wkHp(w);damageWorks(w,800,'halcyon','torpedo');const h2=wkHp(w);S.yards.pirate.hp=h0;return JSON.stringify({h0,h1,h2})})()"""))
  K.check('an Unbound torpedo leaves it whole, a Halcyon one hurts it',d['h1']==d['h0'] and d['h2']<d['h0'],d)
  m=json.loads(await H("""(()=>{const R=S.stations.wr;R.x=363;R.y=354;R.z=-643;S.hvcV=0;const w=WORLDS.wr||openWorld('wr');if(w.stationEnt)w.stationEnt.x=363;
    hvcFix();const sites=[];for(let i=0;i<60;i++){const p=stationSite('wr');sites.push(Math.hypot(p.x,p.y,p.z))}
    return JSON.stringify({d:Math.round(Math.hypot(R.x,R.y,R.z)),ok:hvcOk('wr',R),se:w.stationEnt&&w.stationEnt.x===R.x,minSite:Math.round(Math.min(...sites))})})()"""))
  K.check('a Haven saved 818 m out moves clear, off gates and rocks, its live station with it',m['d']>=1250 and m['ok'] and m['se'],m)
  K.check('new sites keep 1,250 m from the outpost',m['minSite']>=1245,m)
  await K.wait(4000)
  b=json.loads(await K.G("""(()=>{const w=WORLDS.wr||openWorld('wr');let o;inW(w,()=>{const SE=W.stationEnt;hvcEnt(SE);const a=stBub(SE),b=opBub(W.outpostEnt),d=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
    o={d:Math.round(d),ra:Math.round(Math.max(a.rx,a.ry,a.rz)),rb:Math.round(Math.max(b.rx,b.ry,b.rz)),R:Math.round(Math.hypot(S.stations.wr.x,S.stations.wr.y,S.stations.wr.z))}});return JSON.stringify(o)})()"""))
  K.check('guest: the Haven\'s shield and the Salvage Yard\'s no longer meet',b['R']>=1250 and b['d']>b['ra']+b['rb'],b)
pkit_run(body)
