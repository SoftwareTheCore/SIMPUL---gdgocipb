ALTER TABLE locations
  MODIFY COLUMN type ENUM('study_spot','meeting_room','event_venue','faculty','canteen','transport') NOT NULL;

CREATE TABLE IF NOT EXISTS direct_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sender_id INT NOT NULL,
  recipient_id INT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  read_at TIMESTAMP NULL,
  INDEX idx_direct_sender_recipient (sender_id, recipient_id, created_at),
  INDEX idx_direct_recipient_sender (recipient_id, sender_id, created_at),
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (recipient_id) REFERENCES users(id) ON DELETE CASCADE,
  CHECK (sender_id <> recipient_id)
);
