"""Makes public/data/zoo.json, the plan of the Warsaw zoo, from the downloaded layers: run after tools/build_city.py.
Enclosures, fences and gates come from the map. Which animal lives where is only partly known there; ZOO below fills in the rest."""
import json, math, numpy as np, pyarrow.parquet as pq, shapely
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import nearest_points, polygonize, unary_union
LON0,LAT0=21.015,52.2375; KX=111320*math.cos(math.radians(LAT0)); KZ=111250
def pr(g): return shapely.transform(g,lambda a: np.stack([(a[:,0]-LON0)*KX, -(a[:,1]-LAT0)*KZ],1))
def load(t):
    out=[]
    for r in pq.read_table(f'work/{t}.parquet').to_pylist():
        g=pr(shapely.from_wkb(r['geometry'])); b=g.bounds
        if b[2]>40 and b[0]<880 and b[3]>-2870 and b[1]<-1820: out.append({**r,'g':g})
    return out
# animal: (kind of barrier, spots inside its enclosure; neighbouring pieces are joined). Animals named in the map: see README
ZOO={
 'flamingo':('rail',(609,-1924)),
 'swan':('rail',(585,-1951),(513,-2065)),
 'duck':('rail',(563,-1867),(492,-2156)),
 'stork':('rail',(541,-2064)),
 'pelican':('rail',(542,-2093)),
 'polarbear':('wall',(493,-1904),(493,-1930)),
 'otter':('wall',(506,-1870)),
 'seal':('rail',(520,-1969)),
 'penguin':('rail',(460,-2051)),
 'wolf':('mesh',(464,-1966)),
 'manedwolf':('mesh',(473,-2006)),
 'boar':('mesh',(495,-2025)),
 'capybara':('rail',(578,-2052)),
 'kangaroo':('rail',(593,-2092)),
 'emu':('rail',(627,-2105)),
 'redpanda':('glass',(667,-2060)),
 'kea':('cage',(690,-2124)),
 'lemur':('mesh',(729,-2100)),
 'chimp':('rail',(724,-2243)),
 'gorilla':('rail',(766,-2209)),
 'elephant':('beam',(627,-2295),(603,-2303),(632,-2248)),
 'rhino':('beam',(537,-2216),(503,-2215)),
 'ostrich':('rail',(436,-2239)),
 'tiger':('glass',(531,-2312)),
 'snowleopard':('mesh',(513,-2346)),
 'cheetah':('mesh',(501,-2301),(514,-2276)),
 'lynx':('mesh',(359,-2468)),
 'tapir':('rail',(418,-2476)),
 'jaguar':('mesh',(427,-2414),(420,-2413),(418,-2412)),
 'bear':('wall',(304,-2417)),
 'lion':('ditch',(227,-2525),(240,-2506),(270,-2491),(280,-2468),(246,-2525),(289,-2478)),
 'giraffe':('rail',(428,-2527),(388,-2523)),
 'bongo':('rail',(302,-2546)),
 'hippo':('beam',(205,-2580)),
 'zebra':('rail',(335,-2253)),
 'horse':('rail',(371,-2197)),
 'camel':('rail',(282,-2340)),
 'alpaca':('rail',(305,-2309)),
 'bison':('beam',(239,-2384)),
 'deer':('rail',(199,-2431),(169,-2467)),
 'elk':('rail',(151,-2529)),
 'goat':('rail',(220,-2466),(235,-2450),(246,-2424)),
 'antelope':('rail',(395,-2119)),
 'warthog':('rail',(254,-2310)),
 'markhor':('rail',(226,-2353),(237,-2334)),
 'turtle':('rail',(152,-2662)),
}
Z=max((r for r in load('land_use') if r['class']=='zoo'),key=lambda r:r['g'].area)['g']; near=Z.buffer(2)
inf=load('infrastructure'); B=[r['g'] for r in load('building') if r['g'].intersects(near)]; houses=unary_union(B)
F=[r['g'].exterior if r['g'].geom_type=='Polygon' else r['g'] for r in inf if r['class'] in('fence','wall','hedge','retaining_wall','gate','ditch') and r['g'].geom_type!='Point' and r['g'].intersects(near)]
# loose ends are joined to the nearest fence or house, so that every enclosure is closed
L=F+[b.exterior for b in B]; ends=[]
for i,l in enumerate(L):
    if l.coords[0]==l.coords[-1]: continue
    for c in (l.coords[0],l.coords[-1]):
        d,j=min((m.distance(Point(c)),j) for j,m in enumerate(L) if j!=i)
        if .001<d<7: ends.append(LineString([Point(c),nearest_points(Point(c),L[j])[1]]))
P=[p for p in polygonize(unary_union(L+ends)) if 30<p.area<30000]
r1=lambda c:[round(v,1) for p in c for v in p]
pens=[]; whole=[]
for name,(kind,*spots) in ZOO.items():
    got={}
    for s in spots:
        p=min(P,key=lambda p:p.distance(Point(s)))
        if p.distance(Point(s))>6: raise SystemExit(f'no enclosure for {name} at {s}')
        got[id(p)]=p
    parts=unary_union([p.buffer(.05) for p in got.values()]); parts=list(parts.geoms) if parts.geom_type.startswith('Multi') else [parts]
    for g in parts:
        g=Polygon(g.exterior).simplify(.25); whole.append(g); edge=g.exterior.difference(houses.buffer(.35))
        pens.append({'a':name,'k':kind,'r':r1(g.exterior.coords[:-1]),'e':[r1(l.coords) for l in getattr(edge,'geoms',[edge]) if l.length>.4]})
        print(name,round(g.area),'m2')
yard=unary_union(whole)
# the other fences, open wherever a way goes through
seg=[r for r in load('segment') if r['subtype']=='road' and r['g'].intersects(near)]
ways=unary_union([r['g'] for r in seg if r['g'].intersection(yard).length<.5*r['g'].length]).buffer(2.1)
cross=unary_union([r['g'] for r in seg]).intersection(Z.exterior) # the outer fence is open only where a way crosses it, not where one runs along it
doors=unary_union([Point(p).buffer(2.4) for g in getattr(cross,'geoms',[cross]) for p in g.coords])
rest=unary_union([unary_union([f for f in F if f.length>2 and f.distance(Z.exterior)<200 and not Z.exterior.buffer(1).contains(f)]).difference(ways).difference(Z.exterior.buffer(.8)),Z.exterior.difference(doors)])
rest=rest.difference(yard.buffer(.6)).difference(houses.buffer(.2)).intersection(near)
rest=[l.simplify(.15) for l in getattr(shapely.line_merge(rest),'geoms',[rest]) if l.length>1.5]
gates=[[round(r['g'].x,1),round(r['g'].y,1)] for r in inf if r['class']=='gate' and r['g'].geom_type=='Point' and r['g'].distance(Z.exterior)<4]
moat=[r['g'] for r in load('water') if r['class']=='drain' and r['g'].intersects(near)] # the ditch in front of the lions
moat=[r1(shapely.simplify(m.buffer(1.5),.2).exterior.coords[:-1]) for m in moat]
json.dump({'moat':moat,'zone':r1(Z.simplify(.3).exterior.coords[:-1]),'pens':pens,'fences':[r1(l.coords) for l in rest],'gates':gates},open('public/data/zoo.json','w'),separators=(',',':'))
print(len(pens),'enclosures',len(rest),'fences',gates)
