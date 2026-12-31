import sys,os,base64,io,json
from playwright.sync_api import sync_playwright
from PIL import Image
def im(u): return Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')
def down(i,k): return i.convert('RGBa').resize((round(i.width/k),round(i.height/k)),Image.LANCZOS).convert('RGBA')
class Rr:
    def __enter__(s):
        s.p=sync_playwright().start();s.b=s.p.chromium.launch(executable_path=os.environ.get('CHROME'),args=["--use-gl=angle","--use-angle=swiftshader","--enable-webgl","--ignore-gpu-blocklist"]);s.g=s.b.new_page()
        s.g.on('pageerror',lambda e:print('ERR',e));s.g.on('console',lambda m:'GL Driver' in m.text or print('C',m.text[:300]))
        s.g.goto('http://localhost:5056/r.html');s.g.wait_for_function("document.title=='ok'",timeout=60000);return s
    def __exit__(s,*a): s.b.close();s.p.stop()
    def __call__(s,f,*a): return im(s.g.evaluate("([f,a])=>three[f](...a)",[f,list(a)]))
