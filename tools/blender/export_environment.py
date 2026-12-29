import argparse
import json
import math
import re
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector

PROJECT_ROOT = Path(__file__).resolve().parents[2]

sys.path.insert(0, str(Path(__file__).resolve().parent))

import export_tree as tree
import export_trunk as trunk
import plank_floor as planks

OUTPUT_PATH = PROJECT_ROOT / "public" / "models" / "environment.glb"

SPIRAL_MAT = "mat"

UNUSED_SUFFIX = "_unused"

SPIRAL_MAT_SOURCE = re.compile(r"mat(\.\d+)?")

PIECES = (
    "ground_spiral",
    "ground_spiral_pad",
    "ground_spiral_ceiling",
    "ground_disc_inner",
    "ground_disc_outer",
    "ground_disc_details",
    "tree_wall",
    "tree_floor",
    SPIRAL_MAT,
    "spiral_edge",
    "spiral_edge_top",
    "walls",
    "pillar",
    "pillar_cornice",
    "pillar_crown",
    "wall_cornice",
    "wall_crown",
    "ceiling",
    "ceiling_ring",
)

DOOR_PIECES = {
    "spiral_doors": ("spiral_doors",),
    "double_door_frame": (
        "double_door_post_a",
        "double_door_post_b",
        "double_door_header",
        "double_door_sill",
    ),
}

DOOR_PANELS = ("double_door_panel_a", "double_door_panel_b")

DOUBLE_DOOR = "double_door"

COLLIDERS = (
    "ground_disc_collider",
    "ground_spiral_collider",
    "pillar_collider",
    "wall_collider",
    "tree_wall_collider",
)

TEXTURES = {
    "ground_spiral": {"base_color": "uastc@2048", "normal": "uastc@1024", "roughness": "etc1s@1024"},
    "ground_spiral_pad": {"base_color": "etc1s@1024", "normal": "uastc@512", "orm": "uastc@512"},
    "ground_spiral_ceiling": {"base_color": "uastc@512", "normal": "uastc@512"},
    "ground_disc_inner": {"base_color": "uastc@2048", "normal": "uastc@2048"},
    "ground_disc_outer": {"base_color": "uastc@1024", "normal": "uastc@1024", "roughness": "etc1s@1024"},
    SPIRAL_MAT: {"base_color": "uastc@2048", "normal": "uastc@1024", "roughness": "etc1s@1024"},
    "pillar": {"base_color": "etc1s@1024", "normal": "etc1s@1024", "roughness": "etc1s@1024"},
    "walls": {"base_color": "uastc@1440", "normal": "uastc@1024"},
    "ceiling": {"base_color": "etc1s@1024", "normal": "etc1s@1024"},
    "spiral_doors": {"base_color": "etc1s@1024", "normal": "etc1s@1024", "roughness": "etc1s@1024"},
}

SHIFTED_COPIES = ("pillar", "pillar_cornice", "pillar_crown")

COPY_SHIFT = (0.618034, 0.754878)

TILE_CROPS = {"ground_disc_inner": (1.0, 0.5), "ground_disc_outer": (0.5, 0.5), "walls": (0.5, 1.0)}

BOARD_ROWS = {"ground_disc_inner": (10, 5)}

METAL_GROUPS = ("Gold",)

PAINTED_METALS = ("ceiling_ring",)

PAINTED_METAL_SHADE = 0.3

GRAIN_ONLY = ("walls",)

GRAIN_BLUR_PIXELS = 24

RELIEF_SHADED = ("ceiling",)

RELIEF_DARKEST = 0.4

RELIEF_STRENGTH = 1.1

RELIEF_SPREAD_PIXELS = 6

FLAT_COLOR_INPUTS = ("Base Color", "Color")

FLAT_ROUGHNESS_FLOOR = 0.3

GLTF_IOR = 1.5

TILE_SAMPLES = 1

TILE_UV_NAME = "tile_uv"

TILE_CORNERS = ((0, 0), (1, 0), (1, 1), (0, 1))

SOCKET_MAPS = (("Base Color", "base_color"), ("Roughness", "roughness"), ("Metallic", "metallic"))

PACKED_MAP = "orm"

UNPLACED = (("Location", (0, 0, 0)), ("Rotation", (0, 0, 0)), ("Scale", (1, 1, 1)))


def export_environment(output_path=OUTPUT_PATH, maps_folder=None):
    if not bpy.app.background:
        raise RuntimeError(
            "Run the export headless, on a saved file: "
            "blender -b <file.blend> --python tools/blender/export_environment.py"
        )
    scene = bpy.context.scene
    leave_edit_mode(scene)
    sources = {name: source_of(scene, name) for name in PIECES + COLLIDERS}
    for source in sources.values():
        source.hide_set(False)
    player_scale = trunk.player_scale_of(scene)
    to_game = Matrix.Scale(player_scale, 4)
    doors = door_meshes()
    tree.evaluate_only(scene, *sources.values())
    with tree.work_folder(maps_folder) as work:
        folder = Path(work)
        tree.prepare_bake(scene, 0.0)
        made = {}
        pieces = [game_piece(scene, sources[name], name, to_game, made, folder) for name in PIECES]
        pieces += [door_piece(scene, door, to_game, made, folder) for door in doors]
        colliders = [collider_piece(scene, sources[name], name, to_game) for name in COLLIDERS]
        tree.select_only(*pieces, *colliders)
        exported = folder / "exported.glb"
        tree.export_selection(exported, export_vertex_color="ACTIVE")
        tree.compress(exported, Path(output_path), *texture_options(exported))
    return report(pieces, colliders, output_path, player_scale)


def leave_edit_mode(scene):
    editing = next((obj for obj in scene.objects if obj.mode != "OBJECT"), None)
    if editing is not None:
        bpy.context.view_layer.objects.active = editing
        bpy.ops.object.mode_set(mode="OBJECT")


def source_of(scene, name):
    if name != SPIRAL_MAT:
        return tree.required_mesh(name)
    found = [
        obj
        for obj in scene.objects
        if SPIRAL_MAT_SOURCE.fullmatch(obj.name) and any(modifier.type == "SCREW" for modifier in obj.modifiers)
    ]
    if len(found) != 1:
        raise RuntimeError(f'The file needs one "{SPIRAL_MAT}" object with a Screw modifier, not {len(found)}')
    return found[0]


def door_meshes():
    frames = [(name, joined_mesh(sources), None) for name, sources in DOOR_PIECES.items()]
    panels = []
    for name in DOOR_PANELS:
        mesh = joined_mesh((name,))
        hinge = hinge_of(mesh)
        mesh.transform(hinge.inverted())
        panels.append((name, mesh, hinge))
    return frames + panels


def joined_mesh(names):
    shape = bmesh.new()
    for name in names:
        source = tree.required_mesh(name)
        mesh = tree.evaluated_mesh_of(source)
        mesh.transform(source.matrix_world)
        material = mesh.materials[0]
        shape.from_mesh(mesh)
        bpy.data.meshes.remove(mesh)
    joined = bpy.data.meshes.new(names[0])
    shape.to_mesh(joined)
    shape.free()
    joined.materials.append(material)
    joined.uv_layers[0].active_render = True
    return joined


def hinge_of(panel):
    frame = bpy.data.objects[DOUBLE_DOOR].matrix_world
    points = [frame.inverted() @ vertex.co for vertex in panel.vertices]
    across = [point.x for point in points]
    outer_edge = max(across, key=abs)
    room_face = max(point.y for point in points)
    return frame @ Matrix.Translation((outer_edge, room_face, 0))


def door_piece(scene, door, to_game, made, folder):
    name, mesh, hinge = door
    material = mesh.materials[0]
    mesh.materials.clear()
    free_name(scene, name)
    piece = tree.linked_at_origin(scene, name, mesh)
    textured(scene, material, piece, name, made, folder)
    moved_into_game(piece, to_game)
    if hinge is not None:
        piece.matrix_world = to_game @ hinge @ to_game.inverted()
    return piece


def placed_copy(scene, source, name):
    source.name = name + tree.SOURCE_SUFFIX
    free_name(scene, name)
    mesh = tree.evaluated_mesh_of(source)
    mesh.transform(source.matrix_world)
    mesh.materials.clear()
    return tree.linked_at_origin(scene, name, mesh)


def free_name(scene, name):
    holder = scene.objects.get(name)
    if holder is not None:
        holder.name = name + UNUSED_SUFFIX


def moved_into_game(piece, to_game):
    piece.data.transform(to_game)
    piece.data.update()
    return piece


def game_piece(scene, source, name, to_game, made, folder):
    material = source.active_material
    if material is None:
        raise RuntimeError(f'"{name}" has no material')
    piece = placed_copy(scene, source, name)
    textured(scene, material, piece, name, made, folder)
    return moved_into_game(piece, to_game)


def textured(scene, material, piece, name, made, folder):
    if not image_nodes_of(material):
        remove_uvs(piece.data)
        piece.data.materials.append(flat_material(material, name))
    else:
        tile_piece(scene, material, piece, name, made, folder)


def tile_piece(scene, material, piece, name, made, folder):
    plain = material.copy()
    layout = planks.layout_of(plain)
    keep_render_uvs(piece.data)
    repeat_uvs(piece.data, repeat_mapping_of(plain))
    if material.name not in made:
        maps = bake_tile(scene, plain, tile_length(piece.data), name, folder)
        made[material.name] = (tiled_material(plain, maps, name), name)
    tiled, owner = made[material.name]
    if name in SHIFTED_COPIES:
        shift_copies(piece.data)
    if owner in BOARD_ROWS:
        gather_boards(piece.data, *BOARD_ROWS[owner])
    if owner in TILE_CROPS:
        crop_uvs(piece.data, TILE_CROPS[owner])
    if layout is not None:
        piece.data = planks.lay_planks(piece.data, layout)
    piece.data.materials.clear()
    piece.data.materials.append(tiled)


def shift_copies(mesh):
    corners = mesh.uv_layers[0].data
    for polygon, copy in zip(mesh.polygons, copies_of(mesh)):
        for loop in polygon.loop_indices:
            corners[loop].uv += Vector(copy * share % 1 for share in COPY_SHIFT)


def copies_of(mesh):
    shape = bmesh.new()
    shape.from_mesh(mesh)
    shape.faces.ensure_lookup_table()
    copies = [None] * len(shape.faces)
    found = 0
    for face in shape.faces:
        if copies[face.index] is not None:
            continue
        copies[face.index] = found
        reached = [face]
        while reached:
            for edge in reached.pop().edges:
                for neighbour in edge.link_faces:
                    if copies[neighbour.index] is None:
                        copies[neighbour.index] = found
                        reached.append(neighbour)
        found += 1
    shape.free()
    return copies


def collider_piece(scene, source, name, to_game):
    piece = placed_copy(scene, source, name)
    remove_uvs(piece.data)
    close_ends(piece.data, name)
    return moved_into_game(piece, to_game)


def remove_uvs(mesh):
    while mesh.uv_layers:
        mesh.uv_layers.remove(mesh.uv_layers[0])


def close_ends(mesh, name):
    shape = bmesh.new()
    shape.from_mesh(mesh)
    bmesh.ops.holes_fill(shape, edges=[edge for edge in shape.edges if edge.is_boundary], sides=0)
    bmesh.ops.triangulate(shape, faces=shape.faces)
    bmesh.ops.recalc_face_normals(shape, faces=shape.faces)
    still_open = sum(edge.is_boundary for edge in shape.edges)
    shape.to_mesh(mesh)
    shape.free()
    if still_open:
        raise RuntimeError(f'"{name}" has {still_open} open edges left; a collider must be closed')


def new_material(name):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    material.use_backface_culling = False
    tree.principled_surface_of(material.node_tree).inputs["IOR"].default_value = GLTF_IOR
    return material


def flat_material(material, name):
    group = next((node for node in material.node_tree.nodes if node.type == "GROUP"), None)
    if group is None:
        raise RuntimeError(f'"{material.name}" has no images and no node group to take a color from')
    color = next(group.inputs[label] for label in FLAT_COLOR_INPUTS if label in group.inputs)
    flat = new_material(name)
    surface = tree.principled_surface_of(flat.node_tree)
    shade = PAINTED_METAL_SHADE if name in PAINTED_METALS else 1.0
    surface.inputs["Base Color"].default_value = (*(channel * shade for channel in color.default_value[:3]), 1.0)
    surface.inputs["Roughness"].default_value = max(group.inputs["Roughness"].default_value, FLAT_ROUGHNESS_FLOOR)
    surface.inputs["Metallic"].default_value = 1.0 if is_metal(group, name) else 0.0
    return flat


def is_metal(group, name):
    return group.node_tree.name in METAL_GROUPS and name not in PAINTED_METALS


def tiled_material(source_material, maps, name):
    listed = TEXTURES[name]
    source = tree.principled_surface_of(source_material.node_tree)
    tiled = new_material(name)
    links = tiled.node_tree.links
    surface = tree.principled_surface_of(tiled.node_tree)
    for socket, label in SOCKET_MAPS:
        if label in listed and label in maps:
            links.new(image_node(tiled, maps[label]).outputs["Color"], surface.inputs[socket])
        elif PACKED_MAP in listed and label in ("roughness", "metallic"):
            continue
        elif label in maps:
            surface.inputs[socket].default_value = average_of(maps[label])
        else:
            surface.inputs[socket].default_value = source.inputs[socket].default_value
    if PACKED_MAP in listed:
        channels = tiled.node_tree.nodes.new("ShaderNodeSeparateColor")
        links.new(image_node(tiled, maps[PACKED_MAP]).outputs["Color"], channels.inputs["Color"])
        links.new(channels.outputs["Green"], surface.inputs["Roughness"])
        links.new(channels.outputs["Blue"], surface.inputs["Metallic"])
    if "normal" in listed:
        bump = tiled.node_tree.nodes.new("ShaderNodeNormalMap")
        links.new(image_node(tiled, maps["normal"]).outputs["Color"], bump.inputs["Color"])
        links.new(bump.outputs["Normal"], surface.inputs["Normal"])
    return tiled


def pixels_of(image):
    width, height = image.size
    values = np.empty(width * height * 4, dtype=np.float32)
    image.pixels.foreach_get(values)
    return values.reshape(height, width, 4)


def average_of(image):
    return float(pixels_of(image)[..., 0].mean())


def saved_map(name, pixels, folder, is_data):
    height, width = pixels.shape[:2]
    image = tree.new_map(name, (width, height), folder, is_data=is_data)
    image.pixels.foreach_set(np.ascontiguousarray(pixels, dtype=np.float32).ravel())
    image.save()
    return image


def image_node(material, image):
    node = material.node_tree.nodes.new("ShaderNodeTexImage")
    node.image = image
    return node


def image_nodes_of(material):
    return [node for node in material.node_tree.nodes if node.type == "TEX_IMAGE" and node.image]


def node_feeding(socket):
    while socket.is_linked:
        node = socket.links[0].from_node
        if node.type != "REROUTE":
            return node
        socket = node.inputs[0]
    return None


def repeat_mapping_of(material):
    feeders = {node_feeding(node.inputs["Vector"]) for node in image_nodes_of(material)}
    mapping = next(iter(feeders), None)
    if len(feeders) != 1 or mapping is None or mapping.type != "MAPPING":
        raise RuntimeError(f'"{material.name}" must feed all its images from one Mapping node on the UVs')
    driven = [socket for socket, _ in UNPLACED if mapping.inputs[socket].is_linked]
    if driven:
        raise RuntimeError(f'"{material.name}" must set its Mapping {", ".join(driven)} on the node itself')
    return mapping


def keep_render_uvs(mesh):
    rendered = next(layer.name for layer in mesh.uv_layers if layer.active_render)
    for name in [layer.name for layer in mesh.uv_layers if layer.name != rendered]:
        mesh.uv_layers.remove(mesh.uv_layers[name])


def repeat_uvs(mesh, mapping):
    placed = Matrix.LocRotScale(
        Vector(mapping.inputs["Location"].default_value),
        Euler(mapping.inputs["Rotation"].default_value),
        Vector(mapping.inputs["Scale"].default_value),
    )
    for corner in mesh.uv_layers[0].data:
        corner.uv = (placed @ Vector((corner.uv.x, corner.uv.y, 0.0))).to_2d()


def gather_boards(mesh, rows, kept):
    corners = mesh.uv_layers[0].data
    by_parity = [[row for row in range(kept) if row % 2 == parity] for parity in (0, 1)]
    for polygon in mesh.polygons:
        row = math.floor(sum(corners[loop].uv.y for loop in polygon.loop_indices) / polygon.loop_total * rows)
        same = by_parity[row % 2]
        moved = same[(row // 2) % len(same)]
        for loop in polygon.loop_indices:
            corners[loop].uv.y += (moved - row) / rows


def crop_uvs(mesh, crop):
    for corner in mesh.uv_layers[0].data:
        corner.uv = (corner.uv.x / crop[0], corner.uv.y / crop[1])


def tile_length(mesh):
    corners = mesh.uv_layers[0].data
    surface = sum(polygon.area for polygon in mesh.polygons)
    covered = sum(uv_area([corners[loop].uv for loop in polygon.loop_indices]) for polygon in mesh.polygons)
    return math.sqrt(surface / covered)


def uv_area(points):
    pairs = zip(points, [*points[1:], points[0]])
    return abs(sum(a.x * b.y - b.x * a.y for a, b in pairs)) / 2


def bake_tile(scene, material, length, name, folder):
    flat = material.copy()
    flat.displacement_method = "BUMP"
    mapping = repeat_mapping_of(flat)
    for socket, value in UNPLACED:
        mapping.inputs[socket].default_value = value
    images = image_nodes_of(flat)
    for node in images:
        feeds_height = any(link.to_node.type == "DISPLACEMENT" for link in node.outputs["Color"].links)
        node.interpolation = "Linear" if feeds_height else "Closest"
    size = max((tuple(node.image.size) for node in images), key=lambda each: each[0] * each[1])
    plane = tile_plane(scene, length, flat)
    tree.show_only(scene, plane)
    tree.select_only(plane)
    surface = tree.principled_surface_of(flat.node_tree)
    target = flat.node_tree.nodes.new("ShaderNodeTexImage")
    baked = {}
    if "normal" in TEXTURES[name]:
        target.image = baked["normal"] = tree.new_map(f"{name}_normal_tile", size, folder)
        tree.bake(scene, target, "NORMAL", TILE_SAMPLES, False, 0.0, 0.0)
    glow = flat.node_tree.nodes.new("ShaderNodeEmission")
    output = next(node for node in flat.node_tree.nodes if node.type == "OUTPUT_MATERIAL" and node.is_active_output)
    flat.node_tree.links.new(glow.outputs["Emission"], output.inputs["Surface"])
    for socket, label in SOCKET_MAPS:
        if not surface.inputs[socket].is_linked:
            continue
        target.image = baked[label] = tree.new_map(f"{name}_{label}_tile", size, folder, is_data=socket != "Base Color")
        flat.node_tree.links.new(surface.inputs[socket].links[0].from_socket, glow.inputs["Color"])
        tree.bake(scene, target, "EMIT", TILE_SAMPLES, False, 0.0, 0.0)
    bpy.data.objects.remove(plane)
    return finished_maps(baked, name, folder)


def finished_maps(baked, name, folder):
    width_share, height_share = TILE_CROPS.get(name, (1.0, 1.0))
    cropped = {}
    for label, image in baked.items():
        pixels = pixels_of(image)
        height, width = pixels.shape[:2]
        cropped[label] = pixels[: round(height * height_share), : round(width * width_share)]
    if name in GRAIN_ONLY:
        for label, pixels in cropped.items():
            pixels[..., :3] += pixels[..., :3].mean(axis=(0, 1)) - blurred_around(pixels[..., :3], GRAIN_BLUR_PIXELS)
            np.clip(pixels, 0, 1, out=pixels)
    if name in RELIEF_SHADED:
        cropped["base_color"][..., :3] *= relief_shade(cropped["normal"])[..., None]
    if PACKED_MAP in TEXTURES[name]:
        packed = np.ones_like(cropped["roughness"])
        packed[..., 1] = cropped["roughness"][..., 0]
        packed[..., 2] = cropped["metallic"][..., 0]
        cropped[PACKED_MAP] = packed
    return {
        label: saved_map(f"{name}_{label}", pixels, folder, is_data=label != "base_color")
        for label, pixels in cropped.items()
    }


def blurred_around(pixels, radius):
    kept = np.ones(pixels.shape[:2])
    for axis in (0, 1):
        waves = np.fft.fftfreq(pixels.shape[axis]) * 2 * math.pi * radius
        kept = kept * np.exp(-(waves**2) / 2).reshape((-1, 1) if axis == 0 else (1, -1))
    return np.fft.ifft2(np.fft.fft2(pixels, axes=(0, 1)) * kept[..., None], axes=(0, 1)).real


def relief_shade(normal):
    tilt = np.hypot(normal[..., 0] * 2 - 1, normal[..., 1] * 2 - 1)
    soft = tilt
    for axis in (0, 1):
        steps = range(-RELIEF_SPREAD_PIXELS, RELIEF_SPREAD_PIXELS + 1)
        soft = sum(np.roll(soft, step, axis) for step in steps) / len(steps)
    return np.clip(1 - RELIEF_STRENGTH * (tilt + soft) / 2, RELIEF_DARKEST, 1)


def tile_plane(scene, length, material):
    mesh = bpy.data.meshes.new("tile")
    mesh.from_pydata([(u * length, v * length, 0) for u, v in TILE_CORNERS], [], [(0, 1, 2, 3)])
    layer = mesh.uv_layers.new(name=TILE_UV_NAME)
    for corner, uv in zip(layer.data, TILE_CORNERS):
        corner.uv = uv
    mesh.materials.append(material)
    return tree.linked_at_origin(scene, "tile", mesh)


def texture_options(exported):
    names = texture_names_in(exported)
    wanted = {f"{piece}_{label}": setting for piece, maps in TEXTURES.items() for label, setting in maps.items()}
    missing = sorted(set(wanted) - names)
    if missing:
        raise RuntimeError(f"The export holds no texture named {', '.join(missing)}")
    return [option for name, setting in wanted.items() for option in ("--override", f"{name}={setting}")]


def texture_names_in(glb):
    data = Path(glb).read_bytes()
    length = int.from_bytes(data[12:16], "little")
    document = json.loads(data[20 : 20 + length])
    return {image["name"] for image in document.get("images", [])}


def report(pieces, colliders, output_path, player_scale):
    return {
        "output": str(output_path),
        "bytes": Path(output_path).stat().st_size,
        "playerScale": round(player_scale, 4),
        "triangles": {piece.name: tree.triangle_count(piece.data) for piece in [*pieces, *colliders]},
        "boundsInMeters": {piece.name: bounds_of(piece.data) for piece in [*pieces, *colliders]},
    }


def bounds_of(mesh):
    spans = list(zip(*(vertex.co for vertex in mesh.vertices)))
    return {"min": [round(min(span), 3) for span in spans], "max": [round(max(span), 3) for span in spans]}


def script_arguments():
    parser = argparse.ArgumentParser(prog="export_environment")
    parser.add_argument("--output", default=OUTPUT_PATH)
    parser.add_argument("--maps-folder", default=None)
    given = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    return parser.parse_args(given)


if __name__ == "__main__":
    options = script_arguments()
    print("EXPORT", json.dumps(export_environment(options.output, options.maps_folder)))
