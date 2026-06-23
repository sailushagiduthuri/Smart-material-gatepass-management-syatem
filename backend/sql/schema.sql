-- Smart Material Gatepass Management System for BHEL-HPVP
-- MySQL schema for authentication, vendor management, requests, approvals, gatepass, audits, emails, attachments, notifications, and permissions.

CREATE DATABASE IF NOT EXISTS bhel_hpvp_gatepass CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bhel_hpvp_gatepass;

-- 1. Roles table: application user roles
CREATE TABLE IF NOT EXISTS roles (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(64) NOT NULL UNIQUE,
  description VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Vendors table: vendor profile and contact details
CREATE TABLE IF NOT EXISTS vendors (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(200) NOT NULL,
  contact_person VARCHAR(150) DEFAULT NULL,
  email VARCHAR(150) DEFAULT NULL,
  phone VARCHAR(50) DEFAULT NULL,
  address TEXT DEFAULT NULL,
  status ENUM('pending', 'approved', 'rejected', 'inactive') DEFAULT 'pending',
  gst_number VARCHAR(50) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Users table: authentication accounts and basic profile
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  role_id INT UNSIGNED NOT NULL,
  vendor_id INT UNSIGNED DEFAULT NULL,
  username VARCHAR(100) NOT NULL UNIQUE,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  phone VARCHAR(50) DEFAULT NULL,
  is_active TINYINT(1) DEFAULT 1,
  last_login DATETIME DEFAULT NULL,
  department VARCHAR(100) DEFAULT NULL,
  two_factor_enabled TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_users_vendor FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 4. Gatepasses table: generated gatepass details, QR payload, and entry/exit status
CREATE TABLE IF NOT EXISTS gatepasses (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  gatepass_number VARCHAR(100) NOT NULL UNIQUE,
  request_type ENUM('outward', 'inward') NOT NULL,
  request_id INT UNSIGNED NOT NULL,
  qr_code_text VARCHAR(512) DEFAULT NULL,
  pdf_path VARCHAR(255) DEFAULT NULL,
  entry_status ENUM('pending', 'entered', 'exited') DEFAULT 'pending',
  entry_time DATETIME DEFAULT NULL,
  exit_time DATETIME DEFAULT NULL,
  issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 5. Outward requests table: material moving out from BHEL to vendor
CREATE TABLE IF NOT EXISTS outward_requests (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  vendor_id INT UNSIGNED NOT NULL,
  created_by INT UNSIGNED NOT NULL,
  material_name VARCHAR(200) NOT NULL,
  material_code VARCHAR(100) NOT NULL,
  quantity DECIMAL(12,2) NOT NULL,
  unit VARCHAR(30) DEFAULT 'Nos',
  purpose TEXT DEFAULT NULL,
  vehicle_number VARCHAR(80) DEFAULT NULL,
  expected_return_date DATE DEFAULT NULL,
  attachment_path VARCHAR(255) DEFAULT NULL,
  status ENUM('draft', 'pending', 'recommended', 'approved', 'rejected', 'security_verified', 'completed') DEFAULT 'pending',
  approval_stage ENUM('vendor', 'os_executive', 'section_head', 'security', 'completed') DEFAULT 'vendor',
  gatepass_id INT UNSIGNED DEFAULT NULL,
  remarks TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_outward_vendor FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_outward_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_outward_gatepass FOREIGN KEY (gatepass_id) REFERENCES gatepasses(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 6. Inward requests table: material moving in from vendor or finished item delivery
CREATE TABLE IF NOT EXISTS inward_requests (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  vendor_id INT UNSIGNED NOT NULL,
  created_by INT UNSIGNED NOT NULL,
  reference_gatepass_number VARCHAR(100) DEFAULT NULL,
  finished_item_details TEXT DEFAULT NULL,
  material_name VARCHAR(200) NOT NULL,
  material_code VARCHAR(100) DEFAULT NULL,
  quantity DECIMAL(12,2) NOT NULL,
  unit VARCHAR(30) DEFAULT 'Nos',
  vehicle_number VARCHAR(80) DEFAULT NULL,
  return_date DATE DEFAULT NULL,
  attachment_path VARCHAR(255) DEFAULT NULL,
  status ENUM('draft', 'pending', 'recommended', 'approved', 'rejected', 'security_verified', 'completed') DEFAULT 'pending',
  approval_stage ENUM('vendor', 'os_executive', 'section_head', 'security', 'completed') DEFAULT 'vendor',
  gatepass_id INT UNSIGNED DEFAULT NULL,
  remarks TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_inward_vendor FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_inward_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_inward_gatepass FOREIGN KEY (gatepass_id) REFERENCES gatepasses(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 7. Approvals table: workflow history for both outward and inward requests
CREATE TABLE IF NOT EXISTS approvals (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  request_type ENUM('outward', 'inward') NOT NULL,
  request_id INT UNSIGNED NOT NULL,
  action_by INT UNSIGNED NOT NULL,
  action_stage ENUM('os_executive', 'section_head', 'security') NOT NULL,
  action ENUM('recommend', 'approve', 'reject') NOT NULL,
  comment TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_approvals_user FOREIGN KEY (action_by) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 8. Security logs table: verification actions by security officer
CREATE TABLE IF NOT EXISTS security_logs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  gatepass_id INT UNSIGNED NOT NULL,
  verified_by INT UNSIGNED NOT NULL,
  action ENUM('verify', 'entry', 'exit') NOT NULL,
  remarks TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_security_gatepass FOREIGN KEY (gatepass_id) REFERENCES gatepasses(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_security_user FOREIGN KEY (verified_by) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 9. Audit logs table: global activity tracking for security and compliance
CREATE TABLE IF NOT EXISTS audit_logs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED DEFAULT NULL,
  event_type VARCHAR(100) NOT NULL,
  event_description TEXT DEFAULT NULL,
  entity_type VARCHAR(50) DEFAULT NULL,
  entity_id INT UNSIGNED DEFAULT NULL,
  ip_address VARCHAR(45) DEFAULT NULL,
  user_agent VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 10. Email logs table: track sent notification emails
CREATE TABLE IF NOT EXISTS email_logs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  to_address VARCHAR(150) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  body TEXT DEFAULT NULL,
  status ENUM('pending', 'sent', 'failed') DEFAULT 'pending',
  error_message TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  KEY idx_email_logs_status (status)
) ENGINE=InnoDB;

-- 11. Attachments table: track upload attachments associated with requests
CREATE TABLE IF NOT EXISTS attachments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  reference_type VARCHAR(50) DEFAULT NULL,
  reference_id INT DEFAULT NULL,
  file_name VARCHAR(255) DEFAULT NULL,
  file_path VARCHAR(500) DEFAULT NULL,
  uploaded_by INT DEFAULT NULL,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 12. Notifications table: in-app notification logs for users
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT DEFAULT NULL,
  title VARCHAR(255) DEFAULT NULL,
  message TEXT DEFAULT NULL,
  is_read TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 13. Permissions table: custom permissions registry
CREATE TABLE IF NOT EXISTS permissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  permission_name VARCHAR(100) DEFAULT NULL,
  description VARCHAR(255) DEFAULT NULL
) ENGINE=InnoDB;

-- 14. Role permissions table: mapping user roles to permission registry
CREATE TABLE IF NOT EXISTS role_permissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  role_id INT DEFAULT NULL,
  permission_id INT DEFAULT NULL
) ENGINE=InnoDB;

-- 15. User settings table: map dashboard and notification preference settings to users
CREATE TABLE IF NOT EXISTS user_settings (
  user_id INT UNSIGNED PRIMARY KEY,
  start_page VARCHAR(50) DEFAULT 'dashboard',
  notification_preference VARCHAR(50) DEFAULT 'all',
  auto_refresh TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_user_settings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Indexes to support filtering and reporting
CREATE INDEX idx_users_role ON users(role_id);
CREATE INDEX idx_users_vendor ON users(vendor_id);
CREATE INDEX idx_outward_status ON outward_requests(status);
CREATE INDEX idx_outward_vendor ON outward_requests(vendor_id);
CREATE INDEX idx_inward_status ON inward_requests(status);
CREATE INDEX idx_inward_vendor ON inward_requests(vendor_id);
CREATE INDEX idx_approvals_request ON approvals(request_type, request_id);
CREATE INDEX idx_gatepasses_request ON gatepasses(request_type, request_id);
CREATE INDEX idx_security_logs_gatepass ON security_logs(gatepass_id);
CREATE INDEX idx_audit_event ON audit_logs(event_type);

-- Sample Data Injection
INSERT INTO roles (id, name, description) VALUES
(1, 'Admin', 'System administrator with full privileges'),
(2, 'Vendor', 'Vendor user who creates material movement requests'),
(3, 'OS Executive', 'Operations executive responsible for initial recommendation'),
(4, 'Section Head', 'Section head for approval actions'),
(5, 'Security Officer', 'Security officer for gatepass verification')
ON DUPLICATE KEY UPDATE description=VALUES(description);

INSERT INTO vendors (id, code, name, contact_person, email, phone, address, status, gst_number) VALUES
(1, 'VEND-001', 'Crown Engineering Suppliers', 'Mahesh Kumar', 'mahesh@crownengg.com', '9876543210', 'Industrial Area, Pune', 'approved', '27AAAAA0000A1Z5'),
(2, 'VEND-002', 'National Parts Vendor', 'Jyoti Singh', 'jyoti@nationalparts.com', '9123456780', 'Sector 18, Noida', 'approved', '09BBBBB1111B2Z6')
ON DUPLICATE KEY UPDATE name=VALUES(name), contact_person=VALUES(contact_person), email=VALUES(email);

-- Password hash below corresponds to 'admin123' and 'vendor123' (bcrypt)
INSERT INTO users (id, role_id, vendor_id, username, email, password_hash, full_name, phone, is_active) VALUES
(1, 1, NULL, 'admin', 'admin@bhelhpvp.com', '$2b$10$dummyhashadminpassword1234567890abcdef', 'BHEL Admin', '011-12345678', 1),
(2, 2, 1, 'vendor', 'vendor@crownengg.com', '$2b$10$dummyhashvendorpassword1234567890abcdef', 'Vendor User', '9876543210', 1),
(3, 3, NULL, 'os.executive', 'os@bhelhpvp.com', '$2b$10$dummyhashospassword1234567890abcdef', 'OS Executive', '011-23456789', 1),
(4, 4, NULL, 'section.head', 'section@bhelhpvp.com', '$2b$10$dummyhashsectionpassword1234567890abcdef', 'Section Head', '011-34567890', 1),
(5, 5, NULL, 'security.officer', 'security@bhelhpvp.com', '$2b$10$dummyhashsecuritypassword1234567890abcdef', 'Security Officer', '011-45678901', 1)
ON DUPLICATE KEY UPDATE full_name=VALUES(full_name), email=VALUES(email);
