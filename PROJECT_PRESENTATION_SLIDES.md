# BHEL-HPVP Smart Material Gatepass Management System
## Project Presentation Slide Deck (12-Slide Structure)

This document contains the complete content, visual layout recommendations, and speaker scripts for presenting your project to your mentor or final-year evaluation jury.

---

### Slide 1: Title Slide
* **Slide Title**: Smart Material Gatepass Management System
* **Subtitle**: Digitalizing Material Workflows and Security Logs for BHEL-HPVP
* **Visual Layout**: 
  * BHEL-HPVP corporate theme colors (Deep Blue & Golden yellow accents).
  * A premium mockup of the application login page or dashboard.
* **Content**:
  * **Presented By**: [Your Name]
  * **Role/Degree**: Final Year Project Presentation
  * **Mentor**: [Mentor's Name]
* **Speaker Notes**:
  > "Good morning respected mentor and external examiners. Today, I am presenting my project, the 'Smart Material Gatepass Management System', developed specifically to modernize and secure the material logistics and subcontractor workflows at BHEL-HPVP. Let us begin with the core challenges we addressed."

---

### Slide 2: Problem Statement & Context
* **Slide Title**: Challenges in Manual Gatepass Systems
* **Visual Layout**: A simple split-screen layout contrasting "Paper-Based System" vs "Security Risks".
* **Content**:
  * **Lack of Audit Trail**: Paper logs are hard to index, search, and verify.
  * **Security Risks**: Gatepasses can be forged, modified, or re-used without authorization.
  * **Approval Bottlenecks**: Delays in securing signatures physically from OS Executives and Section Heads.
  * **Difficult Tracking**: Hard to identify returnable materials, leading to logistics delays and inventory leakages.
* **Speaker Notes**:
  > "At BHEL-HPVP, raw materials and parts are constantly sent out to vendors for fabrication or repair. The legacy paper-based process was slow and hard to audit. Gatepasses could be tampered with, physical signatures took hours to acquire, and tracking when materials were expected back was a major operational challenge. This motivated us to design a digital system."

---

### Slide 3: Proposed Solution
* **Slide Title**: The Proposed Smart Gatepass System
* **Visual Layout**: A central icon representing "Secure Digital Core" with 4 arrows pointing outwards to key features: RBAC, Live QR, Real-Time Auditing, and Auto-Notification.
* **Content**:
  * **Stateless Authentication**: Secured API endpoints using JSON Web Tokens (JWT).
  * **Role-Based Workflows**: Tailored views and permissions for Vendors, Executives, Section Heads, and Security.
  * **Programmatic PDF & QR Code**: Gatepasses compiled dynamically as tamper-proof PDFs with encrypted QR codes.
  * **Automated Log Audits**: Tracks user events, gate entries, and email triggers automatically.
* **Speaker Notes**:
  > "Our proposed system replaces paper with a secure web application. We implemented stateless JWT authentication for security, role-based workflows for operational division of labor, programmatic PDF compilation with encrypted QR codes for verification, and comprehensive audit logs for compliance."

---

### Slide 4: System Architecture
* **Slide Title**: System Architecture & Stacking
* **Visual Layout**: Insert the architecture flow diagram here:
  `Angular SPA` → `Express.js REST API` → `MySQL Database` & `File Uploads/SMTP`.
* **Content**:
  * **Client Layer**: Single Page Application (SPA) built on Angular 14+ and Angular Material.
  * **Server Layer**: Node.js & Express.js REST API using the Route-Controller-Service-Model (RCSM) design pattern.
  * **Database Layer**: Relational MySQL schema with strict foreign keys, transaction pools, and data indexes.
  * **Integrations**: Camera QR scanning (`html5-qrcode`), PDF generator (`pdfkit`), and SMTP services (`nodemailer`).
* **Speaker Notes**:
  > "This diagram represents the three-tier system architecture. The client-side Single Page Application is built with Angular. It communicates via HTTP requests appending a JWT token to our Express.js backend. The backend manages logical routes, controllers, and services, writing transactional queries to a MySQL database while saving physical PDFs and sending SMTP alerts."

---

### Slide 5: Database Relational Model
* **Slide Title**: Database Architecture & Schema
* **Visual Layout**: Include a clean Entity Relationship Diagram (ERD) showing:
  `users` linked to `roles` and `vendors`, `gatepasses` linked to `outward_requests` / `inward_requests` and `security_logs`.
* **Content**:
  * **Strict Constraints**: Foreign keys prevent orphan records (e.g. `ON DELETE RESTRICT`).
  * **Audit Tables**: Dedicated `audit_logs`, `security_logs`, and `email_logs` tables.
  * **Indexes**: Added to `status` and `vendor_id` fields to optimize search queries and reports.
* **Speaker Notes**:
  > "Data integrity is critical for security audits. The MySQL relational database uses strict foreign keys to maintain referential integrity. We also designed dedicated tables for tracking security checks at the gate, audit trails, and email delivery statuses, complete with SQL indexes to keep report generation fast."

---

### Slide 6: Multi-Level Approval Workflow
* **Slide Title**: Multi-Level Workflow Lifecycle
* **Visual Layout**: A horizontal timeline showing the progression:
  `Vendor (Pending)` → `OS Exec (Recommended)` → `Section Head (Approved/Issued)` → `Security (Verified/Entered/Exited)`.
* **Content**:
  * **Draft/Pending**: Vendor creates the outward/inward material request.
  * **Recommended**: OS Executive reviews specifications and adds recommendations.
  * **Approved**: Section Head grants final authorization and issues the PDF gatepass.
  * **Verified**: Security Officer scans the gatepass at the plant gate.
  * **Entered/Exited**: Gate entry and exit times recorded, closing the cycle.
* **Speaker Notes**:
  > "This slide outlines the workflow lifecycle. It starts with the vendor submitting a request. An OS Executive must review and recommend it. Next, a Section Head approves it and generates a gatepass containing a PDF and QR code. Finally, the Security Officer verifies the gatepass and logs vehicle entry and exit timestamps, which transitions the request to completed."

---

### Slide 7: Core UI Modules & RBAC
* **Slide Title**: Sidebar Modules & Access Controls
* **Visual Layout**: A table mapping roles to access permissions:
  * *Admin*: Full system access.
  * *Vendor*: Create requests and view their own files.
  * *OS Executive*: Recommend requests.
  * *Section Head*: Approve requests and generate gatepasses.
  * *Security*: Scan QR codes and record vehicle entry/exit.
* **Content**:
  * **Inward & Outward Requests**: Enforces vendor data isolation.
  * **Approvals Queue**: Role-restricted action buttons.
  * **Security Verification**: Camera view and manual input.
  * **Audit & Email Logs**: Viewable only by System Administrators.
* **Speaker Notes**:
  > "Here is our Role-Based Access Control (RBAC) matrix. The sidebar menu adjusts dynamically depending on the user's role. For example, vendors only see their own requests. OS Executives and Section Heads manage the approval queue, while Security Officers only access the verification screens. Audit logs and email logs are strictly restricted to administrators."

---

### Slide 8: Development Highlights & Audits
* **Slide Title**: Key Implementation & Auditing Features
* **Visual Layout**: Four quadrants: JWT Interceptors, Data Isolation, Live Camera Scanning, and Automated Alerts.
* **Content**:
  * **Stateless Security**: Custom HTTP interceptor appends JWT signatures automatically.
  * **Subcontractor Data Isolation**: Backend scopes vendor lookups so organization details cannot be leaked.
  * **On-the-fly PDF Generation**: программеatically compiles PDFs with embedded QR codes.
  * **In-App Notifications**: Workflow events dynamically trigger topbar alert badges.
* **Speaker Notes**:
  > "During development, we focused heavily on security. We built a JWT interceptor pipeline on the frontend and custom routing guards on the backend. We also resolved vendor data isolation, added program-level PDF/QR compiling, and built a dynamic notification system that alerts users in real-time."

---

### Slide 9: Security Verification Module
* **Slide Title**: Security Gate Verification Details
* **Visual Layout**: Screenshot of the Security Verification panel showing the manual search field and the live QR camera scanning feed.
* **Content**:
  * **Live QR Code Scan**: Accesses video inputs via the HTML5 browser API.
  * **Manual Alphanumeric Fallback**: Accept typed gatepass numbers (e.g. `GP-OUT-20260617-00008`) for flexibility.
  * **Re-Verification Support**: Allows security re-scans of vehicles that are already verified but still within BHEL premises.
* **Speaker Notes**:
  > "This is a detailed view of the Security Verification module used at the gate. It accesses the device camera to decode QR codes. We also built an alphanumeric fallback search so security can manually enter gatepass numbers if a printed document is damaged. The database allows scanning a vehicle multiple times while it is still pending entry or exit."

---

### Slide 10: Reports & Audit Logs
* **Slide Title**: Compliance, Reports & Auditing
* **Visual Layout**: Screenshots of the Reports query panel (date-pickers) and the Audit Logs list.
* **Content**:
  * **Custom Date Queries**: Filters material movement summaries.
  * **Export Options**: Export lists as CSV files.
  * **System-Wide Auditing**: Logs event types, user actions, IP addresses, and browsers for security reviews.
* **Speaker Notes**:
  > "For compliance and reporting, administrators can filter material movements by date ranges and export them as CSV files. Additionally, the system captures a read-only audit trail logging every user action, IP address, and browser agent to prevent fraud."

---

### Slide 11: Future Scope & Enhancements
* **Slide Title**: Future Scope
* **Visual Layout**: Three horizontal blocks: Smart Cameras (OCR), SMS/WhatsApp Integration, and ERP/SAP Link.
* **Content**:
  * **Automatic License Plate Recognition (ALPR)**: Using OCR cameras at the gate to automatically verify vehicle registration numbers.
  * **SMS & WhatsApp Alerts**: Instantly send Gatepass PDFs and verification status updates to truck drivers' mobile phones.
  * **SAP / ERP Integration**: Sync material quantity counts directly with BHEL inventory ledgers.
* **Speaker Notes**:
  > "Looking ahead, the system can be expanded with automatic license plate recognition using OCR cameras, instant WhatsApp or SMS gatepass notifications to truck drivers, and direct integration with BHEL's ERP or SAP databases to keep inventory ledgers synchronized in real-time."

---

### Slide 12: Conclusion & Q&A
* **Slide Title**: Thank You
* **Visual Layout**: A simple "Questions?" slide with contact info and system links.
* **Content**:
  * **Summary**: Enforces security, automates workflows, and secures logistics at BHEL-HPVP.
  * **Technologies**: Angular, Node.js, Express, MySQL.
  * **Questions?**
* **Speaker Notes**:
  > "In conclusion, the system delivers a secure, automated, and audited gatepass workflow. I want to thank BHEL-HPVP and my project mentor for their guidance during development. I am now open to any questions. Thank you."
