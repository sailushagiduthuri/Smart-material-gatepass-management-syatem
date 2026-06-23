# Smart Material Gatepass Management System for BHEL-HPVP

## Project Overview
A full-stack web application to digitize material movement between BHEL-HPVP and vendors, featuring role-based workflows, gatepass generation, QR verification, reporting, email alerts, and audit logging.

## Technology Stack
- Frontend: Angular 18+, Angular Material, TypeScript, HTML, CSS
- Backend: Node.js, Express.js
- Database: MySQL
- Authentication: JWT
- Email: Nodemailer
- Reports: PDF, Excel
- QR Code Generation

---

## 1. Architecture & Folder Structure

### Backend
```
backend/
  controllers/
  routes/
  middleware/
  models/
  services/
  utils/
  config/
  uploads/
  server.js
  app.js
  package.json
  .env.example
```

### Frontend
```
frontend/
  src/
    app/
      components/
      pages/
      services/
      models/
      guards/
      interceptors/
      shared/
      layouts/
      app.module.ts
      app.component.ts
    environments/
      environment.ts
      environment.prod.ts
  package.json
  angular.json
```

---

## 2. Required npm Packages

### Backend
- express
- mysql2
- dotenv
- bcrypt
- jsonwebtoken
- cors
- morgan
- nodemailer
- express-validator
- helmet
- winston
- uuid
- multer

Dev dependencies:
- nodemon
- eslint
- prettier

### Frontend
- @angular/core
- @angular/common
- @angular/forms
- @angular/router
- @angular/material
- @angular/cdk
- @angular/animations
- rxjs
- zone.js
- tslib
- ngx-pagination
- file-saver
- jspdf
- xlsx
- qrcode

---

## 3. Installation Commands

### Backend
```powershell
cd "c:\Users\Sailusha\Downloads\BHEL-HPVP project\backend"
npm install express mysql2 dotenv bcrypt jsonwebtoken cors morgan nodemailer express-validator helmet winston uuid multer
npm install --save-dev nodemon eslint prettier
```

### Frontend
```powershell
cd "c:\Users\Sailusha\Downloads\BHEL-HPVP project\frontend"
npm install @angular/core @angular/common @angular/forms @angular/router @angular/material @angular/cdk @angular/animations rxjs zone.js tslib ngx-pagination file-saver jspdf xlsx qrcode
npm install --save-dev @angular/cli
```

---

## 4. Environment Variables

### Backend: `backend/.env.example`
```
PORT=4000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=bhel_hpvp_gatepass
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_USER=your_email@example.com
EMAIL_PASS=your_email_password
EMAIL_FROM="BHEL HPVP" <no-reply@example.com>
```

### Frontend: `frontend/src/environments/environment.ts`
```
export const environment = {
  production: false,
  apiUrl: 'http://localhost:4000/api/v1',
  qrVerificationUrl: 'http://localhost:4000/api/v1/verify',
};
```

### Frontend: `frontend/src/environments/environment.prod.ts`
```
export const environment = {
  production: true,
  apiUrl: 'https://your-production-domain.com/api/v1',
  qrVerificationUrl: 'https://your-production-domain.com/api/v1/verify',
};
```

---

## 5. Development Workflow

1. Configure MySQL and create the `bhel_hpvp_gatepass` database.
2. Create backend `.env` from `.env.example`.
3. Install backend dependencies and start the server with `npm run dev`.
4. Install frontend dependencies and start Angular with `ng serve`.
5. Build feature modules iteratively:
   - Authentication
   - Vendor management
   - Outward requests
   - Inward requests
   - Approval workflow
   - Security verification
   - Gatepass generation
   - Reporting
   - Email notifications
   - Audit logs

---

## 6. Database Connection Setup

### `backend/config/database.js`
- Uses `mysql2` connection pool.
- Reads host, port, user, password, database from environment variables.
- Exports a reusable MySQL pool for backend services.

### `backend/app.js`
- Sets up Express with security middleware, JSON parsing, CORS, request logging, and versioned routes.
- Includes global error handler.

### `backend/server.js`
- Imports app and listens on `process.env.PORT || 4000`.
- Handles unhandled promise rejections.

---

## Notes
- No business logic is implemented yet.
- This scaffold is ready for the next phase: database design and backend feature implementation.
