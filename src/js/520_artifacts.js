// ============================================================ Planetfall: precursor artifacts (user, 27 Nov 2026)
// "Make a new product other than salvage that is worth the 4k to 8k range. Relics will fall into that product category as
// well for value reasons, not slots."
// Artifacts are small finds from the gate builders' sites: no material in them, so the ledger of raws never sees them, and
// their worth is what a buyer pays out of its treasury (credits move, nothing is made). Every station market and freeport
// buys them; the price falls 6% for each one that market already holds (to 60%), and a market that holds one sells it on at
// a quarter more. Relic parts are sold at artifact prices too (7,000 to 8,000 cr), while still fitting their slot.
// Every ruin or wreck holds at least one: Small 1 (lesser), Large and ancient wrecks 1-2, the Vault 3 of the finest.
const ART={idol:{n:'Gate-builder idol',v:4000,t:3},glyph:{n:'Glyph tablet',v:4600,t:4},lens:{n:'Star-lens',v:5400,t:2},seed:{n:'Seed crystal',v:6200,t:2},
  chart:{n:'Gate-chart shard',v:7000,t:1},orb:{n:'Resonant orb',v:8000,t:5}};
const ART_REL={rshrike:7400,raegis:7800,rheart:7600,rwake:7200,rskin:7000,rfold:7000},ART_DROP=.06,ART_MIN=.6,ART_RESELL=1.25;
const ART_TIER={S:['idol','glyph','lens'],L:['glyph','lens','seed','chart'],A:['lens','seed','chart','orb'],V:['chart','orb','seed']};
for(const k in ART){ITEMS['a_'+k]={name:ART[k].n,recipe:{},col:'#e8c878',art:1};ITEM_ORDER.push('a_'+k)}
function artVal(k){if(!k)return 0;if(k.startsWith('a_')&&ART[k.slice(2)])return ART[k.slice(2)].v;if(k.startsWith('v_')&&ART_REL[k.slice(2)])return ART_REL[k.slice(2)];return 0}
function artMass(k){return k.startsWith('a_')&&ART[k.slice(2)]?ART[k.slice(2)].t:0}
{const o=mass;mass=function(id){const m=artMass(String(id));return m||o.apply(this,arguments)}}
{const o=baseValue;baseValue=function(id){const v=artVal(String(id));return v||o.apply(this,arguments)}}
function artPrice(c,k){const v=artVal(k),held=(c&&c.market&&c.market[k])||0;return Math.round(v*Math.max(ART_MIN,1-ART_DROP*held))}
{const o=mSell;mSell=function(c,id){if(artVal(id))return Math.floor(artPrice(c,id)*(1-mFee(S.player.cls)));return o.apply(this,arguments)}}
{const o=mBuy;mBuy=function(c,id){if(artVal(id))return Math.ceil(artPrice(c,id)*ART_RESELL*(1+mFee(S.player.cls)));return o.apply(this,arguments)}}
// relics show in the hold's sell list (other variants don't); blueprints and logs are not for sale
{const o=holdSellable;holdSellable=function(c,P){const L=o.apply(this,arguments).filter(k=>!/^(bp_|bpv_)/.test(k)&&k!=='alog');if(c&&c.market)for(const k of Object.keys(P.cargo))if((P.cargo[k]||0)>0&&k.startsWith('v_')&&ART_REL[k.slice(2)]&&!L.includes(k))L.push(k);return L}}
// the sites' artifacts: rolled with the site; old saves get theirs on load (no material, so the ledger is untouched)
function artRoll(sz,r){const L={},pool=ART_TIER[sz];if(!pool)return L;const n=sz==='S'?1:sz==='V'?3:1+(r()<.5?1:0);for(let i=0;i<n;i++){const k='a_'+pool[(r()*pool.length)|0];L[k]=(L[k]||0)+1}return L}
function artSeed(){const r=prRng(prHash('art'+(S.ruN||0)));for(const s of S.ruins||[]){if(s.art||s.spent||s.sz==='C')continue;s.art=1;Object.assign(s.loot,artRoll(s.sz,r))}}
{const o=ruSeed;ruSeed=function(){const r=o.apply(this,arguments);try{artSeed()}catch(e){console.error(e)}return r}}
{const o=migrate;migrate=function(st){const r=o.apply(this,arguments);try{if(S&&S.ruV)artSeed()}catch(e){console.error(e)}return r}}
