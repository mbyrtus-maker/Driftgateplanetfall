//@src 559_corvette.js
// ============================================================ the Corvette, stage 1 (29 Nov 2026)
// The user: "What could we do for a ship larger than the fighters and bombers but smaller than the capital ships?" ... "Let's
// build on the Corvette ... it can then be outfitted however you want" ... "Let's limit to three. No fourth upgrade."
// PLANETFALL_DESIGN.md "The Corvette" has the decided spec. This stage puts the hull in the game:
//  - the class: hull 600, speed .75, turn 1.0, 40 t hold, radius 53 (between the Heavy Bomber's 20 and the escort's 87.5),
//    20,000 cr, Pilot level 8. A corvette is the biggest ship a pilot flies directly.
//  - one hull per line (tools/previews/corvette.py, approved 29 Nov 2026): Halcyon Egret, Varkesh Mastiff, Ostrova
//    Chancel, the Freehold Yeoman; the Unbound Brigand and the Brood Matron have their fixed kit and no sockets.
//  - three module sockets (the model's 'so' points and 'sn' ups), and each fitted module's pod drawn on its socket in the
//    line's colours (the pods are packed once, cvp_<key>). A ship's fit is e.cvm (three keys or nulls; the player's is P.cvm).
//  - sold at the powers' shipyards and the freeports (and a declared faction's own); the Brigand at Scrapheart Haven.
//  - the developer panel (Ctrl+Alt+D): fly one, and spawn friendly or enemy corvettes with the modules you pick.
// What the modules do comes in later stages (sockets and fitting, then each module); for now they are drawn and carried.
CLASSES.corvette={name:'Corvette',hull:600,shield:3,speed:.75,turn:1.0,weapon:1.15,cargo:40,drill:0,radius:53,rack:1,boost:.85,agile:.6,acc:.6,bcost:1.2,seats:4,swarm:2,
  desc:'The biggest ship a pilot flies: a small capital with three module sockets (weapons, payload, hangar, tender, troops, cargo, smuggling, intel, stealth, booster, prospector, mining, armour), each with its own crew seat. Forward guns, a missile rack and a swarm launcher for the pilot.'};
const CV={price:20000,plv:8,
  // the thirteen modules (the Mining Bay added 29 Nov 2026, the Armour Bay 9 Dec 2026): the key, its name, what it does in a few words (PLANETFALL_DESIGN.md "Corvette modules")
  mods:[['weapons','Weapons Bay','A crewed turret: cannon, laser or point defence'],['payload','Payload Bay','Torpedoes, swarm volleys and missiles, all carried at once; crewed'],
    ['hangar','Hangar Bay','Two berths: drones, a fighter or your own ship'],['tender','Tender Bay','Repairs, rearms and charges ships within 400 m'],
    ['troops','Troop Bay','Three companies: take capital ships, board stations, depots and outposts, storm gates, land at drop zones'],['cargo','Cargo Bay','+80 t hold'],['smuggling','Smuggling Bay','30 t hidden from most scans'],
    ['intel','Intel Suite','Radar, market scan, claim marker, recon drones'],['stealth','Stealth Suite','Hidden beyond 900 m'],
    ['booster','Engine Booster','Faster, quicker to turn and to jump'],['prospector','Prospector','Finds gas bands and extraction sites'],
    ['mining','Mining Bay','Four mining drones: they fan out and laser the ore you pick'],
    ['armour','Armour Bay','+25% hull and shields, 4% less hull damage']],
  // a line's sample fit (the approved sheets): what an AI corvette of that line carries unless told otherwise
  fit:{halcyon:['weapons','hangar','tender'],varkesh:['weapons','troops','payload'],ostrova:['intel','prospector','stealth'],freehold:['cargo','booster','smuggling']},
  mdl:{halcyon:'dz_egret',varkesh:'dz_mastiff',ostrova:'dz_chancel',freehold:'dz_yeoman',pirate:'dz_brigand',brood:'dz_matron'},
  name:{halcyon:'Egret',varkesh:'Mastiff',ostrova:'Chancel',freehold:'Yeoman',pirate:'Brigand',brood:'Matron'}};
const CV_KEYS=CV.mods.map(m=>m[0]);
function cvMod(k){return CV.mods.find(m=>m[0]===k)||null}
for(const f of FAC_IDS){FACTIONS[f].hulls.corvette=CV.name[f];FAC_MDL[f].corvette=CV.mdl[f]}
FACTIONS.freehold.hulls.corvette=CV.name.freehold;FAC_MDL.freehold.corvette=CV.mdl.freehold;FH.mdl.corvette=CV.mdl.freehold;
FAC_MDL.freehold.drone='dz_rowel';FH.mdl.drone='dz_rowel';FACTIONS.freehold.hulls.drone='Rowel';   // the Freehold drone (approved 29 Nov 2026)
PIRATE.hulls.corvette=CV.name.pirate;FAC_MDL.pirate.corvette=CV.mdl.pirate;
FAC('brood').hulls.corvette=CV.name.brood;BROOD_MDL.corvette=CV.mdl.brood;
YARD_IDS.push('corvette');HULL_PRICE_SET.corvette=CV.price;HULL_RATING.corvette=1;   // gated by Pilot level, not Contractor Rating
HULL_COST.corvette={plate:40,wire:22,coil:12,lattice:4};
HULL_SLOTS.corvette={w:['gun','gun','laser','missile','missile'],u:['land','cargo','scanner']};
CLS_POW.corvette=1.6;PX_BIG.add('corvette');CREW_HULLS.push('corvette');
YARD_CAT.splice(2,0,['corvettes','Corvettes',['corvette']]);
// a corvette is a flyable hull, not a capital: no token, no carrier rules; its fit, three sockets
function isCorv(e){return!!e&&e.cls==='corvette'}
function cvFit(x){const a=Array.isArray(x)?x:[];return[0,1,2].map(i=>CV_KEYS.includes(a[i])?a[i]:null)}
function cvSockets(fac){return fac!=='pirate'&&fac!=='brood'}
function cvLineFit(fac){return cvSockets(fac)?(CV.fit[fac]||CV.fit.halcyon).slice():[null,null,null]}

// ---- Pilot level 8: a corvette takes a seasoned pilot (Pilot level, not Contractor Rating)
function cvPlvOK(P){return!!(S.unb||S.training||(pxOf(P)||{}).plv>=CV.plv)}
{const o=hullRatingOK;hullRatingOK=function(P,k){if(k==='corvette'&&!cvPlvOK(P))return false;return o.apply(this,arguments)}}
{const o=hullNeed;hullNeed=function(P,k,long){if(k==='corvette'&&!cvPlvOK(P))return`Pilot level ${CV.plv} (you're level ${(pxOf(P)||{}).plv||1})${long?': earned by XP from any work':''}`;return o.apply(this,arguments)}}
{const o=yardPrice;yardPrice=function(P,k){if(k==='corvette'&&P.cls!==k&&!cvPlvOK(P)){const pr=hullOwned(P,k)?0:hullPrice(k)-vchOf(P,k);return`${pr>0?fmt(pr)+' cr':'free'} · needs Pilot level ${CV.plv}`}return o.apply(this,arguments)}}
// sold where a shipyard sells hulls, except Scrapheart, which sells only the Brigand (an Unbound hull): the Brigand nowhere else
function cvYardOK(c){return!!c&&c.kind==='station'}
{DOCK_ACT.on(["hull"],o=>function(act,arg){if(act==='hull'&&arg==='corvette'&&S&&S.player&&!S.unb){const P=S.player;if(P.cls!=='corvette'&&!cvPlvOK(P)){dockErr=`A corvette takes Pilot level ${CV.plv} (you're level ${(pxOf(P)||{}).plv||1}).`;return}
    if(P.cls!=='corvette'&&!cvYardOK(dockCtx())){dockErr='Corvettes are sold at station shipyards.';return}
    const was=P.cls,r=o.apply(this,arguments);if(was!=='corvette'&&P.cls==='corvette')P.cvm=[null,null,null];return r}return o.apply(this,arguments)},'559_corvette');}

// ---- the pods drawn on the sockets. A packed pod (cvp_<key>, kind 'base') keeps its own frame: base on y=0, nose +z. Each
// socket turns it up along the socket's n (x across, z along the hull), scales it by sn[3] and sets it .03 clear of the cradle.
function cvRot(n){let ex=[n[1]*1-n[2]*0,n[2]*0-n[0]*1,0];const l=Math.hypot(ex[0],ex[1],ex[2])||1;ex=ex.map(v=>v/l);const ez=[ex[1]*n[2]-ex[2]*n[1],ex[2]*n[0]-ex[0]*n[2],ex[0]*n[1]-ex[1]*n[0]];
  return[ex[0],n[0],ez[0],ex[1],n[1],ez[1],ex[2],n[2],ez[2]]}
function cvPart(g,name,pal,R,s,o){const M=MDL.i[name];if(!M)return;const n=M.n,P=new Int16Array(MDL.b,M.o,n*9),RL=new Uint8Array(MDL.b,M.o+n*18,n),SH=new Uint8Array(MDL.b,M.o+n*19,n),h=(M.h||1)/32767,c=M.c||[0,0,0],v=new Float32Array(9);
  for(let t=0;t<n;t++){const q=t*9;for(let j=0;j<3;j++){const x=P[q+j*3]*h+c[0],y=P[q+j*3+1]*h+c[1],z=P[q+j*3+2]*h+c[2];v[j*3]=(R[0]*x+R[1]*y+R[2]*z)*s+o[0];v[j*3+1]=(R[3]*x+R[4]*y+R[5]*z)*s+o[1];v[j*3+2]=(R[6]*x+R[7]*y+R[8]*z)*s+o[2]}
    const ux=v[3]-v[0],uy=v[4]-v[1],uz=v[5]-v[2],wx=v[6]-v[0],wy=v[7]-v[1],wz=v[8]-v[2];let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    const r=RL[t],col=pal.c[r],sh=SH[t]/100,em=pal.e[r];for(let j=0;j<3;j++)g.d.push(v[j*3],v[j*3+1],v[j*3+2],nx,ny,nz,col[0]*sh,col[1]*sh,col[2]*sh,em)}}
function cvMesh(fac,fit){const F=fmFac(fac),m=CV.mdl[F]||FAC_MDL[F]&&FAC_MDL[F].corvette;if(!m||!MDL.ready||!mdlHas(m))return null;const H=MDL.i[m],f=cvFit(fit),key='cv'+F+m+f.join(',');if(MESH[key])return MESH[key];
  const pal=mdlPal(F==='wraith'?'wraith':F),g=mdlTris(m,F,1,new GB());
  if(H.so&&H.sn)H.so.forEach((p,i)=>{const k=f[i],sn=H.sn[i];if(!k||!sn||!mdlHas('cvp_'+k))return;const n=[sn[0],sn[1],sn[2]],s=sn[3];cvPart(g,'cvp_'+k,pal,cvRot(n),s,[p[0]+n[0]*.03*s,p[1]+n[1]*.03*s,p[2]+n[2]*.03*s])});
  const L=new GB();L.seg([0,0,0],[0,0,0],[0,0,0]);return MESH[key]={hull:g.upload(),rim:L.upload(true),eng:engFix(m).map(e=>e.slice()),mdl:true}}
// the world pass passes the ship (12_render.js): a corvette draws with its own fit
{const o=shipMesh;shipMesh=function(fac,cls,e){if(cls==='corvette'&&fac!=='brood'){const P=S&&S.player,fit=e?(e.isPlayer&&P?P.cvm:e.cvm):(fac==='player'&&P&&P.cls==='corvette'?P.cvm:null);const M=cvMesh(fac,fit);if(M)return M}return o.apply(this,arguments)}}
// the player's own corvette keeps its fit on the pilot (P.cvm); the entity mirrors it for other players' views
{const o=refreshPlayerStats;refreshPlayerStats=function(){const r=o.apply(this,arguments);try{const P=S&&S.player,p=W&&W.player;if(P&&P.cls==='corvette'){P.cvm=cvFit(P.cvm);if(p)p.cvm=P.cvm.slice()}}catch(err){}return r}}

// ---- developer panel: fly a corvette (in the hull list), spawn friendly or enemy corvettes with picked modules
DEV_TYPES2.push(['corvette','Corvette']);
{const o=devHullsOf;devHullsOf=function(f){const L=o.apply(this,arguments);return L.includes('corvette')?L:[...L,'corvette']}}
{const o=devHullAs;devHullAs=function(k,f){const r=o.apply(this,arguments);try{const P=S.player;if(P&&P.cls==='corvette')devLedger(()=>{P.cvm=cvSockets(P.faction)?cvLineFit(P.faction):[null,null,null]});refreshPlayerStats();try{devLoad(P)}catch(e){}}catch(e){console.error(e)}return r}}
// (user, 29 Nov 2026) "I also need to be able to spawn my corvette with modules": Fly one with these puts you in a corvette
// of the Spawn section's faction with the modules picked here, loaded full (devLoad); the ledger is rebased (devLedger)
function devCvMe(fac,fit){const P=S.player;let msg=P.cls==='corvette'&&(P.faction===fac||!(FACTIONS[fac]||fac==='pirate'))?'':devHullAs(fac,'corvette');if(P.cls!=='corvette')return msg||'Could not change hull.';
  const F=cvFit(fit);devLedger(()=>{P.cvm=F.slice();refreshPlayerStats();if(W&&W.player)W.player.cvm=P.cvm.slice()});try{devLoad(P)}catch(e){}   // devLoad keeps its own ledger
  const mods=P.cvm.filter(Boolean).map(k=>cvMod(k)[1]).join(', ')||'no modules';return`${msg&&!/already/.test(msg)?msg+' ':''}Your corvette carries ${mods}.`}
function devCvPick(){const s=[...document.querySelectorAll('#devCvm select')].map(x=>x.value||null);return cvFit(s)}
function devCorvettes(side,n,fit,friendly){if(!W||!W.player)return'Not in a system.';n=clamp(Math.round(+n||1),1,6);const p=W.player,P=S.player;
  if(friendly)side=FAC_IDS.includes(P.sworn)?P.sworn:FAC_IDS.includes(P.faction)?P.faction:'halcyon';
  if(!FACTIONS[side]&&side!=='pirate'&&side!=='brood')return'Pick a side.';
  const tier=side==='pirate'?pirateTier():side==='brood'?3:factionTier(side),f=cvSockets(side)?cvFit(fit):[null,null,null];let made=0;qRot(p.q,0,0,1,_f);qRot(p.q,1,0,0,_r);
  devLedger(()=>{for(let i=0;i<n;i++){const ld=loadout('patrol',tier,'corvette'),e=makeNPC(side==='pirate'?'pirate':'patrol',side,'corvette',tier,ld,'stock:'+side);e.cvm=f.slice();e.load=e.load||{};for(const k of f)if(k)inv.add(e.load,'cv_'+k,1);   // an NPC's modules ride in its load: counted, and salvage when it dies
    
    const d=friendly?420:1600,off=(i-(n-1)/2)*260;e.x=p.x+_f.x*d+_r.x*off;e.y=p.y+_f.y*d+(friendly?60:0);e.z=p.z+_f.z*d+_r.z*off;
    if(friendly){qCopy(e.q,p.q);e.order={kind:'escort',tgt:p,until:W.t+1e6,slot:i,by:true,pid:curPid()};e.dev=1}else{faceInstant(e,p.x-e.x,p.y-e.y,p.z-e.z);if(hostile(side,'player')){e.ai.tgt=p;e.ai.hunt=p;e.ai.huntUntil=W.t+90}}
    W.ents.push(e);fxWarp(e,sideCol(side));made++}});
  const nm=side==='pirate'?'Unbound':side==='brood'?'Brood':FACTIONS[side].short,hn=(side==='pirate'?PIRATE:FAC(side)).hulls.corvette,mods=f.filter(Boolean).map(k=>cvMod(k)[1]).join(', ')||'no modules';
  return friendly?`${made} ${nm} ${hn} corvette${made>1?'s':''} (${mods}) fell in on your wing.`:`${made} ${nm} ${hn} corvette${made>1?'s':''}${cvSockets(side)?` (${mods})`:''} jumped in 1.6 km ahead.`}
function devCvUI(force){const box=$('devCvm');if(!box||(box.children.length&&!force))return;const s=$('devSide'),f=s&&FAC_IDS.includes(s.value)?s.value:'halcyon',L=cvLineFit(f);
  if(s&&!s._cvw){s._cvw=1;s.addEventListener('change',()=>devCvUI(1))}
  box.innerHTML=[0,1,2].map(i=>`<select aria-label="Socket ${i+1}">${['',...CV_KEYS].map(k=>`<option value="${k}"${k===L[i]?' selected':''}>${k?esc(cvMod(k)[1]):'Empty'}</option>`).join('')}</select>`).join('')}
{const o=devEnemyUI;devEnemyUI=function(){const r=o.apply(this,arguments);try{devCvUI()}catch(e){}return r}}
{const o=devDo;devDo=function(k){if(k==='cvMe'){if(!running||!S)return;const fac=$('devFac')?$('devFac').value:'',fit=devCvPick();let msg;
    if(NET.cl){netSend({t:'dev',k:'cvMe',fac,fit});msg='Asked the host for the corvette…'}else{msg=devCvMe(fac,fit);if(NET.host&&W.player)W.player.cls=S.player.cls}try{devShips()}catch(e){}$('devMsg').textContent=msg;SFX.clunk();try{save()}catch(e){}return}
  if(k==='cvE'||k==='cvF'){if(!running||!S)return;const sd=$('devSide').value,n=+$('devCvN').value,fit=devCvPick(),fr=k==='cvF';let msg;
    if(NET.cl){netSend({t:'dev',k,side:sd,n,fit});msg='Asked the host…'}else msg=devCorvettes(sd,n,fit,fr);$('devMsg').textContent=msg;SFX.clunk();try{save()}catch(e){}return}return o.apply(this,arguments)}}
{const o=hostRecv;hostRecv=function(L,m){try{if(m&&m.t==='dev'&&m.k==='cvMe'){const c=MP.cl[L.peer],pid=c&&c.pid,P=pid&&S.pilots[pid];if(!pid)return;if($('dev').hidden){netMsg(pid,'flash','Developer tools are off: the host has to open the developer panel (Ctrl+Alt+D) first.');return}
    const r=runAs(pid,()=>devCvMe(String(m.fac||''),Array.isArray(m.fit)?m.fit.map(String).slice(0,3):[]));if(MP.rp[pid]&&P&&!P.docked)spawnRP(pid);sendPR(c,true,true);send(L,syncMsg(c));netMsg(pid,'flash',r);return}}catch(e){console.error(e)}return o.apply(this,arguments)}}
{const o=hostRecv;hostRecv=function(L,m){try{if(m&&m.t==='dev'&&(m.k==='cvE'||m.k==='cvF')){const c=MP.cl[L.peer],pid=c&&c.pid;if(!pid)return;if($('dev').hidden){netMsg(pid,'flash','Developer tools are off: the host has to open the developer panel (Ctrl+Alt+D) first.');return}
    const sd=String(m.side||'');if(m.k==='cvE'&&!(FACTIONS[sd]||sd==='pirate'||sd==='brood'))return;netMsg(pid,'flash',runAs(pid,()=>devCorvettes(sd,+m.n,Array.isArray(m.fit)?m.fit.map(String).slice(0,3):[],m.k==='cvF')));return}}catch(e){console.error(e)}return o.apply(this,arguments)}}
