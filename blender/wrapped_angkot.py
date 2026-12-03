"""Build the two-camera angkot insert in an isolated Blender scene."""

from pathlib import Path

import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[1]
FPS = 120
FRAMES = 1068
CUT = 295


def build():
    scene = bpy.data.scenes.new("ArchMotion | Angkot")
    window = bpy.context.window
    window.scene = scene

    def collection(name):
        result = bpy.data.collections.new(f"COL_{name}")
        scene.collection.children.link(result)
        return result

    cabin, street, actors, cables, cameras, lights = map(
        collection, ("Angkot", "Jalan", "Penumpang", "Earphone", "Cameras", "Lights")
    )

    def place(obj, group, name):
        obj.name = name
        for old in list(obj.users_collection):
            old.objects.unlink(obj)
        group.objects.link(obj)
        return obj

    def material(name, color, roughness=.55, bump=0, metallic=0, glow=0):
        result = bpy.data.materials.new(name)
        result.diffuse_color = (*color, 1)
        result.use_nodes = True
        nodes = result.node_tree.nodes
        shader = next(node for node in nodes if node.type == "BSDF_PRINCIPLED")
        shader.inputs["Base Color"].default_value = (*color, 1)
        shader.inputs["Roughness"].default_value = roughness
        shader.inputs["Metallic"].default_value = metallic
        shader.inputs["Emission Color"].default_value = (*color, 1)
        shader.inputs["Emission Strength"].default_value = glow
        if bump:
            noise = nodes.new("ShaderNodeTexNoise")
            noise.inputs["Scale"].default_value = 140
            texture = nodes.new("ShaderNodeBump")
            texture.inputs["Strength"].default_value = bump
            texture.inputs["Distance"].default_value = .0015
            result.node_tree.links.new(noise.outputs["Fac"], texture.inputs["Height"])
            result.node_tree.links.new(texture.outputs["Normal"], shader.inputs["Normal"])
        return result

    paint = material("Sea-green painted steel", (.048, .19, .17), .42, .15, .42)
    trim = material("Oxidized aluminum", (.24, .28, .25), .31, .12, .72)
    rubber = material("Window gasket", (.021, .024, .023), .74)
    wall = material("Warm gray fiberboard", (.32, .27, .20), .76, .16)
    vinyl = material("Cognac grained vinyl", (.23, .081, .044), .39, .28)
    stitching = material("Vinyl piping", (.39, .17, .075), .52)
    uniform = material("Washed white school uniform", (.65, .68, .62), .79, .18)
    shirt_shadow = material("Uniform stitched hem", (.41, .46, .43), .81)
    skin_a = material("Left hand warm ochre", (.48, .245, .133), .54, .09)
    skin_b = material("Right hand warm brown", (.31, .133, .068), .56, .09)
    shell = material("Earbud ivory", (.88, .82, .66), .3)
    wire = material("Pale earbud cable", (.82, .77, .63), .56)
    sky = material("Late afternoon sky", (.64, .46, .25), glow=.7)

    def box(name, xyz, dimensions, mat, group=cabin, bevel=.018):
        bpy.ops.mesh.primitive_cube_add(size=1, location=xyz)
        obj = place(bpy.context.object, group, name)
        obj.dimensions = dimensions
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        if bevel:
            edge = obj.modifiers.new("Rounded edges", "BEVEL")
            edge.width, edge.segments = bevel, 3
            obj.modifiers.new("Face normals", "WEIGHTED_NORMAL")
        obj.data.materials.append(mat)
        return obj

    def ellipsoid(name, xyz, scale, mat, group):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, location=xyz)
        obj = place(bpy.context.object, group, name)
        obj.scale = scale
        obj.data.materials.append(mat)
        for face in obj.data.polygons:
            face.use_smooth = True
        return obj

    def capsule(name, start, end, radius, mat, group):
        a, b = Vector(start), Vector(end)
        obj = ellipsoid(name, (a+b)/2, (radius, radius, (b-a).length/2 + radius*.7), mat, group)
        obj.rotation_euler = (b-a).to_track_quat("Z", "Y").to_euler()
        return obj

    def empty(name, group, location=(0, 0, 0)):
        obj = bpy.data.objects.new(name, None)
        group.objects.link(obj)
        obj.location = location
        return obj

    def parent(obj, target):
        bpy.context.view_layer.update()
        world = obj.matrix_world.copy()
        obj.parent = target
        obj.matrix_world = world

    def move(obj, frame, xyz):
        obj.location = xyz
        obj.keyframe_insert(data_path="location", frame=frame)

    box("Cabin lower wall", (0, .79, .52), (4.7, .135, 1.08), paint)
    box("Cabin upper fascia", (0, .80, 2.24), (4.7, .17, .28), wall)
    box("Ceiling", (0, .24, 2.39), (4.8, 1.9, .12), wall)
    box("Lower metal window rail", (0, .72, 1.09), (4.64, .15, .078), trim)
    box("Upper metal window rail", (0, .73, 2.08), (4.64, .15, .055), trim)
    for x in (-2.29, -.72, .52, 2.29):
        box("Window upright", (x, .77, 1.59), (.077, .135, 1.04), paint)
        box("Window seal", (x+.05, .75, 1.59), (.012, .073, 1.01), rubber, bevel=.005)
    box("Sliding latch", (.47, .65, 1.37), (.062, .045, .12), trim, bevel=.01)
    box("Bench base", (0, .41, .34), (4.56, .55, .28), paint)
    box("Bench cushion", (0, .37, .55), (4.52, .62, .18), vinyl, bevel=.074)
    backrest = box("Bench back cushion", (0, .66, .78), (4.52, .17, .41), vinyl, bevel=.067)
    backrest.rotation_euler.x = -.13
    box("Bench edge piping", (0, .078, .578), (4.4, .024, .029), stitching, bevel=.012)
    for x in (-1.4, -.7, 0, .7, 1.4):
        box("Backrest stitched seam", (x, .574, .777), (.012, .018, .306), stitching, bevel=.004)

    box("Sky backing", (0, 23, 5), (150, .12, 30), sky, street, bevel=0)
    colors = [(.11,.24,.21), (.33,.23,.16), (.53,.36,.19), (.21,.30,.29), (.39,.27,.24)]
    buildings = [material(f"Shop wall {i+1}", color, glow=.18) for i,color in enumerate(colors)]
    glazing = material("Dark shop windows", (.057, .100, .082), .45)
    street_motion = empty("Exterior parallax", street)
    poles = empty("Near roadside parallax", street)
    for i in range(22):
        x = -14 + i*1.36
        height = 1.7 + (i*7 % 6)*.19
        facade = box("Shop facade", (x, 5.4, height/2), (1.31, .67, height), buildings[i%5], street)
        awning = box("Overhang", (x, 4.92, 1.30), (1.37, .44, .09), buildings[(i+2)%5], street)
        opening = box("Recessed shop front", (x, 5.057, .77), (.94, .035, .93), glazing, street)
        for piece in (facade, awning, opening):
            parent(piece, street_motion)
    for i in range(13):
        obj = box("Roadside utility post", (-18+i*3.15, 2.48, 2.1), (.105, .12, 4.2), rubber, street)
        parent(obj, poles)
    for root, end in ((street_motion, -9.4), (poles, -17)):
        move(root, 1, (0, 0, 0))
        move(root, FRAMES, (end, 0, 0))
        for key in root.animation_data.action.layers[0].strips[0].channelbag(root.animation_data.action_slot).fcurves[0].keyframe_points:
            key.interpolation = "LINEAR"

    # Both hands are articulated as silhouettes around the small earbud.
    left = empty("Giving hand", actors)
    right = empty("Receiving hand", actors)
    for direction, rig, mat in ((1, left, skin_a), (-1, right, skin_b)):
        def point(x, y, z):
            return (direction*x, y, z)

        hand = [
            capsule("Forearm", point(-.43, .34, .84), point(-.18, .255, 1.00), .038, mat, actors),
            ellipsoid("Palm", point(-.127, .244, 1.009), (.061, .023, .039), mat, actors),
        ]
        for index in range(4):
            z = 1.041 - index*.018
            tip = -.036 - index*.009
            hand.append(capsule("Finger", point(-.106, .235, z), point(tip, .212, z+.003), .010, mat, actors))
            hand.append(capsule("Fingertip", point(tip-.008, .215, z+.003), point(tip+.012, .196, z-.006), .010, mat, actors))
        hand.append(capsule("Thumb", point(-.152,.212,.987), point(-.070,.190,1.026), .014, mat, actors))

        bpy.ops.object.select_all(action="DESELECT")
        for part in hand:
            part.select_set(True)
        bpy.context.view_layer.objects.active = hand[0]
        bpy.ops.object.join()
        mesh = bpy.context.object
        mesh.name = "Giving hand mesh" if direction == 1 else "Receiving hand mesh"
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        mesh.data.remesh_voxel_size = .003
        bpy.ops.object.voxel_remesh()
        smooth = mesh.modifiers.new("Blend knuckles", "SMOOTH")
        smooth.factor, smooth.iterations = .72, 5
        for face in mesh.data.polygons:
            face.use_smooth = True

        for piece in (
            mesh,
            capsule("Uniform sleeve", point(-.65, .435, .72), point(-.28, .302, .909), .063, uniform, actors),
            capsule("Sleeve cuff", point(-.298, .307, .901), point(-.281, .302, .908), .065, shirt_shadow, actors),
        ):
            parent(piece, rig)

    bud = empty("Transferred earbud", cables)
    for part in (
        ellipsoid("Earbud body", (0, .193, 1.056), (.024, .019, .023), shell, cables),
        ellipsoid("Earbud grille", (.019, .193, 1.057), (.008, .013, .013), rubber, cables),
        capsule("Earbud stem", (-.008,.194,1.052), (-.015,.197,1.009), .009, shell, cables),
    ):
        parent(part, bud)

    transfer = [
        (1, (-.106,0,-.049), (.15,.035,-.089), (-.13,0,-.049)),
        (CUT, (-.106,0,-.049), (.15,.035,-.089), (-.13,0,-.049)),
        (510, (-.035,0,.004), (.10,.026,-.055), (-.06,0,.004)),
        (685, (.023,0,.007), (.021,0,-.003), (0,0,.007)),
        (752, (.006,-.007,-.032), (.023,0,-.003), (.002,0,.007)),
        (881, (-.106,.027,-.107), (.109,-.022,.061), (.086,-.022,.071)),
        (FRAMES, (-.139,.04,-.124), (.118,-.024,.067), (.095,-.024,.077)),
    ]
    for frame, giver, receiver, earbud in transfer:
        for obj, xyz in ((left, giver), (right, receiver), (bud, earbud)):
            move(obj, frame, xyz)

    def cable(name, coordinates, thickness):
        data = bpy.data.curves.new(name, "CURVE")
        data.dimensions = "3D"
        data.bevel_depth, data.bevel_resolution = thickness, 3
        spline = data.splines.new("BEZIER")
        spline.bezier_points.add(len(coordinates)-1)
        for p, xyz in zip(spline.bezier_points, coordinates):
            p.co = xyz
            p.handle_left_type = p.handle_right_type = "AUTO"
        obj = bpy.data.objects.new(name, data)
        cables.objects.link(obj)
        data.materials.append(wire)
        return spline.bezier_points

    fork = (.024,.277,.694)
    branch = cable("Moving right branch", [fork, (-.024,.21,.776), (-.027,.188,.908), (-.015,.197,1.009)], .0033)
    cable("Left branch", [fork, (-.15,.31,.756), (-.29,.37,.89), (-.46,.44,1.18)], .0044)
    cable("Cable to music player", [fork, (.012,.26,.635), (-.12,.195,.608), (-.30,.13,.635)], .0053)
    box("Pocket music player", (-.331,.142,.648), (.101,.147,.023), rubber, cables, bevel=.014)
    for frame, _, _, offset in transfer:
        dx, dy, dz = offset
        positions = [
            Vector((x+dx*weight,y+dy*weight,z+dz*weight))
            for (x,y,z), weight in zip([fork, (-.024,.21,.776),(-.027,.188,.908),(-.015,.197,1.009)], [0,.20,.63,1])
        ]
        for index, (point, xyz) in enumerate(zip(branch, positions)):
            before = positions[max(0, index-1)]
            after = positions[min(index+1, len(positions)-1)]
            tangent = (after-before) / 6
            point.handle_left_type = point.handle_right_type = "FREE"
            point.co = xyz
            point.handle_left = xyz - tangent
            point.handle_right = xyz + tangent
            for attribute in ("co", "handle_left", "handle_right"):
                point.keyframe_insert(data_path=attribute, frame=frame)

    def camera(name, focal, poses, aperture):
        data = bpy.data.cameras.new(name)
        data.lens = focal
        data.sensor_fit = "VERTICAL"
        cam = bpy.data.objects.new(name, data)
        cameras.objects.link(cam)
        target = empty(f"EMPTY_CamTarget_{name}", cameras)
        aim = cam.constraints.new("TRACK_TO")
        aim.target, aim.track_axis, aim.up_axis = target, "TRACK_NEGATIVE_Z", "UP_Y"
        data.dof.use_dof, data.dof.focus_object = True, target
        data.dof.aperture_fstop = aperture
        for frame, xyz, focus in poses:
            move(cam, frame, xyz)
            move(target, frame, focus)
        return cam

    wide = camera("CAM_01_Window", 33, [
        (1, (-.04,-.43,1.58), (-.065,.74,1.58)),
        (CUT-1, (-.32,-.94,1.37), (-.07,.55,1.36)),
    ], 5.6)
    close = camera("CAM_02_Earbud", 44, [
        (CUT, (-.36,-1.90,.88), (-.055,.23,.902)),
        (651, (-.17,-1.70,.95), (-.023,.23,.963)),
        (FRAMES, (.16,-1.55,.995), (.053,.22,1.005)),
    ], 5.0)
    scene.camera = wide
    scene.timeline_markers.new("Window", frame=1).camera = wide
    scene.timeline_markers.new("Earbud handoff", frame=CUT).camera = close

    def area(name, xyz, aim, power, color, size):
        data = bpy.data.lights.new(name, "AREA")
        data.energy, data.color, data.size = power, color, size
        obj = bpy.data.objects.new(name, data)
        lights.objects.link(obj)
        obj.location = xyz
        obj.rotation_euler = (Vector(aim)-obj.location).to_track_quat("-Z","Y").to_euler()
        return obj

    area("Amber window key", (-1.55, 1.55, 2.48), (0,.10,.90), 620, (1,.72,.44), 2.0)
    area("Cabin bounce", (0,-1.5,1.97), (0,.29,1.02), 130, (.57,.75,1), 2.6)
    glint = area("Passing sunlight", (-1.8,.58,1.78), (-.15,.20,1), 95, (1,.61,.31), .47)
    move(glint, 1, (-1.8,.58,1.78))
    move(glint, FRAMES, (1.28,.58,1.78))

    scene.world = bpy.data.worlds.new("Angkot dusk")
    scene.world.use_nodes = True
    background = next(node for node in scene.world.node_tree.nodes if node.type == "BACKGROUND")
    background.inputs[0].default_value = (.31,.40,.51,1)
    background.inputs[1].default_value = .35
    scene.render.engine = "BLENDER_EEVEE"
    scene.eevee.taa_render_samples = 12
    scene.render.resolution_x, scene.render.resolution_y = 1080, 1920
    scene.render.resolution_percentage = 100
    scene.render.fps = FPS
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = "//frames/angkot_"
    scene.frame_start, scene.frame_end = 1, FRAMES
    scene.frame_set(1)
    for screen in bpy.data.screens:
        for area_view in screen.areas:
            if area_view.type == "VIEW_3D" and area_view.spaces.active.region_3d:
                area_view.spaces.active.region_3d.view_perspective = "CAMERA"
    destination = ROOT / "assets" / "wrapped_angkot.blend"
    destination.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(destination))
    print(f"Saved {destination} with {len(scene.objects)} objects and {FRAMES} frames")


if __name__ == "__main__":
    build()
