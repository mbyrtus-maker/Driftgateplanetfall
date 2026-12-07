//@src 16zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzj_folkart.js
// ============================================================ step 5's looks (graphics, 7 Dec 2026): the journal as a ledger; marked leads on the map
// Looks only: the journal's words, buttons and actions are g_rumours.js's and h_assign.js's, untouched (the page is wrapped in
// a book and styled); the map marker draws what wkMarks() says.
try{const st=document.createElement('style');st.textContent=`
.wkbook{position:relative;text-align:left;color:#e6dcc4;background:#1f1a13 repeating-linear-gradient(180deg,transparent 0 25px,rgba(190,160,100,.09) 25px 26px);border:1px solid #5d4c2e;border-left:12px solid #3b2a1a;border-radius:2px 6px 6px 2px;padding:14px 16px 12px 40px;box-shadow:inset 0 0 26px rgba(0,0,0,.5),inset 3px 0 0 rgba(0,0,0,.35)}
.wkbook::before{content:"";position:absolute;left:28px;top:0;bottom:0;width:1px;background:rgba(214,96,80,.5)}
.wkbook::after{content:"";position:absolute;left:-9px;top:14px;bottom:14px;width:5px;background:repeating-linear-gradient(180deg,#8a7446 0 3px,transparent 3px 22px)}
.wkbook .c-title{font-family:Georgia,"Times New Roman",serif;font-style:italic;font-weight:600;letter-spacing:.01em;color:#f1e6c8;padding-bottom:5px;border-bottom:3px double rgba(190,160,100,.5)}
.wkbook .c-sub{font-family:Georgia,"Times New Roman",serif;font-style:italic;color:#b5a684}
.wkbook .lab{font-family:Georgia,"Times New Roman",serif;font-style:italic;font-size:14px;letter-spacing:.02em;text-transform:none;color:#d9c79a;border-bottom:1px solid rgba(190,160,100,.35);padding-bottom:2px}
.wkbook div[style*="border-left:3px"]{position:relative;font-family:Georgia,"Times New Roman",serif;font-size:14.5px;line-height:1.35;border-bottom:1px dashed rgba(190,160,100,.28);padding:5px 6px 7px 8px!important}
.wkbook div[style*="rgba(200,210,225"]{border-left-color:transparent!important}
.wkbook div[style*="border-left:3px"][style*="#f0b24a"]{background:linear-gradient(90deg,rgba(240,178,74,.13),transparent 70%)}
.wkbook div[style*="border-left:3px"][style*="#f0b24a"]::before{content:"";position:absolute;left:-33px;top:6px;width:20px;height:13px;background:#c8862c;clip-path:polygon(0 0,100% 0,100% 100%,0 100%,22% 50%)}
.wkbook .note{font-family:"Saira Semi Condensed",sans-serif;font-size:12px;color:#ad9f80}
.wkbook .note b{color:#e9d9a8}
.wkbook .btn.sm{background:rgba(60,46,26,.7);border-color:#6a5733;color:#e6dcc4;font-size:11px;padding:2px 9px}
`;document.head.appendChild(st)}catch(e){}
{const o=wkJournalHtml;wkJournalHtml=function(P,inDock){const h=o.apply(this,arguments);if(typeof IW_ART!=='object'||!IW_ART.on)return h;
  // the Close button stays outside the book
  const i=inDock?-1:h.lastIndexOf('<div class="act" style="justify-content:center');return i>0?`<div class="wkbook">${h.slice(0,i)}</div>${h.slice(i)}`:`<div class="wkbook">${h}</div>`}}
// the map: a pinned page-marker over each system a marked lead points to, with the count when more than one
{const o=drawMap;drawMap=function(){const r=o.apply(this,arguments);try{if(typeof IW_ART==='object'&&IW_ART.on&&S&&S.player&&!(typeof mapZoom!=='undefined'&&mapZoom)&&!S.unb&&!S.training){const M=wkMarks(),w=mcv.clientWidth,h=mcv.clientHeight,c=mctx,t=performance.now()/1000;
      for(const sid in M){const d=DEF[sid];if(!d)continue;const[x,y]=mapXY(d,w,h),rr=Math.round((d.kind==='core'?22:d.kind==='void'?13:18)*mapK(w,h)),px=x-rr*.15,py=y-rr-9+Math.sin(t*2+x)*1.2,n=M[sid].length;
        c.save();c.strokeStyle='rgba(240,178,74,.55)';c.lineWidth=1;c.setLineDash([2,3]);c.beginPath();c.arc(x,y,rr+6,0,TAU);c.stroke();c.setLineDash([]);
        // the pin's shaft, the page-marker (a notched ribbon) and its star
        c.strokeStyle='#070b16';c.lineWidth=3;c.beginPath();c.moveTo(px,py+15);c.lineTo(px,py-2);c.stroke();c.strokeStyle='#e9dfc6';c.lineWidth=1.4;c.beginPath();c.moveTo(px,py+15);c.lineTo(px,py-2);c.stroke();
        c.beginPath();c.moveTo(px,py-13);c.lineTo(px+17,py-13);c.lineTo(px+12.5,py-7.5);c.lineTo(px+17,py-2);c.lineTo(px,py-2);c.closePath();c.fillStyle='#f0b24a';c.fill();c.strokeStyle='#070b16';c.lineWidth=1.3;c.stroke();
        c.fillStyle='#1c1408';c.font='700 9px "Saira Semi Condensed",sans-serif';c.textAlign='center';c.fillText(n>1?String(n):'★',px+6.5,py-4.3);c.restore()}}}catch(e){}return r}}

// ---- (7 Dec 2026) the stolen blueprint's look (items bps_*): a rolled-corner sheet of plan lines in the contraband violet with a
// red strike across it, wherever goods show their icon; and a dashed violet edge on its line in a dealer's list
{const o=gIcon;gIcon=function(k,sz){if(typeof k!=='string'||k.slice(0,4)!=='bps_')return o.apply(this,arguments);sz=sz||13;const c='#c8a0ff';
  return`<svg class="gi" width="${sz}" height="${sz}" viewBox="0 0 30 30" aria-hidden="true"><polygon points="5,3 20,3 26,9 26,27 5,27" fill="${c}26" stroke="${c}" stroke-width="2.2"/><polyline points="20,3 20,9 26,9" fill="none" stroke="${c}" stroke-width="2"/><path d="M9 13h9M9 17h13M9 21h7M13 13v8" stroke="${c}" stroke-width="1.3" fill="none" opacity=".8"/><path d="M3 25L28 6" stroke="#ff5d4f" stroke-width="2.6"/></svg>`};sw=function(k){return ITEMS[k]?gIcon(k):''}}
try{const st=document.createElement('style');st.textContent='.wkbps{border-left:2px dashed #c8a0ff;padding-left:6px;background:linear-gradient(90deg,rgba(200,160,255,.1),transparent 60%)}';document.head.appendChild(st)}catch(e){}
{const o=vdHtml;vdHtml=function(){let h=o.apply(this,arguments);try{if(typeof IW_ART==='object'&&IW_ART.on)h=h.replace(/(<div style="[^"]*">)(<span[^>]*>)(Stolen blueprint: )/g,(m,d,sp,a)=>d.replace('<div style="','<div class="wkbps" style="')+sp+gIcon('bps_x',14)+' '+a)}catch(e){}return h}}
