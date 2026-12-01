# /// script
# dependencies = ["pillow"]
# [tool.uv]
# exclude-newer = "14 days"
# ///
# Historias de los dias 16, 18 y 19 (estilo oscuro premium). El mismo archivo vive en cada carpeta:
# el dia sale del nombre de la carpeta. Los huecos para stickers quedan libres a proposito.
import os, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
OUT = os.path.dirname(os.path.abspath(__file__))
DIA = os.path.basename(os.path.dirname(OUT))
ROOT = "C:/Users/PC/tripiciel-assets/semana-01/"
ISO = ROOT + "dia-01/reels/reel-4/isotipo.png"
LOGO = ROOT + "dia-01/reels/reel-4/logo-horizontal.png"
F = "C:/Users/PC/video-editor/assets/fonts/"
W, H = 1080, 1920
VIO=(91,91,245); LAV=(169,156,255); CRE=(246,242,234); LIM=(198,244,50); GRY=(196,196,206)
FN={"black":"Inter-Black.otf","bold":"Inter-Bold.otf","reg":"Inter-Regular.otf","play":"PlayfairDisplay-Italic-VF.ttf","mono":"IBMPlexMono-Bold.ttf"}
def f(n,s): return ImageFont.truetype(F+FN[n],s)

def vignette(im, k=.8):
    m = Image.new("L",(W,H),0); ImageDraw.Draw(m).ellipse((-260,-160,W+260,H+160),fill=255)
    out = Image.composite(im,Image.new("RGB",(W,H),0),m.filter(ImageFilter.GaussianBlur(240)))
    return Image.blend(im,out,k)

def bg(glow=(540,900), gcol=(60,40,150), seed=1, tint=(7,10,28)):
    rnd = random.Random(seed); im = Image.new("RGB",(W,H),tint)
    g = Image.new("RGB",(W,H),0); ImageDraw.Draw(g).ellipse((glow[0]-560,glow[1]-620,glow[0]+560,glow[1]+620),fill=gcol)
    im = ImageChops.add(im,g.filter(ImageFilter.GaussianBlur(260)))
    bk = Image.new("RGB",(W,H),0); d = ImageDraw.Draw(bk)
    for _ in range(26):
        x,y,r = rnd.randint(0,W),rnd.randint(0,H),rnd.randint(14,60)
        c = rnd.choice([(120,96,50),(90,80,60),(60,60,140),(80,70,150)]); k = rnd.uniform(.12,.35)
        d.ellipse((x-r,y-r,x+r,y+r),fill=tuple(int(v*k) for v in c))
    return vignette(ImageChops.add(im,bk.filter(ImageFilter.GaussianBlur(9))))

def glow(im, box, col, blur, rect=False):
    g = Image.new("RGB",im.size,0); d = ImageDraw.Draw(g)
    (d.rounded_rectangle(box,60,fill=col) if rect else d.ellipse(box,fill=col))
    return ImageChops.add(im,g.filter(ImageFilter.GaussianBlur(blur)))

def tw(d,t,fo): return d.textlength(t,font=fo)
def center(d,y,t,fo,col=CRE): d.text(((W-tw(d,t,fo))/2,y),t,font=fo,fill=col)
def runs(d,y,parts,size=54):
    fr, fb = f("bold",size), f("black",size)
    tot = sum(tw(d,t,fb if a else fr) for t,a in parts); x = (W-tot)/2
    for t,a in parts:
        fo = fb if a else fr; d.text((x,y),t,font=fo,fill=a if a else CRE); x += tw(d,t,fo)

def star(d, cx, cy, r, col=VIO):
    k = r*.28
    d.polygon([(cx,cy-r),(cx+k,cy-k),(cx+r,cy),(cx+k,cy+k),(cx,cy+r),(cx-k,cy+k),(cx-r,cy),(cx-k,cy-k)],fill=col)

def iso(im, x=70, y=230, s=74):
    i = Image.open(ISO).convert("RGBA"); i = i.resize((s,int(i.height*s/i.width)),Image.LANCZOS); im.paste(i,(x,y),i)

def sign(im):
    iso(im); star(ImageDraw.Draw(im), W-100, 268, 26)

def shadow_paste(im, src, pos, mask, blur=40, off=(0,30), op=200):
    sh = Image.new("L",im.size,0); sh.paste(mask.point(lambda v: v*op//255),(pos[0]+off[0],pos[1]+off[1]))
    im.paste(Image.new("RGB",im.size,0),(0,0),sh.filter(ImageFilter.GaussianBlur(blur))); im.paste(src,pos,mask)

def glass(im, box, r=44, col=(26,22,62), edge=(120,110,230)):
    x0,y0,x1,y1 = box; w,h = x1-x0,y1-y0
    card = Image.new("RGB",(w,h)); cd = ImageDraw.Draw(card)
    for i in range(h): cd.line((0,i,w,i),fill=tuple(int(c*(1.15-.45*i/h)) for c in col))
    m = Image.new("L",(w,h),0); ImageDraw.Draw(m).rounded_rectangle((0,0,w-1,h-1),r,fill=255)
    shadow_paste(im,card,(x0,y0),m,blur=36,off=(0,28),op=230)
    d = ImageDraw.Draw(im); d.rounded_rectangle(box,r,outline=edge,width=3)
    d.line((x0+r,y0+3,x1-r,y0+3),fill=tuple(min(255,v+70) for v in edge),width=2)
    return d

def framed(im, frame, box, r=40, halo=(90,70,36)):
    x0,y0,x1,y1 = box; bw,bh = x1-x0,y1-y0
    sc = max(bw/frame.width,bh/frame.height)
    fr = frame.resize((int(frame.width*sc+.5),int(frame.height*sc+.5)),Image.LANCZOS)
    l,t = (fr.width-bw)//2,(fr.height-bh)//2; fr = fr.crop((l,t,l+bw,t+bh))
    m = Image.new("L",(bw,bh),0); ImageDraw.Draw(m).rounded_rectangle((0,0,bw-1,bh-1),r,fill=255)
    im.paste(glow(im,(x0-20,y0-20,x1+20,y1+20),halo,70,True))
    shadow_paste(im,fr,(x0,y0),m,blur=50,off=(0,40),op=230)
    gl = Image.new("RGBA",(bw,bh),(0,0,0,0)); gd = ImageDraw.Draw(gl)
    for i in range(bh//2): gd.line((0,i,bw,i),fill=(255,255,255,int(22*(1-i/(bh/2)))))
    gl.putalpha(ImageChops.multiply(gl.getchannel("A"),m)); im.paste(gl,(x0,y0),gl)
    ImageDraw.Draw(im).rounded_rectangle(box,r,outline=(120,110,230),width=3)

def pill(im, y, text, col=LAV):
    d = ImageDraw.Draw(im); fo = f("bold",40); pw = tw(d,text,fo)+150; x = (W-pw)/2
    d.rounded_rectangle((x,y,x+pw,y+92),46,outline=col,width=3,fill=(22,18,52))
    d.text((x+44,y+22),text,font=fo,fill=CRE)
    ax = x+pw-62; d.line((ax-24,y+46,ax+12,y+46),fill=col,width=5); d.polygon([(ax+24,y+46),(ax+4,y+31),(ax+4,y+61)],fill=col)

def sticker_zone(im, box):
    # hueco libre para el sticker: solo un halo suave y una flecha que lo senala, sin marco
    im.paste(glow(im,box,(40,32,90),90,True))
    d = ImageDraw.Draw(im); cx = (box[0]+box[2])//2
    d.polygon([(cx,box[1]-24),(cx-18,box[1]-52),(cx+18,box[1]-52)],fill=LAV)

def chat_bubble(d, box, col=VIO):
    x0,y0,x1,y1 = box; d.rounded_rectangle(box,40,fill=col)
    d.polygon([(x0+60,y1-4),(x0+40,y1+40),(x0+120,y1-4)],fill=col)

# ---------------- dia 16 ----------------
def d16_1():
    im = bg((540,760),(70,50,140),161)
    im = glow(im,(330,380,750,760),(70,90,20),110); d = ImageDraw.Draw(im)
    center(d,300,"ENCUESTA",f("mono",28),LAV)
    # dos barras: ventas suben, ganancia baja (cifras de ejemplo)
    bx = [(250,"VENTAS","+20 %",(720,560)),(590,"TE QUEDA","−10 %",(560,720))]
    for x,lab,num,(ya,yb) in bx:
        for i,(y,c) in enumerate([(ya,(60,58,90)),(yb,VIO if lab=="VENTAS" else LAV)]):
            xx = x+i*120; d.rounded_rectangle((xx,y,xx+96,820),18,fill=c)
        center_x = x+108; fo = f("black",54); d.text((center_x-tw(d,num,fo)/2,470),num,font=fo,fill=LIM)
        fo2 = f("mono",26); d.text((center_x-tw(d,lab,fo2)/2,840),lab,font=fo2,fill=GRY)
    center(d,885,"año pasado  ·  este año",f("reg",28),GRY)
    runs(d,960,[("¿Tu negocio ",None),("vende más",LAV)],56)
    runs(d,1034,[("que el año pasado",None)],56)
    runs(d,1108,[("pero ",None),("te queda menos",LAV),("?",None)],56)
    sticker_zone(im,(190,1250,890,1510))
    d = ImageDraw.Draw(im); center(d,1560,"Cifras de ejemplo",f("reg",30),GRY)
    sign(im); return im

def d16_2():
    im = bg((540,980),(100,70,40),162); d = ImageDraw.Draw(im)
    center(d,300,"ANTES Y DESPUÉS",f("mono",28),LAV)
    runs(d,370,[("Así se ve un video ",None),("común…",GRY)],50)
    runs(d,440,[("y así ",None),("editado",LAV)],50)
    a = Image.open(os.path.join(OUT,"cuadro-antes.jpg")).convert("RGB")
    b = Image.open(os.path.join(OUT,"cuadro-despues.jpg")).convert("RGB")
    framed(im,a,(80,580,520,1362),halo=(40,40,50))
    framed(im,b,(560,580,1000,1362),halo=(70,60,150))
    d = ImageDraw.Draw(im)
    for x,t,c in [(300,"ANTES",GRY),(780,"DESPUÉS",LAV)]:
        fo = f("mono",30); pw = tw(d,t,fo)+56
        d.rounded_rectangle((x-pw/2,1390,x+pw/2,1450),30,fill=(22,18,52),outline=c,width=2)
        d.text((x-tw(d,t,fo)/2,1400),t,font=fo,fill=c)
    center(d,1490,"Grabado con el celular  →  editado por nosotros",f("reg",32),GRY)
    center(d,1540,"Video real de Nacusi Muebles",f("reg",28),(150,150,165))
    sign(im); return im

def d16_3():
    im = bg((540,820),(60,44,150),163)
    im = glow(im,(260,420,820,900),(60,60,170),120); d = ImageDraw.Draw(im)
    center(d,300,"VIDEO GRATIS",f("mono",28),LAV)
    # celular con un video y una flecha de vuelta
    glass(im,(380,430,700,930),48,(18,16,44)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((404,470,676,890),30,fill=(34,30,80))
    d.polygon([(510,610),(510,750),(620,680)],fill=CRE)
    d.rounded_rectangle((500,446,580,458),6,fill=(60,56,110))
    d.arc((200,520,880,1060),200,330,fill=LAV,width=6); d.polygon([(842,612),(860,660),(812,650)],fill=LAV)
    star(d,760,470,22,CRE)
    runs(d,1010,[("¿Tienes un negocio?",None)],60)
    runs(d,1100,[("Mándanos un video de tu producto",None)],44)
    runs(d,1160,[("y te lo devolvemos ",None),("editado gratis",LAV)],44)
    pill(im,1290,"Escríbenos por mensaje directo")
    d = ImageDraw.Draw(im); center(d,1420,"Somos Maciel y Tripicchio",f("reg",32),GRY)
    sign(im); return im

# ---------------- dia 18 ----------------
def d18_1():
    im = bg((540,950),(60,44,150),181); d = ImageDraw.Draw(im)
    center(d,300,"ASÍ TRABAJAMOS",f("mono",28),LAV)
    runs(d,370,[("Tres pasos, ",None),("sin vueltas",LAV)],56)
    steps = [("1","Nos mandas el video","Grabado con tu celular, tal cual"),
             ("2","Lo editamos","Cortes, textos, música y color"),
             ("3","Lo publicas","Listo para tus redes")]
    y = 520
    for i,(n,t,s) in enumerate(steps):
        d = glass(im,(110,y,970,y+260),44)
        d.ellipse((150,y+70,270,y+190),fill=VIO)
        fo = f("black",64); d.text((210-tw(d,n,fo)/2,y+88),n,font=fo,fill=LIM)
        d.text((310,y+72),t,font=f("bold",50),fill=CRE)
        d.text((310,y+146),s,font=f("reg",34),fill=GRY)
        if i < 2:
            cx = 540; d.line((cx,y+272,cx,y+318),fill=LAV,width=5)
            d.polygon([(cx,y+332),(cx-14,y+312),(cx+14,y+312)],fill=LAV)
        y += 340
    sign(im); return im

def d18_2():
    im = bg((540,900),(70,50,160),182)
    im = glow(im,(240,560,840,1100),(70,66,190),130); d = ImageDraw.Draw(im)
    center(d,300,"QUIÉNES SOMOS",f("mono",28),LAV)
    lg = Image.open(LOGO).convert("RGBA"); s = 640
    lg = lg.resize((s,int(lg.height*s/lg.width)),Image.LANCZOS)
    ly = 760-lg.height//2; im.paste(lg,((W-s)//2,ly),lg); d = ImageDraw.Draw(im)
    runs(d,1000,[("Somos dos ",None),("personas reales",LAV)],60)
    # dos tarjetas con nombres
    for x0,nm,rol in [(110,"Maciel","Contador público"),(560,"Tripicchio","Videos y redes")]:
        d = glass(im,(x0,1120,x0+410,1340),40)
        d.text((x0+205-tw(d,nm,f("black",54))/2,1160),nm,font=f("black",54),fill=CRE)
        d.text((x0+205-tw(d,rol,f("reg",32))/2,1248),rol,font=f("reg",32),fill=GRY)
    d = ImageDraw.Draw(im); center(d,1410,"Te responde una persona, siempre",f("reg",34),GRY)
    star(d,W-100,268,26); return im

def d18_3():
    im = bg((540,800),(60,44,150),183)
    im = glow(im,(330,380,750,760),(80,62,30),100); d = ImageDraw.Draw(im)
    center(d,300,"CAJA DE PREGUNTAS",f("mono",28),LAV)
    # claqueta simple
    d.rounded_rectangle((400,520,680,720),22,fill=(30,28,52)); d.rectangle((400,470,680,520),fill=CRE)
    for i in range(5): d.polygon([(410+i*56,470),(440+i*56,470),(420+i*56,520),(390+i*56,520)],fill=(7,10,28))
    d.polygon([(510,570),(510,680),(600,625)],fill=LAV)
    runs(d,800,[("¿Qué video te gustaría",None)],58)
    runs(d,876,[("tener para ",None),("tu negocio",LAV),("?",None)],58)
    center(d,968,"Te leemos y te respondemos",f("reg",36),GRY)
    sticker_zone(im,(160,1090,920,1460))
    sign(im); return im

# ---------------- dia 19 ----------------
def d19_1():
    im = bg((540,800),(70,46,140),191)
    im = glow(im,(330,380,750,760),(70,50,120),100); d = ImageDraw.Draw(im)
    center(d,300,"CAJA DE PREGUNTAS",f("mono",28),LAV)
    # signo de pregunta grande con brillo
    fo = f("play",300); t = "?"; d.text(((W-tw(d,t,fo))/2,380),t,font=fo,fill=LAV)
    runs(d,800,[("¿Qué es lo que ",None),("más te cuesta",LAV)],58)
    runs(d,876,[("de tu negocio?",None)],58)
    center(d,968,"Cuéntanos, te leemos",f("reg",36),GRY)
    sticker_zone(im,(160,1090,920,1460))
    sign(im); return im

def d19_2():
    im = bg((540,820),(60,44,150),192)
    im = glow(im,(300,420,780,900),(60,80,20),120); d = ImageDraw.Draw(im)
    center(d,300,"PARA TI",f("mono",28),LAV)
    # regalo: caja con mono
    d.rounded_rectangle((390,600,690,840),20,fill=VIO); d.rounded_rectangle((370,540,710,620),18,fill=LAV)
    d.rectangle((520,540,560,840),fill=CRE)
    d.ellipse((470,480,540,550),outline=CRE,width=14); d.ellipse((540,480,610,550),outline=CRE,width=14)
    star(d,760,520,22,CRE)
    runs(d,940,[("Si llegaste hasta acá:",None)],56)
    runs(d,1030,[("tenemos un ",None),("video de prueba gratis",LAV)],46)
    runs(d,1090,[("para tu negocio",None)],46)
    pill(im,1220,"Escríbenos por mensaje directo")
    d = ImageDraw.Draw(im); center(d,1350,"Te responde Maciel o Tripicchio",f("reg",32),GRY)
    sign(im); return im

DIAS = {"dia-16":[d16_1,d16_2,d16_3],"dia-18":[d18_1,d18_2,d18_3],"dia-19":[d19_1,d19_2]}
if __name__ == "__main__":
    for i,fn in enumerate(DIAS[DIA],1):
        fn().save(os.path.join(OUT,f"historia-{i}.jpg"),quality=95)
        print(DIA,"historia",i)
