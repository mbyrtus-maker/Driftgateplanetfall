//@src persist/1982_gbstory.js
// ============================================================ the gunboats' storyline step (Matt, 22 Dec 2026; persistent galaxy only)
// Every new pilot-facing feature gets a step in the act where a pilot first meets it (CLAUDE.md). A gunboat takes Contractor
// Rating 7 and 24,000 cr, about when Act IV's corvette does, so the step sits there: fly one and open it to battle formation.
// It counts on the server, the moment the ship is fully open.
{WORLD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(W&&!NET.cl)for(const e of W.ents){if(!GB_CLS[e.cls]||!e.alive)continue;const full=gbK(e)>=1;if(full&&!e._gbSt){const P=pilotOfEnt(e);if(P)stEv(P,'gbopen')}e._gbSt=full}}catch(err){gbErr(err)}return r},'1982_gbstory')}
try{const A=ACTS.find(a=>a.n===4);if(A&&!A.steps.some(s=>s[0]==='iv_gunb'))A.steps.push(['iv_gunb','Fly a gunboat and open it to battle formation',600,P=>stCt(P,'gbopen')>=1])}catch(e){console.error(e)}
Object.assign(A2_HOW,{iv_gunb:P=>[`Buy one at a station's yard (${fmt(hullPrice('gbhuckster'))} cr, Contractor Rating ${GBX.rating}): the Huckster at a freeport or your own base, the Caltrop, Windlass and Lariat at Halcyon, Varkesh and Ostrova stations, the Jackdaw at Scrapheart Haven. In flight press ${kb('stealth')}: it opens in ${GBX.openT} s.`,GB_CLS[P.cls]?`You are flying a ${gbSpec(P.cls).name}.`:'']});
