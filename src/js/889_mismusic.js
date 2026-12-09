// ============================================================ Mission music (Matt, 9 Dec 2026)
// Matt's tracks, one per kind of mission on foot: "Vault hunting music", "Stealth missions", "Colony defense and assault
// missions", "Heist music". While you are on such a mission its track takes over from the space music (the recorded-music
// system in 07_audio.js: streamed from music/ beside the game, never embedded; it loads when first wanted, fades in over MUS_FADE s
// as you go in and out as you leave, and plays again from the top after its end). It also stands in for the short boarding
// clip, so the two never play at once. Music off (the Sound panel) means none of it; a track that can't load falls back as before.
// To add a track for another kind of mission: put the mp3 in music/ (128 kbps, loudness matched: see CREDITS.md) and add a line
// to MUS_MIS (the first that matches wins, so put the narrower kinds first).
const MUS_MIS=[
  // a hunt ship walked on foot (host: M.hunt; a co-op guest: the ship's site)
  ['vault','music/vault.mp3',M=>!!(M.hunt||M.wreck&&M.tgt&&M.tgt.ru&&(ruById(M.tgt.ru)||{}).hunt)],
  // heists (an archive, a vault, a payroll: 787_heist.js)
  ['heist','music/heist.mp3',M=>!!M.hs],
  // a colony war's drop zone on foot, either side (826_cwar.js)
  ['colony','music/colony.mp3',M=>!!M.cw],
  // every other quiet run: sabotage, assassinations, colony sabotage, the cell break-ins, a mystery's quiet way in, the exercises
  ['stealth','music/stealth.mp3',M=>!!M.stealth]];
for(const[k,u]of MUS_MIS)MUS_TRK[k]=u;
function musMis(){try{const H=LR,M=H&&H.mis;if(!M||!running)return null;for(const[k,,f]of MUS_MIS)if(f(M)&&!MZ.bad[k])return k}catch(e){}return null}
{const o=musKey;musKey=function(){return musMis()||o.apply(this,arguments)}}
