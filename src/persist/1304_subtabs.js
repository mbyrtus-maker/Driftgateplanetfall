// ---------------------------------------------------------------- sub-tabs look like buttons (Matt, 12 Dec 2026)
// "For a new player these do not look like things that can be clicked on add the datapad look around each button please",
// about the base's sub-tabs (Status, Build & upgrade, Market & fees, Crews & guards, Store, Post a job). Persistent test copy only.
// Those rows, and every other row of in-tab switches drawn the same way, were bare mono text: the views inside a tab (`.cov`:
// the base's sub-tabs, the Company screen's Summary/Income and Full view, the job type and filter rows, the market's
// trading/kind chips), the market's filter row (`.mkf`) and the dock's second row of tabs (`.stab`, e.g. Market / Fabricate).
// Style only: each gets the datapad frame the main tabs already wear (13_hud_dock_map.js / 899_menulook.js), a little smaller,
// with a lit hover and a clear selected state. No markup, layout or handler changes.
try{const st=document.createElement('style');st.id='subtabsCss';st.textContent=[
  '.console .coviews{gap:6px;row-gap:6px}',
  '.console .coviews.uxsub{gap:6px;row-gap:6px;padding-bottom:10px}',
  '.console .cov,.console .mkf,.console .stab{display:inline-flex;align-items:center;justify-content:center;gap:5px;opacity:1;cursor:pointer;'+
    'background:rgba(89,199,255,.06);border:1px solid rgba(89,199,255,.3);color:#a9c0d8;padding:5px 13px 4px;line-height:1.25;'+
    'font:600 10.5px var(--f-mono);letter-spacing:.14em;text-transform:uppercase;text-shadow:none;'+
    'clip-path:polygon(6px 0,100% 0,calc(100% - 6px) 100%,0 100%);transition:background .12s,border-color .12s,color .12s}',
  '.console .cov:hover,.console .mkf:hover,.console .stab:hover{color:#eaf6ff;background:rgba(89,199,255,.16);border-color:rgba(89,199,255,.6)}',
  '.console .cov.on,.console .mkf.on,.console .stab[aria-selected="true"],.console .cov[aria-pressed="true"]{color:#fff;border-color:#59c7ff;'+
    'background:linear-gradient(180deg,rgba(89,199,255,.36),rgba(89,199,255,.1));text-shadow:0 0 8px rgba(89,199,255,.6)}',
  '.console .cov:focus-visible,.console .mkf:focus-visible,.console .stab:focus-visible{outline:1px solid #59c7ff;outline-offset:-1px}',
  '.console .cov.amber{color:var(--amber,#f0b24a);border-color:rgba(240,178,74,.5);background:rgba(240,178,74,.07)}',
  '.console .cov.amber:hover{background:rgba(240,178,74,.16);border-color:var(--amber,#f0b24a)}',
  '.console .uxchips .cov{padding:3px 10px 2px;font-size:10px}',
  '.console .uxchips .cov.on{color:#fff;border-color:#59c7ff}',
  '#dTabs .stabs{gap:5px;padding-top:7px}'
].join('\n');document.head.appendChild(st)}catch(e){console.error(e)}
