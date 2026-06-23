# BHEL-HPVP Backend Postman Guide

## Base URL

`http://localhost:5050/api/v1`

## Postman Environment Variables

Create a Postman environment with:

- `base_url` = `http://localhost:5050/api/v1`
- `token` = ``

## How to use this guide

1. Start the backend server from `backend` folder:
   - `node server.js`
2. Open Postman.
3. Create a new environment and add the variables above.
4. Use `{{base_url}}` in all request URLs.
5. After login, set `token` to the raw JWT value returned by the login response.
6. Add the header `Authorization: Bearer {{token}}` to all protected requests.

---

## Authentication

### Login

- `POST {{base_url}}/auth/login`
- Headers:
  - `Content-Type: application/json`
- Body:
```json
{
  "username": "admin",
  "password": "admin123"
}
```

- Response example:
```json
{
  "success": true,
  "data": {
    "token": "<JWT_TOKEN>",
    "user": { ... }
  }
}
```

After login, set `token` to the raw JWT value returned in `data.token`.

### Register

- `POST {{base_url}}/auth/register`
- Headers:
  - `Content-Type: application/json`
- Body:
```json
{
  "username": "vendor1",
  "email": "vendor1@test.com",
  "password": "Password@123",
  "role": "Vendor"
}
```

> Note: Vendor self-registration is allowed, but creating non-Vendor roles typically requires Admin privileges.

---

## Health Check

- `GET {{base_url}}/health`
- No authorization required.

---

## Vendors

### List vendors

- `GET {{base_url}}/vendors`
- Authorization: Admin, OS Executive, Section Head

### Get vendor by ID

- `GET {{base_url}}/vendors/:id`
- Authorization: Admin, OS Executive, Section Head

### Create vendor

- `POST {{base_url}}/vendors`
- Authorization: Admin
- Headers:
  - `Content-Type: application/json`
- Body:
```json
{
  "code": "VEND-003",
  "name": "New Vendor Name",
  "contact_person": "Vendor Contact",
  "email": "vendor3@example.com",
  "phone": "9876543210",
  "address": "Address line",
  "status": "approved",
  "gst_number": "27AAAAA0000A1Z5"
}
```

### Update vendor

- `PUT {{base_url}}/vendors/:id`
- Authorization: Admin
- Body example:
```json
{
  "name": "Updated Vendor Name",
  "status": "approved"
}
```

### Delete vendor

- `DELETE {{base_url}}/vendors/:id`
- Authorization: Admin

---

## Outward Requests

### Create outward request

- `POST {{base_url}}/outward-requests`
- Authorization: Vendor
- Headers:
  - `Content-Type: application/json`
- Body:
```json
{
  "vendor_id": 1,
  "material_name": "Steel Rods",
  "material_code": "SR-100",
  "quantity": 100,
  "unit": "Nos",
  "purpose": "Production",
  "vehicle_number": "MH12AB1234",
  "expected_return_date": "2026-07-01",
  "attachment_path": "uploads/outward/example.pdf"
}
```

### List outward requests

- `GET {{base_url}}/outward-requests`
- Authorization: Admin, Vendor, OS Executive, Section Head, Security Officer

### Get outward request by ID

- `GET {{base_url}}/outward-requests/:id`
- Authorization: Admin, Vendor, OS Executive, Section Head, Security Officer

### Recommend outward request

- `POST {{base_url}}/outward-requests/:id/recommend`
- Authorization: OS Executive
- Body:
```json
{
  "comment": "Recommend this outward movement"
}
```

### Approve outward request

- `POST {{base_url}}/outward-requests/:id/approve`
- Authorization: Section Head
- Body:
```json
{
  "comment": "Approved"
}
```

### Reject outward request

- `POST {{base_url}}/outward-requests/:id/reject`
- Authorization: OS Executive, Section Head
- Body:
```json
{
  "comment": "Rejected due missing details"
}
```

---

## Inward Requests

### Create inward request

- `POST {{base_url}}/inward-requests`
- Authorization: Vendor
- Headers:
  - `Content-Type: application/json`
- Body:
```json
{
  "vendor_id": 1,
  "material_name": "Finished Goods",
  "material_code": "FG-200",
  "quantity": 50,
  "unit": "Nos",
  "vehicle_number": "MH12CD5678",
  "return_date": "2026-07-05"
}
```

### List inward requests

- `GET {{base_url}}/inward-requests`
- Authorization: Admin, Vendor, OS Executive, Section Head, Security Officer

### Get inward request by ID

- `GET {{base_url}}/inward-requests/:id`
- Authorization: Admin, Vendor, OS Executive, Section Head, Security Officer

### Recommend inward request

- `POST {{base_url}}/inward-requests/:id/recommend`
- Authorization: OS Executive
- Body:
```json
{
  "comment": "Recommend inward request"
}
```

### Approve inward request

- `POST {{base_url}}/inward-requests/:id/approve`
- Authorization: Section Head
- Body:
```json
{
  "comment": "Approved"
}
```

### Reject inward request

- `POST {{base_url}}/inward-requests/:id/reject`
- Authorization: OS Executive, Section Head
- Body:
```json
{
  "comment": "Rejected due missing documents"
}
```

---

## Gatepasses

### Generate outward gatepass

- `POST {{base_url}}/gatepasses/outward/:id/generate`
- Authorization required

### Generate inward gatepass

- `POST {{base_url}}/gatepasses/inward/:id/generate`
- Authorization required

### Get gatepass by ID

- `GET {{base_url}}/gatepasses/:id`
- Authorization required

### Download gatepass PDF

- `GET {{base_url}}/gatepasses/:id/download`
- Authorization required

### Verify gatepass

- `POST {{base_url}}/gatepasses/:id/verify`
- Authorization: Security Officer

### Mark gatepass entry

- `POST {{base_url}}/gatepasses/:id/entry`
- Authorization: Security Officer

### Mark gatepass exit

- `POST {{base_url}}/gatepasses/:id/exit`
- Authorization: Security Officer

---

## File Uploads

### Upload outward file

- `POST {{base_url}}/uploads/outward`
- Authorization required
- Body type: `form-data`
- Field:
  - `file` (choose file)

### Upload inward file

- `POST {{base_url}}/uploads/inward`
- Authorization required
- Body type: `form-data`
- Field:
  - `file` (choose file)

---

## Reports

### Daily report

- `GET {{base_url}}/reports/daily`
- Authorization: Admin, OS Executive, Section Head

### Weekly report

- `GET {{base_url}}/reports/weekly`
- Authorization: Admin, OS Executive, Section Head

### Monthly report

- `GET {{base_url}}/reports/monthly`
- Authorization: Admin, OS Executive, Section Head

### Export PDF report

- `GET {{base_url}}/reports/export/pdf?startDate=2026-01-01&endDate=2026-12-31`
- Authorization: Admin

### Export Excel report

- `GET {{base_url}}/reports/export/excel?startDate=2026-01-01&endDate=2026-12-31`
- Authorization: Admin

---

## Logs

### Audit logs

- `GET {{base_url}}/audit-logs`
- Authorization: Admin

### Email logs

- `GET {{base_url}}/email-logs`
- Authorization: Admin

### Security logs

- `GET {{base_url}}/security-logs`
- Authorization: Admin, Security Officer

---

## Error responses

- `400` validation errors: `{ "success": false, "errors": [ ... ] }`
- `401` auth required: `{ "success": false, "message": "Authentication token required" }`
- `403` forbidden: `{ "success": false, "message": "Forbidden: insufficient privileges" }`
- `404` not found: `{ "success": false, "message": "X not found" }`

---

## Notes

- The project backend uses the `.env` values:
  - `DB_NAME=bhel_hpvp_gatepass`
  - `DB_USER=root`
  - `DB_PASSWORD=GV@sailusha1211`
  - `PORT=5050`
- Use the `Authorization` header for protected routes:
  - `Authorization: Bearer {{token}}`

## Quick Postman checklist

1. Import `backend/postman_collection_bhel_hpvp.json` if available.
2. Set environment `base_url` and `token`.
3. Run `POST /auth/login` first.
4. Add `Authorization: Bearer {{token}}` to protected requests.
5. Test `GET /health`, then vendor, outward, inward, gatepass, report, and upload endpoints.
