#!/usr/bin/env python3
# Before/after sheets for graphics phase 5 (interiors and on foot) from the shots tools/tests/persist_server_rooms.js writes:
# Low on the left, High on the right, one row a view.
# usage: python3 tools/previews/gfxrooms_sheet.py SHOTS_DIR OUT_DIR
import sys,os
from PIL import Image,ImageDraw
src,out=sys.argv[1],sys.argv[2];os.makedirs(out,exist_ok=True)
SHEETS={'rooms_station':['tavern','conc','market','hangar'],'rooms_station_decks':['bed','office','cc','craft','spine'],'rooms_ship':['bridge','bridge_aft'],
  'rooms_wreck':['wreck0','wreck1','wreck2'],'rooms_ruin':['ruin0','ruin1','ruin2'],'rooms_colony':['hotel','street']}
NAMES={'tavern':'station: the tavern','conc':'station: the concourse','market':'station: the market','hangar':'station: the hangar','bed':'station: quarters','office':'station: an office',
  'cc':'station: the control room','craft':'station: the workshop','spine':'station: a corridor','bridge':'a corvette\'s bridge','bridge_aft':'a corvette\'s bridge, looking aft',
  'wreck0':'a wreck on foot','wreck1':'a wreck, second compartment','wreck2':'a wreck, third compartment','ruin0':'a ruin on foot (solo page)','ruin1':'a ruin, second chamber (solo page)','ruin2':'a ruin, third chamber (solo page)',
  'hotel':'a colony hotel room','street':'a colony street at night'}
for name,views in SHEETS.items():
  rows=[v for v in views if os.path.exists(os.path.join(src,'rooms_%s_low.png'%v)) and os.path.exists(os.path.join(src,'rooms_%s_high.png'%v))]
  if not rows:continue
  W,H=960,570;S=Image.new('RGB',(W*2+6,(H+6)*len(rows)),(30,30,34));D=ImageDraw.Draw(S)
  for i,v in enumerate(rows):
    for j,q in enumerate(('low','high')):
      S.paste(Image.open(os.path.join(src,'rooms_%s_%s.png'%(v,q))).convert('RGB').resize((W,H),Image.LANCZOS),(j*(W+6),i*(H+6)))
      D.rectangle([j*(W+6),i*(H+6),j*(W+6)+330,i*(H+6)+26],fill=(0,0,0))
      D.text((j*(W+6)+10,i*(H+6)+8),'%s  -  %s'%(NAMES.get(v,v),'Low' if q=='low' else 'High'),fill=(255,255,255))
  f=os.path.join(out,'%s_low_high.png'%name);S.save(f);print(f)
