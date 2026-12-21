# Every Freehold hull in its own faction's colour (1859_fhpaint.js; Matt, 21 Dec 2026: "Company colors are not transferred to other
# pilots. It shows as Crimson when it should show Blue to GTMan"). Two guests on the real galaxy server, each leading a declared
# faction (Clie Cobalt, Clue Crimson), both in Freehold hulls in the same system. Each one's screen draws the other's hull in the
# other's colour and its own in its own, and the markers stay in the owner's colour as before (1349_shipcol.js).
#   python3 tools/tests/persist_peercol.py     (build the test copy first: python3 tools/build.py --persist)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
# the bluest and the reddest vertex colour of a mesh's hull (stride 10: position, normal, colour, glow)
TONE="(m=>{const d=m&&m.hull&&m.hull.data;let b=-9,r=-9;if(d)for(let i=6;i<d.length;i+=10){b=Math.max(b,d[i+2]-d[i]);r=Math.max(r,d[i]-d[i+2])}return{b:+b.toFixed(2),r:+r.toFixed(2)}})"
async def body(K):
  async def G2(js):return await K.C2.evaluate("c=>__dg.ev(c)",js)
  for g in (K.G,G2):await g("(()=>{undock();return 1})()")
  await K.wait(5000)
  await K.Hh("""(()=>{for(const[pid,c,n]of[['clipid1',222,'Clie Free'],['clipid2',348,'Clue Free']]){const P=S.pilots[pid];runAs(pid,()=>{devLedger(()=>coDefault(S.player))});const N=brSlot(P,true);S.brands[N].col=cpCol(cpOfHue(c));
    const fr=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id])[0];devLedger(()=>{const R=makeStation(fr,'player','depot',stationSite(fr),{});R.pid=pid;R.pst=1});
    runAs(pid,()=>{const P=S.player;P.sworn=null;P.co=P.co||{};P.co.ok=1;P.co.fund=1;P.decl={name:n,T:S.T};P.props=[];fsInit(P);P.faction='freehold'})}
    for(const e of Object.values(MP.rp))e.fac='freehold';return 1})()""")
  await K.wait(8000)
  cob,cri='#4775e1','#e14766'
  for g,nm,other,mine,ocol in ((K.G,'Clie','clipid2',cob,cri),(G2,'Clue','clipid1',cri,cob)):
    r=json.loads(await g(f"""(()=>{{const e=W.ents.find(x=>x.rp==='{other}'&&x.alive);if(!e)return JSON.stringify({{none:1}});const mf=meshFac(e),key0='freehold:fh:'+e.cls,own0=MESH[key0];
      const m=shipMesh(mf,e.cls),own=shipMesh('freehold',e.cls),mine=shipMesh(meshFac(W.player),W.player.cls);
      return JSON.stringify({{mf,sc:scCol(e),fh:fhCol(),o:{TONE}(m),own:{TONE}(own),me:{TONE}(mine),meMf:meshFac(W.player),kept:!own0||own0===MESH[key0]}})}})()"""))
    print(nm,r)
    K.check(f"{nm}'s screen draws the other pilot's Freehold hull from a mesh in the other faction's colour",r.get('mf')=='fhc:'+ocol,r)
    o,w=r['o'],r['own']
    red_o=(o['r']-w['r'])>.3 and (w['b']-o['b'])>.2
    K.check(f"{nm}: that hull is painted {'Crimson' if ocol==cri else 'Cobalt'}, the viewer's own Freehold mesh stays {'Cobalt' if mine==cob else 'Crimson'}",red_o if ocol==cri else ((w['r']-o['r'])>.3 and (o['b']-w['b'])>.2),r)
    K.check(f"{nm}: their own ship is unchanged (plain Freehold mesh, own cache kept) and the marker is the other's colour",r['meMf']=='freehold' and r['kept'] and r['sc']==ocol and r['fh']==mine,r)
pkit_run(body,gport='mw',two={'port':'mw'})
