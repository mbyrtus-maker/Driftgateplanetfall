(()=>{const out=[],P=S.player;const LED=()=>{const l=ledger();let d=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)d.push(e);if(Math.abs(l.credits-S.ledger0.credits)>1e-6)d.push('cr');return d.length?'DRIFT '+d:'exact'};
 running=false;exitSector();W=null;for(let i=0;i<360;i++){S.T+=10;strategicTick();updateEvents()}
 const L=gjAll();out.push('after 1 h: jobs '+L.map(j=>j.k+':'+fShort(j.f)+':'+j.sid+(j.b!=null?':b'+j.b:'')).join(', '));
 out.push('rigs '+(S.rigs||[]).map(R=>fShort(R.owner)+'@'+R.sid+':b'+((prSiteOf(R)||{}).b)).join(', '));
 const deepKnown=FAC_IDS.map(f=>f+':'+Object.keys(PLANETS).filter(pfGas).reduce((a,sid)=>a+prSites(sid).filter(s=>s.b>=1&&s.kn[f]).length,0)).join(' ');out.push('deep wells known '+deepKnown);
 out.push('ledger '+LED());
 for(let i=0;i<720;i++){S.T+=10;strategicTick();updateEvents()}
 out.push('after 3 h: jobs '+gjAll().map(j=>j.k+':'+fShort(j.f)).join(', ')+' | rigs '+(S.rigs||[]).map(R=>fShort(R.owner)+':b'+((prSiteOf(R)||{}).b)).join(', '));
 out.push('deep wells known '+FAC_IDS.map(f=>f+':'+Object.keys(PLANETS).filter(pfGas).reduce((a,sid)=>a+prSites(sid).filter(s=>s.b>=1&&s.kn[f]).length,0)).join(' ')+' | probe runs '+(S.traders||[]).filter(t=>t.gprobe).length);
 out.push('ledger '+LED());
 // a delivery job, done by the pilot
 let j=gjAll().find(x=>x.k==='del');if(!j){const R=(S.rigs||[]).find(R=>FAC_IDS.includes(R.owner));if(R){devLedger(()=>{inv.add(R.silo,'hy',150)});S.gjT=0;for(let i=0;i<30&&!gjAll().some(x=>x.k==='del');i++){S.gjT=0;gjTick()}j=gjAll().find(x=>x.k==='del')}}
 if(j){const f=j.f;P.stand=P.stand||{};out.push('del job: '+gjTake(P,j.id).slice(0,90));P.cls='bulker';enterSector(j.sid);P.sector=j.sid;P.docked='rig';P.rigId=j.rig;W.player.st.cargo=400;
   out.push('load: '+gjDo(P,j.id));P.docked=null;exitSector();P.sector=gjHome(f);enterSector(P.sector);P.docked='station';const cr=P.credits;out.push('deliver: '+gjDo(P,j.id)+' paid '+(P.credits-cr));}
 else out.push('no delivery job to test');
 out.push('ledger '+LED());return out.join('\n')})()
