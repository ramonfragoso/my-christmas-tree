# Surfaces borrow the Room's textures

A Piece can wear a Surface (Wood, Padding, Gold…). Its maps are the very textures of `environment.glb` that the Room already loads: `src/surfaces/surfaceSources.ts` names the part each Surface takes its material from and how many meters one tile covers. The pattern is laid by the shader from the Piece's size, not by stretching UVs, so resizing a Piece only writes one instance attribute.

## Considered Options

- **Separate texture files for Surfaces.** Rejected for now: the same images would be downloaded and kept in GPU memory twice.
- **World-space (triplanar) mapping.** Rejected: the pattern would run on between neighbouring Pieces, but it would slide over a Piece being moved and ignore how it is turned.

## Consequences

- Changing a Room texture in Blender and exporting again changes every Piece wearing that Surface. Renaming or removing one of those parts breaks its Surface, with a clear error.
- If a tile's real size changes in Blender, `tileMeters` must be changed by hand. Panels are deliberately smaller than in the Dome, where one panel is about 15 m wide.
- A Surface with files of its own later only needs another kind of source; Course files store just its id.
- No flat pattern can meet along all twelve edges of a Box. It runs on around the front and both sides and from the front over the top and underneath; it breaks at one back edge and where the top and underside meet the sides and the back.
