// Compare a re-measure's finished outputs (live_out/*.json) with the last fitted data (tools/live_combat_data.json), by job
// name (10 Dec 2026). Prints, per kind, how many jobs matched, the mean change and the biggest changes of the main share:
// fights pA (side A wins), caps A_wins, danger lost, sieges live_win (the attackers take it). Run from the remeasure folder:
//   node tools/remeasure_diff.js [live_out] [top]
'use strict';
const fs=require('fs'),path=require('path');
const dir=process.argv[2]||'live_out',top=+(process.argv[3]||12);
const old=JSON.parse(fs.readFileSync(path.join(__dirname,'live_combat_data.json'),'utf8'));
const kinds={fights:['pA',['f_out','f3_out','f5_out']],caps:['A_wins',['c5_out','c6_out','subab_out']],danger:['lost',['d_out']],sieges:['live_win',['s7_out','s8_out','s9_out','s6_out','s5_out']]};
const pct=x=>x==null?'  - ':(100*x).toFixed(0).padStart(3)+'%';
for(const [k,[key,files]] of Object.entries(kinds)){const O=new Map(old[k].map(r=>[r.name,r]));const rows=[];const done=[];
  for(const f of files){const p=path.join(dir,f+'.json');if(!fs.existsSync(p))continue;done.push(f);for(const r of JSON.parse(fs.readFileSync(p,'utf8'))){const o=O.get(r.name);if(!o||o[key]==null||r[key]==null)continue;rows.push({name:r.name,o:o[key],n:r[key],d:r[key]-o[key],so:o.secs,sn:r.secs})}}
  if(!done.length){console.log(`\n${k}: no finished output yet`);continue}
  const m=rows.reduce((a,r)=>a+r.d,0)/Math.max(1,rows.length),ma=rows.reduce((a,r)=>a+Math.abs(r.d),0)/Math.max(1,rows.length);
  console.log(`\n${k} (${done.join(', ')}): ${rows.length} jobs matched, mean change ${(100*m).toFixed(1)} pts, mean size ${(100*ma).toFixed(1)} pts, moved 15+ pts: ${rows.filter(r=>Math.abs(r.d)>=.15).length}`);
  for(const r of rows.sort((a,b)=>Math.abs(b.d)-Math.abs(a.d)).slice(0,top))console.log(`  ${pct(r.o)} -> ${pct(r.n)}  (${r.so==null?'-':Math.round(r.so)}s -> ${r.sn==null?'-':Math.round(r.sn)}s)  ${r.name}`)}
