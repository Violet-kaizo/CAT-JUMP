import glob,sys
from PIL import Image,ImageDraw
rows=[]
for w in sys.argv[1].split(','):
    f=sorted(glob.glob(f'frames/*-{w}.jpg'))
    im=Image.new('RGB',(150*8,267))
    for i in range(8): im.paste(Image.open(f[min(len(f)-1,int(i*len(f)/8)+1)]).resize((150,267)),(i*150,0))
    ImageDraw.Draw(im).text((4,4),w,fill=(255,255,0));rows.append(im)
s=Image.new('RGB',(1200,267*len(rows)))
for i,r in enumerate(rows):s.paste(r,(0,i*267))
s.save('chk.png')
