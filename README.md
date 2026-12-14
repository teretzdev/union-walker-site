# union-walker-site

Union Crawler 3D site (three.js): the exterior, the bridge, the cantina and the
mech bay, with hotspot markers and an orbit camera.

Live site: https://teretzdev.github.io/union-walker-site/

Zip of the same files: https://teretzdev.github.io/union-walker-site/union-walker.zip

A link can open a room straight away: add `#interior`, `#cantina`, `#mechbay`
or `#cutaway` to the address. The address follows the room as you click, so a
link is always shareable.

The link shows a card when it is pasted into a chat or a mail: `social.png` is
the 1200x630 image, `favicon.svg` is the tab icon.

GitHub Pages serves the root of `main` as plain files. There is no build step:
`.nojekyll` stops Jekyll from processing the folder, and `index.html` loads
`src/main.js` as an ES module.

The three.js files in `vendor/three/` are minified with esbuild. To refresh them
after a three.js upgrade, run esbuild on the npm build of the same version:

    npx esbuild three.core.js --format=esm --minify --outfile=vendor/three/three.core.js
    npx esbuild three.module.js --format=esm --minify --outfile=vendor/three/three.module.js

CI runs `node scripts/check.mjs` on every push: it fails if a file the page asks
for is missing, if a path starts at the server root, and it prints the weight.

## Source of truth

`main` in this repo is the source of truth for the site. The game lives in
https://github.com/teretzdev/salvage-union-play-table and imports the model
builders it needs from its own copy.

## Cost of a room

A room costs one draw per material, not one per prop: each room is baked once
at load (`src/merge.js`), and the hull, the deck town and the other two rooms
are not drawn while you stand inside.

The legs are in `src/crawler.js`.
