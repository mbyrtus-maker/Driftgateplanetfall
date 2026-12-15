// ============================================================ the Unbound's shipyard is the Unbound's (Matt, 15 Dec 2026)
// "The ravager is firing on its own orbital shipyard": the Unbound's capital slip at Scrapheart Haven (S.yards.pirate,
// 100_expansion.js pirSetup) is drawn as a station work by wkDescs, whose owner comes from wkFac(key). wkFac knew the powers
// and pilots' 'p:' keys only, so 'pirate' fell through to S.player's side: on the galaxy server, the server pilot's power.
// The yard then read as that power's, the Ravager (hostile to every power) shot it, and guests saw it in that power's colour.
// The Unbound's key now names the Unbound.
{const o=wkFac;wkFac=function(key){if(key==='pirate')return'pirate';return o.apply(this,arguments)}}
