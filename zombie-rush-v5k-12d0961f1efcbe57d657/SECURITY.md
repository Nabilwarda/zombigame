# Security notes (read before selling this to a client)

## What is protected

- Passwords: PBKDF2-SHA256, 100,000 iterations, random salt per user. Never stored or logged in plain text.
- Sessions: random 256-bit token in an HttpOnly, Secure, SameSite cookie. Only a hash of the token is stored. 30 days for players, 8 hours for admin. Changing a password signs out the other devices. A ban signs the player out everywhere.
- Coins, upgrades, weapon levels and bans live in the database. The browser cannot set them. Buying an upgrade is checked and paid on the server in one atomic step (no double spend).
- Run limits: coins, kills, waves and score a run can add are capped by the real elapsed time since the run started on the server. A modified client can only claim what a very good player could earn in that time. Measured: the test bot earns at most about 4 coins per second; the server allows 10.
- Rate limiting: login (per IP+name and per name), registration (per IP), admin login (per IP), run and password changes. Limits are stored in the database.
- Input checks: usernames 3-20 of letters, digits, `. _ -`; passwords 6-100 chars; request size limited; all database queries use bound parameters (no SQL injection); admin page builds the screen with text nodes only (no HTML injection).
- CSRF: every write needs a custom header and a JSON body; cookies are SameSite. No CORS headers are sent by the API.
- Admin: secret address plus a password (compared in constant time), separate admin session cookie limited to `/api/admin`, every action in the audit log, failed logins logged. The page is served with `noindex`.
- Headers: strict Content-Security-Policy (no third-party scripts at all), HSTS, no framing, no referrer, no sensor permissions. No analytics, no cookies besides the login cookie.

## Limits (stated plainly)

1. The game runs in the player's browser, so it cannot be made 100% cheat-proof. A determined cheater can still inflate their best score and earn coins at the maximum plausible speed. Only a game simulated on a server could stop that. Do not run real-money prizes or rankings on top of this without adding that.
2. Best score is only loosely validated (capped by time). Do not use it as a verified leaderboard.
3. No email. Password recovery is done by the admin. Anyone who forgets a password needs you.
4. The admin has one shared password (no two-factor). Use a long random password. You can add Cloudflare Access (free for up to 50 users) in front of the admin address for two-factor login.
5. Rate limits are per IP. Players behind one shared network share a limit. Add a Cloudflare WAF rate-limit rule on `/api/*` for extra protection against floods.
6. D1 is a single-region database on Cloudflare's free plan limits (see Cloudflare's pricing page). Check the current limits before launching to many players.
7. Privacy: the game stores usernames, password hashes and progress. IP addresses appear in short-lived rate-limit counters and in audit entries for admin logins. Add a privacy policy and terms before selling or launching publicly. Laws differ by country; this file is not legal advice.
8. Art is drawn by code and sound is synthesized. It is clean but not studio quality.

Note (3D preview): the player CSP also allows blob: in img-src and connect-src, because the 3D model loader turns embedded textures into blob URLs. Scripts are still limited to 'self'. The 3D flag is an external file (public/flag3d.js), so there is no inline script. The admin page CSP is unchanged.
