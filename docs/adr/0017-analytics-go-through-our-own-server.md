# Analytics go through our own server

The browser never talks to PostHog and loads no PostHog code. `track` writes entries into the Journal, which posts them to `/api/journal` on the game's own domain; that route checks them, adds the country, browser and device, and sends them on with `posthog-node`. An adblocker sees one small request to the game itself.

## Considered options

- **`posthog-js` behind a rewrite**, as 6AM does: about 52 KB of JavaScript in the page, and filter lists can still recognize the library's requests by their shape behind a proxy.
- **Only what the server sees by itself** (page requests): cannot know the frame rate, falls or how far a Course was played.

## Consequences

- What `posthog-js` does by itself is ours to do: the visitor id and the session id (a UUIDv7 with a 30 minute idle limit), `$pageview`, `$pageleave`, the browser and device from the user agent, and dropping bots.
- Neither id is kept in the browser: each page load is a new visitor, so the game needs no consent banner and cannot tell who came back.
- The country and city come from Vercel's `x-vercel-ip-*` headers, so the visitor's IP address is never sent to PostHog. On another host, or on localhost, there is no country.
- Autocapture, heatmaps, session replay and feature flags are not available.
- The route is public, like any analytics key: it takes only the event names in `JOURNAL_EVENTS`, small flat properties and posts from its own origin, but a determined person can still send made-up events.
