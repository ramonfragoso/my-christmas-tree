# Automatic Graphics measure one full frame and predict the rest

On a slow computer the game only ran well with every Graphics Option off and Sharpness on Low, which nobody finds before leaving. So on the first visit the game times a few frames of the Title Shot at full settings, behind the Loading Screen, and picks the Graphics Level from them: what each level costs, as a share of a full frame, was measured once and is kept in `graphicsLevels.ts`.

The shares come from an Intel UHD (gen-9) for the GPU and an RTX 2060 laptop for the CPU, at 1920 × 1080. A full frame took the Intel 131 ms of GPU time, 62 without Soft shading, 52 without Shadows too, 50 without any effect and 27 at low Sharpness.

## Considered options

- **Step down until it is smooth**: turning an effect on or off recompiles the whole scene, 4 to 6 seconds each time even on a fast computer.
- **Time between frames**: it only comes in whole refreshes of the display, and while loading it also counts the Loading Screen's own animation. A trace read 48 ms where the same settings ran at 60 fps moments later. Waiting for the GPU after each frame gives the frame's own cost.
- **A list of GPU names**: browsers give only a vendor and a family, nothing on WebGL, and it says nothing of the CPU, which Shadows load most.
- **A synthetic test before loading**: no recompile, but it would have to stand for a scene it does not draw.

## Consequences

- A fast computer loads about a second longer on the first visit. A slow one recompiles once, but then warms up faster than it did at full.
- The result is kept for 30 days and measured again on another GPU or in a window a quarter bigger. In between, the Options are the way to change it.
- One hand-picked Graphics Option turns the measuring off: the shares only hold for a full frame.
- Nothing is lowered during play.
