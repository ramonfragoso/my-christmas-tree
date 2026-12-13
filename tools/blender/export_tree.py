import argparse
import bisect
import json
import math
import subprocess
import sys
import tempfile
from contextlib import nullcontext
from pathlib import Path

import bmesh
import bpy
import numpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

PROJECT_ROOT = Path(__file__).resolve().parents[2]

OUTPUT_PATH = PROJECT_ROOT / "public" / "models" / "tree.glb"

LEVEL_SOURCE_PREFIX = "level_source_"

LEVEL_SOURCE = LEVEL_SOURCE_PREFIX + "1"

SOURCE_SUFFIX = "_source"

SNOW_SOURCE = "tree_snow"

HOLDER_SOURCE = "star_holder"

LEVEL_NODE_NAME = "tree_level"

TOP_LEVEL_NODE_NAME = "tree_level_top"

SNOW_NODE_NAME = "tree_snow"

HOLDER_NODE_NAME = "star_holder"

COLLIDER_NODE_NAME = "tree_collider"

TUNING_PATH = PROJECT_ROOT / "public" / "tuning.json"

LEVEL_COUNT = 6

LEVEL_SQUASH = 0.854

DEFAULT_LEVEL_SPACING = 1.0

LEVEL_SHRINK = 0.867

LEVEL_RISE_DIVISOR = 2.4

NEIGHBOUR_TURNS = 6

DARKEST_OWN_OCCLUSION = 0.15

SHADE_BLUR_PIXELS = 3

GOLDEN_STEP = 0.618034

LEVEL_UV_NAME = "level_uv"

BAKE_UV_NAME = "bake_uv"

RING_ATTRIBUTE = "rim_ring"

PART_ATTRIBUTE = "part"

UNDERSIDE_PART = 1

NOT_ON_THE_HEM = -1

LEVEL_SUBDIVISION = 1

COLLIDER_SUBDIVISION = 0

SNOW_SUBDIVISION = 2

NORMAL_MAP_SIZE = (4096, 2048)

OCCLUSION_MAP_SIZE = (2048, 1024)

TOP_SHADE_MAP_SIZE = (1024, 1024)

SNOW_SHADE_ATTRIBUTE = "snow_shade"

DARKEST_SNOW_SHADE = 0.2

SNOW_SHADE_REACH = 0.3

SNOW_SHADE_RAYS = 32

SNOW_SHADE_SMOOTHING = 12

SNOW_SHADE_START = 0.002

SNOW_MAP_SIZE = (1024, 1024)

HOLDER_MAP_SIZE = (512, 512)

NORMAL_SAMPLES = 4

SURFACE_SAMPLES = 16

DEFAULT_OCCLUSION_SAMPLES = 16

DEFAULT_OCCLUSION_DISTANCE = 0.3

LEVEL_CAGE = 0.008

LEVEL_RAY = 0.08

PIECE_CAGE = 0.02

PIECE_RAY = 0.06

BAKE_MARGIN_PIXELS = 16

UV_ANGLE_LIMIT = math.radians(66)

UV_ISLAND_MARGIN = 0.02

OUTSIDE_V_END = 0.55

HEM_V_END = 0.7

WRINKLE_OUTSIDE_V_END = 0.8

WELD_ANGLES_PROPERTY = "weld_angles"

LOBE_WIDTHS_PROPERTY = "lobe_widths"

SURFACE_LENGTH_BINS = 64

SHORTEST_SURFACE_LENGTH = 0.01

FULL_TURN = 360.0

HALF_WAY_AROUND = 0.5

SEAM_SNAP_DEGREES = 0.05

TIP_RADIUS = 0.03

FOLIAGE_COLOR = (0.0, 0.941, 0.0122, 1.0)

FOLIAGE_ROUGHNESS = 0.065

HOLDER_COLOR = (1.0, 0.745, 0.339, 1.0)

METAL = 1.0

NOT_METAL = 0.0

MATTE = 1.0

FLAT_NORMAL = (0.5, 0.5, 1.0, 1.0)

FACING_INWARD_BELOW = 0.5

TIP_V_SPAN = 0.05

FROM_THE_DETAILED = True

ONTO_ITSELF = False

OCCLUSION_NODE_SAMPLES = 4

OCCLUSION_DISTANCE_PROPERTY = "tree_occlusion_distance"

OCCLUSION_GROUP_NAME = "glTF Material Output"

OCCLUSION_SOCKET_NAME = "Occlusion"


def export_tree(
    output_path=OUTPUT_PATH,
    occlusion_samples=DEFAULT_OCCLUSION_SAMPLES,
    occlusion_distance=DEFAULT_OCCLUSION_DISTANCE,
    maps_folder=None,
):
    if not bpy.app.background:
        raise RuntimeError(
            "Run the export headless, on a saved file: "
            "blender -b <file.blend> --python tools/blender/export_tree.py"
        )
    scene = bpy.context.scene
    level_source = required_mesh(LEVEL_SOURCE)
    snow_source = required_mesh(SNOW_SOURCE)
    holder_source = required_mesh(HOLDER_SOURCE)
    top_layer = highest_layer()
    evaluate_only(scene, level_source, snow_source, holder_source)
    draft = draft_with_level_uvs(level_source, scene)
    at_render_detail(draft)
    wrinkles = take_wrinkles(draft)
    detailed = evaluated_copy(draft, scene, LEVEL_NODE_NAME + "_detailed")
    without_wrinkles(draft)
    level = evaluated_copy(draft, scene, LEVEL_NODE_NAME)
    level_cage = collider_copy(draft, scene)
    bpy.data.objects.remove(draft)
    lift = stand_on_the_hem(level, detailed, level_cage)
    into_level = lift @ top_layer.matrix_world.inverted()
    snow_detailed, snow = snow_copies(snow_source, scene, into_level)
    collider = stack_collider(scene, level, level_cage, snow)
    holder_detailed, holder = holder_copies(holder_source, scene, into_level)
    above, below = neighbours_of(level, scene)
    with work_folder(maps_folder) as work:
        folder = Path(work)
        maps = {
            "normal": new_map(LEVEL_NODE_NAME + "_normal", NORMAL_MAP_SIZE, folder),
            "occlusion": new_map(LEVEL_NODE_NAME + "_occlusion", OCCLUSION_MAP_SIZE, folder),
            "top_occlusion": new_map(TOP_LEVEL_NODE_NAME + "_occlusion", TOP_SHADE_MAP_SIZE, folder),
            "top_shade": new_map(TOP_LEVEL_NODE_NAME + "_shade", TOP_SHADE_MAP_SIZE, folder, is_data=False),
            "snow_color": new_map(SNOW_NODE_NAME + "_color", SNOW_MAP_SIZE, folder, is_data=False),
            "snow_roughness": new_map(SNOW_NODE_NAME + "_roughness", SNOW_MAP_SIZE, folder),
            "snow_normal": new_map(SNOW_NODE_NAME + "_normal", SNOW_MAP_SIZE, folder),
            "snow_occlusion": new_map(SNOW_NODE_NAME + "_occlusion", SNOW_MAP_SIZE, folder),
            "holder_roughness": new_map(HOLDER_NODE_NAME + "_roughness", HOLDER_MAP_SIZE, folder),
            "holder_normal": new_map(HOLDER_NODE_NAME + "_normal", HOLDER_MAP_SIZE, folder),
            "holder_occlusion": new_map(HOLDER_NODE_NAME + "_occlusion", HOLDER_MAP_SIZE, folder),
        }
        prepare_bake(scene, occlusion_distance)
        level_targets = give_bake_material(LEVEL_NODE_NAME, [detailed, level], maps, ("normal", "occlusion"))
        show_only(scene, detailed, level)
        select_only(detailed, level)
        bake(scene, level_targets["normal"], "NORMAL", NORMAL_SAMPLES, FROM_THE_DETAILED, LEVEL_CAGE, LEVEL_RAY)
        flatten_bad_normals(maps["normal"])
        add_wrinkles(maps["normal"], wrinkles, level)
        alone = bake_turned_occlusion(scene, detailed, level_targets["occlusion"], [], [], occlusion_samples)
        near = bake_turned_occlusion(scene, detailed, level_targets["occlusion"], [above, below], [above, below], occlusion_samples)
        store_pixels(maps["occlusion"], shade_of_neighbours(near, alone))
        bake_snow_shade(scene, level, snow, [maps["top_shade"], maps["top_occlusion"]])
        snow_targets = give_bake_material(SNOW_NODE_NAME, [snow], maps, ("snow_color", "snow_roughness", "snow_normal", "snow_occlusion"))
        bake_surface(scene, snow_detailed, snow, snow_targets, "snow")
        bake_occlusion(scene, snow, snow_targets["snow_occlusion"], [level, holder], occlusion_samples)
        holder_targets = give_bake_material(HOLDER_NODE_NAME, [holder], maps, ("holder_roughness", "holder_normal", "holder_occlusion"))
        bake_surface(scene, holder_detailed, holder, holder_targets, "holder")
        bake_occlusion(scene, holder, holder_targets["holder_occlusion"], [level, snow], occlusion_samples)
        for image in maps.values():
            image.save()
        top_level = linked_at_origin(scene, TOP_LEVEL_NODE_NAME, level.data.copy())
        dress(level, "foliage", FOLIAGE_COLOR, FOLIAGE_ROUGHNESS, NOT_METAL, normal=maps["normal"], occlusion=maps["occlusion"])
        dress(
            top_level,
            "foliage_top",
            None,
            FOLIAGE_ROUGHNESS,
            NOT_METAL,
            normal=maps["normal"],
            occlusion=maps["top_occlusion"],
            color_map=maps["top_shade"],
        )
        dress(
            snow,
            "snow",
            None,
            None,
            NOT_METAL,
            normal=maps["snow_normal"],
            occlusion=maps["snow_occlusion"],
            color_map=maps["snow_color"],
            roughness_map=maps["snow_roughness"],
        )
        dress(
            holder,
            "star_holder",
            HOLDER_COLOR,
            None,
            METAL,
            normal=maps["holder_normal"],
            occlusion=maps["holder_occlusion"],
            roughness_map=maps["holder_roughness"],
        )
        exported_objects = [level, top_level, snow, holder]
        select_only(collider, *exported_objects)
        exported = folder / "exported.glb"
        export_selection(exported)
        compress(exported, Path(output_path))
    return report(exported_objects, detailed, collider, output_path)


def required_mesh(name):
    source = bpy.data.objects.get(name)
    if source is None or source.type != "MESH":
        raise RuntimeError(f'The file has no mesh object "{name}"')
    return source


def evaluate_only(scene, *needed):
    for obj in scene.objects:
        obj.hide_viewport = obj not in needed
    bpy.context.view_layer.update()


def highest_layer():
    layers = [obj for obj in bpy.data.objects if obj.name.startswith(LEVEL_SOURCE_PREFIX) and obj.type == "MESH"]
    return max(layers, key=lambda obj: obj.matrix_world.translation.z)


def work_folder(maps_folder):
    if maps_folder is None:
        return tempfile.TemporaryDirectory(prefix="tree-")
    Path(maps_folder).mkdir(parents=True, exist_ok=True)
    return nullcontext(maps_folder)


def collider_copy(draft, scene):
    for modifier in draft.modifiers:
        if modifier.type == "SUBSURF":
            modifier.levels = COLLIDER_SUBDIVISION
            modifier.render_levels = COLLIDER_SUBDIVISION
    mesh = evaluated_mesh_of(draft)
    stripped = stripped_copy(mesh)
    bpy.data.meshes.remove(mesh)
    return linked_at_origin(scene, COLLIDER_NODE_NAME + "_level", stripped)


def stack_collider(scene, level, level_cage, snow):
    height = max(vertex.co.z for vertex in level.data.vertices)
    placements = level_placements(height, game_level_spacing())
    pieces = []
    for index, placement in enumerate(placements):
        piece = linked_at_origin(scene, f"{COLLIDER_NODE_NAME}_{index}", level_cage.data.copy())
        piece.data.transform(placement)
        pieces.append(piece)
    snow_piece = linked_at_origin(scene, COLLIDER_NODE_NAME + "_snow", stripped_copy(snow.data))
    snow_piece.data.transform(placements[-1])
    mesh = outer_skin(union_of(scene, pieces[0], [*pieces[1:], snow_piece]))
    for piece in [*pieces, snow_piece]:
        bpy.data.objects.remove(piece)
    bpy.data.objects.remove(level_cage)
    return linked_at_origin(scene, COLLIDER_NODE_NAME, mesh)


def game_level_spacing():
    saved = json.loads(TUNING_PATH.read_text()) if TUNING_PATH.exists() else {}
    return float(saved.get("Tree.levelSpacing", DEFAULT_LEVEL_SPACING))


def level_placements(height, spacing):
    placements = []
    stacked = 0.0
    for index in range(LEVEL_COUNT):
        size = LEVEL_SHRINK**index
        placements.append(
            Matrix.Translation((0, 0, stacked))
            @ Matrix.Rotation(index * GOLDEN_STEP * 2 * math.pi, 4, "Z")
            @ Matrix.Diagonal((size, size, size * LEVEL_SQUASH, 1.0))
        )
        stacked += height * LEVEL_SQUASH * spacing / LEVEL_RISE_DIVISOR * size
    return placements


def stripped_copy(mesh):
    copy = mesh.copy()
    for layer in list(copy.uv_layers):
        copy.uv_layers.remove(layer)
    copy.materials.clear()
    return copy


def union_of(scene, base, others):
    group = bpy.data.collections.new(COLLIDER_NODE_NAME + "_parts")
    scene.collection.children.link(group)
    for other in others:
        for collection in list(other.users_collection):
            collection.objects.unlink(other)
        group.objects.link(other)
    joined = base.modifiers.new("Join the stack", "BOOLEAN")
    joined.operation = "UNION"
    joined.operand_type = "COLLECTION"
    joined.collection = group
    joined.solver = "EXACT"
    joined.use_self = True
    base.hide_viewport = False
    for other in others:
        other.hide_viewport = False
    mesh = evaluated_mesh_of(base)
    bpy.data.collections.remove(group)
    return mesh


def outer_skin(mesh):
    skin = bmesh.new()
    skin.from_mesh(mesh)
    shells = shells_of(skin)
    outermost = max(shells, key=lambda shell: reach_of(shell))
    bmesh.ops.delete(skin, geom=[face for shell in shells if shell is not outermost for face in shell], context="FACES")
    bmesh.ops.triangulate(skin, faces=skin.faces[:])
    skin.to_mesh(mesh)
    skin.free()
    mesh.update()
    return mesh


def shells_of(skin):
    unvisited = set(skin.faces)
    shells = []
    while unvisited:
        start = unvisited.pop()
        shell = [start]
        frontier = [start]
        while frontier:
            face = frontier.pop()
            for edge in face.edges:
                for neighbour in edge.link_faces:
                    if neighbour in unvisited:
                        unvisited.remove(neighbour)
                        shell.append(neighbour)
                        frontier.append(neighbour)
        shells.append(shell)
    return shells


def reach_of(shell):
    return max(vertex.co.length for face in shell for vertex in face.verts)


def stand_on_the_hem(level, detailed, collider):
    lowest = min(vertex.co.z for vertex in level.data.vertices)
    lift = Matrix.Translation((0, 0, -lowest))
    for copy in (level, detailed, collider):
        copy.data.transform(lift)
        copy.data.update()
    return lift


def snow_copies(source, scene, into_level):
    detailed_mesh = evaluated_mesh_of(source)
    draft = source.copy()
    draft.data = source.data.copy()
    scene.collection.objects.link(draft)
    for modifier in draft.modifiers:
        if modifier.type == "SUBSURF":
            modifier.levels = SNOW_SUBDIVISION
    mesh = evaluated_mesh_of(draft)
    bpy.data.objects.remove(draft)
    return placed_pair(source, scene, into_level, detailed_mesh, mesh, SNOW_NODE_NAME)


def holder_copies(source, scene, into_level):
    return placed_pair(source, scene, into_level, evaluated_mesh_of(source), evaluated_mesh_of(source), HOLDER_NODE_NAME)


def placed_pair(source, scene, into_level, detailed_mesh, mesh, name):
    source.name = name + SOURCE_SUFFIX
    for each in (detailed_mesh, mesh):
        each.transform(into_level @ source.matrix_world)
        each.shade_smooth()
        each.materials.clear()
    detailed_mesh.materials.append(source.active_material)
    detailed = linked_at_origin(scene, name + "_detailed", detailed_mesh)
    piece = linked_at_origin(scene, name, mesh)
    unwrap(piece)
    return detailed, piece


def unwrap(piece):
    mesh = piece.data
    for layer in list(mesh.uv_layers):
        mesh.uv_layers.remove(layer)
    layer = mesh.uv_layers.new(name=BAKE_UV_NAME)
    layer.active_render = True
    select_only(piece)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=UV_ANGLE_LIMIT, island_margin=UV_ISLAND_MARGIN)
    bpy.ops.object.mode_set(mode="OBJECT")


def neighbours_of(level, scene):
    height = max(vertex.co.z for vertex in level.data.vertices)
    rise = height / LEVEL_RISE_DIVISOR
    above = linked_at_origin(scene, LEVEL_NODE_NAME + "_above", level.data.copy())
    below = linked_at_origin(scene, LEVEL_NODE_NAME + "_below", level.data.copy())
    above["placed"] = (rise, LEVEL_SHRINK)
    below["placed"] = (-rise / LEVEL_SHRINK, 1 / LEVEL_SHRINK)
    for neighbour in (above, below):
        turn_neighbour(neighbour, 0.0)
    return above, below


def turn_neighbour(neighbour, turns):
    rise, size = neighbour["placed"]
    neighbour.matrix_world = (
        Matrix.Translation((0, 0, rise))
        @ Matrix.Rotation(turns * 2 * math.pi, 4, "Z")
        @ Matrix.Scale(size, 4)
    )


def new_map(name, size, folder, is_data=True):
    width, height = size
    image = bpy.data.images.new(name, width, height, alpha=False, is_data=is_data)
    image.filepath_raw = str(folder / f"{name}.png")
    image.file_format = "PNG"
    return image


def give_bake_material(name, objects, maps, wanted):
    material = bpy.data.materials.new(name + "_bake")
    material.use_nodes = True
    shade_with_occlusion(material.node_tree)
    targets = {}
    for key in wanted:
        node = material.node_tree.nodes.new("ShaderNodeTexImage")
        node.image = maps[key]
        targets[key] = node
    for obj in objects:
        obj.data.materials.clear()
        obj.data.materials.append(material)
    return targets


def shade_with_occlusion(tree):
    for node in list(tree.nodes):
        if node.type != "OUTPUT_MATERIAL":
            tree.nodes.remove(node)
    output = next(node for node in tree.nodes if node.type == "OUTPUT_MATERIAL")
    occlusion = tree.nodes.new("ShaderNodeAmbientOcclusion")
    occlusion.samples = OCCLUSION_NODE_SAMPLES
    occlusion.inputs["Distance"].default_value = bpy.context.scene[OCCLUSION_DISTANCE_PROPERTY]
    glow = tree.nodes.new("ShaderNodeEmission")
    tree.links.new(occlusion.outputs["AO"], glow.inputs["Color"])
    tree.links.new(glow.outputs["Emission"], output.inputs["Surface"])


def show_only(scene, *objects):
    for obj in scene.objects:
        obj.hide_render = obj not in objects


def select_only(*objects):
    for obj in bpy.context.view_layer.objects:
        obj.select_set(obj in objects)
    bpy.context.view_layer.objects.active = objects[-1]


def prepare_bake(scene, occlusion_distance):
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene[OCCLUSION_DISTANCE_PROPERTY] = occlusion_distance


def bake(scene, target, kind, samples, selected_to_active, cage, ray, pass_filter=None):
    scene.cycles.samples = samples
    tree = target.id_data
    for node in tree.nodes:
        node.select = node == target
    tree.nodes.active = target
    options = {"pass_filter": pass_filter} if pass_filter else {}
    bpy.ops.object.bake(
        type=kind,
        target="IMAGE_TEXTURES",
        use_selected_to_active=selected_to_active,
        cage_extrusion=cage,
        max_ray_distance=ray,
        margin=BAKE_MARGIN_PIXELS,
        normal_space="TANGENT",
        use_clear=True,
        **options,
    )


def bake_occlusion(scene, receiver, target, occluders, samples):
    show_only(scene, receiver, *occluders)
    select_only(receiver)
    bake(scene, target, "EMIT", samples, ONTO_ITSELF, PIECE_CAGE, PIECE_RAY)


def bake_turned_occlusion(scene, receiver, target, occluders, turned, samples, turn_one=None):
    turn_one = turn_one or turn_neighbour
    show_only(scene, receiver, *occluders)
    select_only(receiver)
    total = None
    for turn in range(NEIGHBOUR_TURNS if turned else 1):
        for index, neighbour in enumerate(turned):
            turn_one(neighbour, ((turn + 0.5) / NEIGHBOUR_TURNS + index * GOLDEN_STEP * turn) % 1.0)
        bake(scene, target, "EMIT", samples, ONTO_ITSELF, LEVEL_CAGE, LEVEL_RAY)
        pixels = pixels_of(target.image)
        total = pixels if total is None else total + pixels
    return total / (NEIGHBOUR_TURNS if turned else 1)


def shade_of_neighbours(near, alone):
    shade = numpy.clip(near / numpy.maximum(alone, DARKEST_OWN_OCCLUSION), 0.0, 1.0)
    shade[..., 3] = 1.0
    return blurred(shade, SHADE_BLUR_PIXELS)


def bake_snow_shade(scene, level, snow, images):
    mesh = level.data
    shade = mesh.color_attributes.new(SNOW_SHADE_ATTRIBUTE, "FLOAT_COLOR", "POINT")
    depsgraph = bpy.context.evaluated_depsgraph_get()
    depsgraph.update()
    near_snow = BVHTree.FromObject(snow, depsgraph)
    directions = hemisphere_directions(SNOW_SHADE_RAYS)
    covered = [share_covered(near_snow, vertex.co, vertex.normal, directions) for vertex in mesh.vertices]
    covered = smoothed_over_surface(mesh, covered, SNOW_SHADE_SMOOTHING)
    for vertex, share in zip(mesh.vertices, covered):
        light = DARKEST_SNOW_SHADE + (1.0 - DARKEST_SNOW_SHADE) * (1.0 - share)
        shade.data[vertex.index].color = (light, light, light, 1.0)
    kept = list(mesh.materials)
    material = bpy.data.materials.new(SNOW_SHADE_ATTRIBUTE)
    material.use_nodes = True
    tree = material.node_tree
    for node in list(tree.nodes):
        if node.type != "OUTPUT_MATERIAL":
            tree.nodes.remove(node)
    reader = tree.nodes.new("ShaderNodeAttribute")
    reader.attribute_name = SNOW_SHADE_ATTRIBUTE
    glow = tree.nodes.new("ShaderNodeEmission")
    tree.links.new(reader.outputs["Color"], glow.inputs["Color"])
    tree.links.new(glow.outputs["Emission"], next(node for node in tree.nodes if node.type == "OUTPUT_MATERIAL").inputs["Surface"])
    mesh.materials.clear()
    mesh.materials.append(material)
    show_only(scene, level)
    select_only(level)
    for image in images:
        target = tree.nodes.new("ShaderNodeTexImage")
        target.image = image
        bake(scene, target, "EMIT", 1, ONTO_ITSELF, LEVEL_CAGE, LEVEL_RAY)
    mesh.materials.clear()
    for kept_material in kept:
        mesh.materials.append(kept_material)
    mesh.color_attributes.remove(mesh.color_attributes[SNOW_SHADE_ATTRIBUTE])


def smoothed_over_surface(mesh, values, rounds):
    ends = numpy.empty(len(mesh.edges) * 2, dtype=numpy.int64)
    mesh.edges.foreach_get("vertices", ends)
    ends = ends.reshape(-1, 2)
    values = numpy.array(values)
    neighbours = numpy.bincount(ends.ravel(), minlength=len(values))
    for _ in range(rounds):
        totals = numpy.bincount(ends[:, 0], weights=values[ends[:, 1]], minlength=len(values))
        totals += numpy.bincount(ends[:, 1], weights=values[ends[:, 0]], minlength=len(values))
        values = (values + totals) / (1 + neighbours)
    return values.tolist()


def hemisphere_directions(count):
    directions = []
    for index in range(count):
        height = math.sqrt((index + 0.5) / count)
        around = index * math.pi * (3 - math.sqrt(5))
        spread = math.sqrt(1 - height * height)
        directions.append(Vector((spread * math.cos(around), spread * math.sin(around), height)))
    return directions


def share_covered(near_snow, point, normal, directions):
    if normal.length < 0.5:
        return 0.0
    turn = Vector((0, 0, 1)).rotation_difference(normal)
    start = point + normal * SNOW_SHADE_START
    hits = sum(1 for direction in directions if near_snow.ray_cast(start, turn @ direction, SNOW_SHADE_REACH)[0] is not None)
    return hits / len(directions)


def blurred(pixels, radius):
    for axis in (0, 1):
        total = numpy.zeros_like(pixels)
        for step in range(-radius, radius + 1):
            total += numpy.roll(pixels, step, axis=axis)
        pixels = total / (2 * radius + 1)
    return pixels


def bake_surface(scene, detailed, piece, targets, prefix):
    show_only(scene, detailed, piece)
    select_only(detailed, piece)
    if prefix + "_color" in targets:
        bake(scene, targets[prefix + "_color"], "DIFFUSE", SURFACE_SAMPLES, FROM_THE_DETAILED, PIECE_CAGE, PIECE_RAY, {"COLOR"})
    bake(scene, targets[prefix + "_roughness"], "ROUGHNESS", SURFACE_SAMPLES, FROM_THE_DETAILED, PIECE_CAGE, PIECE_RAY)
    bake(scene, targets[prefix + "_normal"], "NORMAL", NORMAL_SAMPLES, FROM_THE_DETAILED, PIECE_CAGE, PIECE_RAY)


def dress(obj, name, color, roughness, metallic, normal, occlusion, color_map=None, roughness_map=None):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    tree = material.node_tree
    surface = principled_surface_of(tree)
    surface.inputs["Metallic"].default_value = metallic
    if color is not None:
        surface.inputs["Base Color"].default_value = color
    surface.inputs["Roughness"].default_value = MATTE if roughness is None else roughness

    def image_node(image):
        node = tree.nodes.new("ShaderNodeTexImage")
        node.image = image
        return node

    if color_map is not None:
        tree.links.new(image_node(color_map).outputs["Color"], surface.inputs["Base Color"])
    if roughness_map is not None:
        tree.links.new(image_node(roughness_map).outputs["Color"], surface.inputs["Roughness"])
    bump = tree.nodes.new("ShaderNodeNormalMap")
    tree.links.new(image_node(normal).outputs["Color"], bump.inputs["Color"])
    tree.links.new(bump.outputs["Normal"], surface.inputs["Normal"])
    group = bpy.data.node_groups.get(OCCLUSION_GROUP_NAME)
    if group is None:
        group = bpy.data.node_groups.new(OCCLUSION_GROUP_NAME, "ShaderNodeTree")
        group.interface.new_socket(OCCLUSION_SOCKET_NAME, in_out="INPUT", socket_type="NodeSocketFloat")
    occlusion_output = tree.nodes.new("ShaderNodeGroup")
    occlusion_output.node_tree = group
    tree.links.new(image_node(occlusion).outputs["Color"], occlusion_output.inputs[OCCLUSION_SOCKET_NAME])
    obj.data.materials.clear()
    obj.data.materials.append(material)


def draft_with_level_uvs(source, scene):
    draft = source.copy()
    draft.data = source.data.copy()
    scene.collection.objects.link(draft)
    lay_out_uvs(draft)
    return draft


def at_render_detail(draft):
    for modifier in draft.modifiers:
        if modifier.type == "SUBSURF":
            modifier.levels = modifier.render_levels


def take_wrinkles(draft):
    found = next((modifier for modifier in draft.modifiers if modifier.type == "DISPLACE" and modifier.texture is not None), None)
    if found is None:
        raise RuntimeError("The Level has no Wrinkles modifier (a Displace with a texture)")
    wrinkles = {
        "image": pixels_of(found.texture.image)[..., 0].copy(),
        "strength": found.strength,
        "middle": found.mid_level,
        "welds": list(draft.data[WELD_ANGLES_PROPERTY]),
        "widths": list(draft.data[LOBE_WIDTHS_PROPERTY]),
    }
    draft.modifiers.remove(found)
    return wrinkles


def add_wrinkles(normal_map, wrinkles, level):
    pixels = pixels_of(normal_map)
    height, width = pixels.shape[:2]
    v = (numpy.arange(height) + 0.5) / height
    u = (numpy.arange(width) + 0.5) / width
    wrinkle_u = wrinkle_u_of(u, wrinkles["welds"], wrinkles["widths"])
    wrinkle_v, on_outside = wrinkle_v_of(v)
    relief = (sampled(wrinkles["image"], wrinkle_u[None, :], wrinkle_v[:, None]) - wrinkles["middle"]) * wrinkles["strength"]
    relief *= on_outside[:, None]
    around_length, down_length = surface_lengths_of(level, v)
    slope_u = numpy.gradient(relief, axis=1) * width / around_length[:, None]
    slope_v = numpy.gradient(relief, axis=0) * height / down_length[:, None]
    baked = pixels[..., :3] * 2.0 - 1.0
    combined = numpy.stack((baked[..., 0] - slope_u, baked[..., 1] - slope_v, baked[..., 2]), axis=-1)
    combined /= numpy.linalg.norm(combined, axis=-1, keepdims=True)
    pixels[..., :3] = combined * 0.5 + 0.5
    store_pixels(normal_map, pixels)


def wrinkle_u_of(u, welds, widths):
    angle = (u * FULL_TURN) % FULL_TURN
    lobe = numpy.clip(numpy.searchsorted(numpy.array(welds), angle, side="right") - 1, 0, len(welds) - 1)
    fraction = numpy.clip((angle - numpy.array(welds)[lobe]) / numpy.array(widths)[lobe], 0.0, 1.0)
    return (lobe + fraction) / len(welds)


def wrinkle_v_of(v):
    outside = v <= OUTSIDE_V_END
    on_hem = (v > OUTSIDE_V_END) & (v <= HEM_V_END)
    wrinkle_v = numpy.where(
        outside,
        v * WRINKLE_OUTSIDE_V_END / OUTSIDE_V_END,
        WRINKLE_OUTSIDE_V_END + (v - OUTSIDE_V_END) * (1.0 - WRINKLE_OUTSIDE_V_END) / (HEM_V_END - OUTSIDE_V_END),
    )
    return numpy.clip(wrinkle_v, 0.0, 1.0), (outside | on_hem).astype(numpy.float32)


def sampled(image, u, v):
    rows, columns = image.shape
    x = (u % 1.0) * columns - 0.5
    y = numpy.clip(v * rows - 0.5, 0, rows - 1)
    x0 = numpy.floor(x).astype(int)
    y0 = numpy.floor(y).astype(int)
    fx = x - x0
    fy = y - y0
    x1 = (x0 + 1) % columns
    x0 %= columns
    y1 = numpy.minimum(y0 + 1, rows - 1)
    top = image[y0, x0] * (1 - fx) + image[y0, x1] * fx
    bottom = image[y1, x0] * (1 - fx) + image[y1, x1] * fx
    return top * (1 - fy) + bottom * fy


def surface_lengths_of(level, v):
    mesh = level.data
    layer = mesh.uv_layers[LEVEL_UV_NAME].data
    bins = numpy.linspace(0.0, 1.0, SURFACE_LENGTH_BINS + 1)
    around = numpy.zeros(SURFACE_LENGTH_BINS)
    down = numpy.zeros(SURFACE_LENGTH_BINS)
    counts = numpy.zeros(SURFACE_LENGTH_BINS)
    for polygon in mesh.polygons:
        loops = list(polygon.loop_indices)[:3]
        points = [mesh.vertices[mesh.loops[loop].vertex_index].co for loop in loops]
        uvs = [layer[loop].uv for loop in loops]
        first = numpy.array([points[1] - points[0], points[2] - points[0]]).T
        spans = numpy.array([[uvs[1][0] - uvs[0][0], uvs[2][0] - uvs[0][0]], [uvs[1][1] - uvs[0][1], uvs[2][1] - uvs[0][1]]])
        if abs(numpy.linalg.det(spans)) < 1e-12:
            continue
        along = first @ numpy.linalg.inv(spans)
        index = min(SURFACE_LENGTH_BINS - 1, int(sum(uv[1] for uv in uvs) / 3 * SURFACE_LENGTH_BINS))
        around[index] += numpy.linalg.norm(along[:, 0])
        down[index] += numpy.linalg.norm(along[:, 1])
        counts[index] += 1
    filled = counts > 0
    centres = (bins[:-1] + bins[1:]) / 2
    around_length = numpy.interp(v, centres[filled], around[filled] / counts[filled])
    down_length = numpy.interp(v, centres[filled], down[filled] / counts[filled])
    return numpy.maximum(around_length, SHORTEST_SURFACE_LENGTH), numpy.maximum(down_length, SHORTEST_SURFACE_LENGTH)


def without_wrinkles(draft):
    for modifier in list(draft.modifiers):
        if modifier.type == "DISPLACE" and modifier.texture is not None:
            draft.modifiers.remove(modifier)
        elif modifier.type == "SUBSURF":
            modifier.levels = LEVEL_SUBDIVISION
            modifier.render_levels = LEVEL_SUBDIVISION


def evaluated_copy(draft, scene, name):
    mesh = evaluated_mesh_of(draft)
    for layer in [layer for layer in mesh.uv_layers if layer.name != LEVEL_UV_NAME]:
        mesh.uv_layers.remove(layer)
    mesh.uv_layers.active = mesh.uv_layers[LEVEL_UV_NAME]
    mesh.uv_layers[LEVEL_UV_NAME].active_render = True
    mesh.shade_smooth()
    return linked_at_origin(scene, name, mesh)


def linked_at_origin(scene, name, mesh):
    mesh.name = name
    copy = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(copy)
    copy.hide_viewport = False
    copy.matrix_world = Matrix.Identity(4)
    return copy


def evaluated_mesh_of(source):
    depsgraph = bpy.context.evaluated_depsgraph_get()
    depsgraph.update()
    return bpy.data.meshes.new_from_object(source.evaluated_get(depsgraph), depsgraph=depsgraph)


def shaped_positions_of(draft):
    shown = [(modifier, modifier.show_viewport) for modifier in draft.modifiers]
    for modifier, _ in shown:
        modifier.show_viewport = False
    mesh = evaluated_mesh_of(draft)
    positions = [vertex.co.copy() for vertex in mesh.vertices]
    bpy.data.meshes.remove(mesh)
    for modifier, was_shown in shown:
        modifier.show_viewport = was_shown
    return positions


def lay_out_uvs(draft):
    mesh = draft.data
    for name in (RING_ATTRIBUTE, PART_ATTRIBUTE):
        if name not in mesh.attributes:
            raise RuntimeError(f'"{draft.name}" lost its "{name}" attribute; build the Level again')
    rings = [item.value for item in mesh.attributes[RING_ATTRIBUTE].data]
    parts = [item.value for item in mesh.attributes[PART_ATTRIBUTE].data]
    positions = shaped_positions_of(draft)
    tip = Vector((0, 0, max(position.z for position in positions)))
    angles = [angle_around(position) for position in positions]
    reaches = [(position - tip).length for position in positions]
    radii = [math.hypot(position.x, position.y) for position in positions]
    last_ring = max(rings)
    undersides = {
        mesh.loops[loop].vertex_index
        for polygon in mesh.polygons
        if parts[polygon.index] == UNDERSIDE_PART
        for loop in polygon.loop_indices
        if rings[mesh.loops[loop].vertex_index] == NOT_ON_THE_HEM
    }
    outside_reach = reach_around(angles, reaches, rings, 0)
    underside_reach = reach_around(angles, reaches, rings, last_ring)
    underside_start = min(reaches[index] for index in undersides)

    def v_of(index, underside):
        if rings[index] != NOT_ON_THE_HEM:
            return OUTSIDE_V_END + (HEM_V_END - OUTSIDE_V_END) * rings[index] / last_ring
        if underside:
            span = underside_reach(angles[index]) - underside_start
            along = min(1.0, max(0.0, (reaches[index] - underside_start) / span))
            return 1.0 - (1.0 - HEM_V_END) * along
        return OUTSIDE_V_END * min(1.0, reaches[index] / outside_reach(angles[index]))

    layer = mesh.uv_layers.new(name=LEVEL_UV_NAME, do_init=False)
    for polygon in mesh.polygons:
        underside = parts[polygon.index] == UNDERSIDE_PART
        corners = [(loop, mesh.loops[loop].vertex_index) for loop in polygon.loop_indices]
        around = [angles[index] / FULL_TURN for _, index in corners if radii[index] > TIP_RADIUS]
        if around and max(around) - min(around) > HALF_WAY_AROUND:
            around = [u + 1.0 if u < HALF_WAY_AROUND else u for u in around]
        middle = sum(around) / len(around) if around else HALF_WAY_AROUND
        crosses_seam = bool(around) and max(around) > 1.0
        for loop, index in corners:
            u = angles[index] / FULL_TURN
            if radii[index] <= TIP_RADIUS:
                u = middle
            elif crosses_seam and u < HALF_WAY_AROUND:
                u += 1.0
            layer.data[loop].uv = (min(1.0, max(0.0, u)), v_of(index, underside))


def angle_around(position):
    angle = math.degrees(math.atan2(position.y, position.x)) % FULL_TURN
    return 0.0 if angle > FULL_TURN - SEAM_SNAP_DEGREES else angle


def reach_around(angles, reaches, rings, ring):
    samples = sorted((angles[index], reaches[index]) for index in range(len(rings)) if rings[index] == ring)
    first_angle, first_reach = samples[0]
    last_angle, last_reach = samples[-1]
    samples = [(last_angle - FULL_TURN, last_reach), *samples, (first_angle + FULL_TURN, first_reach)]
    sample_angles = [angle for angle, _ in samples]

    def reach_at(angle):
        after = min(len(samples) - 1, max(1, bisect.bisect_left(sample_angles, angle)))
        (low_angle, low_reach), (high_angle, high_reach) = samples[after - 1], samples[after]
        if high_angle == low_angle:
            return low_reach
        return low_reach + (high_reach - low_reach) * (angle - low_angle) / (high_angle - low_angle)

    return reach_at


def pixels_of(image):
    width, height = image.size
    pixels = numpy.empty(width * height * 4, dtype=numpy.float32)
    image.pixels.foreach_get(pixels)
    return pixels.reshape(height, width, 4)


def store_pixels(image, pixels):
    image.pixels.foreach_set(pixels.ravel())
    image.update()


def tip_rows_of(image):
    return max(1, round(image.size[1] * TIP_V_SPAN))


def principled_surface_of(tree):
    surface = next((node for node in tree.nodes if node.type == "BSDF_PRINCIPLED"), None)
    if surface is not None:
        return surface
    surface = tree.nodes.new("ShaderNodeBsdfPrincipled")
    output = next((node for node in tree.nodes if node.type == "OUTPUT_MATERIAL"), None)
    if output is None:
        output = tree.nodes.new("ShaderNodeOutputMaterial")
    tree.links.new(surface.outputs["BSDF"], output.inputs["Surface"])
    return surface


def export_selection(path, **options):
    bpy.ops.export_scene.gltf(
        filepath=str(path),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_tangents=True,
        export_materials="EXPORT",
        export_animations=False,
        export_skins=False,
        export_morph=False,
        export_cameras=False,
        export_lights=False,
        export_extras=False,
        **options,
    )


def compress(source, target, *options):
    subprocess.run(
        ["npm", "run", "models:compress", "--", *options, str(source), str(target)],
        cwd=PROJECT_ROOT,
        check=True,
    )


def triangle_count(mesh):
    return sum(len(polygon.vertices) - 2 for polygon in mesh.polygons)


def flatten_bad_normals(image):
    pixels = pixels_of(image)
    tip_rows = tip_rows_of(image)
    bad = pixels[..., 2] < FACING_INWARD_BELOW
    bad[:tip_rows] = True
    bad[-tip_rows:] = True
    pixels[bad] = FLAT_NORMAL
    store_pixels(image, pixels)


def report(exported_objects, detailed, collider, output_path):
    return {
        "output": str(output_path),
        "bytes": Path(output_path).stat().st_size,
        "triangles": {obj.name: triangle_count(obj.data) for obj in [*exported_objects, collider]},
        "levelBakedFromTriangles": triangle_count(detailed.data),
        "levelHeight": round(max(vertex.co.z for vertex in exported_objects[0].data.vertices), 4),
        "topOfHolder": round(max(vertex.co.z for vertex in exported_objects[-1].data.vertices), 4),
    }


def parsed_arguments():
    arguments = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser(prog="export_tree.py")
    parser.add_argument("--ao-samples", type=int, default=DEFAULT_OCCLUSION_SAMPLES)
    parser.add_argument("--ao-distance", type=float, default=DEFAULT_OCCLUSION_DISTANCE)
    parser.add_argument("--output", type=Path, default=OUTPUT_PATH)
    parser.add_argument("--maps-folder", type=Path, default=None)
    return parser.parse_args(arguments)


if __name__ == "__main__":
    options = parsed_arguments()
    print(
        json.dumps(
            export_tree(
                output_path=options.output,
                occlusion_samples=options.ao_samples,
                occlusion_distance=options.ao_distance,
                maps_folder=options.maps_folder,
            ),
            indent=2,
        )
    )
    sys.stdout.flush()
