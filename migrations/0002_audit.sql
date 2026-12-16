CREATE TABLE IF NOT EXISTS audits (
  day TEXT PRIMARY KEY,
  checked_at TEXT NOT NULL,
  status TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '{}'
);
