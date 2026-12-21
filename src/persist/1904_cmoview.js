// ============================================================ an Officer running the company sees their own credits, not the owner's (21 Dec 2026)
// Found testing Smaggler and GMan together on a copy of the server's galaxy. GMan, an Officer of Smaggler's Harbingers, opens the
// Company screen on the company (1115_coofficers.js, 1850_comember_ui.js). The screen is drawn as the owner, so its header read
// Smaggler's own credits and Rating ("32,767 CR · RATING 5 · ...") and the AI bar (1040_overseer.js) offered GMan "Take back the
// company" / "Let the AI run my company", which only the owner can do (the server refuses it from an Officer: 'ovfly' is not
// one of an Officer's orders). Now, while an Officer runs the company, the header shows the Officer's own credits and the
// company's upkeep, bases and treasury, and the AI bar names who runs the company with no button for it ("Set up the AI", an
// Officer's order, stays). Display only: nothing in S changes.
{const o=renderCompany;renderCompany=function(){const r=o.apply(this,arguments);try{if(typeof cmoActive!=='function'||!cmoActive()||!cmoSwapSec())return r;
    const el=$('company');if(!el||el.hidden)return r;const sub=$('coSub');
    if(sub)sub.textContent=sub.textContent.replace(/^[\d,.−-]+ cr · Rating \d+( · )?/,`your credits ${fmt(S.player.credits)} cr · `);
    const bar=$('aiBar');if(bar)for(const b of bar.querySelectorAll('[data-ov="fly"],[data-ov="rgfly"]')){const s=document.createElement('span');s.className='note';s.textContent='the owner\'s choice';b.replaceWith(s)}
  }catch(e){console.error(e)}return r}}
