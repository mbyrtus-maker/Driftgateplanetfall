//@src persist/1853_fxclamp.js
// ============================================================ The white blob: a muzzle flash carried across a jump (21 Dec 2026)
// Matt, on Medium and High only, in system after system (The Wrack, Mirrorwater, Blackwater Rift, Gloam Deep, Quietwater
// Sound, Cinder Reach): a huge hard-edged white shape with a thin yellow rim, behind rocks and ships, staying put for minutes;
// once the whole screen. Found 21 Dec 2026: not the sky. Phase 2's muzzle flashes (1670_gfxfx2.js, RFX2.mz) are kept in a
// list that outlives the world, stamped with the world's clock (W.t), and kept while (now - stamp) < .09 s. Each system opens
// a new world whose clock starts again at 0, so a flash fired in the last 90 ms before a jump (any round near you: yours, a
// patrol's, a fight at the gate) had a stamp far ahead of the new clock: it was never dropped, and its brightness
// 1 - (now - stamp)/.09 came to thousands (16,000 after 25 minutes in the old system). Its card, drawn at the old system's
// spot in the new one, lit every pixel of the atlas cell's faint outer lobes to pure white: the lobed blob, the yellow rim
// where the cell fades to nothing, and a thin line from its streak. It stayed until 120 newer rounds pushed it out, or a
// later jump. Low has no atlas cards, so Low never showed it.
// Now (persistent copy only, display only):
//  - the muzzle list is cleared whenever the world changes or its clock goes back, and a flash whose stamp is ahead of the
//    clock is dropped;
//  - a particle's life is held to its own length (a flash's brightness and size follow life/max);
//  - every effects card is held to a sane brightness (each colour channel at most FXC.max, alpha 0..1) and a card with a
//    non-finite or absurd size is left out, so no other effect can ever blow out the screen the same way.
// See "The white blob was a muzzle flash carried across a jump" in PLANETFALL_DESIGN.md.
const FXC={max:4,size:30000,w:null,cut:0,drop:0};
function fxcMzSane(t){const L=RFX2.mz;if(FXC.w!==W||t<RFX2.last){FXC.w=W;if(L.length)FXC.drop+=L.length;L.length=0;RFX2.last=-9;return}
  for(let i=L.length-1;i>=0;i--){const m=L[i];if(!(t>=m.t0)){L.splice(i,1);FXC.drop++}}}
{const o=rfx2Muzzles;rfx2Muzzles=function(C,t){try{fxcMzSane(t)}catch(e){}return o.apply(this,arguments)}}
// a particle never draws past its own length (its brightness and a flash's size both follow life/max)
{const o=rfxDraw;rfxDraw=function(){try{if(W&&W.fx)for(const f of W.fx){if(!(f.max>0)){f.max=.01;f.life=Math.min(f.life||0,.01)}else if(f.life>f.max){f.life=f.max;FXC.life=(FXC.life||0)+1}}}catch(e){}return o.apply(this,arguments)}}
{const o=rfxQuad;rfxQuad=function(px,py,pz,rx,ry,rz,ux,uy,uz,cl,c0,c1,c2,a){
  const rr=rx*rx+ry*ry+rz*rz,uu=ux*ux+uy*uy+uz*uz,S2=FXC.size*FXC.size;
  if(!(rr<=S2&&uu<=S2)||!Number.isFinite(px+py+pz)){FXC.cut++;return}
  const M=FXC.max;if(!(c0>=0))c0=0;else if(c0>M)c0=M;if(!(c1>=0))c1=0;else if(c1>M)c1=M;if(!(c2>=0))c2=0;else if(c2>M)c2=M;
  if(!(a>=0))a=0;else if(a>1)a=1;
  return o.call(this,px,py,pz,rx,ry,rz,ux,uy,uz,cl,c0,c1,c2,a)}}
