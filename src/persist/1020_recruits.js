//@src persist/1020_recruits.js
// Recruits for a guest on the galaxy server (Matt, 11 Dec 2026: hiring "tells me I need to recruit from a colony"). Persistent
// galaxy copy only. Hiring a crew takes a recruit (487_colcrew.js, as designed: crews come from colonies). How many recruits a
// ship carries was read from the host's own ship (W.player), so on the server a guest's hold was the server's idle ship's, not
// theirs. Here it is the pilot's own ship (cargo / 10, at least 2), host or guest.
{const o=crpHold;crpHold=function(P){try{if(S&&S.glen==='persist'&&P&&P.cls){const st=shipStats(P.faction,P.cls,P.tiers,P.tune);if(st&&st.cargo>0)return Math.max(2,Math.floor(st.cargo/10))}}catch(e){console.error(e)}return o.apply(this,arguments)}}
