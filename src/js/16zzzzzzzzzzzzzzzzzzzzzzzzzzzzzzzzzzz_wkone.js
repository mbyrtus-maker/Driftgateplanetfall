//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_wkone.js
// One job at a time from each giver (see 16…h_assign.js, wkHeld): ordered after every wkOffers wrapper (heists, sabotage, step 7's
// cases) so that none of them adds an offer while you hold that giver's job.
{const o=wkOffers;wkOffers=function(g,pl,P){if(g&&P&&wkHeld(P,g.id))return[];return o.apply(this,arguments)}}
