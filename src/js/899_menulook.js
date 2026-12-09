// ---- The menus in the journal's datapad look (Matt, 9 Dec 2026: "Compared to the journal, the menu system of standard docking
// now looks dated. Please update the menus in the game to reflect the journal type look and feel").
// Only looks: one style sheet, loaded last so it sits over every earlier sheet. It restyles every console sheet (dock, map,
// company, manual, leaderboard, start and win screens, the capital bridge consoles) and the on-foot panels: dark navy glass with
// scan lines, a cyan edge with cut corners and lit corner bars, segmented tabs, mono type for labels, keys and numbers, section
// heads with a trailing rule. Faction colours on titles, amber for credits and the main action, and every button, tab and key
// stay as they were. The journal's own sheet (887_journal.js) is left alone; on-foot panels that hold the journal are skipped.
try{const st=document.createElement('style');st.id='dpLook';st.textContent=`
.console{--line:rgba(89,199,255,.17);--line-hi:rgba(89,199,255,.38);--ivory:#dfeaf5;--dim:#8a9db5;--faint:#5f7189;--dpc:#59c7ff;
 position:relative;color:var(--ivory);
 background:repeating-linear-gradient(0deg,rgba(89,199,255,.03) 0 1px,transparent 1px 4px),radial-gradient(110% 60% at 0 0,rgba(89,199,255,.11),transparent 60%),linear-gradient(180deg,rgba(10,19,34,.98),rgba(5,10,19,.98));
 border:1px solid rgba(89,199,255,.4);box-shadow:inset 0 0 50px rgba(89,199,255,.05);
 clip-path:polygon(22px 0,100% 0,100% calc(100% - 22px),calc(100% - 22px) 100%,0 100%,0 22px)}
.console::before,.console::after{content:"";position:absolute;z-index:3;width:120px;height:3px;background:#59c7ff;box-shadow:0 0 12px #59c7ff;pointer-events:none}
.console::before{left:22px;top:0}.console::after{right:22px;bottom:0}
#fcon .console{background:repeating-linear-gradient(0deg,rgba(89,199,255,.03) 0 1px,transparent 1px 4px),linear-gradient(180deg,rgba(10,19,34,.9),rgba(5,10,19,.9))}
.sheet{background:radial-gradient(120% 90% at 50% 40%,rgba(4,10,20,.55),rgba(1,3,8,.82))}
/* head: the title glows, the line under it is mono */
.console .c-head{border-bottom:1px solid rgba(89,199,255,.24)}
.console .c-title{letter-spacing:.14em;text-shadow:0 0 16px rgba(89,199,255,.35)}
.console .c-sub{font:11px var(--f-mono);letter-spacing:.1em;text-transform:uppercase;color:var(--dim);margin-top:6px}
.console .c-meta{font:10px var(--f-mono);letter-spacing:.14em;text-transform:uppercase;color:var(--dim)}
.console .c-meta b{font:600 16px var(--f-mono);letter-spacing:0;text-transform:none;color:#eaf4ff;margin-top:2px}.console .c-meta b.amber{color:var(--amber)}
/* tabs: the journal's segmented tabs; the dock's second row is a quieter mono strip */
.console .tabs{border-bottom:1px solid rgba(89,199,255,.2);padding-top:10px;padding-bottom:10px;gap:5px}
.console .tabs>.tab,.console .mtabs>.tab{flex:1 1 auto;display:inline-flex;justify-content:center;align-items:center;gap:6px;background:rgba(89,199,255,.05);border:1px solid rgba(89,199,255,.22);color:#9fb6cf;font:600 12px var(--f-ui);letter-spacing:.15em;text-transform:uppercase;padding:6px 16px;clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%)}
.console .tabs>.tab:hover,.console .mtabs>.tab:hover{color:#e6f4ff;background:rgba(89,199,255,.13)}
.console .tabs>.tab[aria-selected="true"],.console .mtabs>.tab[aria-selected="true"]{background:linear-gradient(180deg,rgba(89,199,255,.34),rgba(89,199,255,.1));color:#fff;border-color:#59c7ff;text-shadow:0 0 8px rgba(89,199,255,.6)}
.console .mtabs{gap:5px}
#dTabs .tkey{font:600 10px var(--f-mono);border:0;border-radius:0;padding:0 5px;margin-left:2px;opacity:1;color:#06101c;background:rgba(159,182,207,.55);vertical-align:0;letter-spacing:0}
#dTabs .tab[aria-selected="true"] .tkey{background:#59c7ff;text-shadow:none}
#dTabs .tdot{background:var(--amber);box-shadow:0 0 6px var(--amber);margin-left:2px}
#dTabs .stabs{border-top:0;margin-top:8px;padding:6px 0 0;gap:4px;border-top:1px solid rgba(89,199,255,.1)}
.console .stab{font:600 10.5px var(--f-mono);letter-spacing:.16em;text-transform:uppercase;color:#8aa0b9;opacity:1;background:none;border:1px solid transparent;border-bottom:2px solid transparent;padding:4px 10px 3px}
.console .stab:hover{color:#e6f4ff;background:rgba(89,199,255,.07)}
.console .stab[aria-selected="true"]{color:#bfe6ff;border-bottom-color:#59c7ff;background:linear-gradient(0deg,rgba(89,199,255,.16),transparent);text-shadow:0 0 8px rgba(89,199,255,.5)}
.console .tab:focus-visible{outline:1px solid #59c7ff;outline-offset:-1px}
/* body: thin cyan scrollbars, section heads like the journal's */
.console .c-body,.console .sbody,.console .mapside{scrollbar-width:thin;scrollbar-color:rgba(89,199,255,.4) transparent}
.console .c-foot{border-top:1px solid rgba(89,199,255,.2);background:linear-gradient(0deg,rgba(89,199,255,.05),transparent)}
.console .h3{font:600 11px var(--f-mono);letter-spacing:.2em;color:var(--dpc);padding-bottom:5px;background:linear-gradient(90deg,rgba(89,199,255,.45),transparent 85%) left bottom/100% 1px no-repeat}
.console .lab,.console .dbst,.console .cmt{font-family:var(--f-mono);font-size:10.5px;letter-spacing:.16em;color:#7fb4d9}
.console .note{color:#93a6bd}.console .note b{color:#dbe8f5}
.console kbd{font:10px var(--f-mono);color:#cfe9ff;border:1px solid rgba(89,199,255,.4);border-radius:0;background:rgba(89,199,255,.08);padding:0 4px}
/* buttons: the journal's outlined buttons; the main action stays amber */
.console .btn,#lrMenu .btn,#htMenu .btn{font:600 12.5px var(--f-ui);letter-spacing:.12em;background:rgba(89,199,255,.06);border:1px solid rgba(89,199,255,.35);color:#bfe6ff;border-radius:0}
.console .btn:hover:not(:disabled),.console .btn:focus-visible,#lrMenu .btn:hover:not(:disabled),#htMenu .btn:hover:not(:disabled){background:rgba(89,199,255,.2);border-color:#59c7ff;color:#fff}
.console .btn.sm,#lrMenu .btn.sm,#htMenu .btn.sm{font-size:10.5px;letter-spacing:.1em;padding:2px 8px}
.console .btn.pri,#lrMenu .btn.pri,#htMenu .btn.pri{background:linear-gradient(180deg,#ffc867,var(--amber));border-color:var(--amber);color:#1a1205;box-shadow:0 0 12px rgba(240,178,74,.25)}
.console .btn.pri:hover:not(:disabled),#lrMenu .btn.pri:hover:not(:disabled),#htMenu .btn.pri:hover:not(:disabled){background:#ffd27f;color:#1a1205}
.console .btn.pri kbd,#lrMenu .btn.pri kbd,#htMenu .btn.pri kbd{color:#1a1205;border-color:rgba(26,18,5,.45);background:rgba(26,18,5,.08)}
.console .btn.bad{border-color:var(--danger);color:#ff9b91;background:rgba(255,93,79,.06)}
.console .btn[aria-pressed="true"]{background:rgba(89,199,255,.24);border-color:#59c7ff;color:#fff}
/* view switches inside a tab (market Table, company Summary/Income, job filters): the same quiet mono strip as the sub-tabs */
.console .cov,.console .mkf{font-family:var(--f-mono);font-weight:600;font-size:10.5px;letter-spacing:.14em;color:#8aa0b9}
.console .cov:hover,.console .mkf:hover{color:#e6f4ff}
.console .cov.on,.console .mkf.on{color:#bfe6ff;border-bottom-color:#59c7ff;text-shadow:0 0 8px rgba(89,199,255,.5)}.console .cov.amber{color:var(--amber)}
.console .mkcat{background:linear-gradient(135deg,rgba(89,199,255,.08),rgba(5,12,24,.6) 60%);border:1px solid rgba(89,199,255,.25);border-left:2px solid #59c7ff;clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)}
.console .mkcat:hover:not(:disabled){border-color:#59c7ff;background:linear-gradient(135deg,rgba(89,199,255,.18),rgba(5,12,24,.6) 70%)}
/* tables: mono heads, cyan rules, a lit row on hover */
.console table.t th,.console .dbt th{font:600 10px var(--f-mono);letter-spacing:.14em;color:#7fb4d9;border-bottom:1px solid rgba(89,199,255,.3)}
.console table.t td{border-bottom:1px solid rgba(89,199,255,.08)}
.console table.t tbody tr:hover td{background:rgba(89,199,255,.05)}
/* cards and rows: the journal's glass rows with a lit left edge (inline colours still win) */
.console .rcard,.console .jdet,.console .dcard,.console .bayc,.console .tp,.console .dbtp{background:linear-gradient(90deg,rgba(89,199,255,.06),rgba(255,255,255,.02) 60%);border:1px solid rgba(89,199,255,.13);border-left:2px solid rgba(89,199,255,.5);border-radius:0}
.console .rcard .rt{color:#eef5fc}
.console .jlist{border-top:1px solid rgba(89,199,255,.2)}
.console .jrow{border-bottom:1px solid rgba(89,199,255,.09)}.console .jrow:hover{background:rgba(89,199,255,.06)}
.console .jrow.on{background:linear-gradient(90deg,rgba(89,199,255,.16),rgba(89,199,255,.03));box-shadow:inset 2px 0 0 #59c7ff,inset 0 0 0 1px rgba(89,199,255,.4)}
.console .jp{color:var(--amber)}
.console .dchip,.console .chip{border-radius:0;font-family:var(--f-mono);font-size:10px}
.console input:not([type=range]):not([type=checkbox]):not([type=radio]),.console select,.console textarea{background:rgba(5,12,24,.8);border:1px solid rgba(89,199,255,.3);color:#e6f0fa;border-radius:0}
.console input:focus,.console select:focus,.console textarea:focus{outline:1px solid #59c7ff;outline-offset:0}
/* the start screen: numbered steps as the journal's tab badges */
#start .step i{font-family:var(--f-mono);font-style:normal;color:#06101c;background:#59c7ff;border-color:#59c7ff}
/* on foot: the walk's panels in the same frame (a panel holding the journal keeps the journal's own) */
#lrMenu:not(:has(.jr)),#htMenu,#lrNews,#htNews{background:repeating-linear-gradient(0deg,rgba(89,199,255,.03) 0 1px,transparent 1px 4px),linear-gradient(180deg,rgba(10,19,34,.96),rgba(5,10,19,.96))!important;
 border:1px solid rgba(89,199,255,.45)!important;border-radius:0!important;box-shadow:0 18px 50px rgba(0,0,0,.55),inset 0 0 40px rgba(89,199,255,.06);clip-path:polygon(14px 0,100% 0,100% calc(100% - 14px),calc(100% - 14px) 100%,0 100%,0 14px);color:#dfeaf5}
#lrMenu:not(:has(.jr)) .c-title,#htMenu .c-title{letter-spacing:.14em;text-transform:uppercase;color:#eaf6ff;text-shadow:0 0 12px rgba(89,199,255,.45)}
#lrMenu:not(:has(.jr)) .c-sub,#htMenu .c-sub{font:10.5px var(--f-mono);letter-spacing:.1em;text-transform:uppercase;color:#7f93ad}
#lrMenu .btn .note,#htMenu .btn .note,.console .btn .note{display:inline-block;margin:2px 0 0;font:400 12px var(--f-ui);letter-spacing:.01em;text-transform:none;color:#93a6bd}
#lrMenu kbd,#htMenu kbd{font:10px var(--f-mono);color:#cfe9ff;border:1px solid rgba(89,199,255,.4);border-radius:0;background:rgba(89,199,255,.08)}
/* the comms (hail) menu */
#comms{background:repeating-linear-gradient(0deg,rgba(89,199,255,.03) 0 1px,transparent 1px 4px),linear-gradient(180deg,rgba(10,19,34,.95),rgba(5,10,19,.95));border-color:rgba(89,199,255,.45);clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)}
#comms .cm-h{color:#59c7ff;text-shadow:0 0 10px rgba(89,199,255,.45)}
#comms .cm-o{border-color:rgba(89,199,255,.25);background:rgba(89,199,255,.04)}#comms .cm-o:hover:not(:disabled){border-color:#59c7ff;color:#fff;background:rgba(89,199,255,.16)}
#comms kbd{font-family:var(--f-mono);color:#cfe9ff;border-color:rgba(89,199,255,.4);border-radius:0;background:rgba(89,199,255,.08)}
`;document.head.appendChild(st)}catch(e){}
