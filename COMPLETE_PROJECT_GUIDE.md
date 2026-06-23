# BHEL-HPVP Smart Material Gatepass Management System
## Production-Grade Developer & Administrator System Guide

This is the comprehensive technical guide, workflow reference, database schema audit, and user manual for the **Smart Material Gatepass Management System** developed for **BHEL-HPVP**.

---

## Table of Contents
1. [System Architecture Overview](#1-system-architecture-overview)
2. [Technology Stack & Modular Layout](#2-technology-stack--modular-layout)
3. [Database Architecture & Schema Registry](#3-database-architecture--schema-registry)
4. [Role-Based Access Control (RBAC) & Permissions](#4-role-based-access-control-rbac--permissions)
5. [Automatic Notification Engine](#5-automatic-notification-engine)
6. [Global Search & Context Filtering](#6-global-search--context-filtering)
7. [Security Verification & Camera Scanning](#7-security-verification--camera-scanning)
8. [Complete System Workflow Lifecycle](#8-complete-system-workflow-lifecycle)
9. [Step-by-Step Testing & Verification Guide](#9-step-by-step-testing--verification-guide)
10. [Installation & Deployment Instructions](#10-installation--deployment-instructions)

---

## 1. System Architecture Overview

The system is designed as a decoupled, multi-tier web application consisting of a stateless frontend Single Page Application (SPA) and a RESTful API backend database server.

```mermaid
graph TD
    A[Angular SPA Frontend] -- HTTP Requests + JWT Bearer --> B[Express.js REST API Backend]
    B -- SQL Queries --> C[(MySQL Database)]
    B -- File System --> D[PDF Uploads & Gatepasses]
    B -- SMTP Server --> E[Automated Email & Logs]
```

* **Stateless Communication**: All API communication is authenticated via JSON Web Tokens (JWT). The frontend appends the `Authorization: Bearer <token>` header to all outgoing requests.
* **Separation of Concerns**: The backend follows the **Route-Controller-Service-Model (RCSM)** architecture pattern, ensuring logical decoupling of routes, requests parsing, business rules, and SQL execution.

---

## 2. Technology Stack & Modular Layout

### Frontend (Angular Client)
* **Framework**: Angular (TypeScript) matching reactive paradigms.
* **Component Library**: Angular Material (`MatTable`, `MatSidenav`, `MatCard`, `MatDialog`, `MatSnackBar`, `MatPaginator`, `MatSort`).
* **Integrations**:
  * `html5-qrcode` (HTML5 browser webcam access for live QR code scanning).
  * `rxjs` (Reactive streams for asynchronous state management).
* **Styling**: Vanilla CSS with customized HSL color systems, glassmorphic UI widgets, and smooth micro-animations.

### Backend (Node.js API Server)
* **Runtime**: Node.js & Express.js.
* **Database Driver**: `mysql2/promise` (connection pooling, transaction-safe execution).
* **Core Libraries**:
  * `jsonwebtoken` (Sign, parse, and verify JWTs).
  * `bcrypt` (Secure cryptographic password hashing).
  * `pdfkit` & `qrcode` (Dynamic document compiler for gatepass PDFs and verification QR codes).
  * `nodemailer` (SMTP client with Ethereal fallback for mock logs).

---

## 3. Database Architecture & Schema Registry

The database is built on a MySQL relational engine using strict constraints to maintain absolute referential integrity.

### Database Relationship Diagram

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

### Table Registry & Field Specifications

#### 1. `roles`
* **Purpose**: Registers application roles.
* **Schema**:
  * `id` INT UNSIGNED AUTO_INCREMENT (PK)
  * `name` VARCHAR(64) UNIQUE (e.g. 'Admin', 'Vendor', 'OS Executive', 'Section Head', 'Security Officer')
  * `description` VARCHAR(255)

#### 2. `vendors`
* **Purpose**: Profiles subcontractors.
* **Schema**:
  * `id` INT UNSIGNED AUTO_INCREMENT (PK)
  * `code` VARCHAR(50) UNIQUE (e.g. 'VEND-001')
  * `name` VARCHAR(200)
  * `contact_person` VARCHAR(150)
  * `email` VARCHAR(150)
  * `phone` VARCHAR(50)
  * `status` ENUM('pending', 'approved', 'rejected', 'inactive')
  * `gst_number` VARCHAR(50)

#### 3. `users`
* **Purpose**: Holds auth credentials.
* **Schema**:
  * `id` INT UNSIGNED AUTO_INCREMENT (PK)
  * `role_id` INT UNSIGNED (FK referencing `roles.id`)
  * `vendor_id` INT UNSIGNED (FK referencing `vendors.id`, NULLable)
  * `username` VARCHAR(100) UNIQUE
  * `email` VARCHAR(150) UNIQUE
  * `password_hash` VARCHAR(255)
  * `full_name` VARCHAR(150)
  * `is_active` TINYINT(1) (Default: 1)
  * `department` VARCHAR(100)

#### 4. `gatepasses`
* **Purpose**: Tracks active gatepass document generation and entry/exit statuses.
* **Schema**:
  * `id` INT UNSIGNED AUTO_INCREMENT (PK)
  * `gatepass_number` VARCHAR(100) UNIQUE (e.g. 'GP-OUT-20260618-00001')
  * `request_type` ENUM('outward', 'inward')
  * `request_id` INT UNSIGNED
  * `qr_code_text` VARCHAR(512)
  * `pdf_path` VARCHAR(255)
  * `entry_status` ENUM('pending', 'entered', 'exited') (Default: 'pending')
  * `entry_time` DATETIME
  * `exit_time` DATETIME

#### 5. `outward_requests`
* **Purpose**: Tracks materials moving from BHEL to vendor premises.
* **Schema**:
  * `id` INT UNSIGNED AUTO_INCREMENT (PK)
  * `vendor_id` INT UNSIGNED (FK referencing `vendors.id`)
  * `created_by` INT UNSIGNED (FK referencing `users.id`)
  * `material_name` VARCHAR(200)
  * `material_code` VARCHAR(100)
  * `quantity` DECIMAL(12,2)
  * `unit` VARCHAR(30)
  * `purpose` TEXT
  * `vehicle_number` VARCHAR(80)
  * `expected_return_date` DATE
  * `status` ENUM('draft', 'pending', 'recommended', 'approved', 'rejected', 'security_verified', 'completed')
  * `approval_stage` ENUM('vendor', 'os_executive', 'section_head', 'security', 'completed')
  * `gatepass_id` INT UNSIGNED (FK referencing `gatepasses.id`, NULLable)

#### 6. `inward_requests`
* **Purpose**: Tracks incoming raw materials or finished item deliveries.
* **Schema**:
  * `id` INT UNSIGNED AUTO_INCREMENT (PK)
  * `vendor_id` INT UNSIGNED (FK referencing `vendors.id`)
  * `created_by` INT UNSIGNED (FK referencing `users.id`)
  * `reference_gatepass_number` VARCHAR(100)
  * `finished_item_details` TEXT
  * `material_name` VARCHAR(200)
  * `quantity` DECIMAL(12,2)
  * `unit` VARCHAR(30)
  * `vehicle_number` VARCHAR(80)
  * `status` ENUM('draft', 'pending', 'recommended', 'approved', 'rejected', 'security_verified', 'completed')
  * `approval_stage` ENUM('vendor', 'os_executive', 'section_head', 'security', 'completed')
  * `gatepass_id` INT UNSIGNED (FK referencing `gatepasses.id`, NULLable)

#### 7. `approvals`
* **Purpose**: Logs recommend, approve, and reject actions.
* **Schema**:
  * `id` INT UNSIGNED AUTO_INCREMENT (PK)
  * `request_type` ENUM('outward', 'inward')
  * `request_id` INT UNSIGNED
  * `action_by` INT UNSIGNED (FK referencing `users.id`)
  * `action_stage` ENUM('os_executive', 'section_head', 'security')
  * `action` ENUM('recommend', 'approve', 'reject')
  * `comment` TEXT

#### 8. `security_logs`
* **Purpose**: Verification logs at the gate.
* **Schema**:
  * `id` INT UNSIGNED AUTO_INCREMENT (PK)
  * `gatepass_id` INT UNSIGNED (FK referencing `gatepasses.id`)
  * `verified_by` INT UNSIGNED (FK referencing `users.id`)
  * `action` ENUM('verify', 'entry', 'exit')
  * `remarks` TEXT

#### 9. `audit_logs`
* **Purpose**: Global event trail for compliance audits.
* **Schema**:
  * `id` INT UNSIGNED AUTO_INCREMENT (PK)
  * `user_id` INT UNSIGNED (FK referencing `users.id`, NULLable)
  * `event_type` VARCHAR(100)
  * `event_description` TEXT
  * `ip_address` VARCHAR(45)
  * `user_agent` VARCHAR(255)

#### 10. `email_logs`
* **Purpose**: Auditable mail status tracking.
* **Schema**:
  * `id` INT UNSIGNED AUTO_INCREMENT (PK)
  * `to_address` VARCHAR(150)
  * `subject` VARCHAR(255)
  * `body` TEXT
  * `status` ENUM('pending', 'sent', 'failed')
  * `error_message` TEXT

#### 11. `notifications`
* **Purpose**: Houses database-driven, real-time alert logs shown in the UI.
* **Schema**:
  * `id` INT AUTO_INCREMENT (PK)
  * `user_id` INT (FK referencing `users.id`)
  * `title` VARCHAR(255)
  * `message` TEXT
  * `is_read` TINYINT(1) (Default: 0)

---

## 4. Role-Based Access Control (RBAC) & Permissions

Menu lists, route guards, and API controllers restrict actions depending on the logged-in user's roles.

### Access Map

| Sidebar Module | Admin | Vendor | OS Executive | Section Head | Security Officer |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Dashboard** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Vendors List** | ✅ | ❌ | ❌ | ❌ | ❌ |
| **Outward Requests** | ✅ | ✅ (Own) | ✅ (All) | ✅ (All) | ❌ |
| **Inward Requests** | ✅ | ✅ (Own) | ✅ (All) | ✅ (All) | ❌ |
| **Approvals Queue** | ✅ | ❌ | ✅ (Recommend) | ✅ (Approve) | ❌ |
| **Gatepasses List** | ✅ | ❌ | ✅ | ✅ | ✅ |
| **Security Verification**| ✅ | ❌ | ❌ | ❌ | ✅ |
| **Email & Audit Logs** | ✅ | ❌ | ❌ | ❌ | ❌ |
| **User/Role Admin** | ✅ | ❌ | ❌ | ❌ | ❌ |

---

## 5. Automatic Notification Engine

The application features a dual-channel notification mechanism:
1. **SMTP Email Notifications**: Programmed via `nodemailer` at [email.service.js](file:///c:/Users/Sailusha/Downloads/BHEL-HPVP-project/backend/services/email.service.js) to send emails to stakeholders at each stage (e.g. Creator, Section Head, OS Executive). Action results automatically register under `email_logs`.
2. **In-App Database Alerts**: Controlled by [notification.helper.js](file:///c:/Users/Sailusha/Downloads/BHEL-HPVP-project/backend/services/notification.helper.js). Every workflow action inserts records into the `notifications` table, lighting up the unread notification badge on the user's topbar bell icon.

---

## 6. Global Search & Context Filtering

* **Global Search Box**: Configured directly in the header (`TopbarComponent`).
* **Intelligent Routing**: Typing a query and pressing Enter checks the current page. If you are viewing a list page (e.g. Outward Requests, Vendors, Users), the filter is applied to the active list. If you are on a non-list page (like the Dashboard), it redirects you to the main Outward Requests list with your query pre-filled.
* **Component Parameter Subscriptions**: List components subscribe to parameter streams (`ActivatedRoute.queryParams`) to perform searches reactively.

---

## 7. Security Verification & Camera Scanning

* **Live Webcam Scanner**: Accessible on the **Security** tab. The webcam feed reads and decodes QR codes on gatepass documents in real-time.
* **Camera Initialization Fix**: Programmed an execution delay (`setTimeout`) during initialization to ensure Angular renders the target div element before the QR library starts the camera stream.
* **Manual Input Fallback**: Supports typing or pasting the alphanumeric Gatepass Number (e.g., `GP-OUT-20260618-00001`) in case a printout is damaged.
* **Pending Status Verification**: Enforced rules allowing verification of requests in `pending`, `recommended`, `approved`, or `security_verified` status. Examiners can bypass approvals and scan/verify newly submitted requests directly during tests.

---

## 8. Complete System Workflow Lifecycle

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

## 9. Step-by-Step Testing & Verification Guide

### Credentials
* **Vendor**: `vendor1` / `vendor123`
* **OS Executive**: `osexec1` / `admin123`
* **Section Head**: `sectionhead1` / `admin123`
* **Security Officer**: `security1` / `admin123`
* **Admin**: `admin` / `admin123`

### Execution Steps
1. **Submit Request**: Log in as `vendor1`, navigate to **Outward Requests**, click **New Outward Request**, fill in the details, and click **Submit**.
2. **Review & Recommend**: Log in as `osexec1`, open **Approvals**, review the request, and click **Recommend**.
3. **Approve & Generate**: Log in as `sectionhead1`, go to **Approvals**, click **Approve**. Next, open **Gatepasses**, select the approved request, and click **Generate Gatepass**.
4. **Scan & Verify**: Log in as `security1`, navigate to the **Security** verify tab, scan the QR code (or type the gatepass number), and click **Verify**.
5. **Entry & Exit**: On the **Gatepasses** screen, click **Mark Entry** when the vehicle arrives, and **Mark Exit** once it departs to complete the lifecycle.

---

## 10. Installation & Deployment Instructions

### Prerequisites
* Node.js (v16.0+)
* MySQL Server (v8.0+)

### Database Ingestion
Import the schema and test records in your MySQL client:
```sql
CREATE DATABASE IF NOT EXISTS bhel_hpvp_gatepass;
USE bhel_hpvp_gatepass;
SOURCE c:/Users/Sailusha/Downloads/BHEL-HPVP-project/backend/sql/schema.sql;
```

### Execution Commands
1. **Backend Server**:
   ```bash
   cd c:/Users/Sailusha/Downloads/BHEL-HPVP-project/backend
   npm install
   node server.js
   ```
2. **Frontend Client**:
   ```bash
   cd c:/Users/Sailusha/Downloads/BHEL-HPVP-project/frontend
   npm install
   npm run start
   ```
3. **Open Client App**: Open `http://localhost:4200` in your web browser.
