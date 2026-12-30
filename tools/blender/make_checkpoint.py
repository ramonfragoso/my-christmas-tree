import argparse
import math
import subprocess
import sys
import tempfile
from pathlib import Path

import bmesh
import bpy

PROJECT_ROOT = Path(__file__).resolve().parents[2]

OUTPUT_PATH = PROJECT_ROOT / "public" / "models" / "checkpoint.glb"

SIDES = 12

SHARP_ANGLE = 35.0

POLE_PROFILE = (
    (0.0, 0.0),
    (0.3, 0.0),
    (0.32, 0.035),
    (0.3, 0.09),
    (0.24, 0.135),
    (0.16, 0.165),
    (0.07, 0.18),
    (0.045, 0.21),
    (0.085, 1.22),
    (0.14, 1.27),
    (0.145, 1.32),
    (0.115, 1.34),
    (0.0, 1.34),
)

BALL_RADIUS = 0.17

BALL_HEIGHT = 1.47

BALL_RINGS = 10

BALL_SEGMENTS = 16

HEIGHT = BALL_HEIGHT + BALL_RADIUS

BASE_TOP = 0.17

BASE_HALF_WIDTH = 0.26

POLE_HALF_WIDTH = 0.11

BLACK_PLASTIC = ((0.012, 0.013, 0.016, 1.0), 0.0, 0.32)

RED_METAL = ((0.45, 0.02, 0.02, 1.0), 0.45, 0.28)


def lowered(z):
    return z - HEIGHT / 2


def material(name, look):
    color, metallic, roughness = look
    made = bpy.data.materials.new(name)
    made.use_nodes = True
    shader = made.node_tree.nodes["Principled BSDF"]
    shader.inputs["Base Color"].default_value = color
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = roughness
    return made


def linked(name, built, worn=None):
    mesh = bpy.data.meshes.new(name)
    bmesh.ops.recalc_face_normals(built, faces=built.faces)
    built.to_mesh(mesh)
    built.free()
    if worn:
        mesh.materials.append(worn)
        mesh.shade_smooth()
        mesh.set_sharp_from_angle(angle=math.radians(SHARP_ANGLE))
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def revolved(profile):
    built = bmesh.new()
    rings = []
    for radius, z in profile:
        if radius == 0.0:
            rings.append([built.verts.new((0.0, 0.0, lowered(z)))])
            continue
        turns = (2 * math.pi * side / SIDES for side in range(SIDES))
        rings.append([built.verts.new((radius * math.cos(a), radius * math.sin(a), lowered(z))) for a in turns])
    for under, over in zip(rings, rings[1:]):
        for side in range(SIDES):
            ahead = (side + 1) % SIDES
            corners = [under[side % len(under)], under[ahead % len(under)], over[ahead % len(over)], over[side % len(over)]]
            built.faces.new(list(dict.fromkeys(corners)))
    return built


def ball():
    built = bmesh.new()
    bmesh.ops.create_uvsphere(built, u_segments=BALL_SEGMENTS, v_segments=BALL_RINGS, radius=BALL_RADIUS)
    bmesh.ops.translate(built, verts=built.verts, vec=(0.0, 0.0, lowered(BALL_HEIGHT)))
    return built


def box(half_width, bottom, top):
    built = bmesh.new()
    bmesh.ops.create_cube(built, size=1.0)
    for vert in built.verts:
        vert.co.x *= half_width * 2
        vert.co.y *= half_width * 2
        vert.co.z = lowered(top if vert.co.z > 0 else bottom)
    return built


def export_checkpoint(output_path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    linked("checkpoint_pole", revolved(POLE_PROFILE), material("checkpoint_plastic", BLACK_PLASTIC))
    linked("checkpoint_ball", ball(), material("checkpoint_metal", RED_METAL))
    linked("checkpoint_collider_base", box(BASE_HALF_WIDTH, 0.0, BASE_TOP))
    linked("checkpoint_collider_pole", box(POLE_HALF_WIDTH, BASE_TOP, HEIGHT))
    with tempfile.TemporaryDirectory() as work:
        plain = Path(work) / "checkpoint.glb"
        bpy.ops.export_scene.gltf(filepath=str(plain), export_format="GLB")
        subprocess.run(
            ["npm", "run", "models:compress", "--", str(plain), str(output_path)],
            cwd=PROJECT_ROOT,
            check=True,
        )


def script_arguments():
    parser = argparse.ArgumentParser(prog="make_checkpoint")
    parser.add_argument("--output", default=OUTPUT_PATH)
    given = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    return parser.parse_args(given)


if __name__ == "__main__":
    export_checkpoint(Path(script_arguments().output).resolve())
