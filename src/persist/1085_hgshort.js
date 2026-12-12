//@src 1085_hgshort.js
// ============================================================ the fighter hangar says what it is waiting for (Matt, 12 Dec 2026)
// "Why isn't it building fighters?" His Depot's hangar sat at 0 of 2 bays: each fighter is built from a kit of goods in the
// depot store (a Light Fighter: 2 Plate, 2 Wire, 2 Coil, 1 Missile), and his store held none of them, so hgTick tried every
// minute or two and quietly gave up. hgTick is the same as 05_freeports_campaigns.js's, except that it now keeps what the last
// try was short of (R.hgWait), and the hangar line on the depot screen names it ("waiting for 2 Plate, 1 Missile in the depot
// store").
// It also asked a player's depot for half again the kit (3 Plate, 3 Wire, 3 Coil and 2 Missiles for a Light Fighter): the 1.5
// is a power's reserve on its shared stockpile and was never meant for a depot's own store, as a power's depots already show.
// A player's depot now builds when its store holds the kit itself. Every fighter still takes its exact kit, so the ledger is untouched.
hgTick=function(){for(const id in S.stations){const R=S.stations[id],L=hgLvl(R);if(!L||!wkOk(R)||R.owner==='neutral')continue;R.hg=R.hg||[];
    const out=WORLDS[id]?WORLDS[id].ents.filter(e=>e.hgSid===id&&e.alive).length:0;if(R.hg.length+out>=hgCap(R)){delete R.hgWait;continue}
    if(starving(R)){R.hgWait={starve:1};continue}
    if(R.hgT===undefined)R.hgT=S.T+rnd(30,60);if(S.T<R.hgT)continue;R.hgT=S.T+rnd(60,100);
    const f=R.owner==='player'?sideNorm('player'):R.owner,cls=hgPick(L),tier=factionTier(f),ld=loadout('patrol',tier,cls),srcs=hgSrcs(R);
    const capR=R.owner==='player'||isDepotF(R)?{}:(capNeed(R.owner)||{}),mul=isDepotF(R)||R.owner==='player'?1:1.5,short={};
    for(const i in ld){const have=srcs.reduce((a,x)=>a+(x[i]||0),0),need=ld[i]*mul+(capR[i]||0)*.5;if(have<need)short[i]=Math.ceil(need-have)}
    if(Object.keys(short).length){R.hgWait={cls,short};if(isDepotF(R)){const w={};for(const i in ld)w[i]=ld[i]*2;depotAsk(R,w)}continue}
    if(takeFrom(ld,srcs)){R.hg.push({cls,tier,load:ld});delete R.hgWait}}};
function hgWaitTxt(R){const w=R&&R.hgWait;if(!w||(R.hg||[]).length>=hgCap(R))return'';if(w.starve)return'Not building: the depot is short of life support.';
  const ks=Object.keys(w.short||{});if(!ks.length)return'';const what=ks.map(i=>`${w.short[i]} ${ITEMS[i]?ITEMS[i].name:i}`).join(', ');
  return`Not building: the next ${HGR_NAME[w.cls]||'fighter'} is waiting for ${what} in ${R.owner==='player'?'the depot store':'its stores'}.`}
{const o=hgHtml;hgHtml=function(R){const h=o.apply(this,arguments);try{const t=hgWaitTxt(R);if(h&&t)return h.replace(/<\/p>$/,` <b style="color:#ffcf8a">${esc(t)}</b></p>`)}catch(e){}return h}}
