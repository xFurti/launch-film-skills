#!/usr/bin/env python3
"""Recover the exact cubic-bezier of moving dots in a speed-graph / motion reference.
usage: python3 track-easing.py video.mp4  (needs numpy, opencv-python-headless, scipy in a venv)
Prints per-quadrant start/end frame, duration and fitted bezier (RMSE)."""
import cv2, numpy as np, sys, json
from scipy.optimize import least_squares
cap=cv2.VideoCapture(sys.argv[1]); fps=cap.get(5); frames=[]
while True:
    ok,f=cap.read()
    if not ok: break
    frames.append(cv2.cvtColor(f,cv2.COLOR_BGR2GRAY))
H,W=frames[0].shape; print(W,H,fps,len(frames))
# panels: 2x2 within 1300x500. find dot = bright blob radius~? threshold >235 and area big
def dots(g):
    _,th=cv2.threshold(g,235,255,cv2.THRESH_BINARY)
    n,lab,st,cen=cv2.connectedComponentsWithStats(th)
    return [(cen[i][0],cen[i][1],st[i][4]) for i in range(1,n) if st[i][4]>250 and 0.8<st[i][2]/max(1,st[i][3])<1.25 and st[i][4]>0.6*st[i][2]*st[i][3]]
tracks={0:[],1:[],2:[],3:[]}
for i,g in enumerate(frames):
    for x,y,a in dots(g):
        q=(0 if x<W/2 else 1)+(0 if y<H/2 else 2)
        tracks[q].append((i,x,y))
res={}
def bez(t,p):
    x1,y1,x2,y2=p
    # solve x(s)=t
    s=np.clip(t.copy(),0,1)
    for _ in range(30):
        x=3*(1-s)**2*s*x1+3*(1-s)*s**2*x2+s**3-t
        dx=3*(1-s)**2*x1+6*(1-s)*s*(x2-x1)+3*s**2*(1-x2)
        s=np.clip(s-x/np.where(abs(dx)<1e-6,1e-6,dx),0,1)
    return 3*(1-s)**2*s*y1+3*(1-s)*s**2*y2+s**3
for q,tr in tracks.items():
    tr=np.array(tr); 
    # dedupe frames: keep one per frame (largest x if multiple)
    d={}
    for i,x,y in tr: d[int(i)]=x
    idx=np.array(sorted(d)); xs=np.array([d[i] for i in idx])
    # find movement segment: from last frame at min x to first frame at max x
    x0,x1=xs.min(),xs.max(); 
    mv=np.where((xs>x0+1)&(xs<x1-1))[0]
    if len(mv)<3: print(q,'no move'); continue
    a,b=mv[0]-1,mv[-1]+1
    t=(idx[a:b+1]-idx[a])/(idx[b]-idx[a]); p=(xs[a:b+1]-x0)/(x1-x0)
    fit=least_squares(lambda P: bez(t,P)-p,[0.4,0,0.6,1],bounds=([0,-1,0,0],[1,2,1,2]))
    res[q]=dict(start_frame=int(idx[a]),end_frame=int(idx[b]),dur_s=round((idx[b]-idx[a])/fps,3),bezier=[round(v,3) for v in fit.x],rmse=float(np.sqrt(np.mean(fit.fun**2))),
        samples=[[round(float(u),3),round(float(v),3)] for u,v in zip(t[::2],p[::2])])
for q in res: print(q,{k:v for k,v in res[q].items() if k!='samples'})
json.dump(res,open(sys.argv[2] if len(sys.argv)>2 else 'easing.json','w'),indent=1)
