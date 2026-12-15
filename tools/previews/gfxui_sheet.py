#!/usr/bin/env python3
# Before/after sheets for graphics phase 6 (UI and HUD) from the shots tools/tests/persist_server_ui.js writes:
# the old style on the left, the new one on the right, one row a screen; plus close-ups of the HUD's corners at full size
# and the HUD in four other pilots' colours.
# usage: python3 tools/previews/gfxui_sheet.py SHOTS_DIR OUT_DIR
import sys,os
from PIL import Image,ImageDraw
src,out=sys.argv[1],sys.argv[2];os.makedirs(out,exist_ok=True)
SHEETS={'ui_hud':['hud','hud_target','hud_sound','hud_small'],'ui_dock':['dock_home','dock_market','dock_jobs','dock_ship'],'ui_dock2':['dock_upg','dock_fab','dock_storage','dock_trade','dock_news','dock_allegiance'],
  'ui_company':['co_overview','co_holdings','co_jobs','co_products','co_members','co_ai','co_identity'],'ui_map_foot':['map','help','walk']}
NAMES={'hud':'flight HUD','hud_target':'flight HUD, a target locked','hud_sound':'the Sound pop-up','hud_small':'flight HUD in a 1180 x 700 window','dock_home':'dock: Overview','dock_market':'dock: Market',
  'dock_jobs':'dock: Jobs','dock_ship':'dock: Hulls','dock_upg':'dock: Hangar','dock_fab':'dock: Fabricate','dock_storage':'dock: Storage','dock_trade':'dock: Best runs','dock_news':'dock: News',
  'dock_allegiance':'dock: Allegiance','co_overview':'Company: Overview','co_holdings':'Company: Holdings','co_jobs':'Company: Jobs','co_products':'Company: Shares','co_members':'Company: Members',
  'co_ai':'Company: AI','co_identity':'Company: Identity','map':'the galaxy map','help':'the Pilot\'s Manual','walk':'on foot in the station'}
P=lambda n,k:os.path.join(src,'ui_%s_%s.png'%(n,k))
def label(D,x,y,t):
  D.rectangle([x,y,x+8+7*len(t),y+26],fill=(0,0,0));D.text((x+8,y+8),t,fill=(255,255,255))
for name,views in SHEETS.items():
  rows=[v for v in views if os.path.exists(P(v,'old')) and os.path.exists(P(v,'new'))]
  if not rows:continue
  W,H=1120,630;S=Image.new('RGB',(W*2+6,(H+6)*len(rows)),(30,30,34));D=ImageDraw.Draw(S)
  for i,v in enumerate(rows):
    for j,q in enumerate(('old','new')):
      S.paste(Image.open(P(v,q)).convert('RGB').resize((W,H),Image.LANCZOS),(j*(W+6),i*(H+6)))
      label(D,j*(W+6),i*(H+6),'%s  -  %s'%(NAMES.get(v,v),'before' if q=='old' else 'after'))
  f=os.path.join(out,'%s_before_after.png'%name);S.save(f);print(f)
# close-ups at full size: the HUD's four corners and the dock's head, before over after
if os.path.exists(P('hud_target','old')) and os.path.exists(P('hud_target','new')):
  BOX=[('top left',(0,0,470,480)),('top right',(1130,0,1600,420)),('ship readout',(350,520,960,900)),('target and command',(1130,540,1600,900))]
  a,b=Image.open(P('hud_target','old')).convert('RGB'),Image.open(P('hud_target','new')).convert('RGB')
  W=sum(x[1][2]-x[1][0] for x in BOX)+6*(len(BOX)-1);H=max(x[1][3]-x[1][1] for x in BOX);S=Image.new('RGB',(W,H*2+6),(30,30,34));D=ImageDraw.Draw(S);x=0
  for t,bx in BOX:
    for j,im in enumerate((a,b)):
      S.paste(im.crop(bx),(x,j*(H+6)));label(D,x,j*(H+6),'%s  -  %s'%(t,'before' if j==0 else 'after'))
    x+=bx[2]-bx[0]+6
  f=os.path.join(out,'ui_hud_closeups.png');S.save(f);print(f)
if os.path.exists(P('dock_market','old')) and os.path.exists(P('dock_market','new')):
  bx=(300,10,1300,300);a,b=Image.open(P('dock_market','old')).convert('RGB').crop(bx),Image.open(P('dock_market','new')).convert('RGB').crop(bx)
  S=Image.new('RGB',(2000,(290*2)*2+6),(30,30,34));D=ImageDraw.Draw(S)
  for j,im in enumerate((a,b)):
    S.paste(im.resize((2000,580),Image.LANCZOS),(0,j*586));label(D,0,j*586,'dock head and tabs, twice size  -  %s'%('before' if j==0 else 'after'))
  f=os.path.join(out,'ui_dock_closeup.png');S.save(f);print(f)
acc=[n for n in('varkesh','ostrova','crimson','black') if os.path.exists(os.path.join(src,'ui_hud_acc_%s.png'%n))]
if acc:
  W,H=1120,630;S=Image.new('RGB',(W*2+6,(H+6)*((len(acc)+1)//2)),(30,30,34));D=ImageDraw.Draw(S)
  for i,n in enumerate(acc):
    x,y=(i%2)*(W+6),(i//2)*(H+6);S.paste(Image.open(os.path.join(src,'ui_hud_acc_%s.png'%n)).convert('RGB').resize((W,H),Image.LANCZOS),(x,y))
    label(D,x,y,{'varkesh':'sworn to Varkesh','ostrova':'sworn to Ostrova','crimson':'a Crimson company','black':'a Black company (lifted to grey)'}[n])
  f=os.path.join(out,'ui_hud_colours.png');S.save(f);print(f)
