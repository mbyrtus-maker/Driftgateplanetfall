(()=>{const out=[],P=S.player;const LED=()=>{const l=ledger();let d=[];for(const e of RAWS)if(Math.abs(l.tot[e]-S.ledger0.tot[e])>1e-6)d.push(e);if(Math.abs(l.credits-S.ledger0.credits)>1e-6)d.push('cr');return d.length?'DRIFT '+d:'exact'};
 running=false;exitSector();W=null;for(let i=0;i<240;i++){S.T+=10;strategicTick();updateEvents()}
 out.push('after 40 min: bounties '+btyAll().map(j=>j.k+':'+(j.f==='neutral'?'compact':fShort(j.f))+'->'+j.vs+' n'+j.n+' @'+j.sid).join(', '));
 out.push('defend contracts '+dfjAll().map(j=>j.kind+':'+j.name+' ('+fShort(j.f)+' vs '+j.att+', '+j.mins+'m)').join(', ')+' | offensives seen '+S.events.filter(e=>e.type==='offensive').length);
 out.push('ledger '+LED());
 // take a Brood hunt and kill its targets (fake kills through payKill)
 let j=btyAll().find(x=>x.vs==='brood');if(!j){S.btyT=0;BTY.p=1;btyTick();j=btyAll().find(x=>x.vs==='brood')}
 if(j){P.stand=P.stand||{};const f=j.f;out.push('take: '+btyTake(P,j.id).slice(0,120)+' | job '+JSON.stringify(P.job));
   const cr=P.credits,tr=S.econ.treasury[f];enterSector(P.sector);let n=0;
   for(let i=0;i<j.n+2&&btyFind(j.id);i++){const e={type:'ship',side:'brood',role:'fighter',cls:'striker',tier:1,alive:true,dmg:{me:100}};payKill(e,'player',null);n++}
   out.push('kills '+n+', bounty open '+!!btyFind(j.id)+', paid '+(P.credits-cr)+' (expected at least '+btyPay(j)+'), issuer treasury -'+(tr-S.econ.treasury[f])+', story ev '+stCt(P,'bounty'));
   // a mite and a drone don't count; another side doesn't count
   S.btyT=0;BTY.p=1;btyTick();const j2=btyAll().find(x=>!x.taker&&x.vs==='pirate');if(j2){btyTake(P,j2.id);payKill({type:'ship',side:'pirate',role:'drone',alive:true,dmg:{me:5}},'player',null);payKill({type:'ship',side:'brood',role:'fighter',cls:'striker',alive:true,dmg:{me:5}},'player',null);payKill({type:'ship',side:'pirate',role:'fighter',cls:'striker',alive:true,dmg:{me:5,_ai:95}},'player',null);payKill({type:'ship',side:'pirate',role:'fighter',cls:'striker',alive:true,dmg:{me:5,_ai:95}},null,null);
     out.push('unbound cull after drone + brood + shared kill-shot + 5% non-kill: '+j2.got+'/'+j2.n+' (expect 1) | drop: '+btyDrop(P,j2.id))}}
 else out.push('no brood bounty');
 out.push('ledger '+LED());
 // a Defend contract: post one from an attack, take it, sit in the system
 let d=dfjAll()[0];if(!d){const R=Object.values(S.stations).find(R=>FAC_IDS.includes(R.owner)&&R.kind!=='core');S.events.push({id:S.nextId++,type:'offensive',att:'brood',st:R.sid,stName:R.name,sector:R.sid,eta:S.T+600,force:{},n:0,tier:1,cls:[],stage:'inbound'});dfjTick();d=dfjAll()[0]}
 if(d){exitSector();W=null;const cr=P.credits;out.push('defend take: '+dfjTake(P,d.id).slice(0,140));P.sector=d.sid;P.docked=null;let k=0;while(dfjFind(d.id)&&k<80){S.T+=10;dfjTick();k++}
   out.push('held '+k*10+' s for '+d.mins+' min contract, paid '+(P.credits-cr)+' (expected '+dfjPay(d)+'), story ev '+stCt(P,'defend'))}
 else out.push('no defend contract');
 out.push('ledger '+LED());
 // held bounty targets are hostile to the holder (a letter of marque would otherwise keep the Unbound peaceful), except at the Wrack
 {const sec0=P.sector;P.marque='halcyon';P.sector=FAC_HOME('halcyon');S.btyT=0;BTY.p=1;for(let i=0;i<5&&!btyAll().some(x=>!x.taker&&x.vs==='pirate');i++){S.btyT=0;btyTick()}const j3=btyAll().find(x=>!x.taker&&x.vs==='pirate');
  if(j3){const h0=pilotHostile(P,'pirate');const m=btyTake(P,j3.id);P.marque=null;const mk=btyTake(P,j3.id);const h1=pilotHostile(P,'pirate'),h1b=hostile('player','pirate');P.marque='halcyon';P.sector='wr';const hw=pilotHostile(P,'pirate');P.sector=FAC_HOME('halcyon');const h1m=pilotHostile(P,'pirate');btyDrop(P,j3.id);const h2=pilotHostile(P,'pirate');P.marque=null;
   out.push('unbound hostile with a marque: before '+h0+', holding '+h1m+' (no marque '+h1+'/'+h1b+'), at the Wrack '+hw+', dropped '+h2+' | ground '+j3.sid+' (never wr) | marque refusal? '+m.slice(0,40))}
  else out.push('no unbound bounty for the hostility check');P.sector=sec0}
 out.push('unbound grounds: '+btyAll().filter(x=>x.vs==='pirate').map(x=>x.sid).join(','));
 // the board shows them
 P.sector=FAC_HOME('halcyon');enterSector(P.sector);P.docked='station';const L=jobsList(dockCtx(),P,[],false,false);out.push('board rows: bounty '+L.filter(x=>String(x.id).startsWith('bty:')).length+', defend '+L.filter(x=>String(x.id).startsWith('dfj:')).length);
 out.push('hud: '+(jobHudRow().match(/Bounty|Defend/g)||[]).length+' rows');
 return out.join('\n')})()
