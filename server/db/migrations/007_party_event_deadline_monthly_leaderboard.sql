-- 007_party_event_deadline_monthly_leaderboard.sql
-- Batas waktu party/event + leaderboard mahasiswa teraktif bulanan.

ALTER TABLE study_groups
  ADD COLUMN registration_close_at DATETIME NULL AFTER scheduled_at,
  ADD COLUMN status_changed_at DATETIME NULL AFTER status;

UPDATE study_groups
SET registration_close_at = COALESCE(scheduled_at, created_at)
WHERE registration_close_at IS NULL;

UPDATE study_groups
SET status_changed_at = COALESCE(created_at, scheduled_at)
WHERE status_changed_at IS NULL
  AND status IN ('full', 'closed');

ALTER TABLE study_groups
  MODIFY registration_close_at DATETIME NOT NULL;

CREATE INDEX idx_group_close ON study_groups (registration_close_at, status, status_changed_at);

ALTER TABLE events
  ADD COLUMN registration_close_at DATETIME NULL AFTER start_at,
  ADD COLUMN status_changed_at DATETIME NULL AFTER status;

UPDATE events
SET registration_close_at = start_at
WHERE registration_close_at IS NULL;

UPDATE events
SET status_changed_at = start_at
WHERE status_changed_at IS NULL
  AND status = 'cancelled';

ALTER TABLE events
  MODIFY registration_close_at DATETIME NOT NULL;

CREATE INDEX idx_event_close ON events (registration_close_at, status, status_changed_at, start_at);

CREATE TABLE IF NOT EXISTS monthly_point_transactions (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  action_type VARCHAR(40) NOT NULL,
  points INT NOT NULL,
  source_type VARCHAR(30) NOT NULL,
  source_id INT NOT NULL,
  activity_date DATE NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_monthly_action_source (user_id, action_type, source_type, source_id),
  INDEX idx_monthly_user_day (user_id, activity_date),
  INDEX idx_monthly_period (activity_date, user_id),
  INDEX idx_monthly_period_created (activity_date, created_at, user_id),
  CONSTRAINT fk_monthly_points_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS monthly_leaderboard_awards (
  id INT AUTO_INCREMENT PRIMARY KEY,
  period_ym CHAR(7) NOT NULL,
  rank_no TINYINT NOT NULL,
  user_id INT NOT NULL,
  points INT NOT NULL,
  prize_note VARCHAR(255) NULL,
  awarded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_monthly_award_period_rank (period_ym, rank_no),
  UNIQUE KEY uq_monthly_award_period_user (period_ym, user_id),
  INDEX idx_monthly_award_user (user_id, period_ym),
  CONSTRAINT fk_monthly_award_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
