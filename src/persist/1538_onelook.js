//@src persist/1538_onelook.js
// ============================================================ One look on every screen (Matt, 13 Dec 2026; persistent galaxy only)
// Matt: "Some screens use the old orange and blue look still and some use the data pad look. Merge these looks so we have one
// seamless aesthetic across the various screens and menus. No side scrolling, vertical scrolling is fine and no size jumping when
// you click on different tabs". The datapad look (887_journal.js, 899_menulook.js, 1304_subtabs.js) is the target: the newer
// screens (journal, bag, the dock's tabs and sub-tabs) all wear it. Style only, no markup, handlers or keys change:
//  - Pop-ups still drawn in the old amber-edged rounded boxes take the datapad frame: the login report (stand-in and overseer),
//    the stand-in's takeover screen, the Pilot panel in flight, fleet command, the corvette console, the loadout pick before a
//    fight, the customs scan (its red edge kept, as a warning).
//  - Amber choice boxes (`.obox`: the Fabricate kinds, the market's Ore/Components/Parts, the Shares sort) become the datapad's
//    slanted chips; the picked one is lit cyan, as a tab is.
//  - A picked option in a row of small choice buttons (the Loadout's weapon, armour, drone, storage and utility, and the other
//    pickers) is lit cyan instead of amber. Amber stays for credits, pay and the one main action (Launch, Take the job, buys).
//  - Every console sheet keeps one size whatever tab is open: the dock, the Company screen, the Pilot's Manual and Legendary
//    status fill the sheet's height (the same height they reached on their fullest tab), and their bodies scroll vertically only.
//  - No side scrolling: a body never scrolls sideways; wide tables, grids and long words wrap or shrink to the panel instead.
try{const F='repeating-linear-gradient(0deg,rgba(89,199,255,.03) 0 1px,transparent 1px 4px),radial-gradient(110% 60% at 0 0,rgba(89,199,255,.1),transparent 60%),linear-gradient(180deg,rgba(10,19,34,.97),rgba(5,10,19,.97))';
const CUT='polygon(14px 0,100% 0,100% calc(100% - 14px),calc(100% - 14px) 100%,0 100%,0 14px)';
const POP='#ovRepPop>div,#rgRepPop>div,#rgOv>div,#pxPanel>div,.fcmpanel,.cvcon,#lpkPick';
const st=document.createElement('style');st.id='oneLook';st.textContent=[
  // ---- pop-ups in the datapad frame
  POP+'{background:'+F+'!important;border:1px solid rgba(89,199,255,.45)!important;border-radius:0!important;clip-path:'+CUT+';'+
    'box-shadow:0 18px 50px rgba(0,0,0,.55),inset 0 0 40px rgba(89,199,255,.06)!important;color:#dfeaf5!important;font-family:var(--f-ui)!important;'+
    'scrollbar-width:thin;scrollbar-color:rgba(89,199,255,.4) transparent;overflow-x:hidden!important}',
  '#scanBox{background:'+F+'!important;border-radius:0!important;clip-path:'+CUT+';color:#dfeaf5!important;box-shadow:0 18px 50px rgba(0,0,0,.55)}',
  '#ovRepPop,#rgRepPop,#rgOv,#pxPanel{background:radial-gradient(120% 90% at 50% 40%,rgba(4,10,20,.55),rgba(1,3,8,.82))!important}',
  '#rgOvT,#pxPanel .h2,.fcmpanel .fgh b{color:#eaf6ff!important;letter-spacing:.14em!important;text-transform:uppercase;text-shadow:0 0 14px rgba(89,199,255,.4)}',
  '#rgOvS{font:10.5px var(--f-mono)!important;letter-spacing:.1em;text-transform:uppercase;color:#7f93ad!important;opacity:1!important}',
  // the report screens' headings and rules
  '#ovRepPop .h3,#rgRepPop .h3,#pxPanel .h3,.fcmpanel .h3,.cvcon .h3,#lpkPick .h3{font:600 11px var(--f-mono);letter-spacing:.2em;text-transform:uppercase;color:#59c7ff;padding-bottom:5px;background:linear-gradient(90deg,rgba(89,199,255,.45),transparent 85%) left bottom/100% 1px no-repeat}',
  '#ovRepPop hr,#rgRepPop hr,#ovRepPop [style*="border-top"]{border-color:rgba(89,199,255,.22)!important}',
  // buttons inside the pop-ups: the datapad's outlined buttons, the main action amber
  POP.split(',').map(s=>s+' .btn').join(',')+',#scanBox .btn{font:600 12.5px var(--f-ui);letter-spacing:.12em;background:rgba(89,199,255,.06);border:1px solid rgba(89,199,255,.35);color:#bfe6ff;border-radius:0}',
  POP.split(',').map(s=>s+' .btn:hover:not(:disabled)').join(',')+'{background:rgba(89,199,255,.2);border-color:#59c7ff;color:#fff}',
  POP.split(',').map(s=>s+' .btn.pri').join(',')+'{background:linear-gradient(180deg,#ffc867,var(--amber));border-color:var(--amber);color:#1a1205}',
  POP.split(',').map(s=>s+' .btn.sm').join(',')+'{font-size:10.5px;letter-spacing:.1em;padding:2px 8px}',
  POP.split(',').map(s=>s+' kbd').join(',')+'{font:10px var(--f-mono);color:#cfe9ff;border:1px solid rgba(89,199,255,.4);border-radius:0;background:rgba(89,199,255,.08)}',
  '.cvcon .rcard,.fcmpanel .rcard,#pxPanel .rcard{background:linear-gradient(90deg,rgba(89,199,255,.06),rgba(255,255,255,.02) 60%);border:1px solid rgba(89,199,255,.13);border-left:2px solid rgba(89,199,255,.5);border-radius:0}',
  // ---- amber choice boxes become datapad chips (the picked one lit cyan)
  '.obox{display:inline-flex;align-items:center;gap:6px;background:rgba(89,199,255,.06);border:1px solid rgba(89,199,255,.3);color:#a9c0d8;'+
    'font:600 11px var(--f-mono);letter-spacing:.14em;text-transform:uppercase;padding:7px 16px 6px;clip-path:polygon(7px 0,100% 0,calc(100% - 7px) 100%,0 100%);transition:background .12s,border-color .12s,color .12s}',
  '.obox:hover:not(:disabled){color:#eaf6ff;background:rgba(89,199,255,.16);border-color:rgba(89,199,255,.6)}',
  '.obox.on{color:#fff;border-color:#59c7ff;background:linear-gradient(180deg,rgba(89,199,255,.36),rgba(89,199,255,.1));text-shadow:0 0 8px rgba(89,199,255,.6)}',
  '.obox span{color:#7fb4d9;opacity:1}.obox.on span{color:#cfeeff}',
  '.obox-sys .obox{font-size:10.5px;padding:5px 12px 4px}',
  // ---- a picked option among small choice buttons: cyan, not amber
  (()=>{const P=['bdlo','lo','lopick','pjf','xferp','fhpick','bmfilt','pl','hull','col','crewjob','baseacc'].map(a=>'.btn.sm.pri[data-act="'+a+'"]');
    const G=':is(div,span,td,p):has(> .btn.sm:not(.pri) ~ .btn.sm:not(.pri)) > .btn.sm.pri:not([data-act="launch"])';
    return P.concat([G]).join(',')+'{background:linear-gradient(180deg,rgba(89,199,255,.38),rgba(89,199,255,.12))!important;border-color:#59c7ff!important;color:#fff!important;box-shadow:none!important;text-shadow:0 0 8px rgba(89,199,255,.6)}'})(),
  // ---- the Company screen's next-goal strip in the datapad's glass row
  '.console .uxgoal{background:linear-gradient(90deg,rgba(89,199,255,.08),rgba(255,255,255,.02) 60%)!important;border:1px solid rgba(89,199,255,.2)!important;border-left:2px solid #59c7ff!important;border-radius:0!important}',
  // ---- one size per sheet: the panel fills the sheet's height on every tab, its body scrolls
  '#dock>.console,#company>.console,#help>.console,#legend>.console{height:min(100%,960px);max-height:100%}',
  '#dock>.console>.c-body,#company>.console>.c-body,#help>.console>.c-body,#legend>.console>.c-body,#dock>.console>#dBody,#company>.console>#coBody{flex:1 1 auto;min-height:0}',
  // ---- no side scrolling: bodies scroll up and down only, and what is inside fits the width
  '.console .c-body,.console .sbody,.console .mapside,'+POP+'{overflow-x:hidden!important}',
  '.console .c-body{overflow-wrap:break-word}',
  '.console .c-body table{max-width:100%}',
  '.console .c-body img,.console .c-body canvas,.console .c-body svg{max-width:100%}',
  '.console .c-body pre{white-space:pre-wrap}'
].join('\n');document.head.appendChild(st)}catch(e){console.error(e)}
