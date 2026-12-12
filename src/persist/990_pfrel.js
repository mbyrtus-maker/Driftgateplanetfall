//@src persist/990_pfrel.js
// A declared player faction on every board of relations between the powers (Matt, 11 Dec 2026: "Make sure the player faction
// (once created) shows up on the allegiance or war powers friendly - hostile boards"). Persistent test copy only (Matt: main is
// deprecated). Everything lives here: the live game's files are untouched (they were edited by PR 113 and put back on 12 Dec 2026).
// Its row and column read its own standing with each power (538_facstand.js) on the same War..Allied scale: an alliance is Allied,
// a power it fights (pilotHostile) is War, Unwelcome is Hostile, Trusted or Partner is Friendly. Two player factions keep no
// ledger between them yet, so they read Neutral.
// The boards are built by the live game's code from FAC_IDS; each wrapper below rebuilds that same table from FAC_IDS, and when a
// declared faction exists, swaps it for the same table built from relSides().
function relPFs(){try{return allPilots().filter(Q=>Q&&Q.decl)}catch(e){return[]}}
function relSides(){return[...FAC_IDS,...relPFs().map(F=>'pf:'+pkeyOf(F))]}
function relPF(x){if(!String(x).startsWith('pf:'))return null;const k=String(x).slice(3);return relPFs().find(F=>pkeyOf(F)===k)||null}
function relShort(x){const F=relPF(x);return F?(F.decl.name||`${F.name||'A pilot'}'s faction`):FAC(x).short}
function relCol(x){const F=relPF(x);if(!F)return sideCol(x);try{const N=brSlot(F),c=N!=null&&S.brands&&S.brands[N]&&S.brands[N].col;if(c)return c}catch(e){}return PLAYER_COL}
function relBandX(a,b){const A=relPF(a),B=relPF(b);if(!A&&!B)return relBandOf(a,b);if(A&&B)return 2;const F=A||B,f=A?b:a;if(F.allied&&F.allied[f])return 4;if(pilotHostile(F,f))return 0;const s=standOf(f,F);return s<-10?1:s<=25?2:3}
function relPair(a,b){return(String(a).startsWith('pf:')||String(b).startsWith('pf:'))?{}:(pairOf(a,b)||{})}
// the table on the dock's Home card (13_hud_dock_map.js) and on Allegiance (385_allegiance.js); they differ only in the tag span
function relTbl(sides,tagOpen){return`<thead><tr><th></th>${sides.map(f=>`<th style="color:${relCol(f)}">${esc(relShort(f))}</th>`).join('')}</tr></thead><tbody>`+
  sides.map(a=>`<tr><td style="color:${relCol(a)}"><b>${esc(relShort(a))}</b></td>${sides.map(b=>{if(a===b)return'<td style="color:var(--faint)">·</td>';const bd=relBandX(a,b),P2=relPair(a,b),tags=[P2.pact?'pact':'',P2.emb?'embargo':''].filter(Boolean).join(', ');return`<td><b style="color:${REL_BANDS[bd][1]}">${REL_BANDS[bd][0]}</b>${tags?`${tagOpen}${tags}</span>`:''}</td>`}).join('')}</tr>`).join('')}
// the Company screen's Allegiance -> Between the powers grid (220_company3.js)
function relGrid(sides){let h=`<div class="corel" style="grid-template-columns:110px repeat(${sides.length},minmax(0,1fr))"><span></span>${sides.map(f=>`<span class="lab" style="color:${relCol(f)}">${esc(relShort(f))}</span>`).join('')}`;
  for(const a of sides){const pa=!!relPF(a);h+=pa?`<span class="cov" style="text-align:left;color:${relCol(a)}">${esc(relShort(a))}</span>`:`<button class="cov" type="button" data-co="copk" data-arg="allegiance:${a}" style="text-align:left;color:${sideCol(a)}">${esc(FAC(a).short)}</button>`;
    for(const b of sides){if(a===b){h+=`<span style="color:var(--faint)">·</span>`;continue}const bd=relBandX(a,b),p2=relPair(a,b),pp=pa||!!relPF(b),tags=[p2.pact?'pact':'',p2.emb?'embargo':''].filter(Boolean).join(', '),st=`text-align:left;color:${REL_BANDS[bd][1]};text-transform:none;letter-spacing:0;font-family:inherit;font-weight:600`,in_=`${REL_BANDS[bd][0]}${tags?`<span class="mass">${tags}</span>`:''}`;
      h+=pp?`<span class="cov" data-co="" data-arg="${a}:${b}" style="${st}">${in_}</span>`:`<button class="cov" type="button" data-co="alpair" data-arg="${a}:${b}" style="${st}">${in_}</button>`}}
  return h}
function relSwap(h,build){try{if(!relPFs().length||typeof h!=='string')return h;const a=build(FAC_IDS);if(!h.includes(a))return h;return h.replace(a,()=>build(relSides()))}catch(e){console.error(e);return h}}
{const o=homeHtml;homeHtml=function(){return relSwap(o.apply(this,arguments),s=>relTbl(s,'<span class="mass" style="margin:0 0 0 5px">'))}}
{const o=allegianceHtml;allegianceHtml=function(){return relSwap(o.apply(this,arguments),s=>relTbl(s,'<span class="mass"> '))}}
{const o=alHtml;alHtml=function(){return relSwap(o.apply(this,arguments),relGrid)}}
// each power's Relations list in the Company screen lists the declared factions after the other powers
{const o=alDetail;alDetail=function(P,f){const h=o.apply(this,arguments);try{const L=relPFs();if(!L.length||!FAC_IDS.includes(f)||typeof h!=='string')return h;
  const M='<div class="lab" style="margin-top:12px">What moved',rows=L.map(F=>{const g='pf:'+pkeyOf(F),bd=relBandX(f,g);return`<div class="corel1"><span style="color:${relCol(g)}">${esc(relShort(g))}</span><span><b style="color:${REL_BANDS[bd][1]}">${REL_BANDS[bd][0]}</b></span></div>`}).join('');
  return h.includes(M)?h.replace(M,()=>rows+M):h}catch(e){console.error(e);return h}}}
