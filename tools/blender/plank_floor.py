import bpy
import numpy as np
from mathutils import Vector

PLANK_GROUP = "plank_variation"

EDGES_PROPERTY = "plank_edges"

TINT_INPUT = "Tint Strength"

JOINT_INPUT = "Joint Darkness"

PLANK_HASH = np.float32(0.618034)

BOARD_HASH = np.float32(0.754878)

MIX_HASH = np.float32(0.569840)

TINT_HASH = np.float32(13.0)

JOINT_LENGTH = 0.004

MINIMUM_SPAN = 1e-5

VERTEX_PRECISION = 4

SHADE_NAME = "shade"

UV_NAME = "UVMap"


def fraction(value):
    return value - np.floor(value)


class PlankLayout:
    def __init__(self, edges, tint, joint):
        self.edges = list(edges)
        self.lows = [self.edges[-1] - 1, *self.edges[:-1]]
        self.widths = [edge - low for edge, low in zip(self.edges, self.lows)]
        self.tint = tint
        self.joint = joint

    def plank_at(self, across):
        tile = int(np.floor(across))
        within = across - tile
        passed = sum(within > edge for edge in self.edges)
        count = len(self.edges)
        low = self.lows[passed] if passed < count else self.edges[-1]
        width = self.widths[passed % count]
        return tile * count + passed, tile + low, width

    def cuts_between(self, start, end):
        low, high = sorted((start, end))
        tiles = range(int(np.floor(low)) - 1, int(np.floor(high)) + 2)
        return [tile + edge for tile in tiles for edge in self.edges if low < tile + edge < high]

    def shift_of(self, plank):
        return float(fraction(np.float32(plank) * PLANK_HASH))

    def board(self, plank, moved):
        row = np.float32(np.floor(moved))
        index = np.float32(plank)
        mixed = index * PLANK_HASH + row * BOARD_HASH + index * row * MIX_HASH
        chance = fraction(mixed)
        picked = int(np.floor(chance * len(self.edges)))
        shade = 1.0 - float(fraction(chance * TINT_HASH)) * self.tint
        if fraction(moved) < JOINT_LENGTH:
            shade *= 1.0 - self.joint
        return self.lows[picked], self.widths[picked], shade


def layout_of(material):
    tree = material.node_tree
    group = next((node for node in tree.nodes if is_plank_group(node)), None)
    if group is None:
        return None
    layout = PlankLayout(
        material[EDGES_PROPERTY],
        group.inputs[TINT_INPUT].default_value,
        group.inputs[JOINT_INPUT].default_value,
    )
    bypass_planks(tree, group)
    return layout


def is_plank_group(node):
    return node.type == "GROUP" and node.node_tree is not None and node.node_tree.name == PLANK_GROUP


def bypass_planks(tree, group):
    for tinted in [link.to_node for link in group.outputs["Shade"].links]:
        relink(tree, tinted.outputs["Vector"], tinted.inputs["Vector"].links[0].from_socket)
        tree.nodes.remove(tinted)
    relink(tree, group.outputs["Vector"], group.inputs["Vector"].links[0].from_socket)
    tree.nodes.remove(group)


def relink(tree, old_output, new_output):
    for target in [link.to_socket for link in old_output.links]:
        tree.links.new(new_output, target)


def lerp(start, end, share):
    return start + (end - start) * share


def bilinear(values, across, along):
    start, end, far_end, far_start = values
    return lerp(lerp(start, end, across), lerp(far_start, far_end, across), along)


def shares_of(cuts, start, end):
    if abs(end - start) < MINIMUM_SPAN:
        return [0.0, 1.0]
    inner = sorted((cut - start) / (end - start) for cut in cuts)
    return [0.0, *[share for share in inner if MINIMUM_SPAN < share < 1 - MINIMUM_SPAN], 1.0]


def screw_order(uvs):
    middle = (min(uv.y for uv in uvs) + max(uv.y for uv in uvs)) / 2
    for first in range(4):
        if uvs[first].y < middle and uvs[(first + 1) % 4].y < middle:
            return [(first + step) % 4 for step in range(4)]
    raise RuntimeError("A plank face does not have two corners on each screw step")


def cells_of(layout, uvs):
    across_start = (uvs[0].x + uvs[3].x) / 2
    across_end = (uvs[1].x + uvs[2].x) / 2
    along_start = (uvs[0].y + uvs[1].y) / 2
    along_end = (uvs[2].y + uvs[3].y) / 2
    across_shares = shares_of(layout.cuts_between(across_start, across_end), across_start, across_end)
    for left, right in zip(across_shares, across_shares[1:]):
        middle = lerp(across_start, across_end, (left + right) / 2)
        plank, plank_low, plank_width = layout.plank_at(middle)
        shift = layout.shift_of(plank)
        start, end = along_start + shift, along_end + shift
        rows = range(int(np.floor(min(start, end))), int(np.floor(max(start, end))) + 2)
        cuts = [mark for row in rows for mark in (row, row + JOINT_LENGTH)]
        along_shares = shares_of(cuts, start, end)
        for near, far in zip(along_shares, along_shares[1:]):
            source_low, source_width, shade = layout.board(plank, lerp(start, end, (near + far) / 2))
            corners = ((left, near), (right, near), (right, far), (left, far))
            placed = []
            for across, along in corners:
                inside = (lerp(across_start, across_end, across) - plank_low) / plank_width
                placed.append((source_low + inside * source_width, lerp(start, end, along)))
            yield corners, placed, shade


def lay_planks(mesh, layout):
    source_uvs = mesh.uv_layers[0].data
    normals = [Vector(corner.vector) for corner in mesh.corner_normals]
    keys, positions, faces, uvs, shades, split_normals, smooth = {}, [], [], [], [], [], []
    for polygon in mesh.polygons:
        if polygon.loop_total != 4:
            raise RuntimeError("The plank floor must be made of quads")
        loops = list(polygon.loop_indices)
        order = screw_order([source_uvs[loop].uv for loop in loops])
        loops = [loops[index] for index in order]
        points = [mesh.vertices[mesh.loops[loop].vertex_index].co.copy() for loop in loops]
        mapped = [source_uvs[loop].uv.copy() for loop in loops]
        for corners, placed, shade in cells_of(layout, mapped):
            face = []
            for (across, along), uv in zip(corners, placed):
                point = bilinear(points, across, along)
                key = tuple(round(axis, VERTEX_PRECISION) for axis in point)
                if key not in keys:
                    keys[key] = len(positions)
                    positions.append(point)
                face.append(keys[key])
                uvs.append(uv)
                shades.append(shade)
                split_normals.append(bilinear([normals[loop] for loop in loops], across, along).normalized())
            faces.append(face)
            smooth.append(polygon.use_smooth)
    return laid_mesh(mesh.name, positions, faces, uvs, shades, split_normals, smooth)


def laid_mesh(name, positions, faces, uvs, shades, normals, smooth):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(positions, [], faces)
    layer = mesh.uv_layers.new(name=UV_NAME)
    for corner, uv in zip(layer.data, uvs):
        corner.uv = uv
    colors = mesh.color_attributes.new(SHADE_NAME, "FLOAT_COLOR", "CORNER")
    for color, shade in zip(colors.data, shades):
        color.color = (shade, shade, shade, 1.0)
    mesh.color_attributes.active_color = colors
    for polygon, is_smooth in zip(mesh.polygons, smooth):
        polygon.use_smooth = is_smooth
    mesh.normals_split_custom_set(normals)
    return mesh
