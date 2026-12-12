// ==== Drop an assignment from the journal (Matt, 12 Dec 2026: "In the journal when taking an assignment you need to be able to
// drop those jobs too. Right now I have one I can't complete due to the bug and can't get rid of it."; persistent test copy only)
// An assignment (a job from a contact, a stranger, an officer, a fixer, a case) could only be dropped face to face with its giver
// ("I'm dropping it.", 715_assign.js). If the giver could not be found, or a bug left the job unfinishable, it sat in the journal
// for good. Each assignment row in the journal's Now tab (J: in flight, on foot, and the dock's Pilot > Journal) now has a Drop
// button; the first click arms it ("Drop it?"), the second drops it. A job under way fails exactly as dropping it with the giver
// does (no pay, a step back in their trust). A finished job not yet paid can be dropped too: its pay is given up and nothing else
// changes (the work was done). Nothing moves on the ledger either way: pay only ever moves when you report back.
const JRD={arm:null,armT:0,ctx:'flight',sec:6};
function jdAsgDrop(arg){const P=S.player,a=(P.asg||[]).find(x=>String(x.id)===String(arg));if(!a)return'That assignment is gone.';
  const nm=`${(typeof WK_KN==='object'&&WK_KN[a.kind])||a.kind} for ${a.gname}`;
  if(a.state==='open'){wkAsgFail(P,a,'you dropped it');return`✓ Dropped: ${nm}. No pay, and ${a.gname} trusts you a little less.`}
  if(a.state==='done'){a.state='failed';a.why='you dropped it before you were paid';a.paidT=S.T;keyFeed(pkeyOf(P),`✕ Assignment dropped: ${nm}. Its pay is given up.`,'bad');return`✓ Dropped: ${nm}. Its pay is given up.`}
  return'That assignment is already over.'}
{DOCK_ACT.on(['asgdrop'],o=>function(act,arg){if(act==='asgdrop'){dockErr=jdAsgDrop(arg);return}return o.apply(this,arguments)},'1076_jrdrop');}
// a guest's drop reaches the host wherever the guest is (in flight, on foot, docked), like the journal's other actions
try{CO_REMOTE.add('asgdrop')}catch(e){}
function jdArmed(id){return JRD.arm===String(id)&&performance.now()-JRD.armT<JRD.sec*1000}
// the click: the first arms the row's button, the second (within a few seconds) sends the drop
function jdClick(arg){if(!jdArmed(arg)){JRD.arm=String(arg);JRD.armT=performance.now();dockErr='';return false}JRD.arm=null;
  if(NET.cl){netSend({t:'act',act:'asgdrop',arg:String(arg)});dockErr='Working…'}else dockAction('asgdrop',String(arg));return true}
// the button on each live row (under way, or done and not yet paid)
{const o=jrNowHtml;jrNowHtml=function(P,ctx){JRD.ctx=ctx||'flight';return o.apply(this,arguments)}}
{const o=jrAsgRow;jrAsgRow=function(a,P){const h=o.apply(this,arguments);try{if(a&&(a.state==='open'||a.state==='done')){const on=jdArmed(a.id);
  const b=jrB(JRD.ctx,'jrdrop',a.id,on?'Drop it?':'Drop','',on?'Click again to drop this assignment':a.state==='done'?'Give up this job and its pay':'Drop this job: no pay, and the giver trusts you a little less');
  const btn=on?b.replace('class="jr-b"','class="jr-b" style="color:#ff8f6b;border-color:#ff8f6b"'):b;return h.replace(/<\/div>$/,btn+'</div>')}}catch(e){console.error(e)}return h}}
// the message line under the Now tab, so the result of a drop is seen
{const o=jrNowHtml;jrNowHtml=function(P,ctx){let h=o.apply(this,arguments);try{if(dockErr&&/^(✓ Dropped|That assignment|Working…)/.test(dockErr))h=`<div class="jr-empty" style="color:${/^✓/.test(dockErr)?'#7fe3a0':'#f0b24a'};text-align:left;margin:0 0 6px">${esc(dockErr)}</div>`+h}catch(e){}return h}}
// flight: the journal sheet's clicks
{const o=jrSheetClick;jrSheetClick=function(e){const b=e.target.closest&&e.target.closest('[data-act]');if(b&&!b.disabled&&b.dataset.act==='jrdrop'){e.preventDefault();
  try{jdClick(b.dataset.arg||'')}catch(er){console.error(er)}jrDraw();try{if(!$('dock').hidden)renderDock()}catch(er){}return}return o.apply(this,arguments)}}
// docked: the Pilot tab's Journal
{DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='jrdrop'){try{jdClick(arg)}catch(e){console.error(e)}renderDock();return}return o.apply(this,arguments)},'1076_jrdrop');}
// on foot: the walk's journal panel
{const o=lrPanelAct;lrPanelAct=function(a,arg){if(LR&&a==='jrdrop'){try{jdClick(arg)}catch(e){console.error(e)}lrPanelDraw();return}return o.apply(this,arguments)}}
// a guest's answer redraws the open journal (flight is handled by 887_journal; the dock and on foot here)
{const o=clientRecv;clientRecv=function(m){const r=o.apply(this,arguments);try{if(m&&m.t==='actr'&&m.err&&/^(✓ Dropped|That assignment)/.test(m.err)){dockErr=m.err;if(LR&&LR.panel==='journal')lrPanelDraw();else if(!$('dock').hidden&&dockTab==='journal')renderDock()}}catch(e){}return r}}
