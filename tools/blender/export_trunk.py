import argparse
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix

PROJECT_ROOT = Path(__file__).resolve().parents[2]

sys.path.insert(0, str(Path(__file__).resolve().parent))

import export_tree as tree

OUTPUT_PATH = PROJECT_ROOT / "public" / "models" / "trunk.glb"

TRUNK_SOURCE = "trunk_sculpt"

TRUNK_NODE_NAME = "trunk"

PLAYER_ARMATURE = "player_rig"

PLAYER_HEIGHT_PARTS = ("body", "head", "ears", "hair")

GAME_SCALE_PROPERTY = "game_scale"

PLAYER_HEIGHT = 1.6

GAME_LEVEL = 4

COLOR_MAP_SIZE = (3072, 3072)

NORMAL_MAP_SIZE = (3072, 3072)

ROUGHNESS_MAP_SIZE = (2048, 2048)

OCCLUSION_MAP_SIZE = (2048, 2048)

TRUNK_CAGE = 0.06

TRUNK_RAY = 0.2

SURFACE_SAMPLES = 16

NORMAL_SAMPLES = 4

DEFAULT_OCCLUSION_SAMPLES = 64

DEFAULT_OCCLUSION_DISTANCE_METERS = 1.5

UV_ANGLE_LIMIT = math.radians(66)

UV_ISLAND_MARGIN = 0.01

TUNING_PATH = PROJECT_ROOT / "public" / "tuning.json"

DEFAULT_LAYOUT = {
    "Trunk.scale": 0.4,
    "Tree.scale": 1.0,
    "Tree.hemHeight": 1.0,
    "Tree.levelSize": 3.25,
    "Tree.levelSpacing": 1.0,
}

LEVEL_SQUASH = 0.854

SHADING_LEVELS = 2

FLOOR_HALF_SIZE_METERS = 30.0

NEIGHBOUR_TURNS = 3


def export_trunk(
    output_path=OUTPUT_PATH,
    occlusion_samples=DEFAULT_OCCLUSION_SAMPLES,
    occlusion_distance=DEFAULT_OCCLUSION_DISTANCE_METERS,
    maps_folder=None,
):
    if not bpy.app.background:
        raise RuntimeError(
            "Run the export headless, on a saved file: "
            "blender -b <file.blend> --python tools/blender/export_trunk.py"
        )
    scene = bpy.context.scene
    source = tree.required_mesh(TRUNK_SOURCE)
    level_source = tree.required_mesh(tree.LEVEL_SOURCE)
    player_scale = player_scale_of(scene)
    shrink_to_authored_size(source)
    tree.evaluate_only(scene, source, level_source)
    detailed = sculpt_copy(source, scene, TRUNK_NODE_NAME + "_detailed", render_level(source))
    trunk = sculpt_copy(source, scene, TRUNK_NODE_NAME, GAME_LEVEL)
    unwrap(trunk)
    detailed.data.materials.clear()
    detailed.data.materials.append(source.active_material)
    layout = game_layout()
    meters = 1.0 / player_scale
    trunk_meters = meters / layout["Trunk.scale"]
    into_world = Matrix.Translation((source.matrix_world.translation.x, source.matrix_world.translation.y, 0.0)) @ Matrix.Scale(
        trunk_meters, 4
    )
    occluders = shading_levels(scene, level_source, into_world, layout) + [floor_under(scene, into_world)]
    with tree.work_folder(maps_folder) as work:
        folder = Path(work)
        maps = {
            "color": tree.new_map(TRUNK_NODE_NAME + "_color", COLOR_MAP_SIZE, folder, is_data=False),
            "roughness": tree.new_map(TRUNK_NODE_NAME + "_roughness", ROUGHNESS_MAP_SIZE, folder),
            "normal": tree.new_map(TRUNK_NODE_NAME + "_normal", NORMAL_MAP_SIZE, folder),
            "occlusion": tree.new_map(TRUNK_NODE_NAME + "_occlusion", OCCLUSION_MAP_SIZE, folder),
        }
        tree.prepare_bake(scene, occlusion_distance * trunk_meters)
        targets = tree.give_bake_material(TRUNK_NODE_NAME, [trunk], maps, tuple(maps))
        tree.show_only(scene, detailed, trunk)
        tree.select_only(detailed, trunk)
        tree.bake(scene, targets["color"], "DIFFUSE", SURFACE_SAMPLES, True, TRUNK_CAGE, TRUNK_RAY, {"COLOR"})
        tree.bake(scene, targets["roughness"], "ROUGHNESS", SURFACE_SAMPLES, True, TRUNK_CAGE, TRUNK_RAY)
        tree.bake(scene, targets["normal"], "NORMAL", NORMAL_SAMPLES, True, TRUNK_CAGE, TRUNK_RAY)
        flatten_inward(maps["normal"])
        occlusion = tree.bake_turned_occlusion(
            scene, trunk, targets["occlusion"], occluders, occluders[:SHADING_LEVELS], occlusion_samples, turn_in_world
        )
        tree.store_pixels(maps["occlusion"], occlusion)
        for image in maps.values():
            image.save()
        to_game = Matrix.Scale(player_scale, 4) @ Matrix.Translation(
            (-source.matrix_world.translation.x, -source.matrix_world.translation.y, 0.0)
        )
        trunk.data.transform(to_game @ trunk.matrix_world)
        trunk.data.update()
        trunk.matrix_world = Matrix.Identity(4)
        tree.dress(
            trunk,
            TRUNK_NODE_NAME,
            None,
            None,
            tree.NOT_METAL,
            normal=maps["normal"],
            occlusion=maps["occlusion"],
            color_map=maps["color"],
            roughness_map=maps["roughness"],
        )
        trunk.data.materials[0].use_backface_culling = False
        tree.select_only(trunk)
        exported = folder / "exported.glb"
        tree.export_selection(exported)
        tree.compress(exported, Path(output_path))
    return report(trunk, detailed, output_path, player_scale)


def render_level(source):
    return next(modifier.render_levels for modifier in source.modifiers if modifier.type == "MULTIRES")


def sculpt_copy(source, scene, name, level):
    draft = source.copy()
    draft.data = source.data.copy()
    scene.collection.objects.link(draft)
    draft.hide_viewport = False
    for modifier in draft.modifiers:
        if modifier.type == "MULTIRES":
            modifier.levels = level
    mesh = tree.evaluated_mesh_of(draft)
    bpy.data.objects.remove(draft)
    mesh.shade_smooth()
    copy = tree.linked_at_origin(scene, name, mesh)
    copy.matrix_world = source.matrix_world.copy()
    return copy


def unwrap(trunk):
    mesh = trunk.data
    for layer in list(mesh.uv_layers):
        mesh.uv_layers.remove(layer)
    layer = mesh.uv_layers.new(name=tree.BAKE_UV_NAME)
    layer.active_render = True
    tree.select_only(trunk)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=UV_ANGLE_LIMIT, island_margin=UV_ISLAND_MARGIN)
    bpy.ops.object.mode_set(mode="OBJECT")


def shrink_to_authored_size(source):
    spot = source.matrix_world.translation
    axis = Matrix.Translation((spot.x, spot.y, 0.0))
    shrink = Matrix.Scale(1.0 / source.get(GAME_SCALE_PROPERTY, 1.0), 4)
    source.matrix_world = axis @ shrink @ axis.inverted() @ source.matrix_world
    bpy.context.view_layer.update()


def player_scale_of(scene):
    armature = bpy.data.objects.get(PLAYER_ARMATURE)
    if armature is None:
        raise RuntimeError(f'The file has no "{PLAYER_ARMATURE}" to measure the Player Model by')
    heights = [
        (part.matrix_world @ vertex.co).z
        for part in armature.children
        if part.type == "MESH" and part.name in PLAYER_HEIGHT_PARTS
        for vertex in part.data.vertices
    ]
    return PLAYER_HEIGHT / (max(heights) - min(heights))


def game_layout():
    saved = json.loads(TUNING_PATH.read_text()) if TUNING_PATH.exists() else {}
    return {key: float(saved.get(key, fallback)) for key, fallback in DEFAULT_LAYOUT.items()}


def shading_levels(scene, level_source, into_world, layout):
    draft = tree.draft_with_level_uvs(level_source, scene)
    tree.without_wrinkles(draft)
    mesh = tree.evaluated_mesh_of(draft)
    bpy.data.objects.remove(draft)
    lowest = min(vertex.co.z for vertex in mesh.vertices)
    height = max(vertex.co.z for vertex in mesh.vertices) - lowest
    mesh.transform(Matrix.Translation((0, 0, -lowest)))
    levels = []
    stacked = 0.0
    for index in range(SHADING_LEVELS):
        size = tree.LEVEL_SHRINK**index
        level = tree.linked_at_origin(scene, f"{tree.LEVEL_NODE_NAME}_shading_{index}", mesh.copy())
        tree_scale = layout["Tree.scale"]
        level["placed"] = (
            tree_scale * (layout["Tree.hemHeight"] + layout["Tree.levelSize"] * stacked),
            tree_scale * layout["Tree.levelSize"] * size,
        )
        level["into_world"] = [list(row) for row in into_world]
        levels.append(level)
        stacked += height * LEVEL_SQUASH * layout["Tree.levelSpacing"] / tree.LEVEL_RISE_DIVISOR * size
    for level in levels:
        turn_in_world(level, 0.0)
    return levels


def turn_in_world(level, turns):
    rise, size = level["placed"]
    level.matrix_world = (
        Matrix(level["into_world"])
        @ Matrix.Translation((0, 0, rise))
        @ Matrix.Rotation(turns * 2 * math.pi, 4, "Z")
        @ Matrix.Diagonal((size, size, size * LEVEL_SQUASH, 1.0))
    )


def floor_under(scene, into_world):
    mesh = bpy.data.meshes.new(TRUNK_NODE_NAME + "_floor")
    half = FLOOR_HALF_SIZE_METERS
    mesh.from_pydata([(-half, -half, 0), (half, -half, 0), (half, half, 0), (-half, half, 0)], [], [(0, 1, 2, 3)])
    floor = tree.linked_at_origin(scene, TRUNK_NODE_NAME + "_floor", mesh)
    floor.matrix_world = into_world
    return floor


def flatten_inward(image):
    pixels = tree.pixels_of(image)
    pixels[pixels[..., 2] < tree.FACING_INWARD_BELOW] = tree.FLAT_NORMAL
    tree.store_pixels(image, pixels)


def report(trunk, detailed, output_path, player_scale):
    heights = [vertex.co.z for vertex in trunk.data.vertices]
    return {
        "output": str(output_path),
        "bytes": Path(output_path).stat().st_size,
        "triangles": tree.triangle_count(trunk.data),
        "bakedFromTriangles": tree.triangle_count(detailed.data),
        "height": round(max(heights) - min(heights), 3),
        "playerScale": round(player_scale, 4),
        "layout": game_layout(),
    }


def parsed_arguments():
    arguments = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser(prog="export_trunk.py")
    parser.add_argument("--ao-samples", type=int, default=DEFAULT_OCCLUSION_SAMPLES)
    parser.add_argument("--ao-distance", type=float, default=DEFAULT_OCCLUSION_DISTANCE_METERS)
    parser.add_argument("--output", type=Path, default=OUTPUT_PATH)
    parser.add_argument("--maps-folder", type=Path, default=None)
    return parser.parse_args(arguments)


if __name__ == "__main__":
    options = parsed_arguments()
    print(
        json.dumps(
            export_trunk(
                output_path=options.output,
                occlusion_samples=options.ao_samples,
                occlusion_distance=options.ao_distance,
                maps_folder=options.maps_folder,
            ),
            indent=2,
        )
    )
    sys.stdout.flush()
