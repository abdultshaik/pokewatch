# PokéWatch

[Live Website](https://pokewatch-zeta.vercel.app)

PokéWatch is a personal project that makes it easier to navigate the Pokémon anime, figure out what to watch next, and keep track of your progress.

## Features
- Pokémon watch order organized by region and season
- Episode-level progress tracking
- Essential and filler episode labels
- Movies, specials and episode search
- Personal watch statistics and progress backup and recovery

Episode labels are curated fan guidance, not official classifications. PokéWatch does not provide video.

## Screenshots
![Watch-order homepage](docs/screenshots/home.png)

![Indigo League episode checklist](docs/screenshots/series.png)

## Built With
HTML, CSS and JavaScript; Node.js; browser localStorage; and Vercel.

A custom static-site generator builds individual pages from Pokémon episode and series data. Progress is stored locally in the browser, so no account is required. Export a backup before clearing site data or changing browsers.

For more detail, see [Architecture](docs/architecture.md).

## Running Locally
Requires Node.js 22 and Python 3.

```bash
git clone https://github.com/abdultshaik/pokewatch.git
cd pokewatch
node build.mjs
python -m http.server 8080 --directory dist
```

Open http://localhost:8080. On some systems, use `python3` instead of `python`.

## Future Improvements
- Cloud synchronization
- More accurate episode classifications
- Improved accessibility
- Automated testing

## Attribution
PokéWatch is an independent, unofficial fan project and is not affiliated with or endorsed by the Pokémon rights holders. Pokémon and related names and characters are trademarks and copyrights of Nintendo, Creatures Inc., GAME FREAK inc. and their respective owners.
