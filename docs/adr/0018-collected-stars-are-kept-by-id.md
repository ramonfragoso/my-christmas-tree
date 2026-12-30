# Collected Stars are kept by id

Collected Course Stars are remembered in the browser for good, through reloads, Restart and the Title Screen, so each Course Star carries a random id in the Course file and the browser keeps one flat list of ids. Keeping their place in the list of Props would have mixed them up whenever a Course is edited, and keeping them for one Play, as Triggers and thrown Plungers are, would have thrown away what the Player collected.

## Consequences

- Copying a Star in the Course Editor gives the copy a new id. Copying a Course file by hand does not: its Stars would count as collected in both.
- Adding a Star to a finished Course switches its Star Stations off again until it is found.
- Restart brings everything back but the Stars. Only Reset Stars in the Options does, for every Course at once.
- Play in the Course Editor starts with nothing collected and never writes to the browser's list.
