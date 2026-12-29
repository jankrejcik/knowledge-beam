CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY,
  submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  card_id INTEGER NOT NULL,
  topic TEXT NOT NULL,
  prompt TEXT NOT NULL,
  answer TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  reviewed_at TEXT,
  UNIQUE (card_id, topic, prompt, answer, note)
);
