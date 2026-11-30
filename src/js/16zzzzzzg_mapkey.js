//@src 16zzzzzzg_mapkey.js
// ============================================================ the galaxy map's key, complete (29 Nov 2026)
// The user: "Any symbols or indicators on the map should be part of the key at the very least." KEY (bottom right of the map)
// opens a panel listing every mark the map draws, each with its own little picture in the colours the map uses: systems,
// gates and routes, stations and outposts, capital ships, beacons, events, the Brood's marks and the campaign plans.
function mkSvg(inner){return`<svg viewBox="-12 -12 24 24" width="22" height="22" aria-hidden="true">${inner}</svg>`}
function mapKeyRows(){const P=PLAYER_COL,bc=FACTIONS.brood.col,nc=NEUTRAL.col,red='#ff5d4f',amb='#f0b24a',grn='#7ad9a7',grey='#5a647c',ink='#0c1222';
  const hex=(c,f)=>`<polygon points="${[0,1,2,3,4,5].map(i=>{const a=i/6*Math.PI*2+Math.PI/6;return`${(Math.cos(a)*9).toFixed(1)},${(Math.sin(a)*9).toFixed(1)}`}).join(' ')}" fill="${f||ink}" stroke="${c}" stroke-width="2"/>`;
  const ring=(c,r,w,d)=>`<circle r="${r}" fill="none" stroke="${c}" stroke-width="${w||2}"${d?` stroke-dasharray="${d}"`:''}/>`,dot=(c,r,x,y)=>`<circle cx="${x||0}" cy="${y||0}" r="${r}" fill="${c}"/>`,txt=(t,c,sz)=>`<text x="0" y="${(sz||9)*.36}" text-anchor="middle" font-size="${sz||9}" font-weight="800" fill="${c}" font-family="Saira Semi Condensed,sans-serif">${t}</text>`;
  const X=(c,k)=>`<path d="M${-k} ${-k}L${k} ${k}M${k} ${-k}L${-k} ${k}" stroke="${c}" stroke-width="2.2"/>`,line=(c,w,d)=>`<line x1="-11" y1="0" x2="11" y2="0" stroke="${c}" stroke-width="${w}"${d?` stroke-dasharray="${d}"`:''}/>`;
  const chev=c=>`<path d="M0 -7L7 6L0 2L-7 6Z" fill="${c}" stroke="#ece4cf" stroke-width="1.2"/>`,dia=(c,f,k)=>`<path d="M0 ${-k}L${k*.75} 0L0 ${k}L${-k*.75} 0Z" fill="${f}" stroke="${c}" stroke-width="1.5"/>`;
  return[
   ['Systems',[
    [ring(grey,9)+dot(FACTIONS.halcyon.col,4),'Core system: a power\'s home, its main station (the filled centre)'],
    [ring(grey,9),'Frontier system or quiet space (round; quiet space is smaller)'],
    [hex(grey),'Open space (hexagon)'],[hex(grey)+txt('Au','#6ff2cf',8),'Deep space: Aurorite can be mined here'],
    [ring(bc,9)+[0,1,2,3,4,5,6].map(i=>dot(hexA(bc,.7),2,Math.cos(i/7*6.283)*6,Math.sin(i/7*6.283)*6)).join(''),'Brood hive system'],
    [ring(grey,9)+dot(nc,4),'Freeport (Freeport Compact station)'],
    [ring(FACTIONS.varkesh.col,9),'Outline colour: who holds the system (see the colours below); thicker when selected'],
    [ring(grey,9)+dot('rgb(200,150,110)',3.5,6,-6),'A planet in the system (its colour)'],[ring(grey,9)+dot('rgb(220,190,140)',3.5,6,-6)+'<ellipse cx="6" cy="-6" rx="7" ry="2" fill="none" stroke="rgba(236,228,207,.7)" transform="rotate(-17 6 -6)"/>','A gas giant (ringed)'],
    [ring(grey,9)+'<circle r="10" fill="rgba(7,11,22,.55)"/>','Dimmed: no sensor coverage (old intel only)'],[ring(grey,7)+ring('rgba(122,217,167,.6)',11,1,'2 3'),'Dashed green ring: your sensors cover it'],
    [ring(grey,6)+ring(P,10,2),'Pulsing ring in your colour: you are here'],
    [`<clipPath id="mkc"><circle r="9"/></clipPath><g clip-path="url(#mkc)">${[-16,-10,-4,2,8,14].map(k=>`<line x1="${k-9}" y1="9" x2="${k+9}" y2="-9" stroke="${hexA(bc,.5)}" stroke-width="1.2"/>`).join('')}</g>`+ring(bc,9),'Hatched: Brood-held, or the Bloom was just burned out (a short truce)']]],
   ['Gates and courses',[
    [line(grey,2),'Jump gate'],[line(amb,5),'Your plotted route'],[line(red,2,'4 4'),'Gate down (collapsed, reopens soon)'],[line(bc,2,'4 4'),'Gate sealed by Brood overgrowth'],
    [line('rgba(240,178,74,.85)',2),'Your capital ship\'s course'],[line(hexA(FACTIONS.ostrova.col,.6),1.2,'3 5'),'An allied capital ship\'s course (its colour)']]],
   ['Stations and outposts',[
    [ring(grey,8)+`<rect x="3" y="-11" width="8" height="8" fill="${FACTIONS.varkesh.col}" stroke="#070b16"/>`,'Depot built here (owner\'s colour)'],
    [ring(grey,8)+`<rect x="3" y="-11" width="8" height="8" fill="${FACTIONS.halcyon.col}"/><rect x="0" y="-14" width="14" height="14" fill="none" stroke="${amb}" stroke-width="2"/>`,'Depot on a border (amber frame)'],
    [ring(grey,8)+`<rect x="3" y="-11" width="8" height="8" fill="${FACTIONS.halcyon.col}"/><rect x="0" y="-14" width="14" height="14" fill="none" stroke="${red}" stroke-width="2"/>`,'Depot on the front: enemies next door, or it is damaged or raided (red frame)'],
    [ring(grey,8)+X(red,6),'Red X: a power\'s frontier station has been lost (nothing stands here now)'],
    [txt('F',FACTIONS.varkesh.col,13),'Forge outpost (holder\'s colour)'],[txt('Y',FACTIONS.ostrova.col,13),'Salvage Yard outpost'],[txt('F',P,13)+ring(P,10,1.5),'Ring in your colour: the outpost is yours'],
    [txt('YARD','#ece4cf',7),'A capital shipyard'],[txt('▣','#f0b24a',11),'▣ VAULT: your vault here (bright: open; grey: locked)'],[txt('◇','#7ad9a7',11),'◇ SCOUT: friendly scouts in the system (one mark each)']]],
   ['Capital ships',[
    [chev(P),'Your capital ship (chevron, under the system)'],[chev(FACTIONS.halcyon.col),'An allied capital ship (its side\'s colour); ×n: more than three'],
    [chev(P)+ring('rgba(255,93,79,.8)',10,2),'Pulsing red ring: in battle, besieging or under attack'],
    [dia('#070b16',FACTIONS.varkesh.col,6),'An enemy capital ship you know of (diamond)'],[dia('#070b16',FACTIONS.varkesh.col,6)+ring('rgba(255,207,90,.8)',10,1.4),'Yellow ring: you have a limpet on it (tracked)']]],
   ['Beacons',[
    [dia('#070b16',FACTIONS.halcyon.col,8),'Beacon held by a side (its colour)'],[dia(grey,ink,8),'Unclaimed beacon (hollow)'],[dia(P,FACTIONS.halcyon.col,8),'Your beacon (outlined in your colour)'],
    [dia('#070b16',FACTIONS.halcyon.col,7)+`<path d="M0 -10A10 10 0 0 1 10 0" fill="none" stroke="${FACTIONS.halcyon.col}" stroke-width="1.6"/>`,'Arc round it: locked, the time left before it can be flipped'],[dia(hexA(FACTIONS.halcyon.col,.5),hexA(FACTIONS.halcyon.col,.35),7),'Fading: the hold is lapsing']]],
   ['Events and marks',[
    [X('#ffb066',6),'Orange X with a timer: wrecks to salvage, until they drift off'],
    [txt('STORM',amb,7),'STORM: an ion storm in the system'],[txt('COMET','#c99cff',7),'COMET: a comet to mine (and log for the Compact)'],[txt('SALVAGE',amb,7),'SALVAGE: a derelict'],
    [txt('BUILD',FACTIONS.halcyon.col,7),'BUILD n%: a power is building here'],
    [ring(grey,6)+ring('rgba(122,217,167,.8)',11,2,'6 5'),'ASSIST · STRIKE / BATTLE / HOLDING: your power attacking here (dashed green ring)'],
    [ring(grey,6)+ring(red,11,2),'DEFEND: your side is under attack here (pulsing red ring)'],[txt('STRIKE',FACTIONS.varkesh.col,7),'Another side\'s strike you know of (its colour)'],
    [ring(bc,6)+ring(bc,11,2,'4 4'),'Pulsing dashed ring, SEEDER: the Brood is planting a seeder'],[txt('ROOTING',bc,7),'ROOTING: a young Brood depot taking root'],[txt('◆ FEED','#7ad9a7',7),'◆ FEED n t: Brood feed (ore) drifting in the system'],
    [txt('☠','#d8cd98',11),'☠ MARKS: Unbound marks to hunt here (Unbound play)'],[txt('▲',FACTIONS.halcyon.col,10),'▲ Name: another pilot (multiplayer), (docked) if docked']]],
   ['Campaign plans',[
    [ring(FACTIONS.halcyon.col,10,2.5,'2 6'),'Dotted ring, NEXT · …: your power\'s next move (LOAD, DELIVER, MINE FOR, BUILD, TAKE)'],[ring(hexA(FACTIONS.varkesh.col,.6),10,1.5,'2 6'),'Another power\'s plan you know of (its name)'],[line(hexA(FACTIONS.halcyon.col,.6),1.5,'5 5'),'A planned haul route']]],
   ['Colours',[['You',P],...FAC_IDS.map(f=>[FACTIONS[f].short,FACTIONS[f].col]),['Freeport Compact',nc],['Unbound','#d8cd98'],['Brood',bc]].map(([n,c])=>[`<rect x="-6" y="-6" width="12" height="12" fill="${c}"/>`,n])]]}
function mapKeyHtml(){return`<div class="mk-h"><b>Map key</b><button class="btn sm" type="button" data-mk="close">Close</button></div>`+mapKeyRows().map(([g,L])=>`<div class="mk-g">${g}</div>`+L.map(([ic,t])=>`<div class="mk-r">${mkSvg(ic)}<span>${esc(t)}</span></div>`).join('')).join('')}
function mapKeySync(){let el=$('mapKeyPanel');const wrap=document.querySelector('#map .mapwrap');if(!wrap)return;if(!el){el=document.createElement('div');el.id='mapKeyPanel';el.className='mapkey';el.hidden=true;wrap.appendChild(el);el.addEventListener('click',e=>{if(e.target.closest('[data-mk="close"]')){mapKey=false;drawMap()}})}
  if(mapKey){const wr=wrap.getBoundingClientRect(),cr=mcv.getBoundingClientRect();el.style.right=Math.max(12,wr.right-cr.right+12)+'px';el.style.bottom=Math.max(44,wr.bottom-cr.bottom+44)+'px';el.style.maxHeight=Math.max(160,cr.height-60)+'px';el.style.width=Math.min(420,cr.width*.6)+'px'}
  if(mapKey&&el.hidden){el.innerHTML=mapKeyHtml();el.hidden=false}else if(!mapKey&&!el.hidden)el.hidden=true}
{const o=drawMap;drawMap=function(){const r=o.apply(this,arguments);try{mapKeySync()}catch(e){console.error(e)}return r}}
(()=>{const st=document.createElement('style');st.textContent=`#map .mapwrap{position:relative}.mapkey{position:absolute;right:12px;bottom:44px;width:min(420px,60%);max-height:calc(100% - 70px);overflow:auto;z-index:3;background:rgba(9,13,26,.95);border:1px solid rgba(236,228,207,.25);border-radius:8px;padding:10px 12px;font-size:12px;color:#cfd6e4}
.mapkey[hidden]{display:none}.mk-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:4px}.mk-h b{font-family:var(--f-display,inherit);letter-spacing:.08em;text-transform:uppercase}.mk-g{margin:10px 0 4px;color:#f0b24a;font-weight:700;letter-spacing:.06em;text-transform:uppercase;font-size:11px}.mk-r{display:flex;align-items:center;gap:10px;margin:3px 0}.mk-r svg{flex:none}`;document.head.appendChild(st)})();
