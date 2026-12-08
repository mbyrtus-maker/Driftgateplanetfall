// ============================================================ STEP 5 in the pilot storyline (CLAUDE.md: every new pilot-facing feature gets a story
// objective in the act where a pilot first meets it, with its hull and cash needs in the act's "Getting ready" list). 7 Dec 2026.
// The steps join the existing acts of "The Silent Gates" (16zzzzzq_story.js); they are counted from story events (stEv) raised
// by the walk-around code. An act already finished stays finished (its done flag is kept), so no saved pilot is set back.
//   Act I   (Varga, the Compact)    hear a rumour in a cantina; take an assignment face to face.
//   Act II  (Oyelaran, the ruins)   buy a chart (location, code or route) from a black-market dealer; walk a ruin and carry a find out.
//   Act III (the deep bands)        board a wreck on foot and bring its salvage out.
//   Act IV  (your company)          work for a contact until they trust you (tier 2).
//   Act V   (the powers' offers)    finish a power official's assignment, paid face to face; find a roaming dealer and buy.
// Getting ready: no hull is needed on foot; Act II's cash rises by a dealer's chart (about 800 cr) to 3,300.
(function(){const A=n=>ACTS.find(a=>a.n===n),add=(n,step,at)=>{const a=A(n);if(!a||a.steps.some(s=>s[0]===step[0]))return;if(at==null)a.steps.push(step);else a.steps.splice(at,0,step)};
  add(1,['i_rum','On foot in a cantina, hear a rumour: listen in on the talk, or buy the barkeep a drink',400,P=>stCt(P,'rumour')>=1]);
  add(1,['i_asg','Take an assignment face to face from someone you meet on foot',400,P=>stCt(P,'asg')>=1]);
  add(2,['ii_chart','Buy a chart from a black-market dealer (a ruin\'s location, an access code or a safe route): the back room, or a roaming dealer',400,P=>stCt(P,'chart')>=1]);
  add(2,['ii_walk','Go into a ruin on foot (the mining key beside it) and carry a find out to your base',1000,P=>stCt(P,'wkruin')>=1]);
  add(3,['iii_board','Board a wreck on foot and bring its salvage out',1000,P=>stCt(P,'wkwreck')>=1]);
  add(4,['iv_contact','Work for a contact until they trust you with bigger jobs',700,P=>stCt(P,'ctier2')>=1]);
  add(5,['v_asg','Finish an assignment for a power\'s duty officer or liaison and collect your pay face to face',900,P=>stCt(P,'asgdone:official')+stCt(P,'asgdone:sworn')>=1]);
  add(5,['v_dealer','Track down a roaming black-market dealer and buy from them',600,P=>stCt(P,'dlbuy')>=1]);
  const r=A(2)&&A(2).ready.find(x=>/Have 2,500 cr/.test(x[0]));if(r){r[0]='Have 3,300 cr (2,500, and about 800 for a dealer\'s chart)';r[1]=P=>P.credits>=3300;r[2]=3300}})();
// the events
{const o=wkSettle;wkSettle=function(P,a,how){const r=o.apply(this,arguments);try{if(a.state==='paid'){stEv(P,'asgdone:'+a.gkind);const R=(P.wkRel||{})[a.gid];if(a.gkind==='contact'&&R&&R.done>=2)stEv(P,'ctier2')}}catch(e){}return r}}
{const o=wkChartBuy;wkChartBuy=function(arg){const r=o.apply(this,arguments);try{if(/^✓/.test(r||''))stEv(S.player,'chart')}catch(e){}return r}}
{const o=vdBuy;vdBuy=function(arg){const r=o.apply(this,arguments);try{if(/^✓/.test(r||'')&&String(arg).split('|')[1]==='3')stEv(S.player,'dlbuy')}catch(e){}return r}}
{const o=wkDeliver;wkDeliver=function(P,M){const had=Object.keys(wkBag(P)).length;const r=o.apply(this,arguments);try{if(had&&M&&M.tgt){const s=M.tgt.ru?ruById(M.tgt.ru):null;stEv(P,s&&s.sid&&pfSolid(s.sid)&&s.sz!=='C'?'wkruin':'wkwreck')}}catch(e){}return r}}
