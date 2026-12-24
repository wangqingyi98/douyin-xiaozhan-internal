import os,sys,json,math
import numpy as np
from scipy.ndimage import distance_transform_edt,gaussian_filter
# Rose red, berry, lilac, ivory. Fixed digital palette (approximate, sRGB).
hexcol='ff9184 88e0fa 43c9ec 8fbffb 7642bd d8c4f5 c7a4ed 96b1f4 9a42b8 45248b dbe5ff ccc5e4 fbcfe6 fa99bd f54c9b d92a82 ffe7e3 ffd5ec ffb7d7 ffe1f1 fff5fa ad1539 f96078 592637 ffa0b3 e58193 fdfbff 261c2d f5e6f5 fff7d6 b3d6cf'.split()
hexcol='ff9283 8bdcf7 4bc6ec 82b8f3 7143b3 d7c2f1 b89ae3 8daaf2 9740ac 472586 d1e1ff cdc9eb ffd4ec f883b1 f44899 da237c ffe5dd e968c9 c60a57 ff96bf ffebda ffcfe6 ffbdd7 ffe3f2 fff5fb ad1439 f36577 542535 ffa0b9 df7c91 fffbff 261c28 f2e1f0 fff5d5 aad1c7'.split()
palette=np.array([[int(c[i:i+2],16)/255 for i in [0,2,4]] for c in hexcol]+[[0,0,0]],np.float32)
def smooth(x):return (3.-2*x)*x*x
def mix(a,b,v):return a+(b-a)*v
def clamp(v):return max(0,min(v,1))
def camera(t,static=False):
 if static:
    return np.array([0.,0.,77.5,0.315,-.061])
 keys=np.array([
  [0,-11.5,-1.,9.6,.67,-.18],
  [1.34,-11.5,-1.,12.0,.62,-.16],
  [2.02,-10,-1,25,.5,-.13],
  [3.48,-2,1,64.,.344,-.09],
  [4.8,0,0,76.5,.26,-.064],
  [7.18,0,0,76.5,.225,-.024],
  [8.45,0,0,74.5,.254,-.03],
  [9.28,0,0,78,.26,-.027],
  [13.4,0,0,78,.26,-.027],
  [14.94,0,0,76,.313,-.066],
  [16,0,.05,75,.326,-.071]])
 from scipy.interpolate import PchipInterpolator
 return PchipInterpolator(keys[:,0],keys[:,1:],axis=0)(t)
def layout(which):
    g=np.load(('table' if which=='wink' else 'open')+'.npy')
    ny,nx=g.shape
    y,x=np.where(g<35); ci=g[y,x]
    px=x+.5-nx*.5; py=y+.5-ny*.5
    rng=np.random.default_rng(42709)
    # First few beads form the cheek / red contour. Then we work around the piece by color groups.
    points=np.stack((px,py),1)
    first=np.where((ci==25)&(np.abs(py)<4)&(np.abs(px+9)<6))[0]
    def travel(m,start):
        pending=set(m.tolist())
        seq=[]
        while len(pending):
            ii=np.fromiter(pending,dtype=int)
            dist=np.sum((points[ii]-start)**2,1)
            arg=ii[np.argmin(dist)]
            start=points[arg]
            seq.append(int(arg));pending.remove(arg)
        return seq
    first=travel(first,[-8.4,0])[:7]
    order=first.copy()
    for c in (25,31,27,5,6,23,30,24,28,29,19,14,13,18,22,21,20,16,32,33,34,1,2,3,7,10,11,26,4,8,9,12,17,15,0):
        ids=np.where(ci==c)[0]
        ids=np.array([i for i in ids if i not in first],int)
        if len(ids):
            order.extend(travel(ids,points[order[-1]]))
    assert len(order)==len(x)==len(set(order))
    ts=np.zeros(len(x));ts[order[:7]]=.28+np.arange(7)*.18
    ts[order[-4:]]=8.14+np.arange(4)*.16
    v=np.linspace(0,1,len(x)-11)
    ts[order[7:-4]]=1.5+6.56*(.32*v**.54+.50*v+.18*(1-(1-v)**.51))
    # high-quality signed distance for film profile and continuous fused silhouette
    data=np.empty((ny,nx,4),dtype='f4')
    data[:,:,:3]=palette[g];data[:,:,3]=100
    data[y,x,3]=ts
    mask=np.pad(g<35,3)
    sp=14
    m=np.repeat(np.repeat(mask,sp,0),sp,1).astype(np.float32)
    soft=gaussian_filter(m,.25*sp)
    sdf=(distance_transform_edt(soft>.475)-distance_transform_edt(soft<=.475))/sp
    sdf=gaussian_filter(sdf,1.05)
    side=sdf.astype('f4')
    return data,side,points[order[:7]],points[order[-4:]]
if __name__=='__main__':
 for name in ('open','wink'):
    p=layout(name); print(name,p[2],p[3],p[0].shape)
