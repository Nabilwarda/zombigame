-- v6: skins (character + weapon), manual-payment orders, admin-editable shop settings.
ALTER TABLE users ADD COLUMN sk_json TEXT NOT NULL DEFAULT '{}';

CREATE TABLE IF NOT EXISTS settings (
  k TEXT PRIMARY KEY,
  v TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  username TEXT NOT NULL,
  skin TEXT NOT NULL,
  price INTEGER NOT NULL,
  method TEXT NOT NULL,
  ref TEXT NOT NULL,
  ref_lc TEXT NOT NULL,
  payer TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  note TEXT,
  created_at INTEGER NOT NULL,
  decided_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id, status);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status, created_at);
-- one payment reference can back only one live order (rejected/cancelled ones free the reference)
CREATE UNIQUE INDEX IF NOT EXISTS ux_orders_ref ON orders(method, ref_lc) WHERE status IN ('pending','confirmed');
