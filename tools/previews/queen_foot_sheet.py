# Boarding the Brood Queen, the on-foot art (tools/queen_foot.py): preview sheets.  python3 queen_foot_sheet.py OUTDIR [defenders|queen|insides]
# Writes foot_defenders.png (Mite, Spitter, Warrior, Royal Guard beside a 1.8 m boarding soldier, with how each moves),
# foot_queen.png (the Queen on foot in her chamber: the boss) and foot_insides.png (corridor, membrane door, acid pool, her
# chamber dry and flooded). Preview only: nothing here is in the game. Drawn by render_beyond's software renderer (no browser).
import math,sys,os,textwrap
import numpy as np
D=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,D);sys.path.insert(0,os.path.join(D,'..'))
import render_beyond as RB
from render_beyond import rgb,FAC_HEX,rot
from PIL import Image,ImageDraw,ImageFont
import queen_foot as QF, queen as Q
from queen_foot import W,wrap,posed,place,join
out=sys.argv[1] if len(sys.argv)>1 else '.';which=sys.argv[2] if len(sys.argv)>2 else 'all'
os.makedirs(out,exist_ok=True)
# the Brood palette, with four more roles for the soldier (armour, undersuit, visor, trim)
_pal=RB.pal
def pal(fac):
    c,e=_pal(fac);return list(c)+[np.array([.6,.64,.7]),np.array([.17,.19,.24]),np.array([.3,.8,1.0]),np.array([1.,.62,.15])],list(e)+[0,0,.7,.4]
RB.pal=pal
def view(M,yaw,pitch,Wd,H,ppu=None,focus=None,fill=.9,ss=3):
    M=M if isinstance(M,W) else wrap(M);T=M.T;P=T.reshape(-1,3)
    c=np.array(focus,float) if focus is not None else (P.max(0)+P.min(0))/2
    if ppu is None:
        Pr=(P-c)@rot(math.radians(yaw),math.radians(pitch)).T;ppu=min(Wd/2/np.abs(Pr[:,0]).max(),H/2/np.abs(Pr[:,1]).max())*fill
    return RB.render(W(T-c,M.R),'brood',math.radians(yaw),math.radians(pitch),Wd,H,ppu,ss=ss,zbuf=True)
fb=lambda s:ImageFont.truetype('DejaVuSans-Bold.ttf',s);fr=lambda s:ImageFont.truetype('DejaVuSans.ttf',s)
F=tuple(int(v*255) for v in rgb(FAC_HEX['brood']));GR=(140,150,165);WH=(230,232,236);TX=(196,202,212)
def page(Wd,H,title,sub):
    bg=Image.new('RGB',(Wd,H),(9,12,18));g=ImageDraw.Draw(bg)
    for y in range(H):g.line([(0,y),(Wd,y)],fill=(9+int(6*y/H),12+int(8*y/H),18+int(12*y/H)))
    g.text((24,18),title,font=fb(24),fill=WH);g.text((24,50),sub,font=fr(14),fill=GR);return bg,g
def para(g,x,y,text,width,font=None,fill=TX,lh=18):
    font=font or fr(13)
    for ln in textwrap.wrap(text,width):g.text((x,y),ln,font=font,fill=fill);y+=lh
    return y
def block(g,x,y,head,lines,width=74):
    g.text((x,y),head,font=fb(17),fill=F);y+=26
    for k,t in lines:
        if k:g.text((x,y),k,font=fb(13),fill=WH);y+=18
        y=para(g,x,y,t,width)+5
    return y
def paste(bg,im,x,y):bg.paste(im,(x,y),im)
SOL=wrap(QF.soldier())
oa=lambda a:(-math.sin(math.radians(a)),math.cos(math.radians(a)),0)      # the axis a jaw at angle a round +z opens about

# ---------------------------------------------------------------- the defenders
MI=QF.mite();SP=QF.spitter();WA=QF.warrior();RG=QF.royal_guard()
POSE={
 'mite':{'jaw0':[('r',oa(90),50)],'jaw1':[('r',oa(210),50)],'jaw2':[('r',oa(330),50)],'leg0':[('r',(1,0,0),35)],'leg1':[('r',(1,0,0),35)],'leg2':[('r',(1,0,0),-30)],
         'body':[('r',(1,0,0),-22),('t',(0,.35,0))],'_all':1},
 'spitter':{'trunk':[('r',(1,0,0),-14)],'sac':[('s',1.3)],'snout':[('r',(1,0,0),-24)],'leg0':[('r',(0,0,1),8)],'leg3':[('r',(0,0,1),8)]},
 'warrior':{'hood':[('r',oa(90),28)],'scytheL':[('r',oa(205),34)],'scytheR':[('r',oa(335),34)],'legFL':[('r',(1,0,0),-24)],'legRR':[('r',(1,0,0),-20)],'legFR':[('r',(1,0,0),22)],'legRL':[('r',(1,0,0),20)]},
 'guard':{'armL':[('r',(1,0,0),-62)],'lanceL':[('r',(1,0,0),-20)],'armR':[('r',(1,0,0),22)],'lanceR':[('r',(1,0,0),30)],'leg0':[('r',(1,0,0),-14)],'leg2':[('r',(1,0,0),12)],'leg3':[('r',(1,0,0),-10)]},
}
def mite_leap():
    # the leap moves the whole mite: jaws and legs go up with the body
    M=posed(MI,{k:v for k,v in POSE['mite'].items() if k not in ('body','_all')})
    R=QF._rot((1,0,0),-22);pv=np.array([0,.34,0]);return W((M.T-pv)@R.T+pv+[0,.38,0],M.R)
DEF=[
 ('MITE','swarm · weak · fast · melee',MI,mite_leap(),'%.2f m to its shell, %.1f m across the legs',
  [('The design','A bladder that grew legs: one of her crown\'s armoured sacs in small (a glowing sac under three cracked bone plates) on a chitin belly, three legs, her three hooked jaws round a glowing gullet. Knee high; they come a dozen at a time.'),
   ('How it moves','Parts: body, sac, 3 legs, 3 jaws. RUN: a three-beat scuttle, each leg swinging about its hip a third of a cycle after the last, the body bobbing and yawing. ATTACK: a leap (the two front legs fold back, the body pitches up) with the three jaws thrown open, snapping shut on the hit. DEATH: the sac bursts (it shrinks to nothing, the plates fall), legs curl under, the glow goes out.')]),
 ('SPITTER','ranged acid that strips armour · holds back in cover',SP,posed(SP,POSE['spitter']),'%.2f m tall, %.1f m across',
  [('The design','One of her girdle\'s polyps, walked off: a banded trunk on four short rib-legs webbed to it like a small gown, a big ACID SAC at its throat between two bone clasps (the thing to shoot), a dark head with three tines, a long snout with a glowing three-toothed tip.'),
   ('How it moves','Parts: 4 legs (each with its web), trunk, sac, snout. WALK: a slow shuffle, diagonal legs lifting in pairs, the trunk swaying. IN COVER: the legs splay and the trunk sinks to half height behind a rib stump. SPIT: the trunk rears back, the sac swells for half a second (the tell), the snout whips up and forward and the tip flares. DEATH: the sac bursts and the trunk folds; it could leave a small acid puddle where it fell.')]),
 ('WARRIOR','heavy carapace · scythe charges · shrugs off grenades',WA,posed(WA,POSE['warrior']),'%.2f m at the tines, %.1f m wide',
  [('The design','A walking Great Maw. A barrel of banded chitin under four overlapping mantle plates on four pillar legs; in front a glowing throat ringed by her three jaws: the top one a broad HOOD, the two lower ones grown long into its scythes. Tines down its back, a short webbed train.'),
   ('How it moves','Parts: body, hood, 2 scythes, 4 legs. WALK: a heavy four-beat, diagonal legs together, the body rocking. CHARGE: head low, the three jaws thrown wide open, the throat brightening as it comes; on the hit the scythes scissor shut across the target. GRENADE: it drops the hood over its throat and turns its plates to the blast. DEATH: the front legs buckle first, the jaws fall open, the throat goes dark.')]),
 ('ROYAL GUARD','elite · only near her chamber · flanks, falls back hurt, returns',RG,posed(RG,POSE['guard']),'%.2f m to the spire, %.1f m across the train',
  [('The design','The Queen in small: an upright body leaning a little forward, a crown of tines and a spire over two armoured shoulder sacs, a girdle of polyps, a three-jawed face on its breast, a webbed train, two long lance arms. Taller than the Warrior and slender: rank reads from the crown.'),
   ('How it moves','Parts: body (with crown and train), 2 arms, 2 lances, 4 legs. WALK: it strides on four ribs of its own gown, so the body glides level and upright, the train trailing; it sidesteps as easily as it advances (the flank). ATTACK: a lance thrust, arm then lance straightening, left and right in turn. HURT: the shoulder sacs dim, it backs away behind crossed lances; when they glow again it returns. DEATH: the sacs burst, the spire droops, it sinks onto its train.')]),
]
def defenders():
    C0,CW,RH,TW=520,360,400,620;Wd=24+C0+CW*3+TW;H=84+RH*4+330+30
    bg,g=page(Wd,H,'Driftgate Planetfall · Boarding the Queen: her defenders on foot (preview, not in the game)',
              'tools/queen_foot.py · grown in the approved Queen\'s language: armoured sacs, three jaws round a throat, a girdle of polyps, a gown of webbed bone ribs · original designs, generated in code')
    for k,h in enumerate(('beside a 1.8 m boarding soldier (one scale down this column)','side','front','attack pose')):g.text((24+(0 if k==0 else C0+CW*(k-1))+8,80),h,font=fr(12),fill=GR)
    for r,(name,tag,M,A,dim,txt) in enumerate(DEF):
        y=96+RH*r;Mw=wrap(M);P=Mw.T.reshape(-1,3);hi=P.max(0);lo=P.min(0)
        g.line([(16,y-4),(Wd-16,y-4)],fill=(30,36,48))
        sc=join(place(Mw,(hi[0]*.2,0,0)),place(SOL,(lo[0]-.75,0,.3)))
        if name=='MITE':sc=join(sc,place(Mw,(1.1,0,-.5),.9),place(Mw,(.75,0,.8),-.7))
        paste(bg,view(sc,-38,14,C0,RH-20,ppu=92,focus=(-.3,1.45,0)),24,y)
        paste(bg,view(Mw,-90,0,CW,RH-30),24+C0,y);paste(bg,view(Mw,0,0,CW,RH-30),24+C0+CW,y);paste(bg,view(A,-48,12,CW,RH-30),24+C0+CW*2,y)
        x=24+C0+CW*3+14;g.text((x,y+8),name,font=fb(22),fill=F);g.text((x+g.textlength(name,font=fb(22))+12,y+15),tag,font=fr(13),fill=GR)
        g.text((x,y+38),(dim%(hi[1],hi[0]-lo[0]))+' · %d triangles'%len(Mw.T),font=fr(13),fill=WH)
        yy=y+64
        for kk,t in txt:g.text((x,yy),kk,font=fb(13),fill=WH);yy=para(g,x,yy+18,t,88)+6
    # the line-up at one scale
    y=96+RH*4;g.line([(16,y-4),(Wd-16,y-4)],fill=(30,36,48));g.text((24,y+4),'The garrison at one scale (side on; the Queen on foot is 12 m: see foot_queen.png)',font=fb(15),fill=WH)
    items=[SOL]+[wrap(MI)]*3+[wrap(SP),wrap(WA),wrap(RG)];gap=[1.0,1.0,1.0,1.4,3.4,3.9];x=0;parts=[]
    names=[(0,'boarding soldier 1.8 m')]
    for k,M in enumerate(items):
        parts.append(place(M,(0,0,x)));
        if k<len(gap):x-=gap[k]
    paste(bg,view(join(*parts),-90,0,Wd-48,290,ppu=84,focus=(0,1.55,x/2+1.4)),24,y+24)
    g.text((24,H-24),'Preview only. Each creature is built from rigid parts with a pivot (queen_foot.py, M.parts), as the game\'s on-foot figures are; the attack poses on this sheet are those parts swung.',font=fr(12),fill=GR)
    bg.save(os.path.join(out,'foot_defenders.png'));print('foot_defenders.png',[(d[0],len(d[2].T)) for d in DEF])

# ---------------------------------------------------------------- the Queen on foot
def queen():
    QH=QF.queen_heart();Qw=wrap(QH);n=len(Qw.T)
    QA=posed(QH,{'jaw0':[('r',oa(90),32)],'jaw1':[('r',oa(210),32)],'jaw2':[('r',oa(330),32)]})
    Wd=2320;H=84+900+560+470+40
    bg,g=page(Wd,H,'Driftgate Planetfall · Boarding the Queen: the Queen on foot, the living heart of the ship (preview, not in the game)',
              'tools/queen_foot.py queen_heart() · 12 m to the spire, about 13 m across her rooted gown · %d triangles · the same crowned figure as the hull she wears, rooted in her chamber\'s floor'%n)
    crowd=join(Qw,place(SOL,(-3.2,0,8.6),.5),place(SOL,(-1.8,0,9.4),.2),place(SOL,(3.6,0,9.0),-.4),place(wrap(RG),(10.5,0,4.5),-.5),place(wrap(RG),(-7.4,0,5.0),.6),place(wrap(WA),(8.8,0,-.5),-.9),place(wrap(MI),(1.2,0,8.2),.3),place(wrap(MI),(2.1,0,7.5),-.2))
    paste(bg,view(crowd,-32,13,1180,900,ppu=58,focus=(0,5.9,1.0)),14,84)
    g.text((30,90),'In her chamber, 3/4 front: three boarding soldiers (1.8 m), two Royal Guard, a Warrior and two Mites at her feet',font=fr(13),fill=GR)
    for k,(nm,yw,pt) in enumerate((('side',-90,0),('front',0,0),('3/4 rear',-150,14),('from above',0,70))):
        x=1200+(k%2)*400;y=84+(k//2)*450;paste(bg,view(Qw,yw,pt,400,430),x,y);g.text((x+10,y+6),nm,font=fr(12),fill=GR)
    x=2010;y=96
    y=block(g,x,y,'What she is',[('','She cannot be the 650 m hull: that is the body she wears. This is the Queen herself, at the far end of the longest boarding in the game: 12 m of her, rooted. The crown of four armoured sacs between tines and a spire, the three-jawed Great Maw on her breast, the girdle of twelve spitters and the birthing mouths round her hips are the hull\'s own, in small. Her gown is not a train here: nine bone ribs run out and down into the floor, webbed between, open in front over her HEART.')],44)
    y=block(g,x,y+6,'How she moves',[('','Rooted: she never walks. She turns at the waist (about 50 degrees each way) to follow you, leans forward to strike, rears back to roar. The three jaws open and snap (each on its knuckle); the girdle\'s spitters each aim; the crown sacs and the heart pulse; the cisterns swell; the gown\'s webs shiver when she is hit. Death: the crown sacs burst in turn, the jaws fall open, she sags forward on her roots and the glow drains down the veins to the floor.')],44)
    # close-ups
    y0=84+900;g.line([(16,y0-4),(Wd-16,y0-4)],fill=(30,36,48))
    S=QF.HEART_K;hp=lambda p:(np.array(p,float)-[0,QF.YF,0])*S
    cl=[('Phase 1 · acid: the Maw thrown open',QA,-28,6,hp([0,-.15,.5]),78,'the three jaws spread and the throat spits a stream; the twelve girdle spitters fire in turn. Break the four crown sacs (each a target) to end the phase'),
        ('The crown: four armoured sacs',Qw,-35,28,hp([0,.62,0]),78,'the hull\'s bladders in small, 1 m across, each clasped by two claws: her armour on foot. Cracked open by fire, as outside'),
        ('Phase 2 · a birthing mouth at her hip',Qw,-55,-8,hp([.4,-.3,.2]),95,'with the crown broken she calls the Royal Guard out of the cells round the wall (foot_insides.png) and closes her jaws over her breast; mites drop from the six birthing mouths at her hips'),
        ('Phase 3 · the heart and a cistern',Qw,-22,5,hp([.3,-.52,.5]),72,'she tears the two acid cisterns at her flanks and the chamber floods; her heart, a glowing sac in a cage of five ribs at her foot, is the last target, reached from the high ground')]
    for k,(t,M,yw,pt,fo,ppu,cap) in enumerate(cl):
        x=14+k*573;paste(bg,view(M,yw,pt,560,440,ppu=ppu,focus=fo),x,y0+4);g.text((x+12,y0+448),t,font=fb(15),fill=F);para(g,x+12,y0+470,cap,84,fr(12),GR,16)
    # beside the hull she wears
    y1=y0+560;g.line([(16,y1-4),(Wd-16,y1-4)],fill=(30,36,48));g.text((24,y1+4),'The same creature: the Queen on foot beside the hull she wears (the approved ship model, tools/queen.py, drawn to the same height; the hull is about 650 m)',font=fb(15),fill=WH)
    ship=wrap(Q.queen(0));P=ship.T.reshape(-1,3);ship=W((ship.T-[0,P[:,1].min(),0])*(12/(P[:,1].max()-P[:,1].min())),ship.R)
    for k,(M,yw,lab) in enumerate(((Qw,-38,'on foot · 12 m'),(ship,-38,'her hull'),(Qw,-90,'on foot, side'),(ship,-90,'her hull, side'))):
        x=24+k*400;paste(bg,view(M,yw,10 if yw==-38 else 0,390,410),x,y1+30);g.text((x+10,y1+30),lab,font=fr(12),fill=GR)
    x=1650;y=y1+34
    y=block(g,x,y,'Triangles and parts',[('','%d triangles (budget 20,000). Named parts with pivots: jaw0-2, sac0-3 (crown), spit0-11 (girdle), heart, cisternL/R; the waist turn and the lean would split the body at the girdle when she is built for the game.'%n),
        ('Phases are a proposal','The design says only "acid, calling the Royal Guard, a last phase that floods the chamber"; which organ is the target in each phase is this sheet\'s suggestion, to be agreed.'),
        ('Originality','An upright crowned figure in a rooted gown with a three-jawed breast: her own ship in small, not a copy of any other game\'s or film\'s creature.')],88)
    g.text((24,H-24),'Preview only. Original design, generated in code from tools/brood.py and tools/queen.py parts; no outside asset.',font=fr(12),fill=GR)
    bg.save(os.path.join(out,'foot_queen.png'));print('foot_queen.png',n)

# ---------------------------------------------------------------- her insides
def insides():
    Wd=2320;H=84+600+560+900+40
    bg,g=page(Wd,H,'Driftgate Planetfall · Boarding the Queen: her insides (concept sheet, not in the game)',
              'tools/queen_foot.py corridor(), door(), acid_pool(), chamber() · near walls cut away · the soldiers are 1.8 m · no locks, keys, robots or consoles: ribs, skin, creep and acid')
    # corridor
    cor=QF.corridor();M=QF.Cr(9);QF.cover_stump(M,-1.5,9.2,1.15,.6,1);QF.cover_stump(M,1.3,4.6,1.0,.55,3)
    sc=join(cor,M,place(SOL,(.5,0,1.3),0),place(SOL,(-.8,0,.4),.15),place(wrap(MI),(.2,0,4.0),3.1),place(wrap(MI),(-1.2,0,5.2),2.8),place(wrap(MI),(1.4,0,6.3),3.4),place(wrap(SP),(-1.4,0,10.4),3.14),place(wrap(WA),(.5,0,13.3),3.14))
    paste(bg,view(sc,-62,17,1380,560,ppu=74,focus=(0,1.9,8)),14,84)
    g.text((30,90),'A gullet (corridor), 5 m wide: creep floor, a bone rib every 2 m, skin between the ribs',font=fb(15),fill=F)
    para(g,30,112,'Mites come down the floor, a Spitter holds behind a rib stump (cover is cyst mounds ringed by rib stumps), a Warrior waits at the far end. Light is the glowing sacs hung between the ribs and the veins in the wall. Creep floors slow you (the flesh floor everywhere; pale pustules mark the thickest).',150,fr(12),GR,16)
    # acid pool
    ap=QF.acid_pool();sc=join(ap,place(SOL,(-2.6,.32,.5),1.57),place(SOL,(-4.2,0,1.6),1.2),place(wrap(SP),(3.6,0,1.2),-1.9))
    paste(bg,view(sc,-25,30,900,540,ppu=80,focus=(0,.5,0)),1406,100)
    g.text((1420,90),'An acid pool',font=fb(15),fill=F);para(g,1420,112,'A sunken glowing basin in the creep with a rim of bone knuckles; the acid eats armour. One rib lies across it as a bridge: the safe way, and a place to be caught by a Spitter.',120,fr(12),GR,16)
    # doors
    y0=84+600;g.line([(16,y0-4),(Wd-16,y0-4)],fill=(30,36,48))
    for k,(st,t,cap) in enumerate((('closed','Membrane door · closed','taut skin in three lobes meeting at a pucker (the Maw\'s three-fold seam), veined with glow, in a rib frame'),
                                   ('cut','Cut with the torch','the trace line burns a slot through it: scorched edges that glow, the rest of the skin still taut'),
                                   ('blown','Blown with charges','torn to ragged flaps round the frame, scraps on the floor beyond: loud, and the whole doorway is open'))):
        d=QF.door(st);sc=join(d,place(SOL,(-.2 if st!='closed' else -2.6,0,1.5 if st=='closed' else (.1 if st=='cut' else -1.6)),3.14 if st!='blown' else 3.14,1.0))
        x=14+k*500;paste(bg,view(sc,-28,8,490,440,ppu=104,focus=(-.3,1.75,0)),x,y0+4);g.text((x+12,y0+450),t,font=fb(15),fill=F);para(g,x+12,y0+472,cap,72,fr(12),GR,16)
    x=1540;y=y0+10
    y=block(g,x,y,'For the room planner (a proposal)',[
        ('A style set','One more entry in IW_SETS ("queen"): walls of banded chitin low and thin flesh high, no trim; the floor creep; no ceiling panels, a roof spine; lamps are glowing sacs in the Brood green; dressing is rib arches every 2 m, wall veins, cyst-and-stump cover in place of crates.'),
        ('Doors','A door kind "membrane" in place of bulk/lock/key: the torch traces a line as on a bulkhead; a charge blows it. No door console: the stand point is the pucker.'),
        ('Hazards','Acid pools as floor props with a damage zone; creep as the floor itself (slow).'),
        ('Lighting','Dark, lit from the sacs and the acid: green light from below at pools and in her chamber.')],100)
    # chamber
    y1=y0+560;g.line([(16,y1-4),(Wd-16,y1-4)],fill=(30,36,48))
    QH=wrap(QF.queen_heart())
    def scene(flood):
        ch=QF.chamber(flood);it=[ch,QH]
        for k,a in enumerate(QF.POD_A):
            o=QF.od(math.radians(a))*15.6;it.append(place(QF.guard_pod(open_=flood and k%2==0),o,0))
        for a,h in ((228,1.2),(270,1.3),(312,1.2)):
            o=QF.od(math.radians(a));M=QF.Cr(3);p0=(o*1.3*.98+[0,h+.42-QF.YF,0])*QF.HEART_K*[1,.86,1];p0=np.array([o[0]*7.4,11.2 if h>1.25 else 10.4,o[2]*7.4+.4])
            M.tube([p0,(p0+[0,17.5,0])/2+[0,2.5,0]+o*1.5,np.array([o[0]*2.5,17.3,o[2]*2.5])],[.3,.3,.34],6,lambda i,j,n,p:(QF.ACC,.6+.1*(i%2)),cap0=False,cap1=False);it.append(M)
        y=.75 if flood else 0
        if not flood:
            it+=[place(SOL,(-1.5,0,15.5),3.1),place(SOL,(.6,0,14.6),3.1),place(SOL,(2.2,0,15.8),3.1),place(wrap(RG),(3.5,0,12.3),-2.9),place(wrap(RG),(-12,0,5.5),2.0),place(wrap(RG),(6.5,0,11.5),-2.8)]
        else:
            o=QF.od(math.radians(45))*12.6;it+=[place(SOL,o+[0,1.35,0],-2.4),place(SOL,o+[.9,1.3,-.5],-2.4)];o=QF.od(math.radians(135))*12.6;it+=[place(SOL,o+[0,1.35,0],2.4)]
        return join(*it)
    paste(bg,view(scene(False),-30,24,1400,860,ppu=31,focus=(0,9.4,0)),14,y1+10)
    g.text((30,y1+8),'Her chamber, 34 m across: the far end of the boarding',font=fb(15),fill=F)
    para(g,30,y1+30,'She stands rooted at its middle inside a ring moat of acid crossed by three rib bridges. Six Royal Guard cells stand against the wall (her chrysalis in small). Four raised bone mounds are the high ground. The wall\'s ribs lean in to a ring at the roof, where the cords from her back are tied.',118,fr(12),GR,16)
    paste(bg,view(scene(True),-30,30,880,600,ppu=20,focus=(0,8.6,0)),1424,y1+10)
    g.text((1430,y1+8),'The last phase: the chamber flooded',font=fb(15),fill=F)
    para(g,1430,y1+30,'She tears her cisterns: acid rises 0.75 m over the whole floor. Only the four mounds (and her own roots) stand clear; the bridges go under. Half the guard cells have opened.',110,fr(12),GR,16)
    block(g,1440,y1+640,'Sizes',[('','Chamber 34 m across, 17 m to the roof ring; moat 1.6 m wide, 8 m out from her; mounds 4 m across, 1.3 m high; guard cells 3.8 m tall. Corridor 5 m wide, 3.9 m high. Door 3.4 m wide, 3.3 m high.')],104)
    g.text((24,H-24),'Preview only. Original designs, generated in code; no outside asset. Nothing here is wired into the game.',font=fr(12),fill=GR)
    bg.save(os.path.join(out,'foot_insides.png'));print('foot_insides.png')
if which in ('all','defenders'):defenders()
if which in ('all','queen'):queen()
if which in ('all','insides'):insides()
