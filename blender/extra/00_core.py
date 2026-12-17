# Build a new library in its own metric scene in Blender 5.3.1 via MCP.
import bpy,math,random
from mathutils import Vector as V,Matrix
from math import sin,cos,pi,tau
assert bpy.app.version[:3]==(5,3,1) and hasattr(bpy.context.window_manager,'mcp_artisan_report')
root=r'D:/src Code/WEB-3D-PROJECTS/Test/Three.js Scroll Worlds + GSAP'
rnd=random.Random(241226)
def U(low,high):return rnd.uniform(low,high)
prev=bpy.context.window.scene
sc=bpy.data.scenes.new('Veille de Noel • Extra')
bpy.context.window.scene=sc
sc.unit_settings.system='METRIC'
sc['library']='Winter 26'
pieces=[]
def Batch(name):
  self={}
  self['name']=name
  self['points']=[];self['faces']=[];self['uv']=[];self['cols']=[];self['smooth']=[];self['glints']=[]

  return self
def patch(self,points,faces,c,soft=False,uv=None):
  start=len(self['points'])
  self['points'].extend(points)
  self['faces'].extend([tuple(start+i for i in f) for f in faces])
  self['smooth'].extend([soft]*len(faces))
  self['cols'].extend([c]*len(points))
  if uv:self['uv'].extend(uv)
  else:self['uv'].extend([((p[0]+p[1])*.36,p[2]*.46) for p in points])

def emit(self,pos,artisan=False,leaf=False):
  mesh=bpy.data.meshes.new('Noel_'+self['name'])
  mesh.from_pydata(self['points'],[],self['faces'])
  mesh.update()
  layer=mesh.uv_layers.new(name='Atelier')
  layer.data.foreach_set('uv',[v for l in mesh.loops for v in self['uv'][l.vertex_index]])
  attr=mesh.color_attributes.new(name='Enamel',type='BYTE_COLOR',domain='POINT')
  attr.data.foreach_set('color_srgb',[v for c in self['cols'] for v in ((c>>16)/255,((c>>8)&255)/255,(c&255)/255,1)])
  mesh.color_attributes.active_color_index=0
  mesh.color_attributes.render_color_index=0
  mesh.polygons.foreach_set('use_smooth',self['smooth'])
  ob=bpy.data.objects.new(self['name'],mesh);sc.collection.objects.link(ob);pieces.append(ob)
  ob.location=pos
  ob['label']=self['name']
  if self['glints']:ob['lamps']=self['glints']
  if artisan:ob['mcp_finish']='wood';ob['mcp_keep_edges']=True
  else:
   m=bpy.data.materials.new('Winter '+self['name']);m.use_nodes=True
   node=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
   m.diffuse_color=(.04,.19,.095,1) if leaf else (.53,.29,.13,1)
   vt=m.node_tree.nodes.new('ShaderNodeVertexColor');vt.layer_name='Enamel';vt.location=(-500,100)
   m.node_tree.links.new(vt.outputs[0],node.inputs['Base Color'])
   node.inputs['Roughness'].default_value=.49
   if leaf:
    tx=m.node_tree.nodes.new('ShaderNodeTexImage');tx.location=(-500,-160)
    tx.image=bpy.data.images.load(root+'/public/assets/models/sprays.png',check_existing=True)
    tx.image.pack()
    m.node_tree.links.new(tx.outputs['Color'],node.inputs['Base Color'])
    m.node_tree.links.new(tx.outputs['Alpha'],node.inputs['Alpha'])
   mesh.materials.append(m)
  return ob
def box(B,c,x,y,z,w,d,h,angle=0,rot=0):
 coords=[]
 for k in (-1,1):
  for s,t in ((-1,-1),(1,-1),(1,1),(-1,1)):
   a=s*w*.5*cos(angle)-k*h*.5*sin(angle)
   b=t*d*.5
   coords.append((x+a*cos(rot)-b*sin(rot),y+b*cos(rot)+a*sin(rot),z+k*h*.5*cos(angle)+s*w*.5*sin(angle)))
 patch(B,coords,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],c)
def lathe(B,c,p,profile,n=12,axis=(0,0,1),smooth=True):
 up=V(axis).normalized()
 x=V((1,0,0)) if abs(up.x)<.85 else V((0,1,0))
 y=up.cross(x).normalized();x=y.cross(up)
 vs=[];fs=[];uv=[]
 for k,(z,r) in enumerate(profile):
  for j in range(n):
   a=j*tau/n
   vs.append(V(p)+z*up+r*(cos(a)*x+sin(a)*y))
   uv.append((j/n,k/(len(profile)-1)))
   if k:
    i=k*n+j;l=k*n+(j+1)%n
    fs.append((i-n,l-n,l,i))
 end=(len(profile)-1)*n
 fs.append(tuple(reversed(range(n))));fs.append(tuple(range(end,end+n)))
 patch(B,vs,fs,c,smooth,uv)
def bar(B,c,a,b,r,rb=None,n=7):
 v=V(b)-V(a)
 lathe(B,c,a,[(0,r),(v.length,r if rb is None else rb)],n,v)
def thread(B,c,ps,r,n=6):
 for a,b in zip(ps,ps[1:]):bar(B,c,a,b,r,n=n)
def egg(B,c,x,y,z,a,b=None,d=None,n=12,ripple=0):
 b=b or a;d=d or a
 vs=[];fs=[];m=max(5,int(n*.62))
 for j in range(m+1):
  t=(j/m-.5)*pi
  for i in range(n if j not in (0,m) else 1):
   ang=tau*i/n;f=1+ripple*(.53*sin(ang*3+2*t)+.47*cos(ang*9+8*t))*cos(t)
   vs.append((x+a*f*cos(t)*cos(ang),y+b*f*cos(t)*sin(ang),z+d*f*sin(t)))
   if j>=1 and j<m:
    h=(j-1)*n+i+1;k=(j-1)*n+(i+1)%n+1
    fs.append((0,k,h) if j==1 else (h-n,k-n,k,h))
 top=len(vs)-1
 for i in range(n):fs.append((top-n+i,top-n+(i+1)%n,top))
 patch(B,vs,fs,c,True)
def hoop(B,c,x,y,z,r,t,axis='y',n=24):
 vs=[];fs=[]
 for i in range(n):
  a=i*tau/n
  for j in range(6):
   b=tau*j/6;h=(r+t*cos(b));v=h*cos(a);w=h*sin(a);u=t*sin(b)
   vs.append((x+v,y-u,z+w) if axis=='y' else (x+v,y+w,z+u))
   k=6*i+j;l=6*i+(j+1)%6;fs.append((k,(k+6)%(n*6),(l+6)%(n*6),l))
 patch(B,vs,fs,c,True)
def sparkle(B,x,y,z,size,kind=0): B['glints'].extend((float(x),float(y),float(z),float(size),float(kind)))
snow=0xc9e2f9
ice=0x92b1d1
pine=0x174337
gold=0xe4a141
gilt=0xffce68
iron=0x20232a
coal=0x12161c
oak=0x542d22
red=0xb01021
ruby=0x7c0b21
glow=0xffed9b
