import json,math,random,sys,os
from PIL import Image,ImageDraw,ImageFont
from valle_mapa import MOUNTAIN,MOUNTAIN_SHADE,HOUSES,HILLS,house as vhouse
J=json.load(open('timing.json'));TIM=J['tim'];MOUTH=J['mouth']
FPS=12;W,H=320,180;S=6;TOTAL=TIM[-1]['e']
def hx(h):h=h.lstrip('#');return tuple(int(h[i:i+2],16) for i in (0,2,4))
INK=hx('#141216');PAPER=hx('#F4F1EA');VIO=hx('#5B3FA8');LIL=hx('#A77BFF');AUR=hx('#6FF3E3');LIMA=hx('#D9FF3B');ROSA=hx('#F2A7C8')
BAY=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
_F={}
def FJ(n):return _F.setdefault(('j',n),ImageFont.truetype('JethziPixel-Regular.ttf',n))
def FP(n):return _F.setdefault(('p',n),ImageFont.truetype('fonts/PixelifySans.ttf',n))
def skyimg(cols,y1):
    im=Image.new('RGB',(W,H))
    for y in range(y1):
        f=y/y1*(len(cols)-1);i=min(len(cols)-2,int(f));fr=f-i
        for x in range(W):im.putpixel((x,y),cols[i+1] if fr*16>BAY[y%4][x%4] else cols[i])
    return im
DAY=skyimg([hx('#3E7BE0'),hx('#5C9CF0'),hx('#8CC4FA'),hx('#C7E8FF')],130)
NIGHT=skyimg([hx('#0E0B24'),hx('#1C1748'),hx('#2D2668'),hx('#3D3480')],130)
def X(seg):return seg.get('x') or {}
def polilla(img,x,y,fr,face=1,scale=2,happy=False):
    sp=Image.new('RGBA',(20,20));d=ImageDraw.Draw(sp);x0,y0=10,18
    d.rectangle((x0-6,y0-11,x0-3,y0-7),fill=PAPER);d.rectangle((x0+3,y0-11,x0+6,y0-7),fill=PAPER)
    d.point((x0-5,y0-10),fill=AUR);d.point((x0+5,y0-10),fill=AUR)
    d.ellipse((x0-3,y0-12,x0+3,y0-2),fill=LIL);d.rectangle((x0+1,y0-10,x0+3,y0-3),fill=VIO)
    if fr%2==0:d.line((x0-2,y0-2,x0-2,y0),fill=VIO);d.line((x0+1,y0-2,x0+2,y0),fill=VIO)
    else:d.line((x0-1,y0-2,x0-2,y0),fill=VIO);d.line((x0+2,y0-2,x0+1,y0),fill=VIO)
    d.rectangle((x0-3,y0-7,x0+3,y0-6),fill=AUR);d.point((x0-4,y0-5),fill=AUR)
    d.line((x0-1,y0-12,x0-3,y0-15),fill=VIO);d.line((x0+1,y0-12,x0+3,y0-15),fill=VIO)
    d.point((x0-3,y0-15),fill=AUR);d.point((x0+3,y0-15),fill=AUR)
    d.point((x0+face,y0-10),fill=INK);d.point((x0-2+face,y0-10),fill=INK)
    if happy:d.point((x0-1+face,y0-8),fill=INK)
    sp=sp.resize((20*scale,20*scale),Image.NEAREST);img.paste(sp,(int(x)-10*scale,int(y)-18*scale),sp)
def person(d,x,y,tunic,skin=hx('#E0AA80'),hair=hx('#5A3E2A'),beard=None,sit=False,arm=0):
    # flat figure ~18px tall, feet at y
    if sit:
        d.rectangle((x-4,y-8,x+4,y),fill=tunic);d.rectangle((x-4,y-2,x+7,y),fill=tunic)
        hy=y-13
    else:
        d.polygon([(x-4,y),(x+4,y),(x+3,y-11),(x-3,y-11)],fill=tunic);hy=y-16
    d.ellipse((x-3,hy,x+3,hy+6),fill=skin);d.rectangle((x-3,hy,x+3,hy+1),fill=hair)
    if beard:d.rectangle((x-3,hy+4,x+3,hy+7),fill=beard)
    if arm:d.line((x+3,hy+8,x+8,hy+3+ (arm>0)*0),fill=skin)
# ---------- scene: plaza ----------
def plaza(t,u,seg):
    im=DAY.copy();d=ImageDraw.Draw(im)
    d.polygon([(150,130),(205,72),(225,84),(240,78),(300,130)],fill=hx('#6FA8C8'))
    d.rectangle((0,130,W,H),fill=hx('#E3D5BC'));d.rectangle((0,130,W,134),fill=hx('#CDBE9F'))
    for k in range(0,W,32):d.line((k,134,k-20,H),fill=hx('#D6C7AA'))
    # stoa
    d.rectangle((10,40,170,50),fill=hx('#F4F1EA'));d.polygon([(6,40),(90,22),(174,40)],fill=hx('#E9E3F2'))
    for cx in (20,58,96,134):
        d.rectangle((cx,50,cx+14,128),fill=PAPER);d.rectangle((cx+10,50,cx+14,128),fill=hx('#DCD6E8'));d.rectangle((cx-2,126,cx+16,130),fill=hx('#E9E3F2'))
    # olive tree
    d.rectangle((252,90,258,132),fill=hx('#7A5A3A'));d.ellipse((222,52,290,100),fill=hx('#7FA05A'));d.ellipse((236,46,300,88),fill=hx('#93B46A'))
    arm=1 if int(t*2)%2 else 0
    person(d,200,150,PAPER,beard=hx('#B8B0A0'),hair=hx('#9A9080'),arm=arm)
    for i,(px,c) in enumerate([(166,hx('#C98B6A')),(182,hx('#6A8AC9')),(228,hx('#B07AC0'))]):person(d,px,158,c,sit=True)
    return im
def scroll(big,u,seg_q,seg_sig,t):
    D=ImageDraw.Draw(big)
    q='Somos lo que hacemos repetidamente. La excelencia, entonces, no es un acto, sino un hábito.'
    if t<seg_q['vs']-0.3:return
    k=min(1,(t-seg_q['vs'])/max(1,seg_q['ve']-seg_q['vs']));
    x0,y0,w,h=380,70,1160,410
    op=min(1,(t-seg_q['vs']+0.3)/0.4);hh=int(h*op)
    D.rectangle((x0+12,y0+12,x0+w+12,y0+hh+12),fill=INK);D.rectangle((x0,y0,x0+w,y0+hh),fill=hx('#F3E6C4'))
    D.rectangle((x0-20,y0-10,x0+20,y0+hh+10),fill=hx('#C9A86A'));D.rectangle((x0+w-20,y0-10,x0+w+20,y0+hh+10),fill=hx('#C9A86A'))
    if op<1:return
    n=int(k*len(q));words=q[:n];lines=[];cur=''
    for wd in q.split(' '):
        if D.textlength((cur+' '+wd).strip(),font=FP(60))>w-120:lines.append(cur);cur=wd
        else:cur=(cur+' '+wd).strip()
    lines.append(cur);shown=0;y=y0+40
    for ln in lines:
        part=q[shown:shown+len(ln)] if shown<n else ''
        part=part[:max(0,n-shown)];shown+=len(ln)+1
        tw=D.textlength(ln,font=FP(60));D.text((x0+(w-tw)/2,y),part,font=FP(60),fill=INK);y+=76
    if t>=seg_sig['vs']+1.4:
        D.text((x0+w-400,y0+hh-62),'— ¿Aristóteles?',font=FP(40),fill=VIO)
def stamp(big,u):
    if u<0.6:return
    k=[0.6,1.15,0.95,1][min(3,int((u-0.6)*FPS))];t='NO LO DIJO ÉL';f=FJ(int(88*k))
    lay=Image.new('RGBA',(900,220));D=ImageDraw.Draw(lay);tw=D.textlength(t,font=f)
    D.rectangle((450-tw/2-30,40,450+tw/2+30,180),fill=(20,18,22,230),outline=ROSA,width=12);D.text((450-tw/2,62),t,font=f,fill=ROSA)
    lay=lay.rotate(8,resample=Image.NEAREST,expand=True);big.alpha_composite(lay,(250,330))
# ---------- cards (UI windows) ----------
def win(big,x,y,w,h,title):
    D=ImageDraw.Draw(big);D.rectangle((x+12,y+12,x+w+12,y+h+12),fill=INK);D.rectangle((x,y,x+w,y+h),fill=PAPER,outline=INK,width=6)
    D.rectangle((x,y,x+w,y+44),fill=INK);D.text((x+16,y+8),title,font=FP(24),fill=PAPER);D.text((x+w-60,y+8),'_ ×',font=FP(24),fill=PAPER);return D
def slide(u,st):
    a=u-st
    if a<0:return None
    return [900,450,180,40,0][min(4,int(a*FPS))]
_PORT={}
def portrait(big,x,y,img,name,sub,note=None):
    D=win(big,x,y,340,430,'retrato.png')
    p=_PORT.setdefault(img,Image.open(img).convert('RGBA').resize((300,360),Image.NEAREST));big.paste(p,(x+20,y+58))
    D=ImageDraw.Draw(big);D.rectangle((x+340+18,y+60,x+340+18+560,y+200),fill=INK)
    D.text((x+380,y+70),name,font=FJ(58),fill=LIMA);D.text((x+380,y+148),sub,font=FP(28),fill=PAPER)
    if note:D.text((x,y+450),note,font=FP(24),fill=PAPER,stroke_width=3,stroke_fill=INK)
def book(big,x,y,title,lines,head='libro.txt',w=760):
    h=70+56+len(lines)*40;D=win(big,x,y,w,h,head)
    D.text((x+26,y+60),title,font=FJ(44) if all(ord(c)<0x100 for c in title) else FP(48),fill=INK)
    for i,l in enumerate(lines):D.text((x+26,y+120+i*40),l,font=FP(28),fill=VIO)
def cite(big,x,y,txt):
    D=ImageDraw.Draw(big);tw=D.textlength(txt,font=FP(24));D.rectangle((x,y,x+tw+28,y+44),fill=PAPER,outline=INK,width=4);D.text((x+14,y+8),txt,font=FP(24),fill=INK)
# ---------- office 1926 ----------
def oficina(t,u,seg):
    im=Image.new('RGB',(W,H),hx('#3E6A5A'));d=ImageDraw.Draw(im)
    d.rectangle((0,100,W,H),fill=hx('#6A4A32'));d.rectangle((0,100,W,104),fill=hx('#7E5A3E'))
    d.rectangle((200,14,300,84),fill=hx('#2F5446'));d.rectangle((204,18,296,80),fill=hx('#F2C9A0'))
    for i,(bx,bw,bh) in enumerate([(206,12,40),(220,16,52),(238,10,34),(250,18,58),(270,14,44),(285,10,30)]):d.rectangle((bx,80-bh,bx+bw,80),fill=hx('#8A6A8A') if i%2 else hx('#A07A90'))
    d.rectangle((249,18,251,80),fill=hx('#2F5446'))
    d.rectangle((20,112,300,122),fill=hx('#5A3A24'));d.rectangle((30,122,40,H),fill=hx('#4A2E1C'));d.rectangle((280,122,290,H),fill=hx('#4A2E1C'))
    # typewriter
    d.rectangle((110,94,190,112),fill=hx('#2A2A30'));d.rectangle((104,86,196,94),fill=hx('#3A3A44'))
    for r in range(3):
        for c in range(9):d.point((118+c*8+r*2,98+r*4),fill=PAPER)
    d.rectangle((124,58,176,88),fill=PAPER)
    n=int(min(1,u/6)*6)
    for i in range(n):d.line((128,62+i*4,128+min(44,int((u*30)%44)) if i==n-1 else 172,62+i*4),fill=hx('#9B95A8'))
    # flying letters from left at start
    if u<1.6:
        for i in range(12):
            a=u*1.4-i*0.06
            if 0<a<1:d.rectangle((int(-10+a*150),int(30+i*3+math.sin(a*6+i)*10),int(-8+a*150),int(32+i*3+math.sin(a*6+i)*10)),fill=hx('#F3E6C4'))
    return im
# ---------- internet copies ----------
def internet(t,u,seg):
    im=Image.new('RGB',(W,H),hx('#1C1748'));d=ImageDraw.Draw(im)
    random.seed(4)
    for i in range(30):d.point((random.randint(0,319),random.randint(0,179)),fill=hx('#2D2668'))
    return im
def copies(big,u,t,seg_end):
    n=min(24,int(2**(u/1.1)));rr=random.Random(8)
    for i in range(n):
        x=rr.randint(40,1500);y=rr.randint(40,820);ang=rr.uniform(-8,8)
        lay=Image.new('RGBA',(380,170));D=ImageDraw.Draw(lay)
        D.rectangle((8,8,378,168),fill=INK);D.rectangle((0,0,370,160),fill=PAPER,outline=INK,width=4)
        D.rectangle((0,0,370,30),fill=[VIO,hx('#7A3E6A'),hx('#3E6A7A')][i%3])
        D.text((14,40),'“Somos lo que hacemos',font=FP(26),fill=INK);D.text((14,72),'repetidamente…”',font=FP(26),fill=INK)
        D.text((14,116),['— Aristóteles','— Aristoteles','— Aristótles','— Aristóteles :)'][i%4],font=FP(24),fill=VIO)
        lay=lay.rotate(ang,resample=Image.NEAREST,expand=True);big.alpha_composite(lay,(x,y))
def oldbook(im,u,on):
    if not on:return
    d=ImageDraw.Draw(im);x,y=250,120
    d.rectangle((x-30,y+20,x+40,y+24),fill=hx('#5A3A24'))
    d.rectangle((x-12,y-4,x+18,y+20),fill=hx('#7A3E6A'));d.rectangle((x-12,y-4,x-8,y+20),fill=hx('#5E2E52'))
    random.seed(2)
    for i in range(int(min(1,on)*40)):d.point((random.randint(x-12,x+18),random.randint(y-4,y)),fill=hx('#9B95A8'))
    for k in range(4):d.line((x+18,y-4,x+18+k*4,y-14+k*2),fill=hx('#C9C2DA'))
# ---------- building site ----------
def obra(t,u,seg):
    im=DAY.copy();d=ImageDraw.Draw(im)
    d.polygon(MOUNTAIN,fill=hx('#2E6B45'));d.polygon(MOUNTAIN_SHADE,fill=hx('#245A3A'));d.rectangle((224,66,226,112),fill=hx('#C7E8FF'))
    d.ellipse(HILLS[0],fill=hx('#3F8F55'));d.ellipse(HILLS[1],fill=hx('#378049'));d.rectangle((0,140,W,H),fill=hx('#C9B48A'))
    d.rectangle((0,112,W,140),fill=hx('#4A9A5A'))
    nb=min(40,int(u/0.42));rr=random.Random(6)
    for i in range(nb):
        row=i//8;col=i%8;cr=max(0,3-row)*1.2
        bx=40+col*14+(7 if row%2 else 0)+rr.uniform(-cr,cr);by=150-row*7+rr.uniform(-cr*0.6,cr*0.6)
        d.rectangle((bx,by-6,bx+12,by),fill=hx('#C0603A') if i%3 else hx('#D27A50'))
    # apprentice
    row=nb//8;px=40+(nb%8)*14+20;person(d,min(170,px),160,hx('#6A8AC9'),arm=1 if int(t*3)%2 else 0)
    # lyre player
    person(d,250,160,hx('#B07AC0'),sit=True);d.arc((252,140,262,152),200,340,fill=hx('#C9A86A'));d.line((254,142,254,152),fill=hx('#C9A86A'))
    for k in range(6):
        a=(u-k*0.9)%5.4
        if a<3:
            nx=262+a*8+math.sin(a*3+k)*3;ny=140-a*14;d.rectangle((nx,ny,nx+2,ny+2),fill=LIMA if k%2 else ROSA);d.line((nx+2,ny+2,nx+2,ny-3),fill=INK)
    return im
# ---------- garden / bhavana ----------
def huerto(t,u,seg,montage):
    im=DAY.copy();d=ImageDraw.Draw(im)
    tod=None
    if montage:
        st=montage['s'];cyc=1.3;tt=t-st;tod=((tt/cyc)%1)
    if tod is not None:
        cols=[hx('#3E7BE0'),hx('#5C9CF0'),hx('#8CC4FA'),hx('#C7E8FF')] if 0.12<tod<0.7 else ([hx('#5B3FA8'),hx('#A77BFF'),hx('#F2A7C8'),hx('#FFD9C2')] if tod<=0.12 or tod<0.82 else [hx('#0E0B24'),hx('#1C1748'),hx('#2D2668'),hx('#3D3480')])
        d.rectangle((0,0,W,112),fill=cols[1]);d.rectangle((0,70,W,112),fill=cols[2])
        if tod<0.8:
            pr=tod/0.8;sx=int(-12+pr*344);sy=int(128-math.sin(pr*math.pi)*100);d.ellipse((sx-7,sy-7,sx+7,sy+7),fill=hx('#FFF2C2'))
    else:d.ellipse((96,30,110,44),fill=hx('#FFF2C2'))
    d.polygon(MOUNTAIN,fill=hx('#2E6B45'));d.polygon(MOUNTAIN_SHADE,fill=hx('#245A3A'));d.rectangle((224,66,226,112),fill=hx('#C7E8FF'))
    for y in range(66,112):
        if (y-int(t*16))%6==0:d.point((225,y),fill=hx('#8CC4FA'))
    d.ellipse(HILLS[0],fill=hx('#3F8F55'));d.ellipse(HILLS[1],fill=hx('#378049'))
    for i,(nx,ny,roof) in enumerate(HOUSES):vhouse(d,nx,ny,roof,wall=PAPER if i==0 else hx('#D8D2E4'),lit=bool(tod and tod>0.8),hexc=hx)
    d.rectangle((0,112,W,H),fill=hx('#4A9A5A'))
    d.rectangle((90,146,230,170),fill=hx('#7A5A3A'));d.rectangle((90,146,230,149),fill=hx('#8A6A4A'))
    # plant growth
    if montage:g=min(1,(t-montage['s'])/max(1,montage['e']-montage['s']-1))
    else:g=0.08
    days=int(g*24)
    stg=0.08+g*0.92;hgt=int(4+stg*34)
    d.line((160,146,160,146-hgt),fill=hx('#2E7D46'),width=2)
    for k in range(int(stg*8)):
        ly=146-6-k*4;side=1 if k%2 else -1
        d.ellipse((160+side*1-(6 if side<0 else 0),ly-2,160+side*1+(6 if side>0 else 0),ly+2),fill=hx('#5DB85F'))
    if stg>0.85:d.ellipse((155,146-hgt-6,165,146-hgt+3),fill=ROSA);d.ellipse((158,146-hgt-3,162,146-hgt+1),fill=LIMA)
    # polilla watering
    wat=(not montage) or ((t-montage['s'])%1.3<0.5)
    polilla(im,132,148,int(t*4),face=1,scale=2)
    d=ImageDraw.Draw(im)
    if wat:
        d.rectangle((138,122,148,130),fill=hx('#6FA8C8'));d.line((148,124,154,120),fill=hx('#6FA8C8'),width=2)
        for k in range(4):
            yy=120+((t*30+k*5)%22);d.point((155+k%2,int(yy)),fill=hx('#C7E8FF'))
    return im,days
# ---------- study 1890 ----------
def estudio(t,u,seg):
    im=Image.new('RGB',(W,H),hx('#6A2E3A'));d=ImageDraw.Draw(im)
    d.rectangle((0,0,W,10),fill=hx('#5A2430'))
    d.rectangle((14,20,120,120),fill=hx('#4A2E1C'))
    cols=[hx('#7A3E6A'),hx('#3E6A7A'),hx('#C9A86A'),hx('#5B3FA8'),hx('#3E6A5A'),hx('#A0503A')]
    for r in range(4):
        d.rectangle((18,42+r*24,116,44+r*24),fill=hx('#5A3A24'))
        for c in range(12):d.rectangle((20+c*8,26+r*24,26+c*8,42+r*24),fill=cols[(c+r)%6])
    d.rectangle((220,40,224,90),fill=hx('#C9A86A'));
    fl=int(t*6)%3;d.ellipse((214,24-fl,230,42),fill=hx('#FFE59A'));d.ellipse((218,28,226,38),fill=hx('#FFF6C9'))
    d.polygon([(200,0),(240,0),(300,140),(140,140)],fill=hx('#7A3A46'))
    d.rectangle((0,120,W,H),fill=hx('#4A2E1C'));d.rectangle((0,120,W,124),fill=hx('#5A3A24'))
    d.polygon([(130,128),(170,124),(170,146),(130,150)],fill=PAPER);d.polygon([(170,124),(210,128),(210,150),(170,146)],fill=hx('#E9E3F2'))
    for k in range(5):d.line((136,132+k*3,164,128+k*3),fill=hx('#C9C2DA'));d.line((176,129+k*3,204,133+k*3),fill=hx('#C9C2DA'))
    d.rectangle((240,104,256,120),fill=hx('#3A3A44'));d.line((248,104,252,84),fill=INK)
    return im
# ---------- main ----------
def segidx(t):
    for i,s in enumerate(TIM):
        if s['s']<=t<s['e']:return i
    return len(TIM)-1
def scene_start(sc):return [s for s in TIM if s['sc']==sc][0]['s']
def segs_of(sc):return [s for s in TIM if s['sc']==sc]
def jethzi(big,seg,t):
    uu=t-seg['s'];dur=seg['e']-seg['s']
    inn=[1,0.6,0.3,0.1,0][min(4,int(uu*FPS/1.5))]
    out=[0,0.1,0.3,0.6,1][min(4,int((uu-(dur-0.6))*FPS/1.5))] if uu>dur-0.6 else 0
    off=max(inn,out);fr=int(round(t*FPS));talk=MOUTH[fr] if fr<len(MOUTH) else False;blink=fr%40>=38
    sp=Image.open(f"{seg['jet']}_boca-{'abierta' if talk else 'cerrada'}_ojos-{'cerrados' if blink else 'abiertos'}.png").convert('RGBA').resize((768,768),Image.NEAREST)
    big.alpha_composite(sp,(1920-768-40+int(off*900),1080-768+40-(int(t*2)%2)*12))
def wipe(big,t):
    D=ImageDraw.Draw(big)
    for bi,(a,b) in enumerate(zip(TIM,TIM[1:])):
        if a['sc']==b['sc']:continue
        dd=t-b['s']
        if abs(dd)<0.42:
            cov=1-abs(dd)/0.42;rr=random.Random(bi)
            for y in range(9):
                for x in range(16):
                    v=rr.random()
                    if v<cov:D.rectangle((x*120,y*120,x*120+119,y*120+119),fill=[VIO,LIL,AUR,INK][int(v*97)%4])
def up(im):return im.resize((W*S,H*S),Image.NEAREST).convert('RGBA')
def render(t):
    i=segidx(t);seg=TIM[i];sc=seg['sc'];u=t-scene_start(sc);ss=segs_of(sc)
    if sc in('plaza','plaza2'):
        big=up(plaza(t,u,seg))
        if sc=='plaza':
            scroll(big,u,TIM[1],TIM[2],t)
            if i==3:stamp(big,t-seg['s'])
        else:
            o=slide(t,seg['vs']+0.2)
            if o is not None:portrait(big,80+o,90,'aristoteles_480x576.png','Aristóteles','filósofo griego · 384–322 a. C.','retrato interpretado a partir de bustos romanos')
            o=slide(t,seg['vs']+2.2)
            if o is not None:book(big,440+o,330,'Ética a Nicómaco',['libro II, capítulo 1 (1103a–1103b)'],w=700)
    elif sc=='oficina':
        big=up(oficina(t,u,seg))
        o=slide(t,TIM[4]['vs']+0.3)
        if o is not None:portrait(big,90+o,80,'silueta_480x576.png','Will Durant','historiador y filósofo · 1885–1981','silueta: falta foto de referencia')
        o=slide(t,TIM[5]['vs']+0.4)
        if o is not None:book(big,450+o,330,'The Story of Philosophy',['Simon & Schuster · 1926','en español: Historia de la filosofía'])
        if t>TIM[5]['vs']+1.2:cite(big,450,600,'Fuente: Durant, W. (1926). The Story of Philosophy. Simon & Schuster.')
    elif sc=='internet':
        im=internet(t,u,seg);on=max(0,(t-TIM[7]['vs'])/1.5) if t>TIM[7]['vs'] else 0
        big=up(im);copies(big,u,t,None)
        if on:
            im2=Image.new('RGBA',(W,H));oldbook(im2,u,on);D=ImageDraw.Draw(big)
            D.rectangle((1220,560,1840,960),fill=hx('#1C1748'))
            big.alpha_composite(im2.resize((W*S,H*S),Image.NEAREST))
            D.text((1300,880),'el libro original',font=FP(34),fill=PAPER)
    elif sc=='obra':
        big=up(obra(t,u,seg))
        if t>ss[0]['vs']+0.4 and not seg.get('jet'):
            cite(big,60,60,'Aristóteles, Ética a Nicómaco, II.1: “nos hacemos justos practicando la justicia”')
    elif sc=='huerto':
        mont=[s for s in ss if X(s).get('montage')][0]
        im,days=huerto(t,u,seg,mont if t>=mont['s'] else None);big=up(im)
        if i==TIM.index([s for s in ss if X(s).get('card')=='pali'][0]) or (t>[s for s in ss if X(s).get('card')=='pali'][0]['s'] and t<mont['s']):
            ps=[s for s in ss if X(s).get('card')=='pali'][0];o=slide(t,ps['vs']+0.3)
            if o is not None:
                book(big,1000+o,80,'bhāvanā',['pali: cultivar, hacer crecer, desarrollar','Rhys Davids y Stede (1921–1925)','Pali-English Dictionary, Pali Text Society'],head='diccionario.txt',w=840)
        if t>=mont['s']:
            D=ImageDraw.Draw(big);txt=f'día {days+1}';tw=D.textlength(txt,font=FJ(66))
            D.rectangle((42,38,78+tw,128),fill=PAPER,outline=INK,width=6);D.rectangle((54,128,90+tw,140),fill=INK);D.text((60,50),txt,font=FJ(66),fill=INK)
    elif sc=='estudio':
        big=up(estudio(t,u,seg))
        o=slide(t,TIM[15]['vs']+1.5)
        if o is not None and not seg.get('jet'):portrait(big,90+o,80,'silueta_480x576.png','William James','psicólogo y filósofo · 1842–1910','silueta: falta foto de referencia (hay fotos de dominio público)')
        o=slide(t,TIM[16]['vs']+0.2)
        if o is not None and not seg.get('jet'):
            book(big,450+o,330,'The Principles of Psychology',['Henry Holt · 1890 · vol. 1, cap. 4: “Habit”','hacer del sistema nervioso un aliado'],w=820)
    if seg.get('jet'):jethzi(big,seg,t)
    wipe(big,t)
    a=1-t/0.8 if t<0.8 else ((t-(TOTAL-1.2))/1.2 if t>TOTAL-1.2 else 0)
    if a>0:big.alpha_composite(Image.new('RGBA',big.size,(20,18,22,int(255*min(1,a)))))
    return big.convert('RGB')
if __name__=='__main__':
    if len(sys.argv)>1:
        for x in sys.argv[1].split(','):render(float(x)).save(f'pv_{x}.png')
    else:
        os.makedirs('f',exist_ok=True)
        for fi in range(int(TOTAL*FPS)):render(fi/FPS).save(f'f/{fi:05d}.png')
