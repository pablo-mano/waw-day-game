"""Downloads one Overture Maps layer for central Warsaw: python tools/fetch_overture.py THEME TYPE"""
import pyarrow.dataset as ds, pyarrow.fs as fs, pyarrow.compute as pc, pyarrow.parquet as pq, os,sys
th,ty=sys.argv[1:]
s=fs.S3FileSystem(anonymous=True,region='us-west-2',proxy_options=os.environ.get('HTTPS_PROXY'))
d=ds.dataset(f'overturemaps-us-west-2/release/2026-12-16.0/theme={th}/type={ty}/',filesystem=s)
f=(pc.field('bbox','xmax')>20.93)&(pc.field('bbox','xmin')<21.05)&(pc.field('bbox','ymax')>52.215)&(pc.field('bbox','ymin')<52.268)
want={'building':['id','geometry','height','num_floors','roof_shape','roof_height','names','subtype','class','has_parts'],'building_part':['building_id','geometry','height','min_height','num_floors','min_floor','roof_shape','roof_height'],'segment':['geometry','subtype','class','names','road_flags','rail_flags','access_restrictions'],'water':['geometry','subtype','class','names'],'land_use':['geometry','subtype','class','names'],'land':['geometry','subtype','class'],'infrastructure':['geometry','subtype','class','names']}[ty]
T=d.to_table(filter=f,columns=want);pq.write_table(T,f'work/{ty}.parquet');print(ty,len(T))
