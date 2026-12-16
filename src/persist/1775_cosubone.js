//@src persist/1775_cosubone.js
// ============================================================ One Profile / Allegiance strip on the Company screen (Matt, 16 Dec 2026; persistent galaxy only)
// Matt sent a screenshot of Identity → Profile with "Profile  Allegiance" repeated ten times above the name box: "why is this
// happening". Why: while a text box on the Company screen has the focus (the company's Name), its once-a-second redraw leaves the
// page as it is (400_contractor.js, so typing isn't lost), but the Company screen's sections layer (481_coux.js), which wraps it,
// still adds its sub-tab strip to the top of the page on every redraw. Each second with the Name box focused added one more strip
// (the same in Overview, Jobs and the AI section whenever a box there has the focus). Now only the newest strip is kept.
function csoTrim(){const B=$('coBody');if(!B)return;const L=[...B.children].filter(e=>e.classList&&e.classList.contains('uxsub')&&e.querySelector('button[data-co="ssub"]'));for(let i=1;i<L.length;i++)L[i].remove()}
{const o=renderCompany;renderCompany=function(){const r=o.apply(this,arguments);try{csoTrim()}catch(e){console.error(e)}return r}}
