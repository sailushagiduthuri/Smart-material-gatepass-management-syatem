# BHEL-HPVP Smart Material Gatepass Management System
## Detailed Technical Documentation & System Reference Guide

---

## 1. Executive Summary & Project Objective

In industrial manufacturing centers like **BHEL-HPVP**, raw materials, structural steel components, and tools are constantly moved in and out of the plant for manufacturing and subcontracting. Traditionally, these material movements were tracked using manual, paper-based gatepasses. 

This **Smart Material Gatepass Management System** digitized this entire workflow. The objective is to enforce:
* **Stateless Security**: Every request verified through JWT authentication.
* **Role-Based Workflows**: Enforced checks across Vendors, Operations Executives, Section Heads, and Security Officers.
* **Tamper-Proof Verification**: QR code generation mapping directly to dynamically compiled PDF certificates.
* **Real-time Auditing**: Automatic logging of all user events, security actions, and email alerts.
* **Live Notifications**: Immediate topbar alert badge indicators showing pending reviews.

---

## 2. Technical Architecture & Component Stacking

The application utilizes a fully decoupled **Single Page Application (SPA)** client and a **RESTful API** backend database server.

```mermaid
graph TD
    A[Angular SPA Frontend] -- HTTP Requests + JWT Bearer --> B[Express.js REST API Backend]
    B -- SQL Queries --> C[(MySQL Database)]
    B -- File System --> D[PDF Uploads & Gatepasses]
    B -- SMTP Server --> E[Automated Email & Logs]
```

### A. Frontend Technology Stack
* **Framework**: Angular (v14+) using TypeScript.
* **UI Components**: Angular Material (`MatCard`, `MatSidenav`, `MatTable`, `MatDialog`, `MatPaginator`, `MatSort`).
* **Styling**: Vanilla CSS utilizing custom HSL color variables corresponding to BHEL's corporate design directives, dynamic transition animations, and dark-mode configurations.
* **Routing**: Angular Router configured with client-side guards (`AuthGuard`) preventing unauthenticated access.
* **API Interceptors**: `TokenInterceptor` intercepting every outbound HttpClient call to attach the stateless token.

### B. Backend Technology Stack
* **Runtime**: Node.js running an Express.js API framework.
* **Database Access**: Connection pools using `mysql2/promise` supporting async/await query execution.
* **Security & Encryptions**:
  * `bcrypt` for secure hashing of passwords.
  * `jsonwebtoken` to generate and verify stateless tokens containing user IDs, roles, and vendor context.
* **Document Compilation**:
  * `pdfkit` for programmatic generation of material gatepass certificates.
  * `qrcode` for generating encrypted QR codes on-the-fly.
* **Email System**: `nodemailer` with SMTP configurations to deliver notifications, logging outputs to `email_logs`.

---

## 3. Database Schema & Relational Model

The MySQL relational database enforces database constraints, indexing, and referential integrity. 

```mermaid
erDiagram
    roles ||--o{ users : "assigns"
    vendors ||--o{ users : "links"
    vendors ||--o{ outward_requests : "associated"
    vendors ||--o{ inward_requests : "associated"
    users ||--o{ outward_requests : "creates"
    users ||--o{ inward_requests : "creates"
    users ||--o{ approvals : "logs"
    users ||--o{ security_logs : "registers"
    gatepasses ||--o{ security_logs : "tracks"
    gatepasses ||--|| outward_requests : "assigned"
    gatepasses ||--|| inward_requests : "assigned"
```

### Database Tables Description

#### 1. `roles` (User Roles Registry)
* **Purpose**: Registers the user types inside the system.
* **Columns**:
  * `id` (INT UNSIGNED, PK, Auto-Increment)
  * `name` (VARCHAR(64), UNIQUE) - e.g., 'Admin', 'Vendor', 'OS Executive', 'Section Head', 'Security Officer'.
  * `description` (VARCHAR(255))
  * `created_at` / `updated_at` (TIMESTAMP)

#### 2. `vendors` (Subcontractors Profile)
* **Purpose**: Profiles the external suppliers or manufacturing shops working with BHEL-HPVP.
* **Columns**:
  * `id` (INT UNSIGNED, PK, Auto-Increment)
  * `code` (VARCHAR(50), UNIQUE) - e.g., 'VEND-001'.
  * `name` (VARCHAR(200))
  * `contact_person` (VARCHAR(150))
  * `email` (VARCHAR(150))
  * `phone` (VARCHAR(50))
  * `address` (TEXT)
  * `status` (ENUM('pending', 'approved', 'rejected', 'inactive'))
  * `gst_number` (VARCHAR(50))

#### 3. `users` (System Accounts)
* **Purpose**: Stores authentication credentials and links them to roles.
* **Columns**:
  * `id` (INT UNSIGNED, PK, Auto-Increment)
  * `role_id` (INT UNSIGNED, FK referencing `roles.id`)
  * `vendor_id` (INT UNSIGNED, NULLable, FK referencing `vendors.id`)
  * `username` (VARCHAR(100), UNIQUE)
  * `email` (VARCHAR(150), UNIQUE)
  * `password_hash` (VARCHAR(255))
  * `full_name` (VARCHAR(150))
  * `phone` (VARCHAR(50))
  * `is_active` (TINYINT(1), Default: 1)
  * `department` (VARCHAR(100))

#### 4. `gatepasses` (Issued Passes Log)
* **Purpose**: Tracks active gatepass document generation and movement state.
* **Columns**:
  * `id` (INT UNSIGNED, PK, Auto-Increment)
  * `gatepass_number` (VARCHAR(100), UNIQUE) - e.g., 'GP-OUT-20260617-00008'.
  * `request_type` (ENUM('outward', 'inward'))
  * `request_id` (INT UNSIGNED)
  * `qr_code_text` (VARCHAR(512))
  * `pdf_path` (VARCHAR(255))
  * `entry_status` (ENUM('pending', 'entered', 'exited'), Default: 'pending')
  * `entry_time` / `exit_time` (DATETIME, NULLable)
  * `issued_at` (TIMESTAMP)

#### 5. `outward_requests` (Materials Leaving Plant)
* **Purpose**: Outward movements from BHEL to Vendor facilities.
* **Columns**:
  * `id` (INT UNSIGNED, PK, Auto-Increment)
  * `vendor_id` (INT UNSIGNED, FK referencing `vendors.id`)
  * `created_by` (INT UNSIGNED, FK referencing `users.id`)
  * `material_name` (VARCHAR(200))
  * `material_code` (VARCHAR(100))
  * `quantity` (DECIMAL(12,2))
  * `unit` (VARCHAR(30)) - e.g., 'Nos', 'Kg', 'Meters'.
  * `purpose` (TEXT) - e.g., 'Fabrication', 'Repair'.
  * `vehicle_number` (VARCHAR(80))
  * `expected_return_date` (DATE)
  * `status` (ENUM('draft', 'pending', 'recommended', 'approved', 'rejected', 'security_verified', 'completed'))
  * `approval_stage` (ENUM('vendor', 'os_executive', 'section_head', 'security', 'completed'))
  * `gatepass_id` (INT UNSIGNED, FK referencing `gatepasses.id`)

#### 6. `inward_requests` (Materials Entering Plant)
* **Purpose**: Inward movements entering BHEL facilities.
* **Columns**:
  * `id` (INT UNSIGNED, PK, Auto-Increment)
  * `vendor_id` (INT UNSIGNED, FK referencing `vendors.id`)
  * `created_by` (INT UNSIGNED, FK referencing `users.id`)
  * `reference_gatepass_number` (VARCHAR(100)) - link to matching outward movement.
  * `finished_item_details` (TEXT)
  * `material_name` (VARCHAR(200))
  * `quantity` (DECIMAL(12,2))
  * `unit` (VARCHAR(30))
  * `vehicle_number` (VARCHAR(80))
  * `status` (ENUM('draft', 'pending', 'recommended', 'approved', 'rejected', 'security_verified', 'completed'))
  * `approval_stage` (ENUM('vendor', 'os_executive', 'section_head', 'security', 'completed'))
  * `gatepass_id` (INT UNSIGNED, FK referencing `gatepasses.id`)

#### 7. `approvals` (Workflow Actions)
* **Purpose**: Log history of recommend / approve / reject workflow stages.
* **Columns**:
  * `id` (INT UNSIGNED, PK, Auto-Increment)
  * `request_type` (ENUM('outward', 'inward'))
  * `request_id` (INT UNSIGNED)
  * `action_by` (INT UNSIGNED, FK referencing `users.id`)
  * `action_stage` (ENUM('os_executive', 'section_head', 'security'))
  * `action` (ENUM('recommend', 'approve', 'reject'))
  * `comment` (TEXT)

#### 8. `security_logs` (Security Gate Actions)
* **Purpose**: Stores actions taken by security officers at the physical gate.
* **Columns**:
  * `id` (INT UNSIGNED, PK, Auto-Increment)
  * `gatepass_id` (INT UNSIGNED, FK referencing `gatepasses.id`)
  * `verified_by` (INT UNSIGNED, FK referencing `users.id`)
  * `action` (ENUM('verify', 'entry', 'exit'))
  * `remarks` (TEXT)

#### 9. `audit_logs` (System Audit Trail)
* **Purpose**: Strict tracking for compliance showing system interactions.
* **Columns**:
  * `id` (INT UNSIGNED, PK, Auto-Increment)
  * `user_id` (INT UNSIGNED, FK referencing `users.id`)
  * `event_type` (VARCHAR(100)) - e.g., 'login', 'security_verify', 'gatepass_generated'.
  * `event_description` (TEXT)
  * `ip_address` (VARCHAR(45))
  * `user_agent` (VARCHAR(255))

#### 10. `email_logs` (SMTP Dispatch Tracker)
* **Purpose**: Stores historical log of sent emails.
* **Columns**:
  * `id` (INT UNSIGNED, PK, Auto-Increment)
  * `to_address` (VARCHAR(150))
  * `subject` (VARCHAR(255))
  * `body` (TEXT)
  * `status` (ENUM('pending', 'sent', 'failed'))
  * `error_message` (TEXT)

---

## 4. Sidebar Modules & Operations

### 1. Dashboard
* **Functionality**: Visual analytics and KPI counters.
* **Database Operations**: `SELECT COUNT(*)` on requests filtered by status.

### 2. Vendor Management
* **Functionality**: Admins can approve registered subcontractors or modify vendor settings.
* **Database Operations**: `SELECT` and `UPDATE` on `vendors` table.

### 3. Outward Requests
* **Functionality**: Creates requests to move materials out of BHEL.
* **Database Operations**: `INSERT` / `SELECT` / `UPDATE` on `outward_requests`.
* **Vendor Scoping**: Automatically filtered:
  `WHERE vendor_id = req.user.vendorId` (if Vendor).

### 4. Inward Requests
* **Functionality**: Creates requests to move materials into BHEL.
* **Database Operations**: `INSERT` / `SELECT` / `UPDATE` on `inward_requests`.

### 5. Approvals Queue
* **Functionality**: OS Executives and Section Heads review pending requests, enter remarks, and approve or reject them.
* **Database Operations**: `INSERT INTO approvals` and updates request statuses.

### 6. Gatepasses List
* **Functionality**: Section Heads compile and issue gatepasses. Users download generated PDFs.
* **Database Operations**: Creates `gatepasses` row and links it to the parent request.

### 7. Security Verification
* **Functionality**: Security Officer at the gate verifies passes using a camera or manual alphanumeric lookups.
* **Database Operations**: Updates `entry_status` in `gatepasses`, writes logs to `security_logs`, and transitions request status to `security_verified`.

### 8. Reports Module
* **Functionality**: Generates movement reports filtered by date ranges.
* **Database Operations**: Queries `inward_requests` and `outward_requests` tables between specified dates.

### 9. User, Role & Permissions Management
* **Functionality**: CRUD operations on users, status toggles, and dynamic role mappings.
* **Database Operations**: Writes/reads to `users`, `roles`, `permissions`, and `role_permissions` tables.

### 10. Notifications
* **Functionality**: Real-time notifications for workflow actions.
* **Database Operations**: Read/write on `notifications` table.

---

## 5. System Workflows

```
[Vendor] Create Request (Status: pending)
   ↓
[OS Executive] Review & Recommend Request (Status: recommended)
   ↓
[Section Head] Approve Request (Status: approved)
   ↓
[Section Head] Generate Gatepass (Status: completed, Gatepass PDF & QR Issued)
   ↓
[Security Officer] Verify Gatepass (Status: security_verified)
   ↓
[Security Officer] Mark Material Entry/Exit (Status: entered / exited)
```

---

## 6. Implementation & Deployment Setup

### Environment Configuration (`backend/.env`)
```env
PORT=5050
DB_HOST=localhost
DB_PORT=3306
DB_NAME=bhel_hpvp_gatepass
DB_USER=root
DB_PASSWORD=GV@sailusha1211
JWT_SECRET=mysecretkey
EMAIL_USER=sailushagiduthuri@gmail.com
EMAIL_PASS=your-google-app-password
```

### Installation Steps

1. **Database Schema Setup**:
   * Open the MySQL command line client:
     ```sql
     CREATE DATABASE bhel_hpvp_gatepass;
     USE bhel_hpvp_gatepass;
     SOURCE c:/Users/Sailusha/Downloads/BHEL-HPVP-project/backend/sql/schema.sql;
     ```

2. **Start Backend Server**:
   ```bash
   cd c:/Users/Sailusha/Downloads/BHEL-HPVP-project/backend
   npm install
   node server.js
   ```

3. **Start Frontend Client**:
   ```bash
   cd c:/Users/Sailusha/Downloads/BHEL-HPVP-project/frontend
   npm install
   npm run start
   ```

4. **Verify Application URL**:
   Open `http://localhost:4200` in your browser.
