from PIL import Image, ImageDraw
W,H=40,48
im=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(im)
# palette
SKY1=(111,243,227);SKY2=(167,123,255);INK=(20,18,22)
SK=(224,170,128);SKS=(186,124,92);SKH=(242,200,160)
BE=(214,210,204);BES=(150,144,150);BEH=(244,241,234)
CL=(91,63,168);CLS=(58,38,120);CLH=(140,110,220)
# bg dithered sky
for y in range(H):
  for x in range(W):
    c=SKY2 if y<20 else SKY1
    if 16<=y<24 and (x+y)%2==0: c=SKY1 if y<20 else SKY2
    im.putpixel((x,y),c+(255,))
# halo
#nohalo
# shoulders / himation
d.polygon([(2,47),(6,36),(14,32),(26,32),(34,36),(38,47)],fill=CL)
d.polygon([(6,36),(14,32),(20,40),(12,47),(4,47)],fill=CLS)
d.line([(14,33),(24,47)],fill=CLH)
d.line([(26,33),(31,40)],fill=CLH)
# neck
d.rectangle((17,27,23,32),fill=SKS)
# head
d.ellipse((12,8,28,28),fill=SK)
d.ellipse((12,8,19,26),fill=SK)
d.ellipse((14,10,18,14),fill=SKH)
d.ellipse((24,12,28,26),fill=SKS)
# side hair (bald top)
d.rectangle((12,15,13,21),fill=BES); d.rectangle((27,15,28,21),fill=BES)
# ears
im.putpixel((11,18),SKS+(255,)); im.putpixel((29,18),SKS+(255,))
# brows & eyes
for x in (15,16,23,24): im.putpixel((x,16),BES+(255,))
im.putpixel((16,18),INK+(255,)); im.putpixel((23,18),INK+(255,))
im.putpixel((15,18),(255,255,255,255)); im.putpixel((24,18),(255,255,255,255))
# nose
im.putpixel((20,19),SKS+(255,)); im.putpixel((20,20),SKS+(255,)); im.putpixel((21,21),SKS+(255,))
# beard
d.polygon([(13,21),(15,24),(17,23),(23,23),(25,24),(27,21),(27,26),(24,31),(20,33),(16,31),(13,26)],fill=BE)
d.line([(14,24),(17,30)],fill=BES); d.line([(26,24),(23,30)],fill=BES); d.line([(20,28),(20,32)],fill=BES)
d.line([(17,24),(23,24)],fill=BEH)
# mouth
d.line([(18,25),(22,25)],fill=SKS)
# crutch (he walked with a cane)
d.line([(35,30),(35,47)],fill=(120,84,60)); d.line([(33,30),(37,30)],fill=(120,84,60))
# outline pass: dark edge where alpha shape meets? simple frame
d.rectangle((0,0,W-1,H-1),outline=INK)
im.resize((W*12,H*12),Image.NEAREST).save('epicteto_480x576.png')
