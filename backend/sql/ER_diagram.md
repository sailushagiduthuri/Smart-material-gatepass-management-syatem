# ER Diagram Description

This database models the Smart Material Gatepass Management System for BHEL-HPVP.

## Entities and Relationships

- `roles`
  - Contains application roles: Admin, Vendor, OS Executive, Section Head, Security Officer.
  - One-to-many relationship with `users`.

- `users`
  - Stores authenticated application users.
  - Each user belongs to a role and may be linked to a vendor record if role is Vendor.
  - One-to-many relationship with `outward_requests`, `inward_requests`, `approvals`, `security_logs`, `audit_logs`, and `email_logs`.

- `vendors`
  - Stores vendor company details, contact info, and registration status.
  - One-to-many relationship with `outward_requests` and `inward_requests`.

- `outward_requests`
  - Represents material leaving BHEL premises for vendors.
  - Tracks request metadata, current status, audit history, and associated gatepass.
  - One-to-many relationship with `approvals`, `security_logs`, and `audit_logs`.
  - One-to-one relationship with `gatepasses` via `gatepass_id`.

- `inward_requests`
  - Represents material returning to BHEL from vendors or finished item receipt.
  - Similar workflow and status tracking as `outward_requests`.
  - One-to-many relationship with `approvals`, `security_logs`, and `audit_logs`.
  - One-to-one relationship with `gatepasses` via `gatepass_id`.

- `approvals`
  - Stores workflow approval actions for both outward and inward requests.
  - Foreign keys to `users` and either `outward_requests` or `inward_requests`.
  - Tracks approval stage, decision, comments, and timestamps.

- `gatepasses`
  - Generated after request approvals.
  - Contains unique gatepass number, QR code payload, status, entry/exit timestamps, and document path.
  - Links to either an outward or inward request.

- `security_logs`
  - Records gatepass verifications and security officer actions.
  - Foreign keys to `gatepasses` and `users`.

- `audit_logs`
  - Stores activity entries for login, request actions, approvals, and verification events.
  - Linked to users and optionally to request or gatepass IDs.

- `email_logs`
  - Stores email notifications sent by the system.
  - Records event type, recipients, subject, status, and timestamps.

## Remarks

- The `status` fields are normalized by enumeration values stored in request tables.
- Approval history is retained in the `approvals` table for audit and tracking.
- The `gatepasses` table stores both outward and inward gatepass records, with optional references to related requests.
- Security and audit records preserve trail visibility for all critical actions.
