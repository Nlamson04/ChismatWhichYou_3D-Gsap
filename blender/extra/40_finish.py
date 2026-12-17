def aim(ob,p):
 ob.rotation_euler=(V(p)-ob.location).to_track_quat('-Z','Y').to_euler()
cam=bpy.data.objects.new('Nuit',bpy.data.cameras.new('Portrait'))
sc.collection.objects.link(cam);sc.camera=cam
cam.location=(5,-26,7);cam.data.lens=32
aim(cam,(0,1,4.53))
for x,y,z,power,color in ((-4,-7,13,1750,(.66,.79,1)),(4,-4,6,812,(1,.65,.31)),(2,8,10,1791,(.43,.59,1))):
 light=bpy.data.lights.new('Winter light','AREA');ob=bpy.data.objects.new('Noel',light)
 sc.collection.objects.link(ob);ob.location=(x,y,z);aim(ob,(0,0,4));light.color=color;light.energy=power;light.shape='DISK';light.size=6
sc.world=bpy.data.worlds.new('Midnight');sc.world.color=(.028,.042,.084)
bpy.context.view_layer.update()
bpy.ops.object.select_all(action='DESELECT')
for o in pieces:
 if not o.data.materials:
  o.select_set(True);bpy.context.view_layer.objects.active=o
print('Preparing', [o.name for o in bpy.context.selected_objects])
print(bpy.ops.mcp_artisan.prepare(add_bevel=False))
print(bpy.context.window_manager.mcp_artisan_report)
for o in pieces:o.select_set(True)
print('Scene',sc.name,'parts',len(pieces))
print(bpy.ops.mcp_artisan.check())
print(bpy.context.window_manager.mcp_artisan_report)
