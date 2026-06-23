# BHEL-HPVP Backend API Documentation

Base URL: `http://localhost:5050/api/v1`

## Authentication

### POST /auth/login
- Body: `{ "username": "...", "password": "..." }`
- Response: `{ "success": true, "data": { "token": "...", "user": {...} } }`

### POST /auth/register
- Body: `{ "username","email","password","role" }`
- Validation: username required, email valid, password min 8, role required
- Notes: Vendor self-registration allowed; creating roles other than Vendor requires Admin privileges
- Response: `{ "success": true, "message": "User registered successfully" }`

## Audit Logs

### GET /audit-logs
- Query: `page, limit, search, startDate, endDate, userId, activity`
- Auth: Admin
- Response: `{ "success": true, "data": [], "pagination": { total, page, limit } }`

## Email Logs

### GET /email-logs
- Query: `page, limit, search, status, startDate, endDate`
- Auth: Admin
- Response: `{ "success": true, "data": [], "pagination": {} }`

## Security Logs

### GET /security-logs
- Query: `page, limit, search, entry, exit, gatepassId, officerId`
- Auth: Admin or Security Officer
- Response: `{ "success": true, "data": [], "pagination": {} }`

## Reports

### GET /reports/daily|weekly|monthly
- Query: `vendorId, material, status, startDate, endDate`
- Auth: Admin/OS Executive/Section Head
- Response: `{ "success": true, "data": { outwardRequests: [], inwardRequests: [], gatepasses: [] } }`

### GET /reports/export/pdf
- Returns PDF download of report

### GET /reports/export/excel
- Returns Excel (.xlsx) download with sheets for outward, inward and gatepasses

## Uploads

### POST /uploads/outward
- Auth required
- Form-data: `file` (pdf/jpg/jpeg/png/docx/xlsx) max 10MB
- Response: `{ "success": true, "filePath": "uploads/outward/filename" }`

### POST /uploads/inward
- Auth required
- Form-data: `file`


## Errors
- 400 Validation errors: `{ success: false, errors: [...] }`
- 401 Authentication errors: `{ success: false, message: 'Authentication token required' }`
- 403 Forbidden: `{ success: false, message: 'Forbidden: insufficient privileges' }`
- 404 Not found: `{ success: false, message: 'X not found' }`

