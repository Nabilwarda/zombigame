-- v5: one-time "double coins" reward per finished run (only usable when ads are enabled on the server).
ALTER TABLE users ADD COLUMN bonus_amt INTEGER NOT NULL DEFAULT 0;
