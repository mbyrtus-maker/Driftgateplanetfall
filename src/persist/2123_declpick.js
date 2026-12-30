//@src persist/2123_declpick.js
// ============================================================ declaring a faction from the Company screen (Matt, 30 Dec 2026)
// "I can't declare as a faction because I'm supposed to choose a strength and weakness but no where to do so". The picker
// (544_freehold.js) was only ever added to the dock's Allegiance tab. The Company screen has its own Allegiance page (alHtml) and
// two more Declare buttons on its Overview (Needs you, Next goal); none had a picker, so the server always refused them with
// "Choose your faction's brand trait first". Persistent galaxy only; screens only, the declare order and its rules are unchanged.
//  - Company -> Identity -> Allegiance has the picker, and Declare lights up once a strength and a weakness are picked.
//  - The Overview's Declare buttons open that page.
//  - A stat picked as the strength can't also be picked as the weakness, and the page says what is still to pick.
//  - A faction declared before it had a trait can set it there too.
function dpkOk(){return!!(fhPick.up&&fhPick.down&&fhPick.up!==fhPick.down)}
function dpkArg(){return dpkOk()?fhPick.up+':'+fhPick.down:''}
function dpkNeed(){return!fhPick.up&&!fhPick.down?'Pick a strength and a weakness.':!fhPick.up?'Pick a strength.':!fhPick.down?'Pick a weakness.':''}
fhPicker=function(btnAct,lbl){
  const row=(s,n,cur,oth)=>`<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:6px 0"><span style="width:90px;color:var(--dim)">${n}</span>${Object.keys(FH.TR).map(k=>`<button class="btn sm${cur===k?' pri':''}" type="button" data-co="fhpick" data-arg="${s}:${k}" aria-pressed="${cur===k}"${k===oth?' disabled':''}>${FH.TR[k]}</button>`).join('')}</div>`;
  return`<div class="dpk" style="width:100%;margin:6px 0 8px"><div style="margin:0 0 4px">Choose one strength (+${Math.round(FH.k*100)}%) and one weakness (−${Math.round((FH.kd||FH.k)*100)}%) for your faction's ships. This is permanent.</div>${row('up','Strength',fhPick.up,fhPick.down)}${row('down','Weakness',fhPick.down,fhPick.up)}</div>`
    +(btnAct?`<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><button class="btn${dpkOk()?' pri':''}" type="button" data-co="${btnAct}" data-arg="${dpkArg()}"${dpkOk()?'':' disabled'}>${lbl}</button><span style="color:var(--dim)">${dpkNeed()}</span></div>`:'')};
{const o=alHtml;alHtml=function(P){let h=o.apply(this,arguments);try{if(!P||typeof h!=='string'||S.unb||S.training)return h;
    const box=(t,b)=>`<div class="uxgoal" style="display:block;margin:0 0 12px"><div class="h3" style="margin:0 0 6px">${t}</div>${b}</div>`;
    if(!P.decl&&declOK(P))h=h.replace(/<div class="coalert">(?:(?!<\/div>)[^])*?data-co="declare"[^]*?<\/div>/,()=>box('Declare a faction',`<div style="margin:0 0 8px">You own a Station: you can declare ${esc(coName(P))} a faction and contend for the galaxy.</div>`+fhPicker('declare','Declare a faction')));
    else if(P.decl&&!fhTrait(P)){const b=box("Your faction's ships",fhPicker('fhtrait','Set strength and weakness')),i=h.indexOf('<div class="coviews');h=i>=0?h.slice(0,i)+b+h.slice(i):b+h}
  }catch(e){console.error(e)}return h}}
// a Declare button with nothing picked opens the picker instead of sending an order the server must refuse
{const o=coClick;coClick=function(act,arg){if(act==='declare'&&!String(arg||'').includes(':')&&S&&S.player&&declOK(S.player)){coClick('uxgo','identity:allegiance');return}return o.apply(this,arguments)}}
