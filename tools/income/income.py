# Income harness (29 Nov 2026): what a pilot earns an hour at each activity, by hull, grade and risk, in a live galaxy.
# Mining and hauling run in-game for MINS minutes of galaxy time each: every cycle cuts real ore (or buys real goods) and sells
# through the dock's own sell and buy actions in the right hull (fees, lots and market memory included), and the galaxy
# advances by the cycle's flight time (speeds, jump times and distances measured from the systems).
# usage: python3 income.py [START_MIN=60] [MINS=40] [OUT=income.json]
import asyncio,json,sys,os
from playwright.async_api import async_playwright
GAME='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','index.html'))
START=int(sys.argv[1]) if len(sys.argv)>1 else 60;MINS=int(sys.argv[2]) if len(sys.argv)>2 else 40;OUT=sys.argv[3] if len(sys.argv)>3 else 'income.json'
JS=r"""
window.INC=(function(){let MODE=window.INC_MODE||'both';
const T={jumpGate:12,dock:40,eff:.75,boost:1.25,gg:7200,sg:4600};
function adv(sec){const t=S.T+sec;while(S.T<t){S.T+=10;strategicTick();updateEvents()}}
function spd(cls){return shipStats('halcyon',cls,(S.player&&S.player.tiers&&S.player.tiers.eng)||1).maxSpd*T.boost}
function jumpSec(cls){return T.gg/spd(cls)+T.jumpGate}
function sid(R){return Object.keys(S.stations).find(k=>S.stations[k]===R)}
function risk(id){const k=DEF[id].kind;return k==='deep'||k==='den'||k==='hive'||k==='contested'?'deep':'safe'}
function buyer(R){try{if(!(R&&FAC_IDS.concat(['neutral']).includes(R.owner)&&mkStock(R)))return false;const P=S.player,ks=P.sector,kd=P.docked;P.sector=Object.keys(S.stations).find(k=>S.stations[k]===R);P.docked='station';const m=dockCtx().market;P.sector=ks;P.docked=kd;return!!m}catch(e){return false}}
function dockAt(id){const P=S.player;if(!S.stations[id])throw new Error('dockAt '+id);P.sector=id;P.docked='station';return dockCtx()}
function sellAll(k){const P=S.player;let got=0;for(let i=0;i<60&&(P.cargo[k]||0)>0;i++){const a=P.credits;const c=dockCtx();S.econ.treasury[c.wallet]=Math.max(S.econ.treasury[c.wallet]||0,1e6);dockErr='';dockAction('sell',k+':'+P.cargo[k]);if(P.credits===a)break;got+=P.credits-a}return got}
function buyN(k,n){const P=S.player;for(let i=0;i<60&&(P.cargo[k]||0)<n;i++){const h=P.cargo[k]||0;dockErr='';dockAction('buy',k+':'+(n-h));if((P.cargo[k]||0)===h)break}return P.cargo[k]||0}
function setShip(cls,g){const P=S.player;P.cls=cls;for(const k in P.tiers)P.tiers[k]=g;if(W&&W.player){W.player.cls=cls;W.player.st=shipStats(P.faction,cls,1);W.player.st.cargo=CLASSES[cls].cargo}P.cargo={};P.credits=1e7}
// ---- mining: safe = a home core's own field, sold there; deep = a deep system's field, sold at the best buyer within 3 jumps
function mine(cls,g,tier,mins){setShip(cls,g);const P=S.player,hold=CLASSES[cls].cargo,rate=mlRate({cls,tiers:{drill:g},fit:null,lvl:0})*LOAD.ml.k*T.eff,c0=P.credits;let t=0,tons=0,cyc=0;
  const sys=Object.keys(S.sectors).filter(id=>(tier==='safe'?DEF[id].kind==='core'&&S.stations[id]:DEF[id].kind==='deep')&&(S.sectors[id].ast||[]).some(a=>!a.wpt&&oreTotal(a)>0));
  const home=sys[0];if(!home)return{err:'no field'};
  while(t<mins*60){const buyers=Object.keys(S.stations).filter(id=>buyer(S.stations[id])&&HOP[home][id]!=null&&HOP[home][id]<=3);if(!buyers.length)break;const s=S.sectors[home];P.cargo={};let m=0,mt=0;const A=s.ast.filter(a=>!a.wpt&&oreTotal(a)>0).sort((a,b)=>oreVal(b)-oreVal(a));
    for(const a of A){while(m<hold&&oreTotal(a)>0){const k=mainOre(a);a.ore[k]--;if(!a.ore[k])delete a.ore[k];inv.add(P.cargo,k,1);m+=mass(k);mt+=1/(rate*(typeof oreHard==='function'?oreHard(k):1))}if(m>=hold)break}
    if(!m)break;
    // sell where it pays best (quoted), the trip there and back counted
    let best=null,bv=-1;for(const b of buyers){const c=dockAt(b);let v=0;for(const k in P.cargo)v+=mSell(c,k)*P.cargo[k];const h=HOP[home][b],tt=h?2*h*jumpSec(cls)+2*T.sg/spd(cls):2*1700/spd(cls);const r=v/(tt+T.dock);if(r>bv){bv=r;best={b,tt}}}
    const dt=mt+best.tt+T.dock;dockAt(best.b);const c1=P.credits;for(const k of Object.keys(P.cargo))sellAll(k);tons+=m;cyc++;t+=dt;adv(dt)}
  return{act:'mine',cls,g,tier,crh:Math.round((P.credits-c0)/(t/3600)),tph:Math.round(tons/(t/3600)),cyc,home}}
function oreVal(a){let v=0;for(const k in a.ore)v+=baseValue(k)*a.ore[k];return v/Math.max(1,oreTotal(a))}
function bestOre(a){let b=null,bv=-1;for(const k in a.ore)if(a.ore[k]>0&&baseValue(k)>bv){bv=baseValue(k);b=k}return b}
// ---- hauling: greedy trade runs: at each stop, the best buy-here sell-there within 3 jumps (by quotes, after the trip's time),
// executed with the dock's own buy and sell in the hull; safe = both ends in safe space, deep = either end in deep or contested space
const J=o=>JSON.parse(JSON.stringify(o==null?{}:o));
function trial(a,b,k,n){const P=S.player,Ra=S.stations[a],Rb=S.stations[b];const sv={ma:J(mkStock(Ra)),mb:J(mkStock(Rb)),ka:J(Ra.mk),kb:J(Rb.mk),tr:J(S.econ.treasury),cr:P.credits,cg:J(P.cargo),rt:J(P.rt),bo:J(P.bought),fp:J(P.fpBought)};let pr=-1e9;
  try{dockAt(a);P.cargo={};const c0=P.credits;const got=buyN(k,n);if(got>0){dockAt(b);sellAll(k)}pr=P.credits-c0}catch(e){}
  const ma=mkStock(Ra),mb=mkStock(Rb);for(const x in ma)delete ma[x];Object.assign(ma,sv.ma);for(const x in mb)delete mb[x];Object.assign(mb,sv.mb);Ra.mk=sv.ka;Rb.mk=sv.kb;S.econ.treasury=sv.tr;P.credits=sv.cr;P.cargo=sv.cg;P.rt=sv.rt;P.bought=sv.bo;P.fpBought=sv.fp;return pr}
function haul(cls,g,tier,mins){setShip(cls,g);const P=S.player,hold=CLASSES[cls].cargo,c0=P.credits;let t=0,runs=0,idle=0,frN=0,frCr=0,trCr=0;
  const ok=id=>buyer(S.stations[id]);let at=Object.keys(S.stations).find(id=>ok(id)&&(tier==='safe'?DEF[id].kind==='core':risk(id)==='deep'))||Object.keys(S.stations).find(ok);
  while(t<mins*60){if(!ok(at)){at=Object.keys(S.stations).find(ok);if(!at)break}const C=[];const ma=dockAt(at).market;
    for(const b of Object.keys(S.stations)){if(b===at||!ok(b))continue;const h=HOP[at][b];if(h==null||h>3)continue;if(tier==='safe'?(risk(at)!=='safe'||risk(b)!=='safe'):(risk(at)!=='deep'&&risk(b)!=='deep'))continue;
      for(const k in ma){if(!(ma[k]>0)||!MK_TRADE.has(k))continue;dockAt(at);const pb=mBuy(dockCtx(),k);dockAt(b);const ps=mSell(dockCtx(),k);if(ps<=pb)continue;const n=Math.min(ma[k],Math.floor(hold/mass(k)));const tt=h*jumpSec(cls)+2*T.sg/spd(cls)+T.dock;C.push({b,k,n,tt,q:(ps-pb)*n/tt})}}
    C.sort((x,y)=>y.q-x.q);let best=null,bv=0;for(const c of C.slice(0,10)){const pr=trial(at,c.b,c.k,c.n);const r=pr/c.tt;if(r>bv){bv=r;best=c}}
    // freight offers here (the game's own Freight jobs): pay over the trip's time
    let fb=null,fv=0;if(typeof frOffers==='function'&&MODE!=='trade'){dockAt(at);for(const o of frOffers(at,P)){if(tier==='safe'?o.risky:!o.risky)continue;const tt=o.h*jumpSec(cls)+2*T.sg/spd(cls)+T.dock;const r=o.pay/tt;if(r>fv){fv=r;fb={o,tt}}}}
    if(MODE==='freight')best=null,bv=0;
    if(fb&&fv>=bv){const cA=P.credits;dockAt(at);P.cargo={};const m=frTake(fb.o.id);dockAt(fb.o.to);frDeliver();frCr+=P.credits-cA;P.cargo={};P.frts=[];t+=fb.tt;adv(fb.tt);at=fb.o.to;runs++;frN++;continue}
    if(!best){idle++;const nb=Object.keys(S.stations).filter(b=>ok(b)&&HOP[at][b]===1&&(tier==='safe'?risk(b)==='safe':true));const nx=nb[(idle*7)%Math.max(1,nb.length)]||at;const tt=jumpSec(cls)+2*T.sg/spd(cls);t+=tt;adv(tt);at=nx;if(idle>40)break;continue}
    const cB=P.credits;dockAt(at);P.cargo={};buyN(best.k,best.n);dockAt(best.b);sellAll(best.k);P.cargo={};trCr+=P.credits-cB;t+=best.tt;adv(best.tt);at=best.b;runs++}
  return{act:'haul',cls,g,tier,crh:Math.round((P.credits-c0)/(t/3600)),runs,idle,frN,frCr:Math.round(frCr),trCr:Math.round(trCr),dC:Math.round(P.credits-c0),hrs:+(t/3600).toFixed(2)}}
return{mine,haul,adv,T}})();
"""
async def galaxy(pg,ONLY):
    ev=lambda c:pg.evaluate('c=>__dg.ev(c)',c)
    await pg.goto(GAME+'?name=Tester');await pg.wait_for_function('window.__dg&&__dg.ev("MDL.ready")',timeout=60000)
    await pg.evaluate("document.getElementById('mpName').value='Tester'");await pg.evaluate("document.getElementById('bLaunch').click()");await pg.wait_for_timeout(1200)
    await ev("undock()");await pg.wait_for_timeout(200)
    await pg.evaluate("m=>{window.INC_MODE=m}",os.environ.get('MODE','both'))
    await pg.evaluate("js=>__dg.ev(js)",JS)
    await ev("INC.adv(%d)"%(START*60))
    snap=await ev("JSON.stringify(S)")
    runs=[('mine','skiff',1),('mine','prospector',2),('mine','dredger',3),('mine','dredger',5),('haul','courier',1),('haul','freighter',2),('haul','bulker',3),('haul','bulker',5)]
    out={}
    for tier in ['safe','deep']:
      for a,cls,g in runs:
        if ONLY and a!=ONLY:continue
        await pg.evaluate("s=>__dg.ev('S=JSON.parse('+JSON.stringify(s)+')')",snap)
        r=json.loads(await ev("(()=>{try{return JSON.stringify(INC.%s('%s',%d,'%s',%d))}catch(e){return JSON.stringify({err:String(e.stack).slice(0,300)})}})()"%(a,cls,g,tier,MINS)))
        out[f'{tier} {a} {cls} g{g}']=r
    return out
async def main():
  GAL=int(os.environ.get('GAL','4'));ONLY=os.environ.get('ONLY')
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    allr=[]
    for gi in range(GAL):
      allr.append(await galaxy(pg,ONLY));print('galaxy',gi+1,'done',flush=True)
    import statistics as st
    keys=list(allr[0].keys());summ={}
    for k in keys:
      v=[g[k].get('crh') for g in allr if k in g and 'crh' in g[k]];er=[g[k]['err'][:120] for g in allr if k in g and 'err' in g[k]]
      summ[k]={'mean':round(st.mean(v)) if v else None,'min':min(v) if v else None,'max':max(v) if v else None,'n':len(v)}
      print(f"{k:28s} mean {summ[k]['mean']}  range {summ[k]['min']}-{summ[k]['max']}  n={len(v)}"+(f'  ERR {er[0]}' if er else ''),flush=True)
    json.dump({'runs':allr,'summary':summ},open(OUT,'w'));print('errors',errs[:3]);await b.close()
asyncio.run(main())
