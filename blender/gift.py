import sys
from pathlib import Path
import bpy
from mathutils import Vector
from math import pi,cos,sin
assert bpy.app.version[:3]==(5,3,1)
assert bpy.app.background and '--factory-startup' in sys.argv and not bpy.data.filepath
previous=bpy.context.scene
scene=bpy.data.scenes.new('CY26_Atelier')
bpy.context.window.scene=scene
def surface(name,color,metal,rough):
    m=bpy.data.materials.new('CY26_'+name)
    m.use_nodes=True
    m.diffuse_color=(*color,1)
    n=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED')
    n.inputs['Base Color'].default_value=m.diffuse_color
    n.inputs['Metallic'].default_value=metal
    n.inputs['Roughness'].default_value=rough
    return m
red=surface('Pomegranate',(.38,.008,.027),.14,.39)
wine=surface('Wine',(.135,.002,.011),.17,.42)
gold=surface('Satin',(.96,.49,.123),.72,.245)
bright=surface('Gilt',(.95,.63,.254),.78,.19)
def piece(kind,verts,faces,m,edge=0,smooth=False):
    data=bpy.data.meshes.new('CY26_'+kind)
    data.from_pydata(verts,[],faces)
    data.materials.append(m)
    for f in data.polygons:f.use_smooth=smooth
    data.update()
    ob=bpy.data.objects.new('CY26_'+kind,data)
    scene.collection.objects.link(ob)
    ob['part']=kind
    if edge:
        mod=ob.modifiers.new('Soft edges','BEVEL')
        mod.width=edge;mod.segments=4
        mod=ob.modifiers.new('Weighted','WEIGHTED_NORMAL')
    return ob
def block(kind,x,y,z,u,v,w,m,bevel=.03):
    verts=[(x+i*u/2,y+j*v/2,z+k*w/2) for k in (-1,1) for i,j in ((-1,-1),(1,-1),(1,1),(-1,1))]
    piece(kind,verts,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m,bevel)
block('base',0,0,1,3.52,3,2,red,.044)
block('base',0,0,2,3.36,2.84,.028,wine,.01)
block('lid',0,0,2.194,3.71,3.19,.46,red,.048)
for s in (-1,1):
    for z in (.11,.16,1.86,2.036,2.342):
        cap=z>1.92
        kind='lid' if cap else 'base'
        block(kind,0,s*(1.597 if cap else 1.501),z,3.68 if cap else 3.49,.012,.012,bright,.004)
        block(kind,s*(1.856 if cap else 1.761),0,z,.012,3.14 if cap else 2.94,.012,bright,.004)
    for kind,dx,dy,z,h in [('base',1.764,1.504,1,2),('lid',1.859,1.599,2.194,.46)]:
        block(kind,0,s*dy,z,.49,.024,h,gold,.01)
        block(kind,s*dx,0,z,.024,.49,h,gold,.01)
        for q in (-1,1):
            block(kind,q*.213,s*(dy+.014),z,.009,.006,h,bright,.002)
            block(kind,s*(dx+.014),q*.213,z,.006,.009,h,bright,.002)
    for i in range(-3,4):
        for j in range(4):
            if not i:continue
            x=.49*i+.103*(j%2);z=.378+j*.39
            pts=[]
            for k in range(8):
                a=k*pi/4;r=.053 if k%2==0 else .012
                pts.append((x+r*cos(a),s*1.506,z+r*sin(a)*1.37))
            piece('base',pts,[(0,1,2,3,4,5,6,7)],gold)
block('lid',0,0,2.43,.5,3.18,.024,gold,.011)
block('lid',0,0,2.447,3.69,.5,.024,gold,.011)
def silk(s,num):
    vertices=[];faces=[]
    for i in range(81):
        a=i*pi/40
        for j in range(9):
            t=j/8-.5
            x=s*(.06+(1.45-.28*num)*sin(a/2)**1.5)
            y=(.16-.37*num)*sin(a/2)+t*.54+.18*sin(a)*s
            z=2.62+(.38+num*.35)*sin(a/2)+(.32+.06*num)*sin(a)+.052*cos(5*t+a)
            vertices.append((x,y,z))
            k=len(vertices)-1
            if i and j:faces.append((k-10,k-1,k,k-9))
    ob=piece('bow',vertices,faces,bright if num else gold,0,True)
    mod=ob.modifiers.new('Hem','SOLIDIFY')
    mod.thickness=.021
    mod=ob.modifiers.new('Edge','BEVEL')
    mod.width=.008;mod.segments=3
for s in (-1,1):
    silk(s,0);silk(s,1)
block('bow',0,-.042,2.681,.54,.64,.495,gold,.15)
def aim(ob,point):
    ob.rotation_euler=(Vector(point)-ob.location).to_track_quat('-Z','Y').to_euler()
cam=bpy.data.objects.new('CY26_Core',bpy.data.cameras.new('CY26_Lens'))
scene.collection.objects.link(cam)
cam.location=(4.4,-12.5,6.29)
cam.data.type='ORTHO'
cam.data.ortho_scale=5.4
aim(cam,(0,0,1.81))
scene.camera=cam
for loc,power,size,color in [((-4,-5,8),910,4,(1,.87,.72)),((4,-4,3),450,3,(1,.69,.54)),((2,4,6),1100,3,(1,.85,.62)),((-4,2,2),500,3,(.86,.92,1))]:
    light=bpy.data.lights.new('CY26_Area','AREA')
    ob=bpy.data.objects.new('CY26_Key',light)
    scene.collection.objects.link(ob);ob.location=loc;aim(ob,(0,0,1.6))
    light.energy=power;light.shape='DISK';light.size=size;light.color=color
scene.world=bpy.data.worlds.new('CY26_Dusk')
scene.world.color=(.27,.25,.26)
scene.render.film_transparent=True
scene.render.engine='CYCLES'
scene.cycles.samples=8
scene.cycles.use_denoising=True
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA'
scene.render.resolution_x=scene.render.resolution_y=768
scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'
print(scene.name,len(scene.objects))

bpy.data.scenes.remove(previous)
root=Path(__file__).resolve().parent.parent
out=root/'public'/'assets'/'decorations'
out.mkdir(parents=True,exist_ok=True)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'blender'/'Christmas-present.blend'),compress=True)
for name in ['base','lid','bow']:
    for o in scene.objects:
        if o.type=='MESH':o.hide_render=o['part']!=name
    scene.render.filepath=str(out/('gift-'+name+'.png'))
    bpy.ops.render.render(write_still=True)
