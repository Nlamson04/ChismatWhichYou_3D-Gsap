"""Export the existing painted gift from a separate, unsaved background session."""
import bpy
from pathlib import Path
assert bpy.app.version[:3] == (5,3,1) and bpy.app.background
out = Path(__file__).resolve().parents[1]/"public/assets/models/present.glb"
parts = []
for part in ("base","bow","lid"):
    bpy.ops.object.select_all(action='DESELECT')
    meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.get("part")==part]
    for o in meshes:
        o.hide_set(False)
        o.hide_render = o.hide_viewport = False
        o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.join()
    ob = bpy.context.object
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    ob.name = part
    parts.append(ob)
    print(part,len(ob.data.polygons))
bpy.ops.object.select_all(action='DESELECT')
for o in parts:
    o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',use_selection=True,export_animations=False,export_cameras=False,export_lights=False,export_yup=True)
print(out.stat().st_size)
