//@src persist/1682_uiskin.js
// ============================================================ Graphics overhaul, phase 6: UI and HUD (Matt, 15 Dec 2026)
// The last phase of the plan Matt approved: "UI and HUD restyle". A look pass only: one style sheet (scoped to body.ui2), a
// set of our own line icons, and two small drawing layers (the radar's rim, attributes on the dock's tabs). No screen's
// markup, ids, buttons, keys or layout logic change; every icon is a CSS pseudo-element, so nothing that reads the page's text
// or children (tests, the cockpit view's readouts, 1505_formkeep.js) sees a difference.
//  1. The style system. The menus already wear the datapad look (899_menulook.js, 1304_subtabs.js, 1538_onelook.js: Matt's "one
//     seamless aesthetic", 13 Dec). This file gives the flight HUD and the on-foot overlays the same glass, and gives every
//     frame an edge in the pilot's own colour: the power they are sworn to, else their company's colour, else their hull line's.
//     Frames have chamfered corners with the edge drawn along the cut (clip-path alone leaves the cut corner bare).
//     Buttons get one set of states (hover, pressed, keyboard focus, disabled), tables a faint stripe, scrollbars a thin thumb
//     in the accent, section heads a marker, numbers tabular figures.
//  2. The HUD: the target box, contacts, news, recent, command, chips, prompt, top buttons, Sound pop-up and the on-foot
//     "dock menu" box in that frame; segmented shield, hull and energy bars and target bars; the radar's rim in the accent.
//     Nothing moves.
//  3. Icons: U2.ICON, drawn here (24 x 24 line icons, original work), shown through CSS masks so they take the text's colour:
//     the HUD's top buttons, the three bars, credits, the dock's main tabs and sub-tabs, the Company screen's tabs, the
//     market's and Fabricate's category chips.
// All Graphics settings get it (it is CSS: no cost worth a setting); the galaxy server's own page never does. A dev switch
// turns it off: ui2Set(false) in the console (kept in the browser as dgplanetfall.ui2 = '0'), or ?ui2=0 on the address.
// To swap in other art later (Kenney's UI pack): frames are made in ui2Frame() (replace its background with a border-image
// from the art pack), icons are the U2.ICON table (name to SVG path; ui2Mask() turns one into a CSS mask, so a PNG data URL
// from the pack can stand in for any of them), and which icon goes where is the U2.MAP list of selectors.
const U2={on:true,srv:false,acc:'',cyan:'#59c7ff',
  ICON:{
    shield:'M12 3l8 3v6c0 4.5-3.5 7.5-8 9c-4.5-1.5-8-4.5-8-9V6z',
    hull:'M12 2l4 7v8l-4 5l-4-5V9z M8 13h8',
    energy:'M13 2L5 13h6l-1 9l9-12h-6z',
    credits:'M12 2l8.5 5v10L12 22l-8.5-5V7z M15 9.5h-4.5v5H15',
    sound:'M4 9h4l5-4v14l-5-4H4z M16.5 9c1.5 1.5 1.5 4.5 0 6 M19 6.5c3 3 3 8 0 11',
    view:'M2 12c3-5 6.5-7 10-7s7 2 10 7c-3 5-6.5 7-10 7s-7-2-10-7z M12 9a3 3 0 100 6a3 3 0 000-6z',
    map:'M5 3l2.5 2.5L5 8L2.5 5.5z M19 4l2.5 2.5L19 9l-2.5-2.5z M12 16l2.5 2.5L12 21l-2.5-2.5z M7.5 6h9 M6 8l5 8.5 M18 9l-5 7.5',
    journal:'M6 3h12v18H6z M9 8h6 M9 12h6 M9 16h3',
    company:'M4 21V8l8-5l8 5v13z M9 21v-6h6v6 M9 10h6',
    full:'M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5',
    help:'M9 9c0-2 1.5-3.5 3-3.5s3 1.5 3 3c0 2-3 2.5-3 5 M12 18v1',
    invite:'M9 8a3 3 0 106 0a3 3 0 10-6 0 M4 20c1-4 4-6 8-6 M17.5 14v6 M14.5 17h6',
    quit:'M14 4H5v16h9 M10 12h10 M17 8l4 4l-4 4',
    home:'M4 4h7v7H4z M13 4h7v4h-7z M13 11h7v9h-7z M4 14h7v6H4z',
    trade:'M4 8h14 M14 4l4 4l-4 4 M20 16H6 M10 12l-4 4l4 4',
    jobs:'M7 4h10v17H7z M10 2h4v4h-4z M10 11h4 M10 15h4',
    ship:'M12 2l3 8l6 6v3l-6-2l-3 3l-3-3l-6 2v-3l6-6z',
    station:'M12 3v18 M5 8h14v8H5z M2 12h3 M19 12h3',
    allegiance:'M6 3h12v13l-6 5l-6-5z M9 9l3 3l3-3',
    pilot:'M5 20v-8a7 7 0 0114 0v8z M5 13h9v4H5',
    news:'M4 5h16v11H4z M8 20h8 M12 16v4 M7 9h10 M7 12h6',
    fab:'M12 2l2 3h4l1 4l3 3l-3 3l-1 4h-4l-2 3l-2-3H6l-1-4l-3-3l3-3l1-4h4z M9 12a3 3 0 106 0a3 3 0 10-6 0',
    route:'M5 19a2 2 0 100-4a2 2 0 000 4z M19 9a2 2 0 100-4a2 2 0 000 4z M7 17c6 0 4-10 10-10',
    chip:'M7 7h10v10H7z M10 2v5 M14 2v5 M10 17v5 M14 17v5 M2 10h5 M2 14h5 M17 10h5 M17 14h5',
    hangar:'M3 20V9l9-5l9 5v11 M7 20v-7h10v7 M7 16.5h10',
    refit:'M14.5 4a5 5 0 00-5 7L3 17.5L6.5 21l6.5-6.5a5 5 0 007-5l-3 3l-3-3l3-3a5 5 0 00-2.5-2.5z',
    crate:'M3 8l9-5l9 5v9l-9 5l-9-5z M3 8l9 5l9-5 M12 13v9',
    shade:'M3 5l18 14 M2 12c3-5 6.5-7 10-7c1.5 0 3 .4 4.4 1.1 M22 12c-3 5-6.5 7-10 7c-1.5 0-3-.4-4.4-1.1',
    cross:'M12 2v6 M12 16v6 M2 12h6 M16 12h6 M12 8a4 4 0 100 8a4 4 0 000-8z',
    chart:'M4 20V4 M4 20h16 M8 16v-5 M12 16V8 M16 16v-3',
    crews:'M8 11a3 3 0 100-6a3 3 0 000 6z M2 20c0-3 3-5 6-5s6 2 6 5 M16 11a2.5 2.5 0 100-5 M17 15c3 0 5 2 5 5',
    tag:'M3 12V4h8l10 10l-8 8z M7 8h1',
    card:'M3 5h18v14H3z M8 11a2 2 0 100-4a2 2 0 000 4z M5.5 16c0-2 1-3 2.5-3s2.5 1 2.5 3 M14 9h5 M14 13h5',
    ore:'M5 9l5-5l8 2l3 7l-5 7H8l-5-5z M10 4l2 6l-4 5 M12 10l9 3',
    plate:'M3 7l9-4l9 4l-9 4z M3 12l9 4l9-4 M3 17l9 4l9-4',
    gun:'M2 9h15v4h-5l-1 3H7v4H3z M17 10h5 M6 9V6h5',
    drive:'M6 3h12l-2 9H8z M9 12l-2 9 M15 12l2 9 M12 12v8',
    reactor:'M12 2l8.5 5v10L12 22l-8.5-5V7z M12 7v10 M7.5 9.5l9 5 M16.5 9.5l-9 5',
    drill:'M4 4l8 3l-5 5z M10 9l10 10 M14 19h6v-6',
    util:'M4 6h16 M4 12h16 M4 18h16 M8 4v4 M15 10v4 M10 16v4'},
  // where each icon goes: [selector, icon, size in px]; the rule made is "<selector>::before"
  MAP:[['#bSnd','sound',13],['#bCam','view',13],['#bMap','map',13],['#bJr','journal',13],['#bCompany','company',13],['#bFull','full',13],['#bInvite','invite',13],['#bQuit','quit',13],
    ['#hTR .cr','credits',15],
    ['#dTabs .mtab[data-u2g="home"]','home',13],['#dTabs .mtab[data-u2g="trade"]','trade',13],['#dTabs .mtab[data-u2g="jobs"]','jobs',13],['#dTabs .mtab[data-u2g="ship"]','ship',13],
    ['#dTabs .mtab[data-u2g="station"]','station',13],['#dTabs .mtab[data-u2g="allegiance"]','allegiance',13],['#dTabs .mtab[data-u2g="company"]','company',13],['#dTabs .mtab[data-u2g="pilot"]','pilot',13],
    ['#dTabs .stab[data-arg="home"]','home',11],['#dTabs .stab[data-arg="news"]','news',11],['#dTabs .stab[data-arg="market"]','trade',11],['#dTabs .stab[data-arg="trade"]','route',11],
    ['#dTabs .stab[data-arg="fab"]','fab',11],['#dTabs .stab[data-arg="jobs"]','jobs',11],['#dTabs .stab[data-arg="bjobs"]','jobs',11],['#dTabs .stab[data-arg="bmjobs"]','shade',11],['#dTabs .stab[data-arg="bmk"]','shade',11],
    ['#dTabs .stab[data-arg="hire"]','crews',11],['#dTabs .stab[data-arg="upg"]','hangar',11],['#dTabs .stab[data-arg="hgup"]','chip',11],['#dTabs .stab[data-arg="refit"]','refit',11],
    ['#dTabs .stab[data-arg="ship"]','ship',11],['#dTabs .stab[data-arg="bay"]','hangar',11],['#dTabs .stab[data-arg="storage"]','crate',11],['#dTabs .stab[data-arg="works"]','station',11],
    ['#dTabs .stab[data-arg="pilot"]','pilot',11],['#dTabs .stab[data-arg="loadout"]','cross',11],['#dTabs .stab[data-arg="journal"]','journal',11],['#dTabs .stab[data-arg="bco"]','company',11],
    ['#coTabs .tab[data-arg="profile"]','card',13],['#coTabs .tab[data-arg="allegiance"]','allegiance',13],['#coTabs .tab[data-arg="holdings"]','station',13],['#coTabs .tab[data-arg="brand"]','tag',13],
    ['#coTabs .tab[data-arg="economy"]','chart',13],['#coTabs .tab[data-arg="overview"]','home',13],['#coTabs .tab[data-arg="products"]','chart',13],['#coTabs .tab[data-arg="members"]','crews',13],['#coTabs .tab[data-arg="ai"]','chip',13],['#coTabs .tab[data-arg="identity"]','card',13],['#coTabs .tab[data-arg="crews"]','crews',13],['#coTabs .tab[data-arg="bm"]','shade',13],['#coTabs .tab[data-arg="jobs"]','jobs',13],
    ['.obox[data-arg="ore"]','ore',12],['.obox[data-arg="comp"]','plate',12],['.obox[data-arg="parts"]','chip',12],['.obox[data-arg="wpn"]','gun',12],['.obox[data-arg="p_wpn"]','gun',12],
    ['.obox[data-arg="util"]','util',12],['.obox[data-arg="p_util"]','util',12],['.obox[data-arg="p_drive"]','drive',12],['.obox[data-arg="p_reactor"]','reactor',12],['.obox[data-arg="p_shield"]','shield',12],
    ['.obox[data-arg="p_armor"]','hull',12],['.obox[data-arg="p_cargo"]','crate',12],['.obox[data-arg="p_mining"]','drill',12],['.obox[data-arg="bcn"]','map',12],['.obox[data-arg="cvp"]','ship',12],['.obox[data-arg="brand"]','tag',12]]};
try{U2.srv=new URLSearchParams(location.search).get('server')==='1';if(new URLSearchParams(location.search).get('ui2')==='0')U2.on=false}catch(e){}
try{if(localStorage.getItem('dgplanetfall.ui2')==='0')U2.on=false}catch(e){}
if(U2.srv)U2.on=false;
// an icon as inline SVG (for markup that wants one) and as a CSS mask (what the style sheet uses)
function ui2Svg(n,sz,col){const d=U2.ICON[n];if(!d)return'';sz=sz||14;return`<svg class="u2i" width="${sz}" height="${sz}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="${col||'currentColor'}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>`}
function ui2Mask(n){const ns='http:/'+'/www.w3.org/2000/svg';
  return'url("data:image/svg+xml,'+encodeURIComponent(`<svg xmlns='${ns}' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='2' stroke-linejoin='round' stroke-linecap='round'><path d='${U2.ICON[n]}'/></svg>`)+'")'}
// a chamfered frame: corners cut c px at top left and bottom right, the edge colour (--u2e) drawn along both cuts, glass behind
function ui2Diag(c,deg,pos){const a=(c*.7071-.4).toFixed(2),b=(c*.7071+1.1).toFixed(2);return`linear-gradient(${deg}deg,transparent ${a}px,var(--u2e) ${a}px ${b}px,transparent ${b}px) ${pos}/${c+4}px ${c+4}px no-repeat`}
function ui2Frame(sel,c,glass,imp){const I=imp?'!important':'';
  return`${sel}{border:1px solid var(--u2e)${I};border-radius:0${I};background:${ui2Diag(c,135,'0 0')},${ui2Diag(c,315,'100% 100%')},${glass||'var(--u2g)'}${I};background-origin:border-box${I};clip-path:polygon(${c}px 0,100% 0,100% calc(100% - ${c}px),calc(100% - ${c}px) 100%,0 100%,0 ${c}px)}`}
function ui2Css(){const B='body.ui2 ',ic=U2.MAP.filter(m=>U2.ICON[m[1]]).map(([s,n,z])=>`${B}${s}::before{content:"";display:inline-block;flex:none;width:${z}px;height:${z}px;margin-right:${z>12?6:5}px;vertical-align:-2px;background:currentColor;-webkit-mask:${ui2Mask(n)} center/contain no-repeat;mask:${ui2Mask(n)} center/contain no-repeat;opacity:.9}`).join('\n');
  const bar=(id,n)=>`${B}#${id}::before{content:"";width:9px;height:9px;background:currentColor;-webkit-mask:${ui2Mask(n)} center/contain no-repeat;mask:${ui2Mask(n)} center/contain no-repeat}`;
  const CON='repeating-linear-gradient(0deg,rgba(89,199,255,.03) 0 1px,transparent 1px 4px),radial-gradient(110% 60% at 0 0,rgba(var(--u2a),.1),transparent 60%),linear-gradient(180deg,rgba(10,19,34,.98),rgba(5,10,19,.98))';
  return`
body.ui2{--u2a:89,199,255;--u2:#59c7ff;--u2e:rgba(var(--u2a),.5);
 --u2g:repeating-linear-gradient(0deg,rgba(89,199,255,.035) 0 1px,transparent 1px 4px),linear-gradient(180deg,rgba(10,19,34,.84),rgba(5,10,19,.86))}
/* ---- 1. frames: every console sheet's edge and corner bars in the pilot's colour, the cut corners edged */
${ui2Frame(B+'.console',22,CON)}
${B}.console{--u2e:rgba(var(--u2a),.55);box-shadow:inset 0 0 50px rgba(var(--u2a),.05)}
${B}.console::before,${B}.console::after{background:rgb(var(--u2a));box-shadow:0 0 12px rgb(var(--u2a))}
${B}.console .c-head{border-bottom-color:rgba(var(--u2a),.28)}
${B}.console .c-title{text-shadow:0 0 16px rgba(var(--u2a),.35)}
${B}#ovRepPop>div,${B}#rgRepPop>div,${B}#rgOv>div,${B}#pxPanel>div,${B}.fcmpanel,${B}.cvcon,${B}#lpkPick{border-color:rgba(var(--u2a),.5)!important}
/* buttons: one set of states everywhere (hover is the datapad's; pressed, keyboard focus and disabled are new) */
${B}.console .btn,${B}#lrMenu .btn,${B}#htMenu .btn{background:linear-gradient(315deg,rgba(89,199,255,.75) 0 4px,transparent 4.5px),rgba(89,199,255,.06);transition:background-color .12s,border-color .12s,color .12s}
${B}.console .btn:hover:not(:disabled),${B}#lrMenu .btn:hover:not(:disabled),${B}#htMenu .btn:hover:not(:disabled){background:linear-gradient(315deg,#fff 0 4px,transparent 4.5px),rgba(89,199,255,.2)}
${B}.console .btn:active:not(:disabled),${B}#lrMenu .btn:active:not(:disabled),${B}#htMenu .btn:active:not(:disabled),${B}.hbtn:active{transform:translateY(1px);filter:brightness(1.25)}
${B}.console .btn:focus-visible,${B}.hbtn:focus-visible,${B}.console .tab:focus-visible,${B}.obox:focus-visible{outline:1px solid #fff;outline-offset:1px}
${B}.console .btn:disabled{opacity:.38;background:repeating-linear-gradient(135deg,rgba(138,157,181,.07) 0 4px,transparent 4px 8px);border-style:dashed;color:#9fb0c6}
${B}.console .btn.pri,${B}#lrMenu .btn.pri,${B}#htMenu .btn.pri,${B}#lrFastBtn{background:linear-gradient(315deg,#1a1205 0 4px,transparent 4.5px),linear-gradient(180deg,#ffc867,var(--amber));border-color:var(--amber);color:#1a1205;box-shadow:0 0 12px rgba(240,178,74,.25)}
${B}.console .btn.pri:hover:not(:disabled),${B}#lrMenu .btn.pri:hover:not(:disabled),${B}#htMenu .btn.pri:hover:not(:disabled),${B}#lrFastBtn:hover{background:linear-gradient(315deg,#1a1205 0 4px,transparent 4.5px),#ffd27f;color:#1a1205}
${B}.console .btn.pri:disabled{background:linear-gradient(180deg,#ffc867,var(--amber));border-style:solid;color:#1a1205}
${B}.console .btn.bad{background:linear-gradient(315deg,rgba(255,93,79,.8) 0 4px,transparent 4.5px),rgba(255,93,79,.06)}
${B}.console .btn[aria-pressed="true"]{background:linear-gradient(315deg,#fff 0 4px,transparent 4.5px),rgba(89,199,255,.24)}
${B}.jbar .btn[aria-pressed=true]{color:#fff}
/* tables: a faint stripe under every other row; numbers in tabular figures everywhere */
${B}.console table.t tbody tr:nth-child(even) td{background:rgba(89,199,255,.022)}
${B}.console table.t tbody tr:hover td{background:rgba(89,199,255,.07)}
${B}.console table.t td.num,${B}.console .kv b,${B}.console .c-meta b,${B}.cr,${B}.bar .v,${B}.flight b,${B}.tp .row b,${B}.ct em,${B}.jp,${B}.mass{font-variant-numeric:tabular-nums}
/* section heads: a marker in the pilot's colour */
${B}.console .h3{border-left:3px solid rgb(var(--u2a));padding-left:8px}
/* scrollbars: thin, the thumb in the pilot's colour */
${B}.console .c-body,${B}.console .sbody,${B}.console .mapside,${B}.console .tabs,${B}.log{scrollbar-width:thin;scrollbar-color:rgba(var(--u2a),.5) rgba(89,199,255,.05)}
${B}.console ::-webkit-scrollbar{width:8px;height:8px}${B}.console ::-webkit-scrollbar-track{background:rgba(89,199,255,.05)}
${B}.console ::-webkit-scrollbar-thumb{background:rgba(var(--u2a),.45);border:2px solid transparent;background-clip:padding-box}${B}.console ::-webkit-scrollbar-thumb:hover{background:rgba(var(--u2a),.8);background-clip:padding-box}
/* tabs: a lit foot under the open main tab in the pilot's colour; icons sit in line */
${B}.console .tabs>.tab[aria-selected="true"],${B}.console .mtabs>.tab[aria-selected="true"]{box-shadow:inset 0 -2px 0 rgb(var(--u2a))}
${B}.console .tabs>.tab,${B}.console .mtabs>.tab{padding-left:12px;padding-right:12px}
${B}.console .stab{display:inline-flex;align-items:center}
/* ---- 2. the HUD */
${ui2Frame(B+'.tp',10)}
${ui2Frame(B+'.comms',10)}
${ui2Frame(B+'.lfeed',8)}
${ui2Frame(B+'.lnews',8)}
${ui2Frame(B+'.sndpop',10,'var(--u2g),linear-gradient(rgba(5,8,15,.92),rgba(5,8,15,.92))')}
${ui2Frame(B+'#hPrompt span',8)}
${ui2Frame(B+'.chip',5)}
${ui2Frame(B+'.hbtn',6)}
${ui2Frame(B+'#hud .ct',5,'linear-gradient(90deg,rgba(var(--u2a),.1),rgba(5,10,19,.7) 55%)')}
${ui2Frame(B+'#lrMini',10,null,1)}
${ui2Frame(B+'.netban',8)}
${B}.tp,${B}.comms,${B}.lfeed,${B}.lnews,${B}.sndpop{box-shadow:inset 0 0 22px rgba(var(--u2a),.07)}
${B}#hud.pfs .lfeed,${B}#hud.pfs .lnews,${B}#hud.pfs .comms,${B}#hud.pfs .tp{--u2g:repeating-linear-gradient(0deg,rgba(89,199,255,.035) 0 1px,transparent 1px 4px),linear-gradient(180deg,rgba(10,19,34,.92),rgba(5,10,19,.93))}
${B}#hud .ct{--u2e:rgba(var(--u2a),.22);margin-bottom:3px}${B}#hud .ct:hover,${B}#hud .ct:focus-visible{--u2e:rgba(var(--u2a),.75)}
${B}#hud .ct.sel{--u2e:#ff5d4f;background:${ui2Diag(5,135,'0 0')},${ui2Diag(5,315,'100% 100%')},linear-gradient(90deg,rgba(255,93,79,.3),rgba(60,12,10,.72) 60%)}
${B}#hud .ct.op.defend,${B}#hud .ct.op.local{--u2e:rgba(255,93,79,.5)}
${B}.ctt{font-family:var(--f-mono);font-size:10px;letter-spacing:.16em;border-bottom:1px solid rgba(var(--u2a),.3);margin-bottom:5px}
${B}.chip.bad{--u2e:var(--danger)}${B}.chip.warn{--u2e:var(--amber)}${B}.chip.good{--u2e:var(--ok)}
${B}.chip{font-family:var(--f-mono);letter-spacing:.06em;padding-left:9px;padding-right:9px}
${B}#hPrompt span{padding:7px 16px;letter-spacing:.06em;--u2e:rgba(var(--u2a),.7);box-shadow:inset 0 0 18px rgba(var(--u2a),.1)}
${B}#hPrompt span.alert{--u2e:var(--danger);box-shadow:inset 0 0 18px rgba(255,93,79,.14)}
${B}.netban{--u2e:var(--amber);border-radius:0}
${B}.hbtn{--u2e:rgba(var(--u2a),.4);color:#dfeaf5;display:inline-flex;align-items:center;transition:color .12s}
${B}.hbtn:hover,${B}.hbtn:focus-visible{--u2e:rgb(var(--u2a));color:#fff;border-color:var(--u2e)}
${B}.hbtn kbd,${B}#hud kbd,${B}#lrMini kbd{font-family:var(--f-mono);color:#cfe9ff;border:1px solid rgba(var(--u2a),.45);border-radius:0;background:rgba(var(--u2a),.09)}
${B}.hbtn kbd{margin-left:6px}
${B}#hud .cmh{letter-spacing:.2em;border-bottom:1px solid rgba(var(--u2a),.22);margin-bottom:6px}${B}#hud .comms.min .cmh{border-bottom:0;margin-bottom:0}
${B}#hud .cmt{font-family:var(--f-mono);letter-spacing:.18em;color:#7fb4d9}
${B}.lnews .nwi{border-left-color:rgba(var(--u2a),.6)}
${B}.cev div{border-left-color:rgba(var(--u2a),.45)}${B}.cev .good{border-left-color:var(--ok)}${B}.cev .bad{border-left-color:var(--danger)}${B}.cev .warn{border-left-color:var(--amber)}
/* the place's name: a marker in the pilot's colour */
${B}#hSec{text-shadow:0 0 18px rgba(var(--u2a),.4),0 1px 2px rgba(0,0,0,.8)}
${B}#hSub{border-left:2px solid rgb(var(--u2a));padding-left:7px}
/* credits */
${B}#hTR .cr{display:flex;align-items:center;padding:1px 2px 3px 10px;background:linear-gradient(270deg,rgba(var(--u2a),.75),rgba(var(--u2a),0)) right bottom/100% 1px no-repeat;text-shadow:0 0 10px rgba(240,178,74,.35)}
${B}#hTR .cr::before{color:var(--amber);margin-right:8px}
/* shield, hull, energy: an icon, a framed and segmented track, a lit fill */
${B}.bar{grid-template-columns:9px 47px 1fr 44px;gap:6px}
${bar('bS','shield')}${bar('bH','hull')}${bar('bE','energy')}
${B}#bS::before{color:#6fb7ff}${B}#bH::before{color:var(--ivory)}${B}#bE::before{color:var(--amber)}${B}#bS.down::before,${B}#bH.down::before{color:var(--danger)}
${B}.bar .tr{height:8px;background:rgba(5,10,19,.7);box-shadow:0 0 0 1px rgba(var(--u2a),.35)}
${B}.bar .tr::after,${B}.tp .mini::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 9px,rgba(5,10,19,.9) 9px 10px);pointer-events:none}
${B}#bS .fl{background:linear-gradient(180deg,#a9d6ff,#4f9df0)}${B}#bH .fl{background:linear-gradient(180deg,#fffaf0,#cfc6ae)}${B}#bE .fl{background:linear-gradient(180deg,#ffd27f,#e09a2b)}
${B}#bS.low .fl{background:linear-gradient(180deg,#ffd27f,#e09a2b)}${B}#bH.down .fl{background:linear-gradient(180deg,#ff9b91,#e0392b)}
${B}#bS.down .tr{box-shadow:0 0 0 1px var(--danger)}
${B}.shipname{padding-bottom:3px;margin-bottom:4px;background:linear-gradient(90deg,rgb(var(--u2a)),rgba(var(--u2a),0) 85%) left bottom/100% 1px no-repeat}
${B}.cd i{height:5px;background:rgba(5,10,19,.7);box-shadow:0 0 0 1px rgba(var(--u2a),.3)}
@media (max-width:760px){${B}.bar{grid-template-columns:8px 38px 1fr 36px}}
/* the target box */
${B}.tp{--u2e:rgba(var(--u2a),.6);padding:10px 13px 11px}
${B}.tp .tn{padding-bottom:4px;background:linear-gradient(90deg,currentColor,transparent 80%) left bottom/100% 1px no-repeat;text-shadow:0 0 12px rgba(0,0,0,.6)}
${B}.tp .row{font-family:var(--f-mono);font-size:10.5px;letter-spacing:.12em;text-transform:uppercase}${B}.tp .row b{font-size:12px;letter-spacing:0;text-transform:none}
${B}.tp .mini{height:6px;background:rgba(5,10,19,.7);box-shadow:0 0 0 1px rgba(var(--u2a),.3);overflow:hidden}
/* the Sound pop-up */
${B}.sndpop .sph{color:#bfe6ff;font:600 11px var(--f-mono);letter-spacing:.2em;padding-bottom:5px;background:linear-gradient(90deg,rgba(var(--u2a),.6),transparent 85%) left bottom/100% 1px no-repeat}
${B}.sndpop select{background:rgba(5,12,24,.8);border:1px solid rgba(89,199,255,.3);color:#e6f0fa;border-radius:0}
${B}.sprow input[type=range]{accent-color:rgb(var(--u2a))}
/* on foot: the minimised dock menu box */
${B}#lrMini{--u2e:rgba(var(--u2a),.6);color:#dfeaf5!important;padding:8px 14px 8px 16px!important}
${B}#lrMini>div:first-child{font-family:var(--f-mono);color:#7fb4d9;opacity:1!important}
${B}#lrMini>div:last-child{color:#bfe6ff!important}
/* the Quick list button sat over the credits readout: it goes under the top row of buttons */
${B}#lrFastBtn{border-radius:0;top:calc(96px + env(safe-area-inset-top,0px))!important}
/* ---- 3. icons */
${ic}
${B}.console .tabs>.tab::before,${B}.console .mtabs>.tab::before{margin-right:2px}
${B}.obox::before{vertical-align:-2px}
@media (max-width:1400px){${B}.hbtn::before{display:none!important}}
@media (max-width:1100px){${B}#dTabs .mtab::before,${B}#coTabs .tab::before{display:none!important}}
`}
// the pilot's colour: the power they are sworn to, else their company's colour, else their hull line's; lifted when too dark to
// read as a lit edge (the Black, Brown and Forest company tiles)
function ui2Accent(){if(U2.force)return U2.force;let c=U2.cyan;try{const P=S&&S.player;if(P){if(P.sworn&&FACTIONS[P.sworn])c=FACTIONS[P.sworn].col;
    else if(S.brandOf&&S.brandOf[pkeyOf(P)]!=null)c=coMine();else if(P.faction&&FACTIONS[P.faction])c=FACTIONS[P.faction].col;
    else if(P.faction&&typeof FAC==='function'&&FAC(P.faction)&&FAC(P.faction).col)c=FAC(P.faction).col}}catch(e){}
  if(!/^#[0-9a-f]{6}$/i.test(c))c=U2.cyan;return c}
function ui2Lift(c){let r=parseInt(c.slice(1,3),16),g=parseInt(c.slice(3,5),16),b=parseInt(c.slice(5,7),16);
  for(let i=0;i<12&&.299*r+.587*g+.114*b<120;i++){r=Math.round(r+(255-r)*.18);g=Math.round(g+(255-g)*.18);b=Math.round(b+(255-b)*.18)}return[r,g,b]}
function ui2Sync(){if(!U2.on)return;const c=ui2Accent();if(c===U2.acc)return;U2.acc=c;const v=ui2Lift(c);U2.rgb=v;
  document.body.style.setProperty('--u2a',v.join(','));document.body.style.setProperty('--u2','rgb('+v.join(',')+')')}
function ui2Set(on){U2.on=!!on&&!U2.srv;try{localStorage.setItem('dgplanetfall.ui2',U2.on?'1':'0')}catch(e){}
  document.body.classList.toggle('ui2',U2.on);if(U2.on){U2.acc='';ui2Sync()}try{ui2Tabs()}catch(e){}return U2.on}
// the dock's main tabs say which group they are (an attribute only: the icon rules key on it)
function ui2Tabs(){const T=document.querySelectorAll('#dTabs .mtab');for(const t of T){const a=t.getAttribute('data-arg'),g=(dockG||[]).find(x=>x[2].some(y=>y[0]===a));if(g&&t.getAttribute('data-u2g')!==g[0])t.setAttribute('data-u2g',g[0])}}
if(!U2.srv){
  try{const st=document.createElement('style');st.id='ui2Look';st.textContent=ui2Css();document.head.appendChild(st);document.body.classList.toggle('ui2',U2.on)}catch(e){console.error(e)}
  RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{ui2Tabs();ui2Sync()}catch(e){}return r},'1682_uiskin');
  HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{ui2Sync()}catch(e){}return r},'1682_uiskin');
  // the radar's rim in the pilot's colour, with bearing ticks (drawn over the game's own rim; nothing else on the radar changes)
  {const o=drawRadar;drawRadar=function(){const r=o.apply(this,arguments);try{if(U2.on&&U2.rgb&&W&&W.player&&!jamDark(W.player)){const c=rctx,a=U2.rgb.join(',');c.save();c.setTransform(2,0,0,2,0,0);c.translate(170,165);
      c.strokeStyle=`rgba(${a},.8)`;c.lineWidth=1.6;c.beginPath();c.ellipse(0,0,166,100,0,0,TAU);c.stroke();
      c.strokeStyle=`rgba(${a},.55)`;c.lineWidth=1.2;c.beginPath();for(let i=0;i<24;i++){const t=i/24*TAU,l=i%6===0?9:i%2===0?5:3,x=Math.cos(t),y=Math.sin(t);c.moveTo(x*166,y*100);c.lineTo(x*(166-l),y*(100-l*.6))}c.stroke();c.restore()}}catch(e){}return r}}
}
