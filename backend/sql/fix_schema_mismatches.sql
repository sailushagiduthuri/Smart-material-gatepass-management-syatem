ALTER TABLE users
  ADD COLUMN vendor_id INT DEFAULT NULL AFTER role_id,
  ADD COLUMN full_name VARCHAR(150) DEFAULT NULL AFTER email,
  ADD COLUMN is_active TINYINT(1) DEFAULT 1 AFTER password;

ALTER TABLE gatepasses
  CHANGE COLUMN qr_code qr_code_text TEXT,
  MODIFY COLUMN entry_status VARCHAR(50) DEFAULT 'pending',
  MODIFY COLUMN exit_status VARCHAR(50) DEFAULT 'pending',
  ADD COLUMN entry_time DATETIME DEFAULT NULL AFTER entry_status,
  ADD COLUMN exit_time DATETIME DEFAULT NULL AFTER entry_time,
  ADD COLUMN updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at;

UPDATE gatepasses SET entry_status = LOWER(entry_status), exit_status = LOWER(exit_status);

ALTER TABLE approvals
  CHANGE COLUMN approved_by action_by INT DEFAULT NULL,
  CHANGE COLUMN comments comment TEXT,
  ADD COLUMN action_stage VARCHAR(50) DEFAULT NULL AFTER request_id;

ALTER TABLE email_logs
  CHANGE COLUMN recipient_email to_address VARCHAR(255) DEFAULT NULL,
  ADD COLUMN body TEXT DEFAULT NULL AFTER to_address,
  ADD COLUMN error_message TEXT DEFAULT NULL AFTER body,
  CHANGE COLUMN sent_at created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE security_logs
  CHANGE COLUMN officer_id verified_by INT DEFAULT NULL;

ALTER TABLE inward_requests
  ADD COLUMN unit VARCHAR(30) DEFAULT 'Nos' AFTER quantity,
  ADD COLUMN reference_gatepass_number VARCHAR(255) DEFAULT NULL AFTER created_by,
  ADD COLUMN finished_item_details TEXT DEFAULT NULL AFTER reference_gatepass_number,
  ADD COLUMN attachment_path VARCHAR(500) DEFAULT NULL AFTER return_date,
  ADD COLUMN approval_stage ENUM('vendor','os_executive','section_head','security','completed') DEFAULT 'vendor' AFTER status,
  ADD COLUMN gatepass_id INT DEFAULT NULL AFTER approval_stage,
  ADD COLUMN updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at,
  MODIFY COLUMN status VARCHAR(50) DEFAULT 'pending';

UPDATE inward_requests SET status = LOWER(status) WHERE status <> LOWER(status);
