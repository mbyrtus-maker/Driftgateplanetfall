// Fast galaxy runs (1 Dec 2026): whole galaxies headless in Node (tools/nodegame.js), strategic ticks only, nobody watching
// any system, so every battle goes through the live-fitted model (04b_livefit.js). Counts battles by kind, convoys lost to
// each raider side, and the winner.  node tools/galaxyfast.js GAMES HOURS out.json [--workers 2] [--tune file.js]
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const {Worker,isMainThread,parentPort,workerData}=require('worker_threads');
const SETUP=`(()=>{window._g={won:null,n:{},err:[],cv:{}};galaxyWon=function(s,how){_g.won=[Math.round(S.T/60),s,how||'hold'];S.won=s};
 const cnt=(name,fn)=>function(){_g.n[name]=(_g.n[name]||0)+1;return fn.apply(this,arguments)};
 resolveAbstract=cnt('offensive',resolveAbstract);resolveCapHit=cnt('hunter v capital',resolveCapHit);raidFight=cnt('raid',raidFight);
 const lb=lfBattle;lfBattle=function(A,B){_g.n.battles=(_g.n.battles||0)+1;return lb.apply(this,arguments)};
 const hl=haulLost;haulLost=function(t,sid,by){const k=sideNorm(by)||'?';_g.cv[k]=(_g.cv[k]||0)+1;return hl.apply(this,arguments)};
 const fe=frameErr;frameErr=function(w,e){if(_g.err.length<5)_g.err.push(w+': '+String(e&&e.message||e).slice(0,120));return fe.apply(this,arguments)};
 window._gRun=function(maxT){FEED.length=0;for(const k of Object.keys(WORLDS))delete WORLDS[k];W=null;newGame('halcyon',launchCls(),'Tester');S.player.name='Tester';startWith(S);running=false;exitSector();W=null;
   _g.won=null;_g.n={};_g.cv={};_g.snap=[];let conv0=0;const seen=new Set();
   while(S.T<maxT&&!_g.won){S.T+=10;try{strategicTick();updateEvents()}catch(e){if(_g.err.length<5)_g.err.push('tick: '+String(e.message).slice(0,160))}
     for(const t of S.traders||[])if(t.kind==='haul'&&!seen.has(t.id)){seen.add(t.id);conv0++}
     if(S.T%1800===0)_g.snap.push({t:S.T/60,c:controlCounts(),fr:(S.frigates||[]).length})}
   return JSON.stringify({won:_g.won||[Math.round(S.T/60),'none','unfinished'],n:_g.n,convoys:conv0,lost:_g.cv,err:_g.err,snap:_g.snap})};
 return 1})()`;
if(!isMainThread){const {load}=require('./nodegame.js');const g=load({quiet:true});
  setTimeout(()=>{g.ev("selFac='halcyon';document.getElementById('bLaunch').click()");g.ev("LEADT.mode='neutral';1");if(workerData.tune)g.ev(workerData.tune);g.ev(SETUP);
    parentPort.on('message',m=>{let r;try{r=JSON.parse(g.ev(`_gRun(${m.maxT})`))}catch(e){r={won:[0,'none','error'],err:[String(e).slice(0,200)]}}parentPort.postMessage({id:m.id,r})});parentPort.postMessage({ready:1})},50);return}
const a=process.argv.slice(2),GAMES=+a[0],H=+a[1],OUT=a[2];const opt=(k,d)=>{const i=a.indexOf('--'+k);return i<0?d:a[i+1]};
const WK=+opt('workers',os.cpus().length),tune=opt('tune',null)?fs.readFileSync(opt('tune'),'utf8'):'';
(async()=>{const t0=Date.now(),res=[];let next=0,mid=0;
  await Promise.all(Array.from({length:WK},()=>new Promise(done=>{const w=new Worker(__filename,{workerData:{tune}});
    const go=()=>{if(next>=GAMES){w.terminate();done();return}next++;w.postMessage({id:++mid,maxT:Math.round(H*3600)})};
    w.on('message',m=>{if(m.ready){go();return}res.push(m.r);fs.writeFileSync(OUT,JSON.stringify(res));const r=m.r;console.log(res.length,JSON.stringify(r.won),'convoys',r.convoys,'lost',JSON.stringify(r.lost),r.err&&r.err.length?r.err[0]:'');go()})})));
  const c={};for(const r of res)c[r.won[1]]=(c[r.won[1]]||0)+1;const n=res.length;
  console.log(`${n} galaxies in ${Math.round((Date.now()-t0)/1000)} s | `+Object.entries(c).sort((x,y)=>y[1]-x[1]).map(([k,v])=>`${k} ${v} (${Math.round(100*v/n)}%)`).join(' '))})();
