//@src persist/2066_hudclean.js
// ============================================================ a cleaner flight HUD (Matt, 23 Dec 2026; persistent galaxy only)
// "Should clean the hud. Minimize news unless someone clicks on it. Or hits the hotkey. Have story expanded but ability to
// collapse by hitting the hotkey. Should replace guns and missiles with icons along with energy hull and shields. Less text."
//  1. News and Recent fold into one tab (its key and how many stories came in since you last looked). The key or a click opens
//     both boxes. While folded, the ship's own new messages show under the tab for a few seconds, then go; job adverts wait.
//  2. The story box starts open; its key (or a click on its head, as before) folds it.
//  3. The ship readout is icons: shield, hull, energy, then one row for the gun, launchers, flares, drones, mining tool, hold.
//     A launcher shows a bar and seconds only while it reloads. The dash of the cockpit view gets the same icons.
//  4. Less text: button words, the hold chip, the galaxy code, the contacts and Command footers and the XP line are gone.
//  5. (Matt, 24 Dec 2026: "Make a more distinct Guns / Missiles section that you cycle through.") The weapons left the icon row for
//     two boxes of their own, Guns and Missiles, each with a tile for every weapon aboard. The picked one is lit, the others are
//     dim, and the box names the key that cycles it (1 and 2). A box with a single weapon names no key: there is nothing to cycle.
//  6. (the same message) The Rating sits on the Pilot level's line, one badge for both, and the Brood's count of systems is gone
//     from under the system's name (the map and the dock's Overview keep it; the win clock's own warning still shows).
// The old elements stay in the page and are still written (every ship system and the cockpit view work through them): this file
// reads them as the cockpit does and hides them by style. hcSet(false) in the console brings the old HUD back.
const HUC={on:true,nkey:'dgplanetfall.newsOpen',seen:null,msgT:9,msgN:3,dt:.15,t:0,row:'',wp:'',pick:null,popT:0,msg:'',tab:'',
  // [icon, words]: what a label of the old readout becomes, by how it starts
  LAB:[[/^missiles/i,'missile','Missiles'],[/^(torp|bay torp)/i,'torp','Torpedoes'],[/^swarm/i,'swarm','Swarm pods'],[/^cells/i,'missile','Launch cells'],[/^(shell|cannon)/i,'shell','Cannon'],[/^rail/i,'laser','Railgun'],[/^beam/i,'laser','Beam'],
    [/^flares/i,'flare','Flares'],[/^distress/i,'distress','Distress call']]};
Object.assign(U2.ICON,{
  rounds:'M4 21V10l2.5-6L9 10v11z M4 17h5 M15 21V10l2.5-6L20 10v11z M15 17h5',
  laser:'M2 12h10 M18 12h4 M15 9a3 3 0 100 6a3 3 0 000-6z M18 6l2-2 M18 18l2 2',
  missile:'M21 3c-6 0-9 2-12 7l-3 4l4 4l4-3c5-3 7-6 7-12z M9 10H5l-2 4h3 M14 15v4l-4 2v-3 M7 17l-4 4',
  torp:'M12 2c3 2 4 5 4 8v9H8v-9c0-3 1-6 4-8z M8 14l-4 4v3l4-2 M16 14l4 4v3l-4-2 M8 10h8',
  swarm:'M3 13l6-6 M5 7h4v4 M8 20l7-7 M11 13h4v4 M14 10l7-7 M17 3h4v4',
  shell:'M12 6a6 6 0 100 12a6 6 0 000-12z M12 2v4 M12 18v4 M2 12h4 M18 12h4',
  dart:'M3 21l9-9 M11 8l5 5l5-10z',
  flare:'M12 2v5 M12 17v5 M2 12h5 M17 12h5 M5 5l3.5 3.5 M15.5 15.5L19 19 M19 5l-3.5 3.5 M8.5 15.5L5 19',
  distress:'M12 3l10 18H2z M12 10v5 M12 17.5v.5',
  drone:'M9 9h6v6H9z M9 9L5 5 M15 9l4-4 M9 15l-4 4 M15 15l4 4 M2 5h6 M16 5h6 M2 19h6 M16 19h6',
  charge:'M4 15a6 6 0 1012 0a6 6 0 10-12 0 M14 10l3-3 M17 7c1-3 3-3 4-1'});
try{if(new URLSearchParams(location.search).get('server')==='1')HUC.on=false}catch(e){}
function hcOn(){return HUC.on}
function hcSet(v){HUC.on=!!v;document.body.classList.toggle('hc',HUC.on);HUC.t=0;cmSig.s='';return HUC.on}
// ---- the two keys: ] news, [ story (both can be moved in the manual, H)
{const o=keyName;keyName=function(c){return c==='BracketLeft'?'[':c==='BracketRight'?']':o.apply(this,arguments)}}
{const G=KEY_ACTS.find(g=>g[0]==='Screens');G[1].push(['hudnews','BracketRight','News and recent messages on the flight HUD: open and fold'],['hudstory','BracketLeft','Story box on the flight HUD: fold and open']);
  KEY_DEF.hudnews='BracketRight';KEY_DEF.hudstory='BracketLeft';keyRemap();keyListRender()}
// open unless the pilot folds it: a fold made before this change is forgotten once
STT.key='dgplanetfall.sttFold2';
function hcStoryToggle(){try{localStorage.setItem(STT.key,sttFold()?'0':'1')}catch(e){}sttDraw(true)}
function hcNewsOpen(){try{return localStorage.getItem(HUC.nkey)==='1'}catch(e){return false}}
function hcNewsToggle(){const v=!hcNewsOpen();try{localStorage.setItem(HUC.nkey,v?'1':'0')}catch(e){}HUC.seen=hcNewsTop();newsSig='';HUC.t=0;hcDraw()}
function hcAtDock(){const d=S.player.docked;return!!d&&d!=='bridge'&&d!=='turret'}
function hcFlying(){return hcOn()&&running&&!!S&&!!S.player&&!hcAtDock()&&!!W&&!W.dead&&!LR&&!(typeof HT!=='undefined'&&HT)}
addEventListener('keydown',e=>{try{if(keyWait||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||!hcFlying())return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable))return;
  if(!$('map').hidden||!$('help').hidden||!$('company').hidden||jrOpen())return;const c=keyOf(e.code);if(c!==KEY_DEF.hudnews&&c!==KEY_DEF.hudstory)return;
  e.preventDefault();e.stopImmediatePropagation();if(c===KEY_DEF.hudnews)hcNewsToggle();else hcStoryToggle()}catch(er){console.error(er)}},true);
// ---- news
function hcNewsLog(){return S&&!S.training&&((S.newsLog&&S.newsLog.length?S.newsLog:S.news)||[])||[]}
function hcNewsTop(){let n=0;for(const x of hcNewsLog())if(x.id>n)n=x.id;return n}
// an opened box is never empty: with nothing fresh it shows the last three stories
{const o=newsRender;newsRender=function(){const r=o.apply(this,arguments);if(!hcOn()||!hcNewsOpen())return r;const el=$('hNews'),L=hcNewsLog();if(el&&el.hidden&&L.length){el.hidden=false;
    const h=`<div class="cmt">News</div>`+L.slice(-NEWS.max).reverse().map(x=>{const c=sideCol(x.f),fac=x.f==='pirate'?'The Unbound':FAC(x.f)?FAC(x.f).short:sideName(x.f);return`<div class="nwi${x.big?' big':''}" style="border-left-color:${c}"><div class="nwh"><b style="color:${c}">${esc(fac)}</b> · ${esc(x.who||'')} · ${jrAgo(x.T)}</div><div class="nwm">${esc(x.msg)}</div></div>`}).join('');el.innerHTML=h}
  return r}}
// the ship's own fresh messages (a freeport's advert for goods waits in the opened box)
function hcMsgs(){const n=performance.now();return FEED.filter(f=>n-f.rt<HUC.msgT*1000&&!/^📦/.test(String(f.msg))).slice(-HUC.msgN).reverse()}
function hcEls(){let b=$('hNwTab');if(b)return b;const at=$('hNews');b=document.createElement('button');b.id='hNwTab';b.type='button';b.addEventListener('click',()=>{hcNewsToggle();b.blur()});at.parentNode.insertBefore(b,at);
  const m=document.createElement('div');m.id='hMsgs';at.parentNode.insertBefore(m,at);const r=document.createElement('div');r.id='hIco';$('hCds').parentNode.insertBefore(r,$('hCds'));const w=document.createElement('div');w.id='hWp';r.parentNode.insertBefore(w,r);return b}
// ---- the icon row, read from the old readout
function hcIco(n,sz){return`<i class="hci" style="--m:var(--hc-${n});width:${sz||13}px;height:${sz||13}px"></i>`}
function hcItem(ic,words,val,o){o=o||{};return`<span class="hcx${o.sel?' sel':''}${o.k?' '+o.k:''}" role="img" aria-label="${esc(words+(val?' '+val:''))}"${o.col?` style="color:${o.col}"`:''}>${ic?hcIco(ic):''}${val?`<b>${esc(val)}</b>`:''}${o.f!=null?`<s><i style="width:${Math.round(o.f*100)}%"></i></s><small>${esc(o.left||'')}</small>`:''}</span>`}
// a weapon's tile: icon and count, a bar and seconds while it reloads; bolt: it draws on the reactor instead of a load
function hcTile(t,on,pop){return`<span class="hwt${on?' on':''}${on&&pop?' pop':''}${t.k?' '+t.k:''}" role="img" aria-label="${esc(t.words+(t.val?' '+t.val:'')+(on?', selected':''))}"><span>${hcIco(t.ic,15)}${t.left?`<small>${esc(t.left)}</small>`:''}</span><b>${t.val?esc(t.val):t.bolt?hcIco('energy',10):'&nbsp;'}</b>${t.f!=null?`<s><i style="width:${Math.round(t.f*100)}%"></i></s>`:''}</span>`}
function hcBox(name,key,L,pop){if(!L.length)return'';const one=L.length<2;return`<div class="hwb" aria-label="${name}"><em>${name}${one?'':` <kbd>${esc(kb(key))}</kbd>`}</em><div>${L.map(t=>hcTile(t,one||t.on,pop)).join('')}</div></div>`}
// what the old readout says, sorted: guns, launchers and the rest of the row
function hcParts(){const P=S.player,p=W.player,out=[],guns=[],msl=[],tx=e=>e?e.textContent.replace(/\s+/g,' ').trim():'',C=CLASSES[P.cls]||{};
  out.push(`<span class="hcx spd"><b>${esc(tx($('hSpd')))}</b></span>`);if(!P.fa)out.push(hcItem('','Flight assist off','ASSIST OFF',{k:'warn'}));
  // guns: every one fitted, the picked one lit
  {const w=$('hWpn'),[g,m]=tx(w).split(' · MINING: '),n=/^(\d+) ROUNDS$/.exec(g),jam=g==='JAM',sig=P.cls==='bombard'||P.cls==='vesper',lz=P.wpn==='laser';
    if(!sig){if(n||fitN(P,'gun'))guns.push({ic:'rounds',words:'Machine gun rounds',val:String(P.ammo||0),k:(P.ammo||0)<60?'bad':'',on:!jam&&!lz});
      if(g==='LASER'||fitN(P,'laser'))guns.push({ic:'laser',words:'Laser',bolt:true,on:!jam&&lz});if(jam)guns.push({ic:'laser',words:'Jam mode',val:'JAM',on:true})}
    // launchers, flares and the distress call: a bar and seconds only while one comes back
    const opts=mslOpts(P),sel=mslSel(P);let any=false;
    for(const e of $('hCds').children){const u=[...e.querySelectorAll('u')],b=e.querySelector('i b');let l=(e.firstChild&&e.firstChild.nodeType===3?e.firstChild.textContent:'').trim();const mk=/^▸/.test(l);l=l.replace(/^▸\s*/,'');
      const q=HUC.LAB.find(q=>q[0].test(l)),rdy=e.classList.contains('rdy'),val=u.length>1?tx(u[0]):'',st=u.length?tx(u[u.length-1]):'';
      if(q&&(q[1]==='distress'&&rdy||/\/0$/.test(val)))continue;const on=mk||(opts.length>1&&((sel==='rack'&&(q&&(q[1]==='missile'||q[1]==='torp'))&&!any)||(sel==='swarm'&&q&&q[1]==='swarm')));if(on)any=true;
      const pc=/^Rail (\d+%)$/.exec(l);
      if(!q){out.push(hcItem('',l+' '+st,(l+' '+st).trim(),{sel:mk}));continue}
      const f=rdy?null:clamp(parseFloat(b&&b.style.width)/100||0,0,1),k=/^0\//.test(val)?'bad':rdy?'':'wait';
      if(q[1]==='flare'||q[1]==='distress')out.push(hcItem(q[1],q[2],val,{k,f,left:rdy?'':st}));
      else(sig?guns:msl).push({ic:q[1],words:q[2],bolt:q[1]==='shell'||q[1]==='laser',val:val||(pc?pc[1]:''),k,f,left:rdy?'':st,on})}
    if(opts.includes('tracker'))msl.push({ic:'dart',words:'Tracker darts',val:`${tagDarts(P)}/${TAG.n}`,k:tagDarts(P)?'':'bad',on:sel==='tracker'});
    // drones (and a Lodestar's beam)
    {const el=$('hMsl'),t=el.parentElement.style.display==='none'?'':tx(el),cv=/^(\d+) out · (\d+\/\d+)/.exec(t),dr=/drones (\d+\/\d+)/.exec(t);
      if(P.cls==='bombard'&&t){const c=t.split(' · ')[0];if(!/\/0$/.test(c))out.push(hcItem('charge','Charges',c))}
      if(/^beam/.test(t)){}else if(cv)out.push(hcItem('drone','Drones in the bay',cv[2]+(+cv[1]?` · ${cv[1]} out`:'')));else if(dr)out.push(hcItem('drone','Drones out',dr[1]+' out'));
      else if(C.drones&&/^\d+\/\d+$/.test(t)&&!isSigCls(P.cls))out.push(hcItem('drone','Drones out',t+' out'));}
    if(m){const c=/^CHARGES (\d+)/.exec(m);out.push(c?hcItem('charge','Mining: charges',c[1]):hcItem('drill','Mining: laser',''))}}
  {const h=Math.round(invMass(P.cargo)),cap=p.st.cargo||1,f=h/cap;out.push(hcItem('crate','Hold, tonnes',`${h}/${Math.round(cap)}`,{k:f>=.98?'bad':f>.7?'warn':''}))}
  // a tile just picked flashes once
  const pick=[P.cls,...guns.concat(msl).filter(t=>t.on).map(t=>t.words)].join(),now=performance.now();if(pick!==HUC.pick){if(HUC.pick!=null&&HUC.pick.split(',')[0]===P.cls)HUC.popT=now+450;HUC.pick=pick}
  const pop=now<HUC.popT;return{row:out.join(''),wp:hcBox('Guns','kin',guns,pop)+hcBox('Missiles','las',msl,pop)}}
function hcDraw(){const b=hcEls(),P=S.player,open=hcNewsOpen(),top=hcNewsTop();if(HUC.seen==null||top<HUC.seen||open)HUC.seen=top;
  const n=Math.max(0,Math.min(99,hcNewsLog().filter(x=>x.id>HUC.seen).length)),t=`${ui2Svg('news',13)}<span>News</span>${n?`<em>${n}</em>`:''}<kbd>${esc(kb('hudnews'))}</kbd>`;
  if(t!==HUC.tab){HUC.tab=t;b.innerHTML=t;b.setAttribute('aria-label',n?`News, ${n} new`:'News')}b.setAttribute('aria-expanded',String(open));b.hidden=!!S.training;
  document.body.classList.toggle('hc-news',open&&!S.training);
  const m=open&&!S.training?'':hcMsgs().map(f=>`<div class="${esc(f.kind||'')}">${esc(f.msg)}</div>`).join('');if(m!==HUC.msg){HUC.msg=m;$('hMsgs').innerHTML=m}
  // on a capital's bridge or in a gunner's seat the row would tell of a ship you are not flying
  if((W&&(W.bridge||W.gunseat))&&HUC.row){HUC.row=HUC.wp='';$('hIco').innerHTML='';$('hWp').innerHTML=''}
  if(!P.docked&&W&&W.player&&!W.bridge&&!W.gunseat){const{row:r,wp:w}=hcParts();if(r!==HUC.row){HUC.row=r;$('hIco').innerHTML=r}if(w!==HUC.wp){HUC.wp=w;$('hWp').innerHTML=w}
    // the hold is on the row now: its chip (whichever it is) is hidden by number, so the chips' own text stays as written
    let k=0,i=0;for(const e of $('hML').children){i++;if(/^Hold \d/.test(e.textContent)){k=i;break}}const ml=$('hML');if(ml.dataset.hold!==String(k))ml.dataset.hold=k}}
// the target's shield and hull rows: the row is rewritten every frame, so only its class is set
function hcTgt(){for(const r of document.querySelectorAll('#hTgt .row')){const l=r.firstChild&&r.firstChild.nodeType===3?r.firstChild.nodeValue.trim():'';if(l==='Shield')r.classList.add('hc-s');else if(l==='Hull'||l==='Structure')r.classList.add('hc-h')}}
// the Brood's count of systems, off the line under the system's name (the chips are written afresh every update)
function hcBrood(){for(const e of[...$('hChips').children])if(/^Brood \d+\/\d+ systems/.test(e.textContent))e.remove()}
HUD_H.on(null,o=>function(){const r=o.apply(this,arguments);try{if(hcOn()&&S&&S.player){hcTgt();hcBrood();const n=performance.now()/1000;if(n-HUC.t>HUC.dt){HUC.t=n;hcDraw()}}}catch(e){frameErr&&frameErr('hudclean',e)}return r},'2066_hudclean');
// the story head names its key
{const o=sttHtml;sttHtml=function(){const h=o.apply(this,arguments);return hcOn()?h.replace(/<\/em>/,()=>` <kbd>${esc(kb('hudstory'))}</kbd></em>`):h}}
// the link line: the galaxy code is on the Invite button
{const o=netHud;netHud=function(){const r=o.apply(this,arguments);try{if(hcOn()&&NET.on&&!NET.host&&MP.roster.length>1){const el=$('netChip'),t=el.childNodes[1],br=el.querySelector('br');if(t&&t.nodeType===3&&br){t.nodeValue=' ';br.remove()}}}catch(e){}return r}}
// ---- the cockpit view: icons in place of the words on the own-ship display and the glass, and no news until it is opened
const HUC_P={};function hcPath(n){return HUC_P[n]||(HUC_P[n]=new Path2D(U2.ICON[n]))}
function hcGlyph(c,n,x,y,sz){c.save();c.translate(x,y-sz/2);c.scale(sz/24,sz/24);c.strokeStyle=c.fillStyle;c.lineWidth=2.2;c.lineJoin=c.lineCap='round';c.shadowBlur=0;c.stroke(hcPath(n));c.restore()}
const HUC_CK={SHD:'shield',HUL:'hull',RCT:'energy',GUN:'rounds'};
function hcText(c,f){const o=c.fillText,own=Object.prototype.hasOwnProperty.call(c,'fillText');
  c.fillText=function(s,x,y,w){try{const t=String(s),put=(n,rest)=>{const sz=11,tw=rest?c.measureText(rest).width+4:0,al=c.textAlign,x0=al==='right'?x-tw-sz:al==='center'?x-(tw+sz)/2:x;hcGlyph(c,n,x0,y,sz);if(rest){c.textAlign='left';o.call(c,rest,x0+sz+4,y);c.textAlign=al}};
      if(HUC_CK[t]){put(t==='GUN'&&S.player.wpn==='laser'?'laser':HUC_CK[t]);return}if((t==='SHIELD'||t==='HULL')&&c.textAlign==='left'){put(t.toLowerCase());return}if(t==='READY'||t==='LASER')return;
      let m=/^RCT (\d+)$/.exec(t);if(m){put('energy',m[1]);return}m=/^(\d+) ROUNDS$/.exec(t);if(m){if(HUC.glass)put('rounds',m[1]);else o.call(c,m[1],x,y);return}
      const u=t.replace(/^▸\s*/,''),q=HUC.LAB.find(q=>q[0].test(u));if(q&&/^[A-Z▸ ]+(\d+\/\d+)?…?$/.test(t)){const v=/\d+\/\d+/.exec(t);put(q[1],(u!==t?'▸ ':'')+(v?v[0]:''));return}
    }catch(e){}return w===undefined?o.call(c,s,x,y):o.call(c,s,x,y,w)};
  try{return f()}finally{if(own)c.fillText=o;else delete c.fillText}}
{const o=ckPaintDyn;ckPaintDyn=function(){if(!hcOn())return o.apply(this,arguments);if(!CK.dy)CK.dy=document.createElement('canvas');return hcText(CK.dy.getContext('2d'),()=>o.apply(this,arguments))}}
{const o=ckGlass;ckGlass=function(c){if(!hcOn())return o.apply(this,arguments);HUC.glass=1;try{return hcText(c,()=>o.apply(this,arguments))}finally{HUC.glass=0}}}
{const o=ckScrape;ckScrape=function(){const D=o.apply(this,arguments);if(!hcOn())return D;D.news='';
  if(hcNewsOpen())D.feed=hcNewsLog().slice(-2).reverse().map(x=>({t:(x.who?x.who+': ':'')+x.msg,a:jrAgo(x.T),col:null,news:true})).concat(D.feed);else D.feed=D.feed.filter(f=>!/^📦/.test(f.t));
  if(sttFold())D.story='';D.cds=D.cds.filter(d=>!(d.r&&/^distress/i.test(d.l)));return D}}
// ---- the looks
(()=>{const B='body.hc ',used=['rounds','laser','missile','torp','swarm','shell','dart','flare','distress','drone','charge','drill','crate','shield','hull','energy'],st=document.createElement('style');st.id='hcStyle';
  const mask='-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat;background:currentColor';
  st.textContent=`#hNwTab,#hMsgs,#hIco,#hWp{display:none}
body.hc{${used.map(n=>`--hc-${n}:${ui2Mask(n)}`).join(';')}}
/* news */
${B}#hNwTab:not([hidden]){display:inline-flex;align-items:center;gap:7px;margin-top:10px;padding:3px 8px;font:600 11px var(--f-mono);letter-spacing:.14em;text-transform:uppercase;color:#7fb4d9;background:rgba(5,10,19,.66);border:1px solid var(--u2e,var(--line-hi));cursor:pointer}
${B}#hNwTab:hover{color:#fff}${B}#hNwTab em{font-style:normal;letter-spacing:0;color:#06101c;background:var(--amber);padding:0 5px}${B}#hNwTab kbd{letter-spacing:0}
body.hc:not(.hc-news) #hNews,body.hc:not(.hc-news) #hFeedL{display:none}
${B}#hNews,${B}#hFeedL{margin-top:6px}
${B}#hMsgs{display:block;margin-top:6px;width:min(36vw,330px);font-size:12.5px;line-height:1.3;text-shadow:0 0 3px #000,0 1px 2px #000}
${B}#hMsgs div{border-left:2px solid rgba(var(--u2a,89,199,255),.5);padding:1px 0 1px 7px;margin-top:4px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
${B}#hMsgs .good{border-left-color:var(--ok)}${B}#hMsgs .bad{border-left-color:var(--danger)}${B}#hMsgs .warn{border-left-color:var(--amber)}
/* the ship readout */
${B}#hBL .flight,${B}#hBL .cds,${B}#hPx .pxl{display:none!important}
${B}#hBL .bars{gap:2px;width:200px}
${B}#hBL .bar{grid-template-columns:20px 0 1fr 40px;gap:0;font-size:0;letter-spacing:0}
${B}#hBL .bar::before{content:"";width:13px;height:13px;${mask}}
${B}#bS::before{--m:var(--hc-shield)}${B}#bH::before{--m:var(--hc-hull)}${B}#bE::before{--m:var(--hc-energy)}
${B}.hci{display:inline-block;flex:none;${mask}}
${B}#hIco{display:flex;flex-wrap:wrap;align-items:center;gap:5px 11px;margin-top:5px;font-size:11px;line-height:13px;color:var(--ivory)}
${B}.hcx{display:inline-flex;align-items:center;gap:4px;white-space:nowrap}${B}.hcx b{font:400 11px var(--f-mono);font-variant-numeric:tabular-nums}
${B}.hcx.gun{color:var(--amber)}${B}.hcx.las{color:#a5deff}${B}.hcx.warn{color:var(--amber)}${B}.hcx.bad{color:var(--danger)}${B}.hcx.wait .hci{opacity:.5}
/* guns and missiles: a box each, the picked weapon lit */
${B}#hWp{display:flex;flex-wrap:wrap;gap:6px;margin-top:5px}${B}#hWp:empty{display:none}
${B}.hwb{border:1px solid var(--u2e,var(--line-hi));background:rgba(5,10,19,.66);padding:2px 4px 4px}
${B}.hwb>em{display:flex;align-items:center;justify-content:space-between;gap:6px;font:600 7.5px/11px var(--f-mono);letter-spacing:.14em;text-transform:uppercase;color:#7fb4d9;white-space:nowrap}${B}.hwb>em kbd{font-size:7.5px;line-height:9px;padding:0 3px;letter-spacing:0;min-width:0}
${B}.hwb>div{display:flex;gap:3px;margin-top:2px}
${B}.hwt{position:relative;display:flex;flex-direction:column;align-items:center;gap:1px;min-width:38px;padding:3px 3px 4px;border:1px solid rgba(236,228,207,.14);color:rgba(236,228,207,.5);box-sizing:border-box}
${B}.hwt>span{display:flex;align-items:center;gap:2px}${B}.hwt b{font:400 10px/11px var(--f-mono);font-variant-numeric:tabular-nums}${B}.hwt small{font:400 8px var(--f-mono)}
${B}.hwt.on{color:var(--amber);border-color:var(--amber);background:rgba(240,178,74,.16);box-shadow:inset 0 2px 0 var(--amber)}${B}.hwt.on b{color:var(--ivory)}
${B}.hwt.bad b,${B}.hwt.bad .hci{color:var(--danger)}${B}.hwt.wait .hci{opacity:.6}
${B}.hwt s{position:absolute;left:2px;right:2px;bottom:1px;height:2px;background:rgba(236,228,207,.18);text-decoration:none}${B}.hwt s i{position:absolute;inset:0 auto 0 0;background:var(--amber)}
${B}.hwt.pop{animation:hwpop .45s ease-out}@keyframes hwpop{0%{background:var(--amber)}100%{background:rgba(240,178,74,.16)}}
/* the Rating on the Pilot level's line: one badge */
${B}#hPxLv:not([hidden]){flex-direction:row;align-items:stretch;gap:0;margin-bottom:5px}${B}#hPxLv .pl{border-right:0;border-radius:999px 0 0 999px}${B}#hPxLv .cr{border-radius:0 999px 999px 0}
${B}.hcx.sel{padding:1px 4px;margin:-2px -5px;outline:1px solid var(--amber)}
${B}.hcx s{position:relative;width:22px;height:3px;background:rgba(236,228,207,.18);text-decoration:none}${B}.hcx s i{position:absolute;inset:0 auto 0 0;background:var(--amber)}${B}.hcx small{font:400 9px var(--f-mono);color:var(--dim)}
${[1,2,3,4,5,6,7,8].map(i=>`${B}#hML[data-hold="${i}"]>:nth-child(${i})`).join(',')}{display:none}
/* the target box */
${B}#hTgt .row.hc-s,${B}#hTgt .row.hc-h{font-size:0;align-items:center}${B}#hTgt .row.hc-s b,${B}#hTgt .row.hc-h b{font-size:12px}
${B}#hTgt .row.hc-s::before,${B}#hTgt .row.hc-h::before{content:"";width:13px;height:13px;${mask}}${B}#hTgt .row.hc-s::before{--m:var(--hc-shield);color:#6fb7ff}${B}#hTgt .row.hc-h::before{--m:var(--hc-hull);color:var(--ivory)}
/* the rest */
${B}#hTR .cr small,${B}#contacts .ctk,${B}#cKeys .sub:not(.cjc),${B}#cmBody .cmt:not(#cOpsT){display:none}
body.hc.ui2 #hTR .hbtn:not(#bHelp){font-size:0;padding:5px 8px}body.hc.ui2 #hTR .hbtn:not(#bHelp)::before{content:"";display:inline-block!important;width:15px;height:15px;margin-right:0}
${B}#hTR .hbtn kbd{font-size:10px}${B}#bSnd.mute{opacity:.45}
${B}#hStory .stt-h em kbd{margin-left:4px}
@media (max-width:760px){${B}#hBL .bars{width:150px}${B}#hMsgs{width:min(60vw,300px)}}
#hud.ckd #hNwTab,#hud.ckd #hMsgs{display:none!important}`;
  document.head.appendChild(st);document.body.classList.toggle('hc',HUC.on)})();
// the buttons' words become what a resting pointer shows
(()=>{for(const[id,t]of[['bCam','View'],['bMap','Galaxy map'],['bJr','Journal'],['bCompany','Company'],['bFull','Full screen'],['bInvite','Copy an invite link'],['bQuit','Save and quit']]){const b=$(id);if(b&&!b.title)b.title=t}})();
{const o=auApply;auApply=function(){const r=o.apply(this,arguments);try{const b=$('bSnd');if(b){b.title=AU.on.sfx?(AU.on.music?'Sound and music on':'Music off'):'Muted';b.classList.toggle('mute',!AU.on.sfx)}}catch(e){}return r}}
// the manual names the icons
(()=>{try{const L=$('keyList');if(!L)return;const d=document.createElement('div');d.innerHTML='<div class="h3" style="margin-top:12px">Icons on the flight HUD</div><div style="display:flex;flex-wrap:wrap;gap:6px 16px;margin:4px 0 8px">'+[['shield','Shield'],['hull','Hull'],['energy','Energy'],['rounds','Machine gun rounds'],['laser','Laser'],['missile','Missiles'],['torp','Torpedoes'],['swarm','Swarm pods'],['dart','Tracker darts'],['shell','Cannon'],['flare','Flares'],['distress','Distress call'],['drone','Drones'],['charge','Mining charges'],['drill','Mining laser'],['crate','Hold, tonnes']].map(([n,t])=>`<span style="display:inline-flex;align-items:center;gap:6px">${ui2Svg(n,16)}${t}</span>`).join('')+'</div>';L.insertAdjacentElement('afterend',d)}catch(e){}})();
