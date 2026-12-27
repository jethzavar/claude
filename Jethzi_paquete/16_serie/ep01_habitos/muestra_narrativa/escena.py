import json,math,random,sys
from PIL import Image,ImageDraw,ImageFont
J=json.load(open('timing.json'));TIM=J['tim'];MOUTH=J['mouth']
FPS=12;W,H=320,180;S=6
random.seed(7)
def lerp(a,b,k):return tuple(int(a[i]+(b[i]-a[i])*k) for i in range(3))
def hexc(h):h=h.lstrip('#');return tuple(int(h[i:i+2],16) for i in (0,2,4))
SKY={'dawn':[hexc('#5B3FA8'),hexc('#A77BFF'),hexc('#F2A7C8'),hexc('#FFD9C2')],
     'day':[hexc('#3E7BE0'),hexc('#5C9CF0'),hexc('#8CC4FA'),hexc('#C7E8FF')],
     'dusk':[hexc('#2D2668'),hexc('#7A4FB0'),hexc('#E58BB0'),hexc('#FFC48A')],
     'night':[hexc('#0E0B24'),hexc('#1C1748'),hexc('#2D2668'),hexc('#3D3480')],
     'rain':[hexc('#4A4E66'),hexc('#5D6380'),hexc('#7A8099'),hexc('#9AA0B5')]}
def skycols(tod):
    # tod 0..1 dawn->day->dusk->night
    keys=[(0,'dawn'),(0.25,'day'),(0.6,'day'),(0.8,'dusk'),(1.0,'night')]
    for (a,ka),(b,kb) in zip(keys,keys[1:]):
        if tod<=b:k=(tod-a)/(b-a) if b>a else 0;return [lerp(SKY[ka][i],SKY[kb][i],k) for i in range(4)]
    return SKY['night']
BAYER=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
# path polyline
def pathpt(p):
    x=27+p*300
    y=118+p*40-34*p*p+8*math.sin(p*6)
    return x,y
PS=[pathpt(i/200) for i in range(201)]
HOUSE=(10,90)
blades=[]
for i in range(1500):
    y=random.uniform(112,182);x=random.uniform(-4,324)
    depth=(y-112)/70
    h=(3+depth*10)*random.uniform(0.7,1.15)
    # nearest path param and dist
    best=(1e9,0)
    for j in range(0,201,4):
        d=math.hypot(PS[j][0]-x,(PS[j][1]-y)*1.6)
        if d<best[0]:best=(d,j)
    blades.append(dict(x=x,y=y,h=h,c=random.randint(0,3),d=best[0],j=best[1],ph=random.uniform(0,6.28)))
blades.sort(key=lambda b:b['y'])
GR=[hexc('#1F5E3A'),hexc('#2E7D46'),hexc('#3F9A52'),hexc('#5DB85F')]
GRDRY=hexc('#9C8A4E')
DIRT=[hexc('#8A6A4A'),hexc('#A7835C')]
wear=[0.0]*201
def addwear(p,amt):
    j=int(max(0,min(200,p*200)))
    for k in range(max(0,j-3),min(201,j+4)):wear[k]=min(1,wear[k]+amt*(1-wear[k]))
def seg_at(t):
    for s in TIM:
        if s['s']<=t<s['e']:return s
    return TIM[-1]
def bob(t):return int(t*6)%2
def draw_walker(d,x,y,fr,face=1,happy=False,_big=True):
    if _big:
        sp=Image.new('RGBA',(20,20));sd=ImageDraw.Draw(sp);draw_walker(sd,10,18,fr,face,happy,False)
        sp=sp.resize((40,40),Image.NEAREST);d._image.paste(sp,(int(x)-20,int(y)-36),sp);return
    x=int(x);y=int(y)
    L=hexc('#A77BFF');LD=hexc('#5B3FA8');WG=hexc('#F4F1EA');SC=hexc('#6FF3E3');INK=hexc('#141216')
    # wings
    d.rectangle((x-6,y-11,x-3,y-7),fill=WG);d.rectangle((x+3,y-11,x+6,y-7),fill=WG)
    d.point((x-5,y-10),fill=SC);d.point((x+5,y-10),fill=SC)
    # body
    d.ellipse((x-3,y-12,x+3,y-2),fill=L);d.rectangle((x+1,y-10,x+3,y-3),fill=LD)
    # legs
    if fr%2==0:d.line((x-2,y-2,x-2,y),fill=LD);d.line((x+1,y-2,x+2,y),fill=LD)
    else:d.line((x-1,y-2,x-2,y),fill=LD);d.line((x+2,y-2,x+1,y),fill=LD)
    # scarf
    d.rectangle((x-3,y-7,x+3,y-6),fill=SC);d.point((x-4,y-5),fill=SC)
    # head antennae eyes
    d.line((x-1,y-12,x-3,y-15),fill=LD);d.line((x+1,y-12,x+3,y-15),fill=LD)
    d.point((x-3,y-15),fill=SC);d.point((x+3,y-15),fill=SC)
    d.point((x+0+face,y-10),fill=INK);d.point((x-2+face,y-10),fill=INK)
    if happy:d.point((x-1+face,y-8),fill=INK)
def render(t,fi,state):
    seg=seg_at(t);k=seg['k'];u=t-seg['s'];dur=seg['e']-seg['s']
    tod=0.05;rain=False;walker=None;day=None;happy=False;window=False
    if k in('intro','campo'):tod=0.05+0.04*(u/dur)
    elif k=='dia1':
        tod=0.06+0.18*u/dur;day=1;p=min(1,max(0,(u-0.4)/(dur-0.8)))
        # hesitant: slow, pause midway
        p=p*0.45 if p<0.5 else 0.225+(p-0.5)*1.55 if p<0.75 else 0.6125+(p-0.75)*1.55
        walker=(min(1,p),math.sin(u*2.3)*5)
    elif k=='dia2':
        tod=0.08+0.2*u/dur;day=2;p=min(1,max(0,(u-0.2)/(dur-0.5)));walker=(p,math.sin(u*1.5)*2)
    elif k=='montaje':
        n=39;cyc=dur/n;i=min(n-1,int(u/cyc));day=3+i
        tod=((u/(cyc*6))%1)*0.92
        c3=cyc*3;v=(u%c3)/c3;walker=(v,0)
    elif k=='sendero':
        tod=0.3+0.3*u/dur;day=42;p=min(1,max(0,(u-0.2)/(dur*0.7)));walker=(p,0);happy=True
    elif k=='lluvia':rain=True;tod=0.3;day=43;window=True
    elif k=='despues':
        tod=0.06+0.15*u/dur;day=44;p=max(0,(u-1.0)/(dur+3));walker=(p,0);happy=True
    elif k=='jethzi':
        tod=0.25+0.4*u/dur;day=44;walker=(min(1,0.25+u/(dur*1.6)),0);happy=True
    # wear updates (deterministic progression)
    if walker and k!='intro':
        addwear(walker[0],{'dia1':0.015,'dia2':0.03,'montaje':0.11,'sendero':0.01,'despues':0.005,'jethzi':0.005}[k])
    im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im)
    cols=SKY['rain'] if rain else skycols(tod)
    for y in range(0,112):
        f=y/112*3;i=min(2,int(f));fr=f-i
        for x in range(W):
            c=cols[i+1] if fr*16>BAYER[y%4][x%4]+ (0 if fr<0.5 else 0) else cols[i]
            im.putpixel((x,y),c)
    # sun/moon
    if not rain:
        if tod<0.8:
            pr=tod/0.8 if k=='montaje' else 0.32;sx=int(-12+pr*344);sy=int(128-math.sin(pr*math.pi)*100)
            d.ellipse((sx-7,sy-7,sx+7,sy+7),fill=hexc('#FFF2C2'))
        else:
            d.ellipse((250,22,260,32),fill=hexc('#F4F1EA'));d.ellipse((253,20,263,30),fill=cols[1])
            for i in range(14):random.seed(i);d.point((random.randint(0,319),random.randint(0,80)),fill=hexc('#F4F1EA'))
    # clouds
    for i,(cx,cy,w) in enumerate([(60,30,26),(170,18,34),(260,40,22)]):
        x=int((cx+t*(2+i))%360)-20;c=hexc('#7A8099') if rain else hexc('#F4F1EA')
        d.rectangle((x,cy,x+w,cy+5),fill=c);d.rectangle((x+5,cy-4,x+w-6,cy),fill=c)
    # far hills + mountain with waterfall
    d.polygon([(150,112),(205,52),(225,66),(240,58),(300,112)],fill=hexc('#2E6B45'))
    d.polygon([(205,52),(224,65),(224,112),(205,112)],fill=hexc('#245A3A'))
    wf=hexc('#C7E8FF') if not rain else hexc('#9AA0B5')
    wd=hexc('#8CC4FA') if not rain else hexc('#7A8099')
    d.rectangle((224,66,226,112),fill=wf)
    for y in range(66,112):
        for x in (224,225,226):
            if (y-int(t*16)+x*3)%6==0: d.point((x,y),fill=wd)
    d.ellipse((219,108,231,114),fill=wf)
    d.ellipse((-40,92,140,140),fill=hexc('#3F8F55'));d.ellipse((120,96,360,150),fill=hexc('#378049'))
    from valle_mapa import HOUSES,house as vhouse
    for (nx,ny,roof) in HOUSES[1:]:
        vhouse(d,nx,ny,roof,wall=hexc('#D8D2E4'),lit=(rain or tod>0.75),hexc=hexc)
    # house
    hx,hy=HOUSE
    d.rectangle((hx,hy+6,hx+22,hy+26),fill=hexc('#F4F1EA'));d.rectangle((hx+17,hy+6,hx+22,hy+26),fill=hexc('#DCD6E8'))
    d.polygon([(hx-3,hy+7),(hx+11,hy-4),(hx+25,hy+7)],fill=hexc('#5B3FA8'));d.polygon([(hx+11,hy-4),(hx+25,hy+7),(hx+11,hy+7)],fill=hexc('#4A3290'))
    d.rectangle((hx+14,hy+16,hx+19,hy+26),fill=hexc('#8A6A4A'))
    wl=hexc('#FFE59A') if (rain or tod>0.75) else hexc('#C7E8FF')
    d.rectangle((hx+3,hy+11,hx+10,hy+17),fill=wl)
    if window:
        draw_walker(d,hx+7,hy+20,0,face=1,_big=False)
        d.rectangle((hx+3,hy+18,hx+10,hy+21),fill=hexc('#F4F1EA'))
    # ground base
    d.rectangle((0,112,W,H),fill=hexc('#2A6E3F'))
    # dirt path by wear
    for j in range(201):
        w=wear[j]
        if w<0.03:continue
        x,y=PS[j];rw=2+w*10
        c=lerp(hexc('#2A6E3F'),DIRT[j%2],min(1,w*1.3))
        d.ellipse((x-rw,y-rw*0.45,x+rw,y+rw*0.45),fill=c)
        if rain or k=='despues':
            if j%23==0 and w>0.5:d.ellipse((x-3,y-1,x+3,y+1),fill=hexc('#9AC8F0'))
    # walker position
    wpos=None
    if walker:
        p,off=walker;x,y=pathpt(p);wpos=(x,y+off*0.4,int(p*200))
    drawn=False
    for b in blades:
        if wpos and not drawn and b['y']>wpos[1]:
            draw_walker(d,wpos[0],wpos[1]-bob(t),int(t*8),happy=happy);drawn=True
        w=wear[b['j']];f=max(0,1-b['d']/(4+w*12))
        h=b['h']*(1-1.0*min(1,w*1.3)*f)
        if h<0.8:continue
        sway=math.sin(t*1.7+b['ph']+b['x']*0.05)*(1.6 if not rain else 2.6)*(h/14)
        c=GR[b['c']] if w*f<0.5 else lerp(GR[b['c']],GRDRY,0.4)
        x0,y0=b['x'],b['y']
        d.line((x0,y0,x0+sway,y0-h),fill=c)
        if b['c']==3:d.point((x0+sway,y0-h),fill=hexc('#9BE07A'))
    if wpos and not drawn:draw_walker(d,wpos[0],wpos[1]-bob(t),int(t*8),happy=happy)
    # flowers near edges
    if rain:
        rr=random.Random(42)
        for i in range(160):
            x0=rr.uniform(-20,W);v=rr.uniform(150,230);ph=rr.uniform(0,H+20);ln=rr.randint(4,7)
            y=(ph+t*v)%(H+20)-10;x=x0+y*0.12
            c=hexc('#C7E8FF') if i%3 else hexc('#9AB8D8')
            d.line((x,y,x+ln*0.12,y+ln),fill=c)
    big=im.resize((W*S,H*S),Image.NEAREST).convert('RGBA')
    D=ImageDraw.Draw(big);F=ImageFont.truetype('JethziPixel-Regular.ttf',66);F2=ImageFont.truetype('JethziPixel-Regular.ttf',40)
    if day:
        txt=f'día {day}';x0,y0=60,50
        tw=D.textlength(txt,font=F)
        D.rectangle((x0-18,y0-12,x0+tw+18,y0+78),fill=hexc('#F4F1EA'),outline=hexc('#141216'),width=6)
        D.rectangle((x0-6,y0+78,x0+tw+30,y0+90),fill=hexc('#141216'))
        D.text((x0,y0),txt,font=F,fill=hexc('#141216'))
    # Jethzi pop-in
    if seg.get('jet'):
        sl=min(1,u/0.5);out=max(0,(u-(dur-0.8))/0.5)
        steps=[1,0.6,0.3,0.1,0];off=steps[min(4,int(sl*4))] if out==0 else [0,0.1,0.3,0.6,1][min(4,int(out*4))]
        fr=int(round(t*FPS));talk=MOUTH[fr] if fr<len(MOUTH) else False;blink=(fr%40)>=38
        sp=Image.open(f"{seg['jet']}_boca-{'abierta' if talk else 'cerrada'}_ojos-{'cerrados' if blink else 'abiertos'}.png").convert('RGBA').resize((768,768),Image.NEAREST)
        x=1920-768-40+int(off*900);y=1080-768+40-(bob(t)*12)
        big.alpha_composite(sp,(x,y))
    # fade in/out
    a=0
    if t<0.6:a=1-t/0.6
    total=TIM[-1]['e']
    if t>total-0.8:a=(t-(total-0.8))/0.8
    if a>0:
        ov=Image.new('RGBA',big.size,(20,18,22,int(255*min(1,a))));big.alpha_composite(ov)
    return big.convert('RGB')
if __name__=='__main__':
    import os
    total=TIM[-1]['e'];n=int(total*FPS)
    only=[float(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else None
    os.makedirs('f',exist_ok=True)
    for fi in range(n):
        t=fi/FPS
        if only:
            # still need wear progression: simulate
            im=render(t,fi,None)
            for o in only:
                if abs(o-t)<0.5/FPS:im.save(f'pv_{o}.png')
        else:
            render(t,fi,None).save(f'f/{fi:05d}.png')
    print('frames',n,'dur',round(total,1))
