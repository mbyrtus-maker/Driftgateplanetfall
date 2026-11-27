// ============================================================ Planetfall: world roles (More planet features doc, 26 Nov 2026)
// At City a colony's owner picks one role from its world's list; a Metropolis may add a second from the same list. The bonus
// doubles at Metropolis. A role can be changed once, at the cost of 30 minutes without the role's output.
//   Farm (jungle, ocean): Food output x2 (x3); the owner's colonies in the same and next systems eat 25% (50%) less Food
//   Forge (rock, ice): hulls at the owner's stations within 2 jumps cost 10% (20%) less
//   Lab (ice, jungle): R&D at the owner's makers, and at makers based within 2 jumps, runs 15% (30%) faster
//   Trade (rock, ocean): tax x1.5 (x2); at Metropolis its market takes stolen goods (see the Unbound in Planetfall)
//   Refinery (gas giants): turns its gas into Fuel Cells and Plasma Cells; Catalyst too at Metropolis
// The AI powers pick by need: Farm when short of Food, Forge when it can, then the rest.
const ROLE={farm:{n:'Farm world',k:[2,3],w:['jungle','ocean']},forge:{n:'Forge world',k:[.1,.2],w:['rock','ice']},lab:{n:'Lab world',k:[.15,.3],w:['ice','jungle']},
  trade:{n:'Trade world',k:[1.5,2],w:['rock','ocean']},refinery:{n:'Refinery',k:[1,2],w:['gas']},off:1800,near:2,foodCut:[.25,.5]};
const ROLE_IDS=Object.keys(ROLE).filter(k=>ROLE[k].n);
function roleOK(c){const ty=PLANETS[c.sid].type;return ROLE_IDS.filter(r=>ROLE[r].w.includes(ty))}
function roleLv(c){return c.stage>=3?1:0}
function roleHas(c,r){return c.stage>=2&&(c.role===r||(c.stage>=3&&c.role2===r))&&!((c.roleOff||0)>S.T)}
function roleK(c,r){return roleHas(c,r)?ROLE[r].k[roleLv(c)]:0}
function roleNames(c){return[c.role,c.stage>=3?c.role2:null].filter(Boolean).map(r=>ROLE[r].n)}
function roleNear(sid,c){return(HOP[c.sid]||{})[sid]!=null&&HOP[c.sid][sid]<=ROLE.near}
// the strongest bonus of a role that reaches this system for this owner
function roleBest(r,side,sid){let b=0;for(const c of S.cols||[]){if(c.owner!==side||!roleHas(c,r))continue;if(roleNear(sid,c))b=Math.max(b,roleK(c,r))}return b}
function roleSet(c,r,slot){if(!roleOK(c).includes(r))return'That world can\'t take that role.';
  if(slot===2){if(c.stage<3)return'A second role comes at Metropolis.';if(r===c.role)return'Pick a different role.';c.role2=r;return`✓ ${c.name} adds a second role: ${ROLE[r].n}.`}
  if(c.stage<2)return'A role comes at City.';if(c.role){if(c.role===r)return'';if(c.roleCh)return'The role has already been changed once.';c.roleCh=1;c.roleOff=S.T+ROLE.off;c.role=r;if(c.role2===r)c.role2=null;return`✓ ${c.name} retools as a ${ROLE[r].n}: 30 minutes without its role's output.`}
  c.role=r;return`✓ ${c.name} is now a ${ROLE[r].n}.`}
// ---- the bonuses
// farm: more food (from the biomass, as farming does) and less food eaten nearby
{const o=coRate;coRate=function(c,k){const v=o.apply(this,arguments);try{if(k==='food'&&c){let cut=0;for(const F of S.cols||[]){if(F.owner!==c.owner||!roleHas(F,'farm'))continue;if(F===c||roleNear(c.sid,F)&&(HOP[F.sid][c.sid]||0)<=1)cut=Math.max(cut,ROLE.foodCut[roleLv(F)])}return v*(1-cut)}}catch(e){}return v}}
{const o=coTick;coTick=function(c){const r=o.apply(this,arguments);try{const h=coH(),st=c.store;
  if(roleHas(c,'farm')){const B=S.bio&&S.bio[c.sid],x=roleK(c,'farm')-1;if(B&&x>0){c.acc.farmX=(c.acc.farmX||0)+CO.farm*Math.min(c.pop,40)*h*x*Math.max(0,1-(c.unrest||0)*.5);while(c.acc.farmX>=1&&B.amt>=3){B.amt-=3;inv.add(st,'food',1);c.acc.farmX-=1}if(c.acc.farmX>=1)c.acc.farmX=1}}
  if(roleHas(c,'trade')&&(c.unrest||0)<.75){const x=roleK(c,'trade')-1;c.taxX=(c.taxX||0)+CO.tax*c.pop*h*x;const n=Math.floor(c.taxX);if(n>0){const T=S.econ.treasury,pay=Math.min(n,T.neutral||0);if(pay>0&&c.owner!=='neutral'){T.neutral-=pay;if(c.owner==='player')S.player.credits+=pay;else T[c.owner]=(T[c.owner]||0)+pay;c.paid=(c.paid||0)+pay}c.taxX-=n}}
  if(roleHas(c,'refinery')){const n=roleLv(c)+1;craftAbstract(st,'fcell',n,60);craftAbstract(st,'pcell',n,40);if(c.stage>=3)craftAbstract(st,'catal',1,20)}
  // the AI picks
  if(FAC_IDS.includes(c.owner)&&c.stage>=2){const L=roleOK(c);if(L.length){const stk=S.econ.stock[c.owner]||{},pickR=()=>L.includes('farm')&&(stk.food||0)<120?'farm':L.includes('forge')?'forge':L[0];
    if(!c.role)roleSet(c,pickR(),1);if(c.stage>=3&&!c.role2){const r2=L.find(x=>x!==c.role);if(r2)roleSet(c,r2,2)}}}}catch(e){console.error(e)}return r}}
// forge: hull prices at the owner's stations near a Forge world
{const o=hullPrice;hullPrice=function(k){const v=o.apply(this,arguments);try{const P=S&&S.player;if(v>0&&P&&P.docked==='station'){const R=S.stations[P.sector];if(R&&R.owner){const side=R.owner==='player'?'player':R.owner,cut=roleBest('forge',side,P.sector);if(cut>0)return Math.round(v*(1-cut))}}}catch(e){}return v}}
// lab: R&D runs faster at the owner's makers and at makers based nearby
{const o=strategicTick;strategicTick=function(){const r=o.apply(this,arguments);try{if(NET.cl||!S||!S.corp)return r;const labs=(S.cols||[]).filter(c=>roleHas(c,'lab'));if(!labs.length)return r;
  for(const m in MAKERS){const ce=ceOf(m);if(!ce||ce.dead||!ce.rd)continue;const home=MAKERS[m].home,hs=mkHomeSid(m);let k=0;for(const c of labs)if(c.owner===home||roleNear(hs,c))k=Math.max(k,roleK(c,'lab'));if(k>0)ce.rd.until-=10*k}}catch(e){console.error(e)}return r}}
// ---- choosing, on the colony card (your own colonies)
{const o=coHtml;coHtml=function(c,P){let h=o.apply(this,arguments);try{const L=roleOK(c),nm=roleNames(c);let t='';
  if(nm.length)t+=`<div class="note" style="margin:4px 0">Role: <b class="amber">${nm.map(esc).join(' + ')}</b>${(c.roleOff||0)>S.T?` (retooling, ${fmtT(c.roleOff-S.T)})`:''}.</div>`;
  if(P&&c.owner==='player'&&L.length){const btn=(r,slot)=>`<button class="btn sm" type="button" data-act="corole" data-arg="${slot}:${r}" title="${esc(ROLE[r].n)}">${esc(ROLE[r].n)}</button>`;
    if(c.stage>=2&&!c.role)t+=`<div class="act" style="margin:4px 0">Pick a role: ${L.map(r=>btn(r,1)).join(' ')}</div>`;
    else if(c.role&&!c.roleCh&&L.length>1)t+=`<div class="act" style="margin:4px 0">Change role once (30 minutes without output): ${L.filter(r=>r!==c.role).map(r=>btn(r,1)).join(' ')}</div>`;
    if(c.stage>=3&&c.role&&!c.role2){const L2=L.filter(r=>r!==c.role);if(L2.length)t+=`<div class="act" style="margin:4px 0">Second role: ${L2.map(r=>btn(r,2)).join(' ')}</div>`}
    if(c.stage<2)t+=`<div class="note" style="margin:4px 0">At City it can take a role: ${L.map(r=>esc(ROLE[r].n)).join(' or ')}.</div>`}
  if(t)h=h.replace(/(<\/div>\s*)$/,t+'$1')}catch(e){console.error(e)}return h}}
{const o=dockAction;dockAction=function(act,arg){if(act==='corole'){const P=S.player,c=coById(P.colId);if(c&&c.owner==='player'){const[s,r]=String(arg).split(':');dockErr=roleSet(c,r,+s)}return}return o.apply(this,arguments)}}
// ---- on the map side panel and the colony's label
{const o=renderMapSide;renderMapSide=function(){const r=o.apply(this,arguments);try{const c=PLANETS[mapSel]&&coOf(mapSel),el=$('mapSide');if(c&&el){const nm=roleNames(c);if(nm.length){const n=[...el.querySelectorAll('.note')].find(x=>/^Colony:/.test(x.textContent));if(n)n.textContent+=' · '+nm.join(' + ')}}}catch(e){}return r}}
