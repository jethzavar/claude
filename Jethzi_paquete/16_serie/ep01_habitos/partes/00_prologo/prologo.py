import json,math,random,sys,os
from PIL import Image,ImageDraw,ImageFont
J=json.load(open('timing.json'));TIM=J['tim'];MOUTH=J['mouth']
FPS=12;W,H=320,180;S=6;TOTAL=TIM[-1]['e']
def hx(h):h=h.lstrip('#');return tuple(int(h[i:i+2],16) for i in (0,2,4))
INK=hx('#141216');PAPER=hx('#F4F1EA');VIO=hx('#5B3FA8');LIL=hx('#A77BFF');AUR=hx('#6FF3E3');LIMA=hx('#D9FF3B');ROSA=hx('#F2A7C8')
BAY=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
FJ=lambda n:ImageFont.truetype('JethziPixel-Regular.ttf',n)
FP=lambda n:ImageFont.truetype('fonts/PixelifySans.ttf',n)
def sky(im,cols,y1):
    for y in range(y1):
        f=y/y1*(len(cols)-1);i=min(len(cols)-2,int(f));fr=f-i
        for x in range(W):im.putpixel((x,y),cols[i+1] if fr*16>BAY[y%4][x%4] else cols[i])
SKYN=None
def segidx(t):
    for i,s in enumerate(TIM):
        if s['s']<=t<s['e']:return i
    return len(TIM)-1
def scene_bounds(sc):
    ss=[s for s in TIM if s['sc']==sc];return ss[0]['s'],ss[-1]['e']
def polilla(img,x,y,fr,face=1,happy=False,scale=2,reading=False):
    sp=Image.new('RGBA',(20,20));d=ImageDraw.Draw(sp);X,Y=10,18
    L=LIL;LD=VIO
    d.rectangle((X-6,Y-11,X-3,Y-7),fill=PAPER);d.rectangle((X+3,Y-11,X+6,Y-7),fill=PAPER)
    d.point((X-5,Y-10),fill=AUR);d.point((X+5,Y-10),fill=AUR)
    d.ellipse((X-3,Y-12,X+3,Y-2),fill=L);d.rectangle((X+1,Y-10,X+3,Y-3),fill=LD)
    if fr%2==0:d.line((X-2,Y-2,X-2,Y),fill=LD);d.line((X+1,Y-2,X+2,Y),fill=LD)
    else:d.line((X-1,Y-2,X-2,Y),fill=LD);d.line((X+2,Y-2,X+1,Y),fill=LD)
    d.rectangle((X-3,Y-7,X+3,Y-6),fill=AUR);d.point((X-4,Y-5),fill=AUR)
    d.line((X-1,Y-12,X-3,Y-15),fill=LD);d.line((X+1,Y-12,X+3,Y-15),fill=LD)
    d.point((X-3,Y-15),fill=AUR);d.point((X+3,Y-15),fill=AUR)
    ey=Y-10+(1 if reading else 0)
    d.point((X+face,ey),fill=INK);d.point((X-2+face,ey),fill=INK)
    if happy:d.point((X-1+face,Y-8),fill=INK)
    sp=sp.resize((20*scale,20*scale),Image.NEAREST);img.paste(sp,(int(x)-10*scale,int(y)-18*scale),sp)
# ---------------- scene A: night desk ----------------
random.seed(3)
BURSTS=[(random.uniform(215,290),random.uniform(28,60),i*0.55+random.uniform(0,0.3),random.choice([LIMA,ROSA,AUR,LIL])) for i in range(36)]
def desk(d,wall):
    d.rectangle((0,0,W,122),fill=wall)
    d.rectangle((0,122,W,H),fill=hx('#7A4E33'));d.rectangle((0,122,W,126),fill=hx('#9A6A45'))
def notebook(d,dust=0):
    d.polygon([(66,131),(160,125),(160,171),(66,177)],fill=PAPER)
    d.polygon([(160,125),(254,131),(254,177),(160,171)],fill=hx('#E9E3F2'))
    d.line((160,125,160,171),fill=hx('#CFC6DE'))
def sceneA(t,u_sc,big_text):
    im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im)
    desk(d,hx('#2D2668'))
    # window
    d.rectangle((196,14,304,94),fill=hx('#4A3F8F'))
    d.rectangle((200,18,300,90),fill=hx('#141038'))
    random.seed(11)
    for i in range(18):
        sx,sy=random.randint(201,299),random.randint(19,89)
        if (i+int(t*2))%5:d.point((sx,sy),fill=PAPER)
    for (bx,by,bt,c) in BURSTS:
        a=t-bt
        if 0<=a<1.1:
            r=a*26
            for kk in range(14):
                ang=kk/14*6.283;px,py=bx+math.cos(ang)*r,by+math.sin(ang)*r+a*a*6
                if 200<px<300 and 18<py<90 and (a<0.7 or kk%2==0):d.point((px,py),fill=c)
            if a<0.15:d.point((bx,by),fill=PAPER)
    d.rectangle((249,18,251,90),fill=hx('#4A3F8F'));d.rectangle((200,53,300,55),fill=hx('#4A3F8F'))
    # lamp + light
    d.polygon([(34,58),(4,122),(120,122),(66,58)],fill=hx('#3B3283'))
    d.rectangle((40,116,62,122),fill=hx('#4A3290'));d.line((51,116,51,70),fill=hx('#4A3290'),width=2)
    d.polygon([(36,58),(66,58),(60,44),(42,44)],fill=ROSA);d.polygon([(51,44),(60,44),(66,58),(51,58)],fill=hx('#D98FB0'))
    notebook(d)
    # mug and plant for life
    d.rectangle((250,108,266,124),fill=AUR);d.rectangle((266,112,270,120),fill=AUR);d.rectangle((260,108,266,124),fill=hx('#4FCFC0'))
    return im
LIST=['ir al gimnasio','leer más','meditar','dormir temprano']
def write_list(big,t,i):
    D=ImageDraw.Draw(big)
    s1=TIM[1];title='propósitos 2027'
    k=min(1,max(0,(t-(s1['vs']+1.6))/(s1['ve']-s1['vs']-1.6)))
    nt=int(k*len(title));cur=None
    if nt>0:
        D.text((450,830),title[:nt],font=FJ(54),fill=VIO);cur=(450+D.textlength(title[:nt],font=FJ(54)),872)
    for j,txt in enumerate(LIST):
        sj=TIM[2+j];kk=min(1,max(0,(t-sj['vs'])/max(0.3,sj['ve']-sj['vs'])))
        if t<sj['vs']:break
        n=int(kk*len(txt));y=800+j*58;x=1000
        D.text((x,y),'☐',font=FP(28),fill=INK) if False else D.rectangle((x,y+12,x+24,y+36),outline=INK,width=4)
        D.text((x+38,y),txt[:n],font=FP(40),fill=INK)
        cur=(x+38+D.textlength(txt[:n],font=FP(40)),y+34)
    return cur
def pencil(im,cur,t,writing):
    if cur is None:cx,cy=230,140
    else:cx,cy=cur[0]/S,cur[1]/S
    if writing:cx+=math.sin(t*30)*0.6;cy+=math.cos(t*25)*0.5
    d=ImageDraw.Draw(im)
    d.line((cx,cy,cx+9,cy-13),fill=LIMA,width=2);d.point((cx,cy),fill=INK);d.point((cx+1,cy),fill=hx('#E8C38A'))
    d.ellipse((cx+6,cy-14,cx+13,cy-7),fill=LIL);d.ellipse((cx+9,cy-12,cx+13,cy-8),fill=VIO)
# ---------------- scene B: january -> february ----------------
def sceneB(t,u):
    b0,b1=scene_bounds('B');vs=TIM[6]['vs']
    im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im)
    desk(d,hx('#CDBDF0'))
    d.rectangle((196,14,304,94),fill=hx('#B3A0E6'));d.rectangle((200,18,300,90),fill=hx('#8CC4FA'))
    cx=int(220+(t*4)%90);d.rectangle((cx,30,cx+22,35),fill=PAPER);d.rectangle((cx+5,26,cx+16,30),fill=PAPER)
    d.rectangle((249,18,251,90),fill=hx('#B3A0E6'));d.rectangle((200,53,300,55),fill=hx('#B3A0E6'))
    # calendar
    d.rectangle((24,18,84,86),fill=PAPER);d.rectangle((24,18,84,30),fill=ROSA);d.rectangle((52,14,56,20),fill=VIO)
    flips=int(max(0,u-0.3)/0.11)
    if flips:
        fu=(max(0,u-0.3)%0.11)/0.11
        if u-0.3<3.2:
            off=int(fu*30);d.rectangle((24,30-off,84,max(31-off,86-off*3)),fill=hx('#E9E3F2'))
    notebook(d)
    ob=Image.new('RGBA',(W,H));d=ImageDraw.Draw(ob)
    a=u-(vs-b0)
    if a>0:  # cup falls
        cy=min(140,90+a*200) if a<0.25 else 140
        cy=cy+14;d.rectangle((190,cy-16,210,cy),fill=AUR);d.rectangle((210,cy-12,214,cy-4),fill=AUR);d.rectangle((203,cy-16,210,cy),fill=hx('#4FCFC0'))
    for k in range(4):
        if a>0.7+k*0.25:
            y=168-k*3;d.polygon([(76+k*3,y-22),(150+k*2,y-27),(152+k*2,y-2),(78+k*3,y)],fill=[PAPER,hx('#E9E3F2'),hx('#FFF6C9'),PAPER][k])
    if a>1.8:
        random.seed(5);n=int(min(1,(a-1.8)/2)*160)
        for i in range(n):
            x,y=random.randint(66,254),random.randint(124,176);d.point((x,y),fill=hx('#9B95A8'))
    if a>2.6:
        w=min(1,(a-2.6)/0.8)
        for k in range(5):
            ang=k/4*1.57;d.line((254,131,254-math.cos(ang)*18*w,131+math.sin(ang)*18*w),fill=hx('#E9E3F2'))
        if w>0.5:
            for r in (6,11,16):d.arc((254-r,131-r,254+r,131+r),90,180,fill=hx('#E9E3F2'))
    return im,flips,a,ob
def calendar_text(big,t,u,flips):
    D=ImageDraw.Draw(big)
    mon='ENERO' if flips<29 else 'FEBRERO';day=min(31,1+flips) if flips<29 else 1+(flips-29)%28
    if flips>=29+3:day=4
    tw=D.textlength(mon,font=FJ(36));D.text((24*S+(60*S-tw)/2,18*S+8),mon,font=FJ(36),fill=INK)
    s=str(day);tw=D.textlength(s,font=FJ(140));D.text((24*S+(60*S-tw)/2,36*S),s,font=FJ(140),fill=VIO)
# ---------------- scene C: night outside ----------------
NIGHT=[hx('#0E0B24'),hx('#1C1748'),hx('#2D2668'),hx('#3D3480')]
SKYC=Image.new('RGB',(W,H));sky(SKYC,NIGHT,120)
def house(d,x,y,wall,roof,lit=True):
    d.rectangle((x,y,x+24,y+20),fill=wall);d.rectangle((x+18,y,x+24,y+20),fill=tuple(max(0,c-30) for c in wall))
    d.polygon([(x-3,y+1),(x+12,y-11),(x+27,y+1)],fill=roof)
    d.rectangle((x+4,y+6,x+12,y+13),fill=hx('#FFE59A') if lit else hx('#3D3480'))
    d.rectangle((x+15,y+10,x+19,y+20),fill=hx('#5A3E2A'))
def sceneC(t,u):
    im=SKYC.copy();d=ImageDraw.Draw(im)
    random.seed(9)
    for i in range(40):
        x,y=random.randint(0,319),random.randint(0,90)
        if (i*7+int(t*3))%9:d.point((x,y),fill=PAPER if i%3 else LIMA)
    d.ellipse((262,18,276,32),fill=PAPER);d.ellipse((266,15,280,29),fill=NIGHT[0])
    from valle_mapa import MOUNTAIN,MOUNTAIN_SHADE,HOUSES,HILLS,house as vhouse
    d.polygon(MOUNTAIN,fill=hx('#1E3B33'));d.polygon(MOUNTAIN_SHADE,fill=hx('#18312B'))
    d.rectangle((224,66,226,112),fill=hx('#5C7FA8'))
    for y in range(66,112):
        if (y-int(t*16))%6==0:d.point((225,y),fill=hx('#3E5A80'))
    d.ellipse(HILLS[0],fill=hx('#234A36'));d.ellipse(HILLS[1],fill=hx('#1F4331'))
    d.rectangle((0,112,W,H),fill=hx('#1B3A2B'))
    for i,(nx,ny,roof) in enumerate(HOUSES):
        vhouse(d,nx,ny,roof,wall=hx('#C9C2DA') if i==0 else hx('#B8B0CC'),lit=True,hexc=hx)
    # neighbours in windows
    j=int(t*4)%2
    d.rectangle((152,107-j,154,109-j),fill=INK);d.point((153,105-j),fill=INK)
    d.rectangle((264,109,265,111),fill=INK);d.point((264,107),fill=INK);d.rectangle((266,109,267,110),fill=ROSA if int(t)%3 else PAPER)
    # polilla on the step, looking at the neighbours
    polilla(im,40,117,0,face=1,scale=1)
    return im
# ---------------- scene D: reading ----------------
ICONS=['brain','column','lotus','leaf','eye']
def icon(d,kind,x,y):
    x,y=int(x),int(y)
    if kind=='brain':d.ellipse((x-5,y-4,x+5,y+4),fill=ROSA);d.line((x,y-3,x,y+3),fill=hx('#D98FB0'))
    if kind=='column':d.rectangle((x-2,y-5,x+2,y+5),fill=PAPER);d.rectangle((x-4,y-6,x+4,y-5),fill=PAPER);d.rectangle((x-4,y+5,x+4,y+6),fill=PAPER)
    if kind=='lotus':d.ellipse((x-2,y-5,x+2,y+3),fill=ROSA);d.ellipse((x-6,y-2,x-1,y+3),fill=hx('#E58BB0'));d.ellipse((x+1,y-2,x+6,y+3),fill=hx('#E58BB0'))
    if kind=='leaf':d.ellipse((x-4,y-2,x+4,y+2),fill=hx('#5DB85F'));d.line((x-4,y,x+4,y),fill=hx('#2E7D46'))
    if kind=='eye':d.ellipse((x-6,y-3,x+6,y+3),fill=PAPER);d.ellipse((x-2,y-2,x+2,y+2),fill=AUR)
def sceneD(t,u):
    im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im)
    desk(d,hx('#F6D9C9'))
    d.rectangle((196,14,304,94),fill=hx('#E9C3B0'))
    sky_=Image.new('RGB',(100,72));sky(sky_,[hx('#A77BFF'),hx('#F2A7C8'),hx('#FFD9C2')],72) if False else None
    for y in range(18,90):
        c=[hx('#A77BFF'),hx('#C89BE8'),hx('#F2A7C8'),hx('#FFD9C2')][min(3,(y-18)//18)];d.line((200,y,300,y),fill=c)
    d.ellipse((232,66,252,86),fill=hx('#FFF2C2'))
    d.rectangle((200,80,300,90),fill=hx('#3F8F55'))
    d.rectangle((249,18,251,90),fill=hx('#E9C3B0'));d.rectangle((200,53,300,55),fill=hx('#E9C3B0'))
    # books stack
    cols=[VIO,AUR,LIMA,ROSA,LIL,hx('#5DB85F')]
    for k in range(6):d.rectangle((22+(k%2)*3,116-k*7,64+(k%2)*3,122-k*7),fill=cols[k])
    # polilla behind desk reading
    polilla(im,140,126,0,face=1,scale=3,reading=True)
    d=ImageDraw.Draw(im)
    d.polygon([(112,122),(140,116),(140,132),(112,136)],fill=PAPER);d.polygon([(140,116),(168,122),(168,136),(140,132)],fill=hx('#E9E3F2'))
    d.rectangle((104,122,176,126),fill=hx('#9A6A45')) if False else None
    d.rectangle((0,130,W,H),fill=hx('#7A4E33'));d.rectangle((0,130,W,133),fill=hx('#9A6A45'))
    d.polygon([(112,128),(140,122),(140,138),(112,142)],fill=PAPER);d.polygon([(140,122),(168,128),(168,142),(140,138)],fill=hx('#E9E3F2'))
    if u>3.0:
        for k in range(30):
            st=3.0+k*0.6;a=u-st
            if 0<=a<2.6:
                kind=ICONS[k%len(ICONS)];x=140+((k*37)%90-45)+math.sin(a*3+k)*4;y=122-a*26
                icon(d,kind,x,y)
    return im
# ---------------- scene E: title ----------------
DAWN=[hx('#5B3FA8'),hx('#A77BFF'),hx('#F2A7C8'),hx('#FFD9C2')]
SKYE=Image.new('RGB',(W,H));sky(SKYE,DAWN,120)
LOGO=Image.open('logo_mediano.png').convert('RGBA')
def sceneE(t,u):
    im=SKYE.copy();d=ImageDraw.Draw(im)
    d.ellipse((140,48,154,62),fill=hx('#FFF2C2'))
    d.polygon([(150,120),(205,60),(224,73),(240,66),(300,120)],fill=hx('#2E6B45'));d.polygon([(205,60),(224,73),(224,120),(205,120)],fill=hx('#245A3A'))
    d.rectangle((224,74,226,116),fill=hx('#C7E8FF'))
    for y in range(74,116):
        if (y-int(t*16))%6==0:d.point((225,y),fill=hx('#8CC4FA'))
    d.ellipse((-40,100,150,150),fill=hx('#3F8F55'));d.ellipse((120,104,360,160),fill=hx('#378049'));d.rectangle((0,140,W,H),fill=hx('#2A6E3F'))
    return im
def pop(a):return None if a<0 else [0.6,1.12,0.96,1][min(3,int(a*FPS))]
def wipe(big,t):
    bounds=[]
    for a,b in zip(TIM,TIM[1:]):
        if a['sc']!=b['sc']:bounds.append(b['s'])
    D=ImageDraw.Draw(big)
    for bi,b in enumerate(bounds):
        dd=t-b
        if abs(dd)<0.42:
            cov=1-abs(dd)/0.42;rr=random.Random(bi)
            cells=[(x,y) for y in range(9) for x in range(16)];vals=[rr.random() for _ in cells]
            for (x,y),v in zip(cells,vals):
                if v<cov:D.rectangle((x*120,y*120,x*120+119,y*120+119),fill=[VIO,LIL,AUR,INK][int(v*97)%4])
def render(t):
    i=segidx(t);seg=TIM[i];sc=seg['sc'];b0,_=scene_bounds(sc);u=t-b0
    cur=None;flips=0
    if sc=='A':
        im=sceneA(t,u,None)
        big=im.resize((W*S,H*S),Image.NEAREST).convert('RGBA')
        cur=write_list(big,t,i)
        writing=(i==1 and t>TIM[1]['vs']+1.6) or (seg['item'] is not None and seg['vs']<=t<=seg['ve'])
        im2=Image.new('RGBA',(W,H));pencil(im2,cur,t,writing)
        big.alpha_composite(im2.resize((W*S,H*S),Image.NEAREST))
    elif sc=='B':
        im,flips,a,ob=sceneB(t,u);big=im.resize((W*S,H*S),Image.NEAREST).convert('RGBA');calendar_text(big,t,u,flips)
        write_list(big,TIM[5]['e'],5);big.alpha_composite(ob.resize((W*S,H*S),Image.NEAREST))
    elif sc=='C':big=sceneC(t,u).resize((W*S,H*S),Image.NEAREST).convert('RGBA')
    elif sc=='D':big=sceneD(t,u).resize((W*S,H*S),Image.NEAREST).convert('RGBA')
    else:
        big=sceneE(t,u).resize((W*S,H*S),Image.NEAREST).convert('RGBA');D=ImageDraw.Draw(big)
        k=pop(u-0.5)
        if k:lg=LOGO.resize((int(600*k),int(600*k*LOGO.height/LOGO.width)),Image.NEAREST);big.alpha_composite(lg,(960-lg.width//2,250-lg.height//2+60))
        for txt,f,y,st,c in [('en el refugio',FJ(99),470,1.2,PAPER),('episodio 1 · el sendero',FJ(46),620,2.0,LIMA)]:
            if u>st:
                tw=D.textlength(txt,font=f);D.text((960-tw/2+6,y+6),txt,font=f,fill=INK);D.text((960-tw/2,y),txt,font=f,fill=c)
    if seg.get('jet'):
        uu=t-seg['s'];dur=seg['e']-seg['s']
        inn=[1,0.6,0.3,0.1,0][min(4,int(uu*FPS/1.5))];out=[0,0.1,0.3,0.6,1][min(4,max(0,int((uu-(dur-0.6))*FPS/1.5)))] if uu>dur-0.6 else 0
        off=max(inn,out);fr=int(round(t*FPS));talk=MOUTH[fr] if fr<len(MOUTH) else False;blink=fr%40>=38
        sp=Image.open(f"{seg['jet']}_boca-{'abierta' if talk else 'cerrada'}_ojos-{'cerrados' if blink else 'abiertos'}.png").convert('RGBA').resize((768,768),Image.NEAREST)
        big.alpha_composite(sp,(1920-768-40+int(off*900),1080-768+40-(int(t*2)%2)*12))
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
