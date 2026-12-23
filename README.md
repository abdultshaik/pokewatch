# PokéWatch
Unofficial Pokémon anime watch guide. Independent fan project. Pokémon belongs to its respective owners. See Guide & sources for attribution.

## Publish
Create a repository with main as the default branch. Commit this folder's contents including .github/workflows/pages.yml. Under Settings > Pages choose GitHub Actions. Under Actions > Publish PokéWatch run the workflow manually if needed. Subsequent pushes to main rebuild the site. Do not commit personal backups.

## Local preview
With Node 22 run node build.mjs then python3 -m http.server 8080 --directory dist and visit http://localhost:8080/. Set SITE_URL when building for another address.

## Privacy and migration
Watch progress is stored in localStorage. No cloud sync or app accounts. GitHub hosts the pages and handles web requests. Export JSON from My Journey on the old site, then import on the new site. Import replaces local progress and keeps one local recovery copy. Keep an independent backup before clearing browser data or moving devices.
