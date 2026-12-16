// ==== Best runs opens every time (Matt, 15 Dec 2026: "Best runs screen is broken.... oh came up now"; persistent test copy only)
// The Trade tab's Best runs view (03_economy.js tradeHtml) lists "Traders on the lanes": every known trader carrying a load or in
// view. A company CEO's courier trip (367_bmops.js) is a trader with no cargo (item null, load {}), and while it is in view
// (t.live) it passed that filter, so the row's ITEMS[t.item].name threw. renderDock had already drawn the new tabs, so Best runs
// showed as picked over the last tab's screen (the Market) until the courier docked or left view, then it "came up".
// Now only traders carrying a known good are listed (a CEO's trip carries nothing to trade), and should the view ever fail again
// it says so in its place instead of leaving the last screen up.
{const o=tradersEnRoute;tradersEnRoute=function(P){const L=o.apply(this,arguments);try{return L.filter(t=>t&&t.item&&ITEMS[t.item]&&Array.isArray(t.path))}catch(e){console.error(e)}return L}}
{const o=tradeHtml;tradeHtml=function(c,P){try{return o.apply(this,arguments)}catch(e){console.error(e);
    return`<div class="empty">Best runs could not be worked out just now (${esc(String(e&&e.message||e))}). It refreshes every couple of seconds.</div>`}}}
