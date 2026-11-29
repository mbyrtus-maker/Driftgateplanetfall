//@src 16zzzzzt_capnames.js
// ============================================================ capital ship class names (user, 29 Nov 2026)
// "Add details to the Lantern escort, the Vanguard escort and the Halcyon escort. Also give them names." The powers' capital
// ships had class names only in the model previews; in the game every one was just "escort", "carrier" or "destroyer". Now
// the class name goes before it wherever the game names a capital ship ("Varkesh Glaive escort Talonguard"): Halcyon Shrike,
// Sovereign and Peregrine; Varkesh Glaive (the escort, renamed from Vanguard), Bastille and Ironclad; Ostrova Lantern,
// Cathedral and Prism; a declared faction's Freehold Marshal, Homestead and Arbiter.
const CAP_CLS={halcyon:{esc:'Shrike',car:'Sovereign',dst:'Peregrine'},varkesh:{esc:'Glaive',car:'Bastille',dst:'Ironclad'},
  ostrova:{esc:'Lantern',car:'Cathedral',dst:'Prism'},freehold:{esc:'Marshal',car:'Homestead',dst:'Arbiter'}};
function capCls(t){if(!t)return null;let f=t.side;if(f==='player'){try{if(typeof fhFounder==='function'&&fhFounder())f='freehold'}catch(e){}}const C=CAP_CLS[f];if(!C)return null;
  return isDst(t)?C.dst:isCar(t)?C.car:isEsc(t)?C.esc:null}
{const o=capName;capName=function(t){const n=o.apply(this,arguments),c=capCls(t);return c?`${c} ${n}`:n}}
