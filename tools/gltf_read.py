import json,struct,numpy as np,os
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def load(path):
  if path.endswith('.glb'):
    b=open(path,'rb').read();l=struct.unpack('<I',b[12:16])[0];d=json.loads(b[20:20+l]);o=20+l;bl=struct.unpack('<I',b[o:o+4])[0];bufs=[b[o+8:o+8+bl]]
  else:
    d=json.load(open(path));bufs=[open(os.path.join(os.path.dirname(path),x['uri']),'rb').read() for x in d['buffers']]
  def acc(i):
    a=d['accessors'][i];v=d['bufferViews'][a['bufferView']];buf=bufs[v['buffer']];dt=CT[a['componentType']];n=NC[a['type']];off=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',0);isz=np.dtype(dt).itemsize*n
    if st and st!=isz:
      raw=np.frombuffer(buf,np.uint8,count=st*(a['count']-1)+isz,offset=off);out=np.stack([np.frombuffer(raw[k*st:k*st+isz].tobytes(),dt) for k in range(a['count'])])
    else: out=np.frombuffer(buf,dt,count=a['count']*n,offset=off).reshape(a['count'],n) if n>1 else np.frombuffer(buf,dt,count=a['count'],offset=off)
    if a.get('normalized'):out=out.astype(np.float32)/np.iinfo(dt).max
    return out
  return d,acc
