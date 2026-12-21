// ============================================================ the dock menu's tabs fit, no side scrolling (Matt, 21 Dec 2026)
// Matt: "Make sure we don't have any side scrolling." At a base you run, the dock menu has eight main tabs (Overview, Trade, Jobs,
// Ship, Allegiance, Company, Pilot, Station) and they were about 90 px wider than the panel at any screen size (the panel is a
// fixed width), so the strip scrolled sideways and Station sat out of sight past the right edge. Now the eight main tabs fit on one
// row (less padding and letter spacing, a slightly smaller face), and a strip that still can't fit wraps onto a second row
// instead of scrolling. Style only.
try{const st=document.createElement('style');st.id='tabsfit';st.textContent=[
  '#dTabs .mtabs,#dTabs .stabs{overflow-x:hidden!important;flex-wrap:wrap;row-gap:4px}',
  '#dTabs .mtabs>.mtab{flex:0 1 auto;min-width:0;padding-left:7px!important;padding-right:7px!important;white-space:nowrap;font-size:.9em;letter-spacing:.07em!important}',
  '#dTabs .mtabs>.mtab .tkey{margin-left:4px}',
  '#coTabs{flex-wrap:wrap;overflow-x:hidden!important}'].join('\n');document.head.appendChild(st)}catch(e){}
