// ---------------------------------------------------------------- the persistent copy's trimmed screens (the user, 9 Dec 2026)
// "remove the boarding drill section on the overview" and the start screen's "Game length" step ("Can remove this on the
// persistent server"). Only the cards go: the drill, the exercises and the on-foot loadout tab still work, and a persistent
// galaxy still takes its never-ending length (906_ascend sets LEN_NEW).
{const o=homeHtml;homeHtml=function(c,P,srcs,p){let h=o.apply(this,arguments);
  try{h=h.replace(/<div class="rcard" style="margin-top:12px"><div class="rt"><span>Boarding drill<\/span>[\s\S]*?<div class="act">[\s\S]*?<\/div><\/div>/,'')}catch(e){console.error(e)}return h}}
{const o=lenPickDraw;lenPickDraw=function(){const r=o.apply(this,arguments);
  try{const el=$('glens');if(el){el.style.display='none';const a=el.previousElementSibling,b=el.nextElementSibling;if(a&&a.classList.contains('step'))a.style.display='none';if(b&&b.classList.contains('note'))b.style.display='none'}}catch(e){console.error(e)}return r}}
// (9 Dec 2026) With the Game length step gone, the title line that pointed to it ("step 6, Game length") says how a persistent
// galaxy is won instead.
{const o=showStart;showStart=function(){const r=o.apply(this,arguments);
  try{const el=$('legacy');if(el&&/step 6, Game length/.test(el.innerHTML))el.textContent=`The galaxy never ends: holding ${ASC.need} systems for ${ASC.hold/3600} hours makes a side the Hegemon, and play goes on.`}catch(e){console.error(e)}return r}}
