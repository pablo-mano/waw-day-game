"""Turns the downloaded layers and terrain tiles into the files in public/data."""
import scipy.ndimage as nd0
import pyarrow.parquet as pq, shapely, json, math, numpy as np, re, io, urllib.request
from shapely.geometry import box, Polygon, LineString, Point
from shapely.ops import linemerge, unary_union
from shapely import STRtree
from PIL import Image
from scipy.ndimage import gaussian_filter, minimum_filter
LON0,LAT0=21.015,52.2375; KX=111320*math.cos(math.radians(LAT0)); KZ=111250
X0,X1,Z0,Z1=-5280,2400,-2520,2520
def pr(g): return shapely.transform(g,lambda a: np.stack([(a[:,0]-LON0)*KX, -(a[:,1]-LAT0)*KZ],1))
B=box(X0,Z0,X1,Z1)
def load(t):
    out=[]
    for r in pq.read_table('work/'+t+'.parquet').to_pylist():
        g=pr(shapely.from_wkb(r['geometry'])); r['g']=g; out.append(r)
    return out
q=lambda c:[int(round(v*10)) for p in c for v in p[:2]]
def ring(r,t=.15):
    c=list(shapely.simplify(LineString(r),t).coords)
    if len(c)<4: c=list(r)
    return q(c[:-1])
def polys(g):
    if g.geom_type=='Polygon': return [g]
    return [p for p in getattr(g,'geoms',[]) if p.geom_type=='Polygon']
# terrain
Z=14;tiles={}
def tp(lon,lat):
    n=2**Z; return (lon+180)/360*n, (1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
def px(lon,lat):
    x,y=tp(lon,lat); tx,ty=int(x),int(y)
    if (tx,ty) not in tiles:
        a=np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{tx}/{ty}.png').read())).convert('RGB')).astype(float)
        tiles[tx,ty]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    return tiles[tx,ty][int((y-ty)*256),int((x-tx)*256)]
S=20; nx=(X1-X0)//S+1; nz=(Z1-Z0)//S+1
H=np.array([[px(LON0+(X0+i*S)/KX,LAT0-(Z0+j*S)/KZ) for i in range(nx)] for j in range(nz)])
print('raw',H.min(),H.max())
H=gaussian_filter(nd0.grey_opening(H,(11,11)),1.8)
water=load('water'); river=unary_union([r['g'] for r in water if r['subtype']=='river' and 'Polygon' in r['g'].geom_type]).intersection(B)
print('river area',river.area,[ (r['subtype'],(r['names'] or {}).get('primary'),int(r['g'].area)) for r in sorted(water,key=lambda r:-r['g'].area)[:6]])
P=shapely.points([[X0+i*S,Z0+j*S] for j in range(nz) for i in range(nx)])
inr=shapely.contains(river,P).reshape(nz,nx)
lvl=float(np.median(H[inr])) if inr.any() else H.min()
d=shapely.distance(river,P).reshape(nz,nx); print('lvl',lvl)
di=shapely.distance(river.boundary,P).reshape(nz,nx)
H=np.maximum(np.minimum(H,lvl+d*.35),lvl+np.clip(d*.09,0,4)); H[inr]=lvl-np.minimum(3,di[inr]*.12)
base=lvl; H=H-base
import scipy.ndimage as nd
def hat(x,z): return float(nd.map_coordinates(H,[[ (z-Z0)/S],[(x-X0)/S]],order=1,mode='nearest')[0])
# buildings
bl=load('building'); bp=load('building_part')
bl=[b for b in bl if b['class'] not in('bridge',) ]
parts={}
for p in bp: parts.setdefault(p['building_id'],[]).append(p)
hk=[b for b in bl if b['height'] or b['num_floors']]
def ht(b): return b['height'] or b['num_floors']*3.3+1
tr=STRtree([b['g'].centroid for b in hk]); hh=np.array([ht(b) for b in hk])
out=[];foot=[]
gid=0
def add(g,h,mn,shape,rh,kind,name=None,main=True):
    for p in polys(g):
        if p.area<8 or not p.is_valid or not p.intersects(B): continue
        o={'r':ring(p.exterior.coords)}
        if p.interiors:
            hs=[ring(i.coords) for i in p.interiors if Polygon(i).area>6]
            if hs:o['o']=hs
        o['h']=round(h,1)
        if mn:o['m']=round(mn,1)
        c=p.centroid; yb=min(hat(x,z) for x,z in list(p.exterior.coords)[::2]); o['y']=round(yb,1)
        if shape in('pyramidal','dome','onion','cone','round') : o['s']={'pyramidal':1,'cone':1}.get(shape,2); o['q']=round(rh or min(h-mn,math.sqrt(p.area)*.5),1)
        elif shape in('gabled','hipped','half-hipped','gambrel','mansard','saltbox') or (shape is None and kind==0 and main and h<22):
            mr=p.minimum_rotated_rectangle.exterior.length if p.area else 1
            w=p.area/(mr/2)*1.0
            d=min(max(w*.42,1.2),4.5)
            i=shapely.simplify(p,.2).buffer(-d,join_style='mitre',mitre_limit=4)
            ro=Polygon(np.array(o['r']).reshape(-1,2)/10)
            i=ro.buffer(-d,join_style='mitre',mitre_limit=8)
            if not o.get('o') and i.geom_type=='Polygon' and not i.interiors and len(i.exterior.coords)==len(ro.exterior.coords):
                a=np.array(ro.exterior.coords)[:-1]; bb=np.array(i.exterior.coords)[:-1]
                if ro.exterior.is_ccw!=i.exterior.is_ccw: bb=bb[::-1]
                k=min(range(len(bb)),key=lambda k:((np.roll(bb,k,0)-a)**2).sum()); bb=np.roll(bb,k,0)
                if np.abs(np.sqrt(((bb-a)**2).sum(1))).max()<d*3: o['i']=q(bb); o['q']=round(min(d*.85,h*.45),1)
        o['g']=gid
        if kind:o['k']=kind
        if name:o['n']=name
        out.append(o); foot.append((p,mn))
# the sources overlap: where two outlines cover the same ground, keep the one with more known about it
bl.sort(key=lambda b:(b['id'] not in parts,not(b['height'] or b['num_floors']),-b['g'].area))
at=STRtree([b['g'].buffer(0) for b in bl]);G2=[b['g'].buffer(0) for b in bl];dead=set()
for i,b in enumerate(bl):
    if i in dead: continue
    for j in at.query(G2[i]):
        if j>i and j not in dead and G2[i].intersection(G2[j]).area>.4*min(G2[j].area,G2[i].area): dead.add(int(j))
print('overlapping dropped',len(dead))
bl=[b for i,b in enumerate(bl) if i not in dead]
for b in bl:
    gid+=1
    g=b['g']; c=g.centroid
    if b['height'] or b['num_floors']: h=ht(b)
    else: h=float(np.median(hh[tr.query_nearest(c)])); near=tr.query(c.buffer(120)); h=float(np.median(hh[near])) if len(near) else h; h=min(h,18 if g.area>150 else 8); h=3.2 if g.area<40 else h
    n=(b['names'] or {}).get('primary')
    if h<2.5 and g.area>100: h=24 if b['class']=='cathedral' else 10
    kind=0
    if h>55: kind=2
    elif h>24: kind=1
    ps=parts.get(b['id'],[])
    if n and 'Pałac Kultury' in n: kind=3
    if ps and sum(p['g'].area for p in ps)>g.area*.55:
        for p in ps:
            ph=p['height'] or (p['num_floors'] or 0)*3.3 or h; mn=p['min_height'] or (p['min_floor'] or 0)*3.3
            if ph<=mn: ph=mn+3
            add(p['g'],ph,mn,p['roof_shape'],p['roof_height'],1 if kind==2 and ph<30 else kind,None,False)
    else: add(g,h,0,b['roof_shape'],b['roof_height'],kind)
print('buildings',len(out),'slanted',sum('i' in o for o in out))
FT=STRtree([p for p,_ in foot])
# roads
seg=load('segment'); roads=[];br={}
W={'motorway':14,'trunk':14,'primary':11,'secondary':9.5,'tertiary':8,'residential':6.5,'unclassified':6,'living_street':5.5,'service':4,'pedestrian':6,'footway':2.4,'path':1.8,'cycleway':2.2,'steps':2.4,'track':3,'unknown':3}
C=list(W)
def flags(r):
    s=set()
    for f in (r['road_flags'] or [])+(r['rail_flags'] or []): s|=set(f['values'])
    return s
def oneway(r): # 1: only along the line, -1: only against it, 0: both ways
    for a in r['access_restrictions'] or []:
        w=a['when'] or {}; b=a['between'] or [0,1]
        if a['access_type']=='denied' and w.get('heading') and not w.get('mode') and not w.get('during') and b[1]-b[0]>=.5: return 1 if w['heading']=='backward' else -1
    return 0
for r in seg:
    if r['g'].geom_type!='LineString' or r['subtype']=='water': continue
    fl=flags(r)
    if 'is_tunnel' in fl or 'is_under_construction' in fl or 'is_abandoned' in fl or r['class']=='subway': continue
    if r['subtype']=='rail' and r['class']=='unknown': continue
    c=r['class'] or 'unknown'
    if 'is_bridge' in fl:
        br.setdefault('tram' if c=='tram' else 'rail' if r['subtype']=='rail' else c,[]).append(r['g']); 
    ls=r['g'].intersection(B)
    for l in ([ls] if ls.geom_type=='LineString' else getattr(ls,'geoms',[])):
        if l.geom_type!='LineString' or l.length<.5: continue
        blk=0
        if c in('footway','path','steps','pedestrian','service','living_street'):
            for k in FT.query(l):
                if foot[k][1]<2.2 and foot[k][0].intersection(l).length>1: blk=1;break
        o={'c':C.index(c) if c in C else (20 if c=='tram' else 21),'p':q(l.coords)}
        n=(r['names'] or {}).get('primary')
        if n:o['n']=n
        if blk:o['x']=1
        if 'is_bridge' in fl:o['b']=1
        if o['c']<=8 and oneway(r):o['d']=oneway(r) # cars may only go this way
        roads.append(o)
bridges=[]
for c,ls in br.items():
    if c in('footway','path','steps','cycleway','service'): 
        ls=[l for l in ls]
    m=linemerge(ls) if len(ls)>1 else ls[0]
    for l in (m.geoms if m.geom_type.startswith('Multi') else [m]):
        l=l.intersection(B)
        if l.geom_type!='LineString' or l.length<25: continue
        l=l.segmentize(20); a,b=l.coords[0],l.coords[-1]; ya,yb=hat(*a),hat(*b); over=l.intersects(river)
        pts=[]
        for p in l.coords:
            t=l.project(Point(p))/l.length; y=ya+(yb-ya)*t+math.sin(math.pi*t)*(2 if over else 1.0)
            if over: y=max(y,min(9,2+min(t,1-t)*60))
            pts+=[int(p[0]*10),int(y*10),int(p[1]*10)]
        bridges.append({'w':W.get(c,3.4)+(3 if W.get(c,0)>8 else 0),'p':pts,'c':C.index(c) if c in C else 20})
print('roads',len(roads),'bridges',len(bridges))
# areas
areas=[]
def ar(rs,f):
    for r in rs:
        k=f(r)
        if k is None: continue
        for p in polys(r['g'].intersection(B)):
            if p.area<12: continue
            areas.append({'k':k,'p':[ring(p.exterior.coords,.3)]+[ring(i.coords,.3) for i in p.interiors if Polygon(i).area>10]})
ar(load('land_use'),lambda r:{'grass':1,'garden':1,'flowerbed':3,'park':0,'pitch':4,'playground':5,'track':4,'plaza':6,'pedestrian':6,'meadow':1,'recreation_ground':1,'railway':7,'farmland':1}.get(r['class']))
ld=load('land'); ar(ld,lambda r:{'scrub':2,'wood':2,'forest':2,'sand':5,'beach':5,'grassland':1,'grass':1,'shrubbery':3}.get(r['class']))
ar(water,lambda r:9 if 'Polygon' in r['g'].geom_type and r['subtype'] not in('physical',) else None)
areas.sort(key=lambda a:a['k'])
rb=river.buffer(1)
trees=[(r['g'].x,r['g'].y) for r in ld if r['class']=='tree' and r['g'].geom_type=='Point' and r['g'].within(B)]
inf=load('infrastructure'); lamps=[(r['g'].x,r['g'].y) for r in inf if r['class']=='street_lamp' and r['g'].geom_type=='Point']
cross=[(r['g'].x,r['g'].y) for r in inf if r['class']=='crossing' and r['g'].geom_type=='Point']
bench=[(r['g'].x,r['g'].y) for r in inf if r['class']=='bench' and r['g'].geom_type=='Point']
rng=np.random.default_rng(1); 
for r in ld:
    if r['class'] in('wood','forest'):
        for p in polys(r['g'].intersection(B)):
            if p.is_empty: continue
            a,b,c,d=p.bounds
            n=int((c-a)*(d-b)/90); pts=np.c_[rng.uniform(a,c,n),rng.uniform(b,d,n)]
            ok=shapely.contains_xy(p,pts) if n else []
            trees+= [tuple(v) for v in pts[ok]][:4000] if n else []
print('trees',len(trees),'lamps',len(lamps))
O='public/data/'; import os; os.makedirs(O,exist_ok=True)
def dump(n,l):
    with open(O+n,'w') as f: f.write('[\n'+',\n'.join(json.dumps(x,separators=(',',':'),ensure_ascii=False) for x in l)+'\n]')
    print(n,os.path.getsize(O+n)//1024,'KB')
dump('buildings.json',out);dump('roads.json',roads);dump('areas.json',areas);dump('bridges.json',bridges)
dump('terrain.json',[[int(round(v*10)) for v in row] for row in H])
dump('points.json',[{'k':k,'p':q([p for p in l if B.contains(Point(p))])} for k,l in(('tree',trees),('lamp',lamps),('crossing',cross),('bench',bench))])
def loc(lon,lat): return ((lon-LON0)*KX,-(lat-LAT0)*KZ)
for n,lo,la in(('centralna',21.00318,52.22882),('pkin',21.00595,52.23172),('rondo dmowskiego',21.0117,52.2300),('de gaulle',21.0212,52.2316),('kopernik',21.0184,52.2388),('tamka/dobra',21.0246,52.2379),('bus',21.02505,52.24266)):
    x,z=loc(lo,la);print(n,round(x),round(z),'y',round(hat(x,z),1))
for t in('Dobra','Tamka','Nowy Świat','Foksal','Ordynacka'):
    l=[o for o in roads if o.get('n','').endswith(t)]; 
    if l: a=np.array(sum([o['p'] for o in l],[])).reshape(-1,2)/10; print(t,len(l),a.min(0),a.max(0))
