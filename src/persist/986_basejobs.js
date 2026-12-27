//@src persist/986_basejobs.js
// ==== Warrants, bounties, Haul and Scout jobs on your own base's board (Matt, 26 Dec 2026: "how come I don't see any warrants
// currently issued?", "0 Haul and 0 Scout??? Really?"; persistent test copy only)
// Most jobs are listed only at the stations of whoever posts them, or at a freeport, so a player's own Depot or Station, which posts
// nothing, showed almost none (as with corvette jobs, 2093_basecvj.js). A player's base now also lists what the nearest freeport and
// the nearest station of each power that would hire you list (bcjPosts, 2093). Same rows, same ids, same take actions and pay.
// Jobs with goods to load, or to hand over, at the posting station (freight, a maker's freight, a station's own contract) name that
// station and set a course there: nothing is loaded at your base.
// Loaded before 987_jobcats.js, so its types, filters and counts cover these rows; the whole board is asked again as the other
// station (not just the layers inside this one), so jobs from later files (surveys, 1121) come too.
const BSJ={any:['olw','bty','r','b','bm','lpj','gj','svj'],at:['fr','mf','k'],busy:false};
function bsjRows(c,P){const out=[],seen=new Set(),home=P.sector,cat=JB_CAT;BSJ.busy=true;JB_CAT=false;
  const ask=(R,pre)=>jobsList({kind:'station',name:R.name,owner:R.owner,market:null,wallet:R.owner,storage:c.storage,contracts:true},P,[P.cargo],false,false)
    .filter(j=>pre.includes(jobPre(j.id))&&!seen.has(j.id)&&(j.ty==='haul'||j.ty==='scout'||j.ty==='fight'));
  try{const L=bcjPosts(P);if(L.length)L.unshift(L.pop());   // the freeport (last in bcjPosts) first: it lists the most
    for(const sid of L){const R=S.stations[sid];
      // work done elsewhere: read from here, so distances and "last seen" are from your base
      for(const j of ask(R,BSJ.any)){seen.add(j.id);out.push(j)}
      // work that starts or ends at that station
      let rows=[];try{P.sector=sid;rows=ask(R,BSJ.at)}finally{P.sector=home}
      const h=HOP[home]&&HOP[home][sid]||0;
      for(const j of rows){const pre=jobPre(j.id);if(pre==='mf'&&!(j.btn&&j.btn[0]==='mftake'||j.need))continue;
        // the same contract is already listed as a freeport request or a blockade run
        if(pre==='k'&&(seen.has('r'+String(j.id).slice(1))||seen.has('b'+String(j.id).slice(1))))continue;seen.add(j.id);
        const at=pre==='k'?'deliver at':'load it at',d=j.detail,note=`<p class="note" style="margin:0 0 6px">${pre==='k'?'Hand the goods in':'Dock, take the job and load the goods'} at ${esc(R.name)}, ${h} jump${h===1?'':'s'} away.</p>`;
        out.push(Object.assign(j,{sub:`${at} ${esc(R.name)} · ${j.sub}`,ok:false,hops:h,where:`${h} jump${h===1?'':'s'}`,btn:['croute',sid,'Set course'],btn2:null,detail:()=>note+(d?d():'')}))}}
  }finally{P.sector=home;JB_CAT=cat;BSJ.busy=false}
  return out}
// nobody sells tips at your own base
function bsjNoTip(j){const d=j.detail;if(!d)return;j.detail=()=>String(d()).replace(/<button[^>]*data-act="olwtip"[^>]*>[\s\S]*?<\/button>/,'')
  .replace(/(A tip on where they hole up costs [\d,]+ cr) here\./,"$1 at a freeport or a power's station.")}
JOBS_H.on(null,o=>function(c,P){const out=o.apply(this,arguments);
  try{if(BSJ.busy||!c||c.kind!=='station'||c.owner!=='player'||!P||P.docked!=='station'||S.unb||S.training||!Array.isArray(out))return out;
    const have=new Set(out.map(j=>j.id));for(const j of bsjRows(c,P)){if(have.has(j.id))continue;
      // a survey you hold is added by its own file, after this one
      if(jobPre(j.id)==='svj'&&!(j.btn&&j.btn[0]==='svjtake'))continue;out.push(j)}
    for(const j of out)if(jobPre(j.id)==='olw')bsjNoTip(j)}catch(e){console.error(e)}
  return out},'986_basejobs');
