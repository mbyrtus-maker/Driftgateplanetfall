import sys
from PIL import Image,ImageDraw,ImageFont
D,OUT=sys.argv[1],sys.argv[2]
fb=ImageFont.truetype('DejaVuSans-Bold.ttf',26);fr=ImageFont.truetype('DejaVuSans.ttf',20)
NAMES={'node':'Bloom Node','hive':'Hive (Bloom Heart)'};V={'wide':'the whole structure, every turret firing','side':'one turret from the side, firing','front':'one turret from the front','muzzle':'one turret from above and behind'}
for nm in NAMES:
  ims=[[Image.open(f'{D}/{t}_{nm}_{v}.png').convert('RGB') for t in('before','after')] for v in V]
  w,h=ims[0][0].size;S=Image.new('RGB',(w*2+30,(h+40)*len(V)+70),(9,12,18));g=ImageDraw.Draw(S)
  g.text((12,10),f'Driftgate: Planetfall (persistent test) · Brood spitter turrets · {NAMES[nm]}',font=fb,fill=(230,232,236))
  g.text((12,46),'BEFORE (twin-barrel gun, bolts)',font=fr,fill=(200,160,150));g.text((w+30+12,46),'AFTER (spitter, spat globs)',font=fr,fill=(160,220,150))
  for i,v in enumerate(V):
    y=70+i*(h+40);g.text((12,y+6),V[v],font=fr,fill=(150,158,170));S.paste(ims[i][0],(0,y+36));S.paste(ims[i][1],(w+30,y+36))
  S.save(f'{OUT}/spitters_{nm}_before_after.png');print(f'{OUT}/spitters_{nm}_before_after.png',S.size)
