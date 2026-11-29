# Zombie Rush

Mobile-first 2D zombie shooter. Drag to move, shooting is automatic, zombie waves, weapon crates, coins, permanent upgrades.
Players have accounts. Coins, upgrades and progress live on the server (Cloudflare D1). An admin panel at a secret address lets you
see players, add or remove coins, ban, reset a password or progress, and read an audit log. In-game coins only: no real payments.

Runs on Cloudflare Pages (free plan is enough to start). English and Arabic. Works on phones, tablets and desktop.

## What is in the folder

- `public/`  the game (index.html = 3D, 2d.html = 2D, game.js, config.js, style.css). No external libraries, no tracking, no analytics.
- `functions/`  the server code (Cloudflare Pages Functions): `api/[[path]].js` (accounts, runs, shop, admin) and `_middleware.js` (security headers, secret admin address).
- `src/`  shared server code. `src/adminHtml.js` is generated from `admin/app.html` by `npm run build:admin` (already built).
- `migrations/`  database tables.
- `wrangler.toml`  Cloudflare settings. You put your database id in it (step 2).
- `SECURITY.md`  what is protected, and the limits, in plain words.
- `LICENSES.md`  third-party assets: none.

## Deploy, step by step (about 15 minutes)

You need Node.js 18+ and a free Cloudflare account. Run all commands inside this folder.

1. Install tools and log in:
       npm install
       npx wrangler login

2. Create the database. Copy the `database_id` it prints into `wrangler.toml` (replace `REPLACE_WITH_YOUR_D1_ID`):
       npx wrangler d1 create zombie-rush-db

3. Create the tables in the real database:
       npx wrangler d1 migrations apply zombie-rush-db --remote

4. Create the Pages project:
       npx wrangler pages project create zombie-rush --production-branch main

5. Make your two secrets. Run this, it prints a secret admin address and a strong admin password. Save both in a password manager:
       node -e "const c=require('crypto');console.log('ADMIN_PATH='+c.randomBytes(12).toString('hex'));console.log('ADMIN_PASSWORD='+c.randomBytes(18).toString('base64url'))"
   Then store them (you will be asked to paste each value). Do it for production and for preview:
       npx wrangler pages secret put ADMIN_PATH --project-name zombie-rush
       npx wrangler pages secret put ADMIN_PASSWORD --project-name zombie-rush
       npx wrangler pages secret put ADMIN_PATH --project-name zombie-rush --env preview
       npx wrangler pages secret put ADMIN_PASSWORD --project-name zombie-rush --env preview
   (If `--env` is not accepted by your wrangler version, add the same two variables in the Cloudflare dashboard:
   Workers & Pages > zombie-rush > Settings > Variables and Secrets, for both Production and Preview, type "Secret".)

6. Deploy a preview first and test it:
       npm run deploy:preview
   Open the preview link it prints. Create an account, play a wave, open the shop.
   Admin panel: `https://<preview-link>/<ADMIN_PATH>`. Sign in with ADMIN_PASSWORD.

7. When you are happy, publish to production:
       npm run deploy:prod
   Game: `https://zombie-rush.pages.dev`. Admin: `https://zombie-rush.pages.dev/<ADMIN_PATH>`.

Check that the D1 binding named `DB` is attached to both Production and Preview (Settings > Bindings). `wrangler.toml` does this on deploy.

## Rebranding for a client

Edit `public/config.js` (title words). Change the colors and texts in `public/game.js`, the icon in `public/icon.svg`, and the page title in `public/index.html`.
Add a custom domain in the Pages project (Custom domains). Cookies are tied to the domain, so tell players to log in again after a domain change.

## Day to day

- Add coins to a player: admin panel > Users > click the player > Coins > Add. Every change is written to the audit log.
- A player forgot their password: admin panel > the player > Reset password. It shows a temporary password once. Send it to the player privately.
  (There is no email, so players cannot reset by themselves.)
- Ban: blocks login and signs the player out everywhere.
- Back up: `npx wrangler d1 export zombie-rush-db --remote --output backup.sql` (do this regularly before you sell the game to a client).

## Local testing

       npm run db:local
       npm run dev
Open the address wrangler prints. Add `?debug` to the game address to use test shortcuts (guest mode only, never needed in production).

## Changing the game rules

Upgrade costs and limits are in two places that must match: `src/lib.js` (server, the real rules) and `UPS` / `WM` in `public/game.js` (what the shop shows).
Run caps (max coins per second a run can claim) are `MAX_COINS_PER_SEC` etc. in `functions/api/[[path]].js`.

## v4 update: heroes and abilities
- New D1 migration `migrations/0002_heroes.sql` (adds `ch_json`). Apply it before deploying: `wrangler d1 migrations apply zombie-rush-db --remote`.
- Heroes: Ranger (free, Dash), Sapper (900 coins, Grenades), Warden (1600 coins, Shockwave). Each ability has 5 levels bought with coins.
- Unlocks, ability levels and the selected hero are saved per account on the server. Prices and ownership are checked server-side (`/api/buy` kinds `char` and `ab`, `/api/select`).
- Ability effects run in the browser, like weapon mastery. The server does not validate them. Coin and kill caps per second still apply.
- All art is code-drawn. No third-party assets added.

## v5: ads (off by default), perks, music
- Nothing ad-related loads or shows until you enable it. `public/ads.js` is a generic adapter with `showRewarded` and `showInterstitial`; paste your network's code there.
- To enable: have an ad network account in the owner's name and the domain approved; allow the network's domains in the Content-Security-Policy in `functions/_middleware.js` (it currently blocks all outside scripts); set `ads.enabled: true` in `public/config.js`; set the server variable `ADS_ENABLED=1`; apply migration `0003_bonus.sql`.
- "Watch ad: double coins" is claimed through `/api/bonus`: once per finished run, at most the coins of that run. The server cannot verify the ad was really watched (needs the network's server-side verification), so a hacked client could claim the bonus without watching. It can never get more than the run's own earnings, once per run.
- Ad networks add tracking. That conflicts with the "no analytics" requirement unless the owner accepts it for the chosen network.
- Test the UI without a network: open the game with `?debug&adsdemo` (fake 1.5 second ad).
- Music and sounds are generated in the browser (Web Audio). No audio files, no licenses.
- Migrations to apply in order: 0002_heroes.sql, 0003_bonus.sql.

## 3D preview (experimental)
3D is now the default at / (index.html). The 2D game is at /2d.html, and the 3D page falls back to it when WebGL or ES modules are missing. Add ?low for low quality, ?primitives for code-made shapes. /3d.html redirects to /.
Quaternius CC0 models load from /models (about 2.1 MB). ?primitives uses the code-made shapes instead.
Works in portrait and landscape. In landscape the 3D game uses a wider field and the menus stay a centered column. The 2D fallback (2d.html) keeps the portrait column only.
