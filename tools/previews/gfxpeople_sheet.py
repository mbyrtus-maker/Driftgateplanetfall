#!/usr/bin/env python3
# Before/after sheets for the people and robots polish (Matt, 15 Dec 2026) from the shots tools/tests/persist_server_people.js
# writes: each view as it was (the polish off, on High), on Low and on High; then close-up sheets (the middle of the view at
# full size), as it was beside High.
# usage: python3 tools/previews/gfxpeople_sheet.py SHOTS_DIR OUT_DIR
import sys,os
from PIL import Image,ImageDraw
src,out=sys.argv[1],sys.argv[2];os.makedirs(out,exist_ok=True)
SHEETS={'people_tavern':['tavern','bar','patrons'],'people_concourse':['conc','talkers','kiosk','market'],'people_shops':['gunsmith','outfitter','dealer','guard'],
  'people_hangar':['hangar','mechanic'],'people_bridge':['bridge','bridge_helm','bridge_weapons'],'people_colony':['street','townsfolk'],
  'robots_station_drones':['bot_dr0','bot_dr1','bot_dr2'],'robots_station_floor':['bot_rc0','bot_rc1','bot_rc2'],'robots_wreck':['robot']}
NAMES={'tavern':'the tavern','bar':'the barkeep','patrons':'drinkers at their table','conc':'the concourse','talkers':'two talking in the concourse','kiosk':'the kiosk',
  'market':'the market','gunsmith':'the gun shop','outfitter':'the outfitter','dealer':'the back room\'s dealer','guard':'the back room\'s guard (armour: unchanged)',
  'hangar':'hangar crews talking','mechanic':'a crew at work in the hangar','bridge':'an escort\'s bridge','bridge_helm':'the helm','bridge_weapons':'the weapons seat',
  'street':'a colony street','townsfolk':'townsfolk','bot_dr0':'drone: watcher','bot_dr1':'drone: courier','bot_dr2':'drone: surveyor','bot_rc0':'floor robot: cleaner',
  'bot_rc1':'floor robot: cart','bot_rc2':'floor robot: maintenance','robot':'a wreck\'s security robot (and the pilot\'s combat drone)'}
QN={'old':'before','low':'Low','high':'High'}
def shot(v,q):
  f=os.path.join(src,'people_%s_%s.png'%(v,q));return Image.open(f).convert('RGB') if os.path.exists(f) else None
def label(D,x,y,s):
  D.rectangle([x,y,x+8+7*len(s),y+24],fill=(0,0,0));D.text((x+8,y+7),s,fill=(255,255,255))
for name,views in SHEETS.items():
  rows=[v for v in views if shot(v,'old') and shot(v,'high')]
  if not rows:continue
  W,H=800,475;S=Image.new('RGB',(W*3+12,(H+6)*len(rows)),(30,30,34));D=ImageDraw.Draw(S)
  for i,v in enumerate(rows):
    for j,q in enumerate(('old','low','high')):
      im=shot(v,q)
      if im is None:continue
      S.paste(im.resize((W,H),Image.LANCZOS),(j*(W+6),i*(H+6)));label(D,j*(W+6),i*(H+6),'%s  -  %s'%(NAMES.get(v,v),QN[q]))
  f=os.path.join(out,'%s_before_low_high.png'%name);S.save(f);print(f)
  # close-ups: the middle of the view, at twice the size
  W,H=960,570;S=Image.new('RGB',(W*2+6,(H+6)*len(rows)),(30,30,34));D=ImageDraw.Draw(S)
  for i,v in enumerate(rows):
    for j,q in enumerate(('old','high')):
      im=shot(v,q);w,h=im.size;im=im.crop((w//4,h//5,w*3//4,h*4//5-h//100))
      S.paste(im.resize((W,H),Image.LANCZOS),(j*(W+6),i*(H+6)));label(D,j*(W+6),i*(H+6),'%s  -  %s'%(NAMES.get(v,v),QN[q]))
  f=os.path.join(out,'%s_closeup_before_after.png'%name);S.save(f);print(f)
