// Yard repair for capitals (936_yardrep.js): usage node tools/tests/yardrep.js [page]. A capital at its side's L1 Depot heals half to full, spending Alloy Plate; none for another side, in a fight, moving or without plate; the yard rate; ledger exact.
const {load}=require(require('path').join(__dirname,'..','nodegame.js'));
const g=load({quiet:true,file:process.argv[2]||require('path').join(__dirname,'..','..','index.html')});setTimeout(()=>{g.ev("selFac='halcyon';document.getElementById('bLaunch').click()");setTimeout(()=>{
const r=g.ev(`(()=>{const out={};
 const f='varkesh';const sid=Object.keys(S.stations).find(k=>{const R=S.stations[k];return R.owner===f&&R.kind==='depot'&&!R.fwd&&!WORLDS[k]&&(!S.yards[f]||S.yards[f].sector!==k)});
 const R=S.stations[sid];const st=storeOf(R);if(!st)return JSON.stringify({nostore:sid,kind:R.kind});st.plate=(st.plate||0)+200;const l0=ledger();
 const t=makeEscort('halcyon',sid,{});t.side='halcyon';
 out.other=(()=>{t.hull=capHullMax(t)*.5;t.fightT=-1e9;const h0=t.hull;yrepTick();return {h0,h1:t.hull}})();
 t.side=f;t.hull=capHullMax(t)*.5;t.dest=null;const mx=capHullMax(t);const p0=st.plate||0;
 out.lvl=depotLevel(R);out.rate=yrepRate(t,R);
 let n=0;while(t.hull<mx&&n<500){yrepTick();n++}
 out.ticks=n;out.min=n*10/60;out.plate=p0-(st.plate||0);out.full=t.hull>=mx;
 t.hull=mx*.5;t.fightT=S.T;const h=t.hull;yrepTick();out.inFight=t.hull===h;out.dbg=[h,t.hull,t.fightT,S.T,t.dest,t.live];t.fightT=-1e9;
 t.dest='x';const h2=t.hull;yrepTick();out.moving=t.hull===h2;t.dest=null;
 const had=st.plate;st.plate=0;yrepTick();out.noPlate=t.hull<=h+mx*.011;st.plate=had;
 const Y=(S.yards[f]||{}).sector||FAC_HOME(f);out.Y=Y;t.sector=Y;t.hull=mx*.5;out.yardRate=yrepBase(t)?yrepRate(t,yrepBase(t)):null;
 const l=ledger();let b=[];for(const e of RAWS)if(Math.abs(l.tot[e]-l0.tot[e])>1e-6)b.push(e+':'+(l.tot[e]-l0.tot[e]));out.ledger=b.length?b.join(' '):'exact';
 return JSON.stringify(out)})()`);console.log(r);process.exit(0)},1500)},500);
