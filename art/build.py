from r import *
import os,re,sys
O='/home/claude/nuritoru/img';os.makedirs(O,exist_ok=True)
def mask(i):
    a=i.convert('RGB').split()[0]; m=Image.new('RGBA',i.size,(255,255,255,0)); m.putalpha(Image.composite(a,Image.new('L',i.size,0),i.split()[3])); return m
def sv(i,n,q=88): i.save(f'{O}/{n}.webp',quality=q,method=6,alpha_quality=90)
meta={}
with Rr() as r:
    P=144;SZ=5.28
    for k in range(4):
        rows=[]
        b=r('sheet','char',k,16,7,P*2,SZ,False);m=mask(r('sheet','char',k,16,7,P*2,SZ,True))
        sv(down(b,2),f'c{k}');sv(down(m,4),f'c{k}m',70)
    b=r('sheet','tool',0,16,4,P*2,SZ,False);m=mask(r('sheet','tool',0,16,4,P*2,SZ,True));sv(down(b,2),'t');sv(down(m,4),'tm',70)
    H=512;A=Image.new('RGBA',(H*4,H*5));B=Image.new('RGBA',(H*2,H*5//2));tb=[]
    for y in range(5):
        for x in range(4):
            a=('char',y,['idle','blink','happy','sad'][x]) if y<4 else ('tool',x,'')
            i=down(r('hero',*a,H*2,False),2);A.paste(i,(x*H,y*H));B.paste(down(mask(r('hero',*a,H*2,True)),4),(x*H//2,y*H//2))
            if y==4: b=i.getbbox();tb.append([b[0],b[1],b[2]-b[0],b[3]-b[1]])
    sv(A,'h',90);sv(B,'hm',75);meta['TB']=tb
    I=Image.new('RGBA',(256*5,256));J=Image.new('RGBA',(256*5,256))
    for x,n in enumerate(['bomb','star','drop','can','spill']): I.paste(down(r('icon',n,768,False),3),(x*256,0));J.paste(down(mask(r('icon',n,768,True)),3),(x*256,0))
    sv(I,'i',90);sv(J,'im',80)
    g=open('/home/claude/nuritoru.html').read();walls=[json.loads(x) for x in re.findall(r'walls:(\[\[.*?\]\])',g)]
    SS=3;meta['PR']=[]
    for t,ws in enumerate(walls):
        sizes=[];
        for w in ws:
            if w[2:] not in sizes:sizes.append(w[2:])
        ims=[down(r('prop',t,a,b,k+t*7,6),2) for k,(a,b) in enumerate(sizes)]
        W=max(i.width for i in ims);y=0;d={}
        at=Image.new('RGBA',(W,sum(i.height for i in ims)))
        for (a,b),i in zip(sizes,ims): at.paste(i,(0,y));d[f'{a}x{b}']=y;y+=i.height
        sv(at,f'p{t}',90);meta['PR'].append(d)
json.dump(meta,open('meta.json','w'));print(meta)
