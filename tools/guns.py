# Builds src/data/gunpk.html: the Kenney Blaster Kit guns (CC0, tools/kits/kenney-blaster-kit) for the walk look (9 Dec 2026).
# Each gun is turned to face +z with its grip down, centred on its grip (the hand), scaled so its length is 1, and
# every triangle gets a paint region from the kit's colour map: 0 light metal, 1 mid metal, 2 dark, 3 accent (faction colour).
# The game (898_walkguns.js) builds a mesh per gun and livery. Usage: python3 tools/guns.py
import sys,os,json,numpy as np
sys.path.insert(0,os.path.dirname(__file__));import gltf_read
from PIL import Image
K=os.path.join(os.path.dirname(__file__),'kits','kenney-blaster-kit');NAMES='abcdefghijklmnopqr'
def q2m(q):
  x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def nmat(n):
  if 'matrix' in n:return np.array(n['matrix']).reshape(4,4).T
  M=np.eye(4);M[:3,:3]=q2m(n.get('rotation',[0,0,0,1]))@np.diag(n.get('scale',[1,1,1]));M[:3,3]=n.get('translation',[0,0,0]);return M
TEX=np.array(Image.open(os.path.join(K,'Textures','colormap.png')).convert('RGB'))/255.
def region(c):
  mx,mn=c.max(),c.min();s=(mx-mn)/max(mx,1e-3)
  if s>.3 and mx>.25:return 3
  if mx>.6:return 0
  if mx>.3:return 1
  return 2
def gun(path):
  d,acc=gltf_read.load(path);P=[];R=[]
  def walk(i,M0):
    n=d['nodes'][i];M=M0@nmat(n)
    if 'mesh' in n:
      for pr in d['meshes'][n['mesh']]['primitives']:
        p=acc(pr['attributes']['POSITION']).astype(float);p=(np.c_[p,np.ones(len(p))]@M.T)[:,:3]
        ix=acc(pr['indices']).reshape(-1,3) if 'indices' in pr else np.arange(len(p)).reshape(-1,3)
        uv=acc(pr['attributes']['TEXCOORD_0']);h,w=TEX.shape[:2]
        for t in ix:
          c=TEX[np.clip((uv[t,1].mean()%1*h).astype(int),0,h-1),np.clip((uv[t,0].mean()%1*w).astype(int),0,w-1)];P.append(p[t]);R.append(region(c))
    for ch in n.get('children',[]):walk(ch,M)
  for r in d['scenes'][d.get('scene',0)]['nodes']:walk(r,np.eye(4))
  P=np.array(P);V=P.reshape(-1,3)
  # the grip is the lowest part; the muzzle is the far end from it
  lo=V[V[:,1]<V[:,1].min()+.06];gz=lo[:,2].mean();zc=(V[:,2].max()+V[:,2].min())/2
  if gz>zc:P[:,:,2]*=-1;P[:,:,0]*=-1;V=P.reshape(-1,3);lo=V[V[:,1]<V[:,1].min()+.06];gz=lo[:,2].mean()
  ln=V[:,2].max()-V[:,2].min()
  # hand: at the grip's z, just under the body (the grip's top)
  gr=V[np.abs(V[:,2]-gz)<.05];yb=np.percentile(V[:,1],35)
  o=np.array([0,yb,gz]);P=(P-o)/ln;V=P.reshape(-1,3)
  mz=V[:,2].max();tip=V[V[:,2]>mz-.03];muz=[0,float(tip[:,1].mean()),float(mz)]
  q=np.round(P.reshape(-1,3)*2000).astype(int)
  return {'v':q.flatten().tolist(),'r':R,'muz':[round(x,3) for x in muz],'tail':round(float(V[:,2].min()),3),'w':round(float(np.ptp(V[:,0])),3),'h':[round(float(V[:,1].min()),3),round(float(V[:,1].max()),3)]}
out={}
for c in NAMES:
  out[c]=gun(os.path.join(K,'blaster-%s.glb'%c))
s=json.dumps(out,separators=(',',':'))
open(os.path.join(os.path.dirname(__file__),'..','src','data','gunpk.html'),'w').write('<script type="application/json" id="gunpk">'+s+'</script>\n')
print('guns',len(out),'tris',sum(len(g['r']) for g in out.values()),'bytes',len(s))
for c,g in out.items():print(c,g['muz'],g['tail'],g['w'],g['h'],np.bincount(g['r'],minlength=4).tolist())
