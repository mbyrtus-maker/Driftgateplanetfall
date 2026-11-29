# Driftgate Beyond: the Freehold line's drone (preview, not in the model pack yet). First pass, 29 Nov 2026.
# The small guard and work craft that Freehold mining hulls and drone bays launch, at the size and proportions of the powers'
# drones in beyond_support.py (Aegis, Ward, Halo). In the Freehold language and unmanned: a stubby round pod with the
# ribbed drive collar, a sensor eye in a company ring where a canopy would be, rounded stub pylons whose round-sectioned blades reach forward
# past the nose (the Spur's, in small), a prong and a gun under the chin, a company band and panels.
# Usage: python3 beyond_freehold_drone.py OUT.png  renders it beside the three powers' drones at one scale.
import math,sys,os
sys.path.insert(0,os.path.dirname(__file__))
import numpy as np
from beyond_hulls import Mesh,LIGHT,MID,DARK,ACC,GLASS,GLOW,WIN,loft,box,plate,barrel,ring,DIA
from beyond_work import finish
import beyond_freehold as FH
def rowel():
    M=Mesh(231);C=lambda r,dy=0.0:FH.C(r,dy,n=12);pr=FH.PR(12)
    H=[(-.3,C(.1)),(-.16,C(.15)),(.1,C(.155)),(.28,C(.11,-.006)),(.37,C(.045,-.012))];loft(M,H,pr)
    # the drive collar, as FH.collar but light for a drone: a dark sleeve, three ribs, a company lip, a bell
    M.tube([(0,0,-.41),(0,0,-.4),(0,0,-.24)],[.085,.125,.125],10,lambda i,j,n,p:(DARK,1.05),cap0=False,cap1=True)
    for k in range(3):ring(M,(0,0,-.4+.16*(k+.5)/3),.129,.009,MID,seg=10,sides=4)
    ring(M,(0,0,-.24),.132,.008,ACC,seg=10,sides=4);M.vent((0,0,-.45),.092)
    FH.band(M,H,.17,.21,ACC);FH.band(M,H,-.1,.04,ACC,js=(2,4))
    ring(M,(0,-.012,.372),.05,.012,ACC,seg=12,sides=4);M.blob((0,-.012,.38),.042,WIN,sub=1,squash=(1,1,.7),noise=0)   # the sensor eye
    M.blob((0,.15,.02),.035,WIN,sub=1,squash=(1,.5,1.6),noise=0);ring(M,(0,.152,.02),.045,.008,MID,seg=10,sides=4,axis='y')   # a dorsal sensor
    for sx in (1,-1):
        # (29 Nov 2026, the user: "Round the pylons a little more") the stub pylon is a rounded oval-section arm, the blade a
        # round-sectioned boom with a rounded tail and a company tip; they were flat bevelled slabs
        E=lambda rx,ry,x:[(math.cos(a)*rx+sx*x,math.sin(a)*ry) for a in np.linspace(0,2*math.pi,10,endpoint=False)]
        M.tube([(sx*.1,0,-.09),(sx*.2,0,-.12),(sx*.3,0,-.15)],[(.115,.034),(.1,.03),(.085,.026)],10,lambda i,j,n,p:(MID,.96 if n[1]>-.2 else .85),cap0=False,cap1=True)
        M.tube([(sx*.15,.03,-.1),(sx*.25,.027,-.13)],[(.06,.008),(.05,.008)],8,lambda i,j,n,p:(ACC,.95))
        B=[(-.3,E(.012,.012,.3)),(-.24,E(.04,.036,.305)),(-.05,E(.045,.04,.31)),(.2,E(.036,.032,.305)),(.36,E(.018,.016,.3)),(.41,E(.004,.004,.298))]
        loft(M,B[:4],lambda i,j:(LIGHT,1.0) if j<5 else (MID,.9));loft(M,B[3:],(ACC,.95),cap0=False)
    FH.prong(M,0,-.13,.0,.36,.03,.03);barrel(M,(0,-.105,.05),.3,.012)
    return finish(M,.9,1.0)
FREEHOLD_DRONE=[('Rowel Drone','Drone',rowel)]
def sheet(out):
    import render_beyond as RB
    from PIL import Image,ImageDraw,ImageFont
    import beyond_support as BS
    RB.FAC_HEX['fh_amber']='#f0b24a';RB.HULL['fh_amber']=[.6,.61,.62]
    D=[(f,ln,[x for x in L if x[1]=='Drone'][0]) for f,ln,L in BS.SUPPORT]+[('fh_amber','Freehold line',FREEHOLD_DRONE[0])]
    cw,ch=380,300;W=cw*4+40;Hh=90+ch*2+30;bg=Image.new('RGB',(W,Hh),(9,12,18));g=ImageDraw.Draw(bg)
    fb=lambda s:ImageFont.truetype('DejaVuSans-Bold.ttf',s);fr=lambda s:ImageFont.truetype('DejaVuSans.ttf',s)
    g.text((24,18),'Driftgate Beyond · Drones: the powers and the Freehold line',font=fb(24),fill=(230,232,236))
    g.text((24,50),'One scale throughout · top: three-quarter view, bottom: from above and astern · Freehold panels in the founder\'s company colour (amber shown)',font=fr(13),fill=(140,150,165))
    for i,(fac,line,(nm,_,fn)) in enumerate(D):
        M=fn();x0=20+i*cw;F=tuple(int(v*255) for v in RB.rgb(RB.FAC_HEX[fac]))
        g.rectangle([x0,90,x0+cw-12,90+ch*2-12],outline=(30,36,48))
        im=RB.render(M,fac,math.radians(-38),math.radians(24),cw-20,ch-70,260,zbuf=True);bg.paste(im,(x0+4,94),im)
        g.text((x0+14,90+ch-66),nm,font=fb(18),fill=F);g.text((x0+14,90+ch-40),f'{line} · {len(M.T)} tris',font=fr(12),fill=(150,156,168))
        for k,(yw,p) in enumerate(((0,89),(142,20))):
            im=RB.render(M,fac,math.radians(yw),math.radians(p),(cw-20)//2,ch-40,170,zbuf=True);bg.paste(im,(x0+4+k*(cw-20)//2,90+ch),im)
    bg.save(out);print('wrote',out,bg.size)
if __name__=='__main__':sheet(sys.argv[1] if len(sys.argv)>1 else 'beyond_freehold_drone.png')
