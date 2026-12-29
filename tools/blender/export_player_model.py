import argparse
import json
import math
import struct
import subprocess
import sys
import tempfile
from contextlib import contextmanager, nullcontext
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Vector

PROJECT_ROOT = Path(__file__).resolve().parents[2]

OUTPUT_PATH = PROJECT_ROOT / "public" / "models" / "player.glb"

PLAYER_HEIGHT = 1.6

ROOT_NODE_NAME = "player"

HEAD_OBJECT_NAME = "head"

SHARED_OBJECT_NAMES = (HEAD_OBJECT_NAME, "ears")

BARE_BODY_NAME = "body"

HEIGHT_OBJECT_NAMES = (BARE_BODY_NAME, *SHARED_OBJECT_NAMES, "hair")

CHOICE_PREFIXES = ("hair_", "outfit_", "shoes_")

CHOICE_SEPARATOR = "__"

DANGLING_BONE_PREFIXES = ("dangle_", "hat_")

SUBDIVISION_PROPERTY = "export_subdivision"

STRAND_MATERIAL_ROUGHNESS = {"m_hair": 0.5, "m_hair_stubble": 0.9}

PLACEHOLDER_PIXELS = 4

HIPS_BONE_NAME = "mixamorig:Hips"

RUN_ACTION_NAME = "run"

HANG_ACTION_NAME = "hang"

POSED_ON_THE_RUN = ("ball_run",)

POSED_ON_THE_SPOT = ("aim_initial",)

STASH_TRACK_PREFIX = "[Action Stash]"

TOE_BONE_NAMES = ("mixamorig:LeftToe_End", "mixamorig:RightToe_End")

TURN_AROUND = math.pi

MIRROR_SEAM_WIDTH = 0.0001

SUBDIVISION_LEVELS = (0, 1, 2)

DEFAULT_SUBDIVISION = 1

DEFAULT_AO_SAMPLES = 128

DEFAULT_AO_DISTANCE_METERS = 0.15

AO_ATTRIBUTE = "AO"

EXPORT_SUFFIX = "__player_export"

UNLIT_BASE_COLOR = [0, 0, 0, 1]

NOT_METAL = 0

MATTE = 1

GLB_HEADER = "<4sII"

GLB_CHUNK_HEADER = "<I4s"

GLB_HEADER_SIZE = 12

GLB_CHUNK_HEADER_SIZE = 8

GLB_ALIGNMENT = 4

GLB_VERSION = 2


def export_player_model(
    output_path=OUTPUT_PATH,
    subdivision=DEFAULT_SUBDIVISION,
    ao_samples=DEFAULT_AO_SAMPLES,
    ao_distance=DEFAULT_AO_DISTANCE_METERS,
):
    if not bpy.app.background:
        raise RuntimeError(
            "Run the export headless, on a saved file: "
            "blender -b <file.blend> --python tools/blender/export_player_model.py"
        )
    if subdivision not in SUBDIVISION_LEVELS:
        raise ValueError(f"Subdivision must be one of {SUBDIVISION_LEVELS}, not {subdivision}")
    scene = bpy.context.scene
    if bpy.context.object and bpy.context.object.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")
    chosen = bpy.context.selected_objects
    armature = next((obj for obj in chosen if obj.type == "ARMATURE"), None)
    sources = (
        [child for child in armature.children if child.type == "MESH" and is_exported(child)]
        if armature
        else [obj for obj in chosen if obj.type == "MESH"]
    )
    show_only([*sources, armature] if armature else sources)
    if not any(obj.name == HEAD_OBJECT_NAME for obj in sources):
        raise RuntimeError(
            f'Select the Player Model with its "{HEAD_OBJECT_NAME}" mesh before exporting; '
            f"selected now: {sorted(obj.name for obj in chosen)}"
        )
    triangles_before = {obj.name: triangle_count(evaluated_mesh_of(obj)) for obj in sources}
    with only_copies_shown(scene) as created:
        with at_rest(armature):
            copies = [export_copy(source, scene, subdivision, created) for source in sources]
            if armature:
                for copy, source in zip(copies, sources):
                    attach_to_armature(copy, source, armature)
            select_only(copies)
            measured = [
                copy for copy, source in zip(copies, sources) if source.name in HEIGHT_OBJECT_NAMES
            ]
            low, high = bounds_of(measured)
            scale = PLAYER_HEIGHT / (high.z - low.z)
            bake_ambient_occlusion(scene, copies, ao_samples, ao_distance / scale)
            copies = [copy for copy in copies if name_of(copy) != BARE_BODY_NAME]
        if armature:
            armature.data.pose_position = "POSE"
            prepare_clips(armature, scene)
            select_only(copies + [armature])
        keep_strand_uvs(copies)
        triangles_after = {name_of(copy): triangle_count(copy.data) for copy in copies}
        with tempfile.TemporaryDirectory(prefix="player-model-") as work:
            exported = Path(work) / "exported.glb"
            fitted = Path(work) / "fitted.glb"
            export_selection(exported, armature is not None)
            document, binary = read_glb(exported)
            restore_names(document)
            leave_dangling_bones_still(document)
            stand_on_feet(document, scale, low.z)
            light_emission_only_materials(document)
            write_glb(fitted, document, binary)
            compress(fitted, Path(output_path))
        return report(copies, scale, low.z, document, output_path, triangles_before, triangles_after)


def choice_of(source):
    return next(
        (
            collection.name
            for collection in source.users_collection
            if collection.name.startswith(CHOICE_PREFIXES)
        ),
        None,
    )


def is_exported(source):
    return source.name in (BARE_BODY_NAME, *SHARED_OBJECT_NAMES) or choice_of(source) is not None


def exported_name(source):
    choice = choice_of(source)
    return f"{choice}{CHOICE_SEPARATOR}{source.name}" if choice else source.name


def show_only(sources):
    homes = {collection for source in sources for collection in source.users_collection}
    root = bpy.context.view_layer.layer_collection

    def show(layer):
        needed = [show(child) for child in layer.children]
        layer.exclude = not (layer.collection in homes or any(needed) or layer == root)
        if not layer.exclude:
            layer.hide_viewport = False
            layer.collection.hide_viewport = False
        return not layer.exclude

    show(root)
    for obj in bpy.context.view_layer.objects:
        shown = obj in sources
        obj.hide_viewport = not shown
        obj.hide_set(not shown)
    bpy.context.view_layer.update()


@contextmanager
def only_copies_shown(scene):
    hidden = {obj: obj.hide_render for obj in scene.objects}
    for obj in hidden:
        obj.hide_render = True
    created = []
    try:
        yield created
    finally:
        for obj in created:
            mesh = obj.data
            bpy.data.objects.remove(obj, do_unlink=True)
            if mesh.users == 0:
                bpy.data.meshes.remove(mesh)
        for obj, was_hidden in hidden.items():
            obj.hide_render = was_hidden


def at_rest(armature):
    return rest_pose_of(armature) if armature else nullcontext()


@contextmanager
def rest_pose_of(armature):
    shown = armature.data.pose_position
    armature.data.pose_position = "REST"
    bpy.context.view_layer.update()
    try:
        yield
    finally:
        armature.data.pose_position = shown
        bpy.context.view_layer.update()


def attach_to_armature(copy, source, armature):
    copy.parent = armature
    copy.matrix_parent_inverse = source.matrix_parent_inverse.copy()
    copy.matrix_basis = source.matrix_basis.copy()
    for group in source.vertex_groups:
        copy.vertex_groups.new(name=group.name)
    modifier = copy.modifiers.new("Armature", "ARMATURE")
    modifier.object = armature


def keyed_frames(action):
    return sorted(
        {
            round(key.co[0])
            for layer in action.layers
            for strip in layer.strips
            for bag in strip.channelbags
            for curve in bag.fcurves
            for key in curve.keyframe_points
        }
    )


def hips_curves(action):
    prefix = f'pose.bones["{HIPS_BONE_NAME}"].'
    return {
        (curve.data_path.removeprefix(prefix), curve.array_index): curve
        for layer in action.layers
        for strip in layer.strips
        for bag in strip.channelbags
        for curve in bag.fcurves
        if curve.data_path.startswith(prefix)
    }


def prepare_clips(armature, scene):
    animation = armature.animation_data
    run_poses, lowest_toe = hips_poses_of(armature, scene, bpy.data.actions[RUN_ACTION_NAME])
    run_spots = spots_of(run_poses)
    onto_the_spot = shift_onto_the_spot(armature, run_spots, lowest_toe)
    turn_around(armature, bpy.data.actions[RUN_ACTION_NAME], run_poses, run_spots, onto_the_spot)
    for name in POSED_ON_THE_RUN:
        action = bpy.data.actions[name]
        poses, _ = hips_poses_of(armature, scene, action)
        turn_around(armature, action, poses, run_spots, onto_the_spot)
    for name in POSED_ON_THE_SPOT:
        action = bpy.data.actions[name]
        poses, _ = hips_poses_of(armature, scene, action)
        origin = armature.matrix_world.translation
        turn_around(armature, action, poses, {frame: origin for frame in poses}, Vector())
    hang = bpy.data.actions[HANG_ACTION_NAME]
    hang_poses, _ = hips_poses_of(armature, scene, hang)
    turn_around(armature, hang, hang_poses, spots_of(hang_poses), Vector())
    animation.action = None
    scene.frame_set(scene.frame_start)
    for track in list(animation.nla_tracks):
        if track.name.startswith(STASH_TRACK_PREFIX):
            animation.nla_tracks.remove(track)
            continue
        track.mute = False
        for strip in track.strips:
            fit_strip_to_action(strip)


def fit_strip_to_action(strip):
    first, last = strip.action.frame_range
    strip.action_frame_start = first
    strip.action_frame_end = last
    strip.frame_end = strip.frame_start + (last - first) * strip.scale * strip.repeat


def hips_poses_of(armature, scene, action):
    animation = armature.animation_data
    animation.action = action
    animation.action_slot = action.slots[0]
    hips = armature.pose.bones[HIPS_BONE_NAME]
    toes = [armature.pose.bones[name] for name in TOE_BONE_NAMES]
    world = armature.matrix_world
    poses = {}
    lowest_toe = math.inf
    for frame in keyed_frames(action):
        scene.frame_set(frame)
        poses[frame] = world @ hips.matrix
        lowest_toe = min(lowest_toe, *((world @ toe.head).z for toe in toes))
    return poses, lowest_toe


def spots_of(poses):
    return {frame: pose.translation.copy() for frame, pose in poses.items()}


def shift_onto_the_spot(armature, spots, lowest_toe):
    world = armature.matrix_world
    rest_hips = world @ armature.pose.bones[HIPS_BONE_NAME].bone.matrix_local.translation
    rest_toe_height = min(
        (world @ armature.pose.bones[name].bone.head_local).z for name in TOE_BONE_NAMES
    )
    mean = sum(spots.values(), Vector()) / len(spots)
    return Vector((rest_hips.x - mean.x, rest_hips.y - mean.y, rest_toe_height - lowest_toe))


def turn_around(armature, action, poses, pivots, shift):
    hips = armature.pose.bones[HIPS_BONE_NAME]
    world = armature.matrix_world
    curves = hips_curves(action)
    previous = None
    for frame, pose in poses.items():
        pivot = pivots.get(frame, pose.translation)
        turned = (
            Matrix.Translation(pivot)
            @ Matrix.Rotation(TURN_AROUND, 4, "Z")
            @ Matrix.Translation(-pivot)
            @ pose
        )
        turned.translation = turned.translation + shift
        basis = hips.bone.matrix_local.inverted() @ world.inverted() @ turned
        location, rotation, _ = basis.decompose()
        if previous and rotation.dot(previous) < 0:
            rotation.negate()
        previous = rotation.copy()
        write_key(curves, "location", frame, location)
        write_key(curves, "rotation_quaternion", frame, rotation)
    for curve in curves.values():
        curve.update()


def write_key(curves, path, frame, values):
    for index, value in enumerate(values):
        for key in curves[(path, index)].keyframe_points:
            if round(key.co[0]) == frame:
                key.co[1] = value


def select_only(objects):
    for obj in bpy.context.view_layer.objects:
        obj.select_set(obj in objects)
    bpy.context.view_layer.objects.active = objects[0]


def evaluated_mesh_of(source):
    depsgraph = bpy.context.evaluated_depsgraph_get()
    evaluated = source.evaluated_get(depsgraph)
    return bpy.data.meshes.new_from_object(evaluated, preserve_all_data_layers=True, depsgraph=depsgraph)


def export_copy(source, scene, subdivision, created):
    mesh = evaluated_mesh_of(source)
    mesh.name = source.data.name + EXPORT_SUFFIX
    if is_mirrored_across_x(source):
        swap_sides_of_mirrored_weights(source, mesh)
    copy = bpy.data.objects.new(exported_name(source) + EXPORT_SUFFIX, mesh)
    created.append(copy)
    scene.collection.objects.link(copy)
    copy.matrix_world = source.matrix_world.copy()
    levels = min(subdivision, source.get(SUBDIVISION_PROPERTY, subdivision))
    if levels > 0:
        subdivide(copy, levels)
    for attribute in list(copy.data.color_attributes):
        copy.data.color_attributes.remove(attribute)
    copy.data.shade_smooth()
    return copy


def is_mirrored_across_x(source):
    return any(
        modifier.type == "MIRROR" and modifier.use_axis[0] and modifier.show_viewport
        for modifier in source.modifiers
    )


def other_side_of(name):
    if "Left" in name:
        return name.replace("Left", "Right")
    return name.replace("Right", "Left")


def swap_sides_of_mirrored_weights(source, mesh):
    partners = {}
    for group in source.vertex_groups:
        partner = source.vertex_groups.get(other_side_of(group.name))
        if partner:
            partners[group.index] = partner.index
    modelled_side = math.copysign(1, sum(vertex.co.x for vertex in source.data.vertices))
    geometry = bmesh.new()
    geometry.from_mesh(mesh)
    deform = geometry.verts.layers.deform.active
    if deform:
        for vertex in geometry.verts:
            if vertex.co.x * modelled_side < -MIRROR_SEAM_WIDTH:
                weights = vertex[deform].items()
                vertex[deform].clear()
                for index, weight in weights:
                    vertex[deform][partners.get(index, index)] = weight
    geometry.to_mesh(mesh)
    geometry.free()


def subdivide(copy, levels):
    modifier = copy.modifiers.new("Subdivision", "SUBSURF")
    modifier.levels = levels
    modifier.render_levels = levels
    depsgraph = bpy.context.evaluated_depsgraph_get()
    depsgraph.update()
    subdivided = bpy.data.meshes.new_from_object(
        copy.evaluated_get(depsgraph), preserve_all_data_layers=True, depsgraph=depsgraph
    )
    copy.modifiers.remove(modifier)
    unsubdivided = copy.data
    name = unsubdivided.name
    copy.data = subdivided
    bpy.data.meshes.remove(unsubdivided)
    subdivided.name = name


def bake_ambient_occlusion(scene, copies, samples, distance):
    scene.render.engine = "CYCLES"
    scene.cycles.samples = samples
    if scene.world is None:
        scene.world = bpy.data.worlds.new(AO_ATTRIBUTE)
    scene.world.light_settings.distance = distance
    scene.render.bake.target = "VERTEX_COLORS"
    groups = {}
    for copy in copies:
        attribute = copy.data.color_attributes.new(AO_ATTRIBUTE, "FLOAT_COLOR", "POINT")
        copy.data.color_attributes.active_color = attribute
        name = name_of(copy)
        choice = name.split(CHOICE_SEPARATOR)[0] if CHOICE_SEPARATOR in name else None
        groups.setdefault(choice, []).append(copy)
    shared = groups[None]
    for choice, members in groups.items():
        dressed = choice is not None and choice.startswith("outfit_")
        around = [copy for copy in shared if not (dressed and name_of(copy) == BARE_BODY_NAME)]
        for copy in copies:
            copy.hide_render = copy not in members and copy not in around
        select_only(members)
        bpy.ops.object.bake(type="AO", target="VERTEX_COLORS")


def export_selection(path, animated):
    bpy.ops.export_scene.gltf(
        filepath=str(path),
        export_format="GLB",
        use_selection=True,
        export_apply=not animated,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_vertex_color="NAME",
        export_vertex_color_name=AO_ATTRIBUTE,
        export_all_vertex_colors=False,
        export_animations=animated,
        export_animation_mode="NLA_TRACKS",
        export_frame_range=False,
        export_force_sampling=True,
        export_anim_slide_to_zero=True,
        export_def_bones=False,
        export_skins=True,
        export_cameras=False,
        export_lights=False,
        export_extras=False,
    )


def name_of(copy):
    return copy.name.removesuffix(EXPORT_SUFFIX)


def triangle_count(mesh):
    mesh.calc_loop_triangles()
    count = len(mesh.loop_triangles)
    if mesh.users == 0:
        bpy.data.meshes.remove(mesh)
    return count


def bounds_of(objects):
    points = []
    for obj in objects:
        points.extend(obj.matrix_world @ vertex.co for vertex in obj.data.vertices)
    low = Vector(tuple(min(point[axis] for point in points) for axis in range(3)))
    high = Vector(tuple(max(point[axis] for point in points) for axis in range(3)))
    return low, high


def restore_names(document):
    entries = [
        entry
        for kind in ("nodes", "meshes", "skins", "materials")
        for entry in document.get(kind, [])
    ]
    for entry in entries:
        if "name" in entry:
            entry["name"] = entry["name"].removesuffix(EXPORT_SUFFIX)


def keep_strand_uvs(copies):
    stand_ins = {
        name: textured_stand_in(name, roughness)
        for name, roughness in STRAND_MATERIAL_ROUGHNESS.items()
    }
    for copy in copies:
        for slot, material in enumerate(copy.data.materials):
            if material and material.name in stand_ins:
                copy.data.materials[slot] = stand_ins[material.name]


def textured_stand_in(name, roughness):
    material = bpy.data.materials.new(name + EXPORT_SUFFIX)
    material.use_nodes = True
    nodes = material.node_tree.nodes
    image = bpy.data.images.new(f"{name}_placeholder", PLACEHOLDER_PIXELS, PLACEHOLDER_PIXELS)
    image.generated_color = (1, 1, 1, 1)
    image.pack()
    picture = nodes.new("ShaderNodeTexImage")
    picture.image = image
    surface = next(node for node in nodes if node.type == "BSDF_PRINCIPLED")
    surface.inputs["Roughness"].default_value = roughness
    material.node_tree.links.new(picture.outputs["Color"], surface.inputs["Base Color"])
    return material


def leave_dangling_bones_still(document):
    nodes = document["nodes"]
    for animation in document.get("animations", []):
        channels = [
            channel
            for channel in animation["channels"]
            if not nodes[channel["target"]["node"]]["name"].startswith(DANGLING_BONE_PREFIXES)
        ]
        kept = sorted({channel["sampler"] for channel in channels})
        animation["samplers"] = [animation["samplers"][index] for index in kept]
        for channel in channels:
            channel["sampler"] = kept.index(channel["sampler"])
        animation["channels"] = channels


def stand_on_feet(document, scale, feet_height):
    scene = document["scenes"][document.get("scene", 0)]
    document["nodes"].append(
        {
            "name": ROOT_NODE_NAME,
            "children": scene["nodes"],
            "translation": [0, -feet_height * scale, 0],
            "scale": [scale, scale, scale],
        }
    )
    scene["nodes"] = [len(document["nodes"]) - 1]


def light_emission_only_materials(document):
    for material in document.get("materials", []):
        pbr = material.setdefault("pbrMetallicRoughness", {})
        emission = material.get("emissiveTexture")
        if not emission or "baseColorTexture" in pbr:
            continue
        if pbr.get("baseColorFactor") != UNLIT_BASE_COLOR:
            continue
        pbr["baseColorTexture"] = emission
        pbr.pop("baseColorFactor")
        pbr["metallicFactor"] = NOT_METAL
        pbr["roughnessFactor"] = MATTE
        material.pop("emissiveTexture")
        material.pop("emissiveFactor", None)


def read_glb(path):
    data = path.read_bytes()
    json_length, _ = struct.unpack_from(GLB_CHUNK_HEADER, data, GLB_HEADER_SIZE)
    json_start = GLB_HEADER_SIZE + GLB_CHUNK_HEADER_SIZE
    document = json.loads(data[json_start : json_start + json_length])
    return document, data[json_start + json_length :]


def write_glb(path, document, binary):
    text = json.dumps(document, separators=(",", ":")).encode()
    text += b" " * (-len(text) % GLB_ALIGNMENT)
    total = GLB_HEADER_SIZE + GLB_CHUNK_HEADER_SIZE + len(text) + len(binary)
    path.write_bytes(
        struct.pack(GLB_HEADER, b"glTF", GLB_VERSION, total)
        + struct.pack(GLB_CHUNK_HEADER, len(text), b"JSON")
        + text
        + binary
    )


def compress(source, target):
    subprocess.run(
        ["npm", "run", "models:compress", "--", str(source), str(target)],
        cwd=PROJECT_ROOT,
        check=True,
    )


def report(copies, scale, feet_height, document, output_path, triangles_before, triangles_after):
    def in_game(point):
        return [round(point.x * scale, 4), round((point.z - feet_height) * scale, 4), round(-point.y * scale, 4)]

    sizes = {}
    for copy in copies:
        low, high = bounds_of([copy])
        game_low, game_high = in_game(low), in_game(high)
        sizes[name_of(copy)] = {
            "min": [min(game_low[axis], game_high[axis]) for axis in range(3)],
            "max": [max(game_low[axis], game_high[axis]) for axis in range(3)],
        }
    low, high = bounds_of(copies)
    return {
        "output": str(output_path),
        "scale": round(scale, 6),
        "blender_height": round(high.z - low.z, 4),
        "height": round((high.z - low.z) * scale, 4),
        "width": round((high.x - low.x) * scale, 4),
        "depth": round((high.y - low.y) * scale, 4),
        "nodes": [node.get("name") for node in document["nodes"]],
        "animations": animations_of(document),
        "triangles_before": {**triangles_before, "total": sum(triangles_before.values())},
        "triangles_after": {**triangles_after, "total": sum(triangles_after.values())},
        "bounds": sizes,
    }


def animations_of(document):
    return {
        animation.get("name"): round(
            max(document["accessors"][sampler["input"]]["max"][0] for sampler in animation["samplers"]),
            4,
        )
        for animation in document.get("animations", [])
    }


def parsed_arguments():
    arguments = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser(prog="export_player_model.py")
    parser.add_argument("--subdiv", type=int, choices=SUBDIVISION_LEVELS, default=DEFAULT_SUBDIVISION)
    parser.add_argument("--ao-samples", type=int, default=DEFAULT_AO_SAMPLES)
    parser.add_argument("--ao-distance", type=float, default=DEFAULT_AO_DISTANCE_METERS)
    parser.add_argument("--output", type=Path, default=OUTPUT_PATH)
    return parser.parse_args(arguments)


if __name__ == "__main__":
    options = parsed_arguments()
    print(
        json.dumps(
            export_player_model(
                output_path=options.output,
                subdivision=options.subdiv,
                ao_samples=options.ao_samples,
                ao_distance=options.ao_distance,
            ),
            indent=2,
        )
    )
    sys.stdout.flush()
