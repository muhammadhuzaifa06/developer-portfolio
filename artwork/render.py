import bpy as b,math,sys
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=int(sys.argv[-1])
s.cycles.use_denoising=False
s.cycles.max_bounces=8
s.render.resolution_x=1200;s.render.resolution_y=1200;s.render.resolution_percentage=int(sys.argv[-2])
s.render.film_transparent=True
s.render.image_settings.file_format='PNG'
s.view_settings.view_transform="AgX";s.view_settings.look="AgX - Very High Contrast"
s.world=b.data.worlds.new('sky');s.world.use_nodes=True
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.39,.31,.62,1)
def mat(name,c,m=.2,r=.21,t=0,e=0):
 a=b.data.materials.new(name);a.use_nodes=True
 p=a.node_tree.nodes['Principled BSDF'].inputs
 for k,v in [('Base Color',(*c,1)),('Roughness',r),('Metallic',m),('Coat Weight',.42),('Coat Roughness',.085),('Transmission Weight',t),('Emission Color',(*c,1)),('Emission Strength',e)]:p[k].default_value=v
 return a
def poly(points,z,h,material,bevel=.035):
 n=len(points);mesh=b.data.meshes.new('mesh')
 mesh.from_pydata([(x,y,z+dz) for dz in (-h/2,h/2) for x,y in points],[],[list(reversed(range(n))),list(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)])
 mesh.update();ob=b.data.objects.new('layer',mesh);s.collection.objects.link(ob);ob.data.materials.append(material)
 mod=ob.modifiers.new('round','BEVEL');mod.width=bevel;mod.segments=6;mod.limit_method='ANGLE'
 ob.modifiers.new('normal','WEIGHTED_NORMAL')
 return ob
def plate(w,z,h,m,r=.34,bevel=.045):
 pts=[]
 for i in range(4):
  a=i*math.pi/2
  for j in range(21):
   ang=a+math.pi*j/40
   pts.append(((w/2-r)*(math.cos(a)-math.sin(a))+r*math.cos(ang),(w/2-r)*(math.sin(a)+math.cos(a))+r*math.sin(ang)))
 return poly(pts,z,h,m,bevel)
def line(points,z,ma,wide=.009):
 c=b.data.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=wide;c.bevel_resolution=3
 sp=c.splines.new('POLY');sp.points.add(len(points)-1)
 for p,(x,y) in zip(sp.points,points):p.co=(x,y,z,1)
 o=b.data.objects.new('curve',c);s.collection.objects.link(o);o.data.materials.append(ma)
def ring(w,z,ma,wide=.009,r=.32):
 pts=[]
 for i in range(4):
  a=i*math.pi/2
  for j in range(21):
   ang=a+math.pi*j/40
   pts.append(((w/2-r)*(math.cos(a)-math.sin(a))+r*math.cos(ang),(w/2-r)*(math.sin(a)+math.cos(a))+r*math.sin(ang)))
 line(pts+[pts[0]],z,ma,wide)
white=mat('white',(1,1,1),.05,.17,0,.48)
light=mat('light',(.52,.31,1),.15,.14,0,1)
vio=mat('purple',(.085,.005,.61),.28,.145,.31)
core=mat('core',(.135,.002,.66),.26,.21,0,.23)
glass=mat('glass',(.54,.33,.96),.1,.107,.86)
top=mat('lilac',(.31,.075,.89),.22,.18,.21)
base=mat('base',(.046,.004,.16),.34,.135,.28)
silver=mat('chrome',(.67,.61,.97),.85,.18)
part=sys.argv[-3]
if part in ['all','bottom']:
 plate(4,-.95,.34,base,bevel=.095)
 ring(3.98,-.94,silver,.016);ring(3.81,-.78,light)
 plate(3.55,-.756,.065,core,bevel=.026)
 for i in range(3):ring(3.4-.19*i,-.716,light,.006)
 for i in range(3):line([(-1.15+i*.17,-2,-.9)[:2],(-1.09+i*.17,-2)],-.87,white,.019)
if part in ['all','middle']:
 plate(4,0,.27,glass,bevel=.075)
 plate(3.91,0,.159,vio,bevel=.055)
 plate(3.8,.078,.095,core,bevel=.043)
 ring(3.93,.115,white,.009);ring(3.99,-.062,light,.01)
 ring(3.62,.138,light,.014)
 for i in range(4):
  for j in range(-6,7):
   a=i*math.pi/2
   def rot(x,y):return(x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a))
   pts=[rot(j*.115,.63),rot(j*.115,.86),rot(j*.21,.86+abs(j)*.1),rot(j*.21,1.61-.09*(j%3))]
   line(pts,.14,light,.009)
   b.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=.034,location=(*pts[-1],.14));b.context.object.data.materials.append(white)
 plate(1.44,.18,.085,base,.12,.03)
if part in ['all','top']:
 plate(4,.97,.39,glass,bevel=.1)
 plate(3.93,.97,.31,top,bevel=.095)
 ring(3.97,.859,light,.011);ring(3.83,1.153,white,.009)
 # Isometric code glyph
 for sign in [-1,1]:
  pts=[(.47,.53),(.69,.70),(1.39,.105),(1.39,-.105),(.69,-.70),(.47,-.53),(1.062,0)]
  poly([(x*sign,y) for x,y in (pts if sign==-1 else pts[::-1])],1.222,.117,white,.043)
 poly([(-.43,-.85),(-.129,-.85),(.43,.85),(.129,.85)],1.222,.117,white,.04)
def face(o,point=(0,0,0)):o.rotation_euler=(Vector(point)-o.location).to_track_quat('-Z','Y').to_euler()
def area(loc,en,size,color,sy):
 b.ops.object.light_add(type='AREA',location=loc);a=b.context.object;a.data.energy=en;a.data.shape='RECTANGLE';a.data.size=size;a.data.size_y=sy;a.data.color=color;face(a)
area((-4,-3,6),370,5,(1,.95,1),3)
area((1,4,4),450,5,(.99,.69,1),1.3)
area((5,-1,2),260,1,(.83,.66,1),5)
area((-4,1,1),250,2,(.55,.35,1),4)
area((0,-4,.4),70,.45,(1,1,1),3)
b.ops.object.camera_add(location=(6,-8.5,6.9));cam=b.context.object;face(cam);s.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=5.8
s.render.filepath='/tmp/'+part+'.png';b.ops.render.render(write_still=True)
