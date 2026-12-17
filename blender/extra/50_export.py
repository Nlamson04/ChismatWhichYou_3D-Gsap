import bpy
assert bpy.app.version[:3]==(5,3,1) and bpy.context.scene.name=='Veille de Noel • Extra'
root=r'D:/src Code/WEB-3D-PROJECTS/Test/Three.js Scroll Worlds + GSAP'
sc=bpy.context.scene
bpy.ops.object.select_all(action='DESELECT')
for ob in sc.objects:
 if ob.type=='MESH':
  ob.select_set(True)
  print(ob.name,len(ob.data.vertices),len(ob.data.uv_layers),len(ob.data.materials))
print(bpy.ops.mcp_artisan.check(),bpy.context.window_manager.mcp_artisan_report)
print(bpy.ops.export_scene.gltf(filepath=root+'/blender/extra/Veille.glb',export_format='GLB',export_materials='NONE',export_active_vertex_color_when_no_material=True,export_vertex_color='ACTIVE',export_extras=True,export_animations=False,use_selection=True,export_yup=True))
pref=bpy.context.preferences.filepaths
orig=pref.file_preview_type
try:
 pref.file_preview_type='CAMERA'
 print(bpy.ops.wm.save_as_mainfile(filepath=root+'/blender/extra/Veille.blend',copy=True,compress=True))
finally:pref.file_preview_type=orig
