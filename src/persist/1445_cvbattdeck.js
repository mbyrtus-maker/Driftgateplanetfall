// ============================================================ a corvette with a main battery keeps its bridge cut out of the hull (graphics, 13 Dec 2026; persistent galaxy only)
// Matt, on his Yeoman's bridge after PR 199: "I thought this was fixed. Clearly not" (the same flat slabs across the spine
// gunner's seat), and "The view from the bridge was supposed to be changed as well". His spine Weapons Bay mounts the main
// battery (cvo 'mbc'). 634_battmounts.js draws such a corvette with its own shipMesh layer (battCvMesh: the hull, the pods,
// and the battery's pod trimmed to take the gun on its roof), and that layer stands outside 583_cvbridge.js's, so it answered
// first even on the bridge: the whole uncut hull came through the room (the slabs) and cvDeckMesh never ran, so neither did
// 1406_cvbrview.js's deck fittings outside the windows. Now, aboard your own corvette on the deck, a main battery's ship goes
// to cvDeckMesh like any other, with each battery's pod trimmed the way battCvPod trims it. Every other view is unchanged.
const CVBD={on:0,socks:null};
{const o=cvPart;cvPart=function(g,name,pal,R,s,o2){if(CVBD.on&&CVBD.socks&&name==='cvp_weapons'){for(const q of CVBD.socks)if(Math.abs(q[0]-o2[0])<1e-6&&Math.abs(q[1]-o2[1])<1e-6&&Math.abs(q[2]-o2[2])<1e-6)return battCvPod(g,pal,R,s,o2)}return o.apply(this,arguments)}}
function cvbdMesh(fac,e){const mk=battCvMask(e);if(!mk.some(Boolean))return null;const F=fmFac(fac),m=CV.mdl[F]||(FAC_MDL[F]&&FAC_MDL[F].corvette),H=m&&MDL.i[m];if(!H||!H.so||!H.sn)return null;
  const fit=S.player.cvm,f=cvFit(fit),key='cvbd|'+F+'|'+f.join(',')+'|'+mk.map(x=>x?1:0).join('')+'|'+cvBrOff().map(v=>(+v||0).toFixed(3)).join(',')+(typeof IW_ART!=='undefined'&&IW_ART.on?'b':'');
  if(MESH[key])return MESH[key];
  // the battery's sockets, where cvDeckMesh will put their pods
  CVBD.socks=[];H.so.forEach((q,i)=>{const sn=H.sn[i];if(mk[i]&&sn){const sc=sn[3];CVBD.socks.push([q[0]+sn[0]*.03*sc,q[1]+sn[1]*.03*sc,q[2]+sn[2]*.03*sc])}});
  // cvDeckMesh keeps its own cache by fit alone: clear it either side so this build and a later one without the battery each start fresh
  const drop=()=>{for(const k of Object.keys(MESH))if(k.startsWith('cvdk'))delete MESH[k]};drop();
  CVBD.on=1;let M=null;try{M=cvDeckMesh(fac,fit)}finally{CVBD.on=0;CVBD.socks=null;drop()}
  if(M)MESH[key]=M;return M}
{const o=shipMesh;shipMesh=function(fac,cls,e){if(e&&cls==='corvette'&&W&&W.cvBr&&e===W.player&&fac!=='brood'){try{const M=cvbdMesh(fac,e);if(M)return M}catch(err){if(!cvConErr.n++)console.error(err)}}return o.apply(this,arguments)}}
// The room's spot (cvBrOff) is chosen so nothing ahead rises in front of the helm windows, from the hull and the pods; the
// battery standing on its pod is taller than the pod, so it stood across the bow view. Where a main battery is fitted, the
// battery's housing (a block BATT_G.deck plus a turret's height over the pod's roof, a few metres across) counts too.
const CVBO_B={on:0,socks:null,w:3,up:1.4};
{const o=cvBrPts;cvBrPts=function(M,k,out,R,sc,o2){const r=o.apply(this,arguments);try{if(CVBO_B.on&&CVBO_B.socks&&o2&&M===MDL.i.cvp_weapons)for(const q of CVBO_B.socks){if(Math.abs(q.o[0]-o2[0])>1e-6||Math.abs(q.o[1]-o2[1])>1e-6||Math.abs(q.o[2]-o2[2])>1e-6)continue;
  const s=q.s,h=(BATT_CV.top+.03)*q.sc+BATT_G.deck*s,n=q.n,W2=CVBO_B.w*s;for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)for(const up of[h*.5,h,h+CVBO_B.up*s]){const x=q.p[0]+a/4*W2+n[0]*up,y=q.p[1]+n[1]*up,z=q.p[2]+b/4*W2+n[2]*up;out.push(x*k,y*k,z*k)}}}catch(e){}return r}}
{const o=cvBrOff;cvBrOff=function(){try{const p=W&&W.player,P=S&&S.player;if(p&&P&&P.cls==='corvette'&&!S.unb){const mk=battCvMask(p);if(mk.some(Boolean)){const F=fmFac(P.faction),m=CV.mdl[F]||(FAC_MDL[F]&&FAC_MDL[F].corvette),M=m&&MDL.ready&&MDL.i[m];
  if(M&&M.so&&M.sn){const k=p.st.radius*1.25,ck=m+'|'+Math.round(k)+'|'+cvFit(P.cvm).join(','),bk='b'+mk.map(x=>x?1:0).join('')+'|'+ck;if(CVBO_C[bk])return CVBO_C[bk];
    const socks=[];M.so.forEach((q,i)=>{const sn=M.sn[i];if(!mk[i]||!sn)return;const sc=sn[3];socks.push({o:[q[0]+sn[0]*.03*sc,q[1]+sn[1]*.03*sc,q[2]+sn[2]*.03*sc],p:[q[0],q[1],q[2]],n:[sn[0],sn[1],sn[2]],sc,s:sc*BATT_CV.s})});
    const keep=CVBO_C[ck];delete CVBO_C[ck];CVBO_B.on=1;CVBO_B.socks=socks;let r;try{r=o.apply(this,arguments)}finally{CVBO_B.on=0;CVBO_B.socks=null;delete CVBO_C[ck];if(keep)CVBO_C[ck]=keep}
    return CVBO_C[bk]=r}}}}catch(e){if(!cvConErr.n++)console.error(e)}return o.apply(this,arguments)}}
