//@src persist/1610_kit6.js
// ==== The on-foot loadout: six choices (Matt, 14 Dec 2026: "The loadout screen is confusing. Should be weapon type, armor type,
// drone type, grenades types, medpacks. And 2nd grenade types. That's it."; persistent test copy only)
// The Loadout (the dock's Pilot -> Loadout, the quarters locker and the Gear up screen before a fight on foot) shows six rows and
// nothing else: Weapon, Armour, Drone, Grenades, Second grenades and Medpacks. What used to fill the rest of it is now automatic:
//  - The two utility slots are gone from the screen. Every tool you own (personal shield, plasma torch, hacking kit, key ring,
//    disguise, silencer, card cloner) is always carried, and so are breaching charges and deployable turrets while you have any in
//    stock. One line under the six rows says what that is.
//  - The drone's storage slots fill themselves: a medkit, a grenade, then a spare cell (from stock, as before).
//  - Grenades: a stack of the first type, and (unless "None") a stack of a second type. On foot L swaps which one V throws; the
//    HUD shows the other beside it. The server's snapshot carries both counts, so a guest's swap and throw stay true.
//  - Medpacks: how many to carry (none, 1 or 2, the old slot's 2), from stock on a real run.
// The picks live on the pilot (P.foot.g1, g2, medN), so the galaxy server has them; the first type still goes with the way in
// (gsel), as before.
const K6={swapKey:'KeyL',dst:['medkit','grenade','cell']};
function k6Valid(g){return BRD.gren.order.includes(g)}
function k6Name(g){const n=BRD.gren.names[g]||String(g);return n[0]+n.slice(1).toLowerCase()}
// the full kit a pick means: grenades, medkits if any, every tool owned, charges and turrets in stock
function k6Util(F){const U=BRD.util,st=F.stock||{},out=['grenade'];if((F.medN|0)>0)out.push('medkit');
  for(const k of U.order){if(k==='grenade'||k==='medkit')continue;if(BD_CONS[k]){if((st[BD_CONS[k]]|0)>0)out.push(k)}else if(F.own&&F.own.u&&F.own.u[k])out.push(k)}return out}
// the first grenade type: the pilot's pick (the old browser-kept pick seeds it)
const K6_GP0=bdGrenPick;
{const o=bdGrenPick;bdGrenPick=function(set){try{const F=S&&S.player&&S.player.foot;
      if(set){if(F&&k6Valid(set)){if(F.g2===set)F.g2=k6Valid(F.g1)&&F.g1!==set?F.g1:'none';F.g1=set}}
      else if(F&&k6Valid(F.g1))return F.g1}catch(e){}return o.apply(this,arguments)};bdGrenPick.k6o=o}
{const o=bdFoot;bdFoot=function(){const F=o.apply(this,arguments);try{
      if(!k6Valid(F.g1))F.g1=K6_GP0();if(F.g2!=='none'&&(!k6Valid(F.g2)||F.g2===F.g1))F.g2='none';
      const mx=BRD.util.medkit.n;F.medN=F.medN==null?mx:clamp(F.medN|0,0,mx);
      F.util=k6Util(F);
      if(Array.isArray(F.dst))for(let i=0;i<F.dst.length;i++)F.dst[i]=K6.dst[i%K6.dst.length]}catch(e){console.error(e)}return F}}
// the kit a run starts with: medpacks as picked, both grenade stacks
{const o=bdKit;bdKit=function(B,util,armor){const r=o.apply(this,arguments);try{const F=S.player&&S.player.foot;if(F&&F.own&&!(typeof PLT==="object"&&PLT&&PLT.on&&typeof PTLO==='object'&&PTLO.on)){
      if(bdHas(B,'medkit'))B.med=clamp(F.medN|0,0,BRD.util.medkit.n);
      if(bdHas(B,'grenade')&&k6Valid(F.g2)&&F.g2!==B.gsel&&B.gren[F.g2]===undefined)B.gren[F.g2]=BRD.gren.stack}}catch(e){console.error(e)}return r}}
// supplies out of stock on a real run, both grenade types (the drone's grenade is of the first type)
bdDraw=function(B,F){const st=F.stock,left=Object.assign({},st),take=(k,n)=>{const m=Math.min(n,left[k]|0);left[k]=(left[k]|0)-m;return m};
  B.med=take('medkit',B.med);for(const g of Object.keys(B.gren||{}))B.gren[g]=take(g,B.gren[g]|0);B.charges=take('breach',B.charges);B.turrets=take('turret',B.turrets);
  const g=B.gsel;B.dstG=g;if(B.dst)B.dst=B.dst.map(x=>x==='medkit'?(take('medkit',1)?x:null):x==='grenade'?(take(g,1)?x:null):x);B.kit0=bdKitNow(B)};
bdKitNow=function(B){const o={medkit:(B.med|0)+((B.dst||[]).filter(x=>x==='medkit').length),breach:B.charges|0,turret:B.turrets|0};
  for(const g of Object.keys(B.gren||{}))o[g]=(o[g]|0)+(B.gren[g]|0);const dg=(B.dst||[]).filter(x=>x==='grenade').length;if(dg){const g=B.dstG||B.gsel;o[g]=(o[g]|0)+dg}return o};
// X on foot: swap which grenade V throws
function k6Swap(H){const B=H&&H.bd;if(!B||B.down||B.cook>=0)return false;const ks=Object.keys(B.gren||{}).filter(k6Valid);if(ks.length<2){bdSay(B,'You carry one grenade type');return true}
  const i=ks.indexOf(B.gsel),n=ks[(i+1)%ks.length];B.gsel=n;try{bdSnd('order')}catch(e){}bdSay(B,`Grenades: ${k6Name(n)} (${B.gren[n]|0})`);return true}
// (the walk's own key handler takes every key on foot, so the swap goes in through the site's onKey, as the run's keys do)
for(const ST of[BD_WRK,BD_SHIP]){const d=ST.def,o=d.onKey;if(typeof o!=='function')continue;d.onKey=function(H,c){try{if(c===K6.swapKey&&H&&H.bd&&!H.panel){k6Swap(H);return}}catch(e){lrErr(e)}return o.apply(this,arguments)}}
// the HUD: the other type beside the one in hand
for(const ST of[BD_WRK,BD_SHIP]){const d=ST.def,o=d.bdHud;d.bdHud=function(H,c,SF){const r=o.apply(this,arguments);try{const B=H.bd;if(B&&!B.hide&&!H.panel&&bdHas(B,'grenade')){
      const ks=Object.keys(B.gren||{}).filter(k=>k6Valid(k)&&k!==B.gsel);if(ks.length){const k=ks[0],n=B.gren[k]|0,x=470,y=VH-54;c.save();c.textAlign='left';c.fillStyle=n>0?'rgba(207,214,228,.85)':'rgba(207,214,228,.35)';
        c.font=`600 10px ${SF}`;c.fillText(BRD.gren.names[k],x,y-9);c.font=`700 12px ${SF}`;c.fillText('× '+n,x,y+5);c.fillStyle='rgba(207,214,228,.7)';c.font=`600 10px ${SF}`;c.fillText('L: swap',x,VH-31);c.restore()}}}catch(e){}return r}}
// a guest's copy: every grenade count from the server, not only the type the server last saw thrown
{const o=bdcSnap;bdcSnap=function(H,M){const out=o.apply(this,arguments);try{if(out&&M&&M.B&&M.B.gren)out.gm=Object.assign({},M.B.gren)}catch(e){}return out}}
{const o=bdcApply;bdcApply=function(H,m){const r=o.apply(this,arguments);try{const B=H&&H.bd;if(B&&m&&m.gm)for(const k in m.gm){if(!k6Valid(k))continue;if(B.cook>=0&&k===B.gsel)continue;B.gren[k]=m.gm[k]|0}}catch(e){lrErr(e)}return r}}
// the picks (the original sends every pick to the server, 700_bdcoop.js, and ignores ones it does not know)
{const o=bdLockerAct;bdLockerAct=function(arg){const[a,k]=String(arg).split(':');try{const F=bdFoot();
      if(a==='g2'){if(k==='none')F.g2='none';else if(k6Valid(k)&&k!==F.g1)F.g2=k;else return}
      else if(a==='m')F.medN=clamp(parseInt(k,10)|0,0,BRD.util.medkit.n)}catch(e){console.error(e)}
  const r=o.apply(this,arguments);try{bdFoot()}catch(e){}return r}}
// the screen: six rows
bdLockerHtml=function(H){const F=bdFoot(),st=F.stock||{},Dk=BRD.drones,
    B=(arg,txt,on,ttl)=>`<button class="btn sm${on?' pri':''}" type="button" data-lr="lo" data-arg="${arg}"${ttl?` title="${esc(ttl)}"`:''}>${esc(txt)}</button>`,
    R=(lab,h)=>`<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 9px"><span class="lab" style="min-width:120px;text-align:left">${lab}</span>${h}</div>`;
  let h=`<div class="c-title" style="font-size:19px">Loadout locker</div><div class="c-sub" style="margin:4px 0 12px">What you take on foot. Only what you own: vendors on stations and in colonies sell the rest.</div>`;
  h+=R('Weapon',BRD.wpnOrder.filter(k=>F.own.w[k]).map(k=>{const W0=bdW({wpn:k,upg:F.upg[k]||{},util:F.util});return B('w:'+k,BRD.wpn[k].name,F.wpn===k,`${Math.round(W0.dmg*W0.pellets)} damage · ${W0.rof.toFixed(1)} shots a second · ${W0.cells} spare cells${W0.sword?' · sword: takedowns and finishers':''}`)}).join('')||'<span class="note">none</span>');
  h+=R('Armour',Object.keys(BRD.armorT).filter(k=>F.own.a[k]).map(k=>{const T=BRD.armorT[k],c=Math.round((F.ac[k]==null?1:F.ac[k])*100);return B('a:'+k,T.name.replace(' armour','')+(c<100?` (${c}%)`:''),F.armor===k,`${T.armor} points · takes ${Math.round(T.abs*100)}% of a hit · ${T.spd===1?'normal pace':T.spd>1?'+'+Math.round((T.spd-1)*100)+'% pace':'−'+Math.round((1-T.spd)*100)+'% pace'}${c<100?' · a gunsmith repairs it':''}`)}).join('')||'<span class="note">none</span>');
  h+=R('Drone',Dk.order.filter(k=>F.own.d[k]).map(k=>B('d:'+k,Dk[k].name+' · '+Dk[k].kind.replace(' drone',''),F.drone===k,Dk[k].sub)).join('')+B('d:none','None',F.drone==='none'));
  h+=R('Grenades',BRD.gren.order.map(k=>B('g:'+k,`${k6Name(k)} (${st[k]|0})`,F.g1===k,`a stack of up to ${BRD.gren.stack}`)).join(''));
  h+=R('Second grenades',BRD.gren.order.filter(k=>k!==F.g1).map(k=>B('g2:'+k,`${k6Name(k)} (${st[k]|0})`,F.g2===k,`a second stack of up to ${BRD.gren.stack}; L swaps on foot`)).join('')+B('g2:none','None',F.g2==='none'));
  {const mx=BRD.util.medkit.n;let b=B('m:0','None',(F.medN|0)===0);for(let i=1;i<=mx;i++)b+=B('m:'+i,String(i),(F.medN|0)===i);h+=R('Medpacks',b+`<span class="note" style="margin:0 0 0 6px">${st.medkit|0} in stock</span>`)}
  const U=BRD.util,also=F.util.filter(k=>k!=='grenade'&&k!=='medkit').map(k=>U[k].name+(BD_CONS[k]?` (${st[BD_CONS[k]]|0})`:''));
  return h+`<div class="note" style="margin:6px 0 0;text-align:left">Always carried: a seam cutter (T)${also.length?', '+esc(also.join(', ')):''}. Grenades and medpacks come out of your stock on a real run.</div><div class="act" style="justify-content:center;margin-top:10px"><button class="btn" type="button" data-lr="x">Close <kbd>F</kbd></button></div>`};
// the dock's Loadout tab: no "What you own" list under it
{const o=bdLoadoutHtml;bdLoadoutHtml=function(){let h=o.apply(this,arguments);try{h=h.replace(/<div class="h3" style="margin-top:14px">What you own<\/div><div class="note"[^>]*>[\s\S]*?<\/div>/,'')}catch(e){}return h}}
// the Gear up screen's second look
lpkWarn=function(){const F=bdFoot(),st=F.stock||{},W0=[];try{
    if(!(F.medN|0))W0.push('no medpacks');else if(!(st.medkit|0))W0.push('no medpacks in stock');
    if(!((st[F.g1]|0)+(k6Valid(F.g2)?st[F.g2]|0:0)))W0.push('no grenades of your types in stock');
    const c=F.ac&&F.ac[F.armor];if(c!=null&&c<.6)W0.push(`armour at ${Math.round(c*100)}%`);
    if(F.drone==='none'&&BRD.drones.order.some(k=>F.own.d[k]))W0.push('no drone (you own one)')}catch(e){}return W0};
