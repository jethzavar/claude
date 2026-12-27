from PIL import Image, ImageDraw
W,H=40,48
def base():
    im=Image.new('RGBA',(W,H)); 
    for y in range(H):
        for x in range(W):
            c=(167,123,255) if y<20 else (111,243,227)
            if 16<=y<24 and (x+y)%2==0: c=(111,243,227) if y<20 else (167,123,255)
            im.putpixel((x,y),c+(255,))
    return im
INK=(20,18,22)
# Aristoteles
im=base(); d=ImageDraw.Draw(im)
SK=(224,170,128);SKS=(186,124,92);SKH=(242,200,160);HA=(92,64,48);HAS=(60,40,30);HAH=(130,92,66)
CL=(244,241,234);CLS=(196,190,200);CLH=(255,255,255)
d.polygon([(2,47),(6,36),(14,32),(26,32),(34,36),(38,47)],fill=CL)
d.polygon([(26,32),(34,36),(38,47),(24,47),(20,38)],fill=CLS)
d.line([(13,34),(22,47)],fill=CLS); d.line([(27,34),(30,47)],fill=CLH)
d.rectangle((17,27,23,32),fill=SKS)
d.ellipse((12,9,28,28),fill=SK); d.ellipse((24,13,28,26),fill=SKS); d.ellipse((14,11,18,15),fill=SKH)
d.chord((12,7,28,22),180,360,fill=HA)
# curly hair (short, cap)
for (x,y) in [(13,10),(15,8),(17,7),(19,7),(21,7),(23,8),(25,9),(27,11),(12,13),(28,14),(14,9),(26,10)]:
    d.ellipse((x-1,y-1,x+1,y+1),fill=HA)
for (x,y) in [(15,8),(19,7),(23,8)]: im.putpixel((x,y),HAH+(255,))
d.rectangle((12,13,13,17),fill=HAS); d.rectangle((27,13,28,17),fill=HAS)
im.putpixel((11,18),SKS+(255,)); im.putpixel((29,18),SKS+(255,))
for x in (15,16,23,24): im.putpixel((x,16),HAS+(255,))
im.putpixel((16,18),INK+(255,)); im.putpixel((23,18),INK+(255,)); im.putpixel((15,18),(255,255,255,255)); im.putpixel((24,18),(255,255,255,255))
for p in [(20,19),(20,20),(21,21)]: im.putpixel(p,SKS+(255,))
# short curly beard
d.polygon([(13,21),(15,23),(17,23),(23,23),(25,23),(27,21),(27,25),(24,29),(20,30),(16,29),(13,25)],fill=HA)
for (x,y) in [(15,25),(18,27),(22,27),(25,25),(20,29)]: im.putpixel((x,y),HAH+(255,))
d.line([(18,25),(22,25)],fill=SKS)
d.rectangle((0,0,W-1,H-1),outline=INK)
im.resize((W*12,H*12),Image.NEAREST).save('aristoteles_480x576.png')
# silueta generica
im=base(); d=ImageDraw.Draw(im); S=(91,63,168); SH=(70,46,140)
d.polygon([(3,47),(7,36),(15,32),(25,32),(33,36),(37,47)],fill=S)
d.rectangle((17,26,23,33),fill=S); d.ellipse((12,8,28,28),fill=S); d.ellipse((22,10,28,27),fill=SH)
# question mark in pixels
q=["0110","1001","0001","0010","0100","0000","0100"]
for j,row in enumerate(q):
    for i,c in enumerate(row):
        if c=='1': im.putpixel((18+i,13+j),(217,255,59,255))
d.rectangle((0,0,W-1,H-1),outline=INK)
im.resize((W*12,H*12),Image.NEAREST).save('silueta_480x576.png')
