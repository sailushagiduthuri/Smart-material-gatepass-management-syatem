-- ============================================================================
-- Migration: Fix outward_requests table to match backend code requirements
-- File: backend/sql/fix_outward_requests.sql
-- ============================================================================

USE bhel_hpvp_gatepass;

-- Step 1: Add missing columns
ALTER TABLE outward_requests 
ADD COLUMN approval_stage ENUM('vendor', 'os_executive', 'section_head', 'security', 'completed') DEFAULT 'vendor' AFTER status,
ADD COLUMN gatepass_id INT UNSIGNED DEFAULT NULL AFTER approval_stage,
ADD COLUMN remarks TEXT DEFAULT NULL AFTER gatepass_id,
ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at;

-- Step 2: Fix column types
-- Note: This requires dropping foreign keys first if they exist
ALTER TABLE outward_requests 
MODIFY COLUMN vendor_id INT UNSIGNED NOT NULL,
MODIFY COLUMN created_by INT UNSIGNED NOT NULL,
MODIFY COLUMN quantity DECIMAL(12,2) NOT NULL,
MODIFY COLUMN vehicle_number VARCHAR(80) DEFAULT NULL,
MODIFY COLUMN status ENUM('draft', 'pending', 'recommended', 'approved', 'rejected', 'security_verified', 'completed') DEFAULT 'pending',
MODIFY COLUMN unit VARCHAR(30) DEFAULT 'Nos';

-- Step 3: Add foreign key constraints (if they don't already exist)
ALTER TABLE outward_requests
ADD CONSTRAINT fk_outward_vendor FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE RESTRICT ON UPDATE CASCADE,
ADD CONSTRAINT fk_outward_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE,
ADD CONSTRAINT fk_outward_gatepass FOREIGN KEY (gatepass_id) REFERENCES gatepasses(id) ON DELETE SET NULL ON UPDATE CASCADE;

-- Step 4: Create indexes for query performance
CREATE INDEX IF NOT EXISTS idx_outward_status ON outward_requests(status);
CREATE INDEX IF NOT EXISTS idx_outward_vendor ON outward_requests(vendor_id);
CREATE INDEX IF NOT EXISTS idx_outward_created_by ON outward_requests(created_by);
CREATE INDEX IF NOT EXISTS idx_outward_gatepass ON outward_requests(gatepass_id);

-- Verification: Check final table structure
DESCRIBE outward_requests;
