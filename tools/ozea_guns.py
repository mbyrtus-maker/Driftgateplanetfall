# Packs four guns of Ozea Studio's "Low Poly Sci-Fi Modular Weapons Pack D-007" (pistol, SMG, assault rifle, shotgun) into
# src/persist/1721_ozgundata.js for the on-foot guns of the persistent test copy (1724_ozguns.js draws them; 15 Dec 2026).
#
# LICENCE: the pack is used under Ozea Studio's licence (bought by Matt): use in a game is allowed, but the pack and its
# FBX/OBJ/BLEND files, original or modified, may not be redistributed or shared. THE SOURCE PACK IS NOT IN THIS REPOSITORY and
# must never be copied into it (no OBJ, MTL, FBX, BLEND or pack image, and no OBJ-like text export). This tool reads the pack
# from a folder given on the command line and writes only the game's own packed form: vertices quantised to 0.05 mm, triangle
# indices and one colour role a triangle, gzipped and base64'd in a generated data file.
#
#   python3 -I tools/ozea_guns.py /path/to/Pack_SciFi_D_007_V1.0
#
# Each gun is turned to the game's frame (muzzle +z, up +y, x to the gun's left; the pack has the muzzle at -x) and keeps the
# pack's own origin (the top of the pistol grip) and size (metres). Roles: 0 light metal, 1 body (the pack's dark blue-grey),
# 2 black, 3 accent (the pack's orange: the faction colour in game), 4 lit (the pack's cyan). The magazine (the shotgun's
# pump) is a second part: its triangles carry 16 on top of the role, so the game can draw the magazine as the gun's cell.
import sys,os,json,gzip,base64,struct
GUNS={'pistol':'SM_Pistol','smg':'SM_SMG','rifle':'SM_Assault_Rifle','shotgun':'SM_Shotgun'}
# by the materials' own colours, so a renamed material still lands in the right role
def role(kd,ke):
  if max(ke)>.2:return 4
  mx,mn=max(kd),min(kd)
  if mx>.3 and (mx-mn)/mx>.5:return 3
  if mx>.5:return 0
  if mx<.005:return 2
  return 1
def mtl(path):
  M={};cur=None
  for l in open(path,encoding='utf8'):
    p=l.split()
    if not p:continue
    if p[0]=='newmtl':cur=M[p[1]]={'Kd':(0,0,0),'Ke':(0,0,0)}
    elif p[0] in('Kd','Ke') and cur is not None:cur[p[0]]=tuple(map(float,p[1:4]))
  return {k:role(v['Kd'],v['Ke']) for k,v in M.items()}
def sub(a,b):return(a[0]-b[0],a[1]-b[1],a[2]-b[2])
def cross(a,b):return(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def dot(a,b):return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
# a face of any number of sides (some of the pack's are concave, up to 64 sides) cut into triangles by clipping ears
def ears(ix,V):
  n=len(ix)
  if n==3:return[tuple(ix)]
  N=[0,0,0]
  for i in range(n):
    a,b=V[ix[i]],V[ix[(i+1)%n]];N[0]+=(a[1]-b[1])*(a[2]+b[2]);N[1]+=(a[2]-b[2])*(a[0]+b[0]);N[2]+=(a[0]-b[0])*(a[1]+b[1])
  l=dot(N,N)**.5 or 1;N=(N[0]/l,N[1]/l,N[2]/l)
  u=cross(N,(1,0,0) if abs(N[0])<.9 else (0,1,0));l=dot(u,u)**.5;u=(u[0]/l,u[1]/l,u[2]/l);w=cross(N,u)
  P=[(dot(V[i],u),dot(V[i],w)) for i in ix];idx=list(range(n));out=[]
  ar=lambda a,b,c:(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
  guard=0
  while len(idx)>3 and guard<10000:
    guard+=1;m=len(idx);done=False
    for k in range(m):
      i0,i1,i2=idx[(k-1)%m],idx[k],idx[(k+1)%m];a,b,c=P[i0],P[i1],P[i2]
      if ar(a,b,c)<=1e-12:continue
      ok=True
      for j in idx:
        if j in(i0,i1,i2):continue
        p=P[j]
        if ar(a,b,p)>=-1e-12 and ar(b,c,p)>=-1e-12 and ar(c,a,p)>=-1e-12:ok=False;break
      if ok:out.append((ix[i0],ix[i1],ix[i2]));idx.pop(k);done=True;break
    if not done:
      # a flat or doubled corner: drop it and go on
      k=min(range(m),key=lambda k:abs(ar(P[idx[(k-1)%m]],P[idx[k]],P[idx[(k+1)%m]])));idx.pop(k)
  if len(idx)==3:out.append((ix[idx[0]],ix[idx[1]],ix[idx[2]]))
  return out
def gun(d,name):
  R=mtl(os.path.join(d,name+'.mtl'));V=[];T=[];Rl=[];mat=None;part=0
  for l in open(os.path.join(d,name+'.obj'),encoding='utf8'):
    p=l.split()
    if not p:continue
    if p[0]=='v':x,y,z=map(float,p[1:4]);V.append((z,y,-x))
    elif p[0]=='o':part=16 if ('Magazine' in p[1] or 'Pump' in p[1]) else 0
    elif p[0]=='usemtl':mat=p[1]
    elif p[0]=='f':
      ix=[int(s.split('/')[0]) for s in p[1:]];ix=[i-1 if i>0 else len(V)+i for i in ix]
      for t in ears(ix,V):
        a,b,c=V[t[0]],V[t[1]],V[t[2]];n=cross(sub(b,a),sub(c,a))
        if dot(n,n)<1e-18:continue
        T.append(t);Rl.append(R[mat]|part)
  return V,T,Rl
def main():
  if len(sys.argv)<2:sys.exit(__doc__ or 'usage: python3 -I tools/ozea_guns.py /path/to/Pack_SciFi_D_007_V1.0')
  d=sys.argv[1]
  if os.path.isdir(os.path.join(d,'02_EXPORT','OBJ')):d=os.path.join(d,'02_EXPORT','OBJ')
  U=20000;meta={};blob=b''
  for k,name in GUNS.items():
    V,T,Rl=gun(d,name);q=[]
    for v in V:q+=[max(-32767,min(32767,round(c*U))) for c in v]
    lo=[min(v[i] for v in V) for i in range(3)];hi=[max(v[i] for v in V) for i in range(3)]
    meta[k]={'nv':len(V),'nt':len(T),'lo':[round(x,4) for x in lo],'hi':[round(x,4) for x in hi]}
    blob+=struct.pack('<%dh'%len(q),*q)+struct.pack('<%dH'%(len(T)*3),*[i for t in T for i in t])+bytes(Rl)
    print(k,'verts',len(V),'tris',len(T),'lo',meta[k]['lo'],'hi',meta[k]['hi'],'roles',[Rl.count(r)+Rl.count(r|16) for r in range(5)],'part2',sum(1 for r in Rl if r&16))
  gz=base64.b64encode(gzip.compress(blob,9,mtime=0)).decode()
  out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src','persist','1721_ozgundata.js')
  open(out,'w').write(
    "// The on-foot guns' models, in the persistent test copy only (15 Dec 2026). GENERATED by tools/ozea_guns.py: do not edit by\n"
    "// hand, rerun it. The pistol, SMG, assault rifle and shotgun of Ozea Studio's \"Low Poly Sci-Fi Modular Weapons Pack D-007\",\n"
    "// used under Ozea Studio's licence; the source pack is not in this repository (the licence forbids sharing the pack or its\n"
    "// FBX/OBJ/BLEND files, original or modified: never add them here). This is the game's own packed form: OZGD.g per gun the\n"
    "// vertex and triangle counts and its box (metres; muzzle +z, up +y, the origin at the top of the pistol grip); OZGD.gz\n"
    "// (gzip, base64) per gun in that order: vertices (3 x int16, 1/OZGD.u m), triangles (3 x uint16), a byte a triangle (the\n"
    "// colour role 0 light metal, 1 body, 2 black, 3 accent, 4 lit; +16: the magazine or pump).\n"
    "const OZGD="+json.dumps({'u':U,'g':meta},separators=(',',':'))[:-1]+",gz:'"+gz+"'};\n")
  print('wrote',os.path.normpath(out),'raw',len(blob),'gz b64',len(gz))
main()
