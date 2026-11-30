//@src 16zzzzzzi_cvassault.js
// ============================================================ the Troop Bay does what an Assault Bay does (29 Nov 2026)
// The user: "The troop bay should be able to do whatever an assault bay does. The rest will stay unique to those hulls."
// A corvette's Troop Bay companies are the pilot's companies (P.troops), the same ones an Assault Bay carries: 3 a Troop Bay
// (pwCap). So a corvette can storm a gate, board a hostile station, depot or outpost with its shields down, and land at a
// colony's drop zone in a ground war, all as a hauler with an Assault Bay does (F within reach), as well as land on crippled
// capital ships (its own landing, which takes the ship into your fleet; the hauler's prize-and-scuttle boarding stays the
// hauler's). It can load and buy companies at colonies like a hauler. Companies are still replaced at stations and depots
// (not at colonies, where troops are goods: a corvette can't put its free dock companies ashore as colony stock).
{const o=pwCap;pwCap=function(){const P=S&&S.player;if(P&&P.cls==='corvette')return cvHas(P,'troops')?cvTroopMax(P):0;return o.apply(this,arguments)}}
{const o=asbTargets;asbTargets=function(){const r=o.apply(this,arguments);const P=S&&S.player;return P&&P.cls==='corvette'?r.filter(t=>t.k!=='frigate'):r}}
{const o=pwTroopAct;pwTroopAct=function(a){const P=S.player;if(P&&P.cls==='corvette'){if(a==='drop'){dockErr='A Troop Bay\'s companies stay aboard: they land at drop zones, gates and on hulls, not as colony stock.';return}
    if((a==='load'||a==='buy')&&!cvHas(P,'troops')){dockErr='Fit a Troop Bay to carry troops.';return}}return o.apply(this,arguments)}}
{const o=asbKey;asbKey=function(){const P=S&&S.player;if(P&&P.cls==='corvette'&&!(P.troops>0)&&cvHas(P,'troops')){const n=W&&W.player&&asbNear();if(n&&n.d<=Math.max(120,n.t.r*.6)){flash('No companies aboard: a station or depot replaces them.',true);return true}}return o.apply(this,arguments)}}
// the developer panel's corvette starts with its companies aboard
{const o=devCvMe;devCvMe=function(fac,fit){const r=o.apply(this,arguments);try{const P=S.player;if(P.cls==='corvette'&&cvHas(P,'troops'))P.troops=cvTroopMax(P)}catch(e){}return r}}
