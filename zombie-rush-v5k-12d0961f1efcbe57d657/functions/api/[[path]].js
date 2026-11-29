// Zombie Rush API: player accounts + admin. Cloudflare Pages Function + D1 (binding DB).
import {
  UPGRADES, WEAPON_MASTERY, HEROES, ABILITY, normHeroes, upgradeCost, hashPassword, verifyPassword, sha256Hex, randomToken,
  safeEqualSecret, validUsername, validPassword, clampInt, safeJson, json, getCookie, tempPassword
} from '../../src/lib.js';

const DAY = 86400000;
const SESSION_TTL = 30 * DAY;
const ADMIN_TTL = 8 * 3600000;

export async function onRequest(ctx) {
  const { request, env } = ctx;
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/api\/?/, '').replace(/\/+$/, '');
  try {
    if (!env.DB) return json({ error: 'server_not_configured' }, 500);
    if (request.method === 'POST') {
      if (request.headers.get('x-requested-with') !== 'zr') return json({ error: 'bad_request' }, 400);
      const ct = request.headers.get('content-type') || '';
      if (!ct.includes('application/json')) return json({ error: 'bad_request' }, 400);
    } else if (request.method !== 'GET') {
      return json({ error: 'method_not_allowed' }, 405);
    }
    const body = request.method === 'POST' ? await readBody(request) : {};
    if (body === null) return json({ error: 'bad_json' }, 400);
    const c = { env, db: env.DB, request, url, body, ip: request.headers.get('cf-connecting-ip') || 'unknown' };

    if (path.startsWith('admin/')) return await adminRoute(c, path.slice(6));
    const routes = { register, login, logout, me, run, 'run/start': runStart, buy, select: selectHero, bonus: claimBonus, password: changePassword, ping: async () => json({ ok: true }) };
    const h = routes[path];
    if (!h) return json({ error: 'not_found' }, 404);
    if (path === 'me' || path === 'run' || path === 'run/start' || path === 'buy' || path === 'select' || path === 'bonus' || path === 'password' || path === 'logout') {
      // GET only for me/ping; POST for the rest
      if ((path === 'me') !== (request.method === 'GET')) return json({ error: 'method_not_allowed' }, 405);
    } else if (path !== 'ping' && request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
    return await h(c);
  } catch (e) {
    console.error('api error', e && e.stack || e);
    return json({ error: 'server_error' }, 500);
  }
}

async function readBody(request) {
  const text = await request.text();
  if (text.length > 20000) return null;
  if (!text) return {};
  try { const v = JSON.parse(text); return v && typeof v === 'object' ? v : null; } catch (e) { return null; }
}

/* ---------- helpers ---------- */
async function rateLimit(db, key, max, windowMs) {
  const now = Date.now();
  const row = await db.prepare('SELECT n, reset_at FROM rate_limits WHERE k=?').bind(key).first();
  if (!row || row.reset_at < now) {
    if (Math.random() < 0.05) await db.prepare('DELETE FROM rate_limits WHERE reset_at<?').bind(now).run();
    await db.prepare('INSERT INTO rate_limits(k,n,reset_at) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=1, reset_at=excluded.reset_at')
      .bind(key, now + windowMs).run();
    return true;
  }
  if (row.n >= max) return false;
  await db.prepare('UPDATE rate_limits SET n=n+1 WHERE k=?').bind(key).run();
  return true;
}
async function audit(db, actor, action, target, detail) {
  await db.prepare('INSERT INTO audit(ts,actor,action,target,detail) VALUES(?,?,?,?,?)')
    .bind(Date.now(), actor, action, target == null ? null : String(target), detail == null ? null : String(detail).slice(0, 500)).run();
}
function cookie(name, value, maxAgeSec, path, sameSite) {
  return `${name}=${value}; HttpOnly; Secure; SameSite=${sameSite || 'Lax'}; Path=${path || '/'}; Max-Age=${maxAgeSec}`;
}
async function newSession(db, userId) {
  const token = randomToken();
  await db.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)')
    .bind(await sha256Hex(token), userId, Date.now() + SESSION_TTL).run();
  return token;
}
async function currentUser(c) {
  const t = getCookie(c.request, 'zr_session');
  if (!t) return null;
  const h = await sha256Hex(t);
  const row = await c.db.prepare(
    'SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?'
  ).bind(h, Date.now()).first();
  if (!row || row.banned) return null;
  return row;
}
function publicUser(u) {
  return {
    username: u.username, coins: u.coins, best: u.best_wave, bestScore: u.best_score, kills: u.kills, runs: u.runs,
    up: safeJson(u.up_json, {}), wl: safeJson(u.wl_json, {}), ch: normHeroes(safeJson(u.ch_json, {})), snap: u.snap_json ? safeJson(u.snap_json, null) : null
  };
}

/* ---------- player routes ---------- */
async function register(c) {
  const { username, password } = c.body;
  if (!validUsername(username)) return json({ error: 'bad_username' }, 400);
  if (!validPassword(password)) return json({ error: 'bad_password' }, 400);
  if (!(await rateLimit(c.db, 'reg:' + c.ip, 8, 3600000))) return json({ error: 'too_many' }, 429);
  const lc = username.toLowerCase();
  const exists = await c.db.prepare('SELECT id FROM users WHERE username_lc=?').bind(lc).first();
  if (exists) return json({ error: 'username_taken' }, 409);
  const now = Date.now();
  const ph = await hashPassword(password);
  let id;
  try {
    const r = await c.db.prepare('INSERT INTO users(username,username_lc,pass_hash,created_at,last_login) VALUES(?,?,?,?,?)')
      .bind(username, lc, ph, now, now).run();
    id = r.meta.last_row_id;
  } catch (e) { return json({ error: 'username_taken' }, 409); }
  const token = await newSession(c.db, id);
  const u = await c.db.prepare('SELECT * FROM users WHERE id=?').bind(id).first();
  return json({ user: publicUser(u) }, 200, { 'set-cookie': cookie('zr_session', token, SESSION_TTL / 1000) });
}
async function login(c) {
  const { username, password } = c.body;
  if (typeof username !== 'string' || typeof password !== 'string') return json({ error: 'bad_login' }, 400);
  const lc = username.toLowerCase().slice(0, 40);
  if (!(await rateLimit(c.db, 'login:' + c.ip + ':' + lc, 10, 600000))) return json({ error: 'too_many' }, 429);
  if (!(await rateLimit(c.db, 'loginu:' + lc, 30, 3600000))) return json({ error: 'too_many' }, 429);
  const u = await c.db.prepare('SELECT * FROM users WHERE username_lc=?').bind(lc).first();
  // always run a hash to keep timing similar
  const ok = u ? await verifyPassword(password, u.pass_hash) : (await hashPassword(password), false);
  if (!u || !ok) return json({ error: 'bad_login' }, 401);
  if (u.banned) return json({ error: 'banned' }, 403);
  await c.db.prepare('UPDATE users SET last_login=? WHERE id=?').bind(Date.now(), u.id).run();
  const token = await newSession(c.db, u.id);
  return json({ user: publicUser(u) }, 200, { 'set-cookie': cookie('zr_session', token, SESSION_TTL / 1000) });
}
async function logout(c) {
  const t = getCookie(c.request, 'zr_session');
  if (t) await c.db.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await sha256Hex(t)).run();
  return json({ ok: true }, 200, { 'set-cookie': cookie('zr_session', '', 0) });
}
async function me(c) {
  const u = await currentUser(c);
  if (!u) return json({ user: null });
  return json({ user: publicUser(u) });
}
// Run lifecycle. The game itself runs in the browser, so the server cannot replay it.
// What the server DOES enforce: coins/kills/waves a run can add are capped by the real
// elapsed time since /run/start, so a tampered client can only claim what a very good
// player could plausibly earn in that time. Spending is fully server-side.
const MAX_COINS_PER_SEC = 10, MAX_KILLS_PER_SEC = 6, SEC_PER_WAVE = 12;
async function runStart(c) {
  const u = await currentUser(c);
  if (!u) return json({ error: 'auth' }, 401);
  if (!(await rateLimit(c.db, 'runstart:' + u.id, 40, 600000))) return json({ error: 'too_many' }, 429);
  const snap = u.snap_json ? safeJson(u.snap_json, null) : null;
  const w0 = c.body.fresh || !snap ? 1 : Math.max(1, snap.wave || 1);
  if (c.body.fresh) await c.db.prepare('UPDATE users SET snap_json=NULL WHERE id=?').bind(u.id).run();
  await c.db.prepare('UPDATE users SET run_started=?, run_wave0=?, run_earned=0, run_kills=0, bonus_amt=0 WHERE id=?').bind(Date.now(), w0, u.id).run();
  return json({ ok: true, startWave: w0 });
}
async function run(c) {
  const u = await currentUser(c);
  if (!u) return json({ error: 'auth' }, 401);
  if (!(await rateLimit(c.db, 'run:' + u.id, 60, 60000))) return json({ error: 'too_many' }, 429);
  if (!u.run_started) return json({ error: 'no_run' }, 409);
  const now = Date.now();
  const elapsed = Math.min(6 * 3600, Math.max(1, (now - u.run_started) / 1000));
  const coinRoom = Math.max(0, Math.floor(elapsed * MAX_COINS_PER_SEC + 60) - u.run_earned);
  const killRoom = Math.max(0, Math.floor(elapsed * MAX_KILLS_PER_SEC + 20) - u.run_kills);
  const earned = Math.min(clampInt(c.body.earned, 0, 1e6), coinRoom);
  const kills = Math.min(clampInt(c.body.kills, 0, 1e6), killRoom);
  const score = Math.min(clampInt(c.body.score, 0, 50000000), Math.floor(elapsed * 400 + 500));
  const maxWave = u.run_wave0 + Math.floor(elapsed / SEC_PER_WAVE) + 1;
  const wave = Math.min(clampInt(c.body.wave, 1, 500), maxWave);
  const final = c.body.final ? 1 : 0;
  let snapSql = 'snap_json', snapArg = [];
  if (c.body.snap === null) { snapSql = 'NULL'; }
  else if (c.body.snap && typeof c.body.snap === 'object') {
    snapSql = '?';
    snapArg = [JSON.stringify({
      wave: Math.min(clampInt(c.body.snap.wave, 1, 500), maxWave),
      hp: c.body.snap.hp == null ? null : clampInt(c.body.snap.hp, 1, 1000),
      score: Math.min(clampInt(c.body.snap.score, 0, 50000000), Math.floor(elapsed * 400 + 500))
    })];
  }
  await c.db.prepare(
    `UPDATE users SET coins=MIN(2000000000, coins+?), kills=kills+?, best_wave=MAX(best_wave,?), best_score=MAX(best_score,?),
     runs=runs+?, run_earned=run_earned+?, run_kills=run_kills+?, snap_json=${snapSql},
     run_started=${final ? 'NULL' : 'run_started'} WHERE id=?`
  ).bind(...[earned, kills, wave, score, final, earned, kills].concat(snapArg).concat([u.id])).run();
  if (final) await c.db.prepare('UPDATE users SET bonus_amt=MIN(run_earned, 100000) WHERE id=?').bind(u.id).run();
  const nu = await c.db.prepare('SELECT * FROM users WHERE id=?').bind(u.id).first();
  return json({ user: publicUser(nu) });
}
async function buy(c) {
  const u = await currentUser(c);
  if (!u) return json({ error: 'auth' }, 401);
  const { kind, k } = c.body;
  if (kind === 'char' || kind === 'ab') return buyHero(c, u, kind, k);
  const table = kind === 'up' ? UPGRADES : kind === 'wl' ? WEAPON_MASTERY : null;
  if (!table || typeof k !== 'string' || !Object.prototype.hasOwnProperty.call(table, k)) return json({ error: 'bad_request' }, 400);
  const col = kind === 'up' ? 'up_json' : 'wl_json';
  const levels = safeJson(u[col], {});
  const lv = levels[k] || 0, def = table[k];
  if (lv >= def.max) return json({ error: 'maxed' }, 400);
  const cost = upgradeCost(def, lv);
  levels[k] = lv + 1;
  // atomic: only succeeds if coins still suffice and level unchanged
  const r = await c.db.prepare(`UPDATE users SET coins=coins-?, ${col}=? WHERE id=? AND coins>=? AND ${col}=?`)
    .bind(cost, JSON.stringify(levels), u.id, cost, u[col]).run();
  if (!r.meta.changes) return json({ error: 'not_enough_coins' }, 400);
  const nu = await c.db.prepare('SELECT * FROM users WHERE id=?').bind(u.id).first();
  return json({ user: publicUser(nu) });
}
// Hero unlock / ability upgrade. Price and ownership are decided here, never by the client.
async function buyHero(c, u, kind, k) {
  if (typeof k !== 'string' || !Object.prototype.hasOwnProperty.call(HEROES, k)) return json({ error: 'bad_request' }, 400);
  const before = u.ch_json || '{}';
  const ch = normHeroes(safeJson(before, {}));
  let cost;
  if (kind === 'char') {
    if (ch.own.includes(k)) return json({ error: 'already_owned' }, 400);
    cost = HEROES[k].price; ch.own.push(k);
  } else {
    if (!ch.own.includes(k)) return json({ error: 'not_owned' }, 400);
    const lv = ch.ab[k], def = ABILITY[k];
    if (lv >= def.max) return json({ error: 'maxed' }, 400);
    cost = upgradeCost(def, lv); ch.ab[k] = lv + 1;
  }
  const r = await c.db.prepare('UPDATE users SET coins=coins-?, ch_json=? WHERE id=? AND coins>=? AND ch_json=?')
    .bind(cost, JSON.stringify(ch), u.id, cost, before).run();
  if (!r.meta.changes) return json({ error: 'not_enough_coins' }, 400);
  const nu = await c.db.prepare('SELECT * FROM users WHERE id=?').bind(u.id).first();
  return json({ user: publicUser(nu) });
}
// "Double coins" reward after a finished run. Only works when the server variable ADS_ENABLED is 1.
// Limit: the server cannot verify that an ad was really watched (that needs the ad network's server-side
// verification). It only guarantees the reward is at most what the run earned, once per run.
async function claimBonus(c) {
  if (c.env.ADS_ENABLED !== '1') return json({ error: 'not_enabled' }, 403);
  const u = await currentUser(c);
  if (!u) return json({ error: 'auth' }, 401);
  if (!(await rateLimit(c.db, 'bonus:' + u.id, 20, 600000))) return json({ error: 'too_many' }, 429);
  const amt = u.bonus_amt | 0;
  if (amt <= 0) return json({ error: 'no_bonus' }, 400);
  const r = await c.db.prepare('UPDATE users SET coins=MIN(2000000000, coins+?), bonus_amt=0 WHERE id=? AND bonus_amt=?').bind(amt, u.id, amt).run();
  if (!r.meta.changes) return json({ error: 'no_bonus' }, 400);
  const nu = await c.db.prepare('SELECT * FROM users WHERE id=?').bind(u.id).first();
  return json({ user: publicUser(nu), bonus: amt });
}
async function selectHero(c) {
  const u = await currentUser(c);
  if (!u) return json({ error: 'auth' }, 401);
  const k = c.body.k;
  if (typeof k !== 'string' || !Object.prototype.hasOwnProperty.call(HEROES, k)) return json({ error: 'bad_request' }, 400);
  if (!(await rateLimit(c.db, 'sel:' + u.id, 60, 60000))) return json({ error: 'too_many' }, 429);
  const ch = normHeroes(safeJson(u.ch_json, {}));
  if (!ch.own.includes(k)) return json({ error: 'not_owned' }, 400);
  ch.sel = k;
  await c.db.prepare('UPDATE users SET ch_json=? WHERE id=?').bind(JSON.stringify(ch), u.id).run();
  const nu = await c.db.prepare('SELECT * FROM users WHERE id=?').bind(u.id).first();
  return json({ user: publicUser(nu) });
}
async function changePassword(c) {
  const u = await currentUser(c);
  if (!u) return json({ error: 'auth' }, 401);
  const { oldPassword, newPassword } = c.body;
  if (!validPassword(newPassword)) return json({ error: 'bad_password' }, 400);
  if (!(await rateLimit(c.db, 'pw:' + u.id, 5, 600000))) return json({ error: 'too_many' }, 429);
  if (!(await verifyPassword(String(oldPassword || ''), u.pass_hash))) return json({ error: 'bad_login' }, 401);
  await c.db.prepare('UPDATE users SET pass_hash=? WHERE id=?').bind(await hashPassword(newPassword), u.id).run();
  const keep = await sha256Hex(getCookie(c.request, 'zr_session') || '');
  await c.db.prepare('DELETE FROM sessions WHERE user_id=? AND token_hash<>?').bind(u.id, keep).run();
  return json({ ok: true });
}

/* ---------- admin ---------- */
async function adminAuthed(c) {
  const t = getCookie(c.request, 'zr_admin');
  if (!t) return false;
  const row = await c.db.prepare('SELECT 1 AS ok FROM admin_sessions WHERE token_hash=? AND expires_at>?')
    .bind(await sha256Hex(t), Date.now()).first();
  return !!row;
}
async function adminRoute(c, sub) {
  const { db, body, url } = c;
  if (!c.env.ADMIN_PASSWORD) return json({ error: 'admin_not_configured' }, 503);
  if (sub === 'login') {
    if (c.request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
    if (!(await rateLimit(db, 'adminlogin:' + c.ip, 6, 600000))) return json({ error: 'too_many' }, 429);
    const ok = await safeEqualSecret(body.password || '', c.env.ADMIN_PASSWORD);
    if (!ok) { await audit(db, 'unknown', 'admin_login_failed', c.ip, null); return json({ error: 'bad_login' }, 401); }
    const token = randomToken();
    await db.prepare('DELETE FROM admin_sessions WHERE expires_at<?').bind(Date.now()).run();
    await db.prepare('INSERT INTO admin_sessions(token_hash,expires_at) VALUES(?,?)').bind(await sha256Hex(token), Date.now() + ADMIN_TTL).run();
    await audit(db, 'admin', 'admin_login', c.ip, null);
    return json({ ok: true }, 200, { 'set-cookie': cookie('zr_admin', token, ADMIN_TTL / 1000, '/api/admin', 'Strict') });
  }
  if (!(await adminAuthed(c))) return json({ error: 'auth' }, 401);
  const idOf = () => clampInt(body.id != null ? body.id : url.searchParams.get('id'), 0, 1e12);
  const getUser = (id) => db.prepare('SELECT * FROM users WHERE id=?').bind(id).first();
  const adminUser = (u) => ({
    id: u.id, username: u.username, coins: u.coins, best: u.best_wave, bestScore: u.best_score, kills: u.kills, runs: u.runs,
    banned: !!u.banned, banReason: u.ban_reason, created: u.created_at, lastLogin: u.last_login,
    up: safeJson(u.up_json, {}), wl: safeJson(u.wl_json, {}), ch: normHeroes(safeJson(u.ch_json, {})), snap: u.snap_json ? safeJson(u.snap_json, null) : null
  });

  if (sub === 'logout') {
    const t = getCookie(c.request, 'zr_admin');
    if (t) await db.prepare('DELETE FROM admin_sessions WHERE token_hash=?').bind(await sha256Hex(t)).run();
    return json({ ok: true }, 200, { 'set-cookie': cookie('zr_admin', '', 0, '/api/admin', 'Strict') });
  }
  if (sub === 'stats') {
    const now = Date.now();
    const a = await db.prepare('SELECT COUNT(*) n, COALESCE(SUM(coins),0) coins, COALESCE(SUM(kills),0) kills, COALESCE(SUM(runs),0) runs, COALESCE(MAX(best_wave),0) bw, COALESCE(SUM(banned),0) banned FROM users').first();
    const d1 = await db.prepare('SELECT COUNT(*) n FROM users WHERE last_login>?').bind(now - DAY).first();
    const n1 = await db.prepare('SELECT COUNT(*) n FROM users WHERE created_at>?').bind(now - DAY).first();
    const w7 = await db.prepare('SELECT COUNT(*) n FROM users WHERE last_login>?').bind(now - 7 * DAY).first();
    return json({ users: a.n, coins: a.coins, kills: a.kills, runs: a.runs, bestWave: a.bw, banned: a.banned, active24h: d1.n, active7d: w7.n, new24h: n1.n });
  }
  if (sub === 'users') {
    const q = (url.searchParams.get('q') || '').toLowerCase().replace(/[%_]/g, '').slice(0, 30);
    const page = clampInt(url.searchParams.get('page') || 0, 0, 100000);
    const sort = { coins: 'coins DESC', created: 'created_at DESC', login: 'last_login DESC', wave: 'best_wave DESC' }[url.searchParams.get('sort')] || 'created_at DESC';
    const rows = await db.prepare(`SELECT * FROM users WHERE username_lc LIKE ? ORDER BY ${sort} LIMIT 26 OFFSET ?`).bind('%' + q + '%', page * 25).all();
    const list = rows.results.slice(0, 25).map(adminUser);
    return json({ users: list, hasMore: rows.results.length > 25 });
  }
  if (sub === 'user') {
    const u = await getUser(idOf());
    return u ? json({ user: adminUser(u) }) : json({ error: 'not_found' }, 404);
  }
  if (sub === 'audit') {
    const page = clampInt(url.searchParams.get('page') || 0, 0, 100000);
    const rows = await db.prepare('SELECT * FROM audit ORDER BY id DESC LIMIT 51 OFFSET ?').bind(page * 50).all();
    return json({ rows: rows.results.slice(0, 50), hasMore: rows.results.length > 50 });
  }
  if (c.request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
  const reason = String(body.reason || '').slice(0, 200);

  if (sub === 'coins') {
    const u = await getUser(idOf());
    if (!u) return json({ error: 'not_found' }, 404);
    const amount = clampInt(body.amount, 0, 1e9);
    const mode = body.mode;
    let nv;
    if (mode === 'add') nv = u.coins + amount;
    else if (mode === 'remove') nv = Math.max(0, u.coins - amount);
    else if (mode === 'set') nv = amount;
    else return json({ error: 'bad_request' }, 400);
    nv = Math.min(nv, 2e9);
    await db.prepare('UPDATE users SET coins=? WHERE id=?').bind(nv, u.id).run();
    await audit(db, 'admin', 'coins_' + mode, u.username, `${u.coins} -> ${nv}${reason ? ' | ' + reason : ''}`);
    return json({ user: adminUser(await getUser(u.id)) });
  }
  if (sub === 'coins-all') {
    const amount = clampInt(body.amount, 1, 1e7);
    const r = await db.prepare('UPDATE users SET coins=MIN(2000000000, coins+?) WHERE banned=0').bind(amount).run();
    await audit(db, 'admin', 'coins_add_all', `${r.meta.changes} users`, `+${amount}${reason ? ' | ' + reason : ''}`);
    return json({ ok: true, users: r.meta.changes });
  }
  if (sub === 'ban') {
    const u = await getUser(idOf());
    if (!u) return json({ error: 'not_found' }, 404);
    const ban = body.banned ? 1 : 0;
    await db.prepare('UPDATE users SET banned=?, ban_reason=? WHERE id=?').bind(ban, ban ? reason : null, u.id).run();
    if (ban) await db.prepare('DELETE FROM sessions WHERE user_id=?').bind(u.id).run();
    await audit(db, 'admin', ban ? 'ban' : 'unban', u.username, reason);
    return json({ user: adminUser(await getUser(u.id)) });
  }
  if (sub === 'reset') {
    const u = await getUser(idOf());
    if (!u) return json({ error: 'not_found' }, 404);
    await db.prepare("UPDATE users SET coins=0,best_wave=0,best_score=0,kills=0,runs=0,up_json='{}',wl_json='{}',ch_json='{}',snap_json=NULL WHERE id=?").bind(u.id).run();
    await audit(db, 'admin', 'reset_progress', u.username, reason);
    return json({ user: adminUser(await getUser(u.id)) });
  }
  if (sub === 'password') {
    const u = await getUser(idOf());
    if (!u) return json({ error: 'not_found' }, 404);
    const temp = tempPassword();
    await db.prepare('UPDATE users SET pass_hash=? WHERE id=?').bind(await hashPassword(temp), u.id).run();
    await db.prepare('DELETE FROM sessions WHERE user_id=?').bind(u.id).run();
    await audit(db, 'admin', 'reset_password', u.username, null);
    return json({ tempPassword: temp });
  }
  if (sub === 'delete') {
    const u = await getUser(idOf());
    if (!u) return json({ error: 'not_found' }, 404);
    if (body.confirm !== u.username) return json({ error: 'confirm_mismatch' }, 400);
    await db.prepare('DELETE FROM sessions WHERE user_id=?').bind(u.id).run();
    await db.prepare('DELETE FROM users WHERE id=?').bind(u.id).run();
    await audit(db, 'admin', 'delete_user', u.username, reason);
    return json({ ok: true });
  }
  return json({ error: 'not_found' }, 404);
}
