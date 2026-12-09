# The corvette's eleven shared module pods, each on a socket, in one line's colours. Usage: python3 corvette_pods_sheet.py OUT.png [fac]
import math,sys,os
sys.path.insert(0,os.path.dirname(__file__))
import render_beyond as RB
from PIL import Image,ImageDraw,ImageFont
from hulls import Mesh
from corvette import PODS,mount,_socket
RB.FAC_HEX['fh_amber']='#f0b24a';RB.HULL['fh_amber']=[.6,.61,.62]
NOTE={'armour':'+25% hull and shields','mining':'Four mining drones','weapons':'Turret: flak, cannon or laser · a seat','hangar':'2 fighters or 4 drones','troops':'Marines: ground sites, boarding','cargo':'Hold space',
      'payload':'Torpedoes, missiles or mines','intel':'Scan, intercepts, mobile beacon','stealth':'Cloak (breaks on firing)','smuggling':'Looks like a Cargo Bay on purpose',
      'booster':'Speed, boost, turn','tender':'Repairs and rearms friends','prospector':'Gas bands, planet extraction sites'}
def main(out,fac='halcyon',ppu=150):
    cols,cw,ch=4,400,330;rows=(len(PODS)+cols-1)//cols;W=cols*cw+40;Hh=90+rows*ch+30
    bg=Image.new('RGB',(W,Hh),(9,12,18));g=ImageDraw.Draw(bg);fb=lambda s:ImageFont.truetype('DejaVuSans-Bold.ttf',s);fr=lambda s:ImageFont.truetype('DejaVuSans.ttf',s)
    g.text((24,18),'Driftgate Beyond · Corvette module pods',font=fb(24),fill=(230,232,236))
    g.text((24,50),'One set for every line, in that line\'s colours (Halcyon shown) · each bolts onto any of the three sockets · same footprint, up to .42 tall',font=fr(14),fill=(140,150,165))
    F=tuple(int(v*255) for v in RB.rgb(RB.FAC_HEX[fac]))
    for i,(k,(nm,fn)) in enumerate(PODS.items()):
        M=Mesh(9);mount(M,_socket,(0,0,0),(0,1,0));mount(M,fn,(0,.03,0),(0,1,0))
        x0,y0=20+(i%cols)*cw,90+(i//cols)*ch;g.rectangle([x0,y0,x0+cw-12,y0+ch-12],outline=(30,36,48))
        im=RB.render(M,fac,math.radians(-40),math.radians(28),cw-20,ch-80,ppu,zbuf=True);bg.paste(im,(x0+4,y0+4),im)
        g.text((x0+14,y0+ch-70),nm,font=fb(18),fill=F);g.text((x0+14,y0+ch-42),NOTE.get(k,''),font=fr(12),fill=(150,156,168))
    bg.save(out);print('wrote',out,bg.size)
if __name__=='__main__':main(sys.argv[1] if len(sys.argv)>1 else 'corvette_pods.png',*(sys.argv[2:3]))
