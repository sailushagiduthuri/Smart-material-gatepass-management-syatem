-- ============================================================================
-- Migration: Fix inward_requests table to match backend code requirements
-- File: backend/sql/fix_inward_requests.sql
-- ============================================================================

USE bhel_hpvp_gatepass;

-- Step 1: Add missing columns
ALTER TABLE inward_requests 
ADD COLUMN reference_gatepass_number VARCHAR(100) DEFAULT NULL AFTER created_at,
ADD COLUMN finished_item_details TEXT DEFAULT NULL AFTER reference_gatepass_number,
ADD COLUMN unit VARCHAR(30) DEFAULT 'Nos' AFTER quantity,
ADD COLUMN attachment_path VARCHAR(255) DEFAULT NULL AFTER return_date,
ADD COLUMN approval_stage ENUM('vendor', 'os_executive', 'section_head', 'security', 'completed') DEFAULT 'vendor' AFTER status,
ADD COLUMN gatepass_id INT UNSIGNED DEFAULT NULL AFTER approval_stage,
ADD COLUMN remarks TEXT DEFAULT NULL AFTER gatepass_id,
ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at;

-- Step 2: Fix column types and nullability
ALTER TABLE inward_requests 
MODIFY COLUMN vendor_id INT UNSIGNED NOT NULL,
MODIFY COLUMN created_by INT UNSIGNED NOT NULL,
MODIFY COLUMN quantity DECIMAL(12,2) NOT NULL,
MODIFY COLUMN vehicle_number VARCHAR(80) DEFAULT NULL,
MODIFY COLUMN status ENUM('draft', 'pending', 'recommended', 'approved', 'rejected', 'security_verified', 'completed') DEFAULT 'pending';

-- Step 3: Add foreign key constraints (if they don't already exist)
ALTER TABLE inward_requests
ADD CONSTRAINT fk_inward_vendor FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE RESTRICT ON UPDATE CASCADE,
ADD CONSTRAINT fk_inward_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE,
ADD CONSTRAINT fk_inward_gatepass FOREIGN KEY (gatepass_id) REFERENCES gatepasses(id) ON DELETE SET NULL ON UPDATE CASCADE;

-- Step 4: Create indexes for query performance
CREATE INDEX IF NOT EXISTS idx_inward_status ON inward_requests(status);
CREATE INDEX IF NOT EXISTS idx_inward_vendor ON inward_requests(vendor_id);
CREATE INDEX IF NOT EXISTS idx_inward_created_by ON inward_requests(created_by);
CREATE INDEX IF NOT EXISTS idx_inward_gatepass ON inward_requests(gatepass_id);

-- Verification: Check final table structure
DESCRIBE inward_requests;
