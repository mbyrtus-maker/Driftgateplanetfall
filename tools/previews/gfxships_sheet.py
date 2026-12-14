#!/usr/bin/env python3
# Before/after sheets for graphics phase 3 (ships and stations) from the shots tools/tests/persist_server_ships.js writes:
# Low on the left, High on the right, one row a view.
# usage: python3 tools/previews/gfxships_sheet.py SHOTS_DIR OUT_DIR
import sys,os
from PIL import Image,ImageDraw
src,out=sys.argv[1],sys.argv[2];os.makedirs(out,exist_ok=True)
SHEETS={'ships_close':['c0','c1','c2','c3','c4','c5'],'ships_wide_engines':['wide','a1','a3'],'capitals':['k0','k2'],'station':['station','stclose','bay']}
NAMES={'c0':'Halcyon','c1':'Varkesh','c2':'Ostrova','c3':'The Unbound','c4':'Freehold','c5':'The Brood','wide':'the lineup','a1':'from astern','a3':'from astern',
  'k0':'capitals: Halcyon, Varkesh','k2':'capitals: the Brood, Freehold','station':'station','stclose':'station, close','bay':'docking bay'}
for name,views in SHEETS.items():
  rows=[v for v in views if os.path.exists(os.path.join(src,'ships_%s_low.png'%v))]
  if not rows:continue
  W,H=960,570;S=Image.new('RGB',(W*2+6,(H+6)*len(rows)),(30,30,34));D=ImageDraw.Draw(S)
  for i,v in enumerate(rows):
    for j,q in enumerate(('low','high')):
      S.paste(Image.open(os.path.join(src,'ships_%s_%s.png'%(v,q))).convert('RGB').resize((W,H),Image.LANCZOS),(j*(W+6),i*(H+6)))
      D.text((j*(W+6)+10,i*(H+6)+8),'%s  -  %s'%(NAMES.get(v,v),'Low (as before)' if q=='low' else 'High'),fill=(255,255,255))
  f=os.path.join(out,'%s_low_high.png'%name);S.save(f);print(f)
