-- Migration: create audit_logs, email_logs, security_logs tables and indexes

CREATE TABLE IF NOT EXISTS audit_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  event_type VARCHAR(100) NOT NULL,
  event_description TEXT,
  entity_type VARCHAR(100),
  entity_id INT NULL,
  ip_address VARCHAR(45) DEFAULT NULL,
  user_agent TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE INDEX IF NOT EXISTS idx_audit_created_at ON audit_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_audit_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_event_type ON audit_logs(event_type);

CREATE TABLE IF NOT EXISTS email_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  to_address VARCHAR(255),
  subject VARCHAR(255),
  body TEXT,
  status VARCHAR(50),
  error_message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE INDEX IF NOT EXISTS idx_email_created_at ON email_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_email_status ON email_logs(status);

CREATE TABLE IF NOT EXISTS security_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  gatepass_id INT NOT NULL,
  verified_by INT NULL,
  action VARCHAR(50),
  remarks TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE INDEX IF NOT EXISTS idx_security_created_at ON security_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_security_gatepass ON security_logs(gatepass_id);
CREATE INDEX IF NOT EXISTS idx_security_verified_by ON security_logs(verified_by);

-- If tables already exist, add indexes (MySQL 8+ supports IF NOT EXISTS for indexes)

