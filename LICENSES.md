# Third-party assets

None. The game uses no external images, sounds, fonts, libraries or frameworks.
- Graphics are drawn at runtime with the browser canvas (original code).
- Sound effects are generated at runtime with the Web Audio API (original code).
- Text uses the player's system fonts.
- The icon (`public/icon.svg`) is an original drawing.
The only development dependency is Cloudflare `wrangler` (Apache-2.0 / MIT), used for deploying; it is not shipped to players.

## three.js (3D preview only)
public/vendor/three.module.min.js, version 0.160.0, MIT License, (c) 2010-2023 three.js authors. Full text: public/vendor/three.LICENSE.txt. Used only by public/3d.html and public/r3d.js. All 3D shapes and textures are generated in code; no external model or texture files.

## 3D models (3D preview only, public/models/)
All three are by Quaternius, marked "Public Domain (CC0)" on their poly.pizza pages (checked 2026-11-29). CC0 needs no credit, but credit is given here anyway. Files were trimmed (unused animations removed, via gltf-transform) and are otherwise unmodified. Colors are tinted at run time in code.
- soldier.glb: "Character Soldier", https://poly.pizza/m/PpLF4rt4ah (hero, with weapon meshes)
- zombieA.glb: "Zombie", https://poly.pizza/m/VlXjG0N8Eg (walker, runner, brute, crawler, boss)
- zombieB.glb: "Zombie", https://poly.pizza/m/JoBvxIUpZP (bloater, spitter, some walkers)
Loader code public/vendor/GLTFLoader.js, BufferGeometryUtils.js and SkeletonUtils.js comes from three.js 0.160.0 (MIT, same license file).
Not used: Mixamo assets (excluded on purpose), and unverified small-author packs.
The code-made shapes remain as a fallback: add ?primitives to /3d.html to use them, or they show if the model files fail to load.

v7b/c/d: no new third-party assets. New monsters, heroes, weapons and effects are code-made on the existing CC0 Quaternius models (tinted by shader).
