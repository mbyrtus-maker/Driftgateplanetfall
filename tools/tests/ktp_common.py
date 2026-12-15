# Shared by persist_kiosktp.py: the kiosk teleporter checks (1709_kiosktp.js), run in a page that is walking a place.
# OPEN stands you at the place's first kiosk and uses it; CHECK teleports to every area on the list in turn and checks each
# landing; the list never holds a hidden room, a room locked to you, the stairs, a passage or the room you are in.
OPEN="""(()=>{const H=LR;if(!H)return JSON.stringify({err:'not walking'});const s=H.st.find(s=>s.kiosk);if(!s)return JSON.stringify({err:'no kiosk'});
  H.x=s.x;H.z=s.z;H.y=s.y;const f=lrFloorAt(H.Pl,H.x,H.z,H.y);H.room=f?f.room:H.room;lrUseS(s);
  const el=document.getElementById('lrMenu');return JSON.stringify({panel:H.panel,fastK:H.fastK,room:H.room,role:H.role,kname:s.name,ksub:s.sub,
    L:(H.ktpL||[]).map(o=>o.id),names:(H.ktpL||[]).map(o=>o.name),dists:ktpDists(H).map(o=>o.dist),html:!!(el&&!el.hidden&&el.innerHTML.includes('Teleport')),
    rooms:H.Pl.rl?H.Pl.rl.map(R=>[R.id,R.lock?1:0]):[]})})()"""
CHECK="""(()=>{const H=LR,L=(H.ktpL||[]).slice(),out=[];for(let i=0;i<L.length;i++){const o=L[i];lrFast(true);const j=H.ktpL.findIndex(q=>q.id===o.id);
    lrPanelAct('ktp',String(j));const f=lrFloorAt(H.Pl,H.x,H.z,H.y),free=lrFreeAt(H,H.x,H.z,H.y);
    let np=99,ns=99;for(const n of H.Pl.npc||[])if(!n.path&&n.x!==undefined&&Math.abs((n.y||0)-H.y)<1.4)np=Math.min(np,hyp(n.x-H.x,n.z-H.z));for(const s of H.st)if(Math.abs((s.y||0)-H.y)<1.4)ns=Math.min(ns,hyp(s.x-H.x,s.z-H.z));
    out.push({id:o.id,room:H.room,floor:f&&f.room,free,panel:H.panel,np:+np.toFixed(2),ns:+ns.toFixed(2)})}return JSON.stringify(out)})()"""
SKIP=('backroom','stair')
def judge(K,label,o,c,guest):
  locked=[r[0] for r in o['rooms'] if r[1]]
  bad=[i for i in o['L'] if i.startswith(SKIP) or i.endswith('_c') or i==o['room'] or (guest and i in locked)]
  K.check(f'{label}: the kiosk opens its teleporter ("{o["kname"]}") with {len(o["L"])} areas: {", ".join(o["names"])}',o['panel']=='fast' and o['fastK'] and o['html'] and len(o['L'])>=3,o)
  K.check(f'{label}: no hidden room, stairs, passage or the room you are in'+(', and no room locked to a visitor' if guest else ''),not bad,{'bad':bad,'locked':locked})
  wrong=[x for x in c if not(x['room']==x['id']==x['floor'] and x['free'] and x['panel'] is None and x['np']>=1.6 and x['ns']>=1.6)]
  K.check(f'{label}: every teleport lands in its room on clear floor, clear of people and stations (2.4 m, 1.6 m in a small shop)',len(c)==len(o['L']) and not wrong,wrong or c[:3])
