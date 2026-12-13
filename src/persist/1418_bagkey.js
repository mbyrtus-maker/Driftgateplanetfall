//@src persist/1418_bagkey.js
// ==== The bag key works on foot (Matt, 13 Dec 2026: "what key accesses my bag?" / "I does not work"; persistent test copy only)
// The bag (1133_pgoods.js) listens for its key (I unless you set another) on keydown, but the on-foot key handler
// (679_lairroom.js) was registered first and swallows every key while you are on foot, so the bag's listener never heard it:
// I did nothing in a boarding, a wreck or ruin walk, or anywhere on foot. That handler asks htTyping(ev) first and leaves alone
// any key it says is typing, so the bag key (and every key while you are setting a new bag key) is passed over to the bag's
// own listener, which opens and closes it as before. Another panel open still keeps the key from the bag, as 1133 meant.
{const o=htTyping;htTyping=function(ev){try{const H=LR;if(H&&ev&&ev.type==='keydown'&&!(ev.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName))){
      if(PGSET&&H.panel==='pgbag')return true;
      if(ev.code===pgKey()&&!ev.ctrlKey&&!ev.altKey&&!ev.metaKey&&(!H.panel||H.panel==='pgbag'))return true}}catch(e){}return o.apply(this,arguments)}}
