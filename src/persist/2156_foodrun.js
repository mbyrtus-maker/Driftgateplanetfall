//@src persist/2156_foodrun.js
// ==== Spare Food and Med Supplies travel, and the shelves hold more (Matt, 30 Dec 2026: "My galaxy is short med supplies, food, and
// nitrel"; persistent test copy only)
// Halcyon held 7,616 t of Food while Varkesh, Ostrova and every freeport had none: AI merchants only ever carried ores and metal goods
// (TRADE_ITEMS), so a power whose farm world failed could never feed it again. And each power stopped making Med Supplies at 30 t.
//  - Supply runs: a power with more than FDR.g[k].keep of Food or Med Supplies sends a freighter with a lot of it to the freeport that has
//    least; the Compact pays for what it can afford. A power below .want buys a lot at the nearest freeport that has some, from its
//    treasury. One run a good, a power and a direction at a time. They are the merchants of 03_economy.js (S.traders): real loads on the
//    lanes, one jump a leg, real ships in view, paid through both treasuries.
//  - A power makes Med Supplies up to FDR.med (was 30) and a freeport up to FDR.fpMed (was 12), from the same gases and Conduit.
const FDR={med:120,fpMed:30,every:60,g:{food:{keep:400,want:150,fp:240,lot:60},med:{keep:60,want:20,fp:30,lot:15}}};
function fdrOn(){return !!S&&S.glen==='persist'&&!NET.cl&&!S.training&&!!S.colV}
function fdrBusy(f,k,out){return S.traders.some(t=>t.fdr===(out?'out':'in')&&t.side===f&&t.item===k)}
function fdrGo(f,k,n,A,B,out){const path=trPath(A.sid,B.sid);if(!path||path.length<2)return null;const got=inv.take(mkStock(A),k,n);if(!got)return null;
  const t={id:S.nextId++,side:f,item:k,n:got,from:A.sid,to:B.sid,path,leg:0,sector:A.sid,next:S.T+TRADER_HOP*.6,load:{[k]:got},cls:got*mass(k)>60?'bulker':'freighter',T0:S.T,fdr:out?'out':'in'};S.traders.push(t);
  if(WORLDS[t.sector])inW(WORLDS[t.sector],()=>spawnTrader(t,false));return t}
function fdrRun(f){const home=S.stations[FAC_HOME(f)],st=S.econ.stock[f];if(!home||!st||home.owner!==f)return;const fps=FREEPORTS.map(F=>S.stations[F.sid]).filter(isFreeF);
  for(const k in FDR.g){const G=FDR.g[k],have=st[k]||0;
    if(have>G.keep+G.lot&&!fdrBusy(f,k,true)){const way=R=>S.traders.reduce((a,t)=>a+(t.fdr==='out'&&t.item===k&&t.to===R.sid?t.n:0),0)+(dStore(R)[k]||0);
      const B=fps.filter(R=>way(R)+G.lot<=G.fp).sort((a,b)=>way(a)-way(b)||HOP[home.sid][a.sid]-HOP[home.sid][b.sid])[0];
      if(B&&(S.econ.treasury.neutral||0)>=stPrice(B,k)*G.lot)fdrGo(f,k,G.lot,home,B,true)}
    else if(have<G.want&&!fdrBusy(f,k,false)){const A=fpNear(home.sid,s=>(s[k]||0)>=8);if(!A)continue;const pr=Math.ceil(stPrice(A,k)*1.06),n=Math.min(G.lot,dStore(A)[k]||0,Math.floor((S.econ.treasury[f]||0)/pr));if(n<4)continue;
      const t=fdrGo(f,k,n,A,home,false);if(t)transfer(f,'neutral',pr*t.n)}}}
{const o=tradersTick;tradersTick=function(){try{if(fdrOn()&&!(S.T<S.fdrT)){S.fdrT=S.T+FDR.every;S.traders=S.traders||[];for(const f of FAC_IDS)fdrRun(f)}}catch(e){console.error(e)}return o.apply(this,arguments)}}
// a delivery moves the market's local level, which only the trade goods have from the start
{const o=traderArrive;traderArrive=function(t){try{if(t&&t.fdr){const B=S.stations[t.to];if(B){const m=mkOf(B);m[t.item]=m[t.item]||0}}}catch(e){console.error(e)}return o.apply(this,arguments)}}
{const o=factionIndustry;factionIndustry=function(f){const r=o.apply(this,arguments);try{if(fdrOn()&&FAC_IDS.includes(f))craftAbstract(S.econ.stock[f],'med',1,FDR.med)}catch(e){console.error(e)}return r}}
{const o=neutralIndustry;neutralIndustry=function(){const r=o.apply(this,arguments);try{if(fdrOn())for(const st of fpStores())craftAbstract(st,'med',1,FDR.fpMed)}catch(e){console.error(e)}return r}}
