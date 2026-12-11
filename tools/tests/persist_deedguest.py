# A guest (every pilot on the galaxy server) buys deeds at a freeport's deed broker: the server takes the price from the guest's
# credits, or from their company treasury when it is open, and the guest's own copy shows it. (Matt, 11 Dec 2026: "I bought the
# deed to the system but didn't actually lose any credits.")
#   python3 tools/tests/persist_deedguest.py     (build both copies first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  HP="S.pilots.clipid1"
  async def HJ(js):return json.loads(await K.Hh(js))
  g=json.loads(await K.G("JSON.stringify({sec:S.player.sector,docked:S.player.docked,cr:S.player.credits})"))
  r=await HJ("""(()=>{const fp=S.player&&0;const sid=%s.sector,R=S.stations[sid];runAs('clipid1',()=>{devLedger(()=>{coDefault(S.player);S.player.credits+=300000})});
    const fr=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]).slice(0,3);
    devLedger(()=>{makeStation(fr[0],'brood','depot',stationSite(fr[0]),{});const Q=makeStation(fr[1],'neutral','depot',stationSite(fr[1]),{});Q.rebel={from:'halcyon',T:S.T}});
    return JSON.stringify({fp:sid,free:isFreeF(R),bd:fr[0],rb:fr[1],cr:%s.credits})})()"""%(HP,HP))
  K.check('the guest is docked at a freeport with a deed broker',r['free'] and g['docked'],{**r,**g})
  await K.wait(2500)
  # a Brood deed, from the guest's own credits
  c0=await K.Hh(HP+".credits");pr=await K.Hh(f"dlPrice(S.stations['{r['bd']}'])");gc0=await K.G("S.player.credits")
  await K.G(f"(()=>{{dockErr='';dockClick('vdbuy','st:{r['fp']}|5|bd:{r['bd']}');return 1}})()");await K.wait(3000);m=await K.G("dockErr")
  c1=await K.Hh(HP+".credits");gc1=await K.G("S.player.credits");held=await K.Hh(f"dlDeeds().some(d=>d.sid==='{r['bd']}'&&d.pid==='clipid1')")
  K.check('a Brood deed (the broker\'s button): the server takes the price from the guest',held and abs((c0-c1)-pr)<1,{'msg':m,'paid':c0-c1,'price':pr})
  K.check('the guest\'s own copy shows the credits gone',abs((gc0-gc1)-pr)<1,{'guest':[gc0,gc1]})
  # a rebel depot's deed, paid from the company treasury once it is open
  await K.Hh("(()=>{runAs('clipid1',()=>{const P=S.player;P.co.fund=1;P.co.w='co_clipid1';transfer('player',P.co.w,150000)});return 1})()");await K.wait(2000)
  t0=await K.Hh("S.econ.treasury.co_clipid1||0");c0=await K.Hh(HP+".credits");pr=await K.Hh(f"dlPrice(S.stations['{r['rb']}'])")
  m=await K.act('vdbuy',f"st:{r['fp']}|5|pw:{r['rb']}",3000)
  t1=await K.Hh("S.econ.treasury.co_clipid1||0");c1=await K.Hh(HP+".credits");own=await K.Hh(f"S.stations['{r['rb']}'].owner+':'+S.stations['{r['rb']}'].pid")
  K.check('a rebel deed: paid from the company treasury, the depot is the guest\'s',own=='player:clipid1' and abs((t0-t1)-pr)<1 and abs(c0-c1)<1,{'msg':m,'treasury':t0-t1,'credits':c0-c1,'price':pr,'own':own})
  await K.ledger('after the deeds')
pkit_run(body)
