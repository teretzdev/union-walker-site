# union-walker-site

Union Crawler 3D site (three.js): the exterior, the bridge, the cantina and the
mech bay, with hotspot markers and an orbit camera.

Live site: https://teretzdev.github.io/union-walker-site/

Zip of the same files: https://teretzdev.github.io/union-walker-site/union-walker.zip

GitHub Pages serves the root of `main` as plain files. There is no build step:
`.nojekyll` stops Jekyll from processing the folder, and `index.html` loads
`src/main.js` as an ES module.

## Source of truth

`main` in this repo is the source of truth for the site. The same files are
also kept in `docs/` of `teretzdev/union-walker`, which is the game repo.

## Cost of a room

A room costs one draw per material, not one per prop: each room is baked once
at load (`src/merge.js`), and the hull, the deck town and the other two rooms
are not drawn while you stand inside.

The legs are in `src/crawler.js`.
