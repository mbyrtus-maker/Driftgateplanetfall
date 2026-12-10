// The report for a sims folder: node report.js <results folder>
'use strict';const fs=require('fs'),path=require('path');
const SIDES=['halcyon','varkesh','ostrova','brood'],NAME={halcyon:'Halcyon',varkesh:'Varkesh',ostrova:'Ostrova',brood:'Brood'};
const med=a=>{a=a.filter(x=>x!=null&&!isNaN(x)).sort((x,y)=>x-y);return a.length?a[a.length>>1]:null};
const fmt=v=>v==null?'–':Math.abs(v)>=1e6?(v/1e6).toFixed(1)+'M':Math.abs(v)>=1e4?Math.round(v/1e3)+'k':String(Math.round(v*10)/10);
function write(dir){const D=JSON.parse(fs.readFileSync(path.join(dir,'results.json'),'utf8')),G=D.games,N=G.length,H=D.args.hours;
  const first={},tm={},sec=[],lead=[];let none=0;
  for(const g of G){const a=g.asc[0];if(!a){none++;continue}first[a.side]=(first[a.side]||0)+1;(tm[a.side]=tm[a.side]||[]).push(a.T/3600);
    const s=Object.entries(a.n).filter(([k])=>k!==a.side).sort((x,y)=>y[1]-x[1])[0];if(s){sec.push(s[1]);lead.push((a.n[a.side]||0)-s[1])}}
  // second place over the run: from hour 24 to the end
  const sec2=[],lead2=[];let s5=0,tot=0,chg=[];for(const g of G){let last=null,c=0;g.hours.forEach((h,i)=>{const e=Object.entries(h).sort((a,b)=>b[1]-a[1]);if(!e.length)return;if(e[0][0]!==last){if(last)c++;last=e[0][0]}
    if(i>=23){lead2.push(e[0][1]);sec2.push(e[1]?e[1][1]:0);tot++;if(e[1]&&e[1][1]>=5)s5++}});chg.push(c)}
  const pct=k=>Math.round(100*(first[k]||0)/N);
  let h=`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Planetfall sims: ${N} galaxies</title><style>
body{font:14px/1.45 system-ui,sans-serif;margin:24px;max-width:1100px;color:#1d2330}h1{font-size:20px}h2{font-size:16px;margin-top:28px}
table{border-collapse:collapse;margin:8px 0}td,th{border:1px solid #ccd3de;padding:4px 9px;text-align:right}th{background:#eef2f7}td:first-child,th:first-child{text-align:left}
.n{color:#5b6576}</style></head><body><h1>Planetfall persistent sims</h1>
<p class="n">${N} galaxies × ${H} h · Brood production ×${D.args.brood}${D.args.tune?' · tune '+D.args.tune:''} · neutral leaders · page errors ${G.reduce((a,g)=>a+(g.errs||[]).length,0)}</p>
<h2>Who reaches the first Ascendancy (Brood: a Devouring)</h2><table><tr><th>Side</th><th>Share</th><th>Median hour</th><th>Range</th></tr>`;
  for(const k of SIDES)h+=`<tr><td>${NAME[k]}</td><td>${pct(k)}%</td><td>${fmt(med(tm[k]||[]))}</td><td>${tm[k]?fmt(Math.min(...tm[k]))+' to '+fmt(Math.max(...tm[k])):'–'}</td></tr>`;
  h+=`<tr><td>Nobody by hour ${H}</td><td>${Math.round(100*none/N)}%</td><td></td><td></td></tr></table>
<p>At that moment second place held a median <b>${fmt(med(sec))}</b> systems (most ${sec.length?Math.max(...sec):'–'}); the winner led by a median ${fmt(med(lead))}.</p>
<p>From hour 24 on: leader median <b>${fmt(med(lead2))}</b> systems, second place <b>${fmt(med(sec2))}</b>, second place on 5 or more in ${tot?Math.round(100*s5/tot):0}% of hours; the lead changed hands a median ${fmt(med(chg))} times a galaxy.</p>`;
  const HRS=[1,3,6,12,24,36,48,72,96,168].filter(x=>x<=H);
  const tab=(title,fn)=>{let t=`<h2>${title} (median across galaxies)</h2><table><tr><th>Side</th>${HRS.map(x=>`<th>h${x}</th>`).join('')}</tr>`;
    for(const k of SIDES)t+=`<tr><td>${NAME[k]}</td>${HRS.map(x=>`<td>${fmt(med(G.map(g=>fn(g,x-1,k))))}</td>`).join('')}</tr>`;return t+'</table>'};
  h+=tab('Systems held',(g,i,k)=>g.hours[i]?(g.hours[i][k]||0):null);
  const E=(j)=>(g,i,k)=>g.eco&&g.eco[i]&&g.eco[i][k]?g.eco[i][k][j]:null;
  h+=tab('Treasury (cr)',E(0))+tab('Warehouse, value (cr)',E(1))+tab('Fleet stores, value (cr)',E(2))+tab('Capital ships',E(3))+tab('Ship tier',E(4))+tab('Wire in the warehouse',E(5))+tab('Coil in the warehouse',E(6))+tab('Raw ore in the warehouse (t)',E(7));
  h+=`<h2>Freeport Compact treasury</h2><table><tr>${HRS.map(x=>`<th>h${x}</th>`).join('')}</tr><tr>${HRS.map(x=>`<td>${fmt(med(G.map(g=>g.eco&&g.eco[x-1]?g.eco[x-1].neutral[0]:null)))}</td>`).join('')}</tr></table>`;
  h+=`<h2>Each galaxy</h2><table><tr><th>#</th><th>First</th><th>Hour</th><th>At the end</th><th>Rebellions</th></tr>`;
  G.forEach((g,i)=>{const a=g.asc[0],e=g.hours[g.hours.length-1]||{};h+=`<tr><td>${i+1}</td><td>${a?NAME[a.side]||a.side:'–'}</td><td>${a?fmt(a.T/3600):''}</td><td>${SIDES.map(k=>NAME[k][0]+' '+(e[k]||0)).join(' · ')}</td><td>${g.reb||0}</td></tr>`});
  fs.writeFileSync(path.join(dir,'report.html'),h+'</table></body></html>')}
module.exports={write};if(require.main===module)write(process.argv[2]);
