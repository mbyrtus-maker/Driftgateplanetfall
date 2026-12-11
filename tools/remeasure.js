// Re-measure every live combat table on the current build (10 Dec 2026, torpedo baseline), in Node, on every core.
// The same job sets and options that made tools/live_combat_data.json (fit_live.py assemble2), written under the names
// assemble2 reads. Each step is skipped if its output already exists, so it can be stopped and started again.
//   node tools/remeasure.js [workers]          (from the planetfall folder; needs only node)
// Then, where python3 with numpy and scipy is: python3 tools/fit_live.py assemble2 live_out && python3 tools/fit_live.py fit
//   && node tools/build_siege_table.js && python3 tools/build.py
'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),{spawnSync}=require('child_process');
const ROOT=path.join(__dirname,'..'),OUT=path.join(ROOT,'live_out'),JOBS=path.join(__dirname,'calib_jobs');
const W=+(process.argv[2]||os.cpus().length);fs.mkdirSync(OUT,{recursive:true});
const J=f=>JSON.parse(fs.readFileSync(path.join(JOBS,f),'utf8'));
// night_s rows that assemble2 replaces with later runs aren't run again
{const nocut=new Set(J('nocut_s.json').map(j=>j[0])),bdn=new Set(J('bdepot_fix.json').map(j=>j[0])),unb=new Set(J('unb_s.json').map(j=>j[0])),ftr=new Set(J('ftr_s.json').map(j=>j[0]));
  const rest=J('night_s.json').filter(j=>!(nocut.has(j[0])&&!bdn.has(j[0]))&&!unb.has(j[0])&&!ftr.has(j[0]));
  fs.writeFileSync(path.join(OUT,'night_s_rest.json'),JSON.stringify(rest));console.log('night_s jobs to run',rest.length,'of',J('night_s.json').length)}
const S=['--n','50','--min','30','--eps','.08','--gals','6'],C=['--n','60','--min','30','--eps','.08'],F=['--n','400','--min','150','--eps','.04'];
const steps=[['fights','full_f.json','f_out.json',F],['fights','gap3_f.json','f3_out.json',F],['fights','night_f.json','f5_out.json',F],
  ['caps','night_c.json','c5_out.json',C],['caps','subab.json','subab_out.json',C],['caps','rav_c.json','c6_out.json',C],
  ['danger','dg1.json','d_out.json',['--n','30','--min','30']],
  ['siege','l0_s.json','s7_out.json',S],['siege','unb_s.json','s8_out.json',S],['siege','ftr_s.json','s9_out.json',S],
  ['siege','nocut_s.json','s6_out.json',S],['siege',path.join(OUT,'night_s_rest.json'),'s5_out.json',S]];
const t0=Date.now();
for(const[kind,jobs,out,o]of steps){const dst=path.join(OUT,out);if(fs.existsSync(dst)&&fs.statSync(dst).size>2){console.log('skip',out,'(done)');continue}
  const jf=path.isAbsolute(jobs)?jobs:path.join(JOBS,jobs);console.log(`== ${kind} ${path.basename(jobs)} -> ${out}  (${Math.round((Date.now()-t0)/60000)} min in)`);
  const r=spawnSync(process.execPath,[path.join(__dirname,'simfast.js'),kind,jf,dst+'.tmp','--workers',String(W),...o],{stdio:['ignore','pipe','pipe'],maxBuffer:1<<28});
  fs.writeFileSync(dst+'.log',String(r.stdout||'')+String(r.stderr||''));if(r.status!==0||!fs.existsSync(dst+'.tmp')){console.log('FAILED',out,'see',dst+'.log');process.exit(1)}
  fs.renameSync(dst+'.tmp',dst);console.log('  done',out,String(r.stdout||'').trim().split('\n').pop())}
console.log('all done in',Math.round((Date.now()-t0)/60000),'min; send live_out back')
