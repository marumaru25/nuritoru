from r import *
import os,re,sys
from PIL import ImageFilter
# 使い方：art/ で `npm i three` と `python3 -m http.server 5056` をしてから `python3 build.py`（c0〜c3 t h w g で一部だけ、props で障害物・アイコンも）
O='../img';PROPS='props' in sys.argv
def mask(i):
    a=i.convert('RGB').split()[0]; m=Image.new('RGBA',i.size,(255,255,255,0)); m.putalpha(Image.composite(a,Image.new('L',i.size,0),i.split()[3])); return m
def edge(o,w): # 外側だけに、やわらかい茶色の線
    e=o.split()[3].filter(ImageFilter.GaussianBlur(w)).point(lambda v:max(0,min(255,int((v-40)*4))));l=Image.new('RGBA',o.size,'#7d5148');l.putalpha(e);l.alpha_composite(o);return l
def sv(i,n,q=88): i.save(f'{O}/{n}.webp',quality=q,method=6,alpha_quality=90)
meta={}
WHAT=sys.argv[1:] or ['c0','c1','c2','c3','t','h','w','g','k']
with Rr() as r:
    r.g.evaluate('three.line(false)')
    P=144;SZ=5.28;NT=15
    for k in range(4):
        if f'c{k}' not in WHAT: continue
        b=r('sheet','char',k,16,7,P*2,SZ,False);m=mask(r('sheet','char',k,16,7,P*2,SZ,True))
        sv(down(edge(b,2.2),2),f'c{k}');sv(down(m,4),f'c{k}m',70)
    if 't' in WHAT:
        b=r('sheet','tool',0,16,NT,P*2,SZ,False);m=mask(r('sheet','tool',0,16,NT,P*2,SZ,True));sv(down(edge(b,2.2),2),'t');sv(down(m,4),'tm',70)
    H=512
    if 'h' in WHAT: # 大きい顔と体：よこ=表情、たて=キャラ
        A=Image.new('RGBA',(H*5,H*4));B=Image.new('RGBA',(H*5//2,H*2))
        for y in range(4):
            for x in range(5):
                a=('char',y,['idle','blink','happy','sad','go'][x])
                A.paste(down(edge(r('hero',*a,H*2,False),4.5),2),(x*H,y*H));B.paste(down(mask(r('hero',*a,H*2,True)),4),(x*H//2,y*H//2))
        sv(A,'h',90);sv(B,'hm',75)
    if 'w' in WHAT: # ht=大きいブキ（腕つき）、w=えらぶ札
        A=Image.new('RGBA',(H*NT,H));B=Image.new('RGBA',(H*NT//2,H//2));C=Image.new('RGBA',(256*NT,170));D=C.copy()
        for x in range(NT):
            A.paste(down(edge(r('hero','tool',x,'',H*2,False),4.5),2),(x*H,0));B.paste(down(mask(r('hero','tool',x,'',H*2,True)),4),(x*H//2,0))
            i=edge(r('hero','tool',x,'bare',1536,False),6);m=mask(r('hero','tool',x,'bare',1536,True));q=i.getbbox();k=max((q[2]-q[0])/244,(q[3]-q[1])/160)
            for o,w in ((C,i),(D,m)): w=down(w.crop(q),k);o.paste(w,(x*256+128-w.width//2,85-w.height//2))
        sv(A,'ht',90);sv(B,'htm',75);sv(C,'w',90);sv(D,'wm',80)
    if 'g' in WHAT: # しかけ：ジャンプ台、ワープ缶、風船、投げたヨーヨー
        r.g.evaluate('three.line(true)');A=Image.new('RGBA',(1024,256));B=A.copy()
        for x,n in enumerate(['tramp','warp','ball','yoyo']): A.paste(down(r('icon',n,768,False),3),(x*256,0));B.paste(down(mask(r('icon',n,768,True)),3),(x*256,0))
        sv(A,'g',90);sv(B,'gm',80)
    if 'k' in WHAT: # サブと必殺のアイコン（13列×4段。並びは index.html の icS・icX）
        r.g.evaluate('three.line(true)');A=Image.new('RGBA',(192*13,192*4));B=A.copy()
        for n in range(50): q=(n%13*192,n//13*192);A.paste(down(r('kit',n,576,False),3),q);B.paste(down(mask(r('kit',n,576,True)),3),q)
        sv(A,'k',90);sv(B,'km',80)
    if not PROPS: sys.exit()
    r.g.evaluate('three.line(true)')
    I=Image.new('RGBA',(256*5,256));J=Image.new('RGBA',(256*5,256))
    for x,n in enumerate(['bomb','star','drop','can','spill']): I.paste(down(r('icon',n,768,False),3),(x*256,0));J.paste(down(mask(r('icon',n,768,True)),3),(x*256,0))
    sv(I,'i',90);sv(J,'im',80)
    g=open('../index.html').read();walls=[json.loads(x) for x in re.findall(r'walls:(\[\[.*?\]\])',g)]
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
