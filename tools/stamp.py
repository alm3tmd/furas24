# يختم أي صورة بعلامة دبوس فرص (بدون نص): python3 tools/stamp.py input.jpg output.jpg
import sys
from PIL import Image
src=Image.open(sys.argv[1]).convert('RGBA')
wm=Image.open(__file__.rsplit('/',2)[0]+'/brand/watermark-3000x3000.png').convert('RGBA')
s=max(src.width,src.height)/3000; wm=wm.resize((int(3000*s),int(3000*s)),Image.LANCZOS)
x=(wm.width-src.width)//2; y=(wm.height-src.height)//2
src.alpha_composite(wm.crop((x,y,x+src.width,y+src.height)))
src.convert('RGB').save(sys.argv[2],quality=92)
