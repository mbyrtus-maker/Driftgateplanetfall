// ============================================================ STEP 6 STAGE 5: the mask, uniforms, restricted areas, known faces (7 Dec 2026; Opus)
// The user's decisions (PLANETFALL_DESIGN.md, step 6 decisions, and 7 Dec 2026 "Yes": forged papers let sworn pilots in):
//   THE MASK  O raises or lowers your suit's mask (free, kept with your kit). On a run, a guard, robot or camera that spots you
//             masked cannot name you: no witness, no recording of your face. But a mask looks wrong: suspicion fills faster
//             (ACC.mask.sus). On a station's public deck a raised mask draws security's eye: a little heat with the owner while
//             you wear it there (ACC.mask.heat a minute).
//   UNIFORMS  F at a downed guard's body on a run takes his uniform (worn for the rest of the run); or buy one of a side's
//             uniforms on the black market (worn on your next run at that side's place, then used up). In uniform, that side's
//             guards (not robots, not cameras) know you only up close (ACC.uni.near), until you fire or are spotted.
//   THE DOOR  restricted rooms want a way through, picked at the service door once a visit: standing (ACC.stand with the owner,
//             not a known face), a service pass (black market, one use, not for a known face), a bribe (ACC.bribe to the owner's
//             treasury; not for a known face; a refusal costs heat), a uniform of that side (bought or carried), or the lock (the
//             first door inside is shut and wants the hacking puzzle, or the torch).
//   KNOWN FACES  (P.known[owner], set by stage 2 when you are identified) at that side's places: on the public deck, unmasked and
//             not in uniform, security recognises you after ACC.spotT s and moves to arrest you: leave within ACC.arrestT s or you
//             are taken to the cells (stage 4). Passes and bribes no longer work there. At Hot heat their stations refuse you
//             docking. On a run their guards make you out faster (ACC.known).
//   TRANSPONDER CHANGE  a black-market dealer re-registers your ship for a side (ACC.xpdr cr): that side's stations let you dock
//             again (a known face, or a sworn pilot at an enemy's: forged papers, the user's yes). On foot you are still a known
//             face unless masked or in uniform, and being identified by that side again burns the new registration.
// UNTUNED: ACC. Graphics hooks for Fable: bdFoot().mask (the first-person mask edge, the suit's look in co-op), f.n.stripped on a
// guard whose uniform you took, IW_ART.accFx(H,ev,info) on 'mask', 'uniform', 'arrest'.
const ACC={mask:{sus:1.25,heat:2},uni:{near:3},stand:25,bribe:{base:400,tierK:.6,refuse:.25,heat:15},pass:600,uniform:900,xpdr:2500,known:1.6,spotT:6,arrestT:20};
function accFx(H,ev,info){try{if(typeof IW_ART==='object'&&IW_ART&&IW_ART.accFx)IW_ART.accFx(H,ev,info)}catch(e){lrErr(e)}}
function accMask(){try{return!!bdFoot().mask}catch(e){return false}}
function accKnown(P,f){return!!(P&&P.known&&P.known[f])}
// ---- O: the mask (on a run, and on a public deck)
function accMaskToggle(H){const F=bdFoot();F.mask=!F.mask;try{bdSnd(F.mask?'swapIn':'swapOut',.4)}catch(e){}const m=F.mask?'Mask up: nobody can put a name to your face (but a mask draws looks)':'Mask down';if(H&&H.bd)bdSay(H.bd,m);else flash(m);accFx(H,'mask',{on:F.mask})}
{const d=BD_SHIP.def,o=d.onKey;d.onKey=function(H,c){if(c==='KeyO'&&H&&H.bd&&!H.bd.down){accMaskToggle(H);return}return o.apply(this,arguments)}}
// the public deck's keys: the walk's own, and O for the mask
DR_SITE.def.onKey=function(H,c){if(c==='KeyO'){accMaskToggle(H);return}if(c==='KeyF'||c==='Enter')lrUse();else if(c==='KeyQ')lrMenu();else if(c==='KeyJ'&&typeof wkJournalKey==='function'){try{wkJournalKey(H)}catch(e){lrErr(e)}}else if(c==='KeyY'&&typeof bdPubDraw==='function'){try{bdPubDraw(H)}catch(e){lrErr(e)}}else if(c==='Escape'&&H.mode!=='walk')lrStand()};
// ---- on a run: the mask hides your face (no witness, no recording) but looks wrong; a uniform fools that side at range; a known face is made out faster
{const o=stlSpot;stlSpot=function(H,f){const B=H.bd,rb=f.k==='robot',wit0=B.stl.wit,rec0=B.stl.rec,fw=f.wit;const r=o.apply(this,arguments);try{if(accMask()){if(!fw&&f.wit){f.wit=0;B.stl.wit=wit0;f.witMask=1}if(rb)B.stl.rec=rec0}if(B.uni)B.blown=true}catch(e){}return r}}
{const o=stlCams;stlCams=function(H,dt){const B=H.bd,r0=B&&B.stl?B.stl.rec:0;const r=o.apply(this,arguments);try{if(B&&B.stl&&accMask()&&B.stl.rec>r0)B.stl.rec=r0}catch(e){}return r}}
{const o=stlFill;stlFill=function(H,f,K,s,dtp,rb){const B=H.bd,M=H.mis,P=S.player;
  // in that side's uniform, unblown: guards know you only up close
  if(!rb&&B.uni&&M&&B.uni===M.owner&&!B.blown&&s.d>ACC.uni.near)return 0;
  let g=o.apply(this,arguments);if(accMask())g*=ACC.mask.sus;if(M&&accKnown(P,M.owner)&&!accMask()&&!(B.uni===M.owner&&!B.blown))g*=ACC.known;return g}}
// firing gives a uniform away
{const o=bdShoot;bdShoot=function(H){const B=H.bd,s0=B&&B.shots;const r=o.apply(this,arguments);try{if(B&&B.uni&&B.shots>s0&&!B.blown){B.blown=true;bdSay(B,'You fired: the uniform will not fool anyone now')}}catch(e){}return r}}
// F at a downed guard: his uniform
function accBody(H){const B=H.bd;if(!B||B.down||!H.mis||!H.mis.stealth)return null;let b=null,bd=1.6;for(const f of B.foes){if(!f.dead||f.k==='robot'||f.emp||f.stripped)continue;const d=Math.hypot(f.x-H.x,f.z-H.z);if(d<bd){bd=d;b=f}}return b}
{const d=BD_SHIP.def,o=d.onKey;d.onKey=function(H,c){if(c==='KeyF'&&H&&H.bd&&!H.panel){const b=accBody(H),s=lrNear();if(b&&!(s&&Math.hypot(s.x-H.x,s.z-H.z)<Math.hypot(b.x-H.x,b.z-H.z))){b.stripped=1;if(b.n)b.n.stripped=1;H.bd.uni=H.mis.owner;H.bd.blown=false;bdSnd('pickup');bdSay(H.bd,`You take his uniform: ${sideName(H.mis.owner)}'s guards know you only up close now (until you fire)`);accFx(H,'uniform',{f:b});return}}return o.apply(this,arguments)}}
// a bought uniform, worn on a run at that side's place
{const d=BD_SHIP.def,o=d.tick;d.tick=function(H){const fresh=!H.bd;const r=o.apply(this,arguments);try{if(fresh&&H.bd&&H.mis&&H.mis.stealth&&H.mis.accUni){H.bd.uni=H.mis.owner;bdSay(H.bd,`In ${sideName(H.mis.owner)}'s uniform: their guards know you only up close`)}}catch(e){lrErr(e)}return r}}
// ---- the HUD: mask and uniform under the weapon line
{const o=stlHud;stlHud=function(H,c,SF){const r=o.apply(this,arguments);try{const B=H.bd;c.textAlign='left';c.font=`700 11px ${SF}`;let y=136;if(accMask()){c.fillStyle='#9fd0ff';c.fillText('MASK UP · O',28,y);y-=14}if(B.uni){c.fillStyle=B.blown?'#ff9a6a':'#7fe3a0';c.fillText(`${(sideName(B.uni)||'').toUpperCase()} UNIFORM${B.blown?' · blown':''}`,28,y)}if(H.mis&&accKnown(S.player,H.mis.owner)&&!accMask()){c.fillStyle='#ff9a6a';c.fillText('A KNOWN FACE HERE',28,y-14)}}catch(e){}return r}}
// ---- the door: a way through, picked once a visit
function accWays(R,P){const f=R.owner,kn=accKnown(P,f),F=bdFoot(),pass=((P.passes||{})[f]|0),uni=((F.uni||{})[f]|0),st=STAND_POW.includes(f)?standOf(f,P):-99,bribe=Math.round(ACC.bribe.base*(1+ACC.bribe.tierK*sabTier(R)));
  return[{k:'stand',name:'Walk through: they know you here',ok:!kn&&st>=ACC.stand,why:kn?'a known face':`needs standing ${ACC.stand} (you have ${Math.round(st)})`},
    {k:'pass',name:'Show a service pass',ok:!kn&&pass>0,why:kn?'not for a known face':'no pass for this side (the black market sells them)',n:pass},
    {k:'bribe',name:`Bribe the door guard (${fmt(bribe)} cr)`,ok:!kn&&P.credits>=bribe&&S.econ.treasury[f]!==undefined,why:kn?'not for a known face':P.credits<bribe?'not enough cash':'nobody to pay',price:bribe},
    {k:'uni',name:`Walk in in ${sideName(f)}'s uniform`,ok:uni>0||bdHas({util:F.util||[]},'disguise'),why:'no uniform of theirs (the black market sells them), nor a disguise kit',n:uni},
    {k:'hack',name:'Pick the lock (the first door inside is shut: the hacking puzzle, or the torch)',ok:true,why:''}]}
function accIn(R,P){if(typeof PLT!=='undefined'&&PLT.on&&PLT.noDoor)return true;const v=P.accIn;return!!(v&&v.sid===R.sid&&S.T<v.until)}
{const o=sabDoorHtml;sabDoorHtml=function(H){const R=H.R,P=S.player;if(sabMay(R,P)||accIn(R,P))return o.apply(this,arguments);
  const W0=accWays(R,P),kn=accKnown(P,R.owner);return`<div class="c-title" style="font-size:19px">Service door · ${esc(R.name)}</div><div class="c-sub" style="margin:4px 0 12px">Restricted: staff only. ${kn?`<b style="color:#ff9a6a">${esc(sideName(R.owner))} knows your face here.</b> `:''}How do you get through?</div>${dockErr?`<div class="note" style="color:#ffb07a">${esc(dockErr)}</div>`:''}
<div style="text-align:left">${W0.map(w=>`<div style="display:flex;gap:10px;align-items:center;margin:0 0 8px"><div style="flex:1"><b>${esc(w.name)}</b>${w.n?` <span class="note">(${w.n})</span>`:''}${w.ok?'':`<div class="note" style="margin:2px 0 0">${esc(w.why)}</div>`}</div><button class="btn" type="button" data-lr="accway" data-arg="${w.k}"${w.ok?'':' disabled'}>Through</button></div>`).join('')}</div>`}}
{const d=DR_SITE.def,o=d.panelAct;d.panelAct=function(H,a,arg){if(a==='accway'){dockErr=accWay(H.R,arg)||'';try{lrPanelDraw()}catch(e){}return}return o.apply(this,arguments)}}
function accWay(R,P,k){if(k===undefined){k=P;P=S.player}const w=accWays(R,P).find(x=>x.k===k);if(!w||!w.ok)return'Not that way.';const f=R.owner,F=bdFoot();
  if(k==='pass'){P.passes[f]--;}else if(k==='bribe'){if(Math.random()<ACC.bribe.refuse){try{smHeat(P,f,ACC.bribe.heat,'a refused bribe')}catch(e){}return'"Put that away before I call it in." He will not take it (heat).'}if(transfer('player',f,w.price)!==w.price)return'The money did not change hands.'}
  else if(k==='uni'&&(F.uni||{})[f]>0){F.uni[f]--;P.accUni=R.sid}
  P.accIn={sid:R.sid,until:S.T+1800,how:k};return''}
// a way through holds for the visit; the lock way shuts the first door inside; a bought uniform is worn
{const o=sabEnter;sabEnter=function(R,what){const P=S.player;if(!sabMay(R,P)&&!accIn(R,P))return'Pick a way through the door first.';const r=o.apply(this,arguments);try{if(r===''&&LR)accRun(LR,P)}catch(e){lrErr(e)}return r}}
{const o=hsEnter;hsEnter=function(R,what){const P=S.player;if(!sabMay(R,P)&&!accIn(R,P))return'Pick a way through the door first.';const r=o.apply(this,arguments);try{if(r===''&&LR)accRun(LR,P)}catch(e){lrErr(e)}return r}}
{const o=cellJail;cellJail=function(R,pid){const P=S.player;if(typeof cellIsCol==='function'&&cellIsCol(R))return o.apply(this,arguments);if(!sabMay(R,P)&&!accIn(R,P))return'Pick a way through the door first.';const r=o.apply(this,arguments);try{if(r===''&&LR)accRun(LR,P)}catch(e){lrErr(e)}return r}}
function accRun(H,P){const v=P.accIn;if(!v)return;if(P.accUni===v.sid){H.mis.accUni=1;P.accUni=null}if(bdHas({util:bdFoot().util||[]},'disguise')&&v.how==='uni')H.mis.accUni=1;
  if(v.how==='hack'){const first=H.Pl.ord[0];const D=H.Pl.doors.find(d=>d.gate&&d.A&&d.A.id===first);if(D&&H.gates&&H.gates[D.gate]){H.gates[D.gate].open=false;if(H.Pl.gk)H.Pl.gk[D.gate]='lock'}}}
// the door's panel after the way is picked: the targets (the sabotage list)
// ---- known faces on the public deck: recognised, then arrested if you stay
{const d=DR_SITE.def,o=d.tick;d.tick=function(H){const r=o.apply(this,arguments);try{accDeck(H)}catch(e){lrErr(e)}return r}}
function accDeck(H){const P=S.player,R=H.R;if(!R||R.owner==='player')return;const f=R.owner,t=S.T;
  // the mask draws security's eye
  if(accMask()&&FAC_IDS.includes(f)){if(t>(H.accMaskT||0)){if(H.accMaskT)try{smHeat(P,f,ACC.mask.heat,'masked on a station deck')}catch(e){}H.accMaskT=t+60;if(!H.accMaskW){H.accMaskW=1;flash('Masked on the deck: security is watching you.',true)}}return}
  if(!accKnown(P,f)){H.accSeen=0;return}const A=H.acc=H.acc||{};if(!A.t0){A.t0=t;return}
  if(!A.warn&&t-A.t0>ACC.spotT){A.warn=t;flash(`Security has recognised you: leave ${R.name} or be arrested (${ACC.arrestT} s).`,true);accFx(H,'arrest',{stage:'warn'})}
  if(A.warn&&t-A.warn>ACC.arrestT){H.acc=null;try{smHeat(P,f,SAB.heat.caught,'arrested on sight')}catch(e){}lrLeave(true);feed(`✕ Arrested at ${R.name}: ${sideName(f)} knew your face.`,'bad');try{cellStart(P,R,{})}catch(e){lrErr(e)}accFx(H,'arrest',{stage:'taken'})}}
// docking: a known face at Hot heat is refused, unless the ship has been re-registered for that side; forged papers let a sworn pilot dock at an enemy's
{const o=canDock;canDock=function(E){const P=S.player,f=E&&(E.rec?E.rec.owner:E.fac);if(E&&E.type==='station'&&f&&P){const x=(P.xpdrNew||{})[f];if(!x&&accKnown(P,f)&&heatOf(f,P)>=SM.hot){if(W&&W.t-(W._accMsg||-9)>4){W._accMsg=W.t;flash(`${sideName(f)} knows your ship: docking refused (a black-market dealer can change your transponder).`,true)}return false}}return o.apply(this,arguments)}}
{const o=tradeOK;tradeOK=function(P,owner){P=P||S.player;if(P&&P.xpdrNew&&P.xpdrNew[owner]&&FAC_IDS.includes(owner))return true;return o.apply(this,arguments)}}
// identified again by that side: the new registration is burned
{const o=sabDone;sabDone=function(o2,M){const P=S.player,f=M&&M.sab&&M.sab.owner,k0=f&&P.known?P.known[f]:0;const r=o.apply(this,arguments);try{if(f&&P.known&&P.known[f]&&P.known[f]!==k0&&P.xpdrNew&&P.xpdrNew[f]){delete P.xpdrNew[f];feed(`Your transponder for ${sideName(f)} is burned: they know you again.`,'warn')}P.accIn=null}catch(e){}return r}}
// ---- the black market: service passes, uniforms, a transponder change
{const o=vdStock;vdStock=function(pl,v){const out=o.apply(this,arguments);try{if(v&&v.kind==='black'){for(const f of[...FAC_IDS,'neutral','pirate']){if(!sideName(f))continue;out.push({key:'sp:'+f,label:`Service pass · ${sideName(f)}`,grp:'Ways in',price:ACC.pass,qty:-1});if(f!=='neutral')out.push({key:'cu:'+f,label:`${sideName(f)} guard's uniform`,grp:'Ways in',price:ACC.uniform,qty:-1})}
    for(const f of FAC_IDS)out.push({key:'xp:'+f,label:`Transponder change · dock with ${sideName(f)}`,grp:'Ways in',price:ACC.xpdr,qty:-1})}}catch(e){lrErr(e)}return out}}
{const o=vdBuy;vdBuy=function(arg){const key=String(arg).split('|')[2]||'',t=key.split(':')[0],f=key.split(':')[1],P=S.player;if(t==='xp'&&P.xpdrNew&&P.xpdrNew[f])return'Your ship is already registered for them.';const r=o.apply(this,arguments);
  try{if(/^✓/.test(r||'')){if(t==='sp'){P.passes=P.passes||{};P.passes[f]=(P.passes[f]|0)+1}else if(t==='cu'){const F=bdFoot();F.uni=F.uni||{};F.uni[f]=(F.uni[f]|0)+1}else if(t==='xp'){P.xpdrNew=P.xpdrNew||{};P.xpdrNew[f]=S.T}}}catch(e){lrErr(e)}return r}}
// ---- the storyline: Act IV beside the stealth exercise (the ways through a door)
(function(){if(typeof ACTS==='undefined')return;const a=ACTS.find(a=>a.n===4);if(a&&!a.steps.some(s=>s[0]==='iv_door'))a.steps.push(['iv_door','Get past a service door without picking its lock: standing, a pass, a bribe or a uniform',500,P=>stCt(P,'accway')>=1])})();
{const o=accWay;accWay=function(R,P,k){const r=o.apply(this,arguments);try{const Q=S.player,kk=k===undefined?P:k;if(!r&&kk!=='hack')stEv(Q,'accway')}catch(e){}return r}}
// ---- the playtest menu (the jumps that start inside a run skip the door)
{const o=ptSabIn;ptSabIn=function(){PLT.noDoor=1;try{return o.apply(this,arguments)}finally{PLT.noDoor=0}}}
{const o=ptHsIn;ptHsIn=function(){PLT.noDoor=1;try{return o.apply(this,arguments)}finally{PLT.noDoor=0}}}
if(typeof PT_J!=='undefined'){PT_J.push(
  ['acc_door','Restricted','A service door: the ways through (a pass, a uniform and cash in hand)','standing, a pass, a bribe, a uniform, or the lock',()=>{const R=ptSabPlace();if(!R)return'No Varkesh station.';S.player.sworn=null;ptCash(20000);const P=S.player;P.passes=P.passes||{};P.passes[R.owner]=1;const F=bdFoot();F.uni=F.uni||{};F.uni[R.owner]=1;P.accIn=null;const m=ptWalk(R.sid);if(m)return m;const s=LR.st.find(s=>s.sabDoor);if(!ptStand(s))return'No service door.';lrUseS(s);return''}],
  ['acc_known','Restricted','A known face on a Varkesh deck (security will move in)','raise the mask (O) or leave; stay and you are arrested',()=>{const R=ptSabPlace();if(!R)return'No Varkesh station.';S.player.sworn=null;const P=S.player;P.known=P.known||{};P.known[R.owner]=S.T;bdFoot().mask=false;return ptWalk(R.sid)}],
  ['acc_mask','Restricted','On a run, masked (an escort exercise)','spotted masked: no witness, no recording; but they make you out faster',()=>{bdFoot().mask=true;return ptStl('escort',0)}]);
  if(typeof PT_STORY!=='undefined')PT_STORY.push(['iv_door','acc_door'])}
