"""Compile stroke coordinates from the embedded tiles, without distributing model weights.
Usage: python tools/portrait_strokes.py path/to/model.onnx
Detector: deepghs/anime_eye_detection, eye_detect_v1.0_n/model.onnx.
Dependencies: numpy and opencv-python. Optional --boxes reads cached detections.
"""
import argparse, base64, json
from pathlib import Path
import cv2 as cv
import numpy as np

ROOT = Path(__file__).resolve().parents[1]/'games'/'cappuccino'

def detect(net, im):
    net.setInput(cv.dnn.blobFromImage(im,1/255,(640,640),swapRB=True))
    out=net.forward()[0].T
    eyes=[]
    for x,y,w,h,p,*_ in sorted(out[out[:,4]>.18].tolist(),key=lambda t:-t[4]):
        if 100<y<525 and 55<x<585 and all((x-a)**2+(y-b)**2>max(70,.65*w)**2 for a,b,*_ in eyes):
            eyes.append([x,y,w,h,p])
    return [[round(t*.45) for t in e[:4]]+[round(e[-1],2)] for e in eyes[:2]]

def eyelid(gray,box,slope):
    x,y,w,h,_=box
    # Fit a curved seam to the darkest lash pixels, accounting for head tilt.
    w=max(16,min(56,w))
    h=max(6,min(38,h))
    t=np.linspace(-1,1,21)
    xx=x+t*w*.54
    yy=y+slope*(xx-x)+h*(.30*t*t-.38)
    offsets=np.arange(-8,9)
    samples=np.clip(np.rint(yy[:,None]+offsets).astype(int),0,287)
    ink=gray[samples,np.clip(xx.round().astype(int),0,287)[:,None]]
    costs=ink+offsets**2*2.1
    penalty=(offsets[:,None]-offsets)**2*6
    back=[]
    for i in range(1,len(t)):
        c=costs[i-1]+penalty
        costs[i]+=c.min(axis=1)
        back.append(c.argmin(axis=1))
    j=costs[-1].argmin()
    for i in range(len(t)-1,-1,-1):
        yy[i]+=offsets[j]
        if i:j=back[i-1][j]
    yy[1:-1]=(yy[:-2]+2*yy[1:-1]+yy[2:])/4
    return np.column_stack((xx,yy))[::2].round().astype(int).tolist()

def curves(im,eyes):
    gray=cv.cvtColor(im,cv.COLOR_BGR2GRAY)
    eyes=sorted(e for e in eyes if e[-1]>=.3 and 65<e[1]<224 and 7<=e[2]<70)
    slope=0
    if len(eyes)==2:
        a,b=eyes
        slope=np.clip((b[1]-a[1])/max(1,b[0]-a[0]),-.65,.65)
    # Split long edge chains at reversals, intersections, and the rim.
    edges=cv.Canny(cv.GaussianBlur(gray,(5,5),1.15),32,78)
    for x,y,w,h,_ in eyes:
        edges[y-h//2-6:y+h//2+7,max(0,x-w//2-4):x+w//2+5]=0
    chains=[]
    for c in cv.findContours(edges,cv.RETR_LIST,cv.CHAIN_APPROX_NONE)[0]:
        if len(c)<32:continue
        pts=cv.approxPolyDP(c,1.7,False).reshape(-1,2).astype(float)
        if len(pts)<2:continue
        vec=np.diff(pts,axis=0)
        vec/=np.maximum(.01,np.linalg.norm(vec,axis=1)[:,None])
        turns=np.flatnonzero((vec[:-1]*vec[1:]).sum(1)<-.12)+1
        cuts=np.unique(np.r_[0,turns,len(pts)-1])
        for l,r in zip(cuts,cuts[1:]):
            p=pts[l:r+1]
            # Clip long straight segments too, not just their endpoints.
            dense=np.vstack([np.linspace(a,b,max(2,int(np.linalg.norm(b-a)/4)),endpoint=False) for a,b in zip(p,p[1:])]+[p[-1:]])
            valid=np.linalg.norm(dense-144,axis=1)<126
            for i,j in np.flatnonzero(np.diff(np.r_[False,valid,False])).reshape(-1,2):
                q=dense[i:j]
                span=np.linalg.norm(q[0]-q[-1])
                if span<28:continue
                length=np.linalg.norm(np.diff(q,axis=0),axis=1).sum()
                if length>span*2.4 or length>265:continue
                chains.append((q,length))
    result=[]
    used=[]
    # Prefer two separate locks above the eyes, a side lock and a cheek/jaw.
    for label,anchor in [('发丝',(109,84)),('发丝',(180,86)),('侧缘',(69,145)),('下颌线',(144,216))]:
        best=0
        for q,length in chains:
            dist=np.linalg.norm(q.mean(0)-anchor)
            if dist>88:continue
            if any((np.linalg.norm(q[:,None]-other,axis=2).min(1)<12).mean()>.26 for other in used):continue
            score=min(length,145)*np.exp(-.5*(dist/53)**2)
            if score>best:best=score;selected=q
        if best<18:continue
        q=selected
        used.append(q)
        if (q[0,0]>q[-1,0] if label=='下颌线' else q[0,1]>q[-1,1]):q=q[::-1]
        q=cv.approxPolyDP(q.astype(np.float32),1.2,False).reshape(-1,2)
        result.append([label,q.round().astype(int).tolist()])
    for e in eyes:
        result.append(['眼线',eyelid(gray,e,slope)])
    return result

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('model',nargs='?')
    parser.add_argument('--boxes')
    args=parser.parse_args()
    if args.boxes:boxes=list(map(json.loads,Path(args.boxes).read_text().splitlines()))
    else:net=cv.dnn.readNetFromONNX(args.model)
    records=json.loads((ROOT/'portraits.js').read_text(encoding='utf8').split('=',1)[1].strip().rstrip(';'))
    data={}
    for i,r in enumerate(records):
        buf=base64.b64decode(r['image'].split(',')[1])
        im=cv.imdecode(np.frombuffer(buf,np.uint8),cv.IMREAD_COLOR)
        data[r['record_no']]=curves(im,boxes[i] if args.boxes else detect(net,im))
    from collections import Counter
    print(Counter(len(s) for s in data.values()),Counter(sum(k=='眼线' for k,p in s) for s in data.values()))
    print('sparse', [k for k,v in data.items() if len(v)<3])
    (ROOT/'strokes.js').write_text('const portraitStrokes='+json.dumps(data,ensure_ascii=False)+';\n',encoding='utf8')
