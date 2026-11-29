-- v4: playable heroes and ability levels, saved per account.
ALTER TABLE users ADD COLUMN ch_json TEXT NOT NULL DEFAULT '{}';
