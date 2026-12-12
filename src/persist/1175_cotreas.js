//@src persist/1175_cotreas.js
// ============================================================ The Company screen's Treasury shows the treasury (Matt, 12 Dec 2026)
// "This treasury is just my income, it's not the actual company treasury." Overview → Summary's Treasury tile
// (481_coux.js uxOverview) printed P.credits, the pilot's own credits, not the company treasury (S.econ.treasury[P.co.w])
// that crews, markets, jobs, deeds and the overseer pay from. Persistent galaxy copy only. With a funded company the tile
// shows the treasury and, under it, the pilot's own credits; before the treasury is opened the business runs on the pilot's
// credits, so the tile says so. An Officer running another company (1115) sees that company's treasury (S.player is the
// owner then), without the owner's personal credits. Display only: nothing moves, the ledger is untouched.
function ctTile(P){const col='#f0b24a',t=(v,s)=>`<div class="uxtile"><span class="lab" style="margin:0">Treasury</span><b class="mono" style="color:${col}">${v}</b>${s?`<span class="note" style="margin:0">${s}</span>`:''}</div>`;
  if(!coFunded(P))return t(fmt(P.credits)+' cr','your credits: no company treasury yet');
  const tr=Math.floor(S.econ.treasury[P.co.w]||0),sw=typeof CMO_SW!=='undefined'&&CMO_SW;
  return t(fmt(tr)+' cr',sw?'the company treasury':`your own credits ${fmt(Math.floor(P.credits))} cr`)}
{const o=uxOverview;uxOverview=function(P){const h=o.apply(this,arguments);try{if(!P)return h;
    const old=`<div class="uxtile"><span class="lab" style="margin:0">Treasury</span><b class="mono" style="color:#f0b24a">${fmt(P.credits)} cr</b></div>`;
    if(h.indexOf(old)>=0)return h.replace(old,ctTile(P))}catch(e){console.error(e)}return h}}
