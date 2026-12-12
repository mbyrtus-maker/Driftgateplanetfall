// ---------------------------------------------------------------- the dock's Overview fits its window (Matt, 12 Dec 2026)
// "overview screen scrolls right and left now it shouldn't do that". Persistent test copy only (main is deprecated).
// Cause: the Overview's two columns are a grid of 1.7fr 1fr, and an fr column never shrinks below its content's widest line. The
// right column's "Between the powers" table keeps every cell on one line (white-space:nowrap, 13_hud_dock_map.js), and since a
// declared player faction joins it (990_pfrel.js) with its standing and agreements as tags ("Neutral +1 trade pact",
// 1250_rgstand.js), it grew wider than the window; "Your goods" with its "Ship here · N cr" buttons did the same at narrower widths.
// Fix (style only, nothing in the cards changes): both columns may shrink to the panel, and the right column gets a larger
// share (1.25 : 1 rather than 1.7 : 1; the panel is about 1,000 px wide at any window size) so the table has room; the table takes the card's width with
// fixed columns, cells wrap and the tags drop to their own line under the band; a long faction name in a column heading is cut
// short with the whole name on hover; a "Ship here" button goes under its tonnage when the line is too narrow. The phone layout
// (one column under 760 px) is kept.
try{const st=document.createElement('style');st.textContent=[
  '@media (min-width:761px){.dhome{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr)}}',
  '.dhome>div,.dhome .rcard{min-width:0}',
  '.dhome table.ovrel{width:100%;table-layout:fixed}',
  '.dhome .ovrel th:first-child{width:24%}',
  '.dhome .ovrel th,.dhome .ovrel td{white-space:normal!important;overflow-wrap:anywhere;vertical-align:top;line-height:1.25}',
  '.dhome .ovrel thead th{white-space:nowrap!important;overflow:hidden;text-overflow:ellipsis;letter-spacing:.04em}',
  '.dhome .ovrel td:not(:first-child)>b{white-space:nowrap}',
  '.dhome .ovrel td .mass{display:block;margin:1px 0 0!important;white-space:normal}',
  '.dhome .kv{grid-template-columns:minmax(0,1fr) auto}',
  '.dhome .kv>span{min-width:0;overflow-wrap:anywhere}',
  '.dhome .kv>b{white-space:normal}',
  '.dhome .kv>b .btn{margin:2px 0 0 6px;white-space:nowrap}'
].join('\n');document.head.appendChild(st)}catch(e){console.error(e)}
// a column heading cut short keeps the whole name on hover
function ovfitTitles(h){try{if(typeof h!=='string'||!h.includes('ovrel'))return h;const i=h.indexOf('ovrel'),j=h.indexOf('</thead>',i);if(j<0)return h;
  return h.slice(0,i)+h.slice(i,j).replace(/<th style="([^"]*)">([^<]+)<\/th>/g,(m,s,n)=>`<th style="${s}" title="${n}">${n}</th>`)+h.slice(j)}catch(e){console.error(e);return h}}
{const o=homeHtml;homeHtml=function(){return ovfitTitles(o.apply(this,arguments))}}
