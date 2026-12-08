// Shared server helpers: crypto, validation, game constants.

export const UPGRADES = {
  dmg:    { max: 10, base: 60 },
  hp:     { max: 10, base: 50 },
  rate:   { max: 10, base: 70 },
  time:   { max: 8,  base: 60 },
  coin:   { max: 8,  base: 80 },
  magnet: { max: 6,  base: 40 },
  armor:  { max: 8,  base: 90 }
};
export const WEAPON_MASTERY = {
  pistol:  { max: 5, base: 40 },
  smg:     { max: 5, base: 70 },
  shotgun: { max: 5, base: 70 },
  rifle:   { max: 5, base: 110 },
  laser:   { max: 5, base: 150 },
  rocket:  { max: 5, base: 190 },
  minigun: { max: 5, base: 240 },
  revolver: { max: 5, base: 90 },
  flamer:  { max: 5, base: 130 },
  arc:     { max: 5, base: 170 },
  grenadel: { max: 5, base: 210 },
  sniper:  { max: 5, base: 260 }
};
// Heroes: price to unlock (ranger is free and always owned). Each hero has one ability, levels 0..5.
export const HEROES = { ranger: { price: 0 }, sapper: { price: 900 }, warden: { price: 1600 }, medic: { price: 1200 }, marksman: { price: 2000 }, pyro: { price: 2800 }, ghost: { price: 3600 } };
export const ABILITY = { ranger: { max: 5, base: 60 }, sapper: { max: 5, base: 90 }, warden: { max: 5, base: 120 }, medic: { max: 5, base: 100 }, marksman: { max: 5, base: 130 }, pyro: { max: 5, base: 160 }, ghost: { max: 5, base: 200 } };
export const normHeroes = (raw) => {
  const o = raw && typeof raw === 'object' ? raw : {};
  const own = ['ranger'];
  for (const k of Object.keys(HEROES)) if (k !== 'ranger' && Array.isArray(o.own) && o.own.includes(k)) own.push(k);
  const ab = {};
  for (const k of Object.keys(ABILITY)) { const v = o.ab && Number.isInteger(o.ab[k]) ? o.ab[k] : 0; ab[k] = Math.max(0, Math.min(ABILITY[k].max, v)); }
  const sel = own.includes(o.sel) ? o.sel : 'ranger';
  return { own, sel, ab };
};
// Skins: 'c' = character skin, 'w' = weapon skin. price = default price in EGP (0 = free). The admin can override prices.
// Paid skins are unlocked only when the admin confirms a manual payment order (or grants them). Visuals live in the client.
export const SKINS = {
  c_classic: { k: 'c', price: 0 }, c_desert: { k: 'c', price: 0 }, c_arctic: { k: 'c', price: 0 },
  c_nightops: { k: 'c', price: 49 }, c_crimson: { k: 'c', price: 49 }, c_toxic: { k: 'c', price: 69 },
  c_cyber: { k: 'c', price: 99 }, c_phantom: { k: 'c', price: 129 }, c_gold: { k: 'c', price: 149 },
  c_dragon: { k: 'c', price: 179 }, c_inferno: { k: 'c', price: 179 },
  w_default: { k: 'w', price: 0 }, w_olive: { k: 'w', price: 0 },
  w_chrome: { k: 'w', price: 29 }, w_crimson: { k: 'w', price: 29 }, w_neon: { k: 'w', price: 49 },
  w_toxic: { k: 'w', price: 49 }, w_gold: { k: 'w', price: 99 }, w_dragon: { k: 'w', price: 129 },
  w_inferno: { k: 'w', price: 149 }, w_lava: { k: 'w', price: 99 }, w_scale: { k: 'w', price: 129 }, w_phoenix: { k: 'w', price: 149 }, w_frost: { k: 'w', price: 129 }
};
export const DEFAULT_SKIN = { c: 'c_classic', w: 'w_default' };
export const PAY_METHODS = ['instapay', 'vodafone'];
export const isSkin = (k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(SKINS, k);
export const normSkins = (raw) => {
  const o = raw && typeof raw === 'object' ? raw : {};
  const own = [];
  for (const id of Object.keys(SKINS)) if (SKINS[id].price === 0 || (Array.isArray(o.own) && o.own.includes(id))) own.push(id);
  const sel = {};
  for (const kind of ['c', 'w']) { const s = o.sel && o.sel[kind]; sel[kind] = isSkin(s) && SKINS[s].k === kind && own.includes(s) ? s : DEFAULT_SKIN[kind]; }
  return { own, sel };
};
// Digits typed in Arabic-Indic form become ASCII digits.
export const asciiDigits = (s) => String(s).replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x6f0));
export const validRef = (r) => typeof r === 'string' && /^[A-Za-z0-9_-]{6,32}$/.test(r);
export const validPayer = (r) => typeof r === 'string' && /^[A-Za-z0-9._@+-]{3,40}$/.test(r);
export const upgradeCost = (def, level) => Math.round(def.base * Math.pow(1.55, level));

const enc = new TextEncoder();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

export async function sha256Hex(s) {
  return hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
}
export function randomToken(bytes = 32) {
  return hex(crypto.getRandomValues(new Uint8Array(bytes)));
}
const ITER = 100000; // Workers cap for PBKDF2
async function pbkdf2(password, salt, iter) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, key, 256);
}
export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const h = await pbkdf2(password, salt, ITER);
  return `pbkdf2$${ITER}$${b64(salt)}$${b64(h)}`;
}
export async function verifyPassword(password, stored) {
  try {
    const [, iter, salt, hash] = stored.split('$');
    const h = await pbkdf2(password, unb64(salt), parseInt(iter, 10));
    return timingEqual(b64(h), hash);
  } catch (e) {
    return false;
  }
}
export function timingEqual(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
export async function safeEqualSecret(a, b) {
  // compare hashes so length never leaks
  return timingEqual(await sha256Hex(String(a)), await sha256Hex(String(b)));
}

export function validUsername(u) {
  return typeof u === 'string' && /^[A-Za-z0-9_.-]{3,20}$/.test(u);
}
export function validPassword(p) {
  return typeof p === 'string' && p.length >= 6 && p.length <= 100;
}
export const clampInt = (v, lo, hi) => {
  v = Math.floor(Number(v));
  if (!Number.isFinite(v)) return lo;
  return Math.min(hi, Math.max(lo, v));
};
export function safeJson(s, fallback) {
  try { const v = JSON.parse(s); return v && typeof v === 'object' ? v : fallback; } catch (e) { return fallback; }
}
export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers }
  });
}
export function getCookie(req, name) {
  const c = req.headers.get('cookie') || '';
  for (const part of c.split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return null;
}
export function tempPassword() {
  const alphabet = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  return [...bytes].map((b) => alphabet[b % alphabet.length]).join('');
}
