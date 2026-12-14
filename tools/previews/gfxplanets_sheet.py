#!/usr/bin/env python3
# Before/after sheets for graphics phase 4 (planets and sky) from the shots tools/tests/persist_server_planets.js writes:
# Low on the left, High on the right, one row a view.
# usage: python3 tools/previews/gfxplanets_sheet.py SHOTS_DIR OUT_DIR
import sys,os
from PIL import Image,ImageDraw
src,out=sys.argv[1],sys.argv[2];os.makedirs(out,exist_ok=True)
SHEETS={'planets_worlds':['os_day','hp_day','hu_day','ke_day'],'planets_gas_giants':['cv_day','bw_day','ud_term'],'planets_light':['os_term','ke_term','os_night','hp_limb'],
  'sky':['os_sky','os_skyb'],'ground':['ke_ground','ke_low','hu_low','os_low'],'colony':['hp_colony','hp_street']}
NAMES={'os_day':'ocean world, day side','hp_day':'jungle world, day side','hu_day':'ice world, day side','ke_day':'rock world, day side','cv_day':'gas giant','bw_day':'ringed gas giant',
  'ud_term':'gas giant, terminator','os_term':'ocean world, terminator','ke_term':'rock world, terminator','os_night':'ocean world, night side, a colony\'s lights','hp_limb':'jungle world, the limb',
  'os_sky':'the sky','os_skyb':'the sky, another way','ke_ground':'rock world from 260 m','ke_low':'rock world from 40 m','hu_low':'ice world from 40 m','os_low':'ocean world from 40 m',
  'hp_colony':'a colony from the air','hp_street':'over a colony\'s streets'}
for name,views in SHEETS.items():
  rows=[v for v in views if os.path.exists(os.path.join(src,'planets_%s_low.png'%v))]
  if not rows:continue
  W,H=960,570;S=Image.new('RGB',(W*2+6,(H+6)*len(rows)),(30,30,34));D=ImageDraw.Draw(S)
  for i,v in enumerate(rows):
    for j,q in enumerate(('low','high')):
      S.paste(Image.open(os.path.join(src,'planets_%s_%s.png'%(v,q))).convert('RGB').resize((W,H),Image.LANCZOS),(j*(W+6),i*(H+6)))
      D.text((j*(W+6)+10,i*(H+6)+8),'%s  -  %s'%(NAMES.get(v,v),'Low (as before)' if q=='low' else 'High'),fill=(255,255,255))
  f=os.path.join(out,'%s_low_high.png'%name);S.save(f);print(f)
