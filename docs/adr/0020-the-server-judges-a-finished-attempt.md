# The server judges a finished Attempt

The game runs in the player's browser, so a time it sends can be made up. The server sees when an Attempt begins and when each Star is reached, by its own clock, and at the end gets the Trail. It ranks the time only if the clocks agree, the Trail starts at the Spawn, never moves faster than the Player can (but for returns to the Spawn or a Checkpoint) and passes every Star when it says it did.

## Considered options

- **A WebSocket for the whole run**: the browser would still be what says where the Player is, so it proves nothing more than a Trail checked once, and every player would hold a connection open.
- **Running the game again on the server from the inputs**: the only real proof, but Rapier, the Player's motion and the frame times would have to match exactly.
- **Trusting the time**: one `curl` would top the Leaderboard.

## Consequences

- Someone can still write a program that fakes a believable Trail, or that plays well. Trails are kept for every time on the Leaderboard, so a suspicious one can be raced, looked at and deleted.
- A connection lost for more than about 5 seconds at the last Star, or 45 at another, leaves the time unranked.
- The limits in `checkTrail.ts` follow the tuning of Walk, Jump and the Level Bounce. Make the Player faster and they must be raised.
- Names are not owned and there are no accounts: a player is a random id in the browser, so a cleared browser is a new player.
- The Leaderboard is never reset. Each time keeps the version of the Course it was set on, in case the lists must be split.
