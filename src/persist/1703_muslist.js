// The persistent test copy only. Space music plays from a playlist for each kind of space (Matt, 15 Dec 2026: "probably need to add
// a little variety"): a track ends, rests MUS_GAP s as before, and the next one is a shuffled pick that never repeats the track
// just played. MUS_LIST[k] adds tracks to MUS_TRK[k] (which stays first, so a fresh pilot hears the familiar one); a track that
// fails to load drops out of its list and the next plays instead, so one bad file never silences a space. Streamed from music/
// beside the game like the others (the persist build points it at ../music/).
const MUS_LIST={open:['music/open2.mp3','music/open3.mp3']};
const mlN=u=>String(u||'').replace(/^.*?music\//,'music/');
function mlNext(k,cur){const L=[MUS_TRK[k]].concat(MUS_LIST[k]||[]).filter(u=>u&&!(MZ.mlBad||{})[mlN(u)]);if(L.length<2)return L[0]||cur;
  const o=L.filter(u=>mlN(u)!==mlN(cur));return o[Math.floor(Math.random()*o.length)]}
{const o=musEl;musEl=function(k){const had=!!MZ.el[k],a=o.apply(this,arguments);
  if(!had&&a&&(MUS_LIST[k]||[]).length&&!a._ml){a._ml=1;
    a.addEventListener('ended',()=>{try{const n=mlNext(k,a.src);if(n&&mlN(n)!==mlN(a.src)){a.src=n;a.load()}}catch(e){}});
    a.addEventListener('error',()=>{try{const cur=(a.getAttribute('src')||'');MZ.mlBad=MZ.mlBad||{};MZ.mlBad[mlN(cur)]=1;const n=mlNext(k,cur);
      if(n&&mlN(n)!==mlN(cur)&&!MZ.mlBad[mlN(n)]){delete MZ.bad[k];a.src=n;a.load()}}catch(e){}})}
  return a}}
