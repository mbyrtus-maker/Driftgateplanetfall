# On the galaxy server: a guest's own depot makes Seeker Missiles for its fighter hangar, and the guest's Fabricator action
# (run by the server for the guest, as every guest dock action is) makes them into the depot store. (Matt, 12 Dec 2026: "As a
# player I can't build seeker missiles.")
#   python3 tools/tests/persist_hgmissile.py     (build the persistent copy first)
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pkit import pkit_run
async def body(K):
  async def HJ(js):return json.loads(await K.Hh(js))
  r=await HJ("""(()=>{const fr=SECTOR_DEFS.map(d=>d.id).filter(id=>!S.stations[id]&&canBuildIn(id,'player')&&!OUT_BY_SECTOR[id]);let R;
    devLedger(()=>{R=makeStation(fr[0],'player','depot',stationSite(fr[0]),{});R.pid='clipid1';R.dev=R.dev||{};R.dev.hangar=1;R.hg=[];R.starve=0;R.hgT=0;
      for(const k in R.stock)delete R.stock[k];Object.assign(R.stock,{plate:2,wire:3,coil:2,ir:4})});hgPick=()=>'interceptor';
    const a=JSON.stringify(ledger().tot);hgTick();const ok=a===JSON.stringify(ledger().tot);
    return JSON.stringify({sid:R.sid,hg:R.hg.length,st:[R.stock.missile||0,R.stock.wire||0,R.stock.ir||0],ok})})()""")
  K.check('the server: a guest depot makes its missile and builds the Light Fighter',r['hg']==1 and r['st']==[0,0,3] and r['ok'],r)
  sid=r['sid']
  m=await HJ("""(()=>{const R=S.stations['%s'];devLedger(()=>{R.hg=[];R.dev.hangar=0;Object.assign(R.stock,{wire:2})});let out;
    runAs('clipid1',()=>{const P=S.player,s0=P.sector,d0=P.docked;P.sector=R.sid;P.docked='station';try{const c=dockCtx();dockErr='';
      const a=JSON.stringify(ledger().tot);dockAction('make','missile:max');out={own:hgmOwnBase(c),msg:dockErr,ok:a===JSON.stringify(ledger().tot)}}finally{P.sector=s0;P.docked=d0}});
    out.st=[R.stock.missile||0,R.stock.wire||0,R.stock.ir||0];return JSON.stringify(out)})()"""%sid)
  K.check('the server makes missiles for the guest into their depot store',m['own'] and m['st']==[2,0,1] and m['ok'],m)
pkit_run(body)
