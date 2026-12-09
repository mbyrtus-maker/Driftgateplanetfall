//@src 598_cvassault.js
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
// ---- (user, 29 Nov 2026) claim jobs for a corvette pilot: corvettes don't carry Control Markers (their Intel Suite is the
// claim marker), so the board's claim job says so: with an Intel Suite fitted, select the job and hold its ring; without
// one, it names the module. A selected claim job points the suite at the job's power, as a marker bought for it would.
{const o=beaconCls;beaconCls=function(cls){if(cls==='corvette')return false;return o.apply(this,arguments)}}
{JOBS_H.on(null,o=>function(c,P,srcs){const out=o.apply(this,arguments);try{if(!P||P.cls!=='corvette')return out;for(const j of out){if(!String(j.id).startsWith('cl:'))continue;const f=String(j.id).split(':')[2],sh=FACTIONS[f]?FACTIONS[f].short:sideName(f),nm=cvMod('intel')[1];
    j.fix=null;if(j.btn2&&/cbfit|Control Marker/.test(String(j.btn2)))j.btn2=null;const base=String(j.sub||'').replace(/ · (needs a|your)[^·]*Control Marker[^·]*/g,'');
    if(cvHas(P,'intel')){j.need=null;j.sub=base+` · your ${nm} claims it`;j.detail=()=>`<p class="note" style="margin:0">${esc(sh)} wants this outpost. Select the job, fly to it, break its defences if it's held, and hold position inside its ring for ${CVI.claimT} s: your ${esc(nm)} claims it for ${esc(sh)} (then takes ${CVI.claimCd/60} minutes to reset). ${esc(sh)} pays on the claim.</p>`}
    else{j.need=`Needs an ${nm} (a corvette module: Ship → corvette modules)`;j.sub=base+` · needs an ${nm}`;j.detail=()=>`<p class="note" style="margin:0">A corvette claims outposts with an ${esc(nm)}, not a Control Marker: fit one at a dock, then hold the outpost's ring for ${CVI.claimT} s.</p>`}}}catch(e){console.error(e)}return out},'598_cvassault');}
{const o=cvClaimSide;cvClaimSide=function(P,op){try{const J=P&&P.job;if(J&&J.id&&cvHas(P,'intel')&&!((P.cvCl||0)>S.T)&&!S.unb){const m=String(J.id).match(/^cl:(.+):([a-z]+)$/);if(m&&m[1]===String(op.id)&&FAC_IDS.includes(m[2])&&op.owner!==m[2])return m[2]}}catch(e){}return o.apply(this,arguments)}}
