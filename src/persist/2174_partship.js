//@src persist/2174_partship.js
// ==== Your bases send each other the parts a queued project lacks (Matt, 31 Dec 2026; persistent test copy only)
// In Matt's save eleven of his queued capitals had waited up to 36 hours for one Capital Keel each. A Keel takes 8 Nocxium: four of his
// bases had it, the others had none, and nobody sells Keels, so the supply orders stayed up. The overseer only made parts at the
// base that queued the project (1262_ovfab.js).
// Now, each minute, for a queue whose company has an overseer or stand-in: a part a project lacks, that its own base can't make, is
// taken from another of the pilot's bases, or made there from its store, nearest first, and goes by the company's own hauler
// (side 'player', flown in view and out of view, and it can be raided). A sending base keeps PTSH.keep of each ore and of plate for its
// crews and life support, and whatever its own projects still lack. The supply order drops by what is on its way. A capital with no
// room under the limit is sent nothing until there is room or it is cleared to go beyond it. Goods only move, so the ledger stays exact.
const PTSH={key:'ovr:pq:',keep:{plate:20,fe:40,cu:40,ir:40,nu:0},max:12};
function ptshWay(x,k){let n=0;for(const t of S.traders||[])if(t.psh===x.id&&t.load)n+=t.load[k]||0;return n}
// how many k base B can spare, up to n, made where need be; takes them out of its store
function ptshTake(B,k,n,own){const st=B.stock,lo=i=>Math.max(PTSH.keep[i]||0,own[i]||0),c={};let got=0;for(const i in st){const v=Math.floor((st[i]||0)-lo(i));if(v>0)c[i]=v}
  while(got<n&&((c[k]||0)>=1||ovfTry(c,k,0))){c[k]--;got++;if(!c[k])delete c[k]}if(!got)return 0;
  // only recipes moved goods, so the store's raw content falls by exactly what is sent
  for(const i of new Set([...Object.keys(c),...Object.keys(st)])){const dv=(c[i]||0)-Math.max(0,Math.floor((st[i]||0)-lo(i)));if(dv<0)inv.take(st,i,-dv);else if(dv>0)inv.add(st,i,dv)}
  return got}
function ptshTick(P){const Q=P.pq||[];if(!Q.length||!ovfAi(P))return;const full=sloWaits(P),bases=myDepots(P).filter(R=>R.stock),own={};
  for(const x of Q){const L=resLeft(x),o=own[x.sid]=own[x.sid]||{};for(const k in L)o[k]=(o[k]||0)+L[k]}
  for(const x of Q){const R=S.stations[x.sid];if(!R||R.owner!=='player'||full.has(x.id))continue;const L=resLeft(x);
    for(const k in L){if(!ovfOk(k))continue;let need=Math.min(PTSH.max,Math.ceil(L[k]-(R.stock[k]||0)-ptshWay(x,k)));if(need<1)continue;
      for(const B of bases.filter(b=>b!==R&&trPath(b.sid,x.sid)).sort((a,b)=>(HOP[a.sid][x.sid]||0)-(HOP[b.sid][x.sid]||0))){if(need<1)break;
        const got=ptshTake(B,k,need,own[B.sid]||{});if(!got)continue;
        const t=haulSend('player',B.sid,x.sid,{[k]:got},PTSH.key+x.id+':'+k+':'+S.nextId,`parts for ${pqName(x)}`);if(!t){inv.add(B.stock,k,got);continue}
        t.ovk=pkeyOf(P);t.ovTo=x.sid;t.psh=x.id;need-=got;ovfLog(P,`${B.name}: ${ovfWho(P)} sent ${got} ${ITEMS[k].name} to ${R.name} for ${pqName(x)}.`)}}}}
{const o=resPlayerTick;resPlayerTick=function(){const r=o.apply(this,arguments);if(CTX||NET.cl||!S||S.glen!=='persist')return r;
  const seen={};for(const Q of resPlayerQueues()){if(!Q.length)continue;const by=Q[0].by,run=()=>ptshTick(S.player);try{if(pqGuestKey(by))runAs(by,run);else run()}catch(e){console.error(e)}
    for(const x of Q){const w={};for(const k in resLeft(x)){const n=ptshWay(x,k);if(n>0)w[k]=n}if(Object.keys(w).length)x.cow=w;else delete x.cow;seen[x.id]=x}}
  for(const c of S.contracts||[]){const x=c.pq&&seen[c.pqx],n=x&&x.cow&&x.cow[c.item];if(n){c.n=Math.max(0,c.n-n);resPrice(c)}}
  S.contracts=(S.contracts||[]).filter(c=>!(c.pq&&seen[c.pqx]&&!(c.n>0)));return r}}
{const o=sloNote;sloNote=function(h,P){h=o.apply(this,arguments);for(const x of(P&&P.pq)||[]){if(!x.cow)continue;const s='On its way from another of your bases: '+Object.keys(x.cow).map(k=>`${x.cow[k]} ${ITEMS[k].name}`).join(', ');
  h=h.replace(`data-arg="${x.id}">Cancel</button>`,m=>`${m}<div class="note">${esc(s)}</div>`)}return h}}
