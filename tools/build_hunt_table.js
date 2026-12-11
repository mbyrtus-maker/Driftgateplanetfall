// Hunter groups against capital ships decided from live results (user, 4 Dec 2026: capitals died off-screen to hunter groups
// decided by the fitted model). Reads the live caps runs of tools/calib_jobs/hunt_c.json (capital group of Halcyon v Varkesh
// hunters, half bombers) and writes the LH block of src/js/04b_livefit.js. One table per capital group (sorted letters of
// C carrier, D destroyer, E escort). Each point: [d, hunters win, capital hull lost when the capitals win, hunters lost when the
// capitals win, hunters lost when the hunters win], live means; d = the hunters' dogfight value (class x tier x side, as the
// station tables); hunters' wins made non-decreasing in d. The game interpolates between points and holds the ends.
// (4 Dec 2026) also hunt_cw.json: a lone carrier with 0, 6 or 12 craft aboard (the rest out on a strike): tables C@0, C@6,
// C@12 (C = all 18 aboard); the game interpolates between them by the craft aboard.
//   node tools/build_hunt_table.js /path/hunt_out.json [/path/hunt_cw_out.json]
const fs=require('fs'),path=require('path');const ROOT=path.join(__dirname,'..'),JS=path.join(ROOT,'src/js/04b_livefit.js');
const src=fs.readFileSync(JS,'utf8');const LF=eval('('+src.match(/const LF=(\{[\s\S]*?\});\r?\n/)[1]+')');
const tierV=t=>LF.t[Math.max(1,Math.min(LF.t.length-1,Math.round(t||1)))];
const J={};for(const f of['hunt_c.json','hunt_cw.json','hunt_flak.json','hunt_shc.json','hunt_shr.json']){const p=path.join(__dirname,'calib_jobs',f);if(fs.existsSync(p))for(const j of JSON.parse(fs.readFileSync(p,'utf8')))J[j[0]]=j}
const R=[].concat(...process.argv.slice(2).map(f=>JSON.parse(fs.readFileSync(f,'utf8'))));const T={};
const sigOf=u=>{const w=u.find(c=>/^carrier:w\d+$/.test(c)),fl=u.length&&u.every(c=>/\+flak$/.test(c)),sc=u.length&&u.every(c=>/\+shc$/.test(c)),sr=u.length&&u.every(c=>/\+shr$/.test(c));return u.map(c=>/^carrier/.test(c)?'C':/^destroyer/.test(c)?'D':'E').sort().join('')+(w?'@'+w.split(':w')[1]:'')+(fl?'+F':sc?'+SC':sr?'+SR':'')};   /* (11 Dec 2026) +SC / +SR: every capital with a shield capacitor / recharger (hunt_shc.json, hunt_shr.json) */   /* +F: every capital with a flak battery (hunt_flak.json) */   /* CE@6: a carrier with 6 craft aboard and an escort */
for(const r of R){const j=J[r.name];if(!j||!r.n)continue;const sig=sigOf(j[2]);let d=0;for(const s of j[4]){const[,cls,t]=s.split(':');d+=(LF.q[cls]||1)*tierV(+t)*(LF.s[j[3]]||1)}
  const hw=r.B_wins,cw=1-hw,hullWin=cw>0?Math.max(0,Math.min(1,1-r.A_capHull/cw)):1,hl=1-(r.B_fLeft==null?1:r.B_fLeft);
  (T[sig]=T[sig]||[]).push({d,n:r.n,hw,hullWin,hl})}
const out={};for(const sig in T){const P=T[sig].sort((a,b)=>a.d-b.d);
  // pool-adjacent-violators on the hunters' win rate (more hunters never win less)
  const B=P.map(p=>({d:[p.d],n:p.n,w:p.hw*p.n,h:p.hullWin*p.n,l:p.hl*p.n}));for(let i=0;i<B.length-1;){if(B[i].w/B[i].n>B[i+1].w/B[i+1].n+1e-12){const b=B.splice(i+1,1)[0];B[i].d.push(...b.d);B[i].n+=b.n;B[i].w+=b.w;B[i].h+=b.h;B[i].l+=b.l;if(i>0)i--}else i++}
  out[sig]=B.map(b=>[+(b.d.reduce((a,x)=>a+x,0)/b.d.length).toFixed(3),+(b.w/b.n).toFixed(3),+(b.h/b.n).toFixed(3),+(b.l/b.n).toFixed(3),+(b.l/b.n).toFixed(3)])}
const blk='// <LH-TABLE> built by tools/build_hunt_table.js from live runs; do not edit by hand\nconst LH='+JSON.stringify(out)+';\n// </LH-TABLE>\n';
let s2=src;if(/\/\/ <LH-TABLE>[\s\S]*?\/\/ <\/LH-TABLE>\r?\n/.test(s2))s2=s2.replace(/\/\/ <LH-TABLE>[\s\S]*?\/\/ <\/LH-TABLE>\r?\n/,blk);else s2=s2+'\n'+blk;
fs.writeFileSync(JS,s2);for(const k in out)console.log(k,JSON.stringify(out[k]));
