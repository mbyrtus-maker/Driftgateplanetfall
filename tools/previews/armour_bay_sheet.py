# Preview sheet for the Corvette's Armour Bay pod (corvette.py p_armour, 9 Dec 2026): the pod from four angles, beside the
# Troop, Cargo and Weapons pods at the same scale in two lines' colours, and fitted on two corvettes.
# Usage: python3 armour_bay_sheet.py OUT.png
import math,sys,os
sys.path.insert(0,os.path.dirname(__file__))
import render_beyond as RB
from PIL import Image,ImageDraw,ImageFont
from hulls import Mesh
from corvette import PODS,mount,_socket,mastiff,egret
def pod(k):
    M=Mesh(9);mount(M,_socket,(0,0,0),(0,1,0));mount(M,PODS[k][1],(0,.03,0),(0,1,0));return M
def main(out):
    cw,ch=430,300;W=40+4*cw;H0=84;H1=H0+ch+30;H2=H1+2*ch+30;Hh=H2+470+40
    bg=Image.new('RGB',(W,Hh),(9,12,18));g=ImageDraw.Draw(bg);fb=lambda s:ImageFont.truetype('DejaVuSans-Bold.ttf',s);fr=lambda s:ImageFont.truetype('DejaVuSans.ttf',s)
    g.text((24,18),'Driftgate Planetfall · Corvette module pod: Armour Bay',font=fb(24),fill=(230,232,236))
    g.text((24,50),'+25% hull, +25% shield capacity, 4% less hull damage, mass 3 · stepped slabs, lapped skirts, glacis plates, a shield projector on the roof',font=fr(14),fill=(140,150,165))
    A=pod('armour')
    for i,(lab,yaw,pit,fac) in enumerate((('Front quarter',-40,28,'halcyon'),('Rear quarter',140,28,'halcyon'),('From above',0,89,'varkesh'),('Side',-90,6,'varkesh'))):
        x0=20+i*cw;g.rectangle([x0,H0,x0+cw-12,H0+ch-12],outline=(30,36,48))
        im=RB.render(A,fac,math.radians(yaw),math.radians(pit),cw-20,ch-60,230,zbuf=True);bg.paste(im,(x0+4,H0+4),im)
        g.text((x0+14,H0+ch-46),lab+' · '+fac.capitalize(),font=fb(14),fill=tuple(int(v*255) for v in RB.rgb(RB.FAC_HEX[fac])))
    for r,fac in enumerate(('halcyon','ostrova')):
        F=tuple(int(v*255) for v in RB.rgb(RB.FAC_HEX[fac]))
        for i,k in enumerate(('armour','troops','cargo','weapons')):
            x0,y0=20+i*cw,H1+r*ch;g.rectangle([x0,y0,x0+cw-12,y0+ch-12],outline=(30,36,48))
            im=RB.render(pod(k),fac,math.radians(-40),math.radians(28),cw-20,ch-60,170,zbuf=True);bg.paste(im,(x0+4,y0+4),im)
            g.text((x0+14,y0+ch-46),PODS[k][0]+(' (new)' if k=='armour' else '')+' · '+fac.capitalize(),font=fb(14),fill=F)
    for i,(fac,nm,fn,fit) in enumerate((('varkesh','Mastiff',mastiff,('armour','armour','armour')),('halcyon','Egret',egret,('armour','troops','cargo')))):
        x0=20+i*2*cw;F=tuple(int(v*255) for v in RB.rgb(RB.FAC_HEX[fac]));g.rectangle([x0,H2,x0+2*cw-12,H2+458],outline=(30,36,48))
        im=RB.render(fn(fit),fac,math.radians(-38),math.radians(26),2*cw-20,410,112,zbuf=True);bg.paste(im,(x0+4,H2+4),im)
        g.text((x0+14,H2+426),nm+' fitted: '+(', '.join(PODS[p][0] for p in fit) if len(set(fit))>1 else 'three '+PODS[fit[0]][0]+'s'),font=fb(14),fill=F)
    g.text((24,Hh-28),'Same footprint as every pod (1.15 x .56); the Armour Bay stands .36 tall with its projector, the Troop Bay .37, the Cargo Bay .40.',font=fr(12),fill=(110,118,130))
    bg.save(out);print('wrote',out,bg.size)
if __name__=='__main__':main(sys.argv[1] if len(sys.argv)>1 else 'armour_bay.png')
