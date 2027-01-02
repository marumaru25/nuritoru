import sys,re
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(a[:80],c)
    s=s.replace(a,b)
rep('<title>ヌリトル</title>','<title>ヌリトル3D</title>')
rep('<meta property="og:title" content="ヌリトル">','<meta property="og:title" content="ヌリトル3D">')
rep('content="https://marumaru25.github.io/nuritoru/"','content="https://marumaru25.github.io/nuritoru/3d/"')
rep('href="icon.png?v=4"','href="../icon.png?v=4"',2)
rep('<canvas id="gl"></canvas><canvas id="cv"></canvas>','<canvas id="gl"></canvas><canvas id="g3"></canvas><canvas id="cv"></canvas>')
rep("e.src=`img/${n}.webp?v=7`","e.src=`../img/${n}.webp?v=7`")
rep("const PAGE_URL='https://marumaru25.github.io/nuritoru/';","const PAGE_URL='https://marumaru25.github.io/nuritoru/3d/';")
# 床シェーダーを取り出して3D側にも渡す
a=s.index('sh(gl.FRAGMENT_SHADER,`')+len('sh(gl.FRAGMENT_SHADER,')
b=s.index('`));',a)+1
fs=s[a:b]
s=s[:a]+'FS0'+s[b:]
rep("const cv=$('cv'),g=cv.getContext('2d')","const FS0="+fs+";self.FLOOR_FS=FS0.replace('varying vec2 u;','varying vec2 wp;').replace('vec2 w=V.xy+u*vec2(360.,V.w)*V.z;','vec2 w=wp;');\nconst cv=$('cv'),g=cv.getContext('2d')")
assert 'varying vec2 u;' in fs and 'vec2 w=V.xy+u*vec2(360.,V.w)*V.z;' in fs
# 3Dキャラのときは2Dの体を描かない
rep("const body=(p,col,row)=>{const S1=","let NOB=false;const body=(p,col,row)=>{if(NOB)return;const S1=")
rep("const arm=(p,col,b)=>g.drawImage(","const arm=(p,col,b)=>NOB||g.drawImage(")
rep("if(p.me){el(g,p.x,p.y+11,19,11,","if(p.me&&!NOB){el(g,p.x,p.y+11,19,11,")
rep("el(g,p.x+4,p.y+13,14,6,'rgb(36 26 46/.3)',0);const hz=","if(!NOB)el(g,p.x+4,p.y+13,14,6,'rgb(36 26 46/.3)',0);const hz=")
rep("const draw1=()=>{const k=","const draw1=()=>{if(self.R3D&&R3D.ok){draw3();return}const k=")
draw3=open(sys.argv[3],encoding='utf-8').read()
rep("const draw=()=>{const a=random()*7",draw3+"\nconst draw=()=>{const a=random()*7")
rep("</script>\n</body>","</script>\n<script type=\"module\" src=\"r3d.js?v=1\"></script>\n</body>")
open(dst,'w',encoding='utf-8').write(s)
print('ok',len(s))
