//@src persist/1667_strainbook.js
// ============================================================ Overreach strain shows in the company's books (Matt, 14 Dec 2026)
// "Somewhere in the income, strain needs to be identified and shown." Since 1557_pflead.js a declared faction past OVR.from
// systems pays garrison wages for every strained base (pflPay, from the base owner's company treasury or credits, to the
// Compact), but nothing was booked: the money just left, and Overview → Income showed no line for it. Persistent copy only. Now:
//  - each payment is booked on the base that paid it (R.eco, kind "overreach strain", one entry per five minutes), so it is a
//    line in Overview → Income ("Where it came from"), in each base's row and the company's total, and in Summary's Last hour;
//  - Summary's Last hour tile names the strain in its note, and "Needs you" carries a line with the hourly rate and the count;
//  - Income's company view explains the strain: systems held, how many over, the capital (free), and the rate per base.
const SB={bucket:300,kind:'overreach strain'};
let SB_SID=null,SB_IN=false;
function sbBook(R,n,why){n=Math.round(n);if(!R||!n)return;const E=R.eco=R.eco||[],t=Math.round(S.T);
  for(let i=E.length-1;i>=Math.max(0,E.length-12);i--){const e=E[i];if(e.k===SB.kind&&t-e.t<SB.bucket){e.n+=n;e.w=why;return}}
  eco(R,SB.kind,n,why)}
// pflOvrHour asks pflStrain(k,sid) for each base just before it pays for that base: remember which base is paying
{const o=pflOvrHour;pflOvrHour=function(){SB_IN=true;SB_SID=null;try{return o.apply(this,arguments)}finally{SB_IN=false;SB_SID=null}}}
{const o=pflStrain;pflStrain=function(k,sid){if(SB_IN)SB_SID=sid;return o.apply(this,arguments)}}
{const o=pflPay;pflPay=function(P,n){const m=o.apply(this,arguments);
  try{if(SB_IN&&m>0&&SB_SID){const R=S.stations[SB_SID],k=R&&ascpPfOf(R.pid),pc=k?ascpPfCounts():{},over=k?(pc[k]||0)-OVR.from:0;
    sbBook(R,-m,`Overreach strain: ${k?ascpName(k):'your faction'} holds ${pc[k]||0} systems, ${Math.max(0,over)} over ${OVR.from}${k?sbShipTxt(k):''}; garrison pay to the Compact`)}}catch(e){console.error(e)}
  return m}}
// capital ships beyond the limits, in words (1547_caplimits.js)
function sbShipTxt(k){const o=capxOver(k),L=CL_K.filter(r=>o[r[0]]>0).map(r=>`${o[r[0]]} ${o[r[0]]===1?r[1]:r[0]==='car'?'Carriers':r[2]}`);
  return L.length?`, and ${L.join(', ')} beyond the capital limits (the strain of ${capxSys(k)} more systems)`:''}
// a pilot's strain now: their own bases' hourly garrison pay (what pflOvrHour will charge), the faction's count and its capital
function sbInfo(P){try{if(!P||typeof pflOn!=='function'||!pflOn())return null;const pc=ascpPfCounts(),rows=[];let k=null;
    for(const R of myDepots(P)){if(R.rebel)continue;const kk=ascpPfOf(R.pid);if(!kk)continue;k=k||kk;const st=pflStrain(kk,R.sid,pc);rows.push({R,st,h:OVR.pay*st})}
    if(!k)return null;const n=pc[k]||0,over=n-OVR.from,cap=pflCap(k);
    let last=0;for(const R of myDepots(P))last-=(ecoSum(R,S.T-3600,S.T)[SB.kind]||0);
    return{k,n,over,ships:capxSys(k),cap,rows,rate:rows.reduce((a,x)=>a+x.h,0),last,heg:S.hegemon===k}}catch(e){console.error(e);return null}}
function sbHtml(I){if(!I)return'';const sg=v=>fmt(Math.round(v));
  if(I.over<=0&&!I.ships)return`<div class="lab" style="margin-top:12px">Overreach strain</div><div class="note" style="margin:2px 0 0">${esc(ascpName(I.k))} holds ${I.n} system${I.n===1?'':'s'}. Strain starts past ${OVR.from}: none now.</div>`;
  const R=I.rows.filter(x=>x.h>0).sort((a,b)=>b.h-a.h);
  return`<div class="lab" style="margin-top:12px">Overreach strain · −${sg(I.rate)} cr/h</div><div class="note" style="margin:2px 0 6px">${esc(ascpName(I.k))} holds ${I.n} systems, ${Math.max(0,I.over)} over ${OVR.from}${esc(sbShipTxt(I.k))}. Every base outside the capital${I.cap?` (${esc(DEF[I.cap].name)}, ${I.ships?'which pays for the ships only':'free'})`:''} pays garrison wages to the Compact from your company treasury (your credits before it opens), more the further it lies from the capital${I.heg?', and a quarter more as hegemon':''}. Its colonies also lose loyalty. Paid in the last hour: ${sg(I.last)} cr.</div>`+
    R.map(x=>`<div class="coln"><span style="flex:1">${esc(x.R.name)}</span><span class="mono" style="color:var(--danger)">−${sg(x.h)}/h</span></div>`).join('')}
// ---- Income (company view): the strain explained under "Where it came from"
{const o=ctEcHtml;ctEcHtml=function(P){let h=o.apply(this,arguments);try{if(coPk.economy!=='co')return h;const I=sbInfo(P);if(!I)return h;
    const i=h.lastIndexOf('<div class="note" style="margin-top:12px">Colony taxes are new money');if(i<0)return h;
    h=h.slice(0,i)+sbHtml(I)+h.slice(i)}catch(e){console.error(e)}return h}}
// ---- Summary: the Last hour tile names the strain; "Needs you" carries the rate
{const o=uxOverview;uxOverview=function(P){let h=o.apply(this,arguments);try{const I=sbInfo(P);if(!I||!(I.last>0||I.rate>0))return h;
    h=h.replace(/(<span class="lab" style="margin:0">Last hour<\/span><b class="mono"[^>]*>[^<]*<\/b><span class="note" style="margin:0">)([^<]*)(<\/span>)/,(m,a,b,c)=>`${a}${b} · strain −${fmt(Math.round(I.last))}${c}`)}catch(e){console.error(e)}return h}}
{const o=uxAlerts;uxAlerts=function(P){const A=o.apply(this,arguments);try{const I=sbInfo(P);if(I&&I.rate>0)
    A.push(['var(--danger)',`Overreach strain: ${esc(ascpName(I.k))} holds ${I.n} systems, ${Math.max(0,I.over)} over ${OVR.from}${esc(sbShipTxt(I.k))}. Garrison pay costs your bases −${fmt(Math.round(I.rate))} cr/h`,'uxgo','overview:income','See income'])}catch(e){console.error(e)}return A}}
