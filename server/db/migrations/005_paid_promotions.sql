USE simpul_db;

ALTER TABLE events
  ADD COLUMN is_recruitment BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN view_count INT UNSIGNED NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS paid_promotions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  event_id INT NOT NULL,
  organization_id INT NOT NULL,
  purpose ENUM('event','recruitment') NOT NULL DEFAULT 'event',
  package_name VARCHAR(100) NOT NULL DEFAULT 'Paket Promosi Event',
  price DECIMAL(12,2) NOT NULL,
  status ENUM('pending','approved','rejected','cancelled') NOT NULL DEFAULT 'pending',
  payment_status ENUM('unpaid','paid') NOT NULL DEFAULT 'unpaid',
  payment_reference VARCHAR(150) NULL,
  requested_by INT NOT NULL,
  reviewed_by INT NULL,
  reviewed_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_paid_promotion_event (event_id),
  INDEX idx_paid_promotion_status (status, payment_status),
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  FOREIGN KEY (requested_by) REFERENCES users(id),
  FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL
);
