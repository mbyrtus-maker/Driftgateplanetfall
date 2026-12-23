// ============================================================ Sound settings a new pilot starts with (Matt, 23 Dec 2026)
// The persistent test copy only. Matt, with his own Sound pop-up: "Should be default settings for new pilots": effects 100%,
// music on at 5%, boarding music on, graphics High, sound quality Full. Effects, boarding music and High already were.
// Only a setting this browser has never saved takes the new default; the galaxy server's own page stays silent and Classic.
const SNDDEF={sfx:true,svol:100,music:true,mvol:5,bmus:true,full:true};
if(!RGX.srv){let a=null,q=null;try{a=localStorage.getItem('dgplanetfall.audio2');q=localStorage.getItem('dgplanetfall.sndq')}catch(e){}
  if(!a){const{full,...d}=SNDDEF;Object.assign(AU.on,d);try{sndSync()}catch(e){}}
  if(!q){SNDQ.full=SNDDEF.full;const s=$('sndQ');if(s)s.value=SNDQ.full?'full':'classic'}}
// music is now on from the first visit: no track is asked to play until the browser allows sound (a controller doesn't count as
// a click), or its refusal would mark the track failed for the whole session
{const o=musRecTick;musRecTick=function(){if(!auOK()&&!Object.values(MZ.el).some(a=>!a.paused))return;return o.apply(this,arguments)}}
