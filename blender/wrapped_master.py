"""Assemble the packed Cycles master from the story, angkot, and CC0 assets."""

import json
import math
from pathlib import Path
import re

import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "out" / "cc0-wrapped"
FPS = 120
FIRST_ANGKOT = 3607
FIRST_RETURN = 4675
END = 6840


def bounds(objects):
    vertices = [obj.matrix_world @ Vector(corner)
                for obj in objects if obj.type == "MESH" for corner in obj.bound_box]
    return tuple(Vector(function(v[i] for v in vertices) for i in range(3))
                 for function in (min, max))


def group(scene, name):
    result = bpy.data.collections.new(name)
    scene.collection.children.link(result)
    return result


def library_objects(asset, collection, select=None):
    source_path = ASSETS / asset / (asset + ".blend")
    image_names = set(bpy.data.images.keys())
    with bpy.data.libraries.load(str(source_path), link=False) as (source, imported):
        objects = source.objects
        imported.objects = objects if select is None else [n for n in objects if n in select]
    for obj in imported.objects:
        collection.objects.link(obj)
        if obj.name.startswith(("wdg_", "hlp_")):
            obj.hide_render = True
            obj.hide_set(True)
    for image in bpy.data.images:
        if image.name in image_names or image.packed_file or image.source != "FILE":
            continue
        image_path = source_path.parent / "textures" / Path(image.filepath).name
        if image_path.is_file():
            image.filepath = str(image_path)
            image.pack()
    return list(imported.objects)


def place_asset(objects, collection, name, xyz, *, width=None, scale=1, angle=0, joint_origin=None):
    bpy.context.view_layer.update()
    if joint_origin is None:
        low, high = bounds(objects)
        joint_origin = Vector(((low.x+high.x)/2, (low.y+high.y)/2, low.z))
        if width:
            scale = width / (high.x-low.x)
    pivot = bpy.data.objects.new(name, None)
    collection.objects.link(pivot)
    pivot.empty_display_size = .1
    for obj in objects:
        if obj.parent in objects:
            continue
        world = obj.matrix_world.copy()
        world.translation -= Vector(joint_origin)
        obj.parent = pivot
        obj.matrix_world = world
    pivot.location = xyz
    pivot.scale = (scale,) * 3
    pivot.rotation_euler.z = angle
    bpy.context.view_layer.update()
    return pivot


def suppress(scene, prefixes):
    for obj in list(scene.objects):
        if obj.name.startswith(prefixes):
            obj.hide_render = True
            obj.hide_set(True)


def light(collection, name, xyz, aim, watts, color, size, height=None, kind="AREA"):
    data = bpy.data.lights.new(name, kind)
    data.energy, data.color = watts, color
    if kind == "SUN":
        data.angle = size
    elif height:
        data.shape, data.size, data.size_y = "RECTANGLE", size, height
    else:
        data.shape, data.size = "DISK", size
    obj = bpy.data.objects.new(name, data)
    collection.objects.link(obj)
    obj.location = xyz
    obj.rotation_euler = (Vector(aim)-obj.location).to_track_quat("-Z", "Y").to_euler()
    return obj


def tune_world(scene, strength):
    background = next(node for node in scene.world.node_tree.nodes if node.type == "BACKGROUND")
    background.inputs["Strength"].default_value = strength


def apply_wood():
    maps = {kind: next(ASSETS.glob(f"wood-{kind}.*")) for kind in ("diff", "rough", "nor_gl")}
    mat = bpy.data.materials["Honey oak desk"]
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    shader = next(node for node in nodes if node.type == "BSDF_PRINCIPLED")
    uv = nodes.new("ShaderNodeTexCoord")
    mapping = nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (1.22, .87, 1.)
    links.new(uv.outputs["Generated"], mapping.inputs[0])
    textures = {}
    for kind, path in maps.items():
        tex = nodes.new("ShaderNodeTexImage")
        tex.label = f"Poly Haven Wood Table 001 / {kind}"
        tex.image = bpy.data.images.load(str(path), check_existing=True)
        if kind != "diff":
            tex.image.colorspace_settings.name = "Non-Color"
        tex.image.pack()
        links.new(mapping.outputs[0], tex.inputs[0])
        textures[kind] = tex
    normal = nodes.new("ShaderNodeNormalMap")
    normal.inputs["Strength"].default_value = .44
    normal.uv_map = "UVMap"
    links.new(textures["nor_gl"].outputs[0], normal.inputs["Color"])
    links.new(normal.outputs[0], shader.inputs["Normal"])
    links.new(textures["diff"].outputs[0], shader.inputs["Base Color"])
    links.new(textures["rough"].outputs[0], shader.inputs["Roughness"])


def dress_story(story):
    bpy.context.window.scene = story
    props = group(story, "COL_CC0_Desk_and_archive")
    twin = group(story, "COL_CC0_Headphones")
    light_rig = group(story, "COL_Lighting_Cycles")
    suppress(story, ("Lamp foot", "Lamp neck", "Lamp hood", "Warm lamp underside", "Notebook",
                     "Long pencil", "Pencil", "Cup of coffee", "Coffee surface", "Cup handle",
                     "Headband", "Headphone earcup", "Ear pad", "Metal cap", "AUDIO TWIN"))
    for obj in story.objects:
        if obj.type == "LIGHT":
            obj.hide_render = True
            obj.hide_set(True)

    lamp = place_asset(library_objects("desk_lamp_arm_01", props), props, "CC0 • articulated desk lamp",
                       (-1.01,.61,.059), scale=1.32, angle=2.55, joint_origin=(0,0,-.01))
    notebook_names = {"binder_notebook", "binder_notebook_closed"}
    books = library_objects("binder_notebook", props, notebook_names)
    notebook = next(obj for obj in books if obj.name.endswith("_closed"))
    archive = next(obj for obj in books if obj != notebook)
    place_asset([notebook], props, "CC0 • worn notebook", (-.69,-.47,-.015), width=.45, angle=.28)
    place_asset([archive], props, "CC0 • open binder", (10.68,.94,.055), width=.83, angle=-.13)
    cup_name, plate_name = "tea_set_01_cup_small_01", "tea_set_01_saucer_circular_04"
    for obj in library_objects("tea_set_01", props, {cup_name, plate_name}):
        if obj.name == cup_name:
            place_asset([obj], props, "CC0 • porcelain cup", (.91,.49,.042), width=.265, angle=.29)
        else:
            place_asset([obj], props, "CC0 • saucer", (.91,.49,-.011), width=.355, angle=.29)
    place_asset(library_objects("boombox", props), props, "CC0 • cassette boombox",
                (10.72,1.1,.054), width=.62, angle=-.24)

    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(ASSETS / "headphones.glb"))
    new = [obj for obj in bpy.data.objects if obj not in before]
    model = next(obj for obj in new if obj.type == "MESH")
    transform = model.matrix_world.copy()
    model.parent = None
    model.matrix_world = transform
    for coll in list(model.users_collection):
        coll.objects.unlink(model)
    twin.objects.link(model)
    for obj in new:
        if obj != model:
            bpy.data.objects.remove(obj, do_unlink=True)
    other = model.copy()
    other.name = "CC0 headphones • right"
    twin.objects.link(other)
    for obj, x, y, angle in ((model,19.50,-.39,-.20),(other,20.51,.52,.22)):
        pivot = place_asset([obj], twin, f"CC0 • headset mount {x}", (x,y,.191), width=.76, angle=angle)
        for frame, shift in ((4200,0),(4560,.09),(5000,.02)):
            pivot.rotation_euler.z = angle + shift
            pivot.keyframe_insert(data_path="rotation_euler", frame=frame)

    apply_wood()
    tune_world(story, .095)
    phone = (.16,-.12,.15)
    shade = lamp.matrix_world @ Vector((-.19,-.13,.515))
    light(light_rig, "LGT_Key_Practical_lamp", shade, phone, 127, (1,.58,.32), .23)
    light(light_rig, "LGT_Key_Window", (1.53,.91,2.23), (.05,-.18,.14), 175, (.59,.76,1), .62, 1.32)
    light(light_rig, "LGT_Fill_Desk_bounce", (-.43,-1.35,.88), phone, 22, (1,.77,.54), 1.14)
    light(light_rig, "LGT_Key_Archive_raking", (8.52,-.43,1.54), (9.87,.19,.20), 211, (1,.74,.47), .53, .32)
    light(light_rig, "LGT_Rim_Archive_window", (11.15,1.53,1.92), (9.81,.26,.15), 75, (.64,.78,1), 1.28)
    light(light_rig, "LGT_Key_Twin_softbox", (18.51,-1.12,2.19), (20,.04,.57), 220, (.59,.81,1), .75, 1.32)
    light(light_rig, "LGT_Rim_Twin_copper", (21.33,1.12,1.68), (20,.08,.57), 293, (1,.54,.28), .52, 1.5)
    light(light_rig, "LGT_Fill_Twin_reflector", (20.09,-2.33,.41), (20,.13,.38), 26, (.81,.90,1), 1.1)

    cam = story.objects["CAM_01_Desk_reveal"]
    focus = story.objects["EMPTY_CamTarget_01_Desk_reveal"]
    cam.data.lens = 36
    for frame, pos, subject in (
        (1,(-1.21,-2.39,1.70),(-.43,.20,.37)),
        (423,(-.68,-1.68,1.61),(-.085,-.07,.19)),
        (624,(-.35,-1.18,1.46),(.15,-.16,.16)),
    ):
        cam.location, focus.location = pos, subject
        cam.keyframe_insert(data_path="location",frame=frame)
        focus.keyframe_insert(data_path="location",frame=frame)
    # A wider stand keeps the heavier models physically supported.
    for plinth in [obj for obj in story.objects if obj.name.startswith("Plinth")]:
        plinth.scale.y *= 1.04
    story.frame_set(1)


def relight_angkot(angkot):
    bpy.context.window.scene = angkot
    rig = group(angkot, "COL_Lighting_Cycles")
    street = group(angkot, "COL_CC0_Street")
    track = angkot.objects["Exterior parallax"]
    angkot.frame_set(1)
    suppress(angkot, ("Shop facade", "Overhang", "Recessed shop front"))
    pairs = (
        ("wall_window_centered_large_01","window_centered_large_01"),
        ("wall_door_centered_small_01","door_centered_small_01"),
        ("wall_window_centered_double_01","window_centered_double_01"),
    )
    models = {obj.name:obj for obj in library_objects(
        "modular_urban_apartments_facade", street, {name for pair in pairs for name in pair}
    )}
    bpy.context.view_layer.update()
    original = {name:obj.matrix_world.copy() for name,obj in models.items()}
    for i in range(12):
        frontage = []
        for name in pairs[i % len(pairs)]:
            obj = models[name]
            if i >= len(pairs):
                obj = obj.copy()
                obj.parent = None
                street.objects.link(obj)
                obj.matrix_world = original[name]
            frontage.append(obj)
        pivot = place_asset(frontage, street, f"CC0 • facade bay {i+1:02}",
                            (-12.6+i*2.76,5.38,-.08), width=2.78)
        world = pivot.matrix_world.copy()
        pivot.parent = track
        pivot.matrix_world = world
    tune_world(angkot, .095)
    for name, watts, color, size in (
        ("Amber window key", 214, (1,.73,.49), 1.14),
        ("Cabin bounce", 44, (.56,.73,1), 1.55),
        ("Passing sunlight", 139, (1,.56,.29), .29),
    ):
        obj = angkot.objects[name]
        obj.data.energy, obj.data.color, obj.data.size = watts, color, size
        obj.name = "LGT_" + name.replace(" ", "_")
    light(rig, "LGT_Key_Late_sun", (-1.6,1.9,2.23), (.32,.09,.58),
          2.15, (1,.59,.32), .069, kind="SUN")
    light(rig, "LGT_Rim_Window_reflection", (.85,.92,1.78), (.06,.16,.91),
          68, (.73,.82,1), .22, .6)
    angkot.frame_set(1)
    for name, direction, motion in (
        ("Giving hand mesh", 1, ((300,.52),(577,.73),(680,.66),(759,.04),(950,.22))),
        ("Receiving hand mesh", -1, ((300,.16),(563,.02),(670,.06),(748,.78),(843,.92),(1068,.72))),
    ):
        hand = angkot.objects[name]
        hand.shape_key_add(name="Rest")
        curl = hand.shape_key_add(name="Finger curl")
        to_local = hand.matrix_world.to_3x3().inverted()
        for vertex, posed in zip(hand.data.vertices, curl.data):
            rest = hand.matrix_world @ vertex.co - hand.parent.location
            amount = max(0, min(1, (direction * rest.x + .116) / .094)) ** 1.6
            posed.co += to_local @ Vector((-direction*.012*amount,-.012*amount,-.022*amount))
        for frame, amount in motion:
            curl.value = amount
            curl.keyframe_insert(data_path="value", frame=frame)


def cycles(scene):
    scene.render.engine = "CYCLES"
    scene.render.fps = FPS
    scene.render.fps_base = 1
    scene.render.resolution_x, scene.render.resolution_y = 1080,1920
    scene.render.resolution_percentage = 100
    scene.render.use_persistent_data = True
    scene.cycles.device = "GPU"
    scene.cycles.samples = 64
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = .025
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 8
    scene.cycles.diffuse_bounces = 4
    scene.cycles.glossy_bounces = 4
    scene.cycles.transmission_bounces = 4
    scene.cycles.caustics_reflective = False
    scene.cycles.caustics_refractive = False
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"


def add_captions(editor):
    code = (ROOT / "src" / "SpotifyWrapped.tsx").read_text(encoding="utf-8-sig")
    cue_data = re.search(r"const captions\b[^\n]*=\s*(\[.*?\]);", code, re.S).group(1)
    cues = json.loads(re.sub(r",\s*\]", "]", cue_data))
    editor.channels[4].name = "Subtitle"
    editor.channels[5].name = "ArchMotion"

    def text_strip(name, words, channel, first, limit, position, size):
        strip = editor.strips.new_effect(name, "TEXT", channel, first, length=limit-first)
        strip.text, strip.font_size, strip.location = words, size, position
        strip.alignment_x, strip.anchor_x, strip.anchor_y = "CENTER", "CENTER", "BOTTOM"
        strip.wrap_width = .72
        strip.use_bold = True
        strip.color = (.955,.968,.93,1)
        strip.use_outline = True
        strip.outline_color = (.011,.014,.012,1)
        strip.outline_width = .085
        strip.use_box = True
        strip.box_color = (.012,.016,.014,.80)
        strip.box_margin = .014
        strip.box_roundness = .12
        return strip

    for start, end, words in cues:
        text_strip("VO • " + words[:34], words, 4,
                   round(start*FPS)+1,round(end*FPS)+1,(.48,.168),47)
    for start,end in ((.65,3.8),(55.4,57.0)):
        watermark = text_strip("ArchMotion","ArchMotion",5,
                               round(start*FPS)+1,round(end*FPS)+1,(.17,.916),27)
        watermark.use_box = False


def make_edit(story, angkot):
    edit = bpy.data.scenes.new("01 • WRAPPED MASTER")
    editor = edit.sequence_editor_create()
    editor.channels[1].name = "VO"
    editor.channels[2].name = "Sound design"
    editor.channels[3].name = "Cycles footage"
    vo = editor.strips.new_sound("VO • Carl", str(ROOT/"public/audio/spotify-wrapped-vo.mp3"),1,1)
    sound = editor.strips.new_sound("Foley and two-note motif",
                                    str(ROOT/"public/audio/spotify-wrapped-sound-design.wav"),2,1)
    for strip in (vo,sound):
        strip.sound.use_memory_cache = True
    intro = editor.strips.new_scene("Desk, archive and Story",story,3,1)
    intro.frame_final_end = FIRST_ANGKOT
    memory = editor.strips.new_scene("Angkot insert",angkot,3,FIRST_ANGKOT)
    memory.frame_final_end = FIRST_RETURN
    tail = editor.strips.new_scene("Return, twin and outro",story,6,FIRST_RETURN-(FIRST_ANGKOT-1))
    tail.frame_final_start = FIRST_RETURN
    tail.frame_final_end = END+1
    tail.channel = 3
    for strip in (intro,memory,tail):
        strip.scene_input = "CAMERA"
    add_captions(editor)
    for name,frame in (("Desk",1),("Year in Music",900),("Wrapped",2328),("Story",2634),
                       ("Angkot",FIRST_ANGKOT),("Reply",FIRST_RETURN),
                       ("Audio Twin",5265),("Outro",6062)):
        edit.timeline_markers.new(name,frame=frame)
    edit.frame_start,edit.frame_end = 1,END
    edit.render.use_sequencer = True
    edit.render.image_settings.media_type = "VIDEO"
    edit.render.ffmpeg.format = "MPEG4"
    edit.render.ffmpeg.codec = "H264"
    edit.render.ffmpeg.audio_codec = "AAC"
    edit.render.ffmpeg.audio_bitrate = 256
    edit.render.ffmpeg.constant_rate_factor = "HIGH"
    edit.render.filepath = "//renders/archmotion-wrapped-"
    edit.camera = story.camera
    return edit


def build():
    story = bpy.data.scenes["ArchMotion | Wrapped Story"]
    with bpy.data.libraries.load(str(ROOT/"assets/wrapped_angkot.blend"),link=False) as (_, target):
        target.scenes = ["ArchMotion | Angkot"]
    angkot = target.scenes[0]
    story.name = "02 • DESK / ARCHIVE / TWIN"
    angkot.name = "03 • ANGKOT"
    defaults = [scene for scene in bpy.data.scenes if scene not in (story, angkot)]
    dress_story(story)
    relight_angkot(angkot)
    for scene in (story,angkot):
        cycles(scene)
        scene.render.use_sequencer = False
        scene.frame_set(1)
    edit = make_edit(story,angkot)
    cycles(edit)
    bpy.context.window.scene = edit
    edit.frame_set(1)
    for scene in defaults:
        bpy.data.scenes.remove(scene)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if screen.name == "Layout" and area.type == "VIEW_3D":
                area.type = "SEQUENCE_EDITOR"
                area.spaces.active.view_type = "SEQUENCER_PREVIEW"
    credit = bpy.data.texts.new("README • ArchMotion Wrapped")
    credit.write(
        "WRAPPED MASTER | 1080 × 1920 | 120 fps | 57 seconds\n"
        "Render scene 01 for the full edit, including packed VO, foley and captions.\n"
        "Edit 3D objects or lights in scenes 02 and 03 via the scene menu.\n"
        "All scenes use Cycles with adaptive sampling and denoising.\n\n"
        "Third-party assets (CC0):\n"
        "Desk Lamp Arm 01 — Kuutti Siitonen and Yann Kervran, Poly Haven\n"
        "https://polyhaven.com/a/desk_lamp_arm_01\n"
        "Binder Notebook — DaDrood, Poly Haven\nhttps://polyhaven.com/a/binder_notebook\n"
        "Tea Set 01 — James Ray Cock, Jurita Burger and Rico Cilliers, Poly Haven\n"
        "https://polyhaven.com/a/tea_set_01\n"
        "Boombox — Thomas Paul Mouilleron, Poly Haven\nhttps://polyhaven.com/a/boombox\n"
        "Wood Table 001 — Poly Haven\nhttps://polyhaven.com/a/wood_table_001\n"
        "Modular Urban Apartments Facade — James Ray Cock, Poly Haven\n"
        "https://polyhaven.com/a/modular_urban_apartments_facade\n"
        "Headphones — CreativeTrio, Poly Pizza\nhttps://poly.pizza/m/PSsWSIAYIL\n"
    )
    new_cover_path = ROOT / "out" / "wrapped-master-qa" / "cover-cycle.png"
    if new_cover_path.is_file():
        new_cover = bpy.data.images.load(str(new_cover_path))
        for mat in bpy.data.materials:
            if not mat.node_tree:
                continue
            for node in mat.node_tree.nodes:
                if node.type == "TEX_IMAGE" and node.image and node.image.name == "spotify-wrapped-story-cover.jpg":
                    node.image = new_cover
    bpy.ops.file.pack_all()
    missing_images = [i.name for i in bpy.data.images if i.users and i.source=="FILE" and not i.packed_file]
    missing_audio = [s.name for s in bpy.data.sounds if s.users and not s.packed_file]
    linked_ids = [data.name for data in bpy.data.user_map() if data.users and data.library]
    if missing_images or missing_audio or linked_ids:
        raise RuntimeError(f"Master has external dependencies: {missing_images}, {missing_audio}, {linked_ids}")
    output = ROOT / "assets" / "ArchMotion-Spotify-Wrapped.blend"
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(output), compress=True)
    print("Saved",output)
    for strip in edit.sequence_editor.strips:
        if strip.type == "SCENE":
            print(strip.name, strip.frame_start, strip.frame_final_start,
                  strip.frame_final_end, strip.animation_offset_start, strip.scene.name)


if __name__ == "__main__":
    build()
