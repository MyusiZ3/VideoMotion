"""Build and animate the full 3D Wrapped story outside the angkot insert."""

import math
from pathlib import Path

import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[1]
FPS = 120
INSERT_START = 30.05
INSERT_END = 38.95
END = 57


def shot_frame(seconds):
    removed = round((INSERT_END - INSERT_START) * FPS) if seconds >= INSERT_END else 0
    return round(seconds * FPS) - removed + 1


def build():
    scene = bpy.data.scenes.new("ArchMotion | Wrapped Story")
    bpy.context.window.scene = scene

    def collection(name):
        group = bpy.data.collections.new("COL_" + name)
        scene.collection.children.link(group)
        return group

    desk, album, twin, cameras, lights = map(
        collection, ("Desk", "Archive", "AudioTwin", "Cameras", "Lights")
    )

    def link(obj, group, name):
        obj.name = name
        for previous in list(obj.users_collection):
            previous.objects.unlink(obj)
        group.objects.link(obj)
        return obj

    def material(name, rgb, roughness=.48, metal=0, emission=0, grain=0):
        mat = bpy.data.materials.new(name)
        mat.diffuse_color = (*rgb, 1)
        mat.use_nodes = True
        nodes = mat.node_tree.nodes
        shader = next(node for node in nodes if node.type == "BSDF_PRINCIPLED")
        shader.inputs["Base Color"].default_value = (*rgb, 1)
        shader.inputs["Roughness"].default_value = roughness
        shader.inputs["Metallic"].default_value = metal
        shader.inputs["Emission Color"].default_value = (*rgb, 1)
        shader.inputs["Emission Strength"].default_value = emission
        if grain:
            noise = nodes.new("ShaderNodeTexNoise")
            noise.inputs["Scale"].default_value = 78
            bump = nodes.new("ShaderNodeBump")
            bump.inputs["Strength"].default_value = grain
            bump.inputs["Distance"].default_value = .004
            mat.node_tree.links.new(noise.outputs["Fac"], bump.inputs["Height"])
            mat.node_tree.links.new(bump.outputs["Normal"], shader.inputs["Normal"])
        return mat

    oak = material("Honey oak desk", (.28,.146,.077), .52, grain=.24)
    plaster = material("Shadow green plaster", (.117,.157,.140), .86)
    cream = material("Warm printed stock", (.795,.70,.491), .69, grain=.12)
    ink = material("Deep green printing ink", (.032,.056,.047), .57)
    jade = material("Jade printed stock", (.106,.279,.201), .65, grain=.1)
    brass = material("Brushed brass", (.51,.335,.106), .36, .61)
    coral = material("Clay red stock", (.42,.117,.071), .65, grain=.11)
    glass = material("Graphite screen glass", (.022,.046,.039), .33, emission=.22)
    white = material("Phone text", (.83,.94,.79), emission=1.25)
    soft = material("Screen muted text", (.40,.59,.48), emission=.55)
    mint = material("Send bubble", (.31,.72,.34), .44, emission=.45)
    midnight = material("Blue teal sound studio", (.027,.079,.113), .52)
    graphite = material("Graphite earcups", (.056,.08,.091), .33, .35)
    copper = material("Copper accents", (.62,.266,.102), .31, .69)
    lightwire = material("Signal trace", (.077,.27,.30), .43, emission=.14)
    pulse = material("Audio impulse", (.36,.93,.77), .3, emission=3.2)
    vinyl = material("Black vinyl", (.032,.036,.026), .29, .26)

    def box(group, name, xyz, dims, mat, bevel=.016):
        bpy.ops.mesh.primitive_cube_add(size=1, location=xyz)
        obj = link(bpy.context.object, group, name)
        obj.dimensions = dims
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        if bevel:
            modifier = obj.modifiers.new("Rounded edges", "BEVEL")
            modifier.width, modifier.segments = bevel, 4
            obj.modifiers.new("Weighted normals", "WEIGHTED_NORMAL")
        obj.data.materials.append(mat)
        return obj

    def cylinder(group, name, xyz, radius, depth, mat):
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=radius, depth=depth, location=xyz)
        obj = link(bpy.context.object, group, name)
        obj.data.materials.append(mat)
        modifier = obj.modifiers.new("Soft edges", "BEVEL")
        modifier.width, modifier.segments = .012, 3
        obj.modifiers.new("Weighted normals", "WEIGHTED_NORMAL")
        for face in obj.data.polygons:
            face.use_smooth = len(face.vertices) == 4
        return obj

    def empty(group, name, xyz):
        obj = bpy.data.objects.new(name, None)
        group.objects.link(obj)
        obj.location = xyz
        return obj

    def attach(obj, root):
        bpy.context.view_layer.update()
        world = obj.matrix_world.copy()
        obj.parent = root
        obj.matrix_world = world
        return obj

    def text(group, words, xyz, size, mat, root=None, center=False):
        data = bpy.data.curves.new(words, "FONT")
        data.body, data.size = words, size
        data.align_x = "CENTER" if center else "LEFT"
        data.space_line = 1.15
        data.materials.append(mat)
        obj = bpy.data.objects.new(words, data)
        group.objects.link(obj)
        obj.location = xyz
        return attach(obj, root) if root else obj

    def line(group, name, coords, radius, mat):
        curve = bpy.data.curves.new(name, "CURVE")
        curve.dimensions = "3D"
        curve.bevel_depth, curve.bevel_resolution = radius, 3
        spline = curve.splines.new("BEZIER")
        spline.bezier_points.add(len(coords)-1)
        for point, xyz in zip(spline.bezier_points, coords):
            point.co = xyz
            point.handle_left_type = point.handle_right_type = "AUTO"
        obj = bpy.data.objects.new(name, curve)
        group.objects.link(obj)
        curve.materials.append(mat)
        return obj

    def move(obj, time, xyz, rotation=None):
        frame = shot_frame(time)
        obj.location = xyz
        obj.keyframe_insert(data_path="location", frame=frame)
        if rotation is not None:
            obj.rotation_euler = rotation
            obj.keyframe_insert(data_path="rotation_euler", frame=frame)

    def show(obj, start, end):
        first = shot_frame(start)
        last = shot_frame(end)
        for frame, hidden in ((1, True), (first, False), (last, True)):
            obj.hide_render = hidden
            obj.keyframe_insert(data_path="hide_render", frame=frame)
            obj.hide_viewport = hidden
            obj.keyframe_insert(data_path="hide_viewport", frame=frame)

    def light(name, xyz, aim, energy, color, size):
        data = bpy.data.lights.new(name, "AREA")
        data.energy, data.color, data.size = energy, color, size
        obj = bpy.data.objects.new(name, data)
        lights.objects.link(obj)
        obj.location = xyz
        obj.rotation_euler = (Vector(aim) - obj.location).to_track_quat("-Z", "Y").to_euler()

    def camera(name, start, focal, poses, fstop=4.5):
        data = bpy.data.cameras.new(name)
        data.lens, data.sensor_fit = focal, "VERTICAL"
        obj = bpy.data.objects.new(name, data)
        cameras.objects.link(obj)
        target = empty(cameras, "EMPTY_CamTarget_" + name.removeprefix("CAM_"), poses[0][2])
        constraint = obj.constraints.new("TRACK_TO")
        constraint.target, constraint.track_axis, constraint.up_axis = target, "TRACK_NEGATIVE_Z", "UP_Y"
        data.dof.use_dof, data.dof.focus_object = True, target
        data.dof.aperture_fstop = fstop
        for s, xyz, focus in poses:
            move(obj, s, xyz)
            move(target, s, focus)
        marker = scene.timeline_markers.new(name, frame=shot_frame(start))
        marker.camera = obj
        if scene.camera is None:
            scene.camera = obj

    # Desk set. The phone is photographed from different angles across the story.
    box(desk, "Desk", (0,0,-.16), (6.4,5.0,.28), oak, .075)
    box(desk, "Wall", (0,2.28,1.5), (6.4,.23,3.5), plaster, .025)
    box(desk, "Desk mat", (.59,-.15,-.007), (2.28,2.12,.025), jade, .024)
    cylinder(desk, "Lamp foot", (-1.2,.96,.025), .34,.068, graphite)
    line(desk, "Lamp neck", [(-1.2,.96,.058),(-1.2,.96,.73),(-.97,.96,1.18),(-.68,.88,1.25)], .026, brass)
    shade = cylinder(desk, "Lamp hood", (-.58,.865,1.25), .24,.19, graphite)
    shade.rotation_euler.y = -.48
    lamp_insert = cylinder(desk, "Warm lamp underside", (-.53,.865,1.16), .216,.013, cream)
    lamp_insert.rotation_euler.y = -.48
    for i in range(4):
        cover = box(desk, f"Notebook {i}", (-1.03,-.60,.025+i*.058), (.74,1.04,.057), (jade,cream,coral,ink)[i], .011)
        cover.rotation_euler.z = .23-i*.034
    long_pencil = cylinder(desk, "Pencil", (-.77,-1.22,.033), .017,.53, brass)
    long_pencil.rotation_euler = (0, math.pi/2, -.24)
    for i in range(4):
        sleeve = box(desk, f"Record on shelf {i}", (.78+i*.16,1.75,.45), (.12,.58,.90), (cream,ink,coral,jade)[i])
        sleeve.rotation_euler.y = .08
    cylinder(desk, "Cup of coffee", (1.37,.46,.16), .166,.31, cream)
    cylinder(desk, "Coffee surface", (1.37,.46,.326), .143,.014, ink)
    line(desk, "Cup handle", [(1.51,.46,.26),(1.68,.46,.24),(1.68,.46,.12),(1.51,.46,.089)], .025, cream)

    phone = empty(desk, "Phone motion", (.16,-.12,.07))
    for name, xyz, dims, mat, bevel in (
        ("Brass phone rim", (.16,-.12,.067), (.86,1.55,.122), brass, .058),
        ("Graphite glass border", (.16,-.12,.126), (.827,1.51,.034), graphite, .015),
        ("Screen", (.16,-.12,.146), (.782,1.455,.016), glass, .007),
        ("Speaker slot", (.16,.547,.157), (.149,.019,.012), ink, .005),
        ("Side button", (.598,-.11,.069), (.023,.188,.029), brass, .009),
    ):
        attach(box(desk, name, xyz, dims, mat, bevel), phone)

    def screen(words, x, y, size, mat=white):
        return text(desk, words, (x,y,.158), size, mat, phone)

    for words, x, y, size, mat, a, b in (
        ("TEMAN LAMA", -.155,.419,.037,soft,0,7.49),
        ("Agustus", -.155,.263,.036,soft,0,7.49),
        ("Nanti kabarin ya.", -.155,.181,.052,white,0,7.49),
        ("Desember", -.155,-.087,.036,soft,4.1,7.49),
        ("Eh, Wrapped\nlo mana?", -.122,-.229,.064,ink,5.68,7.49),
        ("WRAPPED", -.15,.405,.072,white,21.94,25.77),
        ("2019", -.15,.234,.073,soft,21.94,25.77),
        ("Bagikan ke Story", -.136,-.485,.048,ink,23.98,25.77),
        ("Story teman lama", -.15,.418,.042,soft,25.77,30.05),
        ("LAGU NOMOR SATU", -.15,-.468,.041,white,25.77,30.05),
        ("Balas Story", -.15,.418,.059,soft,38.95,43.87),
        ("Lo masih dengerin\nlagu ini juga?", -.136,-.282,.054,ink,41.05,43.87),
        ("Lagumu tahun ini", -.15,.418,.054,soft,50.51,57.01),
        ("Kirim lagu", -.127,-.493,.056,ink,53.05,57.01),
    ):
        label = screen(words, x, y, size, mat)
        if mat == ink:
            label.location.z += .012
        show(label,a,b)

    for center, dimensions, start, end in (
        ((.179,-.23,.16),(.642,.26,.012),5.68,7.49),
        ((.18,-.462,.16),(.672,.14,.014),23.98,25.77),
        ((.179,-.294,.16),(.662,.25,.012),41.05,43.87),
        ((.179,-.467,.16),(.582,.15,.012),53.05,57.01),
    ):
        bubble = attach(box(desk, "Screen message bubble", center, dimensions, mint, .005), phone)
        show(bubble, start, end)

    art = attach(box(desk, "Artwork on the phone", (.161,-.015,.163), (.626,.579,.014), jade, .005), phone)
    art.data.materials.clear()
    art.data.materials.append(material("Still from the angkot", (.65,.55,.41), .58, emission=.28))
    cover = bpy.data.images.load(str(ROOT/"public/media/spotify-wrapped-story-cover.jpg"), check_existing=True)
    cover.pack()
    mat = art.data.materials[0]
    shader = next(node for node in mat.node_tree.nodes if node.type == "BSDF_PRINCIPLED")
    tex = mat.node_tree.nodes.new("ShaderNodeTexImage")
    tex.image = cover
    mapping = mat.node_tree.nodes.new("ShaderNodeTexCoord")
    mat.node_tree.links.new(mapping.outputs["Generated"], tex.inputs["Vector"])
    mat.node_tree.links.new(tex.outputs["Color"], shader.inputs["Base Color"])
    mat.node_tree.links.new(tex.outputs["Color"], shader.inputs["Emission Color"])
    show(art,25.77,57.01)
    # Hide the artwork during the reply; the same track returns at the end.
    for seconds, hidden in ((38.95,True),(50.51,False)):
        art.hide_render = hidden
        art.keyframe_insert(data_path="hide_render", frame=shot_frame(seconds))
        art.hide_viewport = hidden
        art.keyframe_insert(data_path="hide_viewport", frame=shot_frame(seconds))
    move(phone,0,(.16,-.12,.07),(0,0,-.14))
    move(phone,5.28,(.16,-.12,.07),(0,0,-.14))
    for i in range(11):
        s = 5.28+i*.035
        jitter = (-1)**i * .012 * (1-i/10)
        move(phone,s,(.16+jitter,-.12,.07),(0,0,-.14+jitter))
    move(phone,7.49,(.16,-.12,.07),(0,0,-.14))
    move(phone,21.94,(.16,-.12,.07),(0,0,-.14))
    move(phone,24.35,(.16,-.01,.16),(.08,-.08,-.07))
    move(phone,29.98,(.16,-.12,.07),(0,0,-.04))
    move(phone,38.95,(.16,-.12,.07),(0,0,-.04))
    move(phone,50.51,(.16,-.12,.07),(0,0,-.04))
    move(phone,57,(.16,-.12,.07),(0,0,-.04))

    # An archive made of record sleeves. The private list physically slides into view.
    box(album, "Archive work surface", (10,0,-.137), (7,6,.26), cream, .05)
    archive_table = box(album, "Cloth under the records", (10,0,.006), (3.4,3,.036), coral, .028)
    archive_table.rotation_euler.z = .06
    for x, y in ((8.88,.51),(10.75,.86),(9.17,-.86)):
        disc = cylinder(album, "Seven-inch record", (x,y,.055), .46,.044, vinyl)
        cylinder(album, "Paper label", (x,y,.082), .149,.012, jade)
        for ring in (.22,.30,.39):
            path = [(x+ring*math.cos(j*math.tau/20),y+ring*math.sin(j*math.tau/20),.080) for j in range(21)]
            line(album, "Pressed groove", path, .0026, graphite)
    divider = box(album, "2015 album sleeve", (9.82,.37,.138), (1.31,1.25,.085), cream, .014)
    divider.rotation_euler.z = .09
    text(album, "YEAR IN\nMUSIC", (9.29,.55,.185), .127, ink)
    text(album, "2015", (9.29,-.013,.185), .255, ink)
    for i in range(5):
        box(album, "Printed rule", (9.55,-.11-i*.017,.184), (.48,.004,.003), coral, .001)
    lists = (
        ("DUNIA", 9.40,-.65,13.78,cream,ink),
        ("LO", 10.33,-.51,16.38,jade,cream),
    )
    for name, x, y, start, stock, print_color in lists:
        sheet = empty(album, name + " list motion", (x,y,.201))
        attach(box(album, "Track-list card", (x,y,.198), (.82,.64,.038), stock, .013), sheet)
        text(album, name, (x-.32,y+.117,.220), .106, print_color, sheet)
        for i,width in enumerate((.49,.37,.42)):
            attach(box(album, "Printed track line", (x-.28+width/2,y+.018-i*.076,.220),(width,.015,.004),print_color,.001),sheet)
        move(sheet,7.49,(x,y+.73,.071),(0,0,-.11))
        move(sheet,start,(x,y+.73,.071),(0,0,-.11))
        move(sheet,start+.64,(x,y,.201),(0,0,-.08))
    wrapped = empty(album, "2016 sleeve motion", (10.08,.23,.293))
    attach(box(album,"2016 Wrapped sleeve",(10.08,.23,.293),(1.66,1.38,.044),jade,.021),wrapped)
    text(album,"2016",(9.44,.56,.319),.196,cream,wrapped)
    text(album,"Wrapped",(9.44,.105,.319),.242,cream,wrapped)
    text(album,"LAGU TERATAS",(9.45,-.165,.319),.077,cream,wrapped)
    move(wrapped,7.49,(12.7,.26,.31),(0,0,.11))
    move(wrapped,19.34,(12.7,.26,.31),(0,0,.11))
    move(wrapped,20.13,(10.08,.23,.293),(0,0,-.055))
    move(wrapped,21.94,(10.09,.23,.293),(0,0,-.055))

    # Two headphones on opposing plinths and a shared traveling pulse.
    box(twin,"Sound stage floor",(20,0,-.12),(8,8,.22),midnight,.05)
    for i,(x,y,accent) in enumerate(((19.50,-.39,copper),(20.51,.52,jade))):
        cylinder(twin,"Plinth",(x,y,.084),.47,.17,graphite)
        cylinder(twin,"Plinth top",(x,y,.177),.451,.02,accent)
        line(twin,"Headband",[(x+.44*math.cos(j*math.pi/16),y+.035,.42+.61*math.sin(j*math.pi/16)) for j in range(17)],.062,graphite)
        line(twin,"Headband accent",[(x+.445*math.cos(j*math.pi/14),y+.008,.445+.624*math.sin(j*math.pi/14)) for j in range(15)],.018,accent)
        for side in (-1,1):
            cup = cylinder(twin,"Headphone earcup",(x+side*.383,y,.423),.177,.108,graphite)
            cup.rotation_euler.y = math.pi/2
            cushion = cylinder(twin,"Ear pad",(x+side*.316,y,.423),.154,.083,ink)
            cushion.rotation_euler.y = math.pi/2
            badge = cylinder(twin,"Metal cap",(x+side*.442,y,.423),.13,.018,accent)
            badge.rotation_euler.y = math.pi/2
        text(twin,("LO","PENDENGAR LAIN")[i],(x,y-.49,.021),.073,cream,center=True)

    def signal(f):
        return (19.50+1.01*f, -.40+.93*f+.16*math.sin(f*math.pi*2), .13+.24*math.sin(f*math.pi))

    line(twin,"Shared pulse path",[signal(j/16) for j in range(17)],.012,lightwire)
    spark = cylinder(twin,"Traveling pulse",signal(0),.034,.049,pulse)
    for i in range(41):
        p = i/40
        move(spark,44.35+4.65*p,signal(p))
    text(twin,"AUDIO TWIN",(20,-1.09,.025),.14,cream,center=True)

    light("Soft lamp on desk",(-.66,.75,1.24),(.24,-.25,.10),150,(1,.70,.43),.51)
    light("Window fallback",(1.55,-.22,2.4),(.16,-.12,.1),214,(.64,.81,1),2.13)
    light("Desk ambient",(-1.3,1.7,2.1),(0,0,0),106,(1,.85,.64),1.54)
    light("Archive softbox",(8.68,.12,2.94),(10,.10,0),404,(1,.82,.58),1.75)
    light("Archive edge",(11.32,.79,1.95),(10,0,0),116,(.58,.81,1),1.68)
    light("Audio Twin key",(18.90,-.84,2.62),(20,0,0),312,(.57,.83,1),1.53)
    light("Audio Twin rim",(21.14,1.55,2.1),(20,.18,.53),305,(1,.56,.31),1.42)

    camera("CAM_01_Desk_reveal",0,39,[
        (0,(-1.05,-1.88,1.77),(.04,-.08,.08)),
        (3.52,(-.61,-1.54,1.52),(.10,-.12,.13)),
        (5.19,(-.35,-1.18,1.46),(.15,-.16,.16)),
    ])
    camera("CAM_02_Notification",5.19,36,[
        (5.19,(-.34,-.82,1.71),(.10,-.22,.15)),
        (7.49,(-.25,-.57,1.54),(.12,-.24,.16)),
    ],5.6)
    camera("CAM_03_Record_archive",7.49,32,[
        (7.49,(9.04,-.28,2.60),(9.53,.31,.16)),
        (11.12,(9.11,-.47,2.44),(9.58,.17,.15)),
        (13.86,(9.45,-.48,2.56),(9.66,.08,.16)),
    ])
    camera("CAM_04_Dual_list",13.86,27,[
        (13.86,(9.55,-.63,3.30),(9.60,-.24,.16)),
        (16.44,(9.85,-.73,3.34),(9.67,-.27,.17)),
        (19.39,(10.09,-.7,3.28),(9.72,-.27,.19)),
    ],6.3)
    camera("CAM_05_Replacement_sleeve",19.39,31,[
        (19.39,(10.59,-.51,2.75),(9.82,.30,.27)),
        (21.94,(10.20,-.5,2.73),(9.87,.31,.28)),
    ])
    camera("CAM_06_Share_orbit",21.94,37,[
        (21.94,(.74,-.87,1.99),(.08,-.15,.15)),
        (24.25,(.39,-.69,1.91),(.08,-.19,.17)),
        (25.77,(-.19,-.65,1.97),(.11,-.14,.16)),
    ],5.6)
    camera("CAM_07_Enter_memory",25.77,46,[
        (25.77,(-.24,-.55,1.99),(.16,-.09,.15)),
        (27.86,(-.04,-.27,1.47),(.16,-.035,.16)),
        (29.45,(.11,-.11,.88),(.16,-.015,.163)),
        (30.04,(.16,-.035,.508),(.16,-.015,.163)),
    ],5.6)
    camera("CAM_08_Return_to_desk",38.95,37,[
        (38.95,(.33,-.76,1.72),(.08,-.19,.16)),
        (43.87,(.58,-.52,1.97),(.11,-.20,.16)),
    ],5.6)
    camera("CAM_09_Twin_explainer",43.87,27,[
        (43.87,(18.91,-2.23,2.37),(19.88,-.26,.28)),
        (46.15,(19.62,-2.63,2.33),(19.94,-.26,.27)),
        (50.51,(20.53,-2.54,2.47),(20.01,-.23,.26)),
    ],5.6)
    camera("CAM_10_Last_question",50.51,39,[
        (50.51,(-.73,-1.19,1.83),(.16,-.14,.13)),
        (54.4,(-.47,-1.36,2.02),(.16,-.12,.14)),
        (57,(-.38,-1.39,2.06),(.16,-.12,.14)),
    ])

    scene.world = bpy.data.worlds.new("Studio ambient")
    scene.world.use_nodes = True
    background = next(n for n in scene.world.node_tree.nodes if n.type == "BACKGROUND")
    background.inputs[0].default_value = (.32,.40,.43,1)
    background.inputs[1].default_value = .32
    scene.render.engine = "BLENDER_EEVEE"
    scene.eevee.taa_render_samples = 12
    scene.render.resolution_x, scene.render.resolution_y = 1080, 1920
    scene.render.resolution_percentage = 100
    scene.render.fps = FPS
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = "//story_frames/story_"
    scene.frame_start, scene.frame_end = 1, shot_frame(END)-1
    scene.frame_set(1)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == "VIEW_3D" and area.spaces.active.region_3d:
                area.spaces.active.region_3d.view_perspective = "CAMERA"
                area.spaces.active.shading.color_type = "MATERIAL"
    destination = ROOT / "assets" / "wrapped_story.blend"
    destination.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(destination))
    print(f"Saved {destination} with {len(scene.objects)} objects and {scene.frame_end} frames")


if __name__ == "__main__":
    build()
