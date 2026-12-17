import sys, numpy as np, colorsys, random
from PIL import Image
from scipy import ndimage as ndi
# 12-17 全体マップ用: 色で判定するかわりに塗り分け図(ラベル)から描く
# 使い方: python3 ctw.py labels.png out.png [倍率=2]
lab_path, out = sys.argv[1], sys.argv[2]
K = int(sys.argv[3]) if len(sys.argv)>3 else 2
L0 = np.array(Image.open(lab_path))
H_, W_ = L0.shape[0]*K, L0.shape[1]*K
WAT,GRA,FOR,MOU,SNO,VOL,PLA = range(7)
score = np.zeros((7,H_,W_))
Lk = np.kron(L0, np.ones((K,K),dtype=L0.dtype))
for k in range(7): score[k] = ndi.gaussian_filter((Lk==k).astype(float), 1.2*K)
cls = score.argmax(0)
# clean small specks
for k in range(7):
    m = cls==k
    lab,n = ndi.label(m)
    sizes = ndi.sum(m, lab, range(1,n+1))
    for i,sz in enumerate(sizes):
        if sz < 40:
            cls[lab==i+1] = -1
idx = ndi.distance_transform_edt(cls<0, return_distances=False, return_indices=True)
cls = cls[idx[0], idx[1]]
water = cls==WAT; land = ~water
dl = ndi.distance_transform_edt(water)      # dist from land, on water
dw = ndi.distance_transform_edt(land)       # dist from water, on land
rng = np.random.RandomState(7)
def noise(sc):
    n = ndi.gaussian_filter(rng.rand(H_,W_), sc); n = (n-n.min())/(n.max()-n.min()); return n
n1 = noise(6); n2 = noise(2); n3 = noise(3.5); n4 = noise(1.2)
C = lambda x: np.array([int(x[i:i+2],16) for i in (1,3,5)])
img = np.zeros((H_,W_,3))
bayer = np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16.0
B = np.tile(bayer, (H_//4+1, W_//4+1))[:H_,:W_]
def band(cond, cols, t):   # t in [0,1] -> choose color by ordered dither
    k = len(cols)-1; f = np.clip(t,0,0.999)*k; i = np.floor(f).astype(int); fr = f-i
    i2 = np.where(fr > B, i+1, i)
    arr = np.array([C(c) for c in cols])
    img[cond] = arr[np.clip(i2,0,k)][cond]
# sea: deep -> shallow
dn = dl + (n3-0.5)*14 + (n4-0.5)*5
# 12-18 色のつなぎ目はパターンでなじませる(ドット絵のトーン): さかいの前後で 25%→50%→75% と点の多さを変える
TH = np.array([2.5, 6, 11, 18]); TW = np.array([1.6, 2.2, 3.0, 3.8])   # さかいめのはば(深いほど広く)
lv = np.zeros(dn.shape, int)
for i in range(4):
    f = np.clip((dn - TH[i]) / TW[i] + 0.5, 0, 1)      # 0=浅い側 1=深い側
    f = np.round(f*4)/4                                  # 4段(0,25,50,75,100%)
    lv += (f > B).astype(int)
seacols = np.array([C(c) for c in ['#4a98d0','#2f74b8','#1f4f8a','#163460','#102448']])
img[water] = seacols[lv][water]
spark = water & (lv>=3) & (n4>0.8) & (B<0.2)
img[spark] = C('#1c3e72')
Y,X = np.mgrid[0:H_,0:W_]
# 12-18 深い海の明るい所: 点の模様ではなく、横長のうすいむらを トーン(25/50/75%)で1段だけ明るくする
gl = ndi.gaussian_filter(rng.rand(H_//2+1, W_//3+1), (2.2,3.0))
gl = (gl-gl.min())/(gl.max()-gl.min())
gl = np.kron(gl, np.ones((2,3)))[:H_,:W_]
lift = np.clip((gl-0.48)/0.22, 0, 1)*np.clip((dl-7)/6, 0, 1)
lift = np.round(lift*4)/4
up = water & (lv>=3) & (lift > B)
img[up] = seacols[lv-1][up]
lift2 = np.round(np.clip((gl-0.70)/0.14, 0, 0.5)*np.clip((dl-9)/6, 0, 1)*4)/4   # いちばん明るい所だけ、もう1段を半分まで
up2 = up & (lift2 > B)
img[up2] = seacols[lv-2][up2]
foam = water & (dl<=1.5)
img[foam] = C('#d8f0f8')
# land base
def tone(val, ths, wid):   # 12-18 段のさかいを 25/50/75% のトーンでつなぐ(ドット絵のグラデ)
    out = np.zeros(val.shape, int)
    for t in ths:
        f = np.round(np.clip((val-t)/wid + 0.5, 0, 1)*4)/4
        out += (f > B).astype(int)
    return out
gl = tone(n3*0.6+n4*0.4 + (n1-0.5)*0.3, [0.38,0.5,0.66], 0.06)
grc = np.array([C(c) for c in ['#3c7c2c','#4c9434','#5ea83c','#78bc4c']])
m = land & (cls!=SNO); img[m] = grc[gl][m]
plc = np.array([C(c) for c in ['#9a8448','#b49c58','#cab26a','#dcc680']])
m = land & (cls==PLA); img[m] = plc[gl][m]
# 草原と高原のさかい: 3ドットのはばで点をまぜる
dP = ndi.distance_transform_edt(cls!=PLA); dG = ndi.distance_transform_edt(cls==PLA)
fP = np.round(np.clip(0.5 - np.where(cls==PLA, -dG, dP)/4.0 + 0.0, 0, 1)*4)/4   # 1=高原寄り
mixP = land & (cls==GRA) & (fP > B); img[mixP] = plc[gl][mixP]
mixG = land & (cls==PLA) & ((1-fP) > B) & (dG<3); img[mixG] = grc[gl][mixG]
vgc = np.array([C(c) for c in ['#3a2a2a','#4e3632','#64463a','#7a5844']])
m = land & (cls==VOL); img[m] = vgc[gl][m]
sl = tone(n3*0.6+n4*0.4 + (n1-0.5)*0.3, [0.36,0.5,0.62], 0.06)
snc = np.array([C(c) for c in ['#b4c4d8','#d0dce8','#eef4f8','#ffffff']])
m = land & (cls==SNO); img[m] = snc[sl][m]
# beach and cliffs
below_water = np.roll(water, -3, axis=0) | np.roll(water,-5,axis=0)
beach = land & (dw<=4) & (cls!=SNO) & (cls!=VOL)
cliff = beach & below_water & (dw<=5)
band(beach & ~cliff, ['#c8a868','#e0c488','#f0dca8'], 0.5+n2*0.5 - dw/10)
band(cliff, ['#4a3018','#6e4a28','#94683c'], (np.arange(H_)[:,None]%3==0)*0.3 + n2*0.6)
edge = land & (dw<=1.2)


# ==== 12-18 山はかたまりで描く(2×2ドット単位の高さの図から光を計算。ふもとはでこぼこ) ====
def mass_paint(maskfull, cols, seed, rough=1.0, volc=()):
    # 12-18 v3: 山を1つずつ「頂・尾根・光の面・かげの面・谷すじ」で描き、奥(上)から手前(下)へ重ねる。2×2ドット単位
    hh, ww = H_//2, W_//2
    m = maskfull[:hh*2,:ww*2].reshape(hh,2,ww,2).mean(axis=(1,3))
    r = np.random.RandomState(seed)
    M = ndi.gaussian_filter(m,1.0) > 0.45
    D = ndi.distance_transform_edt(M)
    DW = ndi.distance_transform_edt(land[:hh*2:2,:ww*2:2])   # 海からの近さ
    LV = np.full((hh,ww), -1, int); SM = np.full((hh,ww), -1, int)
    peaks = []
    for y in range(0,hh,4):
        for x in range(0,ww,6):
            cy = y + r.randint(0,4); cx = x + r.randint(0,5) + (3 if (y//4)%2 else 0)
            if cy>=hh or cx>=ww or not M[cy,cx] or DW[cy,cx] < 2.5: continue     # ふもとは岸から少し内側(上は海にはみ出してよい)
            w = 3.6 + r.rand()*2.6 + min(D[cy,cx],6)*0.5
            peaks.append((cy, cx, w, 0))
    for (vy, vx, vw) in volc:
        peaks = [p for p in peaks if not (abs(p[1]-vx) < vw*1.5 and -vw*1.4 < p[0]-vy < vw*0.7)]
    peaks.sort()
    peaks += [(vy, vx, vw, 1) for (vy, vx, vw) in sorted(volc)]   # 火山はいちばん手前に
    for (cy, cx, w, isv) in peaks:
        hgt = w*(1.15 + r.rand()*0.45) if not isv else w*1.3
        if isv: skew = 0
        ay = cy - hgt
        if not isv: skew = r.uniform(-0.35,0.35)*w
        zz = r.rand()*6.3; gul = r.randint(0,3)
        y0 = int(np.floor(ay)); y1 = int(cy)+1
        for yy in range(max(0,y0), min(hh,y1)):
            t = (yy-ay)/hgt
            if t < 0: continue
            hw = w*(t**0.8) + (0.5 if (yy+cx)%3==0 else 0)
            rx = cx + skew*t + 0.6*np.sin(yy*1.3+zz)*t     # 尾根は少しくねる
            xl, xr = int(np.floor(cx+skew*t*0.5-hw)), int(np.ceil(cx+skew*t*0.5+hw))
            for xx in range(max(0,xl), min(ww,xr+1)):
                u = (xx - (cx+skew*0.5))/w
                bot = cy - 0.55*w*u*u - (0.5 if (xx+cy)%2 else 0)*min(1,abs(u)*2)   # すそは丸く(外ほど上で終わる)
                if yy > bot: continue
                lit = xx < rx
                rel = (xx - cx)/(t*w + 0.8)                          # 頂から放射状にのびる谷すじ
                stripe = int(np.floor(rel*2.2 + gul*0.7)) % 3 == 0
                if lit:
                    v = 4 if t < 0.4 else 3
                    if stripe and 0.3 < t < 0.85: v -= 1
                    if xx <= xl and t > 0.15: v = 2                     # 左のふち(奥の山と分ける)
                else:
                    v = 1
                    if stripe and 0.35 < t < 0.8: v = 2
                    if xx >= xr and t > 0.3: v = 0
                if bot - yy < 1.2 and t > 0.4: v = max(0, v-1)          # すそのふちは暗く
                if t < 0.12 and not isv: v = 5 if lit else 3             # 頂
                if isv:
                    if t < 0.12: continue                                   # 頂は平らに切る
                    v = v + 10                                               # 火山は灰色がかった別の色
                    if t < 0.25:                                             # 火口: ふちは暗く、中は赤く光る
                        e = ((xx-cx)/(hw*0.72+0.01))**2 + ((t-0.19)/0.06)**2
                        v = 6 if e < 0.5 else (7 if e < 1.0 else (10 if t < 0.16 or not lit else 13))
                LV[yy,xx] = v
        if isv:   # 溶岩の流れ(火口から下へくねって)とけむり
            for k in range(2):
                X = int(cx + (-1 if k==0 else 1)*r.randint(1,3)); Y = int(ay + hgt*0.2)
                for st in range(int(hgt*(0.45+0.3*r.rand()))):
                    Y += 1; X = int(X + r.choice([-1,0,0,0,1]))
                    if 0<=Y<hh and 0<=X<ww and LV[Y,X] >= 0: LV[Y,X] = 7 if st%4 else 6
            for k in range(3):   # けむり: 丸いかたまりが右上へ流れる
                pcy = ay + hgt*0.1 - 1.5 - k*3.2; pcx = cx + k*1.4 + 0.5; pr = 1.6 + k*0.6
                for Y in range(int(pcy-pr-1), int(pcy+pr+2)):
                    for X in range(int(pcx-pr-1), int(pcx+pr+2)):
                        d2 = ((X-pcx)**2 + (Y-pcy)**2)/(pr*pr)
                        if d2 <= 1 and 0<=Y<hh and 0<=X<ww:
                            SM[Y,X] = 9 if (X-pcx)+(Y-pcy) < 0.3 else 8
    LV = np.where(SM >= 0, SM, LV)
    S = LV >= 0
    lv = np.clip(LV,0,15)
    pal = np.array([C(c) for c in cols + ['#ff7a28','#c43a1c','#8c8890','#c8c4c8'] + ['#3a2c2e','#5e4844','#866a5c','#ae9078','#d0b49a','#ecd8c0']])   # 10-15=火山   # 6,7=溶岩 8,9=けむり
    full = np.zeros((H_,W_),bool); full[:hh*2,:ww*2] = np.kron(S, np.ones((2,2),dtype=bool))
    lvf = np.zeros((H_,W_),int); lvf[:hh*2,:ww*2] = np.kron(lv, np.ones((2,2),dtype=int))
    sh = np.zeros_like(full); sh[3:,2:] = full[:-3,:-2]
    shade = sh & ~full & land
    img[shade] = img[shade]*np.array([0.62,0.62,0.74])
    img[full] = pal[lvf][full]
    return full
MOUNT_BROWN = ['#2e1c2a','#51302c','#7a4c34','#a6703e','#cc9858','#ecc684']
MOUNT_SNOW  = ['#3c4468','#68789c','#98a8c4','#c4d0e2','#e8eef6','#ffffff']
MOUNT_ROCK  = ['#1e1418','#38262a','#563c38','#74584a','#94765e','#b49478']
mt_full = mass_paint((ndi.gaussian_filter((cls==MOU)*1.0,3)>0.2)&land&(cls!=SNO), MOUNT_BROWN, 11)
sn_mask = (cls==SNO)&land&(ndi.gaussian_filter(rng.rand(H_,W_),9)>0.5)&(dw>6)
sn_full = mass_paint(sn_mask, MOUNT_SNOW, 12, rough=1.4)
vr_mask = (cls==VOL)&land&(ndi.gaussian_filter(rng.rand(H_,W_),8)>0.5)&(dw>4)
VOLC = []
_vr = np.random.RandomState(21)
for y in range(20,H_,46):
    for x in range(0,W_,52):
        jx = x+_vr.randint(-8,9)+(26 if (y//46)%2 else 0); jy = y+_vr.randint(-5,6)
        if 0<=jx<W_ and 0<=jy<H_ and cls[jy,jx]==VOL and dw[jy,jx]>9:
            VOLC.append((jy//2+8, jx//2, 12+_vr.rand()*2.5))
vr_full = mass_paint(vr_mask | ((cls==VOL)&(dw>8)&False), MOUNT_ROCK, 13, rough=1.4, volc=VOLC)
MASSF = mt_full | sn_full | vr_full

canvas = img.astype(np.uint8)
out_im = Image.fromarray(canvas)
pix = out_im.load()
# sprites
def tree_sprite(r, cols):
    sz = 2*r+5; spr = {}
    import math
    edge = [r + rng.choice([-1,0,0,0,1]) for _ in range(16)]
    for y in range(sz):
        for x in range(sz):
            dx = x-sz//2+0.5; dy = y-sz//2+0.5
            ang = int(((math.atan2(dy,dx)+math.pi)/(2*math.pi))*16)%16
            rr = edge[ang]
            d = math.hypot(dx, dy*1.1)
            if d <= rr:
                lt = -(dx*0.8+dy)/(rr+0.5) + rng.uniform(-0.45,0.45)
                c = cols[2] if lt>0.45 else cols[1] if lt>-0.1 else cols[0] if lt>-0.75 else cols[3]
                if d > rr-1 and dy>0: c = cols[3]
                spr[(x,y)] = c
    # leaf clumps: small highlight blobs upper-left, dark specks lower-right
    for i in range(r):
        x = rng.randint(1, sz-2); y = rng.randint(1, sz-2)
        if (x,y) in spr and (x-sz//2)+(y-sz//2) < 0:
            for (ax,ay) in ((0,0),(1,0),(0,1)):
                if (x+ax,y+ay) in spr: spr[(x+ax,y+ay)] = cols[4]
        x = rng.randint(1, sz-2); y = rng.randint(1, sz-2)
        if (x,y) in spr and (x-sz//2)+(y-sz//2) > -1:
            spr[(x,y)] = cols[3]
    return spr, sz
TC = [C('#24501a'),C('#3a7c26'),C('#5ca43a'),C('#143410'),C('#8cc85c')]
SC = [C('#7a9478'),C('#b8ccc0'),C('#eef6f6'),C('#4a6060')]
trees = []
for y in range(0,H_,4):
    for x in range(0,W_,5):
        jx = x + rng.randint(-2,3) + (2 if (y//4)%2 else 0); jy = y + rng.randint(-1,2)
        if 0<=jx<W_ and 0<=jy<H_ and cls[jy,jx]==FOR and dw[jy,jx]>4 and not MASSF[jy,jx] and rng.rand()>0.08:
            trees.append((jy,jx, rng.choice([3,4,5,5,6,7,8])))
trees.sort()
def stamp(spr, sz, cx, cy, shadow=True):
    if shadow:
        for (x,y),c in spr.items():
            X,Y = cx+x-sz//2+2, cy+y-sz//2+3
            if 0<=X<W_ and 0<=Y<H_ and not water[Y,X]:
                r,g,b = pix[X,Y]; pix[X,Y] = (int(r*0.55),int(g*0.55),int(b*0.6))
    for (x,y),c in spr.items():
        X,Y = cx+x-sz//2, cy+y-sz//2
        if 0<=X<W_ and 0<=Y<H_: pix[X,Y] = tuple(int(q) for q in c)
for (y,x,r) in trees:
    spr,sz = tree_sprite(r, TC); stamp(spr,sz,x,y)
# mountains
def mountain_sprite(w, hgt, snow):
    import math
    cols = ([C('#5a6890'),C('#8c9cc0'),C('#bccce0'),C('#e4eef6'),C('#ffffff')] if snow is True else
            [C('#241a22'),C('#3c2a2c'),C('#5a4038'),C('#7a5a48'),C('#9a7860')] if snow=='rock' else
            [C('#4a3436'),C('#6e5450'),C('#94746a'),C('#b89686'),C('#dcbca6')] if snow=='vol' else
            [C('#3e2a3a'),C('#6a4430'),C('#9a6640'),C('#c89058'),C('#ecc080')])
    ridge = rng.uniform(-w/8, w/8)
    f = rng.uniform(0.7,1.1); ph = rng.uniform(0,6.3)
    Hm = {}
    for y in range(hgt+1):
        hw = (y+1)*w/(2*hgt)
        for x in range(-int(hw)-1, int(hw)+2):
            xr = x - ridge*y/hgt
            edge = hw*(0.9+0.2*math.sin(y*1.7+ph))
            if abs(xr) > edge: continue
            h = (hgt - y)*1.0 - abs(xr)*1.3
            h -= 1.6*abs(math.sin(xr*f + y*0.35 + ph)) * (y/hgt)     # gullies / sub-ridges
            Hm[(x,y)] = h
    spr = {}
    for (x,y),h in Hm.items():
        hx = Hm.get((x+1,y), h-1.3) - Hm.get((x-1,y), h-1.3)
        hy = Hm.get((x,y+1), h-1) - Hm.get((x,y-1), h+1)
        L = hx*0.9 + (-hy-1.0)*0.6
        L += ((x+y)%2-0.5)*0.35                # checker between steps
        lv = 0 if L < -1.6 else 1 if L < -0.3 else 2 if L < 0.9 else 3 if L < 2.2 else 4
        if y >= hgt-1: lv = min(lv,1)
        spr[(x+w//2+1, y)] = cols[lv]
    return spr, w+3, hgt
mts = []
for y in range(0,H_,9):
    for x in range(0,W_,11):
        jx = x+rng.randint(-3,4)+(5 if (y//9)%2 else 0); jy = y+rng.randint(-2,3)
        if 0<=jx<W_ and 0<=jy<H_ and cls[jy,jx]==MOU and dw[jy,jx]>3:
            mts.append((jy,jx,False))
for y in range(0,H_,14):
    for x in range(0,W_,19):
        jx = x+rng.randint(-5,6); jy = y+rng.randint(-3,4)
        if 0<=jx<W_ and 0<=jy<H_ and cls[jy,jx]==SNO and dw[jy,jx]>8 and n2[jy,jx]>0.66:
            mts.append((jy,jx,True))
vols = []
for y in range(20,H_,46):
    for x in range(0,W_,52):
        jx = x+rng.randint(-8,9)+(26 if (y//46)%2 else 0); jy = y+rng.randint(-5,6)
        if 0<=jx<W_ and 0<=jy<H_ and cls[jy,jx]==VOL and dw[jy,jx]>9:
            vols.append((jy,jx))
for y in range(0,H_,10):
    for x in range(0,W_,12):
        jx = x+rng.randint(-3,4)+(6 if (y//10)%2 else 0); jy = y+rng.randint(-2,3)
        if 0<=jx<W_ and 0<=jy<H_ and cls[jy,jx]==VOL and dw[jy,jx]>3 and rng.rand()<0.35:
            mts.append((jy,jx,'rock'))
mts = [m for m in mts if not (m[2]=='rock' and any((m[0]-vy)**2+(m[1]-vx)**2 < 30**2 for (vy,vx) in vols))]
mts.sort()
for (y,x,sn) in []:
    w = rng.randint(14,24); hg = int(w*rng.uniform(0.65,0.9))
    spr, sw, sh = mountain_sprite(w, hg, sn)
    for (px_,py_),c in spr.items():
        X,Y = x+px_-sw//2, y+py_-sh
        if 0<=X<W_ and 0<=Y<H_: pix[X,Y] = tuple(int(q) for q in c)
# 火山: 岩山の形に火口(上を平らにけずり、赤くひかる)と溶岩のすじ
for (y,x) in []:
    w = rng.randint(36,48); hg = int(w*0.62)
    spr, sw, sh = mountain_sprite(w, hg, 'vol')
    cut = int(hg*0.16)
    for (px_,py_),c in spr.items():
        if py_ < cut: continue
        X,Y = x+px_-sw//2, y+py_-sh
        if 0<=X<W_ and 0<=Y<H_: pix[X,Y] = tuple(int(q) for q in c)
    cx = x; cy = y-sh+cut
    for dx in range(-4,5):
        for dy in (0,1):
            X,Y=cx+dx,cy+dy
            if 0<=X<W_ and 0<=Y<H_: pix[X,Y] = (255,120,40) if dy==0 and abs(dx)<4 else (190,50,30)
    for k in range(rng.randint(1,3)):
        X = cx+rng.randint(-2,3); Y = cy+2
        for t in range(rng.randint(4,int(hg*0.6))):
            X += rng.choice([-1,0,0,1]); Y += 1
            if 0<=X<W_ and 0<=Y<H_: pix[X,Y] = (230,80,30) if t%3 else (255,160,60)
    for k in range(4):   # けむり
        X = cx+rng.randint(-2,3)+k; Y = cy-3-k*2
        for ax in range(-1,2):
            if 0<=X+ax<W_ and 0<=Y<H_: pix[X+ax,Y] = (200,196,196) if ax<1 else (150,146,150)
hgt_ = ndi.gaussian_filter((cls==FOR)*1.0 + (cls==MOU)*2.0 + (cls==VOL)*1.6 + (cls==SNO)*0.6 + (cls==PLA)*0.4, 5)
gy, gx = np.gradient(hgt_)
sh = -(gx + gy)
sh = sh / (np.abs(sh).max()+1e-6)
arr = np.array(out_im).astype(float)
f = 1 + 0.55*sh
f = np.where(land, f, 1.0)
# quantize shade to 3 steps with dither for pixel look
fs = (f-1) + (n3-0.5)*0.35 + (n4-0.5)*0.15
su = np.round(np.clip((fs-0.12)/0.08+0.5,0,1)*4)/4 > B
sd = np.round(np.clip((-0.12-fs)/0.08+0.5,0,1)*4)/4 > B
step = np.where(su, 1.22, np.where(sd, 0.72, 1.0))
step = np.where(land & ~MASSF, step, 1.0)
tint = np.where(step[...,None]>1.05, np.array([1.16,1.14,0.96]), np.where(step[...,None]<0.95, np.array([0.66,0.70,0.86]), np.array([1,1,1])))
arr = np.clip(arr*tint, 0, 255).astype(np.uint8)
Image.fromarray(arr).save(out)   # 1ドット=1ピクセル(画面で2倍にする)
