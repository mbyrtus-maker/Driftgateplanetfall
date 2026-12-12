//@src persist/1151_hgcargo.js
// ============================================================ The Hangar view shows your ship's hold (Matt, 12 Dec 2026; persistent galaxy only)
// Matt: "what hangar doesn't have a place that tells you your current cargo." The Ship > Hangar view (dockTab 'upg') listed ships,
// loadout and parts, but not what the ship you're flying carries. A card at the top now lists the hold (tonnes used of the hold's
// capacity, then each good with its count and tonnes), the personal goods in your bag, and what this station's hangar keeps for you.
function hcRows(o){return Object.keys(o||{}).filter(k=>o[k]>0&&ITEMS[k]).sort((a,b)=>mass(b)*o[b]-mass(a)*o[a]).map(k=>`<span>${gIcon(k,16)} ${esc(ITEMS[k].name)}</span><b>${fmt(o[k])} · ${fmt(Math.round(mass(k)*o[k]*10)/10)} t</b>`).join('')}
function hcHtml(P){const p=W&&W.player,cap=p&&p.st&&p.st.cargo!=null?p.st.cargo:((typeof fitStats==='function'&&fitStats(P).cargo)||0),used=invMass(P.cargo||{});
  let h=`<div class="rcard" id="hcHold" style="margin:0 0 12px"><div class="h3" style="margin:0">Your hold · ${fmt(Math.round(used*10)/10)} / ${fmt(Math.round(cap))} t</div>`;
  const rows=hcRows(P.cargo);h+=rows?`<div class="kv">${rows}</div>`:`<div class="note" style="margin:4px 0 0">The hold is empty.</div>`;
  try{const g=P.pg,n=g?((g.me||[]).length+(g.dr||[]).length):0;if(n)h+=`<div class="note" style="margin:6px 0 0">Bag: ${n} personal item${n===1?'':'s'} (no weight; sell them to a Curio broker or a black-market dealer).</div>`}catch(e){}
  try{const c=dockCtx();if(c&&c.storage){const m=invMass(c.storage);h+=`<div class="note" style="margin:6px 0 0">${esc(c.storageName==='Vault'?'Hangar':c.storageName||'Hangar')} here: ${fmt(Math.round(m*10)/10)} t${m>0?` (${Object.keys(c.storage).filter(k=>c.storage[k]>0&&ITEMS[k]).slice(0,6).map(k=>`${fmt(c.storage[k])} ${esc(ITEMS[k].name)}`).join(', ')}${Object.keys(c.storage).filter(k=>c.storage[k]>0).length>6?', …':''})`:''}.</div>`}}catch(e){}
  return h+`</div>`}
{RDOCK_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(typeof dockTab!=='undefined'&&dockTab==='upg'&&S&&S.player&&S.player.docked){const b=$('dBody');if(b&&!document.getElementById('hcHold'))b.insertAdjacentHTML('afterbegin',hcHtml(S.player))}}catch(e){console.error(e)}return r},'1151_hgcargo');}
