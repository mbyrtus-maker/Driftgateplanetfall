#!/usr/bin/env python3
# Before/after sheets for the capital bridges and corvette interior polish (Matt, 15 Dec 2026) from the shots
# tools/tests/persist_server_bridges.js writes (bridges_<view>_<old|low|high>.png): each view as it was (the polish off, on
# High), on Low and on High; the other lines' interiors as they were beside High; close-ups (the middle of the view at twice
# the size) as they were beside High; and the station lamp flash (the brightest frame with the fix off and on, if the test
# was run with LAMP_OLD=1 LAMP_DUMP=1).
# usage: python3 tools/previews/gfxbridges_sheet.py SHOTS_DIR OUT_DIR [FACTION]
import sys,os
from PIL import Image,ImageDraw
src,out=sys.argv[1],sys.argv[2];FAC=sys.argv[3] if len(sys.argv)>3 else 'halcyon';os.makedirs(out,exist_ok=True)
LINES=['halcyon','varkesh','ostrova','freehold','pirate'];LN={'halcyon':'Halcyon','varkesh':'Varkesh','ostrova':'Ostrova','freehold':'Freehold','pirate':'Unbound'}
CV={'helm':'the helm','aft':'the bridge, looking aft','gunner':'a gunner\'s seat','spine':'the spine','ladder':'the ladder','bunks':'the crew deck','berth':'a berth','cabin':'the captain\'s room','desk':'the captain\'s desk','bed':'the captain\'s bed'}
CAP={'room':'the bridge','helm':'the helm','weapons':'the weapons seat','table':'the holo table','aft':'the aft bulkhead','eng':'engineering','comms':'comms','bow':'the bow windows'}
CLS=['escort','destroyer','carrier'];QN={'old':'before','low':'Low','high':'High'}
def shot(v,q):
  f=os.path.join(src,'bridges_%s_%s.png'%(v,q));return Image.open(f).convert('RGB') if os.path.exists(f) else None
def label(D,x,y,s):
  D.rectangle([x,y,x+8+7*len(s),y+24],fill=(0,0,0));D.text((x+8,y+7),s,fill=(255,255,255))
def sheet(name,rows,qs,W=800,H=475,crop=False):
  # rows: (view, label); qs: the looks across
  rows=[r for r in rows if all(shot(r[0],q) is not None for q in qs if q!='low')]
  if not rows:return
  S=Image.new('RGB',((W+6)*len(qs)-6,(H+6)*len(rows)-6),(30,30,34));D=ImageDraw.Draw(S)
  for i,(v,nm) in enumerate(rows):
    for j,q in enumerate(qs):
      im=shot(v,q)
      if im is None:continue
      if crop:w,h=im.size;im=im.crop((w//4,h//4,w*3//4,h*3//4))
      S.paste(im.resize((W,H),Image.LANCZOS),(j*(W+6),i*(H+6)));label(D,j*(W+6),i*(H+6),'%s  -  %s'%(nm,QN[q]))
  f=os.path.join(out,name+'.png');S.save(f);print(f)
def grid(name,cells,cols,W=800,H=475):
  # cells: (view, look, label), laid in rows of cols
  cells=[c for c in cells if shot(c[0],c[1]) is not None]
  if not cells:return
  n=(len(cells)+cols-1)//cols;S=Image.new('RGB',((W+6)*cols-6,(H+6)*n-6),(30,30,34));D=ImageDraw.Draw(S)
  for i,(v,q,nm) in enumerate(cells):
    x,y=(i%cols)*(W+6),(i//cols)*(H+6);S.paste(shot(v,q).resize((W,H),Image.LANCZOS),(x,y));label(D,x,y,nm)
  f=os.path.join(out,name+'.png');S.save(f);print(f)
# the corvette: the pilot's own line, every area, three looks; then close-ups
k=list(CV);A=[('cv_%s_%s'%(FAC,v),'%s corvette: %s'%(LN[FAC],CV[v])) for v in k]
sheet('corvette_%s_bridge_before_low_high'%FAC,A[:5],('old','low','high'));sheet('corvette_%s_upper_deck_before_low_high'%FAC,A[5:],('old','low','high'))
sheet('corvette_%s_closeup_before_after'%FAC,A,('old','high'),960,570,True)
# the other lines' corvettes
for L in LINES:
  if L==FAC:continue
  sheet('corvette_%s_before_after'%L,[('cv_%s_%s'%(L,v),'%s corvette: %s'%(LN[L],CV[v])) for v in ('helm','aft','bunks','cabin')],('old','high'),960,570)
  grid('corvette_%s_areas_high'%L,[('cv_%s_%s'%(L,v),'high','%s corvette: %s  -  High'%(LN[L],CV[v])) for v in ('gunner','spine','ladder','berth','desk','bed')],3)
# the capitals: the pilot's own line, each class
for c in CLS:
  A=[('cap_%s_%s_%s'%(FAC,c,v),'%s %s: %s'%(LN[FAC],c,CAP[v])) for v in ('room','helm','table','aft')]
  sheet('bridge_%s_%s_before_low_high'%(FAC,c),A,('old','low','high'));sheet('bridge_%s_%s_closeup_before_after'%(FAC,c),A,('old','high'),960,570,True)
  grid('bridge_%s_%s_stations_high'%(FAC,c),[('cap_%s_%s_%s'%(FAC,c,v),'high','%s %s: %s  -  High'%(LN[FAC],c,CAP[v])) for v in ('weapons','eng','comms','bow')],2)
  # the other lines' bridges of this class: as it was beside High, then the helm, the table and the aft bulkhead on High
  sheet('bridge_lines_%s_before_after'%c,[('cap_%s_%s_room'%(L,c),'%s %s: the bridge'%(LN[L],c)) for L in LINES if L!=FAC],('old','high'),960,570)
  grid('bridge_lines_%s_views_high'%c,[('cap_%s_%s_%s'%(L,c,v),'high','%s %s: %s  -  High'%(LN[L],c,CAP[v])) for L in LINES if L!=FAC for v in ('helm','table','aft')],3)
# a wreck's security robot under the wreck's lamps
sheet('wreck_robot_before_after',[('robot','a wreck\'s security robot')],('old','high'),960,570)
# the station lamp flash: the brightest frame of the run, the fix off and on
ims=[(os.path.join(src,'lampdump_%s_%s_mx.png'%(r,k)),'%s: the brightest frame, %s'%(n,'the fix off' if k=='nofix' else 'now')) for r,n in (('conc','the concourse'),('market','the market')) for k in ('nofix','fix')]
ims=[(Image.open(f).convert('RGB'),s) for f,s in ims if os.path.exists(f)]
if ims:
  W,H=960,570;S=Image.new('RGB',((W+6)*2-6,(H+6)*((len(ims)+1)//2)-6),(30,30,34));D=ImageDraw.Draw(S)
  for i,(im,s) in enumerate(ims):x,y=(i%2)*(W+6),(i//2)*(H+6);S.paste(im.resize((W,H),Image.LANCZOS),(x,y));label(D,x,y,s)
  f=os.path.join(out,'station_lamp_flash_before_after.png');S.save(f);print(f)
