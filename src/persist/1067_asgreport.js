// ==== Reporting back on an assignment: the giver always waits where you took the job (Matt, 12 Dec 2026: "I'm back at the station
// where I got a mission but can't seem to turn it in to anyone"; persistent test copy only)
// An assignment is paid face to face by the person who gave it, at the place you took it (715_assign.js). Some givers could be gone
// when you came back: a stranger is one of the independent pilots in the system, and the room shows only one of them at a time,
// changing every shift, so the one who gave you the job could have flown off or been swapped for another; a contact follows their
// patron when it loses their home station; a maker's fixer follows the maker's home. With nobody there, a finished job could never
// be paid. Now, while you hold an assignment (under way, or done and not yet paid), its giver stands at the place you took it (the
// bar for contacts and strangers, the public rooms for officials), so you can report back, or drop the job. Pay still comes from the
// giver's real purse (whatever it then holds), exactly as before.
// The journal now says who to report to, where, and in which room, and the storyline step about intel says what it really asks.
function arWhere(kind){return kind==='contact'||kind==='stranger'?'in the tavern or cantina':'in the public rooms (concourse, market or hall)'}
{const o=wkGiversAt;wkGiversAt=function(pl,P){const L=o.apply(this,arguments);try{if(!pl||!P)return L;
  for(const a of P.asg||[]){if(a.state!=='open'&&a.state!=='done')continue;if(a.atK!==pl.k||L.some(g=>g.id===a.gid))continue;
    // only the kinds of giver who stand in a room (a mystery case or other system's own giver keeps its own rules)
    if(!['contact','official','sworn','fixer','gov','stranger'].includes(a.gkind))continue;
    const ind=a.gkind==='stranger'?+String(a.gid).split(':')[1]:undefined;
    L.push({id:a.gid,kind:a.gkind,name:a.gname,role:a.gkind==='stranger'?'an independent pilot, waiting for you':a.gkind==='contact'?`a fixer for ${sideName(a.payer)}`:`${a.payer.startsWith('corp_')&&MAKERS[a.payer.slice(5)]?MAKERS[a.payer.slice(5)].name:sideName(a.payer)} · waiting for you`,
      payer:a.payer,stand:a.stand||null,bar:a.gkind==='contact'||a.gkind==='stranger'?1:undefined,ind,held:1})}}catch(e){console.error(e)}return L}}
{const o=wkAsgHtml;wkAsgHtml=function(P){let h=o.apply(this,arguments);try{const L=(P.asg||[]).filter(a=>a.state==='done');
  for(const a of L)h=h.replace('<b>done: report back to be paid</b>',`<b>done: report to ${esc(a.gname)} at ${esc(a.at)}, ${arWhere(a.gkind)}, to be paid</b>`)}catch(e){}return h}}
// the storyline step "Buy a power's intel at a station and read it on the map" (547_story.js) completes on choosing a power under
// "Intel work for" at the top of a station's Jobs tab, or on buying a Control Marker in a station's Market; nothing is read on a map
(function(){try{const A=ACTS.find(a=>a.n===1),s=A&&A.steps.find(s=>s[0]==='i_intel');
  if(s)s[1]='Sell your intel to a power: at a station\'s Jobs tab pick a power under "Intel work for", or buy a Control Marker in its Market'}catch(e){}})();
