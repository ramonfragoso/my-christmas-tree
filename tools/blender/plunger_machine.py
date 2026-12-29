import json
import math
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Vector

import export_environment as environment
import export_tree as tree

TUNING_PATH = Path(__file__).resolve().parents[2] / "public" / "tuning.json"

BALL_RADIUS_KEY = "Ball.radius"

HOLE_PER_BALL = 1.06

SHELL = "machine_base"

CUTTER = "machine_iris_cutter"

FRAME = "machine_hole_frame"

GUARDS = "machine_corner_guards"

SCREEN = "machine_screen"

IRIS = "machine_iris"

BLADE = "machine_iris_blade_01"

BODY_METAL = ("machine_edge_mold", FRAME)

STAND_METAL = ("machine_tubulation", "machine_tubulation.001", "machine_tubulation.002", "machine_tubulation.003")

FLOOR_PLANKS = tuple(f"machine_inside_part.{number:03d}" for number in range(3, 8))

PUSHER_PLANKS = tuple(f"machine_inside_part.{number:03d}" for number in (1, 2, 8, 9, 10))

SOURCES = (SHELL, CUTTER, GUARDS, SCREEN, BLADE, *BODY_METAL, *STAND_METAL, *FLOOR_PLANKS, *PUSHER_PLANKS)

PLANK_SOURCES = ("plank", "plank.001", "plank.002")

BOARDS_PIECE = "ground_disc_inner"

BOARD_ROWS_IN_TILE = 10

WALL_SHARE = 0.032

CAVITY_FLOOR = "machine_inside_part.006"

FLOOR_OVERLAP = 0.01

STAND_INTO_WALL = 0.01

CUT_TOLERANCE = 1e-5

MARKER_TRIANGLE = ((0, 0, 0), (0.01, 0, 0), (0, 0.01, 0))

RED_BOARDS_STAND_IN = (0.6, 0.05, 0.05, 1.0)

FOAM_STAND_IN = (0.2, 0.22, 0.25, 1.0)

SCREEN_STAND_IN = (1.0, 1.0, 1.0, 1.0)

LARGEST_SHEAR = 1e-3

PREFIX = "plunger_machine"


def machine_parts(props, scene, sources, looks, player_scale, folder):
    bounds = low, high = props.bounds_of([sources[SHELL].data])
    hole = bpy.data.objects[IRIS].matrix_world.translation.copy()
    frame = props.world_mesh(sources, (FRAME,), keep_uvs=False)
    frame_radius = min(math.hypot(vertex.co.x - hole.x, vertex.co.z - hole.z) for vertex in frame.vertices)
    bpy.data.meshes.remove(frame)
    scale = tuned_ball_radius() * HOLE_PER_BALL / frame_radius
    body = Matrix.Scale(scale, 4)
    stand = stand_placement(props, sources, bounds, scale, player_scale)

    shell = shell_mesh(scene, sources, bounds)
    shell.transform(body)
    guards = props.world_mesh(sources, (GUARDS,))
    environment.repeat_uvs(guards, environment.repeat_mapping_of(sources[GUARDS].active_material))
    guards.transform(body)
    metal = metal_mesh(props, sources, body, stand, player_scale / scale)
    screen = props.world_mesh(sources, (SCREEN,))
    screen.transform(stand)

    whole_low, whole_high = props.bounds_of([shell, guards, metal, screen])
    centered = Matrix.Translation(-(whole_low + whole_high) / 2)
    pieces = []
    for key, mesh, material in (
        ("shell", shell, props.placeholder_material("red_boards", RED_BOARDS_STAND_IN, folder)),
        ("metal", metal, props.placeholder_material("grey_foam", FOAM_STAND_IN, folder)),
        ("guards", guards, looks[props.FOIL]),
        ("screen", screen, props.placeholder_material("screen", SCREEN_STAND_IN, folder)),
    ):
        mesh.transform(centered)
        triangulate(mesh)
        props.only_uvs(mesh, props.KEPT_UV_NAME)
        mesh.materials.clear()
        mesh.materials.append(material)
        pieces.append(tree.linked_at_origin(scene, f"{PREFIX}_{key}", mesh))

    placed = centered @ body
    pieces.append(blade_piece(props, scene, sources, placed, scale, folder))
    pieces.append(marker(scene, f"{PREFIX}_hole", placed @ Matrix.Translation(hole) @ Matrix.Scale(frame_radius, 4)))
    pieces += plank_markers(props, scene, sources, "plank", FLOOR_PLANKS, placed)
    pieces += plank_markers(props, scene, sources, "pusher", PUSHER_PLANKS, placed)
    colliders = {
        "body": box_of(props, sources, BODY_METAL, placed),
        "stand": box_of(props, sources, STAND_METAL, centered @ stand),
    }
    boxes = [props.collider_box(scene, f"{PREFIX}_collider_{key}", box) for key, box in colliders.items()]
    return pieces + boxes, {
        "size": props.rounded(whole_high - whole_low),
        "scale": round(scale, 4),
        "hole_radius": round(frame_radius * scale, 4),
        "hole": props.rounded(placed @ hole),
        "triangles": {piece.name: tree.triangle_count(piece.data) for piece in pieces[:5]},
        "colliders": {key: {"min": props.rounded(box[0]), "max": props.rounded(box[1])} for key, box in colliders.items()},
    }


def triangulate(mesh):
    shape = bmesh.new()
    shape.from_mesh(mesh)
    bmesh.ops.triangulate(shape, faces=shape.faces)
    shape.to_mesh(mesh)
    shape.free()


def tuned_ball_radius():
    return float(json.loads(TUNING_PATH.read_text())[BALL_RADIUS_KEY])


def stand_placement(props, sources, bounds, scale, player_scale):
    low, high = bounds
    stand = props.world_mesh(sources, STAND_METAL, keep_uvs=False)
    guards = props.world_mesh(sources, (GUARDS,), keep_uvs=False)
    stand_low, _ = props.bounds_of([stand])
    guards_low, _ = props.bounds_of([guards])
    bpy.data.meshes.remove(stand)
    bpy.data.meshes.remove(guards)
    held_at = Vector((stand_low.x, low.y, stand_low.z))
    goes_to = Vector((high.x - STAND_INTO_WALL, low.y, guards_low.z)) * scale
    return Matrix.Translation(goes_to) @ Matrix.Scale(player_scale, 4) @ Matrix.Translation(-held_at)


def shell_mesh(scene, sources, bounds):
    low, high = bounds
    side = high.x - low.x
    wall = side * WALL_SHARE
    plank_low = min((sources[CAVITY_FLOOR].matrix_world @ vertex.co).z for vertex in sources[CAVITY_FLOOR].data.vertices)
    cavity_low = Vector((low.x + wall, low.y + wall, plank_low + FLOOR_OVERLAP))
    cavity_high = Vector((high.x - wall, high.y - wall, high.z - wall))
    cavity = box_with_boards(scene, "machine_cavity", cavity_low, cavity_high, low, side)
    shell = tree.linked_at_origin(scene, "machine_shell_draft", sources[SHELL].data.copy())
    for index, cutter in enumerate((cavity, sources[CUTTER])):
        cut = shell.modifiers.new(f"cut_{index}", "BOOLEAN")
        cut.operation = "DIFFERENCE"
        cut.solver = "EXACT"
        cut.object = cutter
    mesh = tree.evaluated_mesh_of(shell)
    bpy.data.objects.remove(shell)
    bpy.data.objects.remove(cavity)
    cut_along_rows(mesh, low, side)
    environment.repeat_uvs(mesh, environment.repeat_mapping_of(sources[SHELL].active_material))
    environment.gather_boards(mesh, *environment.BOARD_ROWS[BOARDS_PIECE])
    environment.crop_uvs(mesh, environment.TILE_CROPS[BOARDS_PIECE])
    return mesh


def box_with_boards(scene, name, low, high, corner, side):
    corners = [Vector((x, y, z)) for x in (low.x, high.x) for y in (low.y, high.y) for z in (low.z, high.z)]
    faces = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([tuple(each) for each in corners], [], faces)
    layer = mesh.uv_layers.new(name="UVMap")
    for polygon in mesh.polygons:
        axis = max(range(3), key=lambda each: abs(polygon.normal[each]))
        across, upward = ((1, 2), (0, 2), (0, 1))[axis]
        for loop in polygon.loop_indices:
            offset = mesh.vertices[mesh.loops[loop].vertex_index].co - corner
            layer.data[loop].uv = (offset[across] / side, offset[upward] / side)
    return tree.linked_at_origin(scene, name, mesh)


def cut_along_rows(mesh, corner, side):
    shape = bmesh.new()
    shape.from_mesh(mesh)
    for axis in (1, 2):
        normal = Vector((0, 0, 0))
        normal[axis] = 1
        for row in range(1, BOARD_ROWS_IN_TILE):
            point = corner + normal * (side * row / BOARD_ROWS_IN_TILE)
            bmesh.ops.bisect_plane(
                shape,
                geom=[*shape.verts, *shape.edges, *shape.faces],
                plane_co=point,
                plane_no=normal,
                dist=CUT_TOLERANCE,
            )
    shape.to_mesh(mesh)
    shape.free()


def metal_mesh(props, sources, body, stand, stand_share):
    body_mesh = props.world_mesh(sources, BODY_METAL)
    stand_mesh = props.world_mesh(sources, STAND_METAL)
    props.scale_uvs(stand_mesh, (stand_share, stand_share))
    body_mesh.transform(body)
    stand_mesh.transform(stand)
    shape = bmesh.new()
    for mesh in (body_mesh, stand_mesh):
        shape.from_mesh(mesh)
        bpy.data.meshes.remove(mesh)
    joined = bpy.data.meshes.new("metal")
    shape.to_mesh(joined)
    shape.free()
    environment.repeat_uvs(joined, environment.repeat_mapping_of(sources[FRAME].active_material))
    return joined


def blade_piece(props, scene, sources, placed, scale, folder):
    blade = sources[BLADE]
    mesh = tree.evaluated_mesh_of(blade)
    mesh.transform(Matrix.Scale(scale, 4))
    props.only_uvs(mesh, props.KEPT_UV_NAME)
    material = environment.new_material(f"{PREFIX}_blade")
    source_image = rock_normal_of(blade.active_material)
    normal = environment.saved_map(f"{PREFIX}_blade_normal", environment.pixels_of(source_image), folder, is_data=True)
    bump = material.node_tree.nodes.new("ShaderNodeNormalMap")
    material.node_tree.links.new(environment.image_node(material, normal).outputs["Color"], bump.inputs["Color"])
    surface = tree.principled_surface_of(material.node_tree)
    material.node_tree.links.new(bump.outputs["Normal"], surface.inputs["Normal"])
    mesh.materials.clear()
    mesh.materials.append(material)
    piece = tree.linked_at_origin(scene, f"{PREFIX}_blade", mesh)
    piece.matrix_world = Matrix.Translation(placed @ blade.matrix_world.translation)
    return piece


def rock_normal_of(material):
    for node in material.node_tree.nodes:
        if node.type == "GROUP":
            for inner in node.node_tree.nodes:
                if inner.type == "TEX_IMAGE" and inner.image is not None:
                    return inner.image
    raise RuntimeError(f'"{material.name}" has no normal image in its node group')


def marker(scene, name, matrix):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(MARKER_TRIANGLE, [], [(0, 1, 2)])
    piece = tree.linked_at_origin(scene, name, mesh)
    piece.matrix_world = matrix
    return piece


def plank_markers(props, scene, sources, key, names, placed):
    planks = [props.world_mesh(sources, (name,), keep_uvs=False) for name in PLANK_SOURCES]
    plank_low, plank_high = props.bounds_of([planks[0]])
    scale = props.PLANK_METERS / max(plank_high.x - plank_low.x, plank_high.y - plank_low.y)
    pieces = []
    for number, name in enumerate(names, start=1):
        part = props.world_mesh(sources, (name,), keep_uvs=False)
        variant = next(index for index, plank in enumerate(planks) if len(plank.vertices) == len(part.vertices))
        low, high = props.bounds_of([planks[variant]])
        matrix = (
            placed
            @ props.affine_between(planks[variant], part)
            @ Matrix.Translation((low + high) / 2)
            @ Matrix.Scale(1 / scale, 4)
        )
        bpy.data.meshes.remove(part)
        piece = marker(scene, f"{PREFIX}_{key}_{number}_{variant + 1}", matrix)
        bpy.context.view_layer.update()
        if max(abs(a - b) for row, kept in zip(matrix, piece.matrix_basis) for a, b in zip(row, kept)) > LARGEST_SHEAR:
            raise RuntimeError(f'"{name}" is sheared, so it cannot reuse its Plank')
        pieces.append(piece)
    for plank in planks:
        bpy.data.meshes.remove(plank)
    return pieces


def box_of(props, sources, names, placed):
    mesh = props.world_mesh(sources, names, keep_uvs=False)
    mesh.transform(placed)
    box = props.bounds_of([mesh])
    bpy.data.meshes.remove(mesh)
    return box
