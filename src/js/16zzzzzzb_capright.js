//@src 16zzzzzzb_capright.js
// ============================================================ capital ships: a declared faction's right (29 Nov 2026)
// The user: "Escort price is faction only. A player faction can or should be able to build escorts, destroyers, and carriers
// at a station with an orbital shipyard." Decided with the corvette design: capital builds are a declared faction's right,
// at a Station with an Orbital Shipyard (escort at station level 3, destroyer 4, carrier 5); a company that hasn't declared
// keeps its shipyard for hulls but loses its capital slips. A ship already in the slip finishes.
STA.B.yard=['Orbital Shipyard','builds hulls for you; once you declare your own faction, capital ships too: Escorts at level 3, Destroyers at 4, Carriers at 5'];
function capRight(P){return!!(P&&typeof facFounder==='function'&&facFounder(P))}
const CAP_RIGHT_MSG='Capital ships are a declared faction\'s right: declare your own faction (Allegiance) to open your Orbital Shipyard\'s capital slips.';
{const o=capBuild;capBuild=function(P,R,kind){if(!capRight(P))return CAP_RIGHT_MSG;return o.apply(this,arguments)}}
// Holdings: the slip buttons give way to a note until you declare
{const o=holdingsHtml;holdingsHtml=function(P){let h=o.apply(this,arguments);try{P=P||S.player;if(!capRight(P)&&/data-co="capbld"/.test(h)){h=h.replace(/<button[^>]*data-co="capbld"[^>]*>[^<]*<\/button>/g,'');
    h=h.replace(/(<b>[^<]*<\/b> · level \d)/g,'$1');if(!h.includes('cap-right'))h+=`<p class="note cap-right" style="margin:6px 0 0">${esc(CAP_RIGHT_MSG)}</p>`}}catch(e){console.error(e)}return h}}
