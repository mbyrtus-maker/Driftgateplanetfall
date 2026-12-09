// ============================================================ the walk's first frame behind a veil (9 Dec 2026)
// Matt: "There's a lag spike when I hit walk around". A place on foot is built on the first frame you stand in it (the mesh,
// its baked lamps, the walk-through audit): at a Station that is a long frame, and the dock menu sat frozen on screen while
// it ran. Now "Walk around" (a Station, a Depot, a colony, the Lair) puts up a dark veil at once, lets it show for one frame,
// builds the place on the next and fades the veil off over the first look round. Leaving drops the veil at once.
function wvEl(){let e=document.getElementById('wkVeil');if(!e){e=document.createElement('div');e.id='wkVeil';e.style.cssText='position:fixed;inset:0;background:#04060b;opacity:0;pointer-events:none;z-index:40;transition:opacity .35s ease-out;display:none';document.body.appendChild(e)}return e}
function wvShow(){const e=wvEl();e.style.transition='none';e.style.display='block';e.style.opacity='1'}
function wvFade(){const e=wvEl();e.style.transition='opacity .35s ease-out';e.style.opacity='0';clearTimeout(wvFade.t);wvFade.t=setTimeout(()=>{if(e.style.opacity==='0')e.style.display='none'},450)}
function wvOff(){const e=document.getElementById('wkVeil');if(e){e.style.transition='none';e.style.opacity='0';e.style.display='none'}}
function wvArm(){try{if(LR&&!LR.rm&&!LR.veil){LR.veil=1;wvShow()}}catch(e){}}
{const o=iwEnter;iwEnter=function(){const had=LR,r=o.apply(this,arguments);if(!had&&!r)wvArm();return r}}
{const o=lrEnter;lrEnter=function(){const had=LR,r=o.apply(this,arguments);if(!had&&!r)wvArm();return r}}
// the frame after the veil went up: nothing of the room is drawn (the veil covers it), so the veil is painted before the build
{const o=lrDrawRoom;lrDrawRoom=function(){const H=LR;if(H&&H.veil===1&&!H.rm){H.veil=2;return}const r=o.apply(this,arguments);if(H&&H.veil===2&&H.rm){H.veil=0;try{wvFade()}catch(e){}}return r}}
{const o=lrLeave;lrLeave=function(){try{wvOff()}catch(e){}return o.apply(this,arguments)}}
