# outward.model.js - Complete Column Analysis

## INSERT Query Analysis (createOutwardRequest)

### Columns Used in INSERT Statement:
1. vendor_id - INT UNSIGNED
2. created_by - INT UNSIGNED
3. material_name - VARCHAR(200)
4. material_code - VARCHAR(100)
5. quantity - DECIMAL(12,2)
6. unit - VARCHAR(30) [defaults to 'Nos']
7. purpose - TEXT [nullable]
8. vehicle_number - VARCHAR(80) [nullable]
9. expected_return_date - DATE [nullable]
10. attachment_path - VARCHAR(255) [nullable]
11. status - ENUM('draft', 'pending', 'recommended', 'approved', 'rejected', 'security_verified', 'completed')
12. approval_stage - ENUM('vendor', 'os_executive', 'section_head', 'security', 'completed')

### Columns Used in UPDATE Statements:

**updateOutwardRequestStatus():**
- status (UPDATE SET)
- approval_stage (UPDATE SET)
- updated_at (UPDATE SET to CURRENT_TIMESTAMP)

**attachGatepassToRequest():**
- gatepass_id (UPDATE SET)
- updated_at (UPDATE SET to CURRENT_TIMESTAMP)

### Columns Used in SELECT Statements:

**getOutwardRequestById():**
- All columns from outward_requests (orq.*)
- Joined: vendors.name as vendor_name
- Joined: users.full_name as created_by_name

**listOutwardRequests():**
- All columns from outward_requests (orq.*)
- Joined: vendors.name as vendor_name
- Joined: users.full_name as created_by_name
- Filtered on: material_name, material_code, vehicle_number, purpose, status, vendor_id

---

## Current MySQL Table Structure

```
+----------------------+--------------+------+-----+-------------------+-------------------+
| Field                | Type         | Null | Key | Default           | Extra             |
+----------------------+--------------+------+-----+-------------------+-------------------+
| id                   | int          | NO   | PRI | NULL              | auto_increment    |
| vendor_id            | int          | NO   |     | NULL              |                   |
| material_name        | varchar(255) | NO   |     | NULL              |                   |
| material_code        | varchar(100) | NO   |     | NULL              |                   |
| quantity             | int          | NO   |     | NULL              |                   |
| unit                 | varchar(50)  | YES  |     | NULL              |                   |
| purpose              | text         | YES  |     | NULL              |                   |
| vehicle_number       | varchar(50)  | YES  |     | NULL              |                   |
| expected_return_date | date         | YES  |     | NULL              |                   |
| status               | varchar(50)  | YES  |     | Pending           |                   |
| created_by           | int          | YES  |     | NULL              |                   |
| created_at           | timestamp    | YES  |     | CURRENT_TIMESTAMP | DEFAULT_GENERATED |
| attachment_path      | varchar(500) | YES  |     | NULL              |                   |
+----------------------+--------------+------+-----+-------------------+-------------------+
```

---

## Missing Columns in Current Table

| Column | Expected Type | Current Status | Required |
|--------|---------------|-----------------|----------|
| approval_stage | ENUM('vendor', 'os_executive', 'section_head', 'security', 'completed') | MISSING | YES - Used in INSERT, UPDATE, SELECT |
| remarks | TEXT | MISSING | YES - Used in SELECT |
| gatepass_id | INT UNSIGNED | MISSING | YES - Used in UPDATE, SELECT |
| updated_at | TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | MISSING | YES - Used in UPDATE |

---

## Type Discrepancies in Current Table vs Code Requirements

| Column | Code Expects | Current Table | Issue |
|--------|--------------|---------------|-------|
| vendor_id | INT UNSIGNED | INT | Should be UNSIGNED |
| created_by | INT UNSIGNED | INT | Should be UNSIGNED |
| material_name | VARCHAR(200) | varchar(255) | ✓ OK (larger) |
| material_code | VARCHAR(100) | varchar(100) | ✓ OK |
| quantity | DECIMAL(12,2) | INT | ✗ WRONG - Should be DECIMAL(12,2) |
| unit | VARCHAR(30) default 'Nos' | varchar(50) | ✓ OK (larger), but default missing |
| purpose | TEXT | text | ✓ OK |
| vehicle_number | VARCHAR(80) | varchar(50) | ✗ WRONG - Should be VARCHAR(80) |
| expected_return_date | DATE | date | ✓ OK |
| status | ENUM(...) | varchar(50) | ✗ WRONG - Should be ENUM not VARCHAR |
| created_by | INT UNSIGNED | INT | Should be UNSIGNED |
| created_at | TIMESTAMP DEFAULT | timestamp | ✓ OK |
| attachment_path | VARCHAR(255) | varchar(500) | ✓ OK (larger) |

---

## All Required Columns for outward_requests Table

```sql
CREATE TABLE outward_requests (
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
```

---

## Required ALTER TABLE Statements

```sql
-- Add missing columns
ALTER TABLE outward_requests 
ADD COLUMN approval_stage ENUM('vendor', 'os_executive', 'section_head', 'security', 'completed') DEFAULT 'vendor' AFTER status,
ADD COLUMN gatepass_id INT UNSIGNED DEFAULT NULL,
ADD COLUMN remarks TEXT DEFAULT NULL,
ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- Fix column types
ALTER TABLE outward_requests 
MODIFY COLUMN vendor_id INT UNSIGNED NOT NULL,
MODIFY COLUMN created_by INT UNSIGNED NOT NULL,
MODIFY COLUMN quantity DECIMAL(12,2) NOT NULL,
MODIFY COLUMN vehicle_number VARCHAR(80) DEFAULT NULL,
MODIFY COLUMN status ENUM('draft', 'pending', 'recommended', 'approved', 'rejected', 'security_verified', 'completed') DEFAULT 'pending',
MODIFY COLUMN unit VARCHAR(30) DEFAULT 'Nos';

-- Add foreign key for gatepass_id (if gatepasses table exists)
ALTER TABLE outward_requests
ADD CONSTRAINT fk_outward_gatepass FOREIGN KEY (gatepass_id) REFERENCES gatepasses(id) ON DELETE SET NULL ON UPDATE CASCADE;

-- Add foreign key constraints for vendor and created_by (if not already present)
ALTER TABLE outward_requests
ADD CONSTRAINT fk_outward_vendor FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE RESTRICT ON UPDATE CASCADE,
ADD CONSTRAINT fk_outward_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE;

-- Create indexes for performance
CREATE INDEX idx_outward_status ON outward_requests(status);
CREATE INDEX idx_outward_vendor ON outward_requests(vendor_id);
CREATE INDEX idx_outward_created_by ON outward_requests(created_by);
CREATE INDEX idx_outward_gatepass ON outward_requests(gatepass_id);
```

---

## Summary

**Functions Verified:**
1. ✓ createOutwardRequest - Requires all 12 INSERT columns
2. ✓ updateOutwardRequestStatus - Updates status, approval_stage, updated_at
3. ✓ attachGatepassToRequest - Updates gatepass_id, updated_at
4. ✓ getOutwardRequestById - Selects all columns + joins
5. ✓ listOutwardRequests - Selects all columns + joins + filtering

**Critical Issues:**
- Missing: approval_stage, gatepass_id, remarks, updated_at
- Wrong type: quantity (INT → DECIMAL(12,2)), vehicle_number (VARCHAR(50) → VARCHAR(80)), status (VARCHAR → ENUM)
- Unsigned issues: vendor_id, created_by should be INT UNSIGNED

**Action Required:**
Run the ALTER TABLE statements to bring current table into alignment with code requirements.
