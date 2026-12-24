# PokéWatch

[Live website](https://pokewatch-zeta.vercel.app)

PokéWatch is an unofficial Pokémon anime watch-order guide and episode progress tracker. It brings seasons, films and selected specials into one timeline so viewers can find their place and continue without keeping a separate checklist.

## Features

Browse the watch-order timeline by region, or explore series, movies and specials. Series pages include episode checklists, viewing labels and next-episode navigation. Search covers titles and episodes, with type and watched-status filters. My Journey summarizes progress, estimates remaining viewing and provides backup and recovery tools.

## Screenshots

![Watch-order home page](docs/screenshots/home.png)

![Indigo League episode checklist](docs/screenshots/series.png)

## Architecture and stack

The site uses HTML, CSS and vanilla JavaScript. A custom Node.js build script uses the built-in filesystem and VM modules to combine data and rendering code, enumerate routes and write an index.html for each path under dist. It copies assets and emits browser scripts, a sitemap and robots.txt. Vercel serves the static output; there is no application server or database. Content changes require a rebuild.

The repository's build.mjs is the generator. src/data.js contains the ordered catalogue; episodes.js, dates.js and guide.js provide episode names, dates and editorial guidance. core.js and shared.js derive records and helpers, render.js produces catalogue and detail markup, and page.js wraps pages with navigation and metadata. src/art holds artwork; docs/screenshots holds README images; dist is generated and ignored.

In the browser, app.js, search.js and journey.js implement interaction. Search indexes catalogue and episode data, normalizes queries and filters by type and watched state; title-prefix matches rank first. This avoids a server-side search service but ships the index to the browser. page.js emits titles, descriptions, canonical URLs and page-specific JSON-LD. The build derives sitemap and robots URLs from SITE_URL and excludes My Journey from the sitemap.

## Repository layout

| Path | Purpose |
| --- | --- |
| `build.mjs` | Static build and route enumeration |
| `src/data.js`, `episodes.js`, `dates.js`, `guide.js` | Catalogue, episode data, dates and guidance |
| `src/core.js`, `shared.js`, `render.js`, `page.js` | Derived records, helpers and page rendering |
| `src/app.js`, `search.js`, `journey.js` | Browser interaction, search and progress |
| `src/style.css`, `src/art/` | Styles and artwork |
| `docs/screenshots/`, `dist/` | README images and generated output |
| `package.json`, `pnpm-lock.yaml`, `vercel.json` | Project and deployment configuration |

## Local development

Clone the repository, install Node.js 22 and Python 3, then run `node build.mjs` from the repository root. Serve the result with `python3 -m http.server 8080 --directory dist` (on Windows, `python` may be the command). Visit http://localhost:8080. Rebuild after source changes; the build defaults SITE_URL to that local address.

## Vercel deployment

Import the repository into Vercel with the Other framework preset, Node.js 22.x, build command `node build.mjs` and output directory `dist`. Set `SITE_URL=https://pokewatch-zeta.vercel.app` for production before deploying. The URL is read at build time, so redeploy after changing it. For a different deployment, set SITE_URL to that site's public URL before building.

## Progress and backups

Progress is stored in browser localStorage under a versioned key and is scoped to the browser and site origin. There are no accounts or cloud sync. Clearing site data, changing browsers or moving domains can leave progress behind. Export a JSON backup from My Journey before making such a change, then import it on the other site or device.

Import validates the file and asks before replacing current progress. The app keeps one local recovery copy before replacement or reset; use Restore previous history if needed. Keep an independent backup because clearing storage also removes the recovery copy. The app warns if storage is unavailable or a write fails.

## Limitations and roadmap

Coverage and labels are curated fan guidance, not official classifications. Streaming, home-video and Japanese episode numbering can differ; search by title when numbers do not match. Specials are selective, and dates refer to U.S. releases. The site does not provide video or automatic cross-device sync. See Guide & sources for the current scope and citations.

Future work could add automated checks for data and generated routes, continue verifying episode information against sources, and expand accessibility and browser testing. These are possible improvements rather than promised features.

## Attribution

PokéWatch is an independent, unofficial fan project and is not affiliated with or endorsed by the Pokémon rights holders. Pokémon and related names and characters are trademarks and copyrights of Nintendo, Creatures Inc., GAME FREAK inc. and their respective owners.