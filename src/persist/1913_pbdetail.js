//@src persist/1913_pbdetail.js
// ============================================================ what each part on your base's makers' shelf does (Matt, 21 Dec 2026; persistent galaxy only)
// Matt, on Trade → Makers' shelf at his own Depot: "Need their details so i know what I'm buying when at my depots / stations".
// The shelf (1556_pbshelf.js) listed only name, maker, count and price.
//  - Every row now carries a line under the part's name: what kind of part it is and its grade, the maker's strength (green)
//    and weakness (red), and, for a system, what it would do to the ship you are flying against the system you have in that
//    slot now (e.g. "Shields 623 → 780"); for a weapon or utility part, what you have fitted of that kind.
//  - "Details" on a row opens the Market's own comparison with the standard part (`mkVsStd`, 211_market2.js) and the full
//    list of changes to your current ship, stat by stat; pressing it again closes it.
// Display only: worked out on the pilot's own screen from their own ship (a guest's too); nothing is sent to the server.
let PBD_OPEN=null;
const PBD_ST=[['maxSpd','Top speed',0],['thrust','Thrust',0],['turn','Turning',2],['eCap','Energy',0],['eRegen','Recharge',1],['sCap','Shields',0],['hull','Hull',0],['dr','Damage resisted',2],
  ['dmg','Gun damage',1],['shotCost','Laser energy a shot',1],['drill','Drilling',1],['cargo','Hold',0],['reload','Reload time',2]];
const PBD_LOW={shotCost:1,reload:1};
function pbdHull(P){try{return hullName(P.faction,P.cls)||CLASSES[P.cls].name}catch(e){return'ship'}}
// your ship's stats with system slot sl at grade g from maker m (null: unbranded), worked out on the record and put back
function pbdWith(P,sl,g,m){const T=P.tiers=P.tiers||{},M=P.sysm=P.sysm||{},hadT=Object.prototype.hasOwnProperty.call(T,sl),hadM=Object.prototype.hasOwnProperty.call(M,sl),t0=T[sl],m0=M[sl];
  try{fitOf(P)}catch(e){}T[sl]=g;M[sl]=m||null;try{return fitStats(P)}finally{if(hadT)T[sl]=t0;else delete T[sl];if(hadM)M[sl]=m0;else delete M[sl]}}
function pbdNow(P,sl){return pbdWith(P,sl,(P.tiers||{})[sl]||1,(P.sysm||{})[sl]||null)}
// the system in that slot now, by name
function pbdMine(P,sl){const t=(P.tiers||{})[sl]||1,m=(P.sysm||{})[sl];let id=rdGid(m?`sy_${m}_${sl}`:`sy_${sl}`,t);if(!ITEMS[id])id=rdGid(`sy_${sl}`,t);return ITEMS[id]?ITEMS[id].name:`${SLOT[sl].name} G${t}`}
function pbdFmt(v,d){return d?(Math.round(v*Math.pow(10,d))/Math.pow(10,d)).toLocaleString():fmt(Math.round(v))}
// the stat changes a system would make to your ship: [name, now, then, good]
function pbdDiff(P,id){const I=ITEMS[id];if(!I||!I.sys)return[];const a=pbdNow(P,I.sys),b=pbdWith(P,I.sys,I.grade||1,I.maker||null),out=[];
  for(const[k,n,d]of PBD_ST){const A=a[k],B=b[k];if(typeof A!=='number'||typeof B!=='number'||!A&&!B)continue;if(Math.abs(B-A)<=Math.abs(A)*.004)continue;
    out.push([n,k==='dr'?pbdFmt(A*100,0)+'%':pbdFmt(A,d),k==='dr'?pbdFmt(B*100,0)+'%':pbdFmt(B,d),(B>A)!==!!PBD_LOW[k]])}return out}
function pbdTr(I){const tr=I.tr||(I.base&&ITEMS[I.base]&&ITEMS[I.base].tr)||{},L=[];
  for(const t in tr){const v=tr[t];if(!v||!TR_TXT[t])continue;const good=(v>0)===((TR_GOOD[t]||1)>0);
    L.push(`<span style="color:${good?'#7ad9a7':'#ff7a6a'}">${t==='mag'?`${v>0?'+':''}${v}`:`${v>0?'+':'−'}${Math.round(Math.abs(v)*100)}%`} ${esc(TR_TXT[t])}</span>`)}return L}
// what you have fitted of a weapon or utility kind
function pbdKindMine(P,kind){const F=fitOf(P),L=[];const add=(ks,its,gs)=>(ks||[]).forEach((k,i)=>{if(k!==kind)return;const it=(its||[])[i]||PART[kind];L.push(`${it===PART[kind]?'Standard ':''}${ITEMS[it]?(it===PART[kind]?ITEMS[it].name.toLowerCase():ITEMS[it].name):kind}${((gs||[])[i]||1)>1&&!/ G\d$/.test(ITEMS[it]&&ITEMS[it].name||'')?' G'+gs[i]:''}`)});
  add(F.w,F.wi,F.g);add(F.u,F.ui,F.ug);return L}
function pbdFits(P,kind){const F=fitOf(P);if(WPN[kind]){for(let i=0;i<(F.w||[]).length;i++)if(wpnOK(P.cls,kind,i))return true;return false}
  if(UTIL[kind])return(F.u||[]).length>0&&(!['bdev','lrack'].includes(kind)||isScoutCls(P.cls));return false}
// the line under a part's name
function pbdLine(P,id){try{const I=ITEMS[id];if(!I)return'';const g=I.grade||1,bits=[];
  if(I.sys){const sl=I.sys;bits.push(`${esc(SLOT[sl].name)} system · grade ${g}`);const tr=pbdTr(I);if(tr.length)bits.push(tr.join(', '));
    if(sl==='drill'&&typeof blHull==='function'&&!blHull(P.cls))bits.push(`<span class="mass">your ${esc(pbdHull(P))} has no blast rig</span>`);
    else{const cap=typeof gradeCap==='function'?gradeCap(P):5;const D=pbdDiff(P,id);
      bits.push(D.length?`vs your ${esc(pbdMine(P,sl))}: `+D.slice(0,3).map(x=>`<span style="color:${x[3]?'#7ad9a7':'#ff7a6a'}">${esc(x[0])} ${x[1]} → ${x[2]}</span>`).join(', ')+(D.length>3?' …':''):`<span class="mass">the same as your ${esc(pbdMine(P,sl))}</span>`);
      if(g>cap)bits.push(`<span style="color:#ff7a6a">your Contractor Rating fits grade ${cap} at most</span>`)}}
  else{const kind=I.part||(I.base&&ITEMS[I.base]&&ITEMS[I.base].part);const K=WPN[kind]||UTIL[kind]||{};bits.push(`${esc(K.name||'Part')} · ${WPN[kind]?'weapon slot':'utility slot'}${kind==='land'||kind==='claim'?'':` · grade ${g}`}`);
    const tr=pbdTr(I);if(tr.length)bits.push(tr.join(', '));
    if(!pbdFits(P,kind))bits.push(`<span style="color:#ff7a6a">your ${esc(pbdHull(P))} can't fit it</span>`);
    else{const L=pbdKindMine(P,kind);bits.push(`<span class="mass">${L.length?'fitted now: '+esc(L.join(', ')):'none fitted now'}</span>`)}}
  return`<div class="note" style="margin:3px 0 0 22px;font-size:11px;line-height:1.45">${bits.join(' · ')}</div>`}catch(e){console.error(e);return''}}
// the full panel under an opened row
function pbdPanel(P,id){try{const I=ITEMS[id];if(!I)return'';let h=`<div class="note" style="margin:0 0 6px">${I.maker&&typeof mkLogoSvg==='function'?mkLogoSvg(I.maker,16,true)+' ':''}${esc(I.trTxt||'')}${!I.sys&&(WPN[I.part]||UTIL[I.part])&&(WPN[I.part]||UTIL[I.part]).desc?' '+esc((WPN[I.part]||UTIL[I.part]).desc):''}</div>`;
  if(I.sys&&!(I.sys==='drill'&&typeof blHull==='function'&&!blHull(P.cls))){const D=pbdDiff(P,id);
    h+=`<div class="mkvs"><div class="lab">On your ${esc(pbdHull(P))}, in place of your ${esc(pbdMine(P,I.sys))}</div>${D.length?D.map(x=>`<div style="color:${x[3]?'#7ad9a7':'#ff7a6a'}">${x[3]?'▲':'▼'} ${esc(x[0])}: ${x[1]} → ${x[2]}</div>`).join(''):'<div class="note" style="margin:0">No change to your ship.</div>'}</div>`}
  if(typeof mkVsStd==='function')h+=mkVsStd(id,P);return h}catch(e){console.error(e);return''}}
// the shelf's rows: a Details button beside Buy, the line under each name, the panel under an opened row
{const o=pbsHtml;pbsHtml=function(P){let h=o.apply(this,arguments);try{if(!P||h.indexOf('id="pbsTbl"')<0)return h;
    h=h.replace(/<tr><td class="iname">([\s\S]*?)<\/td>([\s\S]*?)<td class="r"><button class="btn sm pri" type="button" data-act="pbsbuy" data-arg="([^"]+)"([^>]*)>Buy<\/button><\/td><\/tr>/g,(all,nm,mid,k,rest)=>{if(!ITEMS[k])return all;const op=PBD_OPEN===k;
      return`<tr><td class="iname">${nm}${pbdLine(P,k)}</td>${mid}<td class="r" style="white-space:nowrap"><button class="btn sm" type="button" data-act="pbsdet" data-arg="${k}">${op?'Hide':'Details'}</button> <button class="btn sm pri" type="button" data-act="pbsbuy" data-arg="${k}"${rest}>Buy</button></td></tr>`+
        (op?`<tr><td colspan="5" style="padding:6px 10px 12px 30px">${pbdPanel(P,k)}</td></tr>`:'')});}catch(e){console.error(e)}return h}}
{DOCKCLICK_H.on(null,o=>function(act,arg){if(act==='pbsdet'){PBD_OPEN=PBD_OPEN===arg?null:String(arg||'');renderDock();return}return o.apply(this,arguments)},'1913_pbdetail');}
