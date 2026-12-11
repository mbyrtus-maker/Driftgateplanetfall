// ==== Posting a job: show the store, cap the amount, say what each kind does (Matt, 11 Dec 2026; persistent test copy only)
// Matt, at Cinder Reach Depot: picked Haul, Conduit, 20, Medium; the line read "Sell 20 Conduit from Cinder Reach Depot" and Post
// failed with "The store has only 4 Conduit." A Haul job takes goods out of the base's store and sells them at the nearest market
// that deals with you (the proceeds are yours), so it needs the goods in the store; a Supply job buys them elsewhere and brings
// them in, so it needs none. Every Post a job panel (Station → Jobs at your base, Company → Jobs → Post a job, a colony's Post a
// job) now:
//   - names Haul "Haul & sell" and says under the kinds what the chosen kind does;
//   - shows how many of each good the store holds on its button, and greys out goods with none for a Haul job;
//   - caps the amount at the store (Haul) or the rock left in the system (Mine), shows that cap beside the amount, and turns +1 and
//     +10 off at it; with nothing to haul or no rock left, Post is off and the panel says why.
// Supply and Guard need nothing from the store: they keep their amounts. pjPost still refuses a short store (a guest's stale panel).
PJB.kinds.haul='Haul & sell';
const PJF_SAY={supply:'A pilot buys the goods at the nearest market that has them (at your expense) and brings them into the store. Needs nothing in stock.',
  haul:'A pilot takes the goods out of the store and sells them at the nearest market that deals with you; the proceeds are yours. Needs the goods in the store.',
  mine:"A pilot cuts ore from this system's rock into the store.",guard:'A pilot stands guard over the base for 20 minutes (its guns +50%).'};
// rock left in a base's system, in tonnes
function pjfRock(sid){const s=S.sectors[sid];if(!s||!s.ast)return 0;let t=0;for(const a of s.ast)if(!a.rift&&!a.comet)t+=oreTotal(a);return Math.floor(t)}
// the cap on the amount for the chosen kind, or null when there is none
function pjfCap(R,F){if(!R)return null;if(F.kind==='haul')return Math.floor((R.stock||{})[F.item]||0);if(F.kind==='mine')return Math.min(500,pjfRock(R.sid));return null}
// before a panel draws: a Haul job picks a good the store holds, and the amount stays within the cap
function pjfFix(R,goods){const F=pjForm;if(!R)return;const st=R.stock||{};
  if(F.kind==='haul'&&!((st[F.item]||0)>=1)){let b=null,bn=0;for(const k of goods){const n=st[k]||0;if(n>bn){bn=n;b=k}}if(b)F.item=b}
  const cap=pjfCap(R,F);if(cap!=null&&cap>=1)F.n=Math.max(1,Math.min(F.n||1,cap))}
// after it draws: stock on the goods, the cap beside the amount, the kind's line, and Post off when it can't be done
function pjfPatch(h,R,goods){if(!R||typeof h!=='string')return h;const F=pjForm,st=R.stock||{},cap=pjfCap(R,F),haul=F.kind==='haul';
  h=h.replace(/(<button[^>]*data-(?:act|co)="pjf" data-arg="item:(\w+)")([^>]*)>([\s\S]*?)<\/button>/g,(m,a,k,b,lab)=>{if(!goods.includes(k))return m;const n=Math.floor(st[k]||0),off=haul&&n<1;
    b=b.replace(/\s*title="[^"]*"/,'');return`${a}${b}${off?' disabled':''} title="${n} in the store">${lab} <span class="mono" style="opacity:.7">${n}</span></button>`});
  const iK=h.lastIndexOf('data-arg="kind:');if(iK>=0&&PJF_SAY[F.kind]){const iE=h.indexOf('</div>',iK);if(iE>=0)h=h.slice(0,iE+6)+`<div class="note" style="margin:0 0 6px">${esc(PJF_SAY[F.kind])}</div>`+h.slice(iE+6)}
  if(cap!=null){const nm=haul&&ITEMS[F.item]?ITEMS[F.item].name:'';h=h.replace(/>(Amount|Tonnes)(:?)<\/span>/,(m,w,c)=>`>${w}${c} <span class="mono">(${haul?`${cap} ${esc(nm)} in the store`:`${cap} t of rock left`})</span></span>`);
    if(F.n>=cap)h=h.replace(/(<button[^>]*data-(?:act|co)="pjf" data-arg="n:(?:1|10)")/g,'$1 disabled');
    if(cap<1){const why=haul?`The store holds no ${esc(nm||'goods')} to haul: post a Supply job to bring some in.`:'No rock left in this system to mine.';
      h=h.replace(/(<button[^>]*data-(?:act|co)="pjpost"[^>]*?)(\s*disabled)?>([\s\S]*?<\/button>)/,`$1 disabled>$3<div class="note" style="margin:4px 0 0;color:var(--danger)">${why}</div>`)}}
  return h}
const PJF_GOODS=['fe','cu','ir','au','nu','xc','plate','wire','coil','lattice','frame'];
// Station → Jobs at your base
{const o=djHtml;djHtml=function(c,P,R){const g=PJF_GOODS.filter(k=>ITEMS[k]);try{pjfFix(R,g)}catch(e){console.error(e)}const h=o.apply(this,arguments);try{return pjfPatch(h,R,g)}catch(e){console.error(e);return h}}}
// Company → Jobs → Post a job
{const o=jbDetail;jbDetail=function(P,D){if(coPk.crews!=='post'||!D||!D.length)return o.apply(this,arguments);const F=pjForm,g=PJF_GOODS.filter(k=>ITEMS[k]);if(!F.sid||!D.some(R=>R.sid===F.sid))F.sid=D[0].sid;const R=S.stations[F.sid];
  try{pjfFix(R,g)}catch(e){console.error(e)}const h=o.apply(this,arguments);try{return pjfPatch(h,R,g)}catch(e){console.error(e);return h}}}
// a colony's Post a job (its store is the colony's own; it labels Haul "Sell from its store" already)
{const o=ccPostHtml;ccPostHtml=function(P,c){const g=CC.goods.filter(k=>ITEMS[k]),R={sid:c.sid,stock:c.store||{}};if(!['supply','haul','guard'].includes(pjForm.kind))pjForm.kind='supply';if(!CC.goods.includes(pjForm.item))pjForm.item='food';
  try{pjfFix(R,g)}catch(e){console.error(e)}const h=o.apply(this,arguments);try{return pjfPatch(h,R,g)}catch(e){console.error(e);return h}}}
