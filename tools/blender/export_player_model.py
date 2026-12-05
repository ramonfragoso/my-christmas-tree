import json
import struct
import subprocess
import sys
import tempfile
from pathlib import Path

import bpy
from mathutils import Vector

PROJECT_ROOT = Path(__file__).resolve().parents[2]

OUTPUT_PATH = PROJECT_ROOT / "public" / "models" / "player.glb"

PLAYER_HEIGHT = 1.6

ROOT_NODE_NAME = "player"

HEAD_OBJECT_NAME = "head"

UNLIT_BASE_COLOR = [0, 0, 0, 1]

NOT_METAL = 0

MATTE = 1

GLB_HEADER = "<4sII"

GLB_CHUNK_HEADER = "<I4s"

GLB_HEADER_SIZE = 12

GLB_CHUNK_HEADER_SIZE = 8

GLB_ALIGNMENT = 4

GLB_VERSION = 2


def export_player_model(output_path=OUTPUT_PATH):
    chosen = bpy.context.selected_objects
    meshes = [obj for obj in chosen if obj.type == "MESH"]
    if not any(obj.name == HEAD_OBJECT_NAME for obj in meshes):
        raise RuntimeError(
            f'Select the Player Model with its "{HEAD_OBJECT_NAME}" mesh before exporting; '
            f"selected now: {sorted(obj.name for obj in chosen)}"
        )
    low, high = bounds_of(meshes)
    scale = PLAYER_HEIGHT / (high.z - low.z)
    with tempfile.TemporaryDirectory(prefix="player-model-") as work:
        exported = Path(work) / "exported.glb"
        fitted = Path(work) / "fitted.glb"
        export_selection(exported)
        document, binary = read_glb(exported)
        stand_on_feet(document, scale, low.z)
        light_emission_only_materials(document)
        write_glb(fitted, document, binary)
        compress(fitted, Path(output_path))
    return report(meshes, scale, low.z, document, output_path)


def bounds_of(objects):
    depsgraph = bpy.context.evaluated_depsgraph_get()
    points = []
    for obj in objects:
        evaluated = obj.evaluated_get(depsgraph)
        mesh = evaluated.to_mesh()
        points.extend(obj.matrix_world @ vertex.co for vertex in mesh.vertices)
        evaluated.to_mesh_clear()
    low = Vector(tuple(min(point[axis] for point in points) for axis in range(3)))
    high = Vector(tuple(max(point[axis] for point in points) for axis in range(3)))
    return low, high


def export_selection(path):
    bpy.ops.export_scene.gltf(
        filepath=str(path),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_vertex_color="NONE",
        export_all_vertex_colors=False,
        export_animations=False,
        export_skins=True,
        export_cameras=False,
        export_lights=False,
        export_extras=False,
    )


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


def report(meshes, scale, feet_height, document, output_path):
    def in_game(point):
        return [round(point.x * scale, 4), round((point.z - feet_height) * scale, 4), round(-point.y * scale, 4)]

    sizes = {}
    for obj in meshes:
        low, high = bounds_of([obj])
        game_low, game_high = in_game(low), in_game(high)
        sizes[obj.name] = {
            "min": [min(game_low[axis], game_high[axis]) for axis in range(3)],
            "max": [max(game_low[axis], game_high[axis]) for axis in range(3)],
        }
    low, high = bounds_of(meshes)
    return {
        "output": str(output_path),
        "scale": round(scale, 6),
        "blender_height": round(high.z - low.z, 4),
        "height": round((high.z - low.z) * scale, 4),
        "width": round((high.x - low.x) * scale, 4),
        "depth": round((high.y - low.y) * scale, 4),
        "nodes": [node.get("name") for node in document["nodes"]],
        "bounds": sizes,
    }


if __name__ == "__main__":
    print(json.dumps(export_player_model(), indent=2))
    sys.stdout.flush()
