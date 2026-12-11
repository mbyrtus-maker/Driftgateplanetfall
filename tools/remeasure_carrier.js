// Re-run only the jobs with a carrier in them (10 Dec 2026, carrier cannon), on the current build, and swap their rows into
// a finished re-measure's outputs (live_out/*.json, by job name). Run after tools/remeasure.js has finished, from the same
// folder, with the new index.html in place:   node tools/remeasure_carrier.js [workers]
// The carrier-only runs and their logs go to live_out/car/; the originals are kept there as *.pre.json before the swap.
'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),{spawnSync}=require('child_process');
const ROOT=path.join(__dirname,'..'),OUT=path.join(ROOT,'live_out'),CAR=path.join(OUT,'car'),JOBS=path.join(__dirname,'calib_jobs');
const W=+(process.argv[2]||os.cpus().length);fs.mkdirSync(CAR,{recursive:true});
const J=f=>JSON.parse(fs.readFileSync(path.isAbsolute(f)?f:path.join(JOBS,f),'utf8'));
const S=['--n','50','--min','30','--eps','.08','--gals','6'],C=['--n','60','--min','30','--eps','.08'],F=['--n','400','--min','150','--eps','.04'];
const steps=[['fights','full_f.json','f_out.json',F],['fights','gap3_f.json','f3_out.json',F],['fights','night_f.json','f5_out.json',F],
  ['caps','night_c.json','c5_out.json',C],['caps','subab.json','subab_out.json',C],['caps','rav_c.json','c6_out.json',C],
  ['siege','l0_s.json','s7_out.json',S],['siege','unb_s.json','s8_out.json',S],['siege','ftr_s.json','s9_out.json',S],
  ['siege','nocut_s.json','s6_out.json',S],['siege',path.join(OUT,'night_s_rest.json'),'s5_out.json',S]];
// a job has a carrier if any unit in it is one ('carrier', 'carrier:w0', 'carrier+flak', ...)
const hasCar=j=>JSON.stringify(j.slice(1)).includes('"carrier');
const t0=Date.now();let total=0;
for(const[kind,jobs,out,o]of steps){const main=path.join(OUT,out);if(!fs.existsSync(main)){console.log('missing',out,'- run tools/remeasure.js first');process.exit(1)}
  const L=J(jobs).filter(hasCar);if(!L.length){console.log('no carrier jobs in',path.basename(jobs));continue}
  const dst=path.join(CAR,out),jf=path.join(CAR,'jobs_'+out);fs.writeFileSync(jf,JSON.stringify(L));total+=L.length;
  if(!(fs.existsSync(dst)&&fs.statSync(dst).size>2)){console.log(`== ${kind} ${L.length} carrier jobs of ${path.basename(jobs)} -> ${out}  (${Math.round((Date.now()-t0)/60000)} min in)`);
    const r=spawnSync(process.execPath,[path.join(__dirname,'simfast.js'),kind,jf,dst+'.tmp','--workers',String(W),...o],{stdio:['ignore','pipe','pipe'],maxBuffer:1<<28});
    fs.writeFileSync(dst+'.log',String(r.stdout||'')+String(r.stderr||''));if(r.status!==0||!fs.existsSync(dst+'.tmp')){console.log('FAILED',out,'see',dst+'.log');process.exit(1)}
    fs.renameSync(dst+'.tmp',dst)}
  const pre=path.join(CAR,out.replace('.json','.pre.json'));if(!fs.existsSync(pre))fs.copyFileSync(main,pre);
  const nw=new Map(JSON.parse(fs.readFileSync(dst,'utf8')).map(r=>[r.name,r]));let sw=0;
  const rows=JSON.parse(fs.readFileSync(pre,'utf8')).map(r=>nw.has(r.name)?(sw++,nw.get(r.name)):r);fs.writeFileSync(main,JSON.stringify(rows));
  console.log('  swapped',sw,'rows into',out)}
console.log('carrier jobs',total,'all done in',Math.round((Date.now()-t0)/60000),'min; send live_out back')
