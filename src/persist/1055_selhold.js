//@src persist/1055_selhold.js
// A dropdown stays open while you choose (Matt, 12 Dec 2026: "The hull drop down keep reseting before I can choose a hull").
// On the server a guest's dock is redrawn at every state sync, and the Company screen every second, so an open <select> (the
// Shipyard's hull list, the overseer's settings) was rebuilt under the pointer and snapped back. While a dropdown in the dock or
// the Company screen has the focus, those timed redraws wait; picking an option lets go of the focus first, so the screen
// redraws with the choice at once. Persistent test copy only.
function selHeld(id){const a=document.activeElement,el=$(id);return!!(a&&a.tagName==='SELECT'&&el&&!el.hidden&&el.contains(a))}
document.addEventListener('change',e=>{const t=e.target;if(t&&t.tagName==='SELECT'&&(($('dock')&&$('dock').contains(t))||($('company')&&$('company').contains(t))))try{t.blur()}catch(x){}},true);
{RDOCK_H.on(null,o=>function(){if(selHeld('dock'))return;return o.apply(this,arguments)},'1055_selhold');}
{const o=renderCompany;renderCompany=function(){if(selHeld('company'))return;return o.apply(this,arguments)}}
