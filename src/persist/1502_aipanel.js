// ============================================================ The AI appointments: picks that hold, and an AI section on the Company screen (Matt, 13 Dec 2026; persistent galaxy only)
// Matt: "First of all needs to be somewhere in the company screen as well. I had a btich of a time finding it. Second of all I
// can't update the traits to what I want with a new AI. It keeps resetting."
// Why the picks reset: the stand-in leader's and the overseer's panels (274_regent.js rgHtml, 1040_overseer.js ovHtml) are drawn
// from the saved appointment, and the screen around them is rebuilt whole on every pilot record the server sends a guest ('pr',
// 15_multiplayer_dev.js: whenever anything about the pilot changes, so every second or two on the server) and every 2 s while
// docked (17_main.js). A trait chosen but not yet saved went back to the saved one (for a new AI, the auto-appointed Cautious and
// Industrious) before Update the appointment could be pressed; an open dropdown closed under the pointer.
//  1. What you change in either panel is kept as a draft and put back after every rebuild, until you press Appoint / Update the
//     appointment and the server's record shows it (or 10 s pass), so the panel never flicks back to the old picks.
//  2. While a field in either panel has the focus (an open dropdown, typing a name), a rebuild of the dock or Company screen waits
//     until you leave it.
//  3. The Company screen gets its own AI section (beside Overview, Holdings, Jobs...): the "let the AI run it" buttons, the stand-in
//     leader (for a declared faction) and the company overseer, with their last reports. The Allegiance tab keeps them too. The
//     AI bar on the Company screen and the dock's Home tab gets a "Set up the AI" button that opens it.
const AIPN={hold:10000,ids:['rgName','rgT1','rgT2','rgRes','rgIdle','ovName','ovT','ovRes','ovMode']};
let aipnDraft={},aipnPend=null,aipnWaitD=false,aipnWaitC=false;
function aipnVal(el){return el.type==='checkbox'?!!el.checked:String(el.value)}
function aipnBox(el){return!!(el&&el.closest&&el.closest('#rgBox,#ovBox'))}
function aipnField(el){return aipnBox(el)&&/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)}
// the saved appointment matches what was sent: the draft is done
function aipnSaved(P,k,d){if(!P)return false;
  if(k==='rg'){const G=P.regent;if(!G)return false;return(!('rgT1' in d)||G.traits[0]===d.rgT1)&&(!('rgT2' in d)||G.traits[1]===d.rgT2)&&(!('rgRes' in d)||Math.abs(+d.rgRes-(+G.reserve||0))<.01)&&(!('rgIdle' in d)||(G.idle!==false)===d.rgIdle)&&(!('rgName' in d)||!d.rgName.trim()||G.name===d.rgName.trim().replace(/[<>]/g,'').slice(0,28))}
  const G=P.ovs;if(!G)return false;return(!('ovT' in d)||G.trait===d.ovT)&&(!('ovRes' in d)||Math.abs(+d.ovRes-(+G.reserve||0))<.01)&&(!('ovMode' in d)||(G.mode==='always'?'always':'off')===d.ovMode)&&(!('ovName' in d)||!d.ovName.trim()||G.name===d.ovName.trim().replace(/[<>]/g,'').slice(0,28))}
function aipnKeys(k){return AIPN.ids.filter(id=>id.startsWith(k))}
// put the draft back on a freshly drawn panel
function aipnApply(){try{const P=S&&S.player;
    if(aipnPend){const old=aipnPend.k,d=aipnPend.d;if(aipnSaved(P,old,d)||performance.now()-aipnPend.T>AIPN.hold||aipnPend.err){aipnPend=null;for(const id of aipnKeys(old))delete aipnDraft[id]}}
    // left the panel without saving: its unsaved picks go
    if(!aipnPend&&!$('rgBox')&&!$('ovBox')){aipnDraft={};return}
    for(const id in aipnDraft){const el=$(id);if(!el||document.activeElement===el)continue;const v=aipnDraft[id];if(el.type==='checkbox')el.checked=!!v;else if(el.value!==v)el.value=v}
    if('rgT1' in aipnDraft||'rgT2' in aipnDraft){const a=$('rgT1'),b=$('rgT2'),tx=$('rgTx');if(a&&b&&tx)tx.textContent=`${a.value}: ${RG_TXT[a.value]||''}. ${b.value}: ${RG_TXT[b.value]||''}.`}
    if('ovT' in aipnDraft){const t=$('ovT'),tx=$('ovTx');if(t&&tx)tx.textContent=`${t.value}: ${OV_TXT[t.value]||''}.`}}catch(e){console.error(e)}}
document.addEventListener('input',e=>{const t=e.target;if(aipnField(t)&&AIPN.ids.includes(t.id))aipnDraft[t.id]=aipnVal(t)},true);
document.addEventListener('change',e=>{const t=e.target;if(aipnField(t)&&AIPN.ids.includes(t.id))aipnDraft[t.id]=aipnVal(t)},true);
// Appoint / Update: the values sent stay on the panel until the server's record has them
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rg="set"],[data-ov="set"]');if(!b||b.disabled)return;const k=b.dataset.rg?'rg':'ov',d={};
  for(const id of aipnKeys(k)){const el=$(id);if(el){d[id]=aipnVal(el);aipnDraft[id]=d[id]}}aipnPend={k,d,T:performance.now()}},true);
// a refusal (two of the same trait, no declared faction...) ends the wait: the panel shows the saved picks and the message
{const o=clientRecv;clientRecv=function(m){try{if(m&&m.t==='actr'&&aipnPend&&m.err&&!String(m.err).startsWith('✓'))aipnPend.err=1}catch(e){}return o.apply(this,arguments)}}
{const o=rgRerender;rgRerender=function(m){try{if(aipnPend&&!NET.cl&&m&&!String(m).startsWith('✓'))aipnPend.err=1}catch(e){}return o.apply(this,arguments)}}
// a rebuild waits while a field in either panel has the focus, and runs when it is left
RDOCK_H.on(null,o=>function(){const ae=document.activeElement,d=$('dock');if(d&&!d.hidden&&aipnField(ae)&&d.contains(ae)){aipnWaitD=true;return}
  const r=o.apply(this,arguments);aipnApply();return r},'1502_aipanel');
function aipnFlush(){if(aipnWaitD){aipnWaitD=false;try{if(!$('dock').hidden&&S&&S.player&&S.player.docked)renderDock()}catch(e){console.error(e)}}
  if(aipnWaitC){aipnWaitC=false;try{renderCompany()}catch(e){console.error(e)}}}
document.addEventListener('focusout',e=>{if(aipnField(e.target))setTimeout(()=>{if(!aipnField(document.activeElement))aipnFlush()},0)},true);
// ---- the Company screen's AI section
function aipnHtml(P){const fa=rgOn(P),co=ovCan(P);let h='';
  h+=`<p class="note" style="margin:0 0 10px">Your AI: ${fa?'a stand-in leader holds your faction and an overseer runs your company':'an overseer runs your company'} while you're away, or while you fly if you let it. Name them, pick their traits and how much they keep in reserve, then press ${fa||co?'Appoint or Update the appointment':'Appoint'} under each.</p>`;
  if(!fa&&!co)return h+`<div class="ldbox"><div class="lab">No AI to appoint yet</div><p class="note" style="margin:4px 0 0">${coReady(P)?'An overseer runs a company with a base: build your first Depot and it appears here.':'Set up your company (Identity → Profile) and build its first Depot: its overseer appears here.'} Declaring a faction adds a stand-in leader beside it.</p></div>`;
  try{h+=aiBarHtml(P)}catch(e){}
  if(fa){let r=rgHtml(P);if(P.regent&&P.regent.auto)r=r.replace('id="rgIdle">','id="rgIdle" checked>');h+=r}
  if(co)h+=ovHtml(P);
  return h}
UX_SECS.splice(Math.max(1,UX_SECS.findIndex(s=>s[0]==='identity')),0,['ai','AI']);
{const o=uxTabFor;uxTabFor=function(sec){if(sec==='ai')return'allegiance';return o.apply(this,arguments)}}
{const o=renderCompany;renderCompany=function(){const el=$('company');if(!el||el.hidden||!S||!S.player)return o.apply(this,arguments);
  const ae=document.activeElement;if(aipnField(ae)&&el.contains(ae)){aipnWaitC=true;return}
  const r=o.apply(this,arguments);
  try{const tb=$('coTabs'),hide=typeof cmoActive==='function'&&cmoActive();
    if(hide){const b=tb&&tb.querySelector('button[data-arg="ai"]');if(b)b.remove();if(coSec==='ai'){coSec='holdings';return renderCompany()}}
    else if(coSec==='ai'){const B=$('coBody');if(B)B.innerHTML=aipnHtml(S.player)}}catch(e){console.error(e)}
  aipnApply();return r}}
// "Set up the AI" on the AI bar (Company screen and the dock's Home tab) opens the AI section
{const o=aiBarHtml;aiBarHtml=function(P){let h=o.apply(this,arguments);try{if(h&&!(typeof coSec!=='undefined'&&coSec==='ai'&&$('company')&&!$('company').hidden))
    h=h.replace(/<\/div>$/,`<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span style="flex:1;min-width:220px" class="note">Names, traits and reserves for your AI.</span><button class="btn sm" type="button" data-aiopen="1">Set up the AI</button></div></div>`)}catch(e){console.error(e)}return h}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-aiopen]');if(!b)return;e.preventDefault();e.stopPropagation();
  const el=$('company');if(!el)return;coErr='';uxGo('ai');if(el.hidden){el.hidden=false;if($('map'))$('map').hidden=true;if($('help'))$('help').hidden=true}renderCompany()},true);
