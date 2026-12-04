// Drift check (30 Nov 2026): replays every live measurement in tools/live_combat_data.json through the game's own off-screen
// combat model (src/js/04b_livefit.js, loaded as it ships) and fails when the model and the live means part by more than
// the measurement can explain. Run it after any change to combat, ships, stations or the fit:  node tools/drift_check.js
// Tolerance on a win share: the larger of 0.08 and 2.5 standard errors of the live mean; on a loss share: 0.12.
// Combined predictions (a raid that must beat an escort before it can catch the convoy) are checked at the larger of 0.15
// and 2.5 standard errors; they test the pieces working together on matchups the pieces were not fitted to.
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'..','src','js','04b_livefit.js'),'utf8');
const D=JSON.parse(fs.readFileSync(path.join(__dirname,'live_combat_data.json'),'utf8'));
const stub='const sideNorm=x=>x,DEF={},NEIGH={},OUT_BY_SECTOR={},S={},isEsc=t=>t.cls==="escort",isCar=t=>t.cls==="carrier",factionTier=()=>2;';
const M=new Function(stub+src+';return{LF,lfE,lfN,lfP,lfLw,lfOdds,lfVal,LS:typeof LS==="undefined"?null:LS};')();
const {LF,lfE,lfOdds}=M;
const se=(p,n)=>{n=Math.max(1,n);const q=Math.min(Math.max(p,1/(n+1)),1-1/(n+1));return Math.sqrt(q*(1-q)/n)};   // a 30-of-30 result is not certainty
let bad=0,rows=0;const out=[];
function chk(kind,name,live,model,tol){rows++;const ok=Math.abs(live-model)<=tol;if(!ok)bad++;out.push(`${ok?'  ok ':'DRIFT'} ${kind.padEnd(8)} ${name.padEnd(46).slice(0,46)} live ${live.toFixed(2)}  model ${model.toFixed(2)}  (±${tol.toFixed(2)})`)}
const capU=u=>u.cap?{cap:u.cap,side:u.side}:u;
const catchP=(R,mer,keep,esc)=>{const C=LF.cat,k=(C.k||0)*(C[mer]||1)*((C.side||{})[R[0].side]||1)*(esc?(C.esc||{})[R[0].side]||1:1);return 1-Math.exp(-k*Math.pow(lfE(R,[])*(keep==null?1:keep),C.m||1))};
const same=r=>JSON.stringify(r.A)===JSON.stringify(r.B);   // a mirror match is .5 by definition: its live share measures the harness, not the model
for(const r of D.fights){const o=lfOdds(r.A,r.B),p=o.p,la=p*o.aWin.a+(1-p)*o.bWin.a,lb=p*o.aWin.b+(1-p)*o.bWin.b;
  if(same(r))out.push(`  info control  ${r.name.padEnd(46).slice(0,46)} live ${r.pA.toFixed(2)} (harness tie-break and noise)`);else chk('fight',r.name,r.pA,p,Math.max(.08,2.5*se(r.pA,r.n)));chk('loss A',r.name,r.lossA,la,.12);chk('loss B',r.name,r.lossB,lb,.12)}
for(const r of D.caps){const A=r.A.map(capU),B=r.B.map(capU),capA=A.some(u=>u.cap),capB=B.some(u=>u.cap);
  if(r.merA){const esc=A;let pr;if(!esc.length)pr=catchP(B,r.merA);else{const o=lfOdds(B,esc);pr=o.p*catchP(B,r.merA,1-o.aWin.a,true)}   // the raiders that are left after beating the escort go for the convoy
    chk(esc.length?'convoy+':'convoy',r.name,1-r.A_merSafe,pr,Math.max(esc.length?.15:.08,2.5*se(1-r.A_merSafe,r.n)));continue}
  if(capA&&capB)continue;   // capital duels are rates, fitted directly
  const w=r.A_wins+.5*(1-r.A_wins-r.B_wins),o=lfOdds(A,B);chk(capA||capB?'cap v f':'fight',r.name,w,o.p,Math.max(.08,2.5*se(w,r.n)))}
for(const r of D.sieges){if(!r.n)continue;if(!r.sortie&&r.A.some(u=>u.cap==='carrier'&&u.side!=='pirate'))continue;   /* (3 Dec 2026) carriers never join an assault (they sortie), so a live assault with a carrier in it is no case the game decides; the tables skip these too */const capA=r.A.some(u=>u.cap),fA=r.A.some(u=>!u.cap);const lv=(r.lvl||[1])[0]||1;let Dd=[{st:r.kind,lvl:lv}];for(let i=0;i<Math.round(r.gar||0);i++)Dd.push({side:'plain',cls:'striker',tier:2});if(r.D)Dd=r.D;
  const o=lfOdds(r.A,Dd,{sortie:r.sortie,doc:r.doc||'N'});chk(r.sortie?'sortie':capA?'siege c':'siege',r.name,r.live_win,o.p,Math.max(.08,2.5*se(r.live_win,r.n)));
  if(r.live_alive!=null)chk('siege ls',r.name,1-r.live_alive,o.p*o.aWin.a+(1-o.p)*o.bWin.a,.12)}   /* attacker share lost, live */
console.log(out.join('\n'));console.log(`\n${rows} checks, ${bad} drifted`);process.exit(bad?1:0);
