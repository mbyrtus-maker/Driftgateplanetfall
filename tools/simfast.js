// Fast live-combat measurements (30 Nov 2026): the browser harnesses' own setups (tools/calib_fights.py, calib_caps.py,
// calib_siege.py, calib_danger.py), run in Node with no browser (tools/nodegame.js), on every core, with an early stop and a
// per-build cache. The fights are the game's own worldUpdate, as before; only the page around them is gone.
//   node tools/simfast.js <fights|caps|siege|danger> jobs.json out.json [--n 200] [--min 40] [--eps .05] [--workers 2]
//        [--tune file.js] [--gals 3] [--maxt 240] [--nocache]
// --n is the most trials a job gets; it stops early once the 95% interval on its main share is within ±eps (after --min).
// Results land in out.json in the same row format as the Python harnesses, plus n, se and stop.
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),os=require('os');
const {Worker,isMainThread,parentPort,workerData}=require('worker_threads');
const ROOT=path.join(__dirname,'..'),TOOLS=__dirname;
function setupOf(kind){const f={fights:'calib_fights.py',caps:'calib_caps.py',siege:'calib_siege.py',danger:'calib_danger.py'}[kind];return fs.readFileSync(path.join(TOOLS,f),'utf8').match(/SETUP=r"""([\s\S]*?)"""/)[1]}
// ---- one trial of each kind, as the Python harness ran it
function trialExpr(kind,j,k,o){const J=JSON.stringify;
  if(kind==='fights'){const[name,sa,ca,ta,sb,cb,tb,op]=j,oo=op||{};return`JSON.stringify(CAL(${J({side:sa,cls:ca,t:ta,plain:oo.plainA||0,ace:oo.aceA||0})},${J({side:sb,cls:cb,t:tb,plain:oo.plainB||0})},${o.maxt||240},${k}))`}
  if(kind==='caps'){const[name,sa,ua,sb,ub]=j;return`JSON.stringify(CAPS(${J({side:sa,units:ua})},${J({side:sb,units:ub})},${o.maxt||300},${k}))`}
  if(kind==='siege'){const[name,att,tk,dfn,cls,tier,op]=j;return`JSON.stringify(SG_LIVE(${J(att)},${J(tk)},${J(dfn)},${J(cls)},${tier},${o.maxt||300},${J(op||null)}))`}
  if(kind==='danger'){const[name,unit,side,sel,secs]=j;return`JSON.stringify(DG_RUN(${J(unit)},${J(side)},${J(sel)},${secs},${k}))`}}
// the share each trial adds to (for the early stop)
function mainShare(kind,r){if(!r)return null;if(kind==='fights')return r.aUp&&!r.bUp?1:r.bUp&&!r.aUp?0:(r.aLeft>r.bLeft?.5:0);
  if(kind==='caps'){const up=(s)=>r[s].capsUp+r[s].fUp+r[s].merUp+r[s].merOut,fi=s=>r[s].capsUp+r[s].fUp;return r.A.mer?(r.A.merUp+r.A.merOut)/r.A.mer:(up('A')>0&&fi('B')===0?1:0)}
  if(kind==='siege')return r.won;if(kind==='danger')return r.lost}
function aggregate(kind,j,R){const n=R.length,m=f=>Math.round(R.reduce((a,r)=>a+f(r),0)/n*1000)/1000;const name=j[0];
  if(kind==='fights'){let w=0,d=0;for(const r of R){if(r.aUp&&!r.bUp)w++;else if(r.bUp&&!r.aUp){}else{d++;if(r.aLeft>r.bLeft)w+=.5}}return{name,live_pA:Math.round(w/n*1000)/1000,draws:d,lossA:m(r=>1-r.aLeft),lossB:m(r=>1-r.bLeft),secs:m(r=>r.t),n}}
  if(kind==='caps'){const has=(s,k)=>R[0][s][k]>0,win=(s,o)=>m(r=>(r[s].capsUp+r[s].fUp+r[s].merUp+r[s].merOut)>0&&(r[o].capsUp+r[o].fUp)===0?1:0);
    return{name,A_wins:win('A','B'),B_wins:win('B','A'),A_capsUp:has('A','caps')?m(r=>r.A.capsUp/r.A.caps):null,A_capHull:has('A','caps')?m(r=>r.A.capHull||0):null,B_capsUp:has('B','caps')?m(r=>r.B.capsUp/r.B.caps):null,B_capHull:has('B','caps')?m(r=>r.B.capHull||0):null,
      A_fLeft:has('A','fs')?m(r=>r.A.fUp/r.A.fs):null,B_fLeft:has('B','fs')?m(r=>r.B.fUp/r.B.fs):null,A_wingLeft:R.some(r=>r.A.wing!=null)?m(r=>r.A.wing==null?1:r.A.wing):null,B_wingLeft:R.some(r=>r.B.wing!=null)?m(r=>r.B.wing==null?1:r.B.wing):null,A_merSafe:has('A','mer')?m(r=>(r.A.merUp+r.A.merOut)/r.A.mer):null,secs:m(r=>r.t),n}}
  if(kind==='siege'){const W=R.filter(r=>r.wing!=null);return{name,live_win:m(r=>r.won),live_alive:m(r=>r.alive/r.n),secs:m(r=>r.t),n,where:[...new Set(R.map(r=>r.where))].sort(),gar:m(r=>r.gar||0),sHull:m(r=>r.sh||0),capHull:R[0].capHull!=null?m(r=>r.capHull):null,lvl:[...new Set(R.map(r=>r.lvl))].sort(),D:R.find(r=>r.D0)?R.find(r=>r.D0).D0:undefined,wingLeft:W.length?Math.round(W.reduce((a,r)=>a+r.wing,0)/W.length*1000)/1000:null,...(()=>{/* losses kept apart for won and lost trials (2 Dec 2026): a won assault loses little, a failed one nearly everything */const mm=(L,f)=>L.length?Math.round(L.reduce((a,r)=>a+f(r),0)/L.length*1000)/1000:null,Wn=R.filter(r=>r.won),Ls=R.filter(r=>!r.won),g0=r=>(r.D0||[]).filter(u=>u.cls).length;return{retreated:mm(R,r=>r.retreat?1:0),n_won:Wn.length,alive_won:mm(Wn,r=>r.alive/r.n),alive_lost:mm(Ls,r=>r.alive/r.n),garLeft_won:mm(Wn,r=>g0(r)?Math.min(1,(r.gar||0)/g0(r)):0),garLeft_lost:mm(Ls,r=>g0(r)?Math.min(1,(r.gar||0)/g0(r)):1),capHull_won:R[0].capHull!=null?mm(Wn,r=>r.capHull):null,capHull_lost:R[0].capHull!=null?mm(Ls,r=>r.capHull):null}})()}}
  if(kind==='danger'){const[,unit,side,sel,secs]=j;return{name,unit,sel,secs,lost:m(r=>r.lost),n,where:[...new Set(R.map(r=>r.sid))].sort(),meanT:m(r=>r.t)}}}
// ---------------------------------------------------------------- worker: one game, trials on request
if(!isMainThread){const {load}=require('./nodegame.js');const {kind,tune,ts}=workerData;let g=null,gal=-1;
  function boot(galaxy){g=load({quiet:true});return new Promise(res=>setTimeout(()=>{g.ev("document.getElementById('bLaunch').click()");if(tune)g.ev(tune);if(ts)g.ev(ts);g.ev(setupOf(kind));gal=galaxy;res()},50))}
  parentPort.on('message',async msg=>{try{if(msg.galaxy!==undefined&&msg.galaxy!==gal||!g)await boot(msg.galaxy||0);
      const out=g.ev(trialExpr(kind,msg.job,msg.k,msg.o));parentPort.postMessage({id:msg.id,r:out?JSON.parse(out):null})}catch(e){parentPort.postMessage({id:msg.id,err:String(e&&e.stack||e).slice(0,400)})}});
  return}
// ---------------------------------------------------------------- main
const argv=process.argv.slice(2),kind=argv[0],jobs=JSON.parse(fs.readFileSync(argv[1],'utf8')),OUT=argv[2];
{const seen=new Set();for(const j of jobs){if(seen.has(j[0])){console.error('two jobs share the name '+JSON.stringify(j[0])+': their trials would be pooled; rename one');process.exit(2)}seen.add(j[0])}}   // (3 Dec 2026)
const opt=(k,d)=>{const i=argv.indexOf('--'+k);return i<0?d:(argv[i+1]===undefined||argv[i+1].startsWith('--')?true:argv[i+1])};
const N=+opt('n',200),MIN=+opt('min',40),EPS=+opt('eps',.05),WK=+opt('workers',Math.max(1,os.cpus().length)),GALS=+opt('gals',3),NOCACHE=!!opt('nocache',false);
const o={maxt:opt('maxt',null)};if(o.maxt)o.maxt=+o.maxt;
const tune=opt('tune',null)?fs.readFileSync(opt('tune'),'utf8'):'';
// the browser harnesses ran with the page's own timers; here a strategic second is advanced by the setups themselves
const build=crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT,'index.html'))).update(setupOf(kind)).update(tune).digest('hex').slice(0,12);
const CACHE=path.join(TOOLS,'simcache');if(!fs.existsSync(CACHE))fs.mkdirSync(CACHE);
const ckey=j=>path.join(CACHE,crypto.createHash('sha1').update(build+JSON.stringify([kind,j,N,MIN,EPS,o,GALS])).digest('hex').slice(0,16)+'.json');
(async()=>{const t0=Date.now();const W=[];for(let i=0;i<WK;i++)W.push(new Worker(__filename,{workerData:{kind,tune}}));let mid=0;const wait={};
  for(const w of W)w.on('message',m=>{const f=wait[m.id];delete wait[m.id];f(m)});
  const run=(w,job,k,galaxy)=>new Promise(res=>{const id=++mid;wait[id]=res;w.postMessage({id,job,k,o,galaxy})});
  const res=[];
  // sieges and danger runs: galaxy by galaxy, every job's trials in a galaxy before the next, so each worker builds each
  // galaxy (a fresh game plus an hour of strategic ticks) once per run instead of once per job
  if(kind==='siege'||kind==='danger'){const per=Math.max(1,Math.ceil(N/GALS)),todo=[],R={},E={};
    for(const j of jobs){const ck=ckey(j);if(!NOCACHE&&fs.existsSync(ck)){const row=JSON.parse(fs.readFileSync(ck,'utf8'));row.cached=true;res.push(row);console.log(JSON.stringify(row));continue}todo.push(j);R[j[0]]=[];E[j[0]]=[]}
    for(let g=0;g<GALS;g++){const q=[];for(const j of todo)for(let i=0;i<per;i++)q.push([j,i+g*7]);
      // each worker takes the next trial as it frees up; the galaxy index makes a worker rebuild only when g moves on
      await Promise.all(W.map(async w=>{while(q.length){const [j,k]=q.shift();const m=await run(w,j,k,g);if(m.err)E[j[0]].push(m.err);else if(m.r)R[j[0]].push(m.r)}}));
      console.error(`galaxy ${g+1}/${GALS} done`)}
    for(const j of todo){const L=R[j[0]];if(!L.length){console.log(JSON.stringify({name:j[0],error:E[j[0]][0]||'no trials'}));continue}
      const row=aggregate(kind,j,L);const sh=L.map(r=>mainShare(kind,r)).filter(x=>x!=null),p=sh.reduce((a,b)=>a+b,0)/sh.length;row.se=Math.round(Math.sqrt(p*(1-p)/sh.length)*1000)/1000;row.stop='fixed';if(E[j[0]].length)row.errors=E[j[0]].slice(0,2);
      res.push(row);console.log(JSON.stringify(row));if(!E[j[0]].length)fs.writeFileSync(ckey(j),JSON.stringify(row))}
    fs.writeFileSync(OUT,JSON.stringify(res,null,0));console.log(`done ${jobs.length} jobs in ${Math.round((Date.now()-t0)/1000)} s, ${WK} workers, build ${build}`);for(const w of W)w.terminate();return}
  for(const j of jobs){const ck=ckey(j);if(!NOCACHE&&fs.existsSync(ck)){const row=JSON.parse(fs.readFileSync(ck,'utf8'));row.cached=true;res.push(row);console.log(JSON.stringify(row));continue}
    const R=[];let k=0,stop='max',errs=[];
    // siege and danger reload a fresh galaxy every N/GALS trials (as the Python harness did); fights and caps use one
    const per=kind==='siege'||kind==='danger'?Math.max(1,Math.ceil(N/GALS)):1e9;
    while(R.length<N){const batch=[];for(const w of W){if(k>=N)break;const kk=k++;batch.push(run(w,j,kk%per+Math.floor(kk/per)*7,Math.floor(kk/per)).then(m=>{if(m.err)errs.push(m.err);else if(m.r)R.push(m.r)}))}
      await Promise.all(batch);if(k>=N)break;if(errs.length>3)break;
      if(R.length>=MIN){const s=R.map(r=>mainShare(kind,r)).filter(x=>x!=null),p=s.reduce((a,b)=>a+b,0)/s.length,se=Math.sqrt(Math.max(p*(1-p),1/(s.length+1))/s.length);if(1.96*se<=EPS){stop='eps';break}}}
    if(!R.length){console.log(JSON.stringify({name:j[0],error:errs[0]||'no trials'}));continue}
    const row=aggregate(kind,j,R);const s=R.map(r=>mainShare(kind,r)).filter(x=>x!=null),p=s.reduce((a,b)=>a+b,0)/s.length;row.se=Math.round(Math.sqrt(p*(1-p)/s.length)*1000)/1000;row.stop=stop;if(errs.length)row.errors=errs.slice(0,2);
    res.push(row);console.log(JSON.stringify(row));if(!errs.length)fs.writeFileSync(ck,JSON.stringify(row));fs.writeFileSync(OUT,JSON.stringify(res,null,0))}
  fs.writeFileSync(OUT,JSON.stringify(res,null,0));console.log(`done ${jobs.length} jobs in ${Math.round((Date.now()-t0)/1000)} s, ${WK} workers, build ${build}`);for(const w of W)w.terminate()})();
