import argparse
import json
import math
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector

PROJECT_ROOT = Path(__file__).resolve().parents[2]

sys.path.insert(0, str(Path(__file__).resolve().parent))

import export_environment as environment
import export_tree as tree
import export_trunk as trunk
import plunger_machine as machine

OUTPUT_PATH = PROJECT_ROOT / "public" / "models" / "props.glb"

SOURCE_SUFFIX = "__source"

PLANK_METERS = 3.0

PLATFORM_METERS = 2.5

CARTOON = "cartoon_wood"

BOLTED = "bolted_metal"

GRILLE = "vent_grille"

CANDY = "candy_cane"

FOIL = "green_foil"

DOOR_WOOD = "door_wood"

GOLD = "gold"

WARDROBE_PAINT = "wardrobe_paint"

FLAT_LOOKS = {
    WARDROBE_PAINT: ((0.42, 0.035, 0.04, 1.0), 0.55),
}

BAKED = "baked"

UNIFORM = None

TILE_MAPS = {
    CARTOON: {"base_color": "etc1s@512", "roughness": "etc1s@512", "normal": "uastc@512"},
    BOLTED: {"base_color": "etc1s@256", "orm": "etc1s@256", "normal": "uastc@256"},
    GRILLE: {"base_color": "uastc@512", "orm": "uastc@512", "normal": "uastc@512"},
    CANDY: {"base_color": "uastc@512"},
    FOIL: {"base_color": "uastc@512", "orm": UNIFORM, "normal": "uastc@512"},
}

DIAMOND_MAPS = {"base_color": "etc1s@256", "orm": "etc1s@256", "normal": "uastc@256"}

BAKED_MAPS = {
    "metal_crate_panels": DIAMOND_MAPS,
    "platform_rails": DIAMOND_MAPS,
    "corner_platform_rails": DIAMOND_MAPS,
    "gift_box_blue": {"normal": "uastc@512"},
    "gift_box_red": {"normal": "uastc@512"},
    "plunger_cup": {"base_color": "etc1s@128"},
}

BALL_MAPS = {"base_color": "uastc@256", "orm": "uastc@256", "normal": "uastc@256"}

MACHINE_MAPS = {"plunger_machine_blade_normal": "uastc@256"}

BALL_KINDS = {"red": "orb", "green": "orb.001", "tiles": "orb.002", "gold": "orb.003", "snowflake": "orb.004"}

PLATFORM_RAIL_1 = ("platform_stick", "platform_stick.001", "platform_stick.002", "platform_stick.003", "platform_handle")

PLATFORM_RAIL_2 = (
    "platform_stick.004",
    "platform_stick.005",
    "platform_stick.006",
    "platform_stick.007",
    "platform_handle.001",
)

CORNER_RAIL_1 = (
    "platform_corner_stick.000",
    "platform_corner_stick.001",
    "platform_corner_stick.002",
    "platform_corner_handle",
)

CORNER_RAIL_2 = (
    "platform_corner_stick.003",
    "platform_corner_stick.004",
    "platform_corner_stick.005",
    "platform_corner_handle.001",
)

GIFT_GROUPS = {
    "blue": ("gift_box", "gift_lace", "gift_lace_knot", "gift_lace_knot.001"),
    "red": ("gift_box.001", "gift_lace.001", "gift_lace_knot.002", "gift_lace_knot.003"),
    "green": ("gift_box.002", "gift_lace.002", "gift_lace_knot.004", "gift_lace_knot.005"),
}

GIFT_LOOKS = {"blue": BAKED, "red": BAKED, "green": FOIL}

PROPS = {
    "wood_crate": {
        "parts": {"wood_crate_panels": (("wood_crate",), DOOR_WOOD), "wood_crate_frame": (("wood_crate_frame",), CARTOON)},
    },
    "metal_crate": {
        "parts": {"metal_crate_panels": (("metal_crate",), BAKED), "metal_crate_frame": (("metal_crate_frame",), BOLTED)},
    },
    "plank_1": {"parts": {"plank_1": (("plank",), CARTOON)}, "length": (PLANK_METERS, "plank")},
    "plank_2": {"parts": {"plank_2": (("plank.001",), CARTOON)}, "length": (PLANK_METERS, "plank")},
    "plank_3": {"parts": {"plank_3": (("plank.002",), CARTOON)}, "length": (PLANK_METERS, "plank")},
    "platform": {
        "parts": {
            "platform_frame": (("platform_floor",), BOLTED),
            "platform_grille": (("platform_base",), GRILLE),
            "platform_rails": (PLATFORM_RAIL_1 + PLATFORM_RAIL_2, BAKED),
        },
        "length": (PLATFORM_METERS, "platform_floor"),
        "colliders": {"floor": ("platform_floor",), "rail_1": PLATFORM_RAIL_1, "rail_2": PLATFORM_RAIL_2},
    },
    "corner_platform": {
        "parts": {
            "corner_platform_frame": (("platform_corner_floor",), BOLTED),
            "corner_platform_grille": (("platform_corner_base",), GRILLE),
            "corner_platform_rails": (CORNER_RAIL_1 + CORNER_RAIL_2, BAKED),
        },
        "length": (PLATFORM_METERS, "platform_floor"),
        "colliders": {"floor": ("platform_corner_floor",), "rail_1": CORNER_RAIL_1, "rail_2": CORNER_RAIL_2},
    },
    "candy_cane": {"parts": {"candy_cane": (("candystick",), CANDY)}},
    "wardrobe": {
        "parts": {
            "wardrobe_frame": (("wardrobe_frame",), CARTOON),
            "wardrobe_doors": (("wardrobe_doors",), WARDROBE_PAINT),
            "wardrobe_gold": (("wardrobe_gold",), GOLD),
        },
    },
}

GREEN_FOIL_BOX = GIFT_GROUPS["green"][0]

FLOOR_COLLIDER = "floor"

TARGET_SOURCE = "target"

TARGET_PARTS = {"target_red": "target_red", "target_white": "target_white"}

TARGET_LEGS = (("plank.003", "plank", "plank_1"), ("plank.004", "plank.001", "plank_2"), ("plank.005", "plank.002", "plank_3"))

TARGET_PLANK_MEASURE = "plank"

TARGET_TURN = math.pi

LARGEST_FIT_ERROR = 1e-3

DISC_FACE_CORNERS = 32

CARTOON_TILE = (4.0, 20.0)

CARTOON_UV_LENGTH = 0.6

HANDLE_SOURCE = "plunger_stick"

CUP_SOURCE = "plunger_base"

STRIPES_NODE = "Stripes"

TWIST_NODE = "Twist"

TILE_BAKE_SIZE = (1024, 1024)

SMALL_BAKE_SIZES = {"etc1s@128": (256, 256), "etc1s@256": (512, 512), "uastc@256": (512, 512), "uastc@512": (1024, 1024)}

BALL_BAKE_SIZE = (512, 256)

BALL_SEGMENTS = (128, 64)

BALL_TILE_SPAN = math.pi

BALL_BOX_BLEND = 0.3

BAKE_MARGIN_PIXELS = 16

BAKE_UV_NAME = "bake_uv"

KEPT_UV_NAME = "UVMap"

UV_ANGLE_LIMIT = math.radians(66)

UV_ISLAND_MARGIN = 0.02

GOLD_COLOR = (1.0, 0.745, 0.339, 1.0)

DOOR_WOOD_STAND_IN = (0.4, 0.22, 0.1, 1.0)

PLACEHOLDER_PIXELS = 4

GOLD_ROUGHNESS = 0.3

PAINTED_FOILS = ("gift_box_blue", "gift_box_red", FOIL)

FOIL_METALNESS_SHARE = 0.35

FOIL_ROUGHNESS_FLOOR = 0.3

CUP_ROUGHNESS = 0.45

EMITTED_SOCKETS = {"base_color": "Base Color", "roughness": "Roughness", "metallic": "Metallic", "alpha": "Alpha"}

CARRIER_TRIANGLE = ((0, 0, 0), (0.01, 0, 0), (0, 0.01, 0))


def export_props(output_path=OUTPUT_PATH, maps_folder=None):
    if not bpy.app.background:
        raise RuntimeError(
            "Run the export headless, on a saved file: blender -b <file.blend> --python tools/blender/export_props.py"
        )
    scene = bpy.context.scene
    environment.leave_edit_mode(scene)
    sources = gathered_sources()
    player_scale = trunk.player_scale_of(scene)
    tree.evaluate_only(scene, *sources.values())
    for source in sources.values():
        source.hide_set(False)
        source.name = source.name + SOURCE_SUFFIX
    with tree.work_folder(maps_folder) as work:
        folder = Path(work)
        tree.prepare_bake(scene, 0.0)
        looks = shared_looks(scene, sources, folder)
        exported, report = [], {}
        for prop, spec in PROPS.items():
            pieces, colliders, bounds = prop_pieces(scene, sources, prop, spec, looks, player_scale, folder)
            exported += pieces + colliders
            report[prop] = bounds
        gift_pieces, gift_colliders, report["gift_box"] = gift_box_pieces(scene, sources, looks, player_scale, folder)
        exported += gift_pieces + gift_colliders
        target_pieces, report["target"] = target_parts(scene, sources, player_scale)
        exported += target_pieces
        plunger_pieces, report["plunger"] = plunger_parts(scene, sources, looks, player_scale, folder)
        exported += plunger_pieces
        machine_pieces, report["plunger_machine"] = machine.machine_parts(
            sys.modules[__name__], scene, sources, looks, player_scale, folder
        )
        exported += machine_pieces
        exported += [ball_carrier(scene, sources[source], kind, folder) for kind, source in BALL_KINDS.items()]
        tree.select_only(*exported)
        glb = folder / "exported.glb"
        tree.export_selection(glb)
        tree.compress(glb, Path(output_path), *texture_options(glb))
    return {"output": str(output_path), "bytes": Path(output_path).stat().st_size, "props": report}


def gathered_sources():
    names = {HANDLE_SOURCE, CUP_SOURCE, TARGET_SOURCE, *BALL_KINDS.values(), *machine.SOURCES}
    names.update(leg for leg, _, _ in TARGET_LEGS)
    for spec in PROPS.values():
        for source_names, _ in spec["parts"].values():
            names.update(source_names)
    for group in GIFT_GROUPS.values():
        names.update(group)
    found = {}
    for name in sorted(names):
        source = bpy.data.objects.get(name)
        if source is None or source.type not in ("MESH", "CURVE"):
            raise RuntimeError(f'The file has no mesh or curve object "{name}"')
        found[name] = source
    return found


def world_mesh(sources, names, keep_uvs=True):
    shape = bmesh.new()
    for name in names:
        source = sources[name]
        mesh = tree.evaluated_mesh_of(source)
        mesh.transform(source.matrix_world)
        if not keep_uvs:
            environment.remove_uvs(mesh)
        shape.from_mesh(mesh)
        bpy.data.meshes.remove(mesh)
    joined = bpy.data.meshes.new(names[0])
    shape.to_mesh(joined)
    shape.free()
    return joined


def bounds_of(meshes):
    points = [vertex.co for mesh in meshes for vertex in mesh.vertices]
    return (
        Vector(min(point[axis] for point in points) for axis in range(3)),
        Vector(max(point[axis] for point in points) for axis in range(3)),
    )


def shared_looks(scene, sources, folder):
    looks = {}
    cartoon_source = sources["wood_crate_frame"].active_material
    looks[CARTOON] = dressed(CARTOON, cartoon_tile(scene, cartoon_source, folder), cartoon_source)
    bolted_source = sources["metal_crate_frame"].active_material
    bolted_mesh = world_mesh(sources, ("metal_crate_frame",))
    environment.repeat_uvs(bolted_mesh, environment.repeat_mapping_of(bolted_source))
    looks[BOLTED] = dressed(BOLTED, image_tile(scene, bolted_source, environment.tile_length(bolted_mesh), BOLTED, folder), bolted_source)
    bpy.data.meshes.remove(bolted_mesh)
    grille_source = sources["platform_base"].active_material
    grille_mesh = world_mesh(sources, ("platform_base",))
    environment.repeat_uvs(grille_mesh, environment.repeat_mapping_of(grille_source))
    grille_maps = image_tile(scene, grille_source, environment.tile_length(grille_mesh), GRILLE, folder)
    looks[GRILLE] = dressed(GRILLE, grille_maps, grille_source, see_through=True)
    bpy.data.meshes.remove(grille_mesh)
    candy_source = sources["candystick"].active_material
    looks[CANDY] = dressed(CANDY, candy_tile(scene, candy_source, folder), candy_source)
    foil_source = sources[GREEN_FOIL_BOX].active_material
    foil_mesh = world_mesh(sources, (GREEN_FOIL_BOX,))
    environment.repeat_uvs(foil_mesh, environment.repeat_mapping_of(foil_source))
    looks[FOIL] = dressed(FOIL, image_tile(scene, foil_source, environment.tile_length(foil_mesh), FOIL, folder), foil_source)
    bpy.data.meshes.remove(foil_mesh)
    looks[DOOR_WOOD] = placeholder_material(DOOR_WOOD, DOOR_WOOD_STAND_IN, folder)
    looks[GOLD] = flat_material(GOLD, GOLD_COLOR, GOLD_ROUGHNESS, 1.0)
    for name, (color, roughness) in FLAT_LOOKS.items():
        looks[name] = flat_material(name, color, roughness, 0.0)
    return looks


def surface_in(node_tree):
    for node in node_tree.nodes:
        if node.type == "BSDF_PRINCIPLED":
            return node_tree, node
    for node in node_tree.nodes:
        if node.type == "GROUP" and node.node_tree is not None:
            node.node_tree = node.node_tree.copy()
            found = surface_in(node.node_tree)
            if found is not None:
                return found
    return None


def shader_output_of(node_tree):
    for node in node_tree.nodes:
        if node.type == "OUTPUT_MATERIAL" and node.is_active_output:
            return node.inputs["Surface"]
    output = next(node for node in node_tree.nodes if node.type == "GROUP_OUTPUT")
    return next(socket for socket in output.inputs if socket.type == "SHADER")


def as_color(value):
    if hasattr(value, "__len__"):
        return (value[0], value[1], value[2], 1.0)
    return (value, value, value, 1.0)


def emitting_copy(material, socket_name):
    copy = material.copy()
    copy.displacement_method = "BUMP"
    found = surface_in(copy.node_tree)
    if found is None:
        raise RuntimeError(f'"{material.name}" has no Principled BSDF to bake')
    owner, surface = found
    glow = owner.nodes.new("ShaderNodeEmission")
    socket = surface.inputs[socket_name]
    if socket.is_linked:
        owner.links.new(socket.links[0].from_socket, glow.inputs["Color"])
    else:
        glow.inputs["Color"].default_value = as_color(socket.default_value)
    owner.links.new(glow.outputs["Emission"], shader_output_of(owner))
    return copy


def baking_copy(material):
    copy = material.copy()
    copy.displacement_method = "BUMP"
    return copy


def bake_into(scene, obj, material, image, kind, uv_layer=None):
    obj.data.materials.clear()
    obj.data.materials.append(material)
    node = material.node_tree.nodes.new("ShaderNodeTexImage")
    node.image = image
    for each in material.node_tree.nodes:
        each.select = each == node
    material.node_tree.nodes.active = node
    tree.show_only(scene, obj)
    tree.select_only(obj)
    scene.cycles.samples = 1
    options = {"uv_layer": uv_layer} if uv_layer else {}
    bpy.ops.object.bake(
        type=kind,
        target="IMAGE_TEXTURES",
        use_selected_to_active=False,
        margin=BAKE_MARGIN_PIXELS,
        normal_space="TANGENT",
        use_clear=True,
        **options,
    )
    return image


def baked_maps(scene, obj, material, wanted, size, name, folder, uv_layer=None, with_alpha=False):
    pixels = {}
    emitted = set()
    if "base_color" in wanted:
        emitted.add("base_color")
    if "orm" in wanted:
        emitted.update(("roughness", "metallic"))
    if "roughness" in wanted:
        emitted.add("roughness")
    if with_alpha:
        emitted.add("alpha")
    for label in sorted(emitted):
        image = tree.new_map(f"{name}_{label}_bake", size, folder, is_data=label != "base_color")
        bake_into(scene, obj, emitting_copy(material, EMITTED_SOCKETS[label]), image, "EMIT", uv_layer)
        pixels[label] = environment.pixels_of(image)
    if "normal" in wanted:
        image = tree.new_map(f"{name}_normal_bake", size, folder)
        bake_into(scene, obj, baking_copy(material), image, "NORMAL", uv_layer)
        pixels["normal"] = environment.pixels_of(image)
    obj.data.materials.clear()
    obj.data.materials.append(material)
    return finished_maps(pixels, wanted, name, folder)


def finished_maps(pixels, wanted, name, folder):
    maps = {}
    if "base_color" in wanted:
        color = pixels["base_color"].copy()
        if "alpha" in pixels:
            color[..., 3] = pixels["alpha"][..., 0]
            maps["base_color"] = saved_rgba(f"{name}_base_color", color, folder)
        else:
            maps["base_color"] = environment.saved_map(f"{name}_base_color", color, folder, is_data=False)
    if "orm" in wanted:
        packed = np.ones_like(pixels["roughness"])
        packed[..., 1] = pixels["roughness"][..., 0]
        packed[..., 2] = pixels["metallic"][..., 0]
        if name in PAINTED_FOILS:
            packed[..., 1] = np.maximum(packed[..., 1], FOIL_ROUGHNESS_FLOOR)
            packed[..., 2] *= FOIL_METALNESS_SHARE
        maps["orm"] = environment.saved_map(f"{name}_orm", packed, folder, is_data=True)
    if "roughness" in wanted:
        maps["roughness"] = environment.saved_map(f"{name}_roughness", pixels["roughness"], folder, is_data=True)
    if "normal" in wanted:
        maps["normal"] = environment.saved_map(f"{name}_normal", pixels["normal"], folder, is_data=True)
    return maps


def saved_rgba(name, pixels, folder):
    height, width = pixels.shape[:2]
    image = bpy.data.images.new(name, width, height, alpha=True, is_data=False)
    image.filepath_raw = str(folder / f"{name}.png")
    image.file_format = "PNG"
    image.alpha_mode = "STRAIGHT"
    image.pixels.foreach_set(np.ascontiguousarray(pixels, dtype=np.float32).ravel())
    image.save()
    return image


def rectangle_plane(scene, name, size, material):
    mesh = bpy.data.meshes.new(name)
    width, height = size
    mesh.from_pydata([(u * width, v * height, 0) for u, v in environment.TILE_CORNERS], [], [(0, 1, 2, 3)])
    layer = mesh.uv_layers.new(name=environment.TILE_UV_NAME)
    for corner, uv in zip(layer.data, environment.TILE_CORNERS):
        corner.uv = uv
    mesh.materials.append(material)
    return tree.linked_at_origin(scene, name, mesh)


def math_node(node_tree, operation, first, second=None):
    node = node_tree.nodes.new("ShaderNodeMath")
    node.operation = operation
    for index, value in enumerate((first, second)):
        if value is None:
            continue
        if isinstance(value, (int, float)):
            node.inputs[index].default_value = value
        else:
            node_tree.links.new(value, node.inputs[index])
    return node.outputs[0]


def plane_uv_parts(node_tree):
    coordinates = node_tree.nodes.new("ShaderNodeTexCoord")
    split = node_tree.nodes.new("ShaderNodeSeparateXYZ")
    node_tree.links.new(coordinates.outputs["UV"], split.inputs["Vector"])
    return split.outputs["X"], split.outputs["Y"]


def torus_coordinates(node_tree, periods):
    across, along = plane_uv_parts(node_tree)
    ring_u = periods[0] / (2 * math.pi)
    ring_v = periods[1] / (2 * math.pi)
    angle_u = math_node(node_tree, "MULTIPLY", across, 2 * math.pi)
    angle_v = math_node(node_tree, "MULTIPLY", along, 2 * math.pi)
    combined = node_tree.nodes.new("ShaderNodeCombineXYZ")
    node_tree.links.new(math_node(node_tree, "MULTIPLY", math_node(node_tree, "COSINE", angle_u), ring_u), combined.inputs["X"])
    node_tree.links.new(math_node(node_tree, "MULTIPLY", math_node(node_tree, "SINE", angle_u), ring_u), combined.inputs["Y"])
    node_tree.links.new(math_node(node_tree, "MULTIPLY", math_node(node_tree, "COSINE", angle_v), ring_v), combined.inputs["Z"])
    w = math_node(node_tree, "MULTIPLY", math_node(node_tree, "SINE", angle_v), ring_v)
    return combined.outputs["Vector"], w


def seamless_cartoon(material):
    copy = baking_copy(material)
    node_tree = copy.node_tree
    mapping = next((node for node in node_tree.nodes if node.type == "MAPPING"), None)
    if mapping is None or any(mapping.inputs[socket].is_linked for socket in ("Location", "Rotation", "Scale")):
        raise RuntimeError(f'"{material.name}" must lay its wood through one Mapping node set on the node itself')
    scale = mapping.inputs["Scale"].default_value
    periods = (CARTOON_TILE[0] * scale[0], CARTOON_TILE[1] * scale[1])
    noises = [link.to_node for link in mapping.outputs["Vector"].links]
    if not noises or any(node.type != "TEX_NOISE" for node in noises):
        raise RuntimeError(f'"{material.name}" must feed its Mapping into Noise Textures only')
    for noise in noises:
        noise.noise_dimensions = "4D"
        vector, w = torus_coordinates(node_tree, periods)
        node_tree.links.new(vector, noise.inputs["Vector"])
        node_tree.links.new(w, noise.inputs["W"])
    return copy


def cartoon_tile(scene, material, folder):
    seamless = seamless_cartoon(material)
    size = (CARTOON_TILE[0] * CARTOON_UV_LENGTH, CARTOON_TILE[1] * CARTOON_UV_LENGTH)
    plane = rectangle_plane(scene, "cartoon_tile", size, seamless)
    maps = baked_maps(scene, plane, seamless, TILE_MAPS[CARTOON], TILE_BAKE_SIZE, CARTOON, folder)
    bpy.data.objects.remove(plane)
    return maps


def image_tile(scene, material, length, name, folder):
    flat = baking_copy(material)
    mapping = environment.repeat_mapping_of(flat)
    for socket, value in environment.UNPLACED:
        mapping.inputs[socket].default_value = value
    images = environment.image_nodes_of(flat)
    for node in images:
        feeds_height = any(link.to_node.type == "DISPLACEMENT" for link in node.outputs["Color"].links)
        node.interpolation = "Linear" if feeds_height else "Closest"
    size = max((tuple(node.image.size) for node in images), key=lambda each: each[0] * each[1])
    plane = rectangle_plane(scene, f"{name}_tile", (length, length), flat)
    maps = baked_maps(scene, plane, flat, TILE_MAPS[name], size, name, folder, with_alpha=name == GRILLE)
    bpy.data.objects.remove(plane)
    return maps


def stripe_period_of(material):
    nodes = material.node_tree.nodes
    stripes = nodes.get(STRIPES_NODE)
    twist = nodes.get(TWIST_NODE)
    if stripes is None or twist is None:
        raise RuntimeError(f'"{material.name}" needs its "{STRIPES_NODE}" and "{TWIST_NODE}" Value nodes')
    count = stripes.outputs[0].default_value
    if abs(count - round(count)) > 1e-4:
        raise RuntimeError(f'"{STRIPES_NODE}" must be a whole number of stripes, not {count}')
    return 1.0 / twist.outputs[0].default_value


def candy_tile(scene, material, folder):
    period = stripe_period_of(material)
    flat = baking_copy(material)
    node_tree = flat.node_tree
    coordinates = [node for node in node_tree.nodes if node.type == "TEX_COORD"]
    around, along = plane_uv_parts(node_tree)
    stretched = node_tree.nodes.new("ShaderNodeCombineXYZ")
    node_tree.links.new(around, stretched.inputs["X"])
    node_tree.links.new(math_node(node_tree, "MULTIPLY", along, period), stretched.inputs["Y"])
    for node in coordinates:
        for link in list(node.outputs["UV"].links):
            node_tree.links.new(stretched.outputs["Vector"], link.to_socket)
    plane = rectangle_plane(scene, "candy_tile", (1.0, 1.0), flat)
    maps = baked_maps(scene, plane, flat, TILE_MAPS[CANDY], TILE_BAKE_SIZE, CANDY, folder)
    bpy.data.objects.remove(plane)
    return maps


def placeholder_material(name, color, folder):
    pixels = np.tile(np.array(color, dtype=np.float32), (PLACEHOLDER_PIXELS, PLACEHOLDER_PIXELS, 1))
    image = environment.saved_map(f"{name}_placeholder", pixels, folder, is_data=False)
    material = environment.new_material(name)
    surface = tree.principled_surface_of(material.node_tree)
    material.node_tree.links.new(environment.image_node(material, image).outputs["Color"], surface.inputs["Base Color"])
    return material


def flat_material(name, color, roughness, metallic):
    material = environment.new_material(name)
    surface = tree.principled_surface_of(material.node_tree)
    surface.inputs["Base Color"].default_value = color
    surface.inputs["Roughness"].default_value = roughness
    surface.inputs["Metallic"].default_value = metallic
    return material


def constant_of(material, socket_name):
    found = surface_in(material.copy().node_tree)
    if found is None:
        return None
    socket = found[1].inputs[socket_name]
    return None if socket.is_linked else socket.default_value


def dressed(name, maps, source_material, see_through=False):
    material = environment.new_material(name)
    node_tree = material.node_tree
    surface = tree.principled_surface_of(node_tree)
    links = node_tree.links
    for socket_name in ("Base Color", "Roughness", "Metallic"):
        value = constant_of(source_material, socket_name)
        if value is not None:
            surface.inputs[socket_name].default_value = value
    if "base_color" in maps:
        color = environment.image_node(material, maps["base_color"])
        links.new(color.outputs["Color"], surface.inputs["Base Color"])
        if see_through:
            links.new(color.outputs["Alpha"], surface.inputs["Alpha"])
    if "orm" in maps:
        channels = node_tree.nodes.new("ShaderNodeSeparateColor")
        links.new(environment.image_node(material, maps["orm"]).outputs["Color"], channels.inputs["Color"])
        links.new(channels.outputs["Green"], surface.inputs["Roughness"])
        links.new(channels.outputs["Blue"], surface.inputs["Metallic"])
    if "roughness" in maps:
        links.new(environment.image_node(material, maps["roughness"]).outputs["Color"], surface.inputs["Roughness"])
    if "normal" in maps:
        bump = node_tree.nodes.new("ShaderNodeNormalMap")
        links.new(environment.image_node(material, maps["normal"]).outputs["Color"], bump.inputs["Color"])
        links.new(bump.outputs["Normal"], surface.inputs["Normal"])
    return material


def paint_foil(material):
    surface = tree.principled_surface_of(material.node_tree)
    metallic = surface.inputs["Metallic"]
    metallic.default_value *= FOIL_METALNESS_SHARE
    roughness = surface.inputs["Roughness"]
    roughness.default_value = max(roughness.default_value, FOIL_ROUGHNESS_FLOOR)


def unwrapped(piece):
    mesh = piece.data
    layer = mesh.uv_layers.new(name=BAKE_UV_NAME)
    mesh.uv_layers.active = layer
    tree.select_only(piece)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=UV_ANGLE_LIMIT, island_margin=UV_ISLAND_MARGIN)
    bpy.ops.object.mode_set(mode="OBJECT")
    return piece


def only_uvs(mesh, name):
    for other in [layer.name for layer in mesh.uv_layers if layer.name != name]:
        mesh.uv_layers.remove(mesh.uv_layers[other])
    if mesh.uv_layers:
        mesh.uv_layers[0].name = KEPT_UV_NAME
        mesh.uv_layers[0].active_render = True


def baked_piece(scene, sources, name, source_names, folder):
    material = sources[source_names[0]].active_material
    if len(source_names) == 1:
        source = sources[source_names[0]]
        mesh = tree.evaluated_mesh_of(source)
        piece = tree.linked_at_origin(scene, name, mesh)
        piece.matrix_world = source.matrix_world
    else:
        piece = tree.linked_at_origin(scene, name, world_mesh(sources, source_names))
    piece.data.uv_layers[KEPT_UV_NAME].active_render = True
    unwrapped(piece)
    wanted = BAKED_MAPS[name]
    size = max((SMALL_BAKE_SIZES[setting] for setting in wanted.values()), key=lambda each: each[0])
    maps = baked_maps(scene, piece, material, wanted, size, name, folder, uv_layer=BAKE_UV_NAME)
    piece.data.transform(piece.matrix_world)
    piece.matrix_world = Matrix.Identity(4)
    only_uvs(piece.data, BAKE_UV_NAME)
    piece.data.materials.clear()
    dressed_material = dressed(name, maps, material)
    if name in PAINTED_FOILS and "orm" not in maps:
        paint_foil(dressed_material)
    piece.data.materials.append(dressed_material)
    return piece


def tiled_piece(scene, sources, name, source_names, look, looks):
    mesh = world_mesh(sources, source_names)
    material = sources[source_names[0]].active_material
    if source_names == (HANDLE_SOURCE,):
        lay_handle_uvs(mesh)
    only_uvs(mesh, KEPT_UV_NAME)
    if look in (BOLTED, GRILLE, DOOR_WOOD, FOIL):
        environment.repeat_uvs(mesh, environment.repeat_mapping_of(material))
    if look == CARTOON:
        scale_uvs(mesh, (1 / CARTOON_TILE[0], 1 / CARTOON_TILE[1]))
    if look == CANDY:
        scale_uvs(mesh, (1.0, 1.0 / stripe_period_of(material)))
    piece = tree.linked_at_origin(scene, name, mesh)
    piece.data.materials.clear()
    piece.data.materials.append(looks[look])
    return piece


def scale_uvs(mesh, factors):
    for corner in mesh.uv_layers[0].data:
        corner.uv = (corner.uv.x * factors[0], corner.uv.y * factors[1])


def lay_handle_uvs(mesh):
    points = [vertex.co for vertex in mesh.vertices]
    center = sum(points, Vector()) / len(points)
    radius = max(math.hypot(point.x - center.x, point.y - center.y) for point in points)
    if not mesh.uv_layers:
        mesh.uv_layers.new(name=KEPT_UV_NAME)
    corners = mesh.uv_layers[KEPT_UV_NAME].data if KEPT_UV_NAME in mesh.uv_layers else mesh.uv_layers[0].data
    for polygon in mesh.polygons:
        loops = list(polygon.loop_indices)
        positions = [mesh.vertices[mesh.loops[loop].vertex_index].co for loop in loops]
        if abs(polygon.normal.z) > 0.9:
            for loop, point in zip(loops, positions):
                corners[loop].uv = ((point.x - center.x) / CARTOON_UV_LENGTH, (point.y - center.y) / CARTOON_UV_LENGTH)
            continue
        angles = [math.atan2(point.y - center.y, point.x - center.x) for point in positions]
        if max(angles) - min(angles) > math.pi:
            angles = [angle + 2 * math.pi if angle < 0 else angle for angle in angles]
        for loop, point, angle in zip(loops, positions, angles):
            corners[loop].uv = (angle * radius / CARTOON_UV_LENGTH, point.z / CARTOON_UV_LENGTH)


def part_piece(scene, sources, name, source_names, look, looks, folder):
    if look == BAKED:
        return baked_piece(scene, sources, name, source_names, folder)
    return tiled_piece(scene, sources, name, source_names, look, looks)


def length_factor(sources, spec, player_scale):
    if "length" not in spec:
        return 1.0
    meters, measured = spec["length"]
    mesh = world_mesh(sources, (measured,), keep_uvs=False)
    low, high = bounds_of([mesh])
    bpy.data.meshes.remove(mesh)
    return meters / (max(high.x - low.x, high.y - low.y) * player_scale)


def into_game(pieces, scale, center):
    placed = Matrix.Translation(-center) @ Matrix.Scale(scale, 4)
    for piece in pieces:
        piece.data.transform(placed)
        piece.data.update()
    return placed


def prop_pieces(scene, sources, prop, spec, looks, player_scale, folder):
    scale = player_scale * length_factor(sources, spec, player_scale)
    pieces = [
        part_piece(scene, sources, name, source_names, look, looks, folder)
        for name, (source_names, look) in spec["parts"].items()
    ]
    low, high = bounds_of([piece.data for piece in pieces])
    center = (low + high) / 2 * scale
    placed = into_game(pieces, scale, center)
    boxes = collider_boxes(sources, spec, pieces, placed)
    colliders = [collider_box(scene, f"{prop}_collider_{key}", box) for key, box in boxes.items()]
    return pieces, colliders, prop_report(pieces, boxes)


def collider_boxes(sources, spec, pieces, placed):
    if "colliders" not in spec:
        return {"body": bounds_of([piece.data for piece in pieces])}
    boxes = {}
    for key, names in spec["colliders"].items():
        mesh = world_mesh(sources, names, keep_uvs=False)
        mesh.transform(placed)
        boxes[key] = bounds_of([mesh])
        bpy.data.meshes.remove(mesh)
    floor_bottom = boxes[FLOOR_COLLIDER][0].z
    for key, (low, high) in boxes.items():
        if key != FLOOR_COLLIDER:
            boxes[key] = (Vector((low.x, low.y, floor_bottom)), high)
    return boxes


def collider_box(scene, name, box):
    low, high = box
    corners = [Vector((x, y, z)) for x in (low.x, high.x) for y in (low.y, high.y) for z in (low.z, high.z)]
    faces = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([tuple(corner) for corner in corners], [], faces)
    return tree.linked_at_origin(scene, name, mesh)


def rounded(vector):
    return [round(value, 4) for value in vector]


def prop_report(pieces, boxes):
    low, high = bounds_of([piece.data for piece in pieces])
    return {
        "size": rounded(high - low),
        "triangles": {piece.name: tree.triangle_count(piece.data) for piece in pieces},
        "colliders": {key: {"min": rounded(box[0]), "max": rounded(box[1])} for key, box in boxes.items()},
    }


def gift_box_pieces(scene, sources, looks, player_scale, folder):
    pieces = []
    for wrap, group in GIFT_GROUPS.items():
        group_mesh = world_mesh(sources, group, keep_uvs=False)
        low, high = bounds_of([group_mesh])
        bpy.data.meshes.remove(group_mesh)
        center = (low + high) / 2 * player_scale
        body = part_piece(scene, sources, f"gift_box_{wrap}", group[:1], GIFT_LOOKS[wrap], looks, folder)
        if wrap == "blue":
            lace = tiled_piece(scene, sources, "gift_box_lace", group[1:], GOLD, looks)
            into_game([body, lace], player_scale, center)
            pieces += [body, lace]
            box = bounds_of([body.data, lace.data])
        else:
            into_game([body], player_scale, center)
            pieces.append(body)
    collider = collider_box(scene, "gift_box_collider_body", box)
    return pieces, [collider], prop_report(pieces[:2], {"body": box})


def affine_between(plank, leg):
    start = np.array([(*vertex.co, 1.0) for vertex in plank.vertices])
    end = np.array([tuple(vertex.co) for vertex in leg.vertices])
    if len(start) != len(end):
        raise RuntimeError("A stand plank of the Target is no longer a copy of its Plank")
    solved = np.linalg.lstsq(start, end, rcond=None)[0]
    if np.abs(start @ solved - end).max() > LARGEST_FIT_ERROR:
        raise RuntimeError("A stand plank of the Target was reshaped, so it cannot reuse its Plank")
    return Matrix([*solved.T.tolist(), (0.0, 0.0, 0.0, 1.0)])


def faces_wearing(mesh, slot, name):
    shape = bmesh.new()
    shape.from_mesh(mesh)
    bmesh.ops.delete(shape, geom=[face for face in shape.faces if face.material_index != slot], context="FACES")
    for face in shape.faces:
        face.material_index = 0
    part = bpy.data.meshes.new(name)
    shape.to_mesh(part)
    shape.free()
    return part


def disc_of(mesh):
    faces = [face for face in mesh.polygons if len(face.vertices) == DISC_FACE_CORNERS]
    normal = max((face.normal for face in faces), key=lambda each: each.y).normalized()
    up = (Vector((0, 0, 1)) - normal * normal.z).normalized()
    across = normal.cross(up)
    basis = Matrix((across, normal, up)).transposed().to_4x4()
    local = bpy.data.meshes.new("disc")
    local.from_pydata([tuple(basis.inverted() @ vertex.co) for vertex in mesh.vertices], [], [])
    low, high = bounds_of([local])
    bpy.data.meshes.remove(local)
    return basis, (low + high) / 2, (high - low) / 2


def target_parts(scene, sources, player_scale):
    plank = world_mesh(sources, (TARGET_PLANK_MEASURE,), keep_uvs=False)
    low, high = bounds_of([plank])
    scale = PLANK_METERS / max(high.x - low.x, high.y - low.y)
    disc = world_mesh(sources, (TARGET_SOURCE,))
    legs = [world_mesh(sources, (leg,), keep_uvs=False) for leg, _, _ in TARGET_LEGS]
    low, high = bounds_of([disc, *legs])
    placed = Matrix.Rotation(TARGET_TURN, 4, "Z") @ Matrix.Scale(scale, 4) @ Matrix.Translation(-(low + high) / 2)
    basis, middle, half = disc_of(disc)
    materials = sources[TARGET_SOURCE].data.materials
    pieces = []
    for name, material_name in TARGET_PARTS.items():
        slot = next(index for index, each in enumerate(materials) if each.name == material_name)
        part = faces_wearing(disc, slot, name)
        part.transform(placed)
        part.materials.append(materials[slot])
        pieces.append(tree.linked_at_origin(scene, name, part))
    for index, ((leg_name, plank_name, _), leg) in enumerate(zip(TARGET_LEGS, legs)):
        source = world_mesh(sources, (plank_name,), keep_uvs=False)
        source_low, source_high = bounds_of([source])
        node = (
            placed
            @ affine_between(source, leg)
            @ Matrix.Translation((source_low + source_high) / 2)
            @ Matrix.Scale(1 / scale, 4)
        )
        bpy.data.meshes.remove(source)
        carrier = bpy.data.meshes.new(f"target_leg_{index + 1}")
        carrier.from_pydata(CARRIER_TRIANGLE, [], [(0, 1, 2)])
        marker = tree.linked_at_origin(scene, carrier.name, carrier)
        marker.matrix_world = node
        pieces.append(marker)
    face_half = half * scale
    face = collider_box(scene, "target_collider_face", (-face_half, face_half))
    face.matrix_world = placed @ basis @ Matrix.Translation(middle) @ Matrix.Scale(1 / scale, 4)
    disc.transform(placed)
    for leg in legs:
        leg.transform(placed)
    stand_low, stand_high = bounds_of(legs)
    stand_high.z = min(stand_high.z, bounds_of([disc])[0].z)
    stand = collider_box(scene, "target_collider_stand", (stand_low, stand_high))
    whole_low, whole_high = bounds_of([disc, *legs])
    return pieces + [face, stand], {
        "size": rounded(whole_high - whole_low),
        "face_half": rounded(face_half),
        "stand": {"min": rounded(stand_low), "max": rounded(stand_high)},
    }


def plunger_parts(scene, sources, looks, player_scale, folder):
    cup = baked_piece(scene, sources, "plunger_cup", (CUP_SOURCE,), folder)
    handle = tiled_piece(scene, sources, "plunger_handle", (HANDLE_SOURCE,), CARTOON, looks)
    low, high = bounds_of([cup.data])
    rim = Vector(((low.x + high.x) / 2, (low.y + high.y) / 2, high.z)) * player_scale
    into_game([cup, handle], player_scale, rim)
    tree.principled_surface_of(cup.data.materials[0].node_tree).inputs["Roughness"].default_value = CUP_ROUGHNESS
    cup_low, cup_high = bounds_of([cup.data])
    handle_low, handle_high = bounds_of([handle.data])
    return [cup, handle], {
        "cup": {"min": rounded(cup_low), "max": rounded(cup_high)},
        "handle": {"min": rounded(handle_low), "max": rounded(handle_high)},
    }


def ball_material(material):
    copy = baking_copy(material)
    node_tree = copy.node_tree
    for coordinates in [node for node in node_tree.nodes if node.type == "TEX_COORD"]:
        scaled = node_tree.nodes.new("ShaderNodeVectorMath")
        scaled.operation = "SCALE"
        scaled.inputs["Scale"].default_value = 1 / BALL_TILE_SPAN
        node_tree.links.new(coordinates.outputs["Object"], scaled.inputs[0])
        for link in list(coordinates.outputs["UV"].links):
            node_tree.links.new(scaled.outputs["Vector"], link.to_socket)
    for node in environment.image_nodes_of(copy):
        node.projection = "BOX"
        node.projection_blend = BALL_BOX_BLEND
    surface = tree.principled_surface_of(node_tree)
    for socket_name in ("Alpha", "Emission Color"):
        for link in list(surface.inputs[socket_name].links):
            node_tree.links.remove(link)
    surface.inputs["Alpha"].default_value = 1.0
    surface.inputs["Emission Strength"].default_value = 0.0
    for normal_map in [node for node in node_tree.nodes if node.type == "NORMAL_MAP"]:
        image = environment.node_feeding(normal_map.inputs["Color"])
        if image is None or image.type != "TEX_IMAGE":
            continue
        mapped = environment.node_feeding(image.inputs["Vector"])
        if mapped is None:
            continue
        turned = triplanar_normal(node_tree, image.image, mapped.outputs[0])
        for link in list(normal_map.outputs["Normal"].links):
            node_tree.links.new(turned, link.to_socket)
    return copy


def vector_math(node_tree, operation, first, second=None):
    node = node_tree.nodes.new("ShaderNodeVectorMath")
    node.operation = operation
    node_tree.links.new(first, node.inputs[0])
    if second is not None:
        node_tree.links.new(second, node.inputs[1])
    return node.outputs["Vector"]


def combined(node_tree, x, y, z):
    node = node_tree.nodes.new("ShaderNodeCombineXYZ")
    for socket, value in zip(("X", "Y", "Z"), (x, y, z)):
        if isinstance(value, (int, float)):
            node.inputs[socket].default_value = value
        else:
            node_tree.links.new(value, node.inputs[socket])
    return node.outputs["Vector"]


def separated(node_tree, vector):
    node = node_tree.nodes.new("ShaderNodeSeparateXYZ")
    node_tree.links.new(vector, node.inputs["Vector"])
    return node.outputs["X"], node.outputs["Y"], node.outputs["Z"]


def tangent_normal(node_tree, image, u, v):
    sample = node_tree.nodes.new("ShaderNodeTexImage")
    sample.image = image
    sample.interpolation = "Linear"
    node_tree.links.new(combined(node_tree, u, v, 0.0), sample.inputs["Vector"])
    unpacked = node_tree.nodes.new("ShaderNodeVectorMath")
    unpacked.operation = "MULTIPLY_ADD"
    node_tree.links.new(sample.outputs["Color"], unpacked.inputs[0])
    unpacked.inputs[1].default_value = (2.0, 2.0, 2.0)
    unpacked.inputs[2].default_value = (-1.0, -1.0, -1.0)
    return separated(node_tree, unpacked.outputs["Vector"])


def triplanar_normal(node_tree, image, mapped):
    coordinates = node_tree.nodes.new("ShaderNodeTexCoord")
    mx, my, mz = separated(node_tree, mapped)
    nx, ny, nz = separated(node_tree, coordinates.outputs["Normal"])
    weights = [math_node(node_tree, "POWER", math_node(node_tree, "ABSOLUTE", axis), 4.0) for axis in (nx, ny, nz)]

    def raised(tz, axis):
        return math_node(node_tree, "MULTIPLY", math_node(node_tree, "ABSOLUTE", tz), axis)

    def tilted(t, axis):
        return math_node(node_tree, "ADD", t, axis)

    tx, ty, tz = tangent_normal(node_tree, image, my, mz)
    along_x = combined(node_tree, raised(tz, nx), tilted(tx, ny), tilted(ty, nz))
    tx, ty, tz = tangent_normal(node_tree, image, mx, mz)
    along_y = combined(node_tree, tilted(tx, nx), raised(tz, ny), tilted(ty, nz))
    tx, ty, tz = tangent_normal(node_tree, image, mx, my)
    along_z = combined(node_tree, tilted(tx, nx), tilted(ty, ny), raised(tz, nz))
    blend = None
    for vector, weight in zip((along_x, along_y, along_z), weights):
        weighted = node_tree.nodes.new("ShaderNodeVectorMath")
        weighted.operation = "SCALE"
        node_tree.links.new(vector, weighted.inputs[0])
        node_tree.links.new(weight, weighted.inputs["Scale"])
        blend = weighted.outputs["Vector"] if blend is None else vector_math(node_tree, "ADD", blend, weighted.outputs["Vector"])
    return vector_math(node_tree, "NORMALIZE", blend)


def ball_target(scene, name):
    width, height = BALL_SEGMENTS
    points, uvs = [], []
    for row in range(height + 1):
        v = row / height
        offset = 0.5 / width if row == 0 else -0.5 / width if row == height else 0.0
        for column in range(width + 1):
            u = column / width
            phi, theta = u * 2 * math.pi, v * math.pi
            x, y, z = -math.cos(phi) * math.sin(theta), math.cos(theta), math.sin(phi) * math.sin(theta)
            points.append((x, -z, y))
            uvs.append((u + offset, v))
    faces = []
    for row in range(height):
        for column in range(width):
            a = row * (width + 1) + column
            b = a + width + 1
            if row == 0:
                faces.append((a, b, b + 1))
            elif row == height - 1:
                faces.append((a, b, a + 1))
            else:
                faces.append((a, b, b + 1, a + 1))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(points, [], faces)
    layer = mesh.uv_layers.new(name=KEPT_UV_NAME)
    for polygon in mesh.polygons:
        for loop in polygon.loop_indices:
            layer.data[loop].uv = uvs[mesh.loops[loop].vertex_index]
    mesh.shade_smooth()
    return tree.linked_at_origin(scene, name, mesh)


def ball_carrier(scene, source, kind, folder):
    name = f"ball_{kind}"
    target = ball_target(scene, f"{name}_bake")
    material = ball_material(source.active_material)
    maps = baked_maps(scene, target, material, BALL_MAPS, BALL_BAKE_SIZE, name, folder)
    bpy.data.objects.remove(target)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(CARRIER_TRIANGLE, [], [(0, 1, 2)])
    layer = mesh.uv_layers.new(name=KEPT_UV_NAME)
    for corner, uv in zip(layer.data, ((0, 0), (1, 0), (0, 1))):
        corner.uv = uv
    mesh.materials.append(dressed(name, maps, source.active_material))
    return tree.linked_at_origin(scene, name, mesh)


def wanted_textures():
    wanted = {f"{look}_{label}": setting for look, maps in TILE_MAPS.items() for label, setting in maps.items()}
    wanted.update({f"{part}_{label}": setting for part, maps in BAKED_MAPS.items() for label, setting in maps.items()})
    wanted.update({f"ball_{kind}_{label}": setting for kind in BALL_KINDS for label, setting in BALL_MAPS.items()})
    wanted.update(MACHINE_MAPS)
    return {name: setting for name, setting in wanted.items() if setting is not UNIFORM}


def texture_options(glb):
    names = environment.texture_names_in(glb)
    wanted = wanted_textures()
    missing = sorted(set(wanted) - names)
    if missing:
        raise RuntimeError(f"The export holds no texture named {', '.join(missing)}")
    return [option for name, setting in wanted.items() for option in ("--override", f"{name}={setting}")]


def script_arguments():
    parser = argparse.ArgumentParser(prog="export_props")
    parser.add_argument("--output", default=OUTPUT_PATH)
    parser.add_argument("--maps-folder", default=None)
    given = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    return parser.parse_args(given)


if __name__ == "__main__":
    options = script_arguments()
    print("EXPORT", json.dumps(export_props(options.output, options.maps_folder)))
