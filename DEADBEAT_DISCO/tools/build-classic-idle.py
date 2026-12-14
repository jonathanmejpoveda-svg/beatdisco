#!/usr/bin/env python3
"""Prepare an experimental 8-frame idle from four user-supplied poses.
Requires numpy, OpenCV and Pillow. Four midpoint images are optical-flow
interpolations; the four key poses are not independently authored frames.
No original game assets are modified. Source alpha is retained.
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
root=Path(__file__).resolve().parents[1]
source=root/'art/referencias/poses.png'
out=root/'art/lote-01/idle'; out.mkdir(parents=True,exist_ok=True)
img=np.array(Image.open(source).convert('RGBA'))
if img.shape[:2]!=(1263,1246): raise ValueError('Reference dimensions changed')
W,H=256,352; pivot=(128,334)
keys=[]
for i in range(4):
    rgba=img[:320,i*311:(i+1)*311].copy()
    a=rgba[:,:,3]; n,labels,stats,_=cv2.connectedComponentsWithStats((a>20).astype(np.uint8),8)
    idx=1+np.argmax(stats[1:,4]); x,y,w,h,area=stats[idx]
    # Remove low-alpha dust detached from the figure without erasing interior holes.
    main=(labels==idx).astype(np.uint8); near=cv2.dilate(main,np.ones((3,3),np.uint8))
    rgba[:,:,3]=np.where(near,a,0)
    rgba[:,:,:3]=np.where(rgba[:,:,3:4]>0,rgba[:,:,:3],0)
    canvas=np.zeros((H,W,4),np.uint8)
    dx=pivot[0]-int(x+w/2);dy=pivot[1]-(y+h)
    # Copy the full source tile inside the normalized cell, clipped to canvas.
    x0=max(0,dx);y0=max(0,dy);x1=min(W,dx+rgba.shape[1]);y1=min(H,dy+rgba.shape[0])
    canvas[y0:y1,x0:x1]=rgba[y0-dy:y1-dy,x0-dx:x1-dx]
    keys.append(canvas)

def midpoint(a,b):
    # Bidirectional optical flow and premultiplied-alpha compositing. Artifacts
    # from the reference's inconsistent details still require manual cleanup.
    aa=a[:,:,3].astype(np.float32)/255;bb=b[:,:,3].astype(np.float32)/255
    def rgb_on_dark(v,alpha):return (v[:,:,:3].astype(np.float32)*alpha[:,:,None]).astype(np.uint8)
    ga=cv2.cvtColor(rgb_on_dark(a,aa),cv2.COLOR_RGB2GRAY);gb=cv2.cvtColor(rgb_on_dark(b,bb),cv2.COLOR_RGB2GRAY)
    fa=cv2.calcOpticalFlowFarneback(ga,gb,None,.5,4,23,5,7,1.5,0)
    fb=cv2.calcOpticalFlowFarneback(gb,ga,None,.5,4,23,5,7,1.5,0)
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    def warp(v,f):return cv2.remap(v,xx-.5*f[:,:,0],yy-.5*f[:,:,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
    ap=np.dstack((a[:,:,:3].astype(np.float32)*aa[:,:,None],aa*255));bp=np.dstack((b[:,:,:3].astype(np.float32)*bb[:,:,None],bb*255))
    blend=(warp(ap,fa)+warp(bp,fb))*.5;alpha=np.clip(blend[:,:,3],0,255);rgb=np.zeros((H,W,3),np.float32);np.divide(blend[:,:,:3]*255,alpha[:,:,None],out=rgb,where=alpha[:,:,None]>1)
    return np.dstack((np.clip(rgb,0,255).astype(np.uint8),alpha.astype(np.uint8)))
frames=[]
for i in range(4): frames.extend([keys[i],midpoint(keys[i],keys[(i+1)%4])])
sheet=Image.new('RGBA',(W*8,H),(0,0,0,0))
for i,arr in enumerate(frames):
    frame=Image.fromarray(arr,'RGBA');frame.save(out/f'idle_{i:02}.png');sheet.paste(frame,(i*W,0))
sheet.save(root/'assets/production/classic/idle.png')
print('Wrote 8 frames: four source key poses and four interpolated midpoints.')
