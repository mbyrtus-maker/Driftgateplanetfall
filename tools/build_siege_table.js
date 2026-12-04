// Station fights decided from live results (user, 2 Dec 2026: "make sure it has live results not modeled results").
// Reads tools/live_combat_data.json and writes the LS block of src/js/04b_livefit.js. One table per
//   station key (kind + level) x attacker group (pow = Halcyon, Varkesh, Ostrova; brood; pirate)
//   x capital group beside the fighters ('' none; E, EE, D, DE, DEE; 'S' = a carrier's sortie)
// Each point: [d, win, attacker lost after a win, after a defeat, defending fighters lost after a win, after a defeat,
//              capital hull lost after a win, after a defeat], all live means. Nothing is fitted:
//   d   = attacker fighters' dogfight value - defending fighters' dogfight value (class x tier x side, the part of the model that
//         matches the live dogfights); it orders the runs of one table by force size
//   win = live win rate, made non-decreasing in d (pool-adjacent-violators, weighted by trials)
// The game interpolates in a straight line between two measured d and holds the end value past the ends.
//   node tools/build_siege_table.js
const fs=require('fs'),path=require('path');const ROOT=path.join(__dirname,'..'),JS=path.join(ROOT,'src/js/04b_livefit.js');
const D=JSON.parse(fs.readFileSync(path.join(__dirname,'live_combat_data.json'),'utf8'));
const src=fs.readFileSync(JS,'utf8');const LF=eval('('+src.match(/const LF=(\{[\s\S]*?\});\r?\n/)[1]+')');
const side=s=>s==='player'?'halcyon':s;const grp=s=>s==='brood'||s==='pirate'?s:'pow';
const tierV=t=>LF.t[Math.max(1,Math.min(LF.t.length-1,Math.round(t||1)))];
let ACE=null;const fv=u=>u.ace&&ACE?ACE:(LF.q[u.cls]||1)*tierV(u.tier)*(LF.s[side(u.side)]||1);
const ckey=u=>u.side==='brood'?(u.cap==='carrier'?'brood':'b'+u.cap):u.cap;
const skey=u=>u.lvl&&['depot','bdepot','outpost','boutpost'].includes(u.st)?u.st+u.lvl:u.st;
const sigOf=r=>{if(r.sortie)return'S';let e=0,d=0,c=0,rv=0;for(const u of r.A)if(u.cap){if(u.cap==='escort')e++;else if(u.cap==='frigate'||u.cap==='destroyer')d++;else if(u.cap==='carrier'&&u.side==='pirate')rv++;else c++}return c?null:'R'.repeat(rv)+'D'.repeat(d)+'E'.repeat(e)};   // R: the Ravager (3 Dec 2026)
{const AF=D.fights.filter(r=>r.A.length===1&&r.A[0].ace);const est=[];const bySide={};for(const r of AF)(bySide[r.A[0].side]=bySide[r.A[0].side]||[]).push(r);
  for(const sd in bySide){const P=bySide[sd].sort((a,b)=>a.B.length-b.B.length);let n50=null;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if(a.pA>=.5&&b.pA<.5){n50=a.B.length+(a.pA-.5)/(a.pA-b.pA)*(b.B.length-a.B.length);break}}
    if(n50==null&&P.length)n50=P[P.length-1].pA>=.5?P[P.length-1].B.length:P[0].B.length;const q=(LF.q.striker||1)*tierV(P[0].B[0].tier)*(LF.s[side(P[0].B[0].side)]||1);if(n50)est.push(n50*n50*q)}
  if(est.length)ACE=+(est.reduce((a,b)=>a+b,0)/est.length).toFixed(3)}
const W=[];let skipped=0;
for(const r of D.sieges){if(!r.D||!r.D.length||!r.n){skipped++;continue}const st=r.D.find(u=>u.st);if(!st){skipped++;continue}const sig=sigOf(r);if(sig==null){skipped++;continue}
  const fA=r.A.filter(u=>!u.cap),dF=r.D.filter(u=>u.cls),dC=r.D.filter(u=>u.cap);const g0=grp(side((r.A[0]||{}).side)),g=g0==='brood'?g0:g0+':'+(r.doc||'N')+(r.ace?'*':'');
  const d=fA.reduce((a,u)=>a+fv(u),0)-dF.reduce((a,u)=>a+fv(u),0)-dC.reduce((a,u)=>a+(LF.cap[ckey(u)]||0),0);
  const nw=r.n_won!=null?r.n_won:Math.round(r.live_win*r.n),nl=r.n-nw,inv1=x=>x==null?null:1-x;
  W.push({name:r.name,k:skey(st),g,sig,d,n:r.n,nw,nl,win:r.live_win,
    la_w:inv1(r.alive_won),la_l:inv1(r.alive_lost),lb_w:inv1(r.garLeft_won),lb_l:inv1(r.garLeft_lost),lc_w:inv1(r.capHull_won),lc_l:inv1(r.capHull_lost),la:1-(r.live_alive==null?1:r.live_alive)})}
// pool runs at the same d, then pool-adjacent-violators on the win rate; losses are averaged over the trials of that outcome
const F=['la_w','la_l','lb_w','lb_l','lc_w','lc_l'],WT={la_w:'nw',la_l:'nl',lb_w:'nw',lb_l:'nl',lc_w:'nw',lc_l:'nl'};
function blk(p){const b={d:[p.d],n:p.n,w:p.win*p.n};for(const f of F){const n=p[WT[f]],v=p[f];b[f]=v==null||!n?0:v*n;b[f+'n']=v==null?0:n}return b}
function join(a,b){a.d.push(...b.d);a.n+=b.n;a.w+=b.w;for(const f of F){a[f]+=b[f];a[f+'n']+=b[f+'n']}return a}
function table(P){P.sort((a,b)=>a.d-b.d);const B=[];for(const p of P){const l=B[B.length-1];if(l&&Math.abs(l.d[0]-p.d)<1e-9)join(l,blk(p));else B.push(blk(p))}
  for(let i=0;i<B.length-1;){if(B[i].w/B[i].n>B[i+1].w/B[i+1].n+1e-12){join(B[i],B.splice(i+1,1)[0]);if(i>0)i--}else i++}
  const out=[];for(const b of B){const ds=[...new Set(b.d)].sort((x,y)=>x-y);const v=F.map(f=>b[f+'n']?b[f]/b[f+'n']:null);
    for(const d of(ds.length>1?[ds[0],ds[ds.length-1]]:ds))out.push([+d.toFixed(3),+(b.w/b.n).toFixed(3),...v.map(x=>x==null?null:+x.toFixed(3))])}
  // an outcome never seen at a point (no wins there, say) takes that outcome's value from the nearest point that saw it: it is
  // weighted by a win rate of 0 (or 1) there, so it only matters between two points
  for(let c=2;c<8;c++){for(let i=0;i<out.length;i++)if(out[i][c]==null){let best=null,bd=1e9;for(let j=0;j<out.length;j++)if(out[j][c]!=null&&Math.abs(j-i)<bd){bd=Math.abs(j-i);best=out[j][c]}out[i][c]=best==null?(c>=6?null:(c%2===0?0:1)):best}}
  return out}
const by={};for(const p of W){const key=[p.k,p.g,p.sig].join('|');(by[key]=by[key]||[]).push(p)}
const T={};for(const key in by){const [k,g,sig]=key.split('|');((T[k]=T[k]||{})[g]=T[k][g]||{})[sig]=table(by[key])}
const LS={T,ace:ACE};const blkTxt='// <LS-TABLE> generated by tools/build_siege_table.js from tools/live_combat_data.json; do not edit by hand\nconst LS='+JSON.stringify(LS)+';\n// </LS-TABLE>';
let s2=src;if(/\/\/ <LS-TABLE>[\s\S]*?<\/LS-TABLE>/.test(s2))s2=s2.replace(/\/\/ <LS-TABLE>[\s\S]*?<\/LS-TABLE>/,()=>blkTxt);else s2=s2.replace(/\/\/ <\/LF-FIT>\r?\n/,m=>m+blkTxt+'\n');
fs.writeFileSync(JS,s2);
let nt=0;for(const k in T)for(const g in T[k])nt+=Object.keys(T[k][g]).length;
console.log('ace value (fighter-equivalents, live):',ACE);console.log(`live station tables: ${nt} (station x attacker x capital group), from ${W.length} runs; ${skipped} runs not usable (no station recorded, or a carrier in the fight)`);
for(const k of Object.keys(T).sort())console.log(' ',k.padEnd(10),Object.entries(T[k]).map(([g,G])=>g+': '+Object.entries(G).map(([s,P])=>(s||'fighters')+' '+P.length+'pt '+P[0][1]+'..'+P[P.length-1][1]).join(', ')).join(' | '));
