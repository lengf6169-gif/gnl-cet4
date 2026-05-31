import db from './db.js';

export function migrate() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      day_number      INTEGER NOT NULL CHECK (day_number BETWEEN 1 AND 14),
      phase           INTEGER NOT NULL CHECK (phase BETWEEN 1 AND 3),
      module          TEXT    NOT NULL CHECK (module IN ('listening','reading','writing','translation','vocabulary','mock_exam','review','preparation')),
      title           TEXT    NOT NULL,
      description     TEXT    NOT NULL DEFAULT '',
      planned_minutes INTEGER NOT NULL CHECK (planned_minutes > 0),
      sort_order      INTEGER NOT NULL DEFAULT 0,
      is_weekend_only INTEGER NOT NULL DEFAULT 0 CHECK (is_weekend_only IN (0,1)),
      created_at      TEXT    NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_tasks_day ON tasks(day_number);
    CREATE INDEX IF NOT EXISTS idx_tasks_phase ON tasks(phase);

    CREATE TABLE IF NOT EXISTS check_ins (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      task_id      INTEGER NOT NULL,
      check_date   TEXT    NOT NULL,
      status       TEXT    NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','completed','skipped')),
      completed_at TEXT,
      notes        TEXT    NOT NULL DEFAULT '',
      quality      TEXT    NOT NULL DEFAULT 'normal' CHECK (quality IN ('normal','intensive','casual')),
      FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
      UNIQUE(task_id, check_date)
    );
    CREATE INDEX IF NOT EXISTS idx_checkins_date ON check_ins(check_date);
    CREATE INDEX IF NOT EXISTS idx_checkins_task ON check_ins(task_id);

    CREATE TABLE IF NOT EXISTS study_sessions (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      task_id         INTEGER,
      start_time      TEXT    NOT NULL,
      end_time        TEXT,
      planned_minutes INTEGER NOT NULL DEFAULT 25,
      actual_minutes  INTEGER,
      completed       INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0,1)),
      notes           TEXT    NOT NULL DEFAULT '',
      FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE SET NULL
    );
    CREATE INDEX IF NOT EXISTS idx_sessions_date ON study_sessions(start_time);

    CREATE TABLE IF NOT EXISTS resources (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      module      TEXT    NOT NULL CHECK (module IN ('listening','reading','writing','translation')),
      year        INTEGER NOT NULL CHECK (year BETWEEN 2021 AND 2025),
      exam_month  TEXT,
      title       TEXT    NOT NULL,
      type        TEXT    NOT NULL CHECK (type IN ('exam_paper','technique')),
      has_audio   INTEGER NOT NULL DEFAULT 0 CHECK (has_audio IN (0,1)),
      file_path   TEXT,
      created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_resources_module ON resources(module);
    CREATE INDEX IF NOT EXISTS idx_resources_year ON resources(year);
    CREATE INDEX IF NOT EXISTS idx_resources_type ON resources(type);

    CREATE TABLE IF NOT EXISTS resource_contents (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      resource_id  INTEGER NOT NULL,
      section      TEXT    NOT NULL,
      title        TEXT    NOT NULL DEFAULT '',
      content_type TEXT    NOT NULL DEFAULT 'text' CHECK (content_type IN ('text','markdown','json')),
      content      TEXT    NOT NULL DEFAULT '',
      sort_order   INTEGER NOT NULL DEFAULT 0,
      audio_path   TEXT,
      FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_contents_resource ON resource_contents(resource_id);

    CREATE TABLE IF NOT EXISTS mock_results (
      id                INTEGER PRIMARY KEY AUTOINCREMENT,
      exam_date         TEXT    NOT NULL,
      listening_score   REAL    NOT NULL CHECK (listening_score >= 0),
      reading_score     REAL    NOT NULL CHECK (reading_score >= 0),
      writing_score     REAL    NOT NULL CHECK (writing_score >= 0),
      translation_score REAL    NOT NULL CHECK (translation_score >= 0),
      total_score       REAL    GENERATED ALWAYS AS (listening_score + reading_score + writing_score + translation_score) STORED,
      notes             TEXT    NOT NULL DEFAULT '',
      created_at        TEXT    NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_mock_date ON mock_results(exam_date);

    CREATE TABLE IF NOT EXISTS vocabulary (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      word        TEXT    NOT NULL,
      phonetic    TEXT    NOT NULL DEFAULT '',
      meaning     TEXT    NOT NULL,
      category    TEXT    NOT NULL DEFAULT 'core' CHECK (category IN ('listening','reading','writing','translation','core')),
      example     TEXT    NOT NULL DEFAULT '',
      difficulty  INTEGER NOT NULL DEFAULT 1 CHECK (difficulty BETWEEN 1 AND 3),
      mastered    INTEGER NOT NULL DEFAULT 0 CHECK (mastered IN (0,1)),
      sort_order  INTEGER NOT NULL DEFAULT 0,
      UNIQUE(word)
    );
    CREATE INDEX IF NOT EXISTS idx_vocab_category ON vocabulary(category);
    CREATE INDEX IF NOT EXISTS idx_vocab_mastered ON vocabulary(mastered);

    CREATE TABLE IF NOT EXISTS vocab_learning (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      word_id          INTEGER NOT NULL,
      learned_date     TEXT    NOT NULL,
      review_count     INTEGER NOT NULL DEFAULT 0,
      next_review_date TEXT    NOT NULL,
      last_review_date TEXT,
      mastered         INTEGER NOT NULL DEFAULT 0 CHECK (mastered IN (0,1)),
      FOREIGN KEY (word_id) REFERENCES vocabulary(id) ON DELETE CASCADE,
      UNIQUE(word_id, learned_date)
    );
    CREATE INDEX IF NOT EXISTS idx_vlearn_next ON vocab_learning(next_review_date);
    CREATE INDEX IF NOT EXISTS idx_vlearn_word ON vocab_learning(word_id);

    CREATE TABLE IF NOT EXISTS resource_links (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      resource_id INTEGER NOT NULL,
      label       TEXT    NOT NULL,
      url         TEXT    NOT NULL,
      description TEXT    NOT NULL DEFAULT '',
      link_type   TEXT    NOT NULL DEFAULT 'download' CHECK (link_type IN ('download','video','audio','article','tool')),
      sort_order  INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_links_resource ON resource_links(resource_id);

    CREATE TABLE IF NOT EXISTS user_settings (
      id                  INTEGER PRIMARY KEY CHECK (id = 1),
      start_date          TEXT    NOT NULL DEFAULT '2025-06-01',
      target_score        REAL    NOT NULL DEFAULT 425.0,
      baseline_listening  REAL    NOT NULL DEFAULT 87.0,
      baseline_reading    REAL    NOT NULL DEFAULT 132.0,
      baseline_writing    REAL    NOT NULL DEFAULT 116.0,
      baseline_total      REAL    NOT NULL DEFAULT 337.0,
      daily_goal_hours    REAL    NOT NULL DEFAULT 4.5
    );
  `);

  console.log('[Migrate] All tables created successfully.');
}

// Run directly
migrate();
