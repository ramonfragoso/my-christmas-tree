# Viewer state in stores, Tuning in Leva

The first version kept what the viewer chooses (the number of Levels, which Star shows, the chosen Orb, Placing on or off, and a "clear" toggle) as Leva controls, and the Menu wrote them with Leva's setters. We moved all of it into small stores (`valueStore` in `src/events`): `levelCount`, the chosen Star, the chosen Orb and the Orb Placements. The Menu calls their functions and components read them with `use…` hooks. Leva now holds only Tuning: values the developer adjusts, saves to `public/tuning.json` and that the viewer never sees.

## Considered Options

- **Keep Leva as the store.** Rejected: Leva's Save writes every value to `public/tuning.json`, so a developer's chosen Star or Level count would become every viewer's default; the panel is hidden in production, so the "state" lived in a hidden UI; and toggles like the old "clear spheres" (which cleared only on every other click) are a poor fit for actions.
- **A state library (Zustand, Jotai).** Rejected for now: four values need no dependency. `valueStore` is the same `useSyncExternalStore` pattern 6AM uses for its settings, and can be swapped later without touching the Menu.

## Consequences

- Viewer choices reset on reload (as before). Persisting them (for example in `localStorage`, like 6AM's `gameSettings`) goes in the store, not in Leva.
- The Orb size stays Tuning (Leva Orbs `size`): the viewer never changes it.
