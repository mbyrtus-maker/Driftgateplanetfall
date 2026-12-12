//@src persist/1166_bagsize.js
// ============================================================ Bag sizes: field packs, drone grades and a balance for the least-used drones (Matt, 12 Dec 2026; persistent galaxy only)
// Matt: "Bag size can increase with better bag grades or drone grades. The least used drones will have slightly larger cargo bags
// and the most used will have slightly smaller to help balance."
//  - Your bag: 6 wide, 4 rows, +1 row a Field pack grade (1 to 3), sold by the Outfitter and the back-room dealer (on-foot gear from
//    nothing, paid in cash to the vendor's owner, as every on-foot purchase: the exception of 6 Dec 2026).
//  - Your drone's bag: 4 wide, 2 rows a storage slot of its kind (as before), +1 row for every two upgrade levels bought for it.
//  - Balance: the server counts the drones the galaxy's pilots fly (every 5 minutes); the least used kind gets +1 row, the most used
//    -1 row (never under one row), only when they differ. Every client hears it.
//  - A bag never shrinks under what is in it: the grid keeps the rows its items stand on.
const PBZ={pack:[900,2000,4000],max:3,every:300};let PGUSE={};
function pbzLevels(F,d){const u=(F&&F.dup&&F.dup[d])||{};let n=0;for(const k in u)n+=u[k]|0;return n}
function pbzExtent(P,g){try{const L=(pgOf(P)[g]||[]);return L.reduce((m,e)=>Math.max(m,e.y+e.h),0)}catch(e){return 0}}
pgDims=function(P,g){const F=P&&P.foot;if(g==='me'){const rows=PGD.me[1]+Math.min(PBZ.max,(F&&F.pack)|0);return[PGD.me[0],Math.max(rows,pbzExtent(P,'me'))]}
  const s=pgDrStore(P);if(!s)return[0,0];const d=F.drone,rows=Math.max(1,PGD.drH*s+Math.floor(pbzLevels(F,d)/2)+(PGUSE[d]|0));return[PGD.drW,Math.max(rows,pbzExtent(P,'dr'))]};
function pbzCount(){const c={};for(const k of BRD.drones.order)c[k]=0;for(const pid in S.pilots||{}){const F=S.pilots[pid]&&S.pilots[pid].foot;if(F&&F.drone&&c[F.drone]!=null)c[F.drone]++}
  const v=Object.values(c),mx=Math.max(...v),mn=Math.min(...v),o={};if(mx>mn)for(const k in c)o[k]=c[k]===mn?1:c[k]===mx?-1:0;return{c,o}}
function pbzTell(){try{for(const c of Object.values(MP.cl||{}))if(c&&c.ready)send(c.L,{t:'pguse',o:PGUSE})}catch(e){}}
{TICK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(!NET.cl&&S&&(S.T-(S.pbzT||-1e9))>=PBZ.every){S.pbzT=S.T;const n=pbzCount().o;const ch=JSON.stringify(n)!==JSON.stringify(PGUSE);PGUSE=n;if(ch||Math.random()<.2)pbzTell()}}catch(e){console.error(e)}return r},'1166_bagsize');}
{const o=clientRecv;clientRecv=function(m){if(m&&m.t==='pguse'){PGUSE=m.o||{};return}return o.apply(this,arguments)}}
// the adventure's snapshot carries the bag sizes the server uses
{const o=bdcSnap;bdcSnap=function(H,M){const out=o.apply(this,arguments);try{if(out&&out.wk&&out.wk.pg){const P=S.pilots[M.pid];if(P)out.wk.dm={me:pgDims(P,'me'),dr:pgDims(P,'dr')}}}catch(e){}return out}}
{const o=pgView;pgView=function(){const V=o.apply(this,arguments);try{const H=LR,X=H&&H.mirror&&H.cg&&H.cg.wk;V.dm=X&&X.dm?X.dm:{me:pgDims(S.player,'me'),dr:pgDims(S.player,'dr')}}catch(e){V.dm={me:PGD.me,dr:[V.ds?PGD.drW:0,PGD.drH*V.ds]}}return V}}
// Field packs at the Outfitter and the back-room dealer
{const o=vdStock;vdStock=function(pl,v){const out=o.apply(this,arguments);try{if(v&&(v.kind==='kit'||v.kind==='black')){const F=bdFoot(),l=((F.pack|0)+1);if(l<=PBZ.max){const black=v.kind==='black';out.push({key:'pk:'+l,label:`Field pack ${l} · your bag +1 row (6×${PGD.me[1]+l})`,grp:'Bags',price:Math.round(PBZ.pack[l-1]*(black?VND.black:1)),qty:-1})}}}catch(e){console.error(e)}return out}}
{const o=vdBuy;vdBuy=function(arg){try{const[pk,vi,key]=String(arg).split('|');if(String(key).indexOf('pk:')===0){const pl=vdPlaceK(pk),P=S.player;if(!pl)return'This vendor is not here.';const v=vdVendors(pl).find(x=>x.i===+vi);if(!v)return'This vendor is not here.';
  const it=vdStock(pl,v).find(x=>x.key===key);if(!it)return'Not for sale here.';if(P.credits<it.price)return`You need ${fmt(it.price)} cr.`;
  const paid=transfer('player',vdPayee(pl),it.price);if(paid!==it.price){if(paid>0)transfer(vdPayee(pl),'player',paid);return'The payment did not go through.'}
  const F=bdFoot();F.pack=Math.min(PBZ.max,(F.pack|0)+1);return`✓ ${it.label}: ${fmt(it.price)} cr to ${sideName(vdPayee(pl))}.`}}catch(e){console.error(e);return'The deal fell through.'}return o.apply(this,arguments)}}
try{VD_TABN.Bags='Bags'}catch(e){}
