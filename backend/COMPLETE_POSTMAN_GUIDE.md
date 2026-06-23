# BHEL-HPVP Smart Material Gatepass Management System - Postman API Guide

This guide describes how to connect, authenticate, and perform operations on every module in the BHEL-HPVP Smart Material Gatepass System.

---

## 1. Postman Environment Setup

Ensure you have imported the Postman Environment file ([postman_environment_bhel_hpvp.json](file:///c:/Users/Sailusha/Downloads/BHEL-HPVP-project/backend/postman_environment_bhel_hpvp.json)). It contains these variables:

* **`base_url`**: `http://localhost:5050/api/v1` (The address where the Node/Express server is listening)
* **`token`**: The active JWT authentication bearer token.

### 💡 Automating Token Updates
The Postman Collection ([postman_collection_complete.json](file:///c:/Users/Sailusha/Downloads/BHEL-HPVP-project/backend/postman_collection_complete.json)) has a **pre-configured test script** on all Login requests. When you hit **Send** on a login API, the test script runs:
```javascript
var response = pm.response.json();
if (response.success && response.data && response.data.token) {
    pm.environment.set("token", response.data.token);
    pm.collectionVariables.set("token", response.data.token);
}
```
This means you do **not** need to manually copy-paste the token into environment variables after logging in.

---

## 2. API Endpoints Reference

### 📂 Folder 1: Authentication
* **POST `/auth/login`**: Authenticate and get JWT token.
  * Body: `{ "username": "admin", "password": "admin123" }`
* **POST `/auth/register`**: Self-register new Vendor account.
  * Body: `{ "username": "vendor.new", "email": "newvendor@example.com", "password": "Password@123", "role": "Vendor" }`

### 📂 Folder 2: Users Module
* **GET `/users`**: List all users (Admin only).
  * Response: `{ "success": true, "data": [{ "id": 1, "username": "admin.bhel", "email": "admin@bhel.com", "role": "Admin", "status": "active" }] }`
* **GET `/users/:id`**: Get user profile details by ID.
* **POST `/users`**: Create a user account (Admin only).
  * Body: `{ "username": "security.user", "email": "security@bhel.com", "password": "Security123", "role_id": 5 }`
* **PUT `/users/:id`**: Update user profile (Admin/Self).
  * Body: `{ "email": "newadmin@bhel.com", "status": "active" }`
* **DELETE `/users/:id`**: Deactivate user (Admin only).

### 📂 Folder 3: Roles Module
* **GET `/roles`**: Retrieve list of application roles.
  * Response: `[ { "id": 1, "name": "Admin" }, { "id": 2, "name": "Vendor" } ]`
* **POST `/roles`**: Create a new role (Admin only).
  * Body: `{ "name": "Security Officer", "description": "Can verify gatepasses" }`
* **PUT `/roles/:id`**: Edit role name or description (Admin only).
  * Body: `{ "name": "Senior Security Officer" }`
* **DELETE `/roles/:id`**: Remove role definition (Admin only).

### 📂 Folder 4: Permissions Module
* **GET `/permissions`**: Retrieve permissions registry.
  * Response: `[ { "id": 1, "permission_name": "create_vendor" } ]`
* **POST `/permissions`**: Create a new permission (Admin only).
  * Body: `{ "permission_name": "approve_outward", "description": "Approve outward requests" }`
* **PUT `/permissions/:id`**: Edit permission identifier (Admin only).
  * Body: `{ "permission_name": "approve_inward" }`
* **DELETE `/permissions/:id`**: Delete permission definition (Admin only).

### 📂 Folder 5: Role Permissions Module
* **POST `/role-permissions`**: Map a permission to a user role (Admin only).
  * Body: `{ "role_id": 5, "permission_id": 2 }`
* **GET `/role-permissions`**: List mapped permissions per role.
  * Response: `[ { "id": 1, "role": "Security Officer", "permission": "verify_gatepass" } ]`
* **DELETE `/role-permissions/:id`**: Remove permission link from role (Admin only).

### 📂 Folder 6: Notifications Module
* **GET `/notifications`**: Retrieve user notifications.
  * Response: `[ { "id": 1, "title": "New Outward Request", "message": "Outward Request #12 waiting for approval", "is_read": false } ]`
* **GET `/notifications/:id`**: Retrieve specific notification by ID.
* **POST `/notifications`**: Send notification alert to user.
  * Body: `{ "user_id": 3, "title": "New Gatepass", "message": "Gatepass generated successfully" }`
* **PUT `/notifications/:id/read`**: Mark notification as read.
* **DELETE `/notifications/:id`**: Remove notification alert from list.

### 📂 Folder 7: Attachments Module
* **GET `/attachments`**: List all uploaded attachments.
  * Response: `[ { "id": 1, "file_name": "invoice.pdf", "file_path": "/uploads/invoice.pdf" } ]`
* **GET `/attachments/:id`**: Retrieve attachment metadata details.
* **POST `/attachments/upload`**: Upload attachment file (Form Data).
  * Fields: `file` (File), `request_id` (Text), `request_type` (Text: outward/inward).
* **GET `/attachments/:id/download`**: Download attachment file resource.
* **DELETE `/attachments/:id`**: Remove attachment and delete from filesystem.

---

### 📂 Folder 1: Authentication (Additional Endpoint)
* **POST `/auth/logout`**: Revoke and perform stateless logout confirmation.
  * Headers: `Authorization: Bearer {{token}}`
  * Response: `{ "success": true, "message": "Logged out successfully" }`

### 📂 Folder 13: Profile Module
* **GET `/profile`**: Retrieve profile details for the currently logged-in user.
  * Headers: `Authorization: Bearer {{token}}`
  * Response:
    ```json
    {
      "success": true,
      "data": {
        "id": 1,
        "name": "Admin User",
        "username": "admin",
        "email": "admin@bhel.com",
        "role": "Admin",
        "department": "Supply Chain"
      }
    }
    ```
* **PUT `/profile`**: Update profile details.
  * Body: `{ "name": "Admin User", "email": "admin@bhel.com", "department": "Supply Chain" }`
* **POST `/profile/change-password`**: Updates user password (requires verification of existing password).
  * Body: `{ "currentPassword": "admin123", "newPassword": "Admin@2026" }`
* **POST `/profile/enable-2fa`**: Enable 2-Factor Authentication.
* **POST `/profile/disable-2fa`**: Disable 2-Factor Authentication.

### 📂 Folder 14: Settings Module
* **GET `/settings`**: Get general settings preferences (auto-creates default preferences row if missing).
  * Response:
    ```json
    {
      "success": true,
      "data": {
        "start_page": "dashboard",
        "notification_preference": "all",
        "auto_refresh": true
      }
    }
    ```
* **PUT `/settings`**: Save general settings preferences.
  * Body: `{ "start_page": "dashboard", "notification_preference": "all", "auto_refresh": true }`
* **GET `/settings/notifications`**: Get notification preferences.
* **PUT `/settings/notifications`**: Update notification preferences.
  * Body: `{ "notification_preference": "all" }` *(Allowed: `all`, `important`, `gatepass`, `approvals`, `none`)*
* **GET `/settings/dashboard`**: Get dashboard preferences.
* **PUT `/settings/dashboard`**: Update dashboard preferences.
  * Body: `{ "start_page": "dashboard", "auto_refresh": true }`

