// Vaulting lowers the gun (Matt, 13 Dec 2026: "When vaulting animate the gun and hands disappearing and coming back up with the
// gun on the other side"). Space over debris (793_trav.js) sets H.vlt for WT.vaultT s; until now the view swapped straight to two
// bare arms on the debris (799_travart.js) and back. Now the gun and both hands drop out of the bottom of the view as you go up
// (tipped down, as when holstering), stay out of sight while you are over, and come back up as you land on the other side.
// Graphics only, on the pilot's own screen (a guest's run on the galaxy server is drawn by its own mirror, so it shows there too).
// Ladders keep their hands on the rungs.
const VGUN={dn:.2,up:.35,lead:.12};
// how far the gun is down, 0 (in your hands) to 1 (out of view), at time t
function vgunK(H,t){const V=H.vlt;if(V&&V.t0!=null)H._vgun={t0:V.t0,t1:V.t0+(V.dur||.7)};const g=H._vgun;if(!g)return 0;
  if(t<g.t0||t>g.t1+VGUN.up){if(!V){H._vgun=null;return 0}return 1}
  const sm=a=>{a=clamp(a,0,1);return a*a*(3-2*a)},down=sm((t-g.t0)/VGUN.dn),rise=sm((t-(g.t1-VGUN.lead))/VGUN.up);return down*(1-rise)}
{const o=bdViewGun;bdViewGun=function(H,B,t,at,gx,gy,gz,VS,sw){if(!H||!B||typeof gy!=='number'||!(H.vlt||H._vgun))return o.apply(this,arguments);
  let k=0;try{k=vgunK(H,t)}catch(e){k=0}
  if(!H.vlt&&!(k>0))return o.apply(this,arguments);
  if(k>=.98)return;
  const v=H.vlt,q0=_bgq2.x,q1=_bgq2.y,q2=_bgq2.z,q3=_bgq2.w;H.vlt=null;
  try{if(k>0)qMul(_bgq2,qAxis(1,0,0,k*.55,_bgq),_bgq2);return o.call(this,H,B,t,at,gx+k*.06,gy-k*.32,gz-k*.06,VS,sw)}
  finally{H.vlt=v;_bgq2.x=q0;_bgq2.y=q1;_bgq2.z=q2;_bgq2.w=q3}}}
